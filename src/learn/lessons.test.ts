import test from 'node:test';
import assert from 'node:assert/strict';
import { applyMoves } from '../cube/engine';
import { EXTRA_GUIDES, LEARN_LESSONS } from './lessons';

test('All 8 beginner lessons show incomplete example state and pass progress check after demoMoves', () => {
  assert.equal(LEARN_LESSONS.length, 8);
  for (const lesson of LEARN_LESSONS) {
    const startState = lesson.buildExampleState();
    assert.equal(
      lesson.checkProgress(startState),
      false,
      `Lesson ${lesson.id} example state should start incomplete`
    );

    const endState = applyMoves(startState, lesson.demoMoves);
    assert.equal(
      lesson.checkProgress(endState),
      true,
      `Lesson ${lesson.id} should pass progress check after playing demoMoves`
    );
  }
});

test('Extra 2x2 and 4x4 guides apply cleanly without errors', () => {
  for (const guide of EXTRA_GUIDES) {
    const startState = guide.buildExampleState();
    const endState = applyMoves(startState, guide.demoMoves);
    assert.equal(endState.size, guide.cubeSize);
  }
});
