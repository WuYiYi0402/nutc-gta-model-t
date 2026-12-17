import { browser, file } from './browser.mjs';
import { lanes } from '../src/lanes.js';
import assert from 'node:assert/strict';
const b = await browser();
const baseline = process.argv.includes('--baseline');
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage(
      mobile
        ? {
            offline: true,
            viewport: { width: 390, height: 844 },
            deviceScaleFactor: 3,
            isMobile: true,
            hasTouch: true,
          }
        : { offline: true, viewport: { width: 1040, height: 700 } }
    );
    const errors = [];
    p.on('crash', () => errors.push('page crash'));
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 260));
    });
    await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    const cdp = await p.context().newCDPSession(p);
    const sample = async (label) => {
      await cdp.send('HeapProfiler.collectGarbage');
      const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage');
      const stats = await p.evaluate(() => {
        const { view, campus } = inspectGame;
        const canvases = new Set();
        // Identify first-use uploads on the persistent campus when the camera turns around.
        const uploaded = [];
        const seen = (window.seenMaps ??= new Set());
        for (const g of campus.root.children) {
          if ([...campus.storeys.values()].some((m) => m.g === g)) continue;
          g.traverse((o) => {
            const t = o.material?.map;
            if (
              !t ||
              seen.has(t.uuid) ||
              !view.renderer.properties.has(t) ||
              !view.renderer.properties.get(t).__webglTexture
            )
              return;
            seen.add(t.uuid);
            uploaded.push(g.name);
          });
        }
        view.scene.traverse((o) => {
          if (o.material?.map?.image) canvases.add(o.material.map.image);
        });
        return {
          ...view.renderer.info.memory,
          firstUse: uploaded.length > 8 ? uploaded.length : uploaded,
          frames: view.renderer.info.render.frame,
          levels: campus.storeys.size,
          mp: Math.round([...canvases].reduce((n, c) => n + c.width * c.height, 0) / 1e5) / 10,
        };
      });
      console.log(
        mobile ? 'mobile' : 'desktop',
        label,
        JSON.stringify({
          ...stats,
          heap: Math.round(usedSize / 1e6),
          backing: Math.round(backingStorageSize / 1e6),
        })
      );
      return stats;
    };
    await sample('start');
    const results = [];
    for (let round = 0; round < 6; round++) {
      const report = await p.evaluate(
        async ({ lanes, round }) => {
          const { view, travel, reset, floors, player, state, keys, route, simulate, roomAt } = inspectGame;
          const frame = () => new Promise(requestAnimationFrame);
          const check = () => {
            if (view.renderer.getContext().isContextLost() || !Number.isFinite(player.x + player.z))
              throw Error('Graphics interrupted');
          };
          let levels = 0,
            walks = 0,
            doors = 0;
          for (const f of floors) {
            const r = f.rooms.find((r) => r.type === 'class') || f.rooms[0];
            travel(f, r);
            levels++;
            await frame();
            if (r) {
              keys.add('KeyW');
              for (let i = 0; i < 58; i++) simulate(1 / 90);
              keys.clear();
              if (roomAt(f, player) !== r) throw Error('door ' + r.code);
              doors++;
            }
            await frame();
            check();
          }
          reset();
          for (const lane of lanes) {
            const points = round % 2 ? [...lane.pts].reverse() : lane.pts;
            Object.assign(player, { x: points[0][0], z: points[0][1], vx: 0, vz: 0, y: 0, vy: 0 });
            state.view = (walks + (round % 2)) % 4;
            state.custom = { x: points.at(-1)[0], z: points.at(-1)[1], name: lane.name };
            route();
            keys.add('KeyW');
            keys.add('ShiftLeft');
            for (const [x, z] of points.slice(1)) {
              let steps = 0;
              while (Math.hypot(x - player.x, z - player.z) > 0.45) {
                if (++steps > 2700) throw Error('stuck ' + lane.name);
                state.camYaw = Math.atan2(player.x - x, player.z - z);
                simulate(1 / 90);
                if (steps % 90 === 0) await frame();
              }
            }
            keys.clear();
            await frame();
            check();
            walks++;
          }
          reset();
          await frame();
          await frame();
          return { walks, levels, doors };
        },
        { lanes, round }
      );
      console.log('round', round + 1, JSON.stringify(report));
      results.push(await sample(round + 1));
      assert.deepEqual(errors, []);
    }
    if (!baseline) {
      // Compare the same camera, route and ending floor. Round 2 completes the first two-way trip.
      for (const i of [3, 5]) {
        assert(results[i].textures <= results[1].textures, 'texture growth');
        assert(results[i].geometries <= results[1].geometries, 'geometry growth');
        assert.equal(results[i].levels, results[1].levels);
        assert.equal(results[i].mp, results[1].mp);
        assert(results[i].frames > results[i - 2].frames + 700);
      }
    }
    await p.close();
  }
} finally {
  await b.close();
}
