import { browser, file } from './browser.mjs';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('.preview/ad', { recursive: true });
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 890 },
      offline: true,
      isMobile: mobile,
      hasTouch: mobile,
    });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    p.setDefaultTimeout(12000);
    await p.goto(file('NUTC-Ad.html'), { waitUntil: 'commit' });
    await p.waitForSelector('canvas:visible');
    const click = (sel) => (mobile ? p.locator(sel).tap() : p.locator(sel).click());
    const shot = async (n) => {
      await p.evaluate(
        () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(true))))
      );
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('button')].every(
              (b) => b.hidden || b.getBoundingClientRect().right <= innerWidth + 0.5
            )
        )
      );
      await p.screenshot({ path: '.preview/ad/' + (mobile ? 'phone-' : 'web-') + n + '.jpg', quality: 96 });
    };
    await shot('all');
    await click('[data-view=inside]');
    await shot('inside');
    await click('#art');
    assert.equal(
      await p.locator('#flat').evaluate(async (im) => {
        await im.decode();
        return im.naturalWidth;
      }),
      1512
    );
    await click('#art');
    assert.equal(await p.getAttribute('[data-view=inside]', 'aria-pressed'), 'true');
    for (const name of ['rear', 'street', 'curb']) {
      await click('[data-view="' + name + '"]');
      await shot(name);
    }
    await click('#doors');
    await p.waitForTimeout(1100);
    await shot('open');
    await click('#doors');
    await click('#plus');
    await click('#minus');
    await click('#art');
    for (const name of ['rear', 'street', 'curb']) {
      await click('[data-view="' + name + '"]');
      const dimensions = await p.locator('#flat').evaluate(async (img) => {
        await img.decode();
        return img.naturalWidth;
      });
      assert.equal(dimensions, { rear: 1280, street: 1980, curb: 1512 }[name]);
      if (name === 'rear') await shot('poster');
    }
    await click('#art');
    await click('[data-view=all]');
    assert(await p.locator('canvas').isVisible());
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'Phone touch' : 'Desktop',
      'passed ad layouts, zoom, doors, three posters and offline access'
    );
    await p.close();
  }
} finally {
  await b.close();
}
