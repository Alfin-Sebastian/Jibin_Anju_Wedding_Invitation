import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAdjacentStage,
  getStageByQueryParam,
  getStageIndex,
  WEDDING_STAGES,
} from './stageConfig';

test('WEDDING_STAGES defines intro plus 4 numbered wedding chapters', () => {
  assert.equal(WEDDING_STAGES.length, 5);
  assert.equal(WEDDING_STAGES[0].id, 'intro');
  assert.equal(WEDDING_STAGES[0].stepLabel, null);
  assert.equal(WEDDING_STAGES[1].stepLabel, '1/4');
  assert.equal(WEDDING_STAGES[4].stepLabel, '4/4');
});

test('getAdjacentStage clamps cleanly at start and end boundaries', () => {
  assert.equal(getAdjacentStage('intro', -1), 'intro');
  assert.equal(getAdjacentStage('intro', 1), 'couple');
  assert.equal(getAdjacentStage('couple', 1), 'families');
  assert.equal(getAdjacentStage('invitation', 1), 'invitation');
  assert.equal(getAdjacentStage('invitation', -1), 'location');
});

test('getStageIndex and getStageByQueryParam resolve stage ids safely', () => {
  assert.equal(getStageIndex('location'), 3);
  assert.equal(getStageByQueryParam('families'), 'families');
  assert.equal(getStageByQueryParam('INVITATION'), 'invitation');
  assert.equal(getStageByQueryParam('unknown'), 'intro');
  assert.equal(getStageByQueryParam(null), 'intro');
});
