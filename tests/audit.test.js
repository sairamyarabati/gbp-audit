'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const audit = require('../src/core.js');
const sample = () => ({
  id: 'branch-1',
  name: 'Shop',
  city: 'Ongole',
  date: '2027-01-10',
  type: 'Storefront',
  answers: {},
  notes: {},
  history: [],
});
test('unique keys and type-specific checks', () => {
  const keys = (type) => audit.applicable(type).map((row) => row.id);
  assert.equal(new Set(audit.checks.map((row) => row.id)).size, audit.checks.length);
  assert.ok(!keys('Storefront').includes('areas'));
  assert.ok(keys('Service area').includes('private'));
  assert.ok(!keys('Service area').includes('address'));
  assert.ok(keys('Hybrid').includes('address') && keys('Hybrid').includes('areas'));
});
test('a blank or entirely excluded review has no score', () => {
  const p = sample();
  assert.equal(audit.evaluate(p).score, null);
  p.answers = Object.fromEntries(audit.checks.map((c) => [c.id, 'skip']));
  const r = audit.evaluate(p);
  assert.equal(r.score, null);
  assert.equal(r.possible, 0);
});
test('exclusions remove weight, unchecked items do not', () => {
  const p = sample();
  const before = audit.evaluate(p);
  p.answers = { verified: 'ok', category: 'skip', hours: 'fix' };
  const r = audit.evaluate(p);
  assert.equal(r.possible, before.possible - 5);
  assert.equal(r.score, Math.round(500 / (before.possible - 5)));
  assert.equal(r.done, 3);
});
test('priority fixes use descending weights, ignore hidden fields and retain notes', () => {
  const p = sample();
  p.answers = { measure: 'fix', category: 'fix', private: 'fix' };
  p.notes.category = 'Ask owner';
  const r = audit.evaluate(p);
  assert.deepEqual(
    r.fixes.map((x) => x.id),
    ['category', 'measure'],
  );
  assert.equal(r.fixes[0].note, 'Ask owner');
});
test('a completed review can reach 100%', () => {
  const p = sample();
  p.answers = Object.fromEntries(audit.checks.map((c) => [c.id, 'ok']));
  assert.equal(audit.evaluate(p).score, 100);
});
test('backup requires matching active profile, unique IDs and recognised fields', () => {
  const p = sample(),
    data = { profiles: [p], active: p.id };
  assert.ok(audit.valid(data));
  assert.ok(!audit.valid({ ...data, active: 'other' }));
  assert.ok(!audit.valid({ ...data, profiles: [p, p] }));
  p.answers.category = 'fake';
  assert.ok(!audit.valid(data));
});
