import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateWheelNavigation } from './scrollNavigation';

test('ignores small deltaY jitters', () => {
  const res = evaluateWheelNavigation({
    deltaY: 12,
    nowMs: 5000,
    lastStepMs: 0,
    lastInnerScrollMs: 0,
    isCoarsePointer: false,
    scrollState: { scrollTop: 0, scrollHeight: 800, clientHeight: 800 },
  });
  assert.deepEqual(res, { action: 'ignore' });
});

test('steps forward or backward on desktop regardless of narrow window width when no overflow exists', () => {
  const resForward = evaluateWheelNavigation({
    deltaY: 40,
    nowMs: 5000,
    lastStepMs: 0,
    lastInnerScrollMs: 0,
    isCoarsePointer: false,
    scrollState: { scrollTop: 0, scrollHeight: 750, clientHeight: 750 },
  });
  assert.deepEqual(resForward, { action: 'step', direction: 1 });

  const resBack = evaluateWheelNavigation({
    deltaY: -40,
    nowMs: 7000,
    lastStepMs: 5000,
    lastInnerScrollMs: 0,
    isCoarsePointer: false,
    scrollState: { scrollTop: 0, scrollHeight: 750, clientHeight: 750 },
  });
  assert.deepEqual(resBack, { action: 'step', direction: -1 });
});

test('scrolls overflowing stage first then steps at boundary after brief pause', () => {
  const resMid = evaluateWheelNavigation({
    deltaY: 80,
    nowMs: 5000,
    lastStepMs: 0,
    lastInnerScrollMs: 0,
    isCoarsePointer: false,
    scrollState: { scrollTop: 40, scrollHeight: 900, clientHeight: 700 },
  });
  assert.deepEqual(resMid, { action: 'inner-scroll' });

  const resEdgePause = evaluateWheelNavigation({
    deltaY: 80,
    nowMs: 5200,
    lastStepMs: 0,
    lastInnerScrollMs: 5000,
    isCoarsePointer: false,
    scrollState: { scrollTop: 200, scrollHeight: 900, clientHeight: 700 },
  });
  assert.deepEqual(resEdgePause, { action: 'ignore' });

  const resAtEdgeAfterPause = evaluateWheelNavigation({
    deltaY: 80,
    nowMs: 5600,
    lastStepMs: 0,
    lastInnerScrollMs: 5000,
    isCoarsePointer: false,
    scrollState: { scrollTop: 200, scrollHeight: 900, clientHeight: 700 },
  });
  assert.deepEqual(resAtEdgeAfterPause, { action: 'step', direction: 1 });
});

test('keeps overflowing stages scrollable on coarse touch devices without stepping', () => {
  const res = evaluateWheelNavigation({
    deltaY: 120,
    nowMs: 9000,
    lastStepMs: 0,
    lastInnerScrollMs: 0,
    isCoarsePointer: true,
    scrollState: { scrollTop: 300, scrollHeight: 1100, clientHeight: 800 },
  });
  assert.deepEqual(res, { action: 'inner-scroll' });
});
