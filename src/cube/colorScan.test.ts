import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPaintStateFromCapturedFaces,
  classifyRgbColor,
  normalizeRgbWithWhiteCenter,
  RgbColor,
  sampleGridFromImageData,
} from './colorScan';
import { FACES, STANDARD_FACE_COLORS } from './engine';
import { Face } from './types';

test('normalizeRgbWithWhiteCenter removes warm indoor cast', () => {
  const warmWhite: RgbColor = { r: 220, g: 195, b: 155 };
  const balancedWhite = normalizeRgbWithWhiteCenter(warmWhite, warmWhite);
  assert.ok(balancedWhite.r >= 240);
  assert.ok(balancedWhite.g >= 240);
  assert.ok(balancedWhite.b >= 240);

  const warmBlue: RgbColor = { r: 25, g: 75, b: 130 };
  const balancedBlue = normalizeRgbWithWhiteCenter(warmBlue, warmWhite);
  assert.equal(classifyRgbColor(balancedBlue), 'B');
});

test('buildPaintStateFromCapturedFaces handles warm-shifted 3x3 stickers accurately', () => {
  const refs: Record<'W' | 'Y' | 'G' | 'B' | 'R' | 'O', RgbColor> = {
    W: { r: 225, g: 200, b: 165 },
    Y: { r: 230, g: 190, b: 25 },
    G: { r: 25, g: 145, b: 75 },
    B: { r: 20, g: 70, b: 140 },
    R: { r: 185, g: 35, b: 40 },
    O: { r: 230, g: 95, b: 20 },
  };

  const captured = {} as Record<Face, RgbColor[]>;
  for (const face of FACES) {
    const color = STANDARD_FACE_COLORS[face];
    captured[face] = Array.from({ length: 9 }, () => ({ ...refs[color] }));
  }

  const paint = buildPaintStateFromCapturedFaces(3, captured);
  assert.equal(paint.size, 3);
  for (const face of FACES) {
    assert.deepEqual(
      paint.faces[face],
      Array(9).fill(STANDARD_FACE_COLORS[face])
    );
  }
});

test('sampleGridFromImageData samples 2x2 grid regions accurately', () => {
  const width = 40;
  const height = 40;
  const data = new Uint8ClampedArray(width * height * 4);
  const paintCell = (x0: number, y0: number, r: number, g: number, b: number) => {
    for (let y = y0; y < y0 + 20; y++) {
      for (let x = x0; x < x0 + 20; x++) {
        const idx = (y * width + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
  };
  paintCell(0, 0, 245, 245, 245); // W
  paintCell(20, 0, 195, 35, 50); // R
  paintCell(0, 20, 20, 85, 195); // B
  paintCell(20, 20, 245, 215, 20); // Y

  const sampled = sampleGridFromImageData(data, width, height, 0, 0, 40, 2);
  assert.equal(sampled.length, 4);
  assert.equal(classifyRgbColor(sampled[0]), 'W');
  assert.equal(classifyRgbColor(sampled[1]), 'R');
  assert.equal(classifyRgbColor(sampled[2]), 'B');
  assert.equal(classifyRgbColor(sampled[3]), 'Y');
});
