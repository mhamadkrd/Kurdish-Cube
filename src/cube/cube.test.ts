import test from 'node:test';
import assert from 'node:assert/strict';
import Cube from 'cubejs';
import {
  applyMove,
  applyMoves,
  cloneState,
  createSolvedState,
  generateScramble,
  invertMoves,
  isSolved,
  toKociembaString,
  validateScrambleNotation,
  verifySolution,
} from './engine';
import { solve2x2 } from './solver2x2';
import { validate2x2State, validate3x3State } from './validation';

test('2x2, 3x3, and 4x4 moves invert and cycle properly', () => {
  for (const size of [2, 3, 4] as const) {
    const solved = createSolvedState(size);
    assert.equal(isSolved(solved), true);

    const moves =
      size === 4
        ? ['R', 'U', 'F', 'L', 'D', 'B', '2R', '2U', '2F', 'Rw', 'Uw']
        : ['R', 'U', 'F', 'L', 'D', 'B'];

    for (const m of moves) {
      let s = applyMove(solved, m);
      assert.equal(isSolved(s), false, `${m} on ${size}x${size} should unsolve`);
      s = applyMove(s, `${m}'`);
      assert.equal(isSolved(s), true, `${m} followed by ${m}' on ${size}x${size} should solve`);

      // 4 identical quarter turns return to solved
      let four = cloneState(solved);
      for (let i = 0; i < 4; i++) four = applyMove(four, m);
      assert.equal(isSolved(four), true, `${m} x4 on ${size}x${size} should solve`);
    }

    // Random scramble + inverse returns to solved
    const scramble = generateScramble(size);
    const scrambled = applyMoves(solved, scramble);
    const restored = applyMoves(scrambled, invertMoves(scramble));
    assert.equal(isSolved(restored), true, `Scramble inverse failed for ${size}x${size}`);
  }
});

test('4x4 inner slice and wide moves stay consistent', () => {
  const solved = createSolvedState(4);
  // 2R + R should equal Rw
  const a = applyMoves(solved, ['R', '2R']);
  const b = applyMove(solved, 'Rw');
  assert.deepEqual(a, b);

  // 2U + U should equal Uw
  const c = applyMoves(solved, ['U', '2U']);
  const d = applyMove(solved, 'Uw');
  assert.deepEqual(c, d);

  // Sexy move on inner slice x6 returns to solved
  const sexyInner = ['2R', '2U', "2R'", "2U'"];
  let s = cloneState(solved);
  for (let i = 0; i < 6; i++) s = applyMoves(s, sexyInner);
  assert.equal(isSolved(s), true);
});

test('3x3 slice moves and whole-cube rotations behave properly', () => {
  const solved = createSolvedState(3);
  assert.deepEqual(applyMoves(solved, ['R', "M'"]), applyMove(solved, 'Rw'));
  assert.deepEqual(applyMoves(solved, ['U', "E'"]), applyMove(solved, 'Uw'));
  assert.deepEqual(applyMoves(solved, ['F', 'S']), applyMove(solved, 'Fw'));
  assert.deepEqual(applyMove(solved, 'r'), applyMove(solved, 'Rw'));

  for (const rot of ['x', 'y', 'z', "x'", "y'", "z'", 'x2', 'y2', 'z2']) {
    const rotated = applyMove(solved, rot);
    assert.equal(isSolved(rotated), true, `${rot} should preserve solvedness`);
  }
  // x y x' returns U face color to F? Wait: x moves F->U, U->B; y moves R->F; confirm x4 is identity
  assert.deepEqual(applyMoves(solved, ['x', 'x', 'x', 'x']), solved);
  assert.deepEqual(applyMoves(solved, ['y', 'y', 'y', 'y']), solved);
  assert.deepEqual(applyMoves(solved, ['z', 'z', 'z', 'z']), solved);
});

test('generateScramble supports custom lengths and validateScrambleNotation validates properly', () => {
  assert.equal(generateScramble(2).length, 10);
  assert.equal(generateScramble(3).length, 20);
  assert.equal(generateScramble(4).length, 40);
  assert.equal(generateScramble(3, 12).length, 12);

  assert.deepEqual(validateScrambleNotation("R U' F2 L", 3), {
    valid: true,
    moves: ['R', "U'", 'F2', 'L'],
  });
  assert.equal(validateScrambleNotation('   ', 3).valid, false);
  assert.equal(validateScrambleNotation('R X U', 3).valid, false);
  assert.equal(validateScrambleNotation("Rw U'", 3).valid, false);
  assert.equal(validateScrambleNotation("Rw 2U' r2", 4).valid, true);
});

test('2x2 optimal solver solves random scrambles in <= 11 moves', () => {
  const solved = createSolvedState(2);
  for (let i = 0; i < 30; i++) {
    const scramble = generateScramble(2);
    const scrambled = applyMoves(solved, scramble);
    const solution = solve2x2(scrambled);
    assert.ok(solution.length <= 11, `Expected <= 11 moves, got ${solution.length}`);
    assert.equal(verifySolution(scrambled, solution), true);
  }
});

test('2x2 orientation normalization solves rotated and scrambled states', () => {
  const solved = createSolvedState(2);
  // Rotate whole cube: R L' then U D' then scramble with D L B
  const rotated = applyMoves(solved, ['R', "L'", 'U', "D'", 'D', 'L', 'B2', 'R', 'U']);
  const val = validate2x2State(rotated);
  assert.equal(val.valid, true);
  const solution = solve2x2(rotated);
  assert.ok(solution.length <= 11);
  assert.equal(verifySolution(rotated, solution), true);
});

test('3x3 validation detects twisted corner, flipped edge, swapped pieces, and bad counts', () => {
  const solved = createSolvedState(3);
  assert.equal(validate3x3State(solved).valid, true);

  // Bad color count
  const badCount = cloneState(solved);
  badCount.faces.U[0] = 'R';
  const resCount = validate3x3State(badCount);
  assert.equal(resCount.valid, false);
  if (!resCount.valid) assert.equal(resCount.error.code, 'colorCount');

  // Twisted corner: twist URF corner [U8, R0, F2]
  const twisted = cloneState(solved);
  const u8 = twisted.faces.U[8];
  const r0 = twisted.faces.R[0];
  const f2 = twisted.faces.F[2];
  twisted.faces.U[8] = f2;
  twisted.faces.R[0] = u8;
  twisted.faces.F[2] = r0;
  const resTwist = validate3x3State(twisted);
  assert.equal(resTwist.valid, false);
  if (!resTwist.valid) assert.equal(resTwist.error.code, 'twistedCorner');

  // Flipped edge: flip UF edge [U7, F1]
  const flipped = cloneState(solved);
  const u7 = flipped.faces.U[7];
  const f1 = flipped.faces.F[1];
  flipped.faces.U[7] = f1;
  flipped.faces.F[1] = u7;
  const resFlip = validate3x3State(flipped);
  assert.equal(resFlip.valid, false);
  if (!resFlip.valid) assert.equal(resFlip.error.code, 'flippedEdge');

  // Swapped pieces (parity): swap UF [U7, F1] and UR [U5, R1]
  const swapped = cloneState(solved);
  const sU7 = swapped.faces.U[7];
  const sF1 = swapped.faces.F[1];
  swapped.faces.U[7] = swapped.faces.U[5];
  swapped.faces.F[1] = swapped.faces.R[1];
  swapped.faces.U[5] = sU7;
  swapped.faces.R[1] = sF1;
  const resSwap = validate3x3State(swapped);
  assert.equal(resSwap.valid, false);
  if (!resSwap.valid) assert.equal(resSwap.error.code, 'swappedPieces');
});

test('3x3 Kociemba integration via cubejs solves scrambled states and verifies', () => {
  Cube.initSolver();
  const solved = createSolvedState(3);
  for (let i = 0; i < 5; i++) {
    const scramble = generateScramble(3);
    const scrambled = applyMoves(solved, scramble);
    assert.equal(validate3x3State(scrambled).valid, true);
    const facelets = toKociembaString(scrambled);
    const sol = Cube.fromString(facelets).solve().trim().split(/\s+/).filter(Boolean);
    assert.equal(verifySolution(scrambled, sol), true);
  }
});
