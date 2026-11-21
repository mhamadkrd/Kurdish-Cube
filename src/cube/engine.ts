import {
  Axis,
  CubeSize,
  CubeState,
  Face,
  MoveSpec,
  StickerColor,
} from './types';

export const FACES: Face[] = ['U', 'D', 'L', 'R', 'F', 'B'];

export const STANDARD_FACE_COLORS: Record<Face, StickerColor> = {
  U: 'W',
  D: 'Y',
  F: 'G',
  B: 'B',
  R: 'R',
  L: 'O',
};

export const ALL_COLORS: StickerColor[] = ['W', 'Y', 'G', 'B', 'R', 'O'];

export const STICKER_HEX: Record<StickerColor, string> = {
  W: '#FFFFFF',
  Y: '#FFD500',
  G: '#009E60',
  B: '#0051BA',
  R: '#C41E3A',
  O: '#FF5800',
};

export function createSolvedState(size: CubeSize): CubeState {
  const count = size * size;
  return {
    size,
    faces: {
      U: Array(count).fill(STANDARD_FACE_COLORS.U),
      D: Array(count).fill(STANDARD_FACE_COLORS.D),
      L: Array(count).fill(STANDARD_FACE_COLORS.L),
      R: Array(count).fill(STANDARD_FACE_COLORS.R),
      F: Array(count).fill(STANDARD_FACE_COLORS.F),
      B: Array(count).fill(STANDARD_FACE_COLORS.B),
    },
  };
}

export function cloneState(state: CubeState): CubeState {
  return {
    size: state.size,
    faces: {
      U: [...state.faces.U],
      D: [...state.faces.D],
      L: [...state.faces.L],
      R: [...state.faces.R],
      F: [...state.faces.F],
      B: [...state.faces.B],
    },
  };
}

export function isSolved(state: CubeState): boolean {
  const seenColors = new Set<StickerColor>();
  for (const face of FACES) {
    const stickers = state.faces[face];
    const first = stickers[0];
    if (seenColors.has(first)) return false;
    seenColors.add(first);
    for (let i = 1; i < stickers.length; i++) {
      if (stickers[i] !== first) return false;
    }
  }
  return seenColors.size === 6;
}

/**
 * Convert (face, row, col) into integer 3D sticker coordinates (x, y, z) in [0..size-1]
 * and integer outward normal (nx, ny, nz).
 */
function stickerTo3D(
  size: CubeSize,
  face: Face,
  row: number,
  col: number
): { x: number; y: number; z: number; nx: number; ny: number; nz: number } {
  const max = size - 1;
  switch (face) {
    case 'U':
      return { x: col, y: max, z: row, nx: 0, ny: 1, nz: 0 };
    case 'D':
      return { x: col, y: 0, z: max - row, nx: 0, ny: -1, nz: 0 };
    case 'F':
      return { x: col, y: max - row, z: max, nx: 0, ny: 0, nz: 1 };
    case 'B':
      return { x: max - col, y: max - row, z: 0, nx: 0, ny: 0, nz: -1 };
    case 'R':
      return { x: max, y: max - row, z: max - col, nx: 1, ny: 0, nz: 0 };
    case 'L':
      return { x: 0, y: max - row, z: col, nx: -1, ny: 0, nz: 0 };
  }
}

function normalToFace(nx: number, ny: number, nz: number): Face {
  if (ny === 1) return 'U';
  if (ny === -1) return 'D';
  if (nz === 1) return 'F';
  if (nz === -1) return 'B';
  if (nx === 1) return 'R';
  return 'L';
}

function coordsToFaceIndex(
  size: CubeSize,
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number
): { face: Face; idx: number } {
  const max = size - 1;
  const face = normalToFace(nx, ny, nz);
  let row = 0;
  let col = 0;
  switch (face) {
    case 'U':
      col = x;
      row = z;
      break;
    case 'D':
      col = x;
      row = max - z;
      break;
    case 'F':
      col = x;
      row = max - y;
      break;
    case 'B':
      col = max - x;
      row = max - y;
      break;
    case 'R':
      col = max - z;
      row = max - y;
      break;
    case 'L':
      col = z;
      row = max - y;
      break;
  }
  return { face, idx: row * size + col };
}

/**
 * Rotate integer grid coordinate (0..size-1) by +90 or -90 degrees around an axis.
 * Using doubled coordinates (2*c - (size-1)) avoids floating point rounding entirely.
 */
function rotatePoint90(
  size: CubeSize,
  x: number,
  y: number,
  z: number,
  axis: Axis,
  dir: 1 | -1
): [number, number, number] {
  const m = size - 1;
  const dx = 2 * x - m;
  const dy = 2 * y - m;
  const dz = 2 * z - m;

  let rx = dx;
  let ry = dy;
  let rz = dz;

  if (axis === 'x') {
    if (dir === 1) {
      ry = -dz;
      rz = dy;
    } else {
      ry = dz;
      rz = -dy;
    }
  } else if (axis === 'y') {
    if (dir === 1) {
      rx = dz;
      rz = -dx;
    } else {
      rx = -dz;
      rz = dx;
    }
  } else {
    if (dir === 1) {
      rx = -dy;
      ry = dx;
    } else {
      rx = dy;
      ry = -dx;
    }
  }

  return [(rx + m) >> 1, (ry + m) >> 1, (rz + m) >> 1];
}

function rotateNormal90(
  nx: number,
  ny: number,
  nz: number,
  axis: Axis,
  dir: 1 | -1
): [number, number, number] {
  if (axis === 'x') {
    return dir === 1 ? [nx, -nz, ny] : [nx, nz, -ny];
  }
  if (axis === 'y') {
    return dir === 1 ? [nz, ny, -nx] : [-nz, ny, nx];
  }
  return dir === 1 ? [-ny, nx, nz] : [ny, -nx, nz];
}

export function parseMove(moveStr: string, size: CubeSize): MoveSpec {
  const trimmed = moveStr.trim();
  if (!trimmed) {
    throw new Error('Empty move notation');
  }

  // Whole-cube rotations x, y, z
  if (trimmed[0] === 'x' || trimmed[0] === 'y' || trimmed[0] === 'z') {
    const rot = trimmed[0];
    const suffix = trimmed.slice(1);
    const axis: Axis = rot;
    const baseDir: 1 | -1 = -1; // x follows R, y follows U, z follows F
    let direction: 1 | -1 = baseDir;
    let turns: 1 | 2 = 1;
    if (suffix === "'") direction = 1;
    else if (suffix === '2') turns = 2;
    else if (suffix !== '') throw new Error(`Invalid move suffix in ${moveStr}`);

    const allLayers = Array.from({ length: size }, (_, i) => i);
    return {
      notation: trimmed,
      face: rot === 'x' ? 'R' : rot === 'y' ? 'U' : 'F',
      axis,
      layers: allLayers,
      direction,
      turns,
      isInner: false,
      isWide: false,
    };
  }

  const isInner = trimmed.startsWith('2');
  const body = isInner ? trimmed.slice(1) : trimmed;
  const firstChar = body[0];
  const isLowerWide =
    !isInner &&
    (firstChar === 'u' ||
      firstChar === 'd' ||
      firstChar === 'l' ||
      firstChar === 'r' ||
      firstChar === 'f' ||
      firstChar === 'b');
  const isSlice = firstChar === 'M' || firstChar === 'E' || firstChar === 'S';
  const face = (
    isSlice
      ? firstChar === 'M'
        ? 'L'
        : firstChar === 'E'
          ? 'D'
          : 'F'
      : isLowerWide
        ? firstChar.toUpperCase()
        : firstChar
  ) as Face;
  const isWide = isLowerWide || (!isSlice && body.length >= 2 && body[1] === 'w');
  const suffix = body.slice(!isLowerWide && isWide ? 2 : 1);

  if (!isSlice && !FACES.includes(face)) {
    throw new Error(`Invalid move notation: ${moveStr}`);
  }
  if (isInner && size < 4) {
    throw new Error(`Inner slice move ${moveStr} requires 4x4 cube`);
  }
  if (isWide && size < 3) {
    throw new Error(`Wide move ${moveStr} requires 3x3 or 4x4 cube`);
  }
  if (isSlice && size !== 3) {
    throw new Error(`Middle slice move ${moveStr} requires 3x3 cube`);
  }

  let axis: Axis;
  let baseDir: 1 | -1;
  let outerLayer: number;
  let innerLayer: number;

  const max = size - 1;
  switch (face) {
    case 'R':
      axis = 'x';
      baseDir = -1;
      outerLayer = max;
      innerLayer = max - 1;
      break;
    case 'L':
      axis = 'x';
      baseDir = 1;
      outerLayer = 0;
      innerLayer = 1;
      break;
    case 'U':
      axis = 'y';
      baseDir = -1;
      outerLayer = max;
      innerLayer = max - 1;
      break;
    case 'D':
      axis = 'y';
      baseDir = 1;
      outerLayer = 0;
      innerLayer = 1;
      break;
    case 'F':
      axis = 'z';
      baseDir = -1;
      outerLayer = max;
      innerLayer = max - 1;
      break;
    case 'B':
      axis = 'z';
      baseDir = 1;
      outerLayer = 0;
      innerLayer = 1;
      break;
  }

  let direction: 1 | -1 = baseDir;
  let turns: 1 | 2 = 1;

  if (suffix === "'") {
    direction = (baseDir * -1) as 1 | -1;
  } else if (suffix === '2') {
    turns = 2;
  } else if (suffix !== '') {
    throw new Error(`Invalid move suffix in ${moveStr}`);
  }

  const layers = isSlice
    ? [1]
    : isInner
      ? [innerLayer]
      : isWide
        ? [outerLayer, innerLayer]
        : [outerLayer];

  return {
    notation: trimmed,
    face,
    axis,
    layers,
    direction,
    turns,
    isInner,
    isWide,
  };
}

export function applyMove(state: CubeState, moveStr: string): CubeState {
  const spec = parseMove(moveStr, state.size);
  const next = cloneState(state);
  const { size } = state;
  const layerSet = new Set(spec.layers);

  for (let t = 0; t < spec.turns; t++) {
    const prev = cloneState(next);
    for (const face of FACES) {
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const p = stickerTo3D(size, face, row, col);
          const coordOnAxis =
            spec.axis === 'x' ? p.x : spec.axis === 'y' ? p.y : p.z;
          if (!layerSet.has(coordOnAxis)) continue;

          const [nx, ny, nz] = rotateNormal90(
            p.nx,
            p.ny,
            p.nz,
            spec.axis,
            spec.direction
          );
          const [rx, ry, rz] = rotatePoint90(
            size,
            p.x,
            p.y,
            p.z,
            spec.axis,
            spec.direction
          );
          const dest = coordsToFaceIndex(size, rx, ry, rz, nx, ny, nz);
          next.faces[dest.face][dest.idx] = prev.faces[face][row * size + col];
        }
      }
    }
  }

  return next;
}

export function applyMoves(state: CubeState, moves: string[]): CubeState {
  let curr = cloneState(state);
  for (const m of moves) {
    if (m.trim()) {
      curr = applyMove(curr, m);
    }
  }
  return curr;
}

export function invertMove(moveStr: string): string {
  const trimmed = moveStr.trim();
  if (trimmed.endsWith("'")) return trimmed.slice(0, -1);
  if (trimmed.endsWith('2')) return trimmed;
  return `${trimmed}'`;
}

export function invertMoves(moves: string[]): string[] {
  return [...moves].reverse().map(invertMove);
}

export function verifySolution(state: CubeState, moves: string[]): boolean {
  try {
    const end = applyMoves(state, moves);
    return isSolved(end);
  } catch {
    return false;
  }
}

/**
 * Convert 3x3 CubeState into Kociemba 54-char facelet string (U R F D L B order).
 */
export function toKociembaString(state: CubeState): string {
  if (state.size !== 3) {
    throw new Error('Kociemba string requires a 3x3 cube');
  }
  const colorToFace: Partial<Record<StickerColor, Face>> = {};
  for (const face of FACES) {
    colorToFace[state.faces[face][4]] = face;
  }
  const order: Face[] = ['U', 'R', 'F', 'D', 'L', 'B'];
  let out = '';
  for (const f of order) {
    for (const c of state.faces[f]) {
      const mapped = colorToFace[c];
      if (!mapped) {
        throw new Error(`Invalid center color mapping for ${c}`);
      }
      out += mapped;
    }
  }
  return out;
}

export function generateScramble(size: CubeSize, customLength?: number): string[] {
  const defaultLen = size === 2 ? 10 : size === 3 ? 20 : 40;
  const length =
    customLength !== undefined
      ? Math.max(1, Math.min(80, Math.round(customLength)))
      : defaultLen;
  const modifiers = ['', "'", '2'];
  const baseFaces: string[] =
    size === 2
      ? ['U', 'R', 'F']
      : size === 3
        ? ['U', 'D', 'L', 'R', 'F', 'B']
        : ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Rw', 'Fw'];

  const axisOf = (moveBase: string): Axis => {
    const f = moveBase[0];
    if (f === 'U' || f === 'D') return 'y';
    if (f === 'L' || f === 'R') return 'x';
    return 'z';
  };

  const result: string[] = [];
  let prevBase = '';
  let prevAxis: Axis | null = null;
  let prevPrevAxis: Axis | null = null;

  for (let i = 0; i < length; i++) {
    let candidate = '';
    while (true) {
      const pick = baseFaces[Math.floor(Math.random() * baseFaces.length)];
      const ax = axisOf(pick);
      if (pick === prevBase) continue;
      // Prevent U D U style cancellations
      if (prevAxis === ax && prevPrevAxis === ax) continue;
      candidate = pick;
      break;
    }
    const mod = modifiers[Math.floor(Math.random() * modifiers.length)];
    result.push(`${candidate}${mod}`);
    prevPrevAxis = prevAxis;
    prevAxis = axisOf(candidate);
    prevBase = candidate;
  }

  return result;
}

export function validateScrambleNotation(
  input: string,
  size: CubeSize
): { valid: true; moves: string[] } | { valid: false; reason: 'empty' | 'invalidToken'; token?: string } {
  const tokens = input
    .trim()
    .split(/\s+/)
    .filter((tok) => tok.length > 0);
  if (tokens.length === 0) {
    return { valid: false, reason: 'empty' };
  }

  const pattern2or3 = /^[UDLRFB]['2]?$/;
  const pattern4 = /^(?:2?[UDLRFB]|[UDLRFB]w|[udlrfb])['2]?$/;

  for (const tok of tokens) {
    const ok = size === 4 ? pattern4.test(tok) : pattern2or3.test(tok);
    if (!ok) {
      return { valid: false, reason: 'invalidToken', token: tok };
    }
    try {
      parseMove(tok, size);
    } catch {
      return { valid: false, reason: 'invalidToken', token: tok };
    }
  }

  return { valid: true, moves: tokens };
}
