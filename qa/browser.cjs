'use strict';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs/promises');

async function test() {
  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  try {
    const p = await browser.newPage({ acceptDownloads: true, timezoneId: 'Asia/Kolkata' });
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('dialog', async (d) => {
      if (d.type() === 'alert') errors.push(d.message());
      await d.accept();
    });
    const click = (selector) => p.locator(selector).first().click();
    const fill = (selector, text) => p.locator(selector).first().fill(text);
    const text = (selector) => p.locator(selector).first().innerText();
    async function save(selector) {
      const event = p.waitForEvent('download');
      await click(selector);
      const file = await event;
      return fs.readFile(await file.path(), 'utf8');
    }
    async function open(selector, name, content) {
      const event = p.waitForEvent('filechooser');
      await click(selector);
      await (
        await event
      ).setFiles({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(content) });
    }
    await p.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    await p.evaluate(() => document.fonts.ready);
    for (const width of [360, 768, 1360]) {
      await p.setViewportSize({ width, height: 860 });
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'Page overflow at ' + width,
      );
    }
    await click('#help');
    await click('#close');
    await click('#new');
    await fill('[name=name]', 'Sample & <Branch>');
    await p.selectOption('[name=type]', 'Service area');
    await click('#profile .primary');
    assert.equal(await p.locator('#item-address').count(), 0);
    await click('#item-verified .ok');
    await click('#item-private .fix');
    await click('#item-private summary');
    await fill('[data-note=private]', 'Recorded, twice');
    await click('#snapshot');
    await click('#item-private .ok');
    await p.reload();
    assert.match(await text('#score'), /2\s+Passed/);
    await click('#history');
    await click('.history summary');
    assert.match(await text('.history'), /1 to fix/);
    await click('#close');
    const csv = await save('#csv');
    assert.ok(csv.includes('Recorded, twice'));
    assert.ok(csv.includes('Sample & <Branch>'));
    await p.evaluate(() => (window.print = () => {}));
    await click('#printReport');
    assert.match(await p.locator('#print').textContent(), /Recorded, twice/);
    assert.ok((await p.pdf({ format: 'A4' })).length > 5000);
    await click('#data');
    const backup = await save('#backup');
    assert.equal(JSON.parse(backup).data.profiles.length, 2);
    await click('#close');
    await click('#edit');
    await click('#delete');
    await click('#data');
    await open('#restore', 'backup.json', backup);
    await p.waitForFunction(() => document.querySelector('#item-private') !== null);
    assert.equal(await p.locator('[data-note=private]').inputValue(), 'Recorded, twice');

    assert.deepEqual(errors, []);
    console.log('Browser workflow passed.');
  } finally {
    await browser.close();
  }
}
test().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
