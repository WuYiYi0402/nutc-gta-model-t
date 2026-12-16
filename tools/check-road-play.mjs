// Stress the real render loop while the character runs, changes direction and travels between floors.
import { browser, file } from './browser.mjs';
import { lanes } from '../src/lanes.js';
import assert from 'node:assert/strict';
// Cross the grey gate lane on foot and follow the mosaic, not the parallel
// service road. Exercise the two sets of corner seats from both directions.
const paths = [
  ...lanes,
  {
    name: '弘業樓前拼石步道',
    pts: [
      [0, 3.2],
      [0, -12.46],
      [23.74, -12.46],
      [23.74, -61.5],
      [0, -61.5],
    ],
  },
];
const b = await browser();
try {
  for (const touch of [false, true]) {
    const p = await b.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1100, height: 675 },
      deviceScaleFactor: touch ? 3 : 1,
      isMobile: touch,
      hasTouch: touch,
      offline: true,
    });
    const errors = [];
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('crash', () => errors.push('page crash'));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180));
    });
    await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    const results = await p.evaluate(async (lanes) => {
      const { nav, player, state, simulate, keys, view, travel, floors, reset, route, campus } = inspectGame;
      const frame = () => new Promise(requestAnimationFrame);
      let n = 0,
        simulated = 0,
        stuck = [];
      const first = view.renderer.info.render.frame;
      for (let reverse = 0; reverse < 2; reverse++) {
        for (const lane of lanes) {
          const pts = reverse ? [...lane.pts].reverse() : lane.pts;
          Object.assign(player, { x: pts[0][0], z: pts[0][1], vx: 0, vz: 0, y: 0, vy: 0 });
          state.view = (n + reverse) % 4;
          state.custom = { x: pts.at(-1)[0], z: pts.at(-1)[1] };
          route();
          keys.add('KeyW');
          keys.add('ShiftLeft');
          for (const [x, z] of pts.slice(1)) {
            let count = 0;
            while (Math.hypot(x - player.x, z - player.z) > 0.45 && count++ < 2600) {
              state.camYaw = Math.atan2(player.x - x, player.z - z);
              simulate(1 / 90);
              simulated++;
              if (count % 360 === 0) await frame();
            }
            if (count >= 2600) {
              stuck.push([lane.name, reverse, x, z]);
              break;
            }
          }
          keys.clear();
          n++;
          await frame();
          if (
            !Number.isFinite(player.x + player.z + state.camYaw) ||
            view.renderer.getContext().isContextLost()
          )
            throw Error('Road failure ' + lane.name);
        }
      }
      const drawn = view.renderer.info.render.frame - first;
      for (const code of ['H501', '3612', '3902', '8303', '4510', 'H501', '3612']) {
        const f = floors.find((t) => t.rooms.some((r) => r.code === code));
        travel(
          f,
          f.rooms.find((r) => r.code === code)
        );
        await frame();
      }
      const live = [...campus.storeys].filter(([f]) => f.i !== 1 && f.b.id !== 'zs').length;
      reset();
      state.custom = null;
      route();
      await frame();
      return { n, drawn, simulated, stuck, live };
    }, paths);
    console.log(touch ? 'mobile' : 'desktop', JSON.stringify(results));
    assert.equal(results.n, paths.length * 2);
    assert(results.drawn >= results.n);
    assert.equal(results.live, 3);
    assert.deepEqual(results.stuck, []);
    await p.evaluate(() => {
      inspectGame.view.renderer.forceContextLoss();
    });
    await p.waitForSelector('#recovery', { state: 'visible', timeout: 7500 });
    const before = await p.evaluate(() => [inspectGame.player.x, inspectGame.player.z]);
    await p.waitForTimeout(350);
    await p.evaluate(() => inspectGame.view.renderer.forceContextRestore());
    await p.waitForSelector('#recovery', { state: 'hidden', timeout: 30000 });
    const after = await p.evaluate(() => [inspectGame.player.x, inspectGame.player.z]);
    assert.deepEqual(after, before);
    await p.waitForFunction(
      () =>
        !inspectGame.view.renderer.getContext().isContextLost() &&
        inspectGame.view.renderer.info.render.frame >= 3
    );
    assert((await p.locator('#quality').textContent()).includes('流暢'));
    await p.keyboard.press('Escape');
    await p.locator('#quality').click();
    await p.locator('#pausePane .main').click();
    await p.waitForTimeout(200);
    assert.deepEqual(errors, []);
    console.log('Context loss and recovery, quality switch and resume passed');
    await p.close();
  }
} finally {
  await b.close();
}
