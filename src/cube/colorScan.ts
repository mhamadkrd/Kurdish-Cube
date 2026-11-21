import { CubeSize, Face, PaintState, StickerColor } from './types';
import { FACES, STANDARD_FACE_COLORS } from './engine';

export type RgbColor = { r: number; g: number; b: number };
export type LabColor = { L: number; a: number; b: number };

const DEFAULT_RGB_REFS: Record<StickerColor, RgbColor> = {
  W: { r: 245, g: 245, b: 245 },
  Y: { r: 245, g: 215, b: 20 },
  G: { r: 20, g: 160, b: 95 },
  B: { r: 20, g: 85, b: 195 },
  R: { r: 195, g: 35, b: 50 },
  O: { r: 245, g: 105, b: 20 },
};

function clampChannel(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/**
 * Normalize an RGB reading using a measured white-center sticker to compensate
 * for warm tungsten or cool LED ambient lighting casts.
 */
export function normalizeRgbWithWhiteCenter(
  rgb: RgbColor,
  whiteCenter?: RgbColor
): RgbColor {
  if (!whiteCenter) return rgb;
  const wr = Math.max(40, whiteCenter.r);
  const wg = Math.max(40, whiteCenter.g);
  const wb = Math.max(40, whiteCenter.b);

  const gainR = Math.max(0.7, Math.min(2.2, 245 / wr));
  const gainG = Math.max(0.7, Math.min(2.2, 245 / wg));
  const gainB = Math.max(0.7, Math.min(2.2, 245 / wb));

  return {
    r: clampChannel(rgb.r * gainR),
    g: clampChannel(rgb.g * gainG),
    b: clampChannel(rgb.b * gainB),
  };
}

export function rgbToLab(rgb: RgbColor): LabColor {
  const srgb = [rgb.r / 255, rgb.g / 255, rgb.b / 255].map((c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );

  // D65 reference
  const x = (srgb[0] * 0.4124 + srgb[1] * 0.3576 + srgb[2] * 0.1805) / 0.95047;
  const y = (srgb[0] * 0.2126 + srgb[1] * 0.7152 + srgb[2] * 0.0722) / 1.0;
  const z = (srgb[0] * 0.0193 + srgb[1] * 0.1192 + srgb[2] * 0.9505) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

const DEFAULT_LAB_REFS: Record<StickerColor, LabColor> = {
  W: rgbToLab(DEFAULT_RGB_REFS.W),
  Y: rgbToLab(DEFAULT_RGB_REFS.Y),
  G: rgbToLab(DEFAULT_RGB_REFS.G),
  B: rgbToLab(DEFAULT_RGB_REFS.B),
  R: rgbToLab(DEFAULT_RGB_REFS.R),
  O: rgbToLab(DEFAULT_RGB_REFS.O),
};

export function labDistanceSq(c1: LabColor, c2: LabColor): number {
  const dL = (c1.L - c2.L) * 0.65; // lower L weight reduces sensitivity to shadows
  const da = c1.a - c2.a;
  const db = c1.b - c2.b;
  return dL * dL + da * da + db * db;
}

export function classifyRgbColor(
  rgb: RgbColor,
  customRefs?: Partial<Record<StickerColor, LabColor>>
): StickerColor {
  const lab = rgbToLab(rgb);
  const refs = customRefs ? { ...DEFAULT_LAB_REFS, ...customRefs } : DEFAULT_LAB_REFS;

  let bestColor: StickerColor = 'W';
  let bestDist = Infinity;

  (Object.keys(refs) as StickerColor[]).forEach((c) => {
    const d = labDistanceSq(lab, refs[c]);
    if (d < bestDist) {
      bestDist = d;
      bestColor = c;
    }
  });

  return bestColor;
}

/**
 * Sample N x N sticker regions inside a cropped square ROI of a canvas ImageData.
 */
export function sampleGridFromImageData(
  data: Uint8ClampedArray,
  imgWidth: number,
  imgHeight: number,
  roiX: number,
  roiY: number,
  roiSize: number,
  gridN: CubeSize
): RgbColor[] {
  const out: RgbColor[] = [];
  const cell = roiSize / gridN;
  const pad = cell * 0.28; // average central 44% of each sticker cell

  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      const x0 = Math.max(0, Math.floor(roiX + c * cell + pad));
      const x1 = Math.min(imgWidth, Math.ceil(roiX + (c + 1) * cell - pad));
      const y0 = Math.max(0, Math.floor(roiY + r * cell + pad));
      const y1 = Math.min(imgHeight, Math.ceil(roiY + (r + 1) * cell - pad));

      const pixels: Array<{ r: number; g: number; b: number; brightness: number }> = [];

      for (let py = y0; py < y1; py += 2) {
        for (let px = x0; px < x1; px += 2) {
          const idx = (py * imgWidth + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          pixels.push({ r, g, b, brightness: 0.299 * r + 0.587 * g + 0.114 * b });
        }
      }

      if (pixels.length === 0) {
        out.push({ r: 128, g: 128, b: 128 });
      } else {
        // Ignore glare and deep shadow pixels before averaging.
        pixels.sort((a, b) => a.brightness - b.brightness);
        const trim = Math.floor(pixels.length * 0.15);
        const stable = pixels.slice(trim, Math.max(trim + 1, pixels.length - trim));
        const sums = stable.reduce(
          (acc, pixel) => ({ r: acc.r + pixel.r, g: acc.g + pixel.g, b: acc.b + pixel.b }),
          { r: 0, g: 0, b: 0 }
        );
        out.push({
          r: Math.round(sums.r / stable.length),
          g: Math.round(sums.g / stable.length),
          b: Math.round(sums.b / stable.length),
        });
      }
    }
  }

  return out;
}

/**
 * Build calibrated PaintState from captured per-face RGB grids.
 * For 3x3, normalizes white balance against U[4] and uses all 6 scanned center
 * stickers as dynamic Lab references.
 */
export function buildPaintStateFromCapturedFaces(
  size: CubeSize,
  capturedRgb: Record<Face, RgbColor[]>
): PaintState {
  const whiteCenter = size === 3 ? capturedRgb.U?.[4] : undefined;
  const customRefs: Partial<Record<StickerColor, LabColor>> = {};

  if (size === 3) {
    for (const face of FACES) {
      const centerRgb = capturedRgb[face]?.[4];
      if (centerRgb) {
        const balancedCenter = normalizeRgbWithWhiteCenter(centerRgb, whiteCenter);
        customRefs[STANDARD_FACE_COLORS[face]] = rgbToLab(balancedCenter);
      }
    }
  }

  const faces: PaintState['faces'] = {
    U: [],
    D: [],
    L: [],
    R: [],
    F: [],
    B: [],
  };

  for (const face of FACES) {
    const rgbs = capturedRgb[face] ?? [];
    faces[face] = rgbs.map((rgb, idx) => {
      if (size === 3 && idx === 4) {
        return STANDARD_FACE_COLORS[face];
      }
      const balanced = normalizeRgbWithWhiteCenter(rgb, whiteCenter);
      return classifyRgbColor(balanced, size === 3 ? customRefs : undefined);
    });
  }

  return { size, faces };
}
