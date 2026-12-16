import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { groundStops, groundArrival } from '../src/groundStops.js';
import { schools } from '../src/plans.js';

assert.equal(new Set(groundStops.map((row) => row[0])).size, 13);
assert.equal(new Set(groundStops.map((row) => row[1])).size, groundStops.length);
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const errors = [];
    const p = await b.newPage({
      offline: true,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    p.setDefaultTimeout(75000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await p.goto(file('NUTC-Ground.html'));
    const buttons = p.locator('nav button'),
      choice = p.locator('select');
    assert.equal(await buttons.count(), groundStops.length);
    assert.equal(await p.locator('select option').count(), groundStops.length);
    for (const [i, spot] of groundStops.entries()) {
      const [id, key] = spot;
      if (mobile) await choice.selectOption(key);
      else await buttons.nth(i).click();
      await p.evaluate(async () =>
        Promise.all([...document.querySelectorAll('figure img')].map((img) => img.decode()))
      );
      assert.equal(await p.locator('#play').getAttribute('href'), 'index.html#ground-' + key);
      assert((await p.locator('#title').textContent()).startsWith(schools[id].name));
      assert(new URL(await p.locator('#source').getAttribute('href')).hostname.endsWith('.nutc.edu.tw'));
      const [w, h, fit, before, after] = await p.evaluate(() => {
        const [a, c] = document.querySelectorAll('figure img');
        return [
          a.naturalWidth,
          c.naturalHeight,
          document.documentElement.scrollWidth <= innerWidth,
          a.src.length,
          c.src.length,
        ];
      });
      assert.deepEqual([w, h, fit], [1200, 750, true], key);
      assert.notEqual(before, after, key);
      const [name, x, z] = groundArrival(schools, spot);
      assert(Number.isFinite(x) && Number.isFinite(z) && name.includes(spot[2]));
    }
    await p.locator('#next').click();
    assert.equal(await choice.inputValue(), '5103');
    await p.locator('#both').click();
    await p.locator('#slider').press('ArrowRight');
    assert.equal(await p.locator('#slider').inputValue(), '51');
    await p.locator('#new').click();
    assert.equal(await p.locator('#slider').inputValue(), '0');
    await p.locator('#next').click();
    await p.screenshot({ path: mobile ? '.preview/phone-ground.jpg' : 'NUTC-Ground.jpg', quality: 94 });
    if (mobile) await choice.selectOption('Gym');
    else await buttons.first().click();
    await p.locator('#play').click();
    await p.waitForURL(file('index.html') + '#ground-' + (mobile ? 'Gym' : '5103'));
    await p.waitForSelector('#boot', { state: 'detached' });
    await p.waitForFunction(
      (expected) => document.querySelector('#location').textContent.includes(expected),
      mobile ? '體育館' : '翰英樓'
    );
    await p.keyboard.press('m');
    for (const s of groundStops) {
      const [name] = groundArrival(schools, s);
      assert.equal(await p.locator('#visit option').filter({ hasText: name }).count(), 1, name);
    }
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'mobile' : 'desktop',
      groundStops.length,
      'image pairs, offline links, building arrival and map passed.'
    );
    await p.close();
  }
} finally {
  await b.close();
}
