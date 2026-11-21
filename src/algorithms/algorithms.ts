import {
  applyMoves,
  createSolvedState,
  invertMoves,
  isSolved,
  parseMove,
} from '../cube/engine';
import { CubeSize, CubeState } from '../cube/types';
import { AlgorithmCategory } from '../i18n';

export type AlgorithmEntry = {
  id: string;
  category: AlgorithmCategory;
  nameKey?: string;
  title: string;
  notation: string;
  moves: string[];
  size: CubeSize;
};

function makeAlg(
  id: string,
  category: AlgorithmCategory,
  title: string,
  notation: string,
  size: CubeSize = 3,
  nameKey?: string
): AlgorithmEntry {
  return {
    id,
    category,
    nameKey,
    title,
    notation,
    moves: notation.trim().split(/\s+/).filter(Boolean),
    size,
  };
}

export const RAW_ALGORITHMS: AlgorithmEntry[] = [
  // Beginner (8)
  makeAlg('beg-sexy', 'beginner', 'Sexy Move', "R U R' U'", 3, 'beg-sexy'),
  makeAlg('beg-left', 'beginner', 'Left Trigger', "L' U' L U", 3, 'beg-left'),
  makeAlg('beg-f2l-right', 'beginner', 'Middle Layer Right', "U R U' R' U' F' U F", 3, 'beg-f2l-right'),
  makeAlg('beg-f2l-left', 'beginner', 'Middle Layer Left', "U' L' U L U F U' F'", 3, 'beg-f2l-left'),
  makeAlg('beg-ycross', 'beginner', 'Yellow Cross', "F R U R' U' F'", 3, 'beg-ycross'),
  makeAlg('beg-sune', 'beginner', 'Sune', "R U R' U R U2 R'", 3, 'beg-sune'),
  makeAlg('beg-niklas', 'beginner', 'Niklas', "U R U' L' U R' U' L", 3, 'beg-niklas'),
  makeAlg('beg-uperm', 'beginner', 'Ua-Perm (Beginner Edges)', "R2 U R U R' U' R' U' R' U R'", 3, 'beg-uperm'),

  // OLL 1 - 57 (Standard rotation-balanced or M/r balanced forms keeping F2L aligned)
  makeAlg('oll-1', 'oll', 'OLL 1', "R U2 R2 F R F' U2 R' F R F'"),
  makeAlg('oll-2', 'oll', 'OLL 2', "F R U R' U' F' f R U R' U' f'"),
  makeAlg('oll-3', 'oll', 'OLL 3', "f R U R' U' f' U' F R U R' U' F'"),
  makeAlg('oll-4', 'oll', 'OLL 4', "f R U R' U' f' U F R U R' U' F'"),
  makeAlg('oll-5', 'oll', 'OLL 5', "r' U2 R U R' U r"),
  makeAlg('oll-6', 'oll', 'OLL 6', "r U2 R' U' R U' r'"),
  makeAlg('oll-7', 'oll', 'OLL 7', "r U R' U R U2 r'"),
  makeAlg('oll-8', 'oll', 'OLL 8', "r' U' R U' R' U2 r"),
  makeAlg('oll-9', 'oll', 'OLL 9', "R U R' U' R' F R2 U R' U' F'"),
  makeAlg('oll-10', 'oll', 'OLL 10', "R U R' U R' F R F' R U2 R'"),
  makeAlg('oll-11', 'oll', 'OLL 11', "r U R' U R' F R F' R U2 r'"),
  makeAlg('oll-12', 'oll', 'OLL 12', "M' R' U' R U' R' U2 R U' M"),
  makeAlg('oll-13', 'oll', 'OLL 13', "F U R U' R2 F' R U R U' R'"),
  makeAlg('oll-14', 'oll', 'OLL 14', "R' F R U R' F' R F U' F'"),
  makeAlg('oll-15', 'oll', 'OLL 15', "r' U' r R' U' R U r' U r"),
  makeAlg('oll-16', 'oll', 'OLL 16', "r U r' R U R' U' r U' r'"),
  makeAlg('oll-17', 'oll', 'OLL 17', "F R' F' R2 r' U R U' R' U' M'"),
  makeAlg('oll-18', 'oll', 'OLL 18', "r U R' U R U2 r2 U' R U' R' U2 r"),
  makeAlg('oll-19', 'oll', 'OLL 19', "r' R U R U R' U' M' R' F R F'"),
  makeAlg('oll-20', 'oll', 'OLL 20', "r U R' U' M2 U R U' R' U' M'"),
  makeAlg('oll-21', 'oll', 'OLL 21 (H)', "R U2 R' U' R U R' U' R U' R'"),
  makeAlg('oll-22', 'oll', 'OLL 22 (Pi)', "R U2 R2 U' R2 U' R2 U2 R"),
  makeAlg('oll-23', 'oll', 'OLL 23 (U)', "R2 D R' U2 R D' R' U2 R'"),
  makeAlg('oll-24', 'oll', 'OLL 24 (T)', "r U R' U' r' F R F'"),
  makeAlg('oll-25', 'oll', 'OLL 25 (L)', "F' r U R' U' r' F R"),
  makeAlg('oll-26', 'oll', 'OLL 26 (Anti-Sune)', "R U2 R' U' R U' R'"),
  makeAlg('oll-27', 'oll', 'OLL 27 (Sune)', "R U R' U R U2 R'"),
  makeAlg('oll-28', 'oll', 'OLL 28', "r U R' U' M U R U' R'"),
  makeAlg('oll-29', 'oll', 'OLL 29', "R U R' U' R U' R' F' U' F R U R'"),
  makeAlg('oll-30', 'oll', 'OLL 30', "F R' F R2 U' R' U' R U R' F2"),
  makeAlg('oll-31', 'oll', 'OLL 31', "R' U' F U R U' R' F' R"),
  makeAlg('oll-32', 'oll', 'OLL 32', "L U F' U' L' U L F L'"),
  makeAlg('oll-33', 'oll', 'OLL 33', "R U R' U' R' F R F'"),
  makeAlg('oll-34', 'oll', 'OLL 34', "R U R2 U' R' F R U R U' F'"),
  makeAlg('oll-35', 'oll', 'OLL 35', "R U2 R2 F R F' R U2 R'"),
  makeAlg('oll-36', 'oll', 'OLL 36', "L' U' L U' L' U L U L F' L' F"),
  makeAlg('oll-37', 'oll', 'OLL 37', "F R' F' R U R U' R'"),
  makeAlg('oll-38', 'oll', 'OLL 38', "R U R' U R U' R' U' R' F R F'"),
  makeAlg('oll-39', 'oll', 'OLL 39', "L F' L' U' L U F U' L'"),
  makeAlg('oll-40', 'oll', 'OLL 40', "R' F R U R' U' F' U R"),
  makeAlg('oll-41', 'oll', 'OLL 41', "R U R' U R U2 R' F R U R' U' F'"),
  makeAlg('oll-42', 'oll', 'OLL 42', "R' U' R U' R' U2 R F R U R' U' F'"),
  makeAlg('oll-43', 'oll', 'OLL 43', "F' U' L' U L F"),
  makeAlg('oll-44', 'oll', 'OLL 44', "F U R U' R' F'"),
  makeAlg('oll-45', 'oll', 'OLL 45', "F R U R' U' F'"),
  makeAlg('oll-46', 'oll', 'OLL 46', "R' U' R' F R F' U R"),
  makeAlg('oll-47', 'oll', 'OLL 47', "R' U' R' F R F' R' F R F' U R"),
  makeAlg('oll-48', 'oll', 'OLL 48', "F R U R' U' R U R' U' F'"),
  makeAlg('oll-49', 'oll', 'OLL 49', "r U' r2 U r2 U r2 U' r"),
  makeAlg('oll-50', 'oll', 'OLL 50', "r' U r2 U' r2 U' r2 U r'"),
  makeAlg('oll-51', 'oll', 'OLL 51', "f R U R' U' R U R' U' f'"),
  makeAlg('oll-52', 'oll', 'OLL 52', "R' F' U' F U' R U R' U R"),
  makeAlg('oll-53', 'oll', 'OLL 53', "r' U2 R U R' U' R U R' U r"),
  makeAlg('oll-54', 'oll', 'OLL 54', "r U2 R' U' R U R' U' R U' r'"),
  makeAlg('oll-55', 'oll', 'OLL 55', "R U2 R2 U' R U' R' U2 F R F'"),
  makeAlg('oll-56', 'oll', 'OLL 56', "r U r' U R U' R' U R U' R' r U' r'"),
  makeAlg('oll-57', 'oll', 'OLL 57', "R U R' U' M' U R U' r'"),

  // PLL (21 cases)
  makeAlg('pll-aa', 'pll', 'Aa-Perm', "x R' U R' D2 R U' R' D2 R2 x'"),
  makeAlg('pll-ab', 'pll', 'Ab-Perm', "x R2 D2 R U R' D2 R U' R x'"),
  makeAlg('pll-e', 'pll', 'E-Perm', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"),
  makeAlg('pll-f', 'pll', 'F-Perm', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"),
  makeAlg('pll-ga', 'pll', 'Ga-Perm', "R2 U R' U R' U' R U' R2 D U' R' U R D'"),
  makeAlg('pll-gb', 'pll', 'Gb-Perm', "R' U' R U D' R2 U R' U R U' R U' R2 D"),
  makeAlg('pll-gc', 'pll', 'Gc-Perm', "R2 U' R U' R U R' U R2 D' U R U' R' D"),
  makeAlg('pll-gd', 'pll', 'Gd-Perm', "R U R' U' D R2 U' R U' R' U R' U R2 D'"),
  makeAlg('pll-h', 'pll', 'H-Perm', "M2 U M2 U2 M2 U M2"),
  makeAlg('pll-ja', 'pll', 'Ja-Perm', "R' U L' U2 R U' R' U2 R L"),
  makeAlg('pll-jb', 'pll', 'Jb-Perm', "R U R' F' R U R' U' R' F R2 U' R' U'"),
  makeAlg('pll-na', 'pll', 'Na-Perm', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"),
  makeAlg('pll-nb', 'pll', 'Nb-Perm', "R' U R U' R' F' U' F R U R' F R' F' R U' R"),
  makeAlg('pll-ra', 'pll', 'Ra-Perm', "R U' R' U' R U R D R' U' R D' R' U2 R' U'"),
  makeAlg('pll-rb', 'pll', 'Rb-Perm', "R' U2 R U2 R' F R U R' U' R' F' R2 U'"),
  makeAlg('pll-t', 'pll', 'T-Perm', "R U R' U' R' F R2 U' R' U' R U R' F'"),
  makeAlg('pll-ua', 'pll', 'Ua-Perm', "R U' R U R U R U' R' U' R2"),
  makeAlg('pll-ub', 'pll', 'Ub-Perm', "R2 U R U R' U' R' U' R' U R'"),
  makeAlg('pll-v', 'pll', 'V-Perm', "R' U R' U' y R' F' R2 U' R' U R' F R F y'"),
  makeAlg('pll-y', 'pll', 'Y-Perm', "F R U' R' U' R U R' F' R U R' U' R' F R F'"),
  makeAlg('pll-z', 'pll', 'Z-Perm', "M2 U M2 U M' U2 M2 U2 M' U2"),

  // 4x4 Parity (3 cases)
  makeAlg('p4-oll', 'parity4x4', '4x4 OLL Parity', "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw' x'", 4, 'p4-oll'),
  makeAlg('p4-pll-opp', 'parity4x4', '4x4 PLL Parity (Opposite)', '2R2 U2 2R2 Uw2 2R2 2U2', 4, 'p4-pll-opp'),
  makeAlg('p4-pll-adj', 'parity4x4', '4x4 PLL Parity (Adjacent)', "R' U R U' 2R2 U2 2R2 Uw2 2R2 2U2 U R' U' R", 4, 'p4-pll-adj'),
];

function isF2LIntact3x3(state: CubeState): boolean {
  if (state.size !== 3) return false;
  const dCenter = state.faces.D[4];
  if (!state.faces.D.every((c) => c === dCenter)) return false;
  return (['F', 'R', 'B', 'L'] as const).every((f) => {
    const center = state.faces[f][4];
    return (
      state.faces[f][3] === center &&
      state.faces[f][5] === center &&
      state.faces[f][6] === center &&
      state.faces[f][7] === center &&
      state.faces[f][8] === center
    );
  });
}

function isBottomThreeLayersIntact4x4(state: CubeState): boolean {
  if (state.size !== 4) return false;
  const dColor = state.faces.D[5];
  if (!state.faces.D.every((c) => c === dColor)) return false;
  return (['F', 'R', 'B', 'L'] as const).every((f) => {
    const center = state.faces[f][5];
    for (let i = 4; i < 16; i++) {
      if (state.faces[f][i] !== center) return false;
    }
    return true;
  });
}

export function buildAlgorithmCaseState(alg: AlgorithmEntry): CubeState {
  const solved = createSolvedState(alg.size);
  return applyMoves(solved, invertMoves(alg.moves));
}

export function verifyAlgorithmInvariant(alg: AlgorithmEntry): {
  ok: boolean;
  reason?: string;
} {
  try {
    if (alg.moves.length === 0) {
      return { ok: false, reason: 'Empty moves' };
    }
    for (const m of alg.moves) {
      parseMove(m, alg.size);
    }

    const caseState = buildAlgorithmCaseState(alg);
    if (isSolved(caseState)) {
      return { ok: false, reason: 'Algorithm acts as identity (no effect)' };
    }

    const afterApply = applyMoves(caseState, alg.moves);
    if (!isSolved(afterApply)) {
      return { ok: false, reason: 'Applying algorithm to its inverted setup did not solve' };
    }

    if (alg.category === 'oll') {
      if (!isF2LIntact3x3(caseState)) {
        return { ok: false, reason: 'OLL does not preserve F2L' };
      }
      const uCenter = caseState.faces.U[4];
      if (caseState.faces.U.every((c) => c === uCenter)) {
        return { ok: false, reason: 'OLL does not affect top face orientation' };
      }
    } else if (alg.category === 'pll') {
      if (!isF2LIntact3x3(caseState)) {
        return { ok: false, reason: 'PLL does not preserve F2L' };
      }
      const uCenter = caseState.faces.U[4];
      if (!caseState.faces.U.every((c) => c === uCenter)) {
        return { ok: false, reason: 'PLL does not keep top face oriented' };
      }
    } else if (alg.category === 'parity4x4') {
      if (!isBottomThreeLayersIntact4x4(caseState)) {
        return { ok: false, reason: '4x4 parity algorithm disturbed lower layers' };
      }
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

export function verifyAndFilterAlgorithms(
  list: AlgorithmEntry[] = RAW_ALGORITHMS
): { valid: AlgorithmEntry[]; failed: Array<{ id: string; reason: string }> } {
  const valid: AlgorithmEntry[] = [];
  const failed: Array<{ id: string; reason: string }> = [];

  for (const alg of list) {
    const check = verifyAlgorithmInvariant(alg);
    if (check.ok) {
      valid.push(alg);
    } else {
      const reason = check.reason ?? 'Unknown invariant error';
      console.warn(`[Algorithms self-check] Removed ${alg.id} (${alg.title}): ${reason}`);
      failed.push({ id: alg.id, reason });
    }
  }

  return { valid, failed };
}

let cachedVerifiedAlgorithms: AlgorithmEntry[] | null = null;

export function getVerifiedAlgorithms(): AlgorithmEntry[] {
  if (cachedVerifiedAlgorithms === null) {
    const { valid } = verifyAndFilterAlgorithms(RAW_ALGORITHMS);
    cachedVerifiedAlgorithms = valid;
  }
  return cachedVerifiedAlgorithms;
}
