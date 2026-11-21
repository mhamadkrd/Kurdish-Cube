import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildPaintStateFromCapturedFaces,
  classifyRgbColor,
  normalizeRgbWithWhiteCenter,
  RgbColor,
  sampleGridFromImageData,
} from '../cube/colorScan';
import { ALL_COLORS, FACES, STANDARD_FACE_COLORS } from '../cube/engine';
import { CubeSize, Face, PaintColor, PaintState, StickerColor } from '../cube/types';
import { validatePaintState } from '../cube/validation';
import { formatDigits, LanguageCode, TRANSLATIONS } from '../i18n';
import { PaintCube3D } from './PaintCube3D';

const SCAN_ORDER: Face[] = ['U', 'F', 'R', 'B', 'L', 'D'];

function ScanOrientationGuide({
  face,
  previousFace,
  faceNames,
  previewState,
  palette,
  reduceMotion,
  sceneBgHex,
  isDarkTheme,
  focusFace,
}: {
  face: Face;
  previousFace?: Face;
  faceNames: Record<Face, string>;
  previewState: PaintState;
  palette: Record<StickerColor, string>;
  reduceMotion: boolean;
  sceneBgHex: string;
  isDarkTheme: boolean;
  focusFace: { face: Face; seq: number };
}) {
  const motion = face === 'F' ? '↘ 90°' : face === 'D' ? '↗ 90°' : '↺ 90°';

  return (
    <div
      className="ui-surface-alt p-3 flex flex-col gap-1.5 overflow-hidden"
      data-testid="scan-orientation-guide"
      aria-label={`Rotate cube so ${faceNames[face]} faces the camera`}
    >
      <div className="text-caption text-center text-[var(--muted)]">
        {previousFace ? `${previousFace}  →  ${face}` : `U  →  ${face}`} · {motion}
      </div>
      <div className="flex items-center justify-center gap-3">
        <div className="text-center min-w-0">
          <div className="text-caption text-[var(--muted)]">{previousFace ?? 'U'}</div>
          <div className="text-caption font-semibold text-[var(--text)]">
            {previousFace ? faceNames[previousFace] : faceNames.U}
          </div>
        </div>
        <div className="scan-guide-arrow" aria-hidden="true">→</div>
        <div className="scan-guide-cube" aria-hidden="true">
          <PaintCube3D
            paintState={previewState}
            palette={palette}
            reduceMotion={reduceMotion}
            sceneBgHex={sceneBgHex}
            isDarkTheme={isDarkTheme}
            focusFace={focusFace}
            onStickerTap={() => {}}
            heightClassName="h-[150px] w-[170px] border-0 rounded-[8px]"
          />
        </div>
        <div className="text-center min-w-0">
          <div className="text-caption text-[var(--muted)]">{face}</div>
          <div className="text-caption font-semibold text-[var(--accent)]">
            {faceNames[face]}
          </div>
        </div>
      </div>
    </div>
  );
}

type CameraScanViewProps = {
  lang: LanguageCode;
  useKurdishDigits: boolean;
  palette: Record<StickerColor, string>;
  reduceMotion: boolean;
  sceneBgHex: string;
  isDarkTheme: boolean;
  onCompleteScan: (paintState: PaintState) => void;
  onFallbackToPaint: () => void;
};

type CameraStatus = 'idle' | 'starting' | 'active' | 'denied' | 'unavailable';

const CAMERA_VIEW_WIDTH = 300;
const CAMERA_VIEW_HEIGHT = 225;

function drawCameraFrame(
  video: HTMLVideoElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  // Match the CSS object-cover crop so sampling and the visible grid use the
  // same pixels for every camera aspect ratio.
  const sourceAspect = video.videoWidth / video.videoHeight;
  const targetAspect = width / height;
  let sx = 0;
  let sy = 0;
  let sw = video.videoWidth;
  let sh = video.videoHeight;

  if (sourceAspect > targetAspect) {
    sw = video.videoHeight * targetAspect;
    sx = (video.videoWidth - sw) / 2;
  } else if (sourceAspect < targetAspect) {
    sh = video.videoWidth / targetAspect;
    sy = (video.videoHeight - sh) / 2;
  }

  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
}

function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 60));
}

function rotateStickerGrid(values: PaintColor[], size: CubeSize): PaintColor[] {
  const rotated = Array<PaintColor>(values.length);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      rotated[row * size + col] = values[(size - 1 - col) * size + row];
    }
  }
  return rotated;
}

function mirrorStickerGrid(values: PaintColor[], size: CubeSize): PaintColor[] {
  const mirrored = Array<PaintColor>(values.length);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      mirrored[row * size + col] = values[row * size + (size - 1 - col)];
    }
  }
  return mirrored;
}

/**
 * The camera sees a face from outside, while the solver expects every face in
 * the cube's fixed U/F/R/L coordinate system. Try the four possible quarter
 * turns and keep the first physically valid cube. This removes the most
 * common scan error without asking a phone user to manually rotate stickers.
 */
function normalizeScannedFaceRotations(paintState: PaintState): PaintState {
  if (paintState.size === 4) return paintState;

  const faces: Face[] = ['U', 'F', 'R', 'B', 'L', 'D'];
  const candidate: PaintState = {
    size: paintState.size,
    faces: {
      U: [...paintState.faces.U],
      D: [...paintState.faces.D],
      L: [...paintState.faces.L],
      R: [...paintState.faces.R],
      F: [...paintState.faces.F],
      B: [...paintState.faces.B],
    },
  };

  const search = (faceIndex: number): PaintState | null => {
    if (faceIndex === faces.length) {
      return validatePaintState(candidate).valid ? {
        size: candidate.size,
        faces: {
          U: [...candidate.faces.U],
          D: [...candidate.faces.D],
          L: [...candidate.faces.L],
          R: [...candidate.faces.R],
          F: [...candidate.faces.F],
          B: [...candidate.faces.B],
        },
      } : null;
    }

    const face = faces[faceIndex];
    const original = [...candidate.faces[face]];
    for (let turn = 0; turn < 4; turn++) {
      candidate.faces[face] = [...original];
      for (let i = 0; i < turn; i++) {
        candidate.faces[face] = rotateStickerGrid(candidate.faces[face], paintState.size);
      }
      const result = search(faceIndex + 1);
      if (result) return result;
    }
    candidate.faces[face] = original;
    return null;
  };

  const directResult = search(0);
  if (directResult) return directResult;

  // A mirrored preview/front-camera feed reverses every face horizontally.
  // Try that complete layout before giving the user an invalid cube.
  for (const face of faces) {
    candidate.faces[face] = mirrorStickerGrid(candidate.faces[face], paintState.size);
  }
  return search(0) ?? paintState;
}

function createScanPreviewState(
  size: CubeSize,
  capturedRgb: Partial<Record<Face, RgbColor[]>>
): PaintState {
  const count = size * size;
  const faces: PaintState['faces'] = {
    U: Array<StickerColor | null>(count).fill(null),
    D: Array<StickerColor | null>(count).fill(null),
    L: Array<StickerColor | null>(count).fill(null),
    R: Array<StickerColor | null>(count).fill(null),
    F: Array<StickerColor | null>(count).fill(null),
    B: Array<StickerColor | null>(count).fill(null),
  };

  for (const face of FACES) {
    const rgbs = capturedRgb[face];
    if (!rgbs || rgbs.length !== count) continue;
    faces[face] = rgbs.map((rgb, idx) =>
      size === 3 && idx === 4 ? STANDARD_FACE_COLORS[face] : classifyRgbColor(rgb)
    );
  }

  return { size, faces };
}

function cycleColor(c: StickerColor): StickerColor {
  const idx = ALL_COLORS.indexOf(c);
  return ALL_COLORS[(idx + 1) % ALL_COLORS.length];
}

export function CameraScanView({
  lang,
  useKurdishDigits,
  palette,
  reduceMotion,
  sceneBgHex,
  isDarkTheme,
  onCompleteScan,
  onFallbackToPaint,
}: CameraScanViewProps) {
  const t = TRANSLATIONS[lang];
  const sc = t.scan;

  const [size, setSize] = useState<CubeSize>(3);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [livePreviewColors, setLivePreviewColors] = useState<StickerColor[]>(() =>
    Array(9).fill('W')
  );
  const [capturedRgb, setCapturedRgb] = useState<Partial<Record<Face, RgbColor[]>>>({});
  const [colorOverrides, setColorOverrides] = useState<
    Partial<Record<Face, StickerColor[]>>
  >({});

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const liveHistoryRef = useRef<StickerColor[][]>([]);
  const sizeRef = useRef<CubeSize>(size);
  sizeRef.current = size;
  const activeFace = SCAN_ORDER[stepIdx];
  const allFacesCaptured = SCAN_ORDER.every((f) => Boolean(capturedRgb[f]));
  const previewPaintState = createScanPreviewState(size, capturedRgb);
  const guideFocusFace = useMemo(
    () => ({ face: activeFace, seq: stepIdx }),
    [activeFace, stepIdx]
  );

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setActiveStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Attach MediaStream reliably whenever activeStream or videoRef mounts
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeStream) return;
    if (video.srcObject !== activeStream) {
      video.srcObject = activeStream;
    }
    video.play().catch(() => {
      // play will also retry onLoadedMetadata
    });
  }, [activeStream, cameraStatus]);

  const startCamera = async (targetFacing: 'environment' | 'user' = facingMode) => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraStatus('unavailable');
      return;
    }

    stopCamera();
    setCameraStatus('starting');

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
      } catch (innerErr) {
        const innerName = innerErr instanceof Error ? innerErr.name : '';
        if (innerName === 'OverconstrainedError' || innerName === 'NotFoundError') {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw innerErr;
        }
      }

      streamRef.current = stream;
      setActiveStream(stream);
      setCameraStatus('active');
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCameraStatus('denied');
      } else {
        setCameraStatus('unavailable');
      }
    }
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    if (cameraStatus === 'active' || cameraStatus === 'starting') {
      void startCamera(nextFacing);
    }
  };

  // Sample video frame periodically for live grid preview
  useEffect(() => {
    if (cameraStatus !== 'active') return;
    const id = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;
      if (!workCanvasRef.current) {
        workCanvasRef.current = document.createElement('canvas');
      }
      const canvas = workCanvasRef.current;
      const w = CAMERA_VIEW_WIDTH;
      const h = CAMERA_VIEW_HEIGHT;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawCameraFrame(video, ctx, w, h);
      const roiSize = Math.floor(Math.min(w, h) * 0.65);
      const roiX = Math.floor((w - roiSize) / 2);
      const roiY = Math.floor((h - roiSize) / 2);
      const imgData = ctx.getImageData(0, 0, w, h);
      const rgbs = sampleGridFromImageData(
        imgData.data,
        w,
        h,
        roiX,
        roiY,
        roiSize,
        sizeRef.current
      );
      const whiteRef = sizeRef.current === 3 ? capturedRgb.U?.[4] : undefined;
      const current = rgbs.map((rgb) =>
        classifyRgbColor(normalizeRgbWithWhiteCenter(rgb, whiteRef))
      );
      liveHistoryRef.current = [...liveHistoryRef.current.slice(-5), current];
      const stable = current.map((_, idx) => {
        const counts = new Map<StickerColor, number>();
        for (const frame of liveHistoryRef.current) {
          const color = frame[idx];
          counts.set(color, (counts.get(color) ?? 0) + 1);
        }
        return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? current[idx];
      });
      setLivePreviewColors(stable);
    }, 250);

    return () => clearInterval(id);
  }, [cameraStatus, capturedRgb.U]);

  useEffect(() => {
    liveHistoryRef.current = [];
  }, [activeFace, size]);

  const handleSizeChange = (newSize: CubeSize) => {
    setSize(newSize);
    setStepIdx(0);
    setCapturedRgb({});
    setColorOverrides({});
    setLivePreviewColors(Array(newSize * newSize).fill('W'));
  };

  const sampleCurrentFrameRgb = (): RgbColor[] => {
    const video = videoRef.current;
    const n = size;
    if (video && video.readyState >= 2 && video.videoWidth > 0) {
      if (!workCanvasRef.current) {
        workCanvasRef.current = document.createElement('canvas');
      }
      const canvas = workCanvasRef.current;
      const w = CAMERA_VIEW_WIDTH;
      const h = CAMERA_VIEW_HEIGHT;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawCameraFrame(video, ctx, w, h);
        const roiSize = Math.floor(Math.min(w, h) * 0.65);
        const roiX = Math.floor((w - roiSize) / 2);
        const roiY = Math.floor((h - roiSize) / 2);
        const imgData = ctx.getImageData(0, 0, w, h);
        return sampleGridFromImageData(imgData.data, w, h, roiX, roiY, roiSize, n);
      }
    }
    return Array(n * n).fill({ r: 245, g: 245, b: 245 });
  };

  const sampleStableFrameRgb = async (): Promise<RgbColor[]> => {
    const frames: RgbColor[][] = [];
    for (let i = 0; i < 5; i++) {
      frames.push(sampleCurrentFrameRgb());
      if (i < 4) await waitForNextFrame();
    }

    return frames[0].map((_, idx) => {
      const channel = (key: keyof RgbColor) => {
        const values = frames.map((frame) => frame[idx][key]).sort((a, b) => a - b);
        return values[Math.floor(values.length / 2)];
      };
      return { r: channel('r'), g: channel('g'), b: channel('b') };
    });
  };

  const finishWithCaptured = (
    nextCaptured: Partial<Record<Face, RgbColor[]>>,
    nextOverrides: Partial<Record<Face, StickerColor[]>>
  ) => {
    stopCamera();
    const fullRgb = {
      U: nextCaptured.U ?? [],
      D: nextCaptured.D ?? [],
      L: nextCaptured.L ?? [],
      R: nextCaptured.R ?? [],
      F: nextCaptured.F ?? [],
      B: nextCaptured.B ?? [],
    } as Record<Face, RgbColor[]>;
    const paintState = buildPaintStateFromCapturedFaces(size, fullRgb);
    for (const face of FACES) {
      const ov = nextOverrides[face];
      if (ov && ov.length === size * size) {
        paintState.faces[face] = ov.map((c, idx) =>
          size === 3 && idx === 4 ? STANDARD_FACE_COLORS[face] : c
        );
      }
    }
    onCompleteScan(normalizeScannedFaceRotations(paintState));
  };

  const handleCaptureFace = async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      const faceRgb = await sampleStableFrameRgb();
      const nextCaptured = { ...capturedRgb, [activeFace]: faceRgb };
      const nextOverrides = { ...colorOverrides };
      delete nextOverrides[activeFace];
      setCapturedRgb(nextCaptured);
      setColorOverrides(nextOverrides);

      if (stepIdx < SCAN_ORDER.length - 1) {
        setStepIdx(stepIdx + 1);
      } else {
        finishWithCaptured(nextCaptured, nextOverrides);
      }
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('image load failed'));
        el.src = url;
      });
      if (!workCanvasRef.current) {
        workCanvasRef.current = document.createElement('canvas');
      }
      const canvas = workCanvasRef.current;
      const w = 320;
      const h = Math.max(180, Math.round((img.height / Math.max(1, img.width)) * w));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const roiSize = Math.floor(Math.min(w, h) * 0.65);
      const roiX = Math.floor((w - roiSize) / 2);
      const roiY = Math.floor((h - roiSize) / 2);
      const imgData = ctx.getImageData(0, 0, w, h);
      const rgbs = sampleGridFromImageData(imgData.data, w, h, roiX, roiY, roiSize, size);

      const nextCaptured = { ...capturedRgb, [activeFace]: rgbs };
      const nextOverrides = { ...colorOverrides };
      delete nextOverrides[activeFace];
      setCapturedRgb(nextCaptured);
      setColorOverrides(nextOverrides);
    } catch {
      // Ignore unreadable image file
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleRetakeFace = () => {
    setCapturedRgb((prev) => {
      const next = { ...prev };
      delete next[activeFace];
      return next;
    });
    setColorOverrides((prev) => {
      const next = { ...prev };
      delete next[activeFace];
      return next;
    });
  };

  const progressText = sc.stepProgress
    .replace('{current}', formatDigits(stepIdx + 1, useKurdishDigits))
    .replace('{total}', formatDigits(6, useKurdishDigits));

  const faceInstruction = sc.holdFacePrompt.replace(
    '{face}',
    t.paint.faces[activeFace]
  );
  const faceNames = t.paint.faces as Record<Face, string>;
  const previousFace = stepIdx > 0 ? SCAN_ORDER[stepIdx - 1] : undefined;

  const whiteRef = size === 3 ? capturedRgb.U?.[4] : undefined;
  const derivedCapturedColors: StickerColor[] | null = capturedRgb[activeFace]
    ? capturedRgb[activeFace]!.map((rgb, i) =>
        size === 3 && i === 4
          ? STANDARD_FACE_COLORS[activeFace]
          : classifyRgbColor(normalizeRgbWithWhiteCenter(rgb, whiteRef))
      )
    : null;

  const previewToDisplay: StickerColor[] =
    colorOverrides[activeFace] ?? derivedCapturedColors ?? livePreviewColors;

  const handlePreviewStickerTap = (idx: number) => {
    if (size === 3 && idx === 4) return;
    if (!capturedRgb[activeFace]) return;
    const base = [...previewToDisplay];
    base[idx] = cycleColor(base[idx]);
    setColorOverrides((prev) => ({ ...prev, [activeFace]: base }));
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-4" data-testid="camera-scan-view">
      {/* Hidden photo/camera file input for mobile native camera or desktop image upload */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoUpload}
        data-testid="scan-photo-input"
        className="hidden"
      />

      <div className="ui-card p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-heading m-0">{sc.title}</h2>
            <p className="text-caption text-[var(--muted)] m-0">{sc.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {([2, 3, 4] as CubeSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => handleSizeChange(sz)}
                className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                  size === sz
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                    : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)]'
                }`}
              >
                <span className="ltr-block">{sz}x{sz}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Face Stepper */}
        <div className="grid grid-cols-6 gap-1.5">
          {SCAN_ORDER.map((face, idx) => {
            const done = Boolean(capturedRgb[face]);
            const isCurrent = idx === stepIdx;
            return (
              <button
                key={face}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`min-h-[44px] border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                  isCurrent
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                    : done
                      ? 'bg-[var(--surface-alt)] border-[var(--accent)] text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                <span className="ltr-block">{face}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-caption">
          <span className="font-semibold text-[var(--text)]">{progressText}</span>
          <span className="text-[var(--muted)]">{faceInstruction}</span>
        </div>

        <div className="ui-surface-alt p-3 text-caption text-[var(--muted)]">
          <div>{sc.lightingTip}</div>
          {size === 3 && <div className="mt-1">{sc.centerHint}</div>}
          <div className="mt-1">{sc.photoTip}</div>
        </div>
      </div>

      {/* Camera Feed or Friendly Fallback + Photo Upload */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] gap-4 items-start">
        {cameraStatus === 'denied' || cameraStatus === 'unavailable' ? (
          <div
            data-testid="camera-fallback-box"
            className="ui-card p-5 flex flex-col gap-3 items-start"
          >
            <h3 className="text-heading m-0 text-[var(--text)]">
              {sc.permissionDeniedTitle}
            </h3>
            <p className="text-body text-[var(--muted)] m-0">
              {cameraStatus === 'denied' ? sc.permissionDeniedBody : sc.noCameraBody}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="scan-photo-btn"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium cursor-pointer"
              >
                {sc.uploadPhoto}
              </button>
              <button
                type="button"
                data-testid="start-camera-btn"
                onClick={() => void startCamera(facingMode)}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-[var(--text)] text-caption font-medium cursor-pointer"
              >
                {sc.startCamera}
              </button>
              <button
                type="button"
                data-testid="camera-fallback-paint-btn"
                onClick={onFallbackToPaint}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] text-[var(--text)] text-caption font-medium cursor-pointer"
              >
                {sc.switchToPaint}
              </button>
            </div>
          </div>
        ) : (
          /* Video viewport with NxN overlay */
          <div className="ui-card p-3 flex flex-col gap-3">
            <ScanOrientationGuide
              face={activeFace}
              previousFace={previousFace}
              faceNames={faceNames}
              previewState={previewPaintState}
              palette={palette}
              reduceMotion={reduceMotion}
              sceneBgHex={sceneBgHex}
              isDarkTheme={isDarkTheme}
              focusFace={guideFocusFace}
            />
            <div className="relative w-full aspect-[4/3] bg-[#141414] rounded-[8px] overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={() => {
                  videoRef.current?.play().catch(() => {});
                }}
                className="w-full h-full object-cover"
              />
              {cameraStatus === 'active' && (
                <div
                  className="pointer-events-none absolute border-2 border-white grid"
                  style={{
                    width: '65%',
                    aspectRatio: '1 / 1',
                    gridTemplateColumns: `repeat(${size}, 1fr)`,
                  }}
                >
                  {Array.from({ length: size * size }).map((_, i) => (
                    <div key={i} className="border border-white/60" />
                  ))}
                </div>
              )}
              {cameraStatus !== 'active' && (
                <button
                  type="button"
                  data-testid="start-camera-btn"
                  onClick={() => void startCamera(facingMode)}
                  className="min-h-[44px] px-5 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium cursor-pointer"
                >
                  {sc.startCamera}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={cameraStatus !== 'active' || isCapturing}
                data-testid="capture-face-btn"
                onClick={() => void handleCaptureFace()}
                className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                {isCapturing ? '…' : stepIdx === SCAN_ORDER.length - 1 ? sc.goToReview : sc.captureFace}
              </button>
              <button
                type="button"
                data-testid="scan-photo-btn"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] cursor-pointer"
              >
                {sc.uploadPhoto}
              </button>
              <button
                type="button"
                data-testid="switch-camera-btn"
                onClick={handleSwitchCamera}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] cursor-pointer"
              >
                {sc.switchCamera}
              </button>
              <button
                type="button"
                disabled={!capturedRgb[activeFace]}
                onClick={handleRetakeFace}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                {sc.retakeFace}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onFallbackToPaint();
                }}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] text-caption font-medium text-[var(--text)] cursor-pointer"
              >
                {sc.switchToPaint}
              </button>
            </div>
          </div>
        )}

        {/* Live / Captured Sticker Color Detection Preview */}
        <div className="ui-card p-4 flex flex-col items-center gap-3">
          <span className="text-caption font-semibold text-[var(--text)]">
            {t.paint.faces[activeFace]}
          </span>
          <div
            className="grid gap-1.5 p-2 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)]"
            style={{ gridTemplateColumns: `repeat(${size}, 42px)` }}
          >
            {previewToDisplay.map((color, idx) => {
              const isLockedCenter = size === 3 && idx === 4;
              const isEditable = Boolean(capturedRgb[activeFace]) && !isLockedCenter;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!isEditable}
                  onClick={() => handlePreviewStickerTap(idx)}
                  aria-label={`${activeFace} ${idx + 1}`}
                  data-testid={`scan-preview-sticker-${idx}`}
                  className={`w-[42px] h-[42px] rounded-[6px] border ${
                    isLockedCenter
                      ? 'border-[var(--text)] border-2 cursor-not-allowed'
                      : isEditable
                        ? 'border-[#777777] cursor-pointer'
                        : 'border-[#777777] cursor-default'
                  }`}
                  style={{ backgroundColor: palette[color] }}
                />
              );
            })}
          </div>
          {capturedRgb[activeFace] && (
            <p className="text-caption text-[var(--muted)] m-0 text-center">
              {sc.tapStickerHint}
            </p>
          )}
          {allFacesCaptured && (
            <button
              type="button"
              data-testid="scan-finish-btn"
              onClick={() => finishWithCaptured(capturedRgb, colorOverrides)}
              className="w-full min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium cursor-pointer"
            >
              {sc.goToReview}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
