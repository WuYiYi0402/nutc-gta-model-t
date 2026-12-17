import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
const b = await browser();
try {
  const page = await b.newPage({ viewport: { width: 950, height: 611 } });
  page.on('pageerror', (e) => console.log(e));
  await page.goto(file('.preview/test.html'));
  await page.waitForFunction(() => window.inspectGame);
  const report = await page.evaluate(() => {
    const { floors, stairways, travel, keys, player, state, walls, simulate, placeAt, roomAt } = inspectGame;
    const fails = [];
    let total = 0,
      normal = 0,
      visited = 0;
    // Check that the main gate and all first floor arrivals share one connected walkable area.
    const outdoor = () => {
      const W = 1709,
        H = 1201,
        grid = new Uint8Array(W * H),
        q = new Int32Array(W * H);
      const ix = (x) => Math.round((x + 199) * 4),
        iz = (z) => Math.round((z + 270) * 4);
      for (const r of walls()) {
        const start = Math.max(0, ix(r.left - 0.405)),
          end = Math.min(W - 1, ix(r.right + 0.405));
        if (start > end) continue;
        for (let z = Math.max(0, iz(r.back - 0.405)); z <= Math.min(H - 1, iz(r.front + 0.405)); z++)
          grid.fill(1, z * W + start, z * W + end + 1);
      }
      q[0] = iz(player.z) * W + ix(player.x);
      grid[q[0]] = 2;
      let tail = 1;
      for (let j = 0; j < tail; j++) {
        const a = q[j];
        for (const k of [a + 1, a - 1, a + W, a - W]) {
          if (grid[k] !== 0 || Math.abs((k % W) - (a % W)) > 1) continue;
          grid[k] = 2;
          q[tail++] = k;
        }
      }
      return (x, z) => grid[iz(z) * W + ix(x)] === 2;
    };
    const reachable = outdoor();
    for (const f of floors) {
      travel(f);
      const { b, i } = f,
        { x: X, z: Z } = b;
      const name = b.name + i;
      if (i === 1 && !reachable(player.x, player.z)) fails.push(name + ' disconnected from gate');
      const left = X - b.w * 0.5 - 1,
        top = Z - b.d * 0.5 - 1 - (b.id === 'info' ? 21.24 : 0);
      const W = Math.ceil((b.w + 2) * 5),
        D = Math.ceil((Z + b.d * 0.5 + 1 - top) * 5),
        grid = new Uint8Array(W * D);
      for (const o of walls()) {
        const x0 = Math.max(0, Math.ceil((o.left - 0.317 - left) * 5)),
          x1 = Math.min(W - 1, Math.floor((o.right + 0.317 - left) * 5));
        const z0 = Math.max(0, Math.ceil((o.back - 0.317 - top) * 5)),
          z1 = Math.min(D - 1, Math.floor((o.front + 0.317 - top) * 5));
        if (x0 > x1 || z0 > z1) continue;
        for (let z = z0; z <= z1; z++) grid.fill(1, z * W + x0, z * W + x1 + 1);
      }
      const idx = (x, z) => Math.round((z - top) * 5) * W + Math.round((x - left) * 5);
      const spawn = idx(player.x, player.z);
      if (grid[spawn] !== 0) fails.push(name + ' spawn blocked');
      if (placeAt(player) !== b) fails.push(name + ' wrong location');
      const queue = [spawn];
      grid[spawn] = 2;
      for (let head = 0; head < queue.length; head++) {
        const c = queue[head];
        for (const off of [1, -1, W, -W]) {
          const n = c + off;
          if (grid[n] !== 0 || Math.abs((n % W) - (c % W)) > 1) continue;
          queue.push(n);
          grid[n] = 2;
        }
      }
      // Each physical flight must open onto the same corridor network as its classrooms.
      if (i === 1 || i === 2)
        for (const k of stairways.filter((k) => k.b === b)) {
          const { x, z } = k.point(((i === 1 ? -1 : 1) * k.width) / 4, -0.83);
          if (grid[idx(x, z)] !== 2) fails.push(name + ' ' + k.key + ' disconnected from corridor');
          if (i === 1 && !reachable(x, z)) fails.push(name + ' ' + k.key + ' disconnected from gate');
        }
      visited++;
      for (const r of f.rooms) {
        total++;
        if (r.type === 'class') normal++;
        for (const door of r.doors) {
          const x = X + door.x,
            z = Z + door.z;
          if (grid[idx(x, z)] !== 2) fails.push(name + ' ' + r.code + ' inaccessible ' + grid[idx(x, z)]);
          Object.assign(player, { x, z, vx: 0, vz: 0, vy: 0, y: 0, yaw: r.yaw });
          state.camYaw = r.yaw;
          keys.add('KeyW');
          for (let j = 0; j < 52; j++) simulate(1 / 90);
          keys.clear();
          if (roomAt(f, player) !== r) fails.push(name + ' ' + r.code + ' door blocked');
        }
      }
    }
    return { visited, total, normal, failed: fails.length, fails: fails.slice(0, 90) };
  });
  console.log(JSON.stringify(report));
  assert.equal(report.failed, 0);
  assert.equal(report.normal, 133);
} finally {
  await b.close();
}
