import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSessionStats,
  computeWcaAverage,
  formatDurationMs,
  formatSolveDisplay,
  SolveRecord,
} from './stats';

function makeSolve(
  rawMs: number,
  penalty: 'none' | '+2' | 'DNF' = 'none',
  idx = 0
): SolveRecord {
  return {
    id: `s-${idx}`,
    size: 3,
    rawMs,
    penalty,
    scramble: 'R U R\' U\'',
    timestamp: 1000 + idx,
  };
}

test('formatDurationMs formats seconds and minutes properly', () => {
  assert.equal(formatDurationMs(0), '0.00');
  assert.equal(formatDurationMs(12345), '12.34');
  assert.equal(formatDurationMs(65432), '1:05.43');
  assert.equal(formatDurationMs(Infinity), 'DNF');
});

test('WCA Ao5 drops best and worst and handles 1 or 2 DNFs', () => {
  // 10.00, 11.00, 12.00, 13.00, 14.00 -> drop 10 & 14 -> avg(11,12,13) = 12.00
  const normal = [
    makeSolve(10000, 'none', 1),
    makeSolve(11000, 'none', 2),
    makeSolve(12000, 'none', 3),
    makeSolve(13000, 'none', 4),
    makeSolve(14000, 'none', 5),
  ];
  assert.equal(computeWcaAverage(normal, 5), 12000);

  // With +2 on 11000 -> 13000, sorted: 10, 12, 13, 13, 14 -> avg(12,13,13) = 12666.66...
  const withPlus2 = [
    makeSolve(10000, 'none', 1),
    makeSolve(11000, '+2', 2),
    makeSolve(12000, 'none', 3),
    makeSolve(13000, 'none', 4),
    makeSolve(14000, 'none', 5),
  ];
  assert.ok(Math.abs(computeWcaAverage(withPlus2, 5)! - 38000 / 3) < 0.01);

  // With 1 DNF: DNF is dropped as worst -> avg(11,12,13) = 12000
  const oneDnf = [
    makeSolve(10000, 'none', 1),
    makeSolve(11000, 'none', 2),
    makeSolve(12000, 'none', 3),
    makeSolve(13000, 'none', 4),
    makeSolve(14000, 'DNF', 5),
  ];
  assert.equal(computeWcaAverage(oneDnf, 5), 12000);

  // With 2 DNFs: Ao5 is Infinity (DNF)
  const twoDnf = [
    makeSolve(10000, 'none', 1),
    makeSolve(11000, 'DNF', 2),
    makeSolve(12000, 'none', 3),
    makeSolve(13000, 'none', 4),
    makeSolve(14000, 'DNF', 5),
  ];
  assert.equal(computeWcaAverage(twoDnf, 5), Infinity);
});

test('Session stats computes best, worst, mean, ao5, and ao12', () => {
  const solves = Array.from({ length: 12 }, (_, i) =>
    makeSolve((i + 10) * 1000, 'none', i)
  );
  const stats = calculateSessionStats(solves);
  assert.equal(stats.count, 12);
  assert.equal(stats.bestMs, 10000);
  assert.equal(stats.worstMs, 21000);
  assert.equal(stats.meanMs, 15500);
  // Last 5: 17, 18, 19, 20, 21 -> avg(18,19,20) = 19000
  assert.equal(stats.ao5Ms, 19000);
  // All 12: 10..21 -> drop 10 & 21 -> avg(11..20) = 15500
  assert.equal(stats.ao12Ms, 15500);
  assert.equal(formatSolveDisplay(makeSolve(10500, '+2')), '12.50+');
});
