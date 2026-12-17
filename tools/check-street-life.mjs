import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { stands } from '../src/takeout.js';
const b = await browser();
try {
  for (const touch of [false, true]) {
    const p = await b.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1170, height: 708 },
      offline: true,
      isMobile: touch,
      hasTouch: touch,
    });
    p.setDefaultTimeout(11000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const click = async (s) => (touch ? s.tap() : s.click());
    const press = (id) => click(p.locator(id));
    await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    const balance = () => p.evaluate(() => inspectGame.life.info.points);
    const choose = (i) => click(p.locator('.choices button').nth(i));
    const open = async (i) => {
      await press('#phone');
      await press('[data-pocket=food]');
      await choose(i);
      await p.waitForFunction(
        (n) =>
          !document.getElementById('nearby').hidden &&
          document.querySelector('#nearby span').textContent.includes(n),
        stands[i][0]
      );
      const blocked = await p.evaluate(() => {
        const {
          player: { x, z },
          blocks,
        } = inspectGame;
        return blocks.find((o) => Math.abs(o.x - x) < o.w / 2 + 0.316 && Math.abs(o.z - z) < o.d / 2 + 0.316);
      });
      assert.ok(!blocked, stands[i][0] + ' ' + JSON.stringify(blocked));
      await press('#nearby');
    };
    for (let i = 0; i < stands.length; i++) {
      await open(i);
      await choose(0);
      await press('#nearby');
      await choose(1);
      assert.equal(await balance(), 15);
    }
    await open(2);
    await choose(0);
    await p.evaluate(() => {
      for (let i = 0; i < 470; i++) inspectGame.simulate(1 / 90);
    });
    await p.waitForFunction(() => document.querySelector('#nearby span').textContent.includes('取餐'));
    await press('#nearby');
    await choose(0);
    assert.equal(await balance(), 13);
    assert(await p.evaluate(() => inspectGame.life.speed > 7.8));
    await press('#nearby');
    await choose(2);
    assert.equal(await balance(), 13);
    await press('#phone');
    await press('[data-pocket=bus]');
    assert.equal(await p.locator('.choices button').count(), 4);
    assert.deepEqual(errors, []);
    console.log(
      touch ? 'Mobile' : 'Desktop',
      'six reachable restaurants, cancellation, one charge on collection, reward and phone bus shortcut passed'
    );
    await p.close();
  }
} finally {
  await b.close();
}
