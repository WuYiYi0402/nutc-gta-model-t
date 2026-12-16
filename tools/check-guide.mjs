import { browser, file } from './browser.mjs';
import assert from 'node:assert/strict';
import { floors, namedPlaces } from '../src/plans.js';
const b = await browser();
try {
  const errors = [];
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 864 },
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
    });
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const open = async () => {
      await p.goto(file('NUTC-Guide.html'));
      await p.waitForSelector('section a');
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    };
    const expand = async () =>
      p.evaluate(() => {
        const more = document.querySelector('#more');
        for (let n = 0; !more.hidden && n < 20; n++) more.click();
        return [...document.querySelectorAll('section a[data-kind]')].map((a) => a.hash);
      });
    const decode = async () =>
      await p.evaluate(async () => {
        const images = [...document.images];
        for (let i = 0; i < images.length; i += 10)
          await Promise.all(
            images.slice(i, i + 10).map((img) => {
              img.loading = 'eager';
              return img.decode();
            })
          );
      });
    await open();
    await decode();
    if (!mobile) await p.screenshot({ path: 'NUTC-Guide.jpg', quality: 93 });
    else await p.screenshot({ path: '.preview/mobile-guide.jpg', quality: 86 });
    await p.locator('a.compare').click();
    await p.waitForURL(file('NUTC-Corridors.html'));
    const scenes = p.locator('nav button');
    assert.equal(await scenes.count(), 9);
    for (let i = 0; i < 9; i++) {
      await scenes.nth(i).click();
      await decode();
      assert(await p.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth === 1200)));
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.match(
        await p.locator('header a').getAttribute('href'),
        /^index\.html#(hall-[A-Z0-9]+|walk-1[034])$/
      );
    }
    await scenes.first().click();
    await decode();
    const slider = p.locator('input[type="range"]');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '34');
    await p.screenshot({ path: '.preview/' + (mobile ? 'phone' : 'pc') + '-corridors.jpg', quality: 90 });
    await open();
    const links = await expand();
    assert.equal(links.length, 405);
    const refs = p.locator('section a.source');
    assert.equal(await refs.count(), links.length);
    assert(
      await refs.evaluateAll((nodes) =>
        nodes.every((a) => a.target === '_blank' && new URL(a.href).hostname.endsWith('.nutc.edu.tw'))
      )
    );
    assert((await refs.first().getAttribute('href')).endsWith('#page=17'));
    assert.equal(new Set(links).size, 405);
    const codes = new Set(floors.flatMap((f) => f.rooms.map((r) => r.code)));
    for (const { id } of namedPlaces) {
      codes.add(id);
      assert(links.includes('#hall-' + id));
    }
    for (const link of links)
      assert(
        link.startsWith('#hall-') ? codes.has(link.slice(6)) : /^#walk-([1-9]|1[0-5])$/.test(link),
        link
      );
    if (!mobile) await decode();
    await p.locator('#inside').click();
    assert.deepEqual(
      await expand(),
      links.map((l) => l.replace('#hall-', '#room-'))
    );
    assert((await refs.first().getAttribute('href')).endsWith('816062977.pdf'));
    if (!mobile) await decode();
    await p.locator('#hall').click();
    for (const [kind, n] of [
      ['class', 133],
      ['room', 257],
      ['walk', 15],
    ]) {
      await p.locator('button[data-kind="' + kind + '"]').click();
      assert.equal((await expand()).length, n);
    }
    await p.locator('#clear').click();
    await p.locator('#b').selectOption({ label: '弘業樓' });
    await p.locator('#q').fill('３４１２');
    assert(await p.locator('#empty').isVisible());
    await p.locator('#empty button').click();
    await p.locator('#q').fill('６９０２ａ');
    assert.deepEqual(await expand(), ['#hall-6902A']);
    await p.locator('#inside').click();
    assert.deepEqual(await expand(), ['#room-6902A']);
    await p.locator('#hall').click();
    const play = async (hash) => {
      const a = p.locator('section a[href="index.html' + hash + '"]');
      await a.click();
      await p.waitForURL(file('index.html') + hash);
      await p.waitForSelector('#boot', { state: 'detached', timeout: 80000 });
      await p.waitForSelector(mobile ? '#pad' : '#location');
    };
    const code = mobile ? '3412' : '6702',
      name = mobile ? '中科大樓' : '弘業樓';
    await p.locator('#q').fill(code);
    await play('#hall-' + code);
    await p.waitForFunction(
      (expected) => document.getElementById('location').textContent.includes(expected),
      name
    );
    await p.waitForTimeout(390);
    assert.equal(await p.locator('#enter').isVisible(), false);
    assert(
      await p.evaluate(
        () => document.querySelector('#toast').getBoundingClientRect().bottom < innerHeight * 0.18
      )
    );
    await p.screenshot({ path: '.preview/' + (mobile ? 'phone' : 'pc') + '-door.jpg', quality: 89 });
    const touch = mobile ? await p.context().newCDPSession(p) : null;
    if (touch) {
      const pad = await p.locator('#pad').boundingBox();
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: pad.x + pad.width / 2, y: pad.y + 8 }],
      });
    } else await p.keyboard.down('w');
    try {
      await p.waitForFunction(
        (expected) => document.getElementById('locEn').textContent.includes(expected),
        code,
        { timeout: 6000 }
      );
    } finally {
      if (touch) await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await p.keyboard.up('w');
    }
    console.log(
      mobile ? 'mobile' : 'desktop',
      links.length,
      'links verified. Entered',
      await p.locator('#locEn').textContent()
    );
    await open();
    await p.locator('button[data-kind="walk"]').click();
    await play(mobile ? '#walk-11' : '#walk-9');
    await p.waitForFunction(
      (name) => document.getElementById('location').textContent.includes(name),
      mobile ? '中商廣場' : '弘業樓'
    );
    console.log(
      'Trail',
      p.url().split('#')[1],
      await p.locator('#location').textContent(),
      await p.locator('#locEn').textContent()
    );
    await p.keyboard.press('g');
    const approach = p.locator('.fromHall input');
    assert(await approach.isChecked());
    await p.locator('#find').fill('6601');
    await p.screenshot({ path: mobile ? '.preview/phone-directory.jpg' : 'NUTC-Directory.jpg', quality: 90 });
    if (mobile) await approach.tap();
    else await approach.press('Space');
    assert.equal(await approach.isChecked(), false);
    await p.locator('#places button').first().click();
    await p.waitForFunction(() => document.getElementById('location').textContent.includes('弘業樓'));
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
