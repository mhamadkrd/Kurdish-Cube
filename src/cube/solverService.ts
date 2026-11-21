import { isSolved, toKociembaString, verifySolution } from './engine';
import { solve2x2 } from './solver2x2';
import { CubeState } from './types';

let worker: Worker | null = null;
let requestCounter = 0;
const pending = new Map<
  number,
  { resolve: (moves: string[]) => void; reject: (err: Error) => void }
>();

function get3x3Worker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./solver3x3.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (
      event: MessageEvent<{
        id: number;
        ok: boolean;
        moves?: string[];
        error?: string;
      }>
    ) => {
      const { id, ok, moves, error } = event.data;
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      if (ok && moves) {
        entry.resolve(moves);
      } else {
        entry.reject(new Error(error ?? 'Solver failed'));
      }
    };
    worker.onerror = (err) => {
      for (const [, entry] of pending) {
        entry.reject(new Error(err.message || 'Worker error'));
      }
      pending.clear();
    };
  }
  return worker;
}

export async function solveCubeState(state: CubeState): Promise<{
  moves: string[];
  verified: boolean;
}> {
  if (isSolved(state)) {
    return { moves: [], verified: true };
  }

  let moves: string[] = [];

  if (state.size === 2) {
    moves = solve2x2(state);
  } else if (state.size === 3) {
    const facelets = toKociembaString(state);
    moves = await new Promise<string[]>((resolve, reject) => {
      const id = ++requestCounter;
      pending.set(id, { resolve, reject });
      get3x3Worker().postMessage({ id, facelets });
    });
  } else {
    throw new Error('4x4 solver is not supported in v1');
  }

  const verified = verifySolution(state, moves);
  return { moves, verified };
}
