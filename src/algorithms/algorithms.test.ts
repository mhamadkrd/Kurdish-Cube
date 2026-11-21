import test from 'node:test';
import assert from 'node:assert/strict';
import { RAW_ALGORITHMS, verifyAndFilterAlgorithms } from './algorithms';

test('All Beginner, OLL (57), PLL (21), and 4x4 Parity (3) algorithms pass startup invariant check', () => {
  const { valid, failed } = verifyAndFilterAlgorithms(RAW_ALGORITHMS);
  assert.deepEqual(failed, [], `Expected 0 failed algorithms, got: ${JSON.stringify(failed)}`);
  assert.equal(valid.filter((a) => a.category === 'beginner').length, 8);
  assert.equal(valid.filter((a) => a.category === 'oll').length, 57);
  assert.equal(valid.filter((a) => a.category === 'pll').length, 21);
  assert.equal(valid.filter((a) => a.category === 'parity4x4').length, 3);
});
