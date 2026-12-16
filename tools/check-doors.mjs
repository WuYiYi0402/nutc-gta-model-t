// Run after npm run build and npm test. Check the release album, then use
// the locally instrumented build to inspect actual player and leaf transforms.
import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { doorWalk } from '../src/doorWalk.js';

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
    await p.goto(file('NUTC-Doors.html'));
    const choice = p.locator('select');
    const start = mobile ? 'Inside' : 'Canopy';
    assert.equal(await choice.inputValue(), 'Canopy');
    assert.equal(await p.locator('nav button').count(), doorWalk.length);
    for (const [i, [key, name]] of doorWalk.entries()) {
      if (mobile) await choice.selectOption(key);
      else await p.locator('nav button').nth(i).click();
      assert.ok((await p.locator('#title').innerText()).endsWith(name));
      assert.equal(await p.locator('#play').getAttribute('href'), 'index.html#view-' + key);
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
    await p.screenshot({ path: '.preview/doors-' + (mobile ? 'portrait' : 'desktop') + '.jpg', quality: 90 });
    if (mobile) await p.locator('#play').tap();
    else await p.locator('#play').click();
    await p.waitForURL(file('index.html') + '#view-' + start);
    await p.waitForSelector('#boot', { state: 'detached' });
    await p.keyboard.press('m');
    await p.waitForSelector('#visit', { state: 'visible' });
    await p.goto(file('.preview/test.html') + '#view-Canopy');
    await p.waitForFunction(() => window.inspectGame);
    const results = await p.evaluate(async (arrivals) => {
      const { campus, player, state, simulate, keys, blocks } = inspectGame;
      const foyer = campus.levels[1];
      const render = async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
      };
      const angles = () =>
        [1, -1].flatMap((end) =>
          [1, -1].map((side) =>
            Math.abs(foyer.g.getObjectByName('中商玻璃門 ' + end + '/' + side).rotation.y)
          )
        );
      const walls = arrivals
        .filter(([, , x, z]) =>
          blocks.some(
            (o) =>
              o.h > 0.36 &&
              Math.hypot(Math.max(o.left - x, 0, x - o.right), Math.max(o.back - z, 0, z - o.front)) < 0.291
          )
        )
        .map(([key]) => key);
      const walk = async (yaw, axis, goal) => {
        state.camYaw = yaw;
        const sign = Math.sign(goal - player[axis]);
        keys.add('KeyW');
        let steps = 0;
        while (steps++ < 2600 && sign * (goal - player[axis]) > 0.02) simulate(1 / 90);
        keys.clear();
        await render();
        if (steps >= 2600) throw Error('stopped at ' + JSON.stringify([player.x, player.z, axis, goal]));
        return angles();
      };
      await render();
      const first = [player.x, player.z, state.view];
      const shut = angles(),
        front = await walk(0, 'z', -187.6);
      await walk(0, 'z', -190.36);
      const noLift = document.getElementById('lift').hidden;
      const midway = await walk(0, 'z', -219.8);
      const back = await walk(0, 'z', -243.38);
      const exterior = await walk(0, 'z', -249.71);
      const reverse = await walk(Math.PI, 'z', -243.35);
      await walk(Math.PI, 'z', -195.73);
      await walk(Math.PI / 2, 'x', 51.67);
      const lift =
        !document.getElementById('lift').hidden &&
        document.getElementById('liftLabel').textContent === '教學區電梯';
      return { first, walls, shut, front, midway, back, exterior, reverse, noLift, lift };
    }, doorWalk);
    const closed = [0, 0, 0, 0],
      half = Math.PI / 2;
    assert.deepEqual(results.first, [58.44, -181, 3]);
    assert.deepEqual(results.walls, []);
    for (const key of ['shut', 'midway', 'exterior']) assert.deepEqual(results[key], closed, key);
    assert.deepEqual(results.front, [half, half, 0, 0]);
    for (const key of ['back', 'reverse']) assert.deepEqual(results[key], [0, 0, half, half], key);
    assert(results.noLift && results.lift, JSON.stringify(results));
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'Portrait' : 'Desktop',
      doorWalk.length,
      'offline pairs, arrivals, opening/closing from both sides and lift proximity passed.'
    );
    await p.close();
  }
} finally {
  await b.close();
}
