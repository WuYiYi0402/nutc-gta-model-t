import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { entryStops, entryArrival } from '../src/entryWalk.js';

assert.equal(new Set(entryStops.map(([key]) => key)).size, entryStops.length);
const browserInstance = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await browserInstance.newPage({
      offline: true,
      isMobile: mobile,
      hasTouch: mobile,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 900 },
    });
    p.setDefaultTimeout(60000);
    const errors = [];
    p.on('crash', () => errors.push('page crash'));
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await p.goto(file('NUTC-EntryWalk.html'));
    const buttons = p.locator('nav button'),
      choice = p.locator('select');
    assert.equal(await buttons.count(), entryStops.length);
    assert.equal(await p.locator('select option').count(), entryStops.length);
    assert.equal(await choice.inputValue(), 'Entry');
    for (const [i, [key, area, caption]] of entryStops.entries()) {
      if (mobile) await choice.selectOption(key);
      else await buttons.nth(i).click();
      assert.equal(await p.locator('#title').innerText(), area + ' · ' + caption);
      assert.equal(await p.locator('#play').getAttribute('href'), 'index.html#entry-' + key);
      const host = new URL(await p.locator('#source').getAttribute('href')).hostname;
      assert(host === 'popworld.cc' || host.endsWith('.nutc.edu.tw'));
      const pair = await p.evaluate(async () => {
        const [current, before] = document.querySelectorAll('figure img');
        await Promise.all([current.decode(), before.decode()]);
        return [
          current.naturalWidth,
          before.naturalWidth,
          current.naturalHeight,
          before.naturalHeight,
          before.src !== current.src,
          document.documentElement.scrollWidth <= innerWidth,
        ];
      });
      assert.deepEqual(pair, [1280, 1280, 800, 800, true, true], key);
    }
    await p.locator('#next').click();
    assert.equal(await choice.inputValue(), entryStops[0][0]);
    await p.locator('#both').click();
    await p.locator('#slider').press('ArrowRight');
    assert.equal(await p.locator('#slider').inputValue(), '51');
    await p.locator('#new').click();
    assert.equal(await p.locator('#slider').inputValue(), '0');
    const dest = mobile ? 'ArcWalk' : 'Entry';
    const index = entryStops.findIndex((s) => s[0] === dest);
    if (mobile) await choice.selectOption(dest);
    else await buttons.nth(index).click();
    await p.screenshot({ path: mobile ? '.preview/phone-entry.jpg' : 'NUTC-EntryWalk.jpg', quality: 93 });
    if (mobile) await p.locator('#play').tap();
    else await p.locator('#play').click();
    await p.waitForURL(file('index.html') + '#entry-' + dest);
    await p.waitForSelector('#boot', { state: 'detached' });
    await p.waitForFunction(
      (text) => document.getElementById('location').textContent === text,
      mobile ? '花園廣場' : '校門內橫道往弘業樓'
    );
    await p.keyboard.press('m');
    for (const stop of entryStops) {
      const [name] = entryArrival(stop);
      assert.equal(await p.locator('#visit option').filter({ hasText: name }).count(), 1, name);
    }
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'Mobile' : 'Desktop',
      entryStops.length,
      'comparison pairs, keyboard slider, offline arrival and map verified'
    );
    await p.close();
  }
} finally {
  await browserInstance.close();
}
