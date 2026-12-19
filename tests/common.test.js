'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const common = require('../src/common.js');

test('civil dates reject rollover and handle leap days', () => {
  assert.equal(common.validDay('2027-02-29'), false);
  assert.equal(common.validDay(['2027-02-01']), false);
  assert.equal(common.shift('2028-03-01', -1), '2028-02-29');
  assert.equal(common.shift('2027-01-01', -1), '2026-12-31');
  assert.throws(() => common.shift('bad', 2));
});
test('escapes text and quotes used inside attributes', () => {
  assert.equal(common.escape('అ & "<tag>"'), 'అ &amp; &quot;&lt;tag&gt;&quot;');
});
test('CSV preserves Telugu, embedded quotes and newlines while neutralising formulas', () => {
  const out = common.csv([['x,"య', '\n@SUM(A1)', '  =2+2', 23]]);
  assert.equal(out, `\uFEFF"x,""య","'\n@SUM(A1)","'  =2+2","23"\r\n`);
});
