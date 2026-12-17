import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { frontage, crossings, medians, laneSides, yucaiX, yizhongZ } from '../src/streetPlan.js';
import { roads } from '../src/layout.js';

// Check the coordinate plan before replaying the routes with the same collision code used by the game.
for (let i = 0; i < frontage.length; i++) {
  const [lo, hi] = frontage[i];
  assert.ok(lo < hi && (!i || lo >= frontage[i - 1][1]));
}
for (const x of crossings) for (const [a, b] of medians) assert.ok(x + 2.065 < a || x - 2.065 > b);
// Test full colonnades, including both sides of every side lane.
const arcades = [];
for (const [a, b] of frontage) {
  const prev = arcades.at(-1);
  if (prev && Math.abs(prev[1] - a) < 0.02) prev[1] = b;
  else arcades.push([a, b]);
}
for (const s of [1, -1]) {
  let end = 0;
  for (const [side, a, b] of laneSides) {
    if (side !== s) continue;
    assert.ok(a >= end && a < b && b < yizhongZ);
    end = b;
  }
}
const b = await browser();
try {
  const p = await b.newPage({ viewport: { width: 944, height: 596 }, offline: true });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(file('.preview/test.html'));
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
  // A folded shop sign once extended across the end of the driving lane.
  // A collider check alone cannot detect an overhanging render mesh.
  const overhangs = await p.evaluate(
    ([x, z]) => {
      const { Raycaster, view } = inspectGame;
      view.scene.updateMatrixWorld(true);
      const hits = [];
      const meshes = [];
      view.scene.traverse((obj) => {
        if (obj.isMesh) meshes.push(obj);
      });
      for (const dx of [-1.4, 0, 1.4]) {
        const ray = new Raycaster();
        ray.ray.origin.set(x + dx, 4.16, z);
        ray.ray.direction.set(0, 0, -1);
        ray.far = 19;
        const obstruction = ray.intersectObjects(meshes, false)[0];
        if (obstruction) hits.push(obstruction.point.toArray());
      }
      return hits;
    },
    [yucaiX, yizhongZ]
  );
  assert.deepEqual(overhangs, [], 'Check sign clearance at the Yizhong intersection');
  const result = await p.evaluate(
    ({ crossings, medians, road, arcades }) => {
      const { player, keys, reset, carHits, simulate, state, nav, car } = inspectGame;
      state.paused = true;
      const walked = [];
      for (const [x, z, tx, tz] of [
        [crossings[1], 6.97, crossings[1], 27.24],
        [crossings[2], 28.68, crossings[2], 4.41],
        ...arcades.flatMap(([lo, hi]) => {
          const a = Math.max(-198, lo + 0.621),
            b = hi - 0.619;
          return [
            [a, 32.451, b, 32.451],
            [b, 32.451, a, 32.451],
          ];
        }),
        [-10.16, 27.8, -10.16, 132.8],
        [-11.56, 132.8, -11.56, 27.8],
        [-8.76, 27.8, -8.76, 132.8],
        [0, 28.53, 0, -12.12],
      ]) {
        reset();
        const yaw = Math.atan2(x - tx, z - tz);
        Object.assign(player, { x, z, yaw });
        state.camYaw = yaw;
        keys.add('KeyW');
        let ticks = 0;
        while (Math.hypot(player.x - tx, player.z - tz) > 0.18 && ticks++ < 4500) simulate(1 / 90);
        keys.clear();
        walked.push({ from: [x, z], to: [tx, tz], end: [player.x, player.z], pass: ticks < 4500 });
      }
      // A route through moving traffic must have a clear static lane. Moving obstacles are tested separately.
      const blocked = [];
      for (let x = -175; x <= 177; x += 0.35) if (carHits(x, road, Math.PI / 2)) blocked.push(x);
      for (let z = 27.8; z < 132.8; z += 0.35) if (carHits(-10.16, z, Math.PI)) blocked.push({ z });
      const solid =
        medians.every(([a, b]) => carHits((a + b) / 2, 17, Math.PI / 2)) &&
        carHits(53.37, 26.095, Math.PI / 2) &&
        carHits(6, 35, 0);
      reset();
      const gate = { x: 0, z: -7 },
        market = { x: -10.16, z: 129.7 };
      const guides = [nav.path(gate, market), nav.path(market, gate)];
      const driven = [];
      for (const outward of [true, false]) {
        reset();
        Object.assign(car, { x: -10.16, z: outward ? 27.8 : 131, yaw: outward ? Math.PI : 0, v: 0 });
        Object.assign(state, { driving: true, view: 0, goal: null });
        keys.add('KeyW');
        let ticks = 0;
        while ((outward ? car.z < 130 : car.z > 28.5) && ticks++ < 1800) simulate(1 / 90);
        keys.clear();
        driven.push({ ticks, end: car.z });
      }
      return { walked, blocked, solid, guides, driven };
    },
    { crossings, medians, road: roads.raceFront, arcades }
  );
  assert.ok(
    result.walked.every((q) => q.pass),
    JSON.stringify(result.walked.filter((q) => !q.pass))
  );
  assert.deepEqual(result.blocked, []);
  assert.ok(result.solid);
  for (const [i, path] of result.guides.entries()) {
    const z = i === 0 ? 129.7 : -7;
    assert.ok(path.length >= 2 && Math.abs(path.at(-1).z - z) < 2, JSON.stringify(path));
  }
  assert.ok(
    result.driven.every((d) => d.ticks < 1800),
    JSON.stringify(result.driven)
  );
  assert.deepEqual(errors, []);
  console.log(
    `Verified both gate crossings, ${arcades.length} two-way arcades, navigation, walking and driving to Yizhong and back, direct approach, full driving lane and solid obstacles.`
  );
} finally {
  await b.close();
}
