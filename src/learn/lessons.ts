import {
  applyMove,
  applyMoves,
  createSolvedState,
  FACES,
  invertMoves,
  isSolved,
} from '../cube/engine';
import { CubeState, StickerColor } from '../cube/types';
import { LessonKey } from '../i18n';

export type LessonDefinition = {
  id: LessonKey;
  order: number;
  algorithms: string[][];
  demoMoves: string[];
  buildExampleState: () => CubeState;
  checkProgress: (state: CubeState) => boolean;
};

export type ExtraGuideDefinition = {
  id: 'g2x2' | 'g4x4';
  cubeSize: 2 | 4;
  demoMoves: string[];
  buildExampleState: () => CubeState;
};

export type BeginnerCourseSize = 2 | 3 | 4;

export type BeginnerCourseStage = {
  id: string;
  title: string;
  goal: string;
  steps: string[];
  algorithms: string[][];
  demoMoves: string[];
  buildExampleState: () => CubeState;
  checkProgress: (state: CubeState) => boolean;
};

export type BeginnerCourse = {
  size: BeginnerCourseSize;
  title: string;
  description: string;
  stages: BeginnerCourseStage[];
};

function demoStage(
  size: 2 | 4,
  id: string,
  title: string,
  goal: string,
  steps: string[],
  demoMoves: string[]
): BeginnerCourseStage {
  return {
    id,
    title,
    goal,
    steps,
    algorithms: demoMoves.length ? [demoMoves] : [],
    demoMoves,
    buildExampleState: () =>
      applyMoves(createSolvedState(size), invertMoves(demoMoves.length ? demoMoves : ['R'])),
    checkProgress: (state) => isSolved(state),
  };
}

export const BEGINNER_COURSES: BeginnerCourse[] = [
  {
    size: 2,
    title: 'Beginner Method · 2×2',
    description: 'Solve a 2×2 using only its eight corner pieces.',
    stages: [
      demoStage(2, 'understand', 'Understand the 2×2', 'Learn the corner-only structure of the cube.', ['A 2×2 has no center or edge pieces.', 'Every visible piece is a corner with three colors.', 'Choose one color as your first-layer color.'], ['R']),
      demoStage(2, 'firstLayer', 'Solve the first layer', 'Place and orient the four corners of your first layer.', ['Find a corner containing your first-layer color.', 'Move it above its matching slot.', "Use R U R' U' until the corner is oriented."], ['R', 'U', "R'", "U'"]),
      demoStage(2, 'orientLastLayer', 'Orient the last-layer corners', 'Turn the last-layer corners so the top face has one color.', ['Keep the unsolved corner at the front-right.', "Repeat R U R' U R U2 R' until its top color faces up.", 'Turn only the top layer to bring the next unsolved corner into position.'], ['R', 'U', "R'", 'U', 'R', 'U2', "R'"]),
      demoStage(2, 'positionLastLayer', 'Position the last-layer corners', 'Put each last-layer corner in its correct location.', ['Compare all three colors of a corner with the surrounding faces.', 'Use the corner-positioning sequence while keeping the solved corner at front-right.', 'Finish with a U, U′, or U2 adjustment if needed.'], ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L']),
      demoStage(2, 'finish', 'Finish the 2×2', 'Verify every face is a single color.', ['Check each face, not only the top face.', 'If the cube is solved, continue to the next course or review a stage.', 'Use Restart Course to practise again.'], ['R', 'U', "R'", "U'"]),
    ],
  },
  {
    size: 4,
    title: 'Beginner Method · 4×4',
    description: 'Reduce the 4×4 into a 3×3, then use the 3×3 beginner method.',
    stages: [
      demoStage(4, 'understand', 'Understand the 4×4', 'Learn how centers, paired edges, and corners work.', ['A 4×4 has movable center pieces, so no center is fixed.', 'Each edge has two pieces that must be paired.', 'The corners work like the corners of a 3×3.'], ['R', 'U', "R'", "U'"]),
      demoStage(4, 'centers', 'Build the six centers', 'Create six 2×2 center blocks.', ['Build one center block at a time.', 'Keep completed centers protected while building the opposite colors.', 'Check the standard color order before completing the final centers.'], ['2R2', 'U2', '2R2', 'U2']),
      demoStage(4, 'pairEdges', 'Pair the edges', 'Join the two matching pieces for every edge.', ['Find two edge pieces with the same two colors.', 'Use slice moves to bring them together.', 'Move completed pairs away before pairing the next edge.'], ['Uw2', 'R', 'Uw2', "R'"]),
      demoStage(4, 'solveLike3x3', 'Solve like a 3×3', 'Use the 3×3 Beginner Method after reduction.', ['Treat each paired edge as one edge.', 'Use the existing 3×3 stages from the yellow flower through the final edges.', 'Keep the reduced centers together while solving.'], ['R', 'U', "R'", "U'"]),
      demoStage(4, 'parity', 'Handle parity', 'Recognize and isolate a 4×4 parity case before finishing.', ['OLL parity appears when one paired edge is flipped.', 'PLL parity appears when two paired edges need an odd swap.', 'Set up the exact case first, then use the parity algorithm shown for your cube orientation.'], ['2R2', 'U2', '2R2', 'U2']),
      demoStage(4, 'finish', 'Finish the 4×4', 'Complete the final 3×3-style solve and verify all faces.', ['Resolve any parity before the final layer.', 'Continue the 3×3 beginner stages until every face is solved.', 'Review the reduction stages whenever a pair or center breaks.'], ['R', 'U', "R'", "U'"]),
    ],
  },
];

const ALL_ROTATION_SEQUENCES: string[][] = (() => {
  // Generate all 24 3D orientations of a cube using x and y rotations
  const seqs: string[][] = [];
  const xBases: string[][] = [[], ['x'], ['x2'], ["x'"], ['z'], ["z'"]];
  const yTurns: string[][] = [[], ['y'], ['y2'], ["y'"]];
  for (const xb of xBases) {
    for (const yt of yTurns) {
      seqs.push([...xb, ...yt]);
    }
  }
  return seqs;
})();

/**
 * Find the orientation of `state` where U has center `topColor` and F matches `frontColor` (if specified),
 * or return all orientations matching `topColor` on U.
 */
function findOrientationsWithTop(
  state: CubeState,
  topColor: StickerColor
): CubeState[] {
  if (state.size !== 3) return [];
  const matches: CubeState[] = [];
  for (const rotSeq of ALL_ROTATION_SEQUENCES) {
    const oriented = rotSeq.length === 0 ? state : applyMoves(state, rotSeq);
    if (oriented.faces.U[4] === topColor) {
      matches.push(oriented);
    }
  }
  return matches;
}

export function checkWhiteCross(state: CubeState): boolean {
  if (state.size !== 3) return false;
  for (const s of findOrientationsWithTop(state, 'W')) {
    const uCenter = s.faces.U[4];
    const topEdgesOk =
      s.faces.U[1] === uCenter &&
      s.faces.U[3] === uCenter &&
      s.faces.U[5] === uCenter &&
      s.faces.U[7] === uCenter;
    const sideEdgesOk =
      s.faces.F[1] === s.faces.F[4] &&
      s.faces.R[1] === s.faces.R[4] &&
      s.faces.B[1] === s.faces.B[4] &&
      s.faces.L[1] === s.faces.L[4];
    if (topEdgesOk && sideEdgesOk) return true;
  }
  return false;
}

export function checkWhiteFirstLayer(state: CubeState): boolean {
  if (state.size !== 3) return false;
  for (const s of findOrientationsWithTop(state, 'W')) {
    const uCenter = s.faces.U[4];
    const uAllOk = s.faces.U.every((c) => c === uCenter);
    const sideRowOk = (['F', 'R', 'B', 'L'] as const).every((f) => {
      const center = s.faces[f][4];
      return (
        s.faces[f][0] === center &&
        s.faces[f][1] === center &&
        s.faces[f][2] === center
      );
    });
    if (uAllOk && sideRowOk) return true;
  }
  return false;
}

export function checkMiddleLayerF2L(state: CubeState): boolean {
  if (state.size !== 3) return false;
  for (const s of findOrientationsWithTop(state, 'Y')) {
    const dCenter = s.faces.D[4];
    if (dCenter !== 'W') continue;
    const dAllOk = s.faces.D.every((c) => c === dCenter);
    const twoLayersOk = (['F', 'R', 'B', 'L'] as const).every((f) => {
      const center = s.faces[f][4];
      return (
        s.faces[f][3] === center &&
        s.faces[f][5] === center &&
        s.faces[f][6] === center &&
        s.faces[f][7] === center &&
        s.faces[f][8] === center
      );
    });
    if (dAllOk && twoLayersOk) return true;
  }
  return false;
}

export function checkYellowCross(state: CubeState): boolean {
  if (state.size !== 3) return false;
  for (const s of findOrientationsWithTop(state, 'Y')) {
    const dCenter = s.faces.D[4];
    if (dCenter !== 'W') continue;
    const dAllOk = s.faces.D.every((c) => c === dCenter);
    const f2lOk = (['F', 'R', 'B', 'L'] as const).every((f) => {
      const c = s.faces[f][4];
      return (
        s.faces[f][3] === c &&
        s.faces[f][5] === c &&
        s.faces[f][6] === c &&
        s.faces[f][7] === c &&
        s.faces[f][8] === c
      );
    });
    const yCrossOk =
      s.faces.U[1] === 'Y' &&
      s.faces.U[3] === 'Y' &&
      s.faces.U[5] === 'Y' &&
      s.faces.U[7] === 'Y';
    if (dAllOk && f2lOk && yCrossOk) return true;
  }
  return false;
}

export function checkYellowFaceOriented(state: CubeState): boolean {
  if (state.size !== 3) return false;
  for (const s of findOrientationsWithTop(state, 'Y')) {
    const dCenter = s.faces.D[4];
    if (dCenter !== 'W') continue;
    const dAllOk = s.faces.D.every((c) => c === dCenter);
    const f2lOk = (['F', 'R', 'B', 'L'] as const).every((f) => {
      const c = s.faces[f][4];
      return (
        s.faces[f][3] === c &&
        s.faces[f][5] === c &&
        s.faces[f][6] === c &&
        s.faces[f][7] === c &&
        s.faces[f][8] === c
      );
    });
    const uAllYellow = s.faces.U.every((c) => c === 'Y');
    if (dAllOk && f2lOk && uAllYellow) return true;
  }
  return false;
}

export function checkYellowCornersPositioned(state: CubeState): boolean {
  if (!checkYellowFaceOriented(state)) return false;
  for (const s of findOrientationsWithTop(state, 'Y')) {
    // Allow any AUF (0..3 U turns) to verify corners match their side centers
    let candidate = s;
    for (let u = 0; u < 4; u++) {
      const cornersMatch = (['F', 'R', 'B', 'L'] as const).every((f) => {
        const c = candidate.faces[f][4];
        return candidate.faces[f][0] === c && candidate.faces[f][2] === c;
      });
      if (cornersMatch) return true;
      candidate = applyMove(candidate, 'U');
    }
  }
  return false;
}

export function checkAllFacesSolved(state: CubeState): boolean {
  if (state.size !== 3) return false;
  if (isSolved(state)) return true;
  // Also ensure 1 AUF U/U'/U2 or exact solved check: Lesson 8 specifically finishes the cube
  return FACES.every((f) => {
    const c = state.faces[f][4];
    return state.faces[f].every((st) => st === c);
  });
}

export const LEARN_LESSONS: LessonDefinition[] = [
  {
    id: 'basics',
    order: 1,
    algorithms: [['R', 'U', "R'", "U'"]],
    demoMoves: ['R', 'U', "R'", "U'"],
    buildExampleState: () =>
      applyMoves(createSolvedState(3), invertMoves(['R', 'U', "R'", "U'"])),
    checkProgress: (state) => checkAllFacesSolved(state),
  },
  {
    id: 'whiteCross',
    order: 2,
    algorithms: [['F', "R'", "D'", 'R', 'F2']],
    demoMoves: ['F', "R'", "D'", 'R', 'F2'],
    buildExampleState: () => {
      // Mess up bottom & U corners while preserving U cross, then invert demoMoves
      const base = applyMoves(createSolvedState(3), [
        "R'", "D'", 'R', 'D',
        "R'", "D'", 'R', 'D',
      ]);
      return applyMoves(base, invertMoves(['F', "R'", "D'", 'R', 'F2']));
    },
    checkProgress: checkWhiteCross,
  },
  {
    id: 'whiteCorners',
    order: 3,
    algorithms: [["R'", "D'", 'R', 'D']],
    demoMoves: ["R'", "D'", 'R', 'D'],
    buildExampleState: () =>
      applyMoves(createSolvedState(3), invertMoves(["R'", "D'", 'R', 'D'])),
    checkProgress: checkWhiteFirstLayer,
  },
  {
    id: 'middleLayer',
    order: 4,
    algorithms: [
      ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
      ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"],
    ],
    demoMoves: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
    buildExampleState: () => {
      const yellowTop = applyMove(createSolvedState(3), 'z2');
      return applyMoves(
        yellowTop,
        invertMoves(['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'])
      );
    },
    checkProgress: checkMiddleLayerF2L,
  },
  {
    id: 'yellowCross',
    order: 5,
    algorithms: [['F', 'R', 'U', "R'", "U'", "F'"]],
    demoMoves: ['F', 'R', 'U', "R'", "U'", "F'"],
    buildExampleState: () => {
      const yellowTop = applyMove(createSolvedState(3), 'z2');
      return applyMoves(
        yellowTop,
        invertMoves(['F', 'R', 'U', "R'", "U'", "F'"])
      );
    },
    checkProgress: checkYellowCross,
  },
  {
    id: 'orientYellow',
    order: 6,
    algorithms: [['R', 'U', "R'", 'U', 'R', 'U2', "R'"]],
    demoMoves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"],
    buildExampleState: () => {
      const yellowTop = applyMove(createSolvedState(3), 'z2');
      return applyMoves(
        yellowTop,
        invertMoves(['R', 'U', "R'", 'U', 'R', 'U2', "R'"])
      );
    },
    checkProgress: checkYellowFaceOriented,
  },
  {
    id: 'positionCorners',
    order: 7,
    algorithms: [['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L']],
    demoMoves: ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'],
    buildExampleState: () => {
      const yellowTop = applyMove(createSolvedState(3), 'z2');
      return applyMoves(
        yellowTop,
        invertMoves(['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'])
      );
    },
    checkProgress: checkYellowCornersPositioned,
  },
  {
    id: 'positionEdges',
    order: 8,
    algorithms: [['R2', 'U', 'R', 'U', "R'", "U'", "R'", "U'", "R'", 'U', "R'"]],
    demoMoves: ['R2', 'U', 'R', 'U', "R'", "U'", "R'", "U'", "R'", 'U', "R'"],
    buildExampleState: () => {
      const yellowTop = applyMove(createSolvedState(3), 'z2');
      return applyMoves(
        yellowTop,
        invertMoves(['R2', 'U', 'R', 'U', "R'", "U'", "R'", "U'", "R'", 'U', "R'"])
      );
    },
    checkProgress: checkAllFacesSolved,
  },
];

export const EXTRA_GUIDES: ExtraGuideDefinition[] = [
  {
    id: 'g2x2',
    cubeSize: 2,
    demoMoves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"],
    buildExampleState: () =>
      applyMoves(
        applyMove(createSolvedState(2), 'z2'),
        invertMoves(['R', 'U', "R'", 'U', 'R', 'U2', "R'"])
      ),
  },
  {
    id: 'g4x4',
    cubeSize: 4,
    demoMoves: ['2R2', 'U2', '2R2', 'Uw2', '2R2', '2U2'],
    buildExampleState: () =>
      applyMoves(
        createSolvedState(4),
        invertMoves(['2R2', 'U2', '2R2', 'Uw2', '2R2', '2U2'])
      ),
  },
];

const LEARN_STORAGE_KEY = 'kurdish-cube-learn-progress-v1';

export function loadLearnCompleted(): LessonKey[] {
  try {
    const raw = localStorage.getItem(LEARN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLearnCompleted(completed: LessonKey[]): void {
  try {
    localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(completed));
  } catch {
    // ignore storage quota errors
  }
}
