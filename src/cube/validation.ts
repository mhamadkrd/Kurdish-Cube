import {
  ALL_COLORS,
  applyMove,
  cloneState,
  createSolvedState,
  FACES,
} from './engine';
import {
  CubeState,
  Face,
  PaintState,
  StickerColor,
  ValidationResult,
} from './types';

// 3x3 corner sticker positions in CW order starting from U/D face
const CORNERS_3X3: Array<[Face, number, Face, number, Face, number]> = [
  ['U', 8, 'R', 0, 'F', 2], // URF
  ['U', 6, 'F', 0, 'L', 2], // UFL
  ['U', 0, 'L', 0, 'B', 2], // ULB
  ['U', 2, 'B', 0, 'R', 2], // UBR
  ['D', 2, 'F', 8, 'R', 6], // DFR
  ['D', 0, 'L', 8, 'F', 6], // DLF
  ['D', 6, 'B', 8, 'L', 6], // DBL
  ['D', 8, 'R', 8, 'B', 6], // DRB
];

const CORNER_FACES: Array<[Face, Face, Face]> = [
  ['U', 'R', 'F'],
  ['U', 'F', 'L'],
  ['U', 'L', 'B'],
  ['U', 'B', 'R'],
  ['D', 'F', 'R'],
  ['D', 'L', 'F'],
  ['D', 'B', 'L'],
  ['D', 'R', 'B'],
];

// 3x3 edge sticker positions [primary, secondary]
const EDGES_3X3: Array<[Face, number, Face, number]> = [
  ['U', 5, 'R', 1], // UR
  ['U', 7, 'F', 1], // UF
  ['U', 3, 'L', 1], // UL
  ['U', 1, 'B', 1], // UB
  ['D', 5, 'R', 7], // DR
  ['D', 1, 'F', 7], // DF
  ['D', 3, 'L', 7], // DL
  ['D', 7, 'B', 7], // DB
  ['F', 5, 'R', 3], // FR
  ['F', 3, 'L', 5], // FL
  ['B', 5, 'L', 3], // BL
  ['B', 3, 'R', 5], // BR
];

const EDGE_FACES: Array<[Face, Face]> = [
  ['U', 'R'],
  ['U', 'F'],
  ['U', 'L'],
  ['U', 'B'],
  ['D', 'R'],
  ['D', 'F'],
  ['D', 'L'],
  ['D', 'B'],
  ['F', 'R'],
  ['F', 'L'],
  ['B', 'L'],
  ['B', 'R'],
];

// 2x2 corner sticker positions in CW order starting from U/D face
export const CORNERS_2X2: Array<[Face, number, Face, number, Face, number]> = [
  ['U', 3, 'R', 0, 'F', 1], // URF
  ['U', 2, 'F', 0, 'L', 1], // UFL
  ['U', 0, 'L', 0, 'B', 1], // ULB
  ['U', 1, 'B', 0, 'R', 1], // UBR
  ['D', 1, 'F', 3, 'R', 2], // DFR
  ['D', 0, 'L', 3, 'F', 2], // DLF
  ['D', 2, 'B', 3, 'L', 2], // DBL (index 6)
  ['D', 3, 'R', 3, 'B', 2], // DRB
];

function rotateCube2x2(state: CubeState, axis: 'x' | 'y' | 'z'): CubeState {
  if (axis === 'x') return applyMove(applyMove(state, 'R'), "L'");
  if (axis === 'y') return applyMove(applyMove(state, 'U'), "D'");
  return applyMove(applyMove(state, 'F'), "B'");
}

let cached24Orientations: CubeState[] | null = null;

export function get24Solved2x2Orientations(): CubeState[] {
  if (cached24Orientations) return cached24Orientations;
  const seen = new Set<string>();
  const list: CubeState[] = [];
  const start = createSolvedState(2);
  const queue: CubeState[] = [start];

  const keyOf = (s: CubeState) => FACES.map((f) => s.faces[f].join('')).join('|');
  seen.add(keyOf(start));
  list.push(start);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const axis of ['x', 'y', 'z'] as const) {
      const next = rotateCube2x2(curr, axis);
      const k = keyOf(next);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(next);
        queue.push(next);
      }
    }
  }

  cached24Orientations = list;
  return list;
}

function permutationParity(perm: number[]): number {
  const visited = Array(perm.length).fill(false);
  let parity = 0;
  for (let i = 0; i < perm.length; i++) {
    if (visited[i]) continue;
    let cycleLen = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = true;
      j = perm[j];
      cycleLen++;
    }
    if (cycleLen > 1) {
      parity ^= (cycleLen - 1) & 1;
    }
  }
  return parity;
}

function checkCompletenessAndCounts(paint: PaintState):
  | { ok: true; state: CubeState }
  | { ok: false; result: ValidationResult } {
  const expectedPerColor = paint.size * paint.size;
  const counts: Record<StickerColor, number> = {
    W: 0,
    Y: 0,
    G: 0,
    B: 0,
    R: 0,
    O: 0,
  };

  for (const face of FACES) {
    for (const sticker of paint.faces[face]) {
      if (sticker === null) {
        return {
          ok: false,
          result: { valid: false, error: { code: 'incomplete' } },
        };
      }
      counts[sticker]++;
    }
  }

  for (const color of ALL_COLORS) {
    if (counts[color] !== expectedPerColor) {
      return {
        ok: false,
        result: {
          valid: false,
          error: {
            code: 'colorCount',
            color,
            actual: counts[color],
            expected: expectedPerColor,
          },
        },
      };
    }
  }

  return {
    ok: true,
    state: cloneState(paint as CubeState),
  };
}

export function validatePaintState(paint: PaintState): ValidationResult {
  const base = checkCompletenessAndCounts(paint);
  if (!base.ok) return base.result;
  const state = base.state;

  if (state.size === 4) {
    return { valid: true, state };
  }

  if (state.size === 2) {
    return validate2x2State(state);
  }

  return validate3x3State(state);
}

export function validate2x2State(state: CubeState): ValidationResult {
  if (state.size !== 2) {
    throw new Error('Expected 2x2 state');
  }

  // Verify 4 of each color
  const counts: Record<StickerColor, number> = {
    W: 0,
    Y: 0,
    G: 0,
    B: 0,
    R: 0,
    O: 0,
  };
  for (const f of FACES) {
    for (const c of state.faces[f]) counts[c]++;
  }
  for (const c of ALL_COLORS) {
    if (counts[c] !== 4) {
      return {
        valid: false,
        error: { code: 'colorCount', color: c, actual: counts[c], expected: 4 },
      };
    }
  }

  // DBL corner is index 6: ['D', 2, 'B', 3, 'L', 2]
  const dblPos = CORNERS_2X2[6];
  const dblColors = [
    state.faces[dblPos[0]][dblPos[1]],
    state.faces[dblPos[2]][dblPos[3]],
    state.faces[dblPos[4]][dblPos[5]],
  ];

  const orientations = get24Solved2x2Orientations();
  const targetSolved = orientations.find((ori) => {
    return (
      ori.faces[dblPos[0]][dblPos[1]] === dblColors[0] &&
      ori.faces[dblPos[2]][dblPos[3]] === dblColors[1] &&
      ori.faces[dblPos[4]][dblPos[5]] === dblColors[2]
    );
  });

  if (!targetSolved) {
    return { valid: false, error: { code: 'invalidCorner' } };
  }

  const colorToFace: Partial<Record<StickerColor, Face>> = {};
  for (const f of FACES) {
    colorToFace[targetSolved.faces[f][0]] = f;
  }

  const seenCorners = new Set<number>();
  let twistSum = 0;

  for (let slot = 0; slot < 8; slot++) {
    const pos = CORNERS_2X2[slot];
    const f0 = colorToFace[state.faces[pos[0]][pos[1]]]!;
    const f1 = colorToFace[state.faces[pos[2]][pos[3]]]!;
    const f2 = colorToFace[state.faces[pos[4]][pos[5]]]!;
    const cubie: [Face, Face, Face] = [f0, f1, f2];

    let matchedId = -1;
    let matchedOri = 0;

    for (let id = 0; id < 8; id++) {
      const target = CORNER_FACES[id];
      for (let ori = 0; ori < 3; ori++) {
        if (
          cubie[ori] === target[0] &&
          cubie[(ori + 1) % 3] === target[1] &&
          cubie[(ori + 2) % 3] === target[2]
        ) {
          matchedId = id;
          matchedOri = ori;
          break;
        }
      }
      if (matchedId !== -1) break;
    }

    if (matchedId === -1) {
      return { valid: false, error: { code: 'invalidCorner' } };
    }
    if (seenCorners.has(matchedId)) {
      return { valid: false, error: { code: 'duplicatePiece' } };
    }
    seenCorners.add(matchedId);
    twistSum += matchedOri;
  }

  if (twistSum % 3 !== 0) {
    return { valid: false, error: { code: 'twistedCorner' } };
  }

  return { valid: true, state, targetSolved };
}

export function validate3x3State(state: CubeState): ValidationResult {
  if (state.size !== 3) {
    throw new Error('Expected 3x3 state');
  }

  const counts: Record<StickerColor, number> = {
    W: 0,
    Y: 0,
    G: 0,
    B: 0,
    R: 0,
    O: 0,
  };
  for (const f of FACES) {
    for (const c of state.faces[f]) counts[c]++;
  }
  for (const c of ALL_COLORS) {
    if (counts[c] !== 9) {
      return {
        valid: false,
        error: { code: 'colorCount', color: c, actual: counts[c], expected: 9 },
      };
    }
  }

  const colorToFace: Partial<Record<StickerColor, Face>> = {};
  for (const f of FACES) {
    const centerColor = state.faces[f][4];
    if (colorToFace[centerColor]) {
      return { valid: false, error: { code: 'invalidCenters' } };
    }
    colorToFace[centerColor] = f;
  }
  if (Object.keys(colorToFace).length !== 6) {
    return { valid: false, error: { code: 'invalidCenters' } };
  }

  // Validate 8 corners
  const cornerPerm: number[] = [];
  const seenCorners = new Set<number>();
  let twistSum = 0;

  for (let slot = 0; slot < 8; slot++) {
    const pos = CORNERS_3X3[slot];
    const cubie: [Face, Face, Face] = [
      colorToFace[state.faces[pos[0]][pos[1]]]!,
      colorToFace[state.faces[pos[2]][pos[3]]]!,
      colorToFace[state.faces[pos[4]][pos[5]]]!,
    ];

    let matchedId = -1;
    let matchedOri = 0;

    for (let id = 0; id < 8; id++) {
      const target = CORNER_FACES[id];
      for (let ori = 0; ori < 3; ori++) {
        if (
          cubie[ori] === target[0] &&
          cubie[(ori + 1) % 3] === target[1] &&
          cubie[(ori + 2) % 3] === target[2]
        ) {
          matchedId = id;
          matchedOri = ori;
          break;
        }
      }
      if (matchedId !== -1) break;
    }

    if (matchedId === -1) {
      return { valid: false, error: { code: 'invalidCorner' } };
    }
    if (seenCorners.has(matchedId)) {
      return { valid: false, error: { code: 'duplicatePiece' } };
    }
    seenCorners.add(matchedId);
    cornerPerm.push(matchedId);
    twistSum += matchedOri;
  }

  // Validate 12 edges
  const edgePerm: number[] = [];
  const seenEdges = new Set<number>();
  let flipSum = 0;

  for (let slot = 0; slot < 12; slot++) {
    const pos = EDGES_3X3[slot];
    const f0 = colorToFace[state.faces[pos[0]][pos[1]]]!;
    const f1 = colorToFace[state.faces[pos[2]][pos[3]]]!;

    let matchedId = -1;
    let matchedFlip = 0;

    for (let id = 0; id < 12; id++) {
      const target = EDGE_FACES[id];
      if (f0 === target[0] && f1 === target[1]) {
        matchedId = id;
        matchedFlip = 0;
        break;
      }
      if (f0 === target[1] && f1 === target[0]) {
        matchedId = id;
        matchedFlip = 1;
        break;
      }
    }

    if (matchedId === -1) {
      return { valid: false, error: { code: 'invalidEdge' } };
    }
    if (seenEdges.has(matchedId)) {
      return { valid: false, error: { code: 'duplicatePiece' } };
    }
    seenEdges.add(matchedId);
    edgePerm.push(matchedId);
    flipSum += matchedFlip;
  }

  if (twistSum % 3 !== 0) {
    return { valid: false, error: { code: 'twistedCorner' } };
  }
  if (flipSum % 2 !== 0) {
    return { valid: false, error: { code: 'flippedEdge' } };
  }
  if (permutationParity(cornerPerm) !== permutationParity(edgePerm)) {
    return { valid: false, error: { code: 'swappedPieces' } };
  }

  return { valid: true, state };
}
