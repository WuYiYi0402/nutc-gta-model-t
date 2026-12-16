import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { frontage, crossings, medians } from '../src/streetPlan.js';
import { roads } from '../src/layout.js';

// Check the coordinate plan before replaying the routes with the same collision code used by the game.
for (let i = 0; i < frontage.length; i++) {
  const [lo, hi] = frontage[i];
  assert.ok(lo < hi && (!i || lo >= frontage[i - 1][1]));
}
for (const x of crossings) for (const [a, b] of medians) assert.ok(x + 2.065 < a || x - 2.065 > b);
const b = await browser();
try {
  const p = await b.newPage({ viewport: { width: 944, height: 596 }, offline: true });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(file('.preview/test.html'));
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
  const result = await p.evaluate(
    ({ crossings, medians, road }) => {
      const { player, keys, reset, carHits, simulate, state } = inspectGame;
      state.paused = true;
      const walked = [];
      for (const [x, z, tx, tz] of [
        [crossings[1], 6.97, crossings[1], 27.24],
        [crossings[2], 28.68, crossings[2], 4.41],
        [-3.56, 32.451, 27.03, 32.451],
        [-54.08, 32.451, -17.21, 32.451],
        [-10.16, 27.8, -10.16, 42.56],
        [0, 28.53, 0, -12.12],
      ]) {
        reset();
        const yaw = Math.atan2(x - tx, z - tz);
        Object.assign(player, { x, z, yaw });
        state.camYaw = yaw;
        keys.add('KeyW');
        let ticks = 0;
        while (Math.hypot(player.x - tx, player.z - tz) > 0.18 && ticks++ < 1400) simulate(1 / 90);
        keys.clear();
        walked.push({ from: [x, z], to: [tx, tz], end: [player.x, player.z], pass: ticks < 1400 });
      }
      const blocked = [];
      for (let x = -175; x <= 177; x += 0.35) if (carHits(x, road, Math.PI / 2)) blocked.push(x);
      const solid =
        medians.every(([a, b]) => carHits((a + b) / 2, 17, Math.PI / 2)) &&
        carHits(49, 8.65, Math.PI / 2) &&
        carHits(6, 35, 0);
      return { walked, blocked, solid };
    },
    { crossings, medians, road: roads.raceFront }
  );
  assert.ok(
    result.walked.every((q) => q.pass),
    JSON.stringify(result.walked)
  );
  assert.deepEqual(result.blocked, []);
  assert.ok(result.solid);
  assert.deepEqual(errors, []);
  console.log(
    'Verified both gate crossings, both arcades, Yucai entrance, direct approach, full driving lane and solid obstacles.'
  );
} finally {
  await b.close();
}
