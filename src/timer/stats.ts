import { CubeSize } from '../cube/types';

export type Penalty = 'none' | '+2' | 'DNF';

export type SolveRecord = {
  id: string;
  size: CubeSize;
  rawMs: number;
  penalty: Penalty;
  scramble: string;
  timestamp: number;
};

export type SessionStats = {
  count: number;
  bestMs: number | null;
  worstMs: number | null;
  meanMs: number | null;
  ao5Ms: number | null;
  ao12Ms: number | null;
};

export function getEffectiveMs(solve: SolveRecord): number {
  if (solve.penalty === 'DNF') return Infinity;
  if (solve.penalty === '+2') return solve.rawMs + 2000;
  return solve.rawMs;
}

export function formatDurationMs(ms: number): string {
  if (!Number.isFinite(ms)) return 'DNF';
  const totalCentiseconds = Math.floor(ms / 10);
  const cs = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const csStr = String(cs).padStart(2, '0');
  if (minutes > 0) {
    const secStr = String(seconds).padStart(2, '0');
    return `${minutes}:${secStr}.${csStr}`;
  }
  return `${seconds}.${csStr}`;
}

export function formatSolveDisplay(solve: SolveRecord): string {
  if (solve.penalty === 'DNF') return 'DNF';
  const effective = getEffectiveMs(solve);
  const base = formatDurationMs(effective);
  return solve.penalty === '+2' ? `${base}+` : base;
}

/**
 * WCA average of N (N = 5 or 12):
 * Takes the most recent N solves (assuming solves are stored newest-last or newest-first—
 * we pass them in chronological order and take the last N).
 * Drops the single best and single worst (where DNF counts as worst).
 * If 2 or more DNFs exist in the window, the average is DNF (Infinity).
 */
export function computeWcaAverage(solves: SolveRecord[], n: number): number | null {
  if (solves.length < n) return null;
  const window = solves.slice(-n).map(getEffectiveMs);
  const dnfCount = window.filter((v) => !Number.isFinite(v)).length;
  if (dnfCount >= 2) return Infinity;

  const sorted = [...window].sort((a, b) => a - b);
  // Drop index 0 (best) and index n-1 (worst)
  const trimmed = sorted.slice(1, n - 1);
  const sum = trimmed.reduce((acc, v) => acc + v, 0);
  return sum / trimmed.length;
}

export function calculateSessionStats(solves: SolveRecord[]): SessionStats {
  if (solves.length === 0) {
    return {
      count: 0,
      bestMs: null,
      worstMs: null,
      meanMs: null,
      ao5Ms: null,
      ao12Ms: null,
    };
  }

  const effective = solves.map(getEffectiveMs);
  const valid = effective.filter((v) => Number.isFinite(v));

  let bestMs: number | null = null;
  if (valid.length > 0) {
    bestMs = Math.min(...valid);
  } else {
    bestMs = Infinity;
  }

  let worstMs: number | null = null;
  if (effective.some((v) => !Number.isFinite(v))) {
    worstMs = Infinity;
  } else {
    worstMs = Math.max(...effective);
  }

  const meanMs =
    valid.length > 0
      ? valid.reduce((acc, v) => acc + v, 0) / valid.length
      : Infinity;

  return {
    count: solves.length,
    bestMs,
    worstMs,
    meanMs,
    ao5Ms: computeWcaAverage(solves, 5),
    ao12Ms: computeWcaAverage(solves, 12),
  };
}
