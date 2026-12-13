import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPercent,
  normalizeRubricScore,
  pickTopRubricIndex,
  sortTrackProbabilities,
  validateEvaluationPayload,
} from './decisionHelpers';

test('validateEvaluationPayload rejects short or empty messages and accepts valid briefs', () => {
  assert.ok(validateEvaluationPayload({ message: '' }));
  assert.ok(validateEvaluationPayload({ message: 'Terlalu pendek' }));
  assert.equal(
    validateEvaluationPayload({
      message: 'Kami perlu membangun dashboard analitik real-time berbasis React dan Go.',
    }),
    null
  );
});

test('formatPercent clamps values into 0%–100%', () => {
  assert.equal(formatPercent(0.846), '85%');
  assert.equal(formatPercent(-0.2), '0%');
  assert.equal(formatPercent(1.4), '100%');
});

test('normalizeRubricScore scales expected index cleanly onto [0, 1]', () => {
  assert.equal(normalizeRubricScore(0, 4), 0);
  assert.equal(normalizeRubricScore(1.5, 4), 0.5);
  assert.equal(normalizeRubricScore(3, 4), 1);
  assert.equal(normalizeRubricScore(4, 4), 1);
});

test('sortTrackProbabilities returns all known service tracks sorted descending', () => {
  const sorted = sortTrackProbabilities({
    fullstack_product: 0.12,
    backend_architecture: 0.74,
    frontend_3d_ui: 0.08,
    audit_consultation: 0.04,
    other: 0.02,
  });
  assert.equal(sorted.length, 5);
  assert.equal(sorted[0].id, 'backend_architecture');
  assert.equal(sorted[0].probability, 0.74);
  assert.equal(sorted[4].id, 'other');
});

test('pickTopRubricIndex picks highest-probability rubric level safely', () => {
  assert.equal(
    pickTopRubricIndex({ '0': 0.05, '1': 0.15, '2': 0.62, '3': 0.18 }, 1.9, 3),
    2
  );
  assert.equal(pickTopRubricIndex({}, 2.6, 3), 3);
});
