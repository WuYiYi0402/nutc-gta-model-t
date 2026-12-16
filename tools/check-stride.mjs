import { browser, file } from './browser.mjs';
import assert from 'node:assert/strict';
const b = await browser();
try {
  const p = await b.newPage({ offline: true, viewport: { width: 900, height: 560 } });
  p.on('pageerror', (e) => console.log(String(e)));
  await p.goto(file('.preview/test.html'));
  await p.waitForFunction(() => window.inspectGame);
  const data = await p.evaluate(() => {
    const { state, player, hero, reset, simulate, keys, carHits } = inspectGame;
    state.paused = true;
    const feet = ['ankleL', 'ankleR'].map((n) => hero.root.getObjectByName(n).children[0]);
    const v = hero.root.position.clone();
    // Use the actual vertices of the sole, including the small outward angle of each shoe.
    const samples = feet.map((foot) => {
      const points = foot.children[0].geometry.attributes.position;
      const sole = [];
      for (let i = 0; i < points.count; i++)
        if (points.getY(i) < -0.11) sole.push(v.clone().fromBufferAttribute(points, i));
      return sole;
    });
    function check(v, hz) {
      let last = [null, null],
        steps = 0,
        contact = 0,
        both = 0,
        error = 0,
        low = 1,
        high = 0,
        verticalSpeed = 0;
      const dt = 1 / hz;
      hero.root.rotation.y = 0;
      for (let n = -hz; n < 3 * hz; n++) {
        const prev = hero.rig.position.y;
        hero.root.position.set(0, 0, -v * n * dt);
        const hit = hero.pose(dt, v, 0, n * dt);
        if (n < 0) continue;
        if (hit) steps++;
        verticalSpeed = Math.max(verticalSpeed, Math.abs(hero.rig.position.y - prev) / dt);
        hero.root.updateMatrixWorld(true);
        const down = feet.map((foot, k) => {
          const pts = samples[k].map((q) => q.clone().applyMatrix4(foot.matrixWorld));
          const fixed = pts[0];
          pts.sort((a, b) => a.y - b.y);
          const sole = pts[0];
          low = Math.min(low, sole.y);
          high = Math.max(high, sole.y);
          // Only compare a fixed flat contact point between frames.
          if (pts[pts.length - 1].y < 0.001) {
            if (last[k]) error = Math.max(error, fixed.distanceTo(last[k]));
            last[k] = fixed;
          } else last[k] = null;
          return sole.y < 0.002;
        });
        if (down.some(Boolean)) contact++;
        if (down.every(Boolean)) both++;
      }
      return { v, hz, steps, contact: contact / (3 * hz), both, error, low, high, verticalSpeed };
    }
    const stats = [];
    for (const v of [1.28, 3.8, 7.8]) for (const hz of [30, 60, 120]) stats.push(check(v, hz));
    const lanes = [];
    for (const x of [null, -2.414, 2.26]) {
      reset();
      state.paused = true;
      if (x != null) {
        player.x = x;
        player.z = 4.25;
        player.yaw = state.camYaw = 0;
      }
      const start = player.z;
      keys.add('KeyW');
      keys.add('ShiftLeft');
      let top = 0,
        maxChange = 0;
      for (let i = 0; i < 880 && player.z > -53; i++) {
        const prev = hero.root.position.y;
        simulate(1 / 90);
        if (i > 0) maxChange = Math.max(maxChange, Math.abs(hero.root.position.y - prev));
        top = Math.max(top, hero.root.position.y);
      }
      keys.clear();
      lanes.push({ x, start, end: player.z, top, maxChange });
    }
    Object.assign(player, { x: 78, z: -118.7, yaw: -Math.PI / 2, vx: 0, vz: 0 });
    state.camYaw = -Math.PI / 2;
    keys.add('KeyW');
    keys.add('ShiftLeft');
    let jump = 0;
    for (let i = 0; i < 300; i++) {
      if (i === 77) player.vy = 5.63;
      if (i === 175) state.camYaw = 0;
      if (i === 204) state.camYaw = Math.PI;
      if (i === 224) keys.clear();
      simulate(1 / 90);
      jump = Math.max(jump, player.y);
      hero.root.updateMatrixWorld(true);
      if (feet.some((o) => !o.matrixWorld.elements.every(Number.isFinite))) throw Error('Invalid pose');
    }
    return { stats, lanes, jump, settled: hero.rig.position.y, collision: carHits(0, -33.46, 0) };
  });
  console.table(data.stats);
  console.log(data.lanes, data.jump, data.settled);
  for (const row of data.stats) {
    assert.ok(row.verticalSpeed < 1.28, 'Sudden vertical movement');
    assert.ok(row.low > -0.002 && row.high > 0.04, 'Sole height');
    assert.ok(row.error < 0.003, 'Foot sliding during flat stance');
    assert.ok(row.contact > 0.28, 'Ground contact');
    if (row.v === 1.28) assert.ok(row.contact > 0.97, 'Walking support');
    else assert.ok(row.contact < 0.83 && row.both === 0, 'Flight between running steps');
  }
  for (const lane of data.lanes) {
    assert.ok(
      lane.end < -53 && lane.top > 0.5 && lane.maxChange < 0.04,
      'Path across garden ' + JSON.stringify(lane)
    );
  }
  assert.ok(data.collision && data.jump > 0.75 && Math.abs(data.settled + 0.016) < 0.002);
  console.log('Foot plant, stride, jump, stop and both garden approaches passed.');
} finally {
  await b.close();
}
