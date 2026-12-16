// npm run build && npm test first. The first two runs use only the shipped files.
import { mkdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';

mkdirSync('.preview/openworld', { recursive: true });
assert.ok(readFileSync('index.html').equals(readFileSync('NUTC-Bus.html')));
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
    });
    p.setDefaultTimeout(60000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('crash', () => errors.push('crash'));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const use = (selector) => (mobile ? p.locator(selector).tap() : p.locator(selector).click());
    const shot = (n) =>
      p.screenshot({
        path: '.preview/openworld/' + (mobile ? 'mobile-' : 'desktop-') + n + '.jpg',
        quality: 96,
      });
    const free = async () => {
      await p.locator('#hud').waitFor();
      for (const id of ['modal', 'quest', 'busHud', 'activityHud', 'marker', 'speed', 'recovery'])
        assert.equal(await p.locator('#' + id).isVisible(), false, id);
    };
    await p.goto(file(mobile ? 'NUTC-Bus.html' : 'index.html'), {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });
    await p.locator('#boot').waitFor({ state: 'detached' });
    await p.waitForTimeout(800);
    await free();
    assert.match(await p.locator('#location').textContent(), /正門/);
    assert.equal(await p.locator(mobile ? '#enter' : '#ride').isVisible(), true);
    await shot('gate');
    // The very first input must move the player, without any menu or extra click.
    const cd = await p.context().newCDPSession(p);
    if (mobile) {
      const r = await p.locator('#pad').boundingBox();
      await cd.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: r.x + r.width / 2, y: r.y + 6 }],
      });
    } else await p.keyboard.down('w');
    await p.waitForFunction(() => !document.querySelector('#location').textContent.includes('正門'));
    if (mobile) await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await p.keyboard.up('w');
    await free();
    await shot('walk');
    await use('#mini');
    await use('#trackTour');
    await p.locator('#quest').waitFor();
    await use('#quest');
    await use('#trackTour');
    await p.locator('#quest').waitFor({ state: 'hidden' });
    await free();
    await use('#menu');
    await shot('pause');
    await use('#reset');
    await use(mobile ? '#enter' : '#ride');
    await p.locator('#speed').waitFor();
    if (mobile) await use('#enter');
    else await p.keyboard.press('f');
    await free();
    await use('#phone');
    await p.locator('#handset').waitFor();
    await use('#phoneClose');
    if (!mobile) {
      await p.keyboard.press('l');
      await p.waitForFunction(() => document.pointerLockElement === document.querySelector('#world'), null, {
        timeout: 5000,
      });
      await p.mouse.move(400, 300);
      await p.keyboard.press('m');
      await p.waitForFunction(() => !document.pointerLockElement);
      await p.keyboard.press('m');
      if (await p.evaluate(() => document.fullscreenEnabled)) {
        await p.keyboard.press('Alt+Enter');
        await p.waitForFunction(() => !!document.fullscreenElement, null, { timeout: 5000 });
        await p.keyboard.press('Alt+Enter');
        await p.waitForFunction(() => !document.fullscreenElement, null, { timeout: 5000 });
      }
    }
    await free();
    await use('#activities');
    await use('[data-action=bus]');
    await p.locator('#lifePane[data-kind=transit]').waitFor();
    await use('#lifePane .close');
    await free();
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'Portrait' : 'Desktop',
      'offline entry, movement, opt-in tour, driving, phone, optional bus and exit passed.'
    );
    await p.close();
  }
  const p = await b.newPage({ offline: true });
  await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const { player, keys, state, simulate, life, menu, reset } = inspectGame;
    if (state.goal || state.path.length) throw Error('Auto navigation on launch');
    const dest = document.querySelector('#walkTo');
    const results = [];
    for (let i = 1; i < dest.options.length; i++) {
      reset();
      menu('map');
      const before = [player.x, player.z];
      dest.selectedIndex = i;
      dest.onchange();
      const goal = state.goal;
      if (!goal?.walk || before[0] !== player.x || before[1] !== player.z) throw Error('Unexpected teleport');
      const path = state.path.slice(1);
      let count = 0;
      keys.add('KeyW');
      keys.add('ShiftLeft');
      for (const pt of path) {
        while (state.goal && Math.hypot(pt.x - player.x, pt.z - player.z) > 0.32 && count++ < 3600) {
          state.camYaw = Math.atan2(player.x - pt.x, player.z - pt.z);
          simulate(1 / 90);
        }
      }
      keys.clear();
      for (let j = 0; j < 30; j++) simulate(1 / 90);
      life.update(0.012, 4);
      const el = document.querySelector('#nearby');
      if (!count || count > 3600 || state.goal || el.hidden) throw Error('Cannot walk to ' + goal.name);
      results.push(el.innerText);
      if (goal.name.includes('站・')) {
        const pose = () => [player.x, player.z, player.yaw, state.view, state.pitch, state.camYaw].join('/');
        const orig = pose();
        el.click();
        if (!life.bus.trip || state.paused) throw Error('Stop did not start waiting');
        document.getElementById('busCancel').click();
        if (life.bus.trip || pose() !== orig) throw Error('Cancelled ride changed position or camera');
      }
    }
    return results;
  });
  const expected = [/小澄/, /坐下/, /五球/, /補給/, /臺中公園/, /中友/];
  assert.equal(result.length, expected.length);
  result.forEach((s, i) => assert.match(s, expected[i]));
  console.log('Six on-foot routes and both bus stop cancellations passed.', result);
} finally {
  await b.close();
}
