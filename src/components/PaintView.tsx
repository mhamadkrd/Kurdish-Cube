import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_COLORS,
  FACES,
  STANDARD_FACE_COLORS,
} from '../cube/engine';
import { classifyRgbColor, sampleGridFromImageData } from '../cube/colorScan';
import { solveCubeState } from '../cube/solverService';
import {
  CubeSize,
  CubeState,
  Face,
  PaintColor,
  PaintState,
  StickerColor,
} from '../cube/types';
import { validatePaintState } from '../cube/validation';
import {
  formatDigits,
  formatValidationError,
  LanguageCode,
  TRANSLATIONS,
} from '../i18n';

import { PaintCube3D } from './PaintCube3D';

type PaintViewProps = {
  lang: LanguageCode;
  useKurdishDigits: boolean;
  palette: Record<StickerColor, string>;
  reduceMotion?: boolean;
  sceneBgHex?: string;
  isDarkTheme?: boolean;
  externalPaintState?: PaintState | null;
  onConsumeExternalPaint?: () => void;
  onLoadSolutionInCube: (state: CubeState, moves: string[]) => void;
};

export function createInitialPaintState(size: CubeSize): PaintState {
  const count = size * size;
  const makeFace = (face: Face): PaintColor[] => {
    const arr: PaintColor[] = Array(count).fill(null);
    if (size === 3) {
      arr[4] = STANDARD_FACE_COLORS[face];
    }
    return arr;
  };
  return {
    size,
    faces: {
      U: makeFace('U'),
      D: makeFace('D'),
      L: makeFace('L'),
      R: makeFace('R'),
      F: makeFace('F'),
      B: makeFace('B'),
    },
  };
}

export function PaintView({
  lang,
  useKurdishDigits,
  palette,
  reduceMotion = false,
  sceneBgHex = '#f3f2ed',
  isDarkTheme = false,
  externalPaintState,
  onConsumeExternalPaint,
  onLoadSolutionInCube,
}: PaintViewProps) {
  const t = TRANSLATIONS[lang];

  const [paintMode, setPaintMode] = useState<'3d' | '2d'>('3d');
  const [focusFace, setFocusFace] = useState<{ face: Face; seq: number } | null>(
    null
  );
  const [paintState, setPaintState] = useState<PaintState>(() =>
    createInitialPaintState(3)
  );
  const [selectedColor, setSelectedColor] = useState<StickerColor>('W');
  const [uploadFace, setUploadFace] = useState<Face>('F');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (externalPaintState) {
      setPaintState(externalPaintState);
      setErrorMsg(null);
      onConsumeExternalPaint?.();
    }
  }, [externalPaintState]);

  const targetPerColor = paintState.size * paintState.size;

  const colorCounts = useMemo(() => {
    const counts: Record<StickerColor, number> = {
      W: 0,
      Y: 0,
      G: 0,
      B: 0,
      R: 0,
      O: 0,
    };
    for (const f of FACES) {
      for (const c of paintState.faces[f]) {
        if (c !== null) counts[c]++;
      }
    }
    return counts;
  }, [paintState]);

  const handleSizeChange = (size: CubeSize) => {
    setErrorMsg(null);
    setPaintState(createInitialPaintState(size));
  };

  const handleClearAll = () => {
    setErrorMsg(null);
    setPaintState(createInitialPaintState(paintState.size));
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setIsUploading(true);
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('image load failed'));
        element.src = url;
      });

      const canvas = document.createElement('canvas');
      const canvasSize = 320;
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const context = canvas.getContext('2d');
      if (!context || img.width === 0 || img.height === 0) {
        throw new Error('image processing unavailable');
      }

      const cropSize = Math.min(img.width, img.height);
      const cropX = (img.width - cropSize) / 2;
      const cropY = (img.height - cropSize) / 2;
      context.drawImage(
        img,
        cropX,
        cropY,
        cropSize,
        cropSize,
        0,
        0,
        canvasSize,
        canvasSize
      );
      const roiSize = Math.floor(canvasSize * 0.65);
      const roiOffset = Math.floor((canvasSize - roiSize) / 2);
      const imageData = context.getImageData(0, 0, canvasSize, canvasSize);
      const colors = sampleGridFromImageData(
        imageData.data,
        canvasSize,
        canvasSize,
        roiOffset,
        roiOffset,
        roiSize,
        paintState.size
      ).map((rgb) => classifyRgbColor(rgb));

      if (paintState.size === 3) {
        colors[4] = STANDARD_FACE_COLORS[uploadFace];
      }
      setPaintState((prev) => ({
        ...prev,
        faces: {
          ...prev.faces,
          [uploadFace]: colors,
        },
      }));
    } catch {
      setErrorMsg(t.paint.imageLoadError);
    } finally {
      URL.revokeObjectURL(url);
      setIsUploading(false);
    }
  };

  const handleStickerTap = (face: Face, idx: number) => {
    if (paintState.size === 3 && idx === 4) return; // Fixed center
    setErrorMsg(null);
    setPaintState((prev) => {
      const nextFace = [...prev.faces[face]];
      nextFace[idx] = selectedColor;
      return {
        ...prev,
        faces: {
          ...prev.faces,
          [face]: nextFace,
        },
      };
    });
  };

  const handleSolvePainted = async () => {
    if (paintState.size === 4 || isSolving) return;
    setErrorMsg(null);

    const validation = validatePaintState(paintState);
    if (!validation.valid) {
      setErrorMsg(formatValidationError(lang, validation.error, useKurdishDigits));
      return;
    }

    setIsSolving(true);
    try {
      const { moves, verified } = await solveCubeState(validation.state);
      if (!verified) {
        setErrorMsg(t.cube.verifyFailed);
        return;
      }
      onLoadSolutionInCube(validation.state, moves);
    } catch {
      setErrorMsg(t.cube.solverError);
    } finally {
      setIsSolving(false);
    }
  };

  const renderFaceGrid = (face: Face) => {
    const n = paintState.size;
    const stickers = paintState.faces[face];
    const cellPx = n === 4 ? 30 : n === 3 ? 38 : 46;

    return (
      <div className="flex flex-col items-center gap-1">
        <span className="text-caption text-[var(--muted)] font-medium">{face}</span>
        <div
          className="grid gap-1 p-1.5 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)]"
          style={{ gridTemplateColumns: `repeat(${n}, ${cellPx}px)` }}
        >
          {stickers.map((color, idx) => {
            const isFixedCenter = n === 3 && idx === 4;
            const bg = color ? palette[color] : 'var(--border)';
            return (
              <button
                key={`${face}-${idx}`}
                type="button"
                disabled={isFixedCenter}
                onClick={() => handleStickerTap(face, idx)}
                aria-label={`${face} ${idx + 1}${isFixedCenter ? ' fixed' : ''}`}
                data-testid={`paint-sticker-${face}-${idx}`}
                style={{
                  width: `${cellPx}px`,
                  height: `${cellPx}px`,
                  backgroundColor: bg,
                }}
                className={`border rounded-[6px] ${
                  isFixedCenter
                    ? 'border-[var(--text)] border-2 cursor-not-allowed'
                    : 'border-[#777777] cursor-pointer'
                }`}
              />
            );
          })}
        </div>
      </div>
    );
  };

  const renderPalette = (compact = false) => (
    <div className={`flex flex-col gap-2 ${compact ? '' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-caption font-medium text-[var(--muted)]">
          {t.paint.paletteLabel}
        </div>
        {compact && (
          <div className="text-caption text-[var(--muted)]">
            {t.paint.colors[selectedColor]}
          </div>
        )}
      </div>
      <div className={compact ? 'grid grid-cols-6 gap-1.5' : 'grid grid-cols-2 gap-2'}>
        {ALL_COLORS.map((color) => {
          const active = selectedColor === color;
          const count = colorCounts[color];
          const isMatch = count === targetPerColor;
          return (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              data-testid={`palette-color-${color}`}
              aria-pressed={active}
              aria-label={t.paint.colors[color]}
              title={t.paint.colors[color]}
              className={`border rounded-[8px] flex items-center justify-between gap-2 text-caption cursor-pointer ui-transition ${
                compact
                  ? 'min-w-0 min-h-[48px] px-1.5 flex-col justify-center gap-0.5'
                  : 'min-h-[44px] px-3'
              } ${
                active
                  ? 'border-[var(--accent)] border-2 bg-[var(--surface-alt)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              <span className={compact ? 'flex flex-col items-center gap-0.5' : 'flex items-center gap-2'}>
                <span
                  className={`${compact ? 'w-6 h-6' : 'w-5 h-5'} inline-block border border-[#777777] rounded-[4px] shrink-0`}
                  style={{ backgroundColor: palette[color] }}
                />
                {!compact && <span className="text-[var(--text)]">{t.paint.colors[color]}</span>}
              </span>
              <span
                data-testid={`color-count-${color}`}
                className={`text-caption ${
                  useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                } ${
                  isMatch ? 'font-semibold text-[var(--text)]' : 'text-[var(--muted)]'
                }`}
              >
                {formatDigits(count, useKurdishDigits)}/{formatDigits(targetPerColor, useKurdishDigits)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const FOCUS_FACES: Face[] = ['U', 'F', 'R', 'B', 'L', 'D'];

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start min-w-0"
      data-testid="paint-view"
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        data-testid="paint-photo-input"
        className="hidden"
      />

      {/* Left Stage: 3D Cube or 2D Unfolded Net + Mode Toggle */}
      <div className="flex flex-col gap-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label={t.paint.title}
            className="inline-grid grid-cols-2 gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={paintMode === '3d'}
              data-testid="paint-mode-3d"
              onClick={() => setPaintMode('3d')}
              className={`min-h-[44px] px-3.5 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                paintMode === '3d'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              {t.paint.mode3d}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={paintMode === '2d'}
              data-testid="paint-mode-2d"
              onClick={() => setPaintMode('2d')}
              className={`min-h-[44px] px-3.5 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                paintMode === '2d'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              {t.paint.mode2d}
            </button>
          </div>
        </div>

        {paintMode === '3d' ? (
          <div className="flex flex-col gap-2 min-w-0">
            <div className="relative min-w-0">
              <PaintCube3D
                paintState={paintState}
                palette={palette}
                reduceMotion={reduceMotion}
                sceneBgHex={sceneBgHex}
                isDarkTheme={isDarkTheme}
                focusFace={focusFace}
                onStickerTap={handleStickerTap}
              />
            </div>
            {/* On phones the palette stays in the page flow, so it never covers the cube. */}
            <div className="md:hidden ui-card p-3">
              {renderPalette(true)}
            </div>
            <div className="ui-card p-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-caption font-medium text-[var(--muted)]">
                {t.paint.focusFaceLabel}
              </span>
              <div className="ltr-block grid grid-cols-6 gap-1.5 w-full sm:w-auto">
                {FOCUS_FACES.map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-testid={`paint-focus-${f}`}
                    onClick={() =>
                      setFocusFace((prev) => ({
                        face: f,
                        seq: (prev?.seq ?? 0) + 1,
                      }))
                    }
                    className="min-h-[44px] min-w-[44px] px-2.5 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-85 text-caption font-mono font-medium text-[var(--text)] cursor-pointer ui-transition"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="ui-card p-4 overflow-x-auto min-w-0">
            <div className="ltr-block inline-grid grid-cols-4 gap-3 min-w-max mx-auto">
              <div />
              <div>{renderFaceGrid('U')}</div>
              <div />
              <div />

              <div>{renderFaceGrid('L')}</div>
              <div>{renderFaceGrid('F')}</div>
              <div>{renderFaceGrid('R')}</div>
              <div>{renderFaceGrid('B')}</div>

              <div />
              <div>{renderFaceGrid('D')}</div>
              <div />
              <div />
            </div>
          </div>
        )}
      </div>

      {/* Paint Controls */}
      <div className="ui-card flex flex-col gap-4 p-4 min-w-0">
        <div className="flex flex-col gap-1">
          <h2 className="text-heading m-0">{t.paint.title}</h2>
          <p className="text-caption text-[var(--muted)] m-0">
            {paintMode === '3d' ? t.paint.instructions3d : t.paint.instructions}
          </p>
          {paintState.size === 3 && (
            <p className="text-caption text-[var(--muted)] m-0">{t.paint.fixedCenterNote}</p>
          )}
        </div>

        {/* Size Selector */}
        <div className="grid grid-cols-3 gap-2">
          {([2, 3, 4] as CubeSize[]).map((sz) => {
            const active = paintState.size === sz;
            return (
              <button
                key={sz}
                type="button"
                disabled={isUploading}
                onClick={() => handleSizeChange(sz)}
                className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                    : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                }`}
              >
                <span className="ltr-block">{sz}x{sz}</span>
              </button>
            );
          })}
        </div>

        <div className="ui-surface-alt p-3 flex flex-col gap-2">
          <label
            htmlFor="paint-upload-face"
            className="text-caption font-medium text-[var(--muted)]"
          >
            {t.paint.uploadFaceLabel}
          </label>
          <div className="flex gap-2">
            <select
              id="paint-upload-face"
              value={uploadFace}
              disabled={isUploading}
              onChange={(e) => {
                const face = FACES.find((candidate) => candidate === e.target.value);
                if (face) setUploadFace(face);
              }}
              className="min-h-[44px] min-w-0 flex-1 px-2 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] text-caption text-[var(--text)]"
            >
              {FACES.map((face) => (
                <option key={face} value={face}>
                  {t.paint.faces[face]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={isUploading}
              data-testid="paint-upload-photo-btn"
              className="min-h-[44px] px-3 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium disabled:opacity-60 cursor-pointer disabled:cursor-wait"
            >
              {isUploading ? '…' : t.paint.uploadPhoto}
            </button>
          </div>
          <p className="text-caption text-[var(--muted)] m-0">
            {t.paint.uploadPhotoHint}
          </p>
        </div>

        {/* Desktop keeps the palette in the side panel; mobile uses the palette card below the cube. */}
        {paintMode === '2d' ? (
          renderPalette()
        ) : (
          <div className="hidden md:block">{renderPalette()}</div>
        )}

        {/* Error Display */}
        {errorMsg && (
          <div
            role="alert"
            data-testid="paint-error-box"
            className="p-3 border border-[var(--danger)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--danger)]"
          >
            {errorMsg}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleClearAll}
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer ui-transition"
          >
            {t.paint.clearAll}
          </button>
          <button
            type="button"
            onClick={handleSolvePainted}
            disabled={paintState.size === 4 || isSolving}
            className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium ui-transition ${
              paintState.size === 4
                ? 'bg-[var(--surface-alt)] text-[var(--muted)] border-[var(--border)] cursor-not-allowed'
                : 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] hover:opacity-90 cursor-pointer disabled:opacity-60'
            }`}
          >
            {paintState.size === 4
              ? t.paint.comingSoon4x4
              : isSolving
                ? t.cube.solving
                : t.paint.solveCube}
          </button>
        </div>
      </div>
    </div>
  );
}
