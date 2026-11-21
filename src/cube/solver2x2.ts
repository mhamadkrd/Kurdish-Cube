import { applyMove, FACES } from './engine';
import { CubeState, Face, StickerColor } from './types';
import { CORNERS_2X2, validate2x2State } from './validation';

/**
 * Optimal 2x2 solver using Bidirectional BFS on {U, U', U2, R, R', R2, F, F', F2}
 * with DBL (corner 6) fixed. God's number in this generator set is 11 moves (HTM).
 */

const MOVES_2X2 = ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2'] as const;
const INVERSE_MOVE_INDEX = [1, 0, 2, 4, 3, 5, 7, 6, 8];
const MOVE_GROUP = [0, 0, 0, 1, 1, 1, 2, 2, 2]; // 0=U, 1=R, 2=F

// Corners excluding DBL (index 6): [0: URF, 1: UFL, 2: ULB, 3: UBR, 4: DFR, 5: DLF, 7: DRB]
const ACTIVE_SLOTS = [0, 1, 2, 3, 4, 5, 7] as const;

const CORNER_FACES_LIST: Array<[Face, Face, Face]> = [
  ['U', 'R', 'F'],
  ['U', 'F', 'L'],
  ['U', 'L', 'B'],
  ['U', 'B', 'R'],
  ['D', 'F', 'R'],
  ['D', 'L', 'F'],
  ['D', 'B', 'L'],
  ['D', 'R', 'B'],
];

const FACTORIALS = [1, 1, 2, 6, 24, 120, 720, 5040];

// Precompute corner permutation & orientation transitions for the 9 moves on the 7 active corners.
// Actually let's derive the exact 7-corner permutation & orientation move table directly from our engine!
type MoveTableEntry = {
  perm: number[]; // length 7: newSlot -> oldSlot
  oriDelta: number[]; // length 7: orientation added at newSlot
};

let moveTables: MoveTableEntry[] | null = null;

function getMoveTables(): MoveTableEntry[] {
  if (moveTables) return moveTables;

  // Build reference solved state where each of 7 active slots has distinct corner IDs
  const slotToActiveIdx = new Map<number, number>();
  ACTIVE_SLOTS.forEach((slot, idx) => slotToActiveIdx.set(slot, idx));

  // Represent state by reading standard solved state after applying each move
  const base: CubeState = {
    size: 2,
    faces: {
      U: ['W', 'W', 'W', 'W'],
      D: ['Y', 'Y', 'Y', 'Y'],
      L: ['O', 'O', 'O', 'O'],
      R: ['R', 'R', 'R', 'R'],
      F: ['G', 'G', 'G', 'G'],
      B: ['B', 'B', 'B', 'B'],
    },
  };

  const colorToFace: Record<StickerColor, Face> = {
    W: 'U',
    Y: 'D',
    O: 'L',
    R: 'R',
    G: 'F',
    B: 'B',
  };

  moveTables = MOVES_2X2.map((m) => {
    const moved = applyMove(base, m);
    const perm = new Array<number>(7);
    const oriDelta = new Array<number>(7);

    for (let sIdx = 0; sIdx < 7; sIdx++) {
      const slot = ACTIVE_SLOTS[sIdx];
      const pos = CORNERS_2X2[slot];
      const f0 = colorToFace[moved.faces[pos[0]][pos[1]]];
      const f1 = colorToFace[moved.faces[pos[2]][pos[3]]];
      const f2 = colorToFace[moved.faces[pos[4]][pos[5]]];
      const cubie: [Face, Face, Face] = [f0, f1, f2];

      let foundId = -1;
      let foundOri = 0;
      for (let id = 0; id < 8; id++) {
        const target = CORNER_FACES_LIST[id];
        for (let ori = 0; ori < 3; ori++) {
          if (
            cubie[ori] === target[0] &&
            cubie[(ori + 1) % 3] === target[1] &&
            cubie[(ori + 2) % 3] === target[2]
          ) {
            foundId = id;
            foundOri = ori;
            break;
          }
        }
        if (foundId !== -1) break;
      }

      perm[sIdx] = slotToActiveIdx.get(foundId)!;
      oriDelta[sIdx] = foundOri;
    }

    return { perm, oriDelta };
  });

  return moveTables;
}

function encodeState(perm: number[], ori: number[]): number {
  // Lehmer code for 7-element permutation (0..5039)
  let pCode = 0;
  for (let i = 0; i < 7; i++) {
    let smaller = 0;
    for (let j = i + 1; j < 7; j++) {
      if (perm[j] < perm[i]) smaller++;
    }
    pCode += smaller * FACTORIALS[6 - i];
  }

  // Orientation code for first 6 corners in base 3 (7th is fixed by sum % 3 === 0)
  let oCode = 0;
  for (let i = 0; i < 6; i++) {
    oCode = oCode * 3 + ori[i];
  }

  return pCode * 729 + oCode;
}

function decodeState(code: number, permOut: number[], oriOut: number[]): void {
  let oCode = code % 729;
  let pCode = (code - oCode) / 729;

  let sum = 0;
  for (let i = 5; i >= 0; i--) {
    const digit = oCode % 3;
    oriOut[i] = digit;
    sum += digit;
    oCode = (oCode - digit) / 3;
  }
  oriOut[6] = (3 - (sum % 3)) % 3;

  const available = [0, 1, 2, 3, 4, 5, 6];
  for (let i = 0; i < 7; i++) {
    const f = FACTORIALS[6 - i];
    const idx = Math.floor(pCode / f);
    pCode %= f;
    permOut[i] = available[idx];
    available.splice(idx, 1);
  }
}

function applyEncodedMove(
  code: number,
  moveIdx: number,
  tables: MoveTableEntry[],
  permBuf: number[],
  oriBuf: number[],
  nextPerm: number[],
  nextOri: number[]
): number {
  decodeState(code, permBuf, oriBuf);
  const t = tables[moveIdx];
  for (let i = 0; i < 7; i++) {
    const src = t.perm[i];
    nextPerm[i] = permBuf[src];
    nextOri[i] = (oriBuf[src] + t.oriDelta[i]) % 3;
  }
  return encodeState(nextPerm, nextOri);
}

// Precompute backward BFS tree from solved (code = 0) up to depth 5 (13,996 states).
// Combined with forward BFS up to depth 6, covers all 11-move optimal solutions!
type BackEntry = {
  depth: number;
  lastMove: number; // move from parent toward solved (-1 for root)
  parent: number;
};

let backTable: Map<number, BackEntry> | null = null;

function getBackTable(): Map<number, BackEntry> {
  if (backTable) return backTable;

  const tables = getMoveTables();
  const map = new Map<number, BackEntry>();
  map.set(0, { depth: 0, lastMove: -1, parent: -1 });

  let frontier: Array<{ code: number; lastGroup: number }> = [
    { code: 0, lastGroup: -1 },
  ];

  const p1 = new Array<number>(7);
  const o1 = new Array<number>(7);
  const p2 = new Array<number>(7);
  const o2 = new Array<number>(7);

  for (let depth = 1; depth <= 5; depth++) {
    const nextFrontier: Array<{ code: number; lastGroup: number }> = [];
    for (const item of frontier) {
      for (let m = 0; m < 9; m++) {
        if (MOVE_GROUP[m] === item.lastGroup) continue;
        // Apply inverse move to walk backward from solved
        const inv = INVERSE_MOVE_INDEX[m];
        const prevCode = applyEncodedMove(item.code, inv, tables, p1, o1, p2, o2);
        if (!map.has(prevCode)) {
          map.set(prevCode, {
            depth,
            lastMove: m, // applying m to prevCode goes toward solved!
            parent: item.code,
          });
          nextFrontier.push({ code: prevCode, lastGroup: MOVE_GROUP[m] });
        }
      }
    }
    frontier = nextFrontier;
  }

  backTable = map;
  return map;
}

function encode2x2CubeState(state: CubeState, targetSolved: CubeState): number {
  const colorToFace: Partial<Record<StickerColor, Face>> = {};
  for (const f of FACES) {
    colorToFace[targetSolved.faces[f][0]] = f;
  }

  const slotToActiveIdx = new Map<number, number>();
  ACTIVE_SLOTS.forEach((slot, idx) => slotToActiveIdx.set(slot, idx));

  const perm = new Array<number>(7);
  const ori = new Array<number>(7);

  for (let sIdx = 0; sIdx < 7; sIdx++) {
    const slot = ACTIVE_SLOTS[sIdx];
    const pos = CORNERS_2X2[slot];
    const f0 = colorToFace[state.faces[pos[0]][pos[1]]]!;
    const f1 = colorToFace[state.faces[pos[2]][pos[3]]]!;
    const f2 = colorToFace[state.faces[pos[4]][pos[5]]]!;
    const cubie: [Face, Face, Face] = [f0, f1, f2];

    for (let id = 0; id < 8; id++) {
      const target = CORNER_FACES_LIST[id];
      let matched = false;
      for (let o = 0; o < 3; o++) {
        if (
          cubie[o] === target[0] &&
          cubie[(o + 1) % 3] === target[1] &&
          cubie[(o + 2) % 3] === target[2]
        ) {
          perm[sIdx] = slotToActiveIdx.get(id)!;
          ori[sIdx] = o;
          matched = true;
          break;
        }
      }
      if (matched) break;
    }
  }

  return encodeState(perm, ori);
}

export function solve2x2(state: CubeState): string[] {
  const validation = validate2x2State(state);
  if (!validation.valid || !validation.targetSolved) {
    throw new Error('Invalid or unsolvable 2x2 state');
  }

  const startCode = encode2x2CubeState(state, validation.targetSolved);
  if (startCode === 0) return [];

  const back = getBackTable();
  const tables = getMoveTables();

  const reconstructBack = (meetCode: number): string[] => {
    const tail: string[] = [];
    let cur = meetCode;
    while (cur !== 0) {
      const entry = back.get(cur)!;
      tail.push(MOVES_2X2[entry.lastMove]);
      cur = entry.parent;
    }
    return tail;
  };

  if (back.has(startCode)) {
    return reconstructBack(startCode);
  }

  // Forward BFS up to depth 6
  const fwdVisited = new Map<number, { parent: number; move: number }>();
  fwdVisited.set(startCode, { parent: -1, move: -1 });
  let frontier: Array<{ code: number; lastGroup: number }> = [
    { code: startCode, lastGroup: -1 },
  ];

  const p1 = new Array<number>(7);
  const o1 = new Array<number>(7);
  const p2 = new Array<number>(7);
  const o2 = new Array<number>(7);

  for (let depth = 1; depth <= 6; depth++) {
    const nextFrontier: Array<{ code: number; lastGroup: number }> = [];
    for (const item of frontier) {
      for (let m = 0; m < 9; m++) {
        if (MOVE_GROUP[m] === item.lastGroup) continue;
        const nextCode = applyEncodedMove(item.code, m, tables, p1, o1, p2, o2);
        if (fwdVisited.has(nextCode)) continue;
        fwdVisited.set(nextCode, { parent: item.code, move: m });

        if (back.has(nextCode)) {
          const head: string[] = [];
          let cur = nextCode;
          while (cur !== startCode) {
            const e = fwdVisited.get(cur)!;
            head.push(MOVES_2X2[e.move]);
            cur = e.parent;
          }
          head.reverse();
          return [...head, ...reconstructBack(nextCode)];
        }

        nextFrontier.push({ code: nextCode, lastGroup: MOVE_GROUP[m] });
      }
    }
    frontier = nextFrontier;
  }

  throw new Error('Could not find 2x2 solution within 11 moves');
}
