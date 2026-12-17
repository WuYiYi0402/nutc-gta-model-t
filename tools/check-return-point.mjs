import { browser, file } from './browser.mjs';
import { stopsOnFoot } from '../src/lanes.js';
import assert from 'node:assert/strict';
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1152, height: 720 },
      offline: true,
      isMobile: mobile,
      hasTouch: mobile,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const key = 'nutc-v2-walkpoint-v1';
    const boot = async () => {
      await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
      await p.waitForFunction(() => window.inspectGame, null, { timeout: 60000 });
    };
    const restore = async (name) => {
      await p.reload({ waitUntil: 'commit' });
      await p.waitForFunction(() => window.inspectGame, null, { timeout: 60000 });
      await p.keyboard.press('Escape');
      const back = p.locator('#returnPoint');
      assert(await back.isVisible());
      assert((await back.innerText()).includes(name), await back.innerText());
      await back.click();
      assert(!(await p.locator('#pausePane').isVisible()));
    };
    await boot();
    for (const [label, x, z] of stopsOnFoot) {
      await p.keyboard.press('m');
      await p.locator('#visit').selectOption({ label });
      await p.waitForFunction(
        ([key, x, z]) => {
          const stored = JSON.parse(localStorage.getItem(key));
          return stored?.x === x && stored?.z === z;
        },
        [key, x, z],
        { timeout: 12000 }
      );
      console.log('Saved', label);
      if (label === '昌明樓後方往翰英樓' || label === '中商廣場往圖書館') {
        await restore(label.split('往')[0]);
        assert.deepEqual(await p.evaluate(() => [inspectGame.player.x, inspectGame.player.z]), [x, z]);
      }
    }
    await p.evaluate(() => {
      const { floors, travel, simulate, keys } = inspectGame;
      const f = floors.find((f) => f.rooms.some((r) => r.code === '3412'));
      travel(
        f,
        f.rooms.find((r) => r.code === '3412')
      );
      keys.add('KeyW');
      for (let j = 0; j < 56; j++) simulate(1 / 90);
      keys.clear();
    });
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k))?.code === '3412', key);
    await restore('3412');
    assert(
      await p.evaluate(() => {
        const { player, state, schools } = inspectGame;
        const f = schools.zk.levels[4],
          r = f.rooms.find((r) => r.code === '3412');
        return state.level === 4 && Math.hypot(player.x - f.b.x - r.doorX, player.z - f.b.z - r.doorZ) < 0.001;
      })
    );
    assert.deepEqual(errors, []);
    console.log(
      mobile ? 'mobile' : 'desktop',
      'all walk starts saved, two road checkpoints and classroom doorway after three offline reloads passed'
    );
    await p.close();
  }
} finally {
  await b.close();
}
