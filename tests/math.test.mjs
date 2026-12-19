import test from 'node:test';
import assert from 'node:assert/strict';

import {
  angularDistanceDeg,
  formatFraction,
  getExactSpecialInfo,
  getQuadrant,
  normalizeDeg,
  simplifyFraction,
} from '../src/math/trig.js';
import {
  WORLDS,
  generateArenaBatch,
  generateQuestionsForWorld,
} from '../src/math/questions.js';

test('simplifyFraction and formatFraction simplify ratios accurately', () => {
  assert.deepEqual(simplifyFraction(6, 8), { num: 3, den: 4 });
  assert.deepEqual(simplifyFraction(12, 15), { num: 4, den: 5 });
  assert.equal(formatFraction(8, 10), '4/5');
  assert.equal(formatFraction(10, 5), '2');
});

test('normalizeDeg, angularDistanceDeg and getQuadrant handle boundaries', () => {
  assert.equal(normalizeDeg(-30), 330);
  assert.equal(normalizeDeg(450), 90);
  assert.equal(angularDistanceDeg(355, 5), 10);
  assert.equal(angularDistanceDeg(180, 175), 5);

  assert.equal(getQuadrant(45), 1);
  assert.equal(getQuadrant(135), 2);
  assert.equal(getQuadrant(225), 3);
  assert.equal(getQuadrant(315), 4);
  assert.equal(getQuadrant(90), 0);
});

test('special angles table contains exact values for 30°, 45°, 60°', () => {
  const a30 = getExactSpecialInfo(30);
  const a45 = getExactSpecialInfo(45);
  const a60 = getExactSpecialInfo(60);

  assert.equal(a30.sinLabel, '1/2');
  assert.equal(a30.cosLabel, '√3/2');
  assert.equal(a30.radLabel, 'π/6');

  assert.equal(a45.sinLabel, '√2/2');
  assert.equal(a45.tanLabel, '1');
  assert.equal(a45.radLabel, 'π/4');

  assert.equal(a60.sinLabel, '√3/2');
  assert.equal(a60.cosLabel, '1/2');
  assert.equal(a60.tanLabel, '√3');
});

test('all 5 campaign worlds generate valid questions with reachable answers', () => {
  for (const world of WORLDS) {
    const qs = generateQuestionsForWorld(world.id);
    assert.equal(qs.length, world.questionCount, `World ${world.id} count mismatch`);

    for (const q of qs) {
      assert.ok(q.id && q.prompt && q.hint && q.explanation, `Missing fields in ${q.id}`);
      if (q.interactionType === 'choice') {
        assert.ok(Array.isArray(q.options) && q.options.length >= 3, `Too few options in ${q.id}`);
        const values = q.options.map((o) => o.value);
        assert.ok(
          values.includes(q.correctValue),
          `Correct answer "${q.correctValue}" missing from options [${values.join(', ')}] in ${q.id}`
        );
        assert.equal(new Set(values).size, values.length, `Duplicate options in ${q.id}`);
      } else if (q.interactionType === 'triangle-click') {
        assert.ok(['hyp', 'opp', 'adj'].includes(q.correctValue), `Invalid target side in ${q.id}`);
      } else if (q.interactionType === 'circle-drag') {
        assert.equal(typeof q.validate, 'function');
        assert.equal(q.validate(q.targetDeg), true, `Target angle should validate in ${q.id}`);
        assert.equal(
          q.validate((q.targetDeg + 180) % 360),
          false,
          `Opposite angle should not validate in ${q.id}`
        );
      }
    }
  }
});

test('arena generator returns mixed valid batch', () => {
  const batch = generateArenaBatch(15);
  assert.equal(batch.length, 15);
  const worldIds = new Set(batch.map((q) => q.worldId));
  assert.ok(worldIds.size >= 3, 'Arena should mix multiple worlds');
});
