import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { shopWalk } from '../src/shopWalk.js';

const b = await browser();
try {
  for (const mobile of [false, true]) {
    const errors = [];
    const p = await b.newPage({
      offline: true,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('crash', () => errors.push('crash'));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    p.setDefaultTimeout(60000);
    await p.goto(file('NUTC-Yucai.html'));
    const choice = p.locator('select');
    const start = mobile ? 'Buns' : 'Corner';
    assert.equal(await choice.inputValue(), 'Corner');
    assert.equal(await p.locator('nav button').count(), shopWalk.length);
    for (const [i, [key, name]] of shopWalk.entries()) {
      if (mobile) await choice.selectOption(key);
      else await p.locator('nav button').nth(i).click();
      assert.ok((await p.locator('#title').innerText()).endsWith(name.split('・')[1]));
      assert.equal(await p.locator('#play').getAttribute('href'), 'index.html#shops-' + key);
      const source = new URL(await p.locator('#source').getAttribute('href'));
      assert.equal(source.origin, 'https://www.google.com');
      assert.ok(source.pathname.startsWith('/maps/@') && source.pathname.endsWith('!2e0'));
      assert.equal(await p.locator('iframe').count(), 0);
      const ok = await p.evaluate(async () => {
        const imgs = [...document.querySelectorAll('figure img')];
        await Promise.all(imgs.map((x) => x.decode()));
        return (
          imgs.length === 2 &&
          imgs[0].src !== imgs[1].src &&
          imgs.every((x) => x.naturalWidth === 1280 && x.naturalHeight === 800) &&
          document.documentElement.scrollWidth <= innerWidth
        );
      });
      assert(ok, key);
    }
    await p.locator('#both').click();
    await p.locator('#slider').press('ArrowRight');
    assert.equal(await p.locator('#slider').inputValue(), '51');
    if (mobile) await choice.selectOption(start);
    else await p.locator('nav button').nth(1).click();
    await p.screenshot({ path: '.preview/yucai-' + (mobile ? 'portrait' : 'desktop') + '.jpg', quality: 90 });
    if (mobile) await p.locator('#play').tap();
    else await p.locator('#play').click();
    await p.waitForURL(file('index.html') + '#shops-' + start);
    await p.waitForSelector('#boot', { state: 'detached' });
    await p.keyboard.press('m');
    await p.waitForSelector('#visit', { state: 'visible' });
    assert.deepEqual(errors, []);
    await p.close();
    console.log(
      mobile ? 'Portrait' : 'Desktop',
      shopWalk.length,
      'places, source links, comparisons and offline game launch passed.'
    );
  }
  // Block all network requests here. The user can load the external viewer explicitly.
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const frames = [];
  await page.route(/^https?:/, async (route) => {
    frames.push(route.request().url());
    await route.fulfill({ contentType: 'text/html', body: '<p>Street View</p>' });
  });
  await page.goto(file('NUTC-Yucai.html'));
  assert.deepEqual(frames, []);
  await page.locator('#street').tap();
  await page.waitForSelector('#live iframe');
  for (const [code] of shopWalk) {
    await page.locator('select').selectOption(code);
    const src = new URL(await page.locator('#live iframe').getAttribute('src'));
    assert.equal(src.origin, 'https://maps.google.com');
    assert.equal(src.searchParams.get('output'), 'svembed');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.locator('#street').tap();
  assert.equal(await page.locator('iframe').count(), 0);
  assert.ok(frames.length > 0);
  console.log('Optional external viewer and local layout verified with a stub.');
} finally {
  await b.close();
}
