import { browser, file } from './browser.mjs';
import { lanes, stopsOnFoot } from '../src/lanes.js';
function hit(walls, x, z, r) {
  return walls.some(
    (o) =>
      x >= o.left - r &&
      x <= o.right + r &&
      z >= o.back - r &&
      z <= o.front + r &&
      Math.hypot(Math.max(o.left - x, 0, x - o.right), Math.max(o.back - z, 0, z - o.front)) <= r
  );
}
import assert from 'node:assert/strict';
const b = await browser();
try {
  const p = await b.newPage({ viewport: { width: 980, height: 640 }, offline: true });
  await p.goto(file('.preview/test.html'), { timeout: 90000, waitUntil: 'commit' });
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
  const walls = await p.evaluate(() => inspectGame.walls());
  const errors = [];
  let samples = 0;
  for (const lane of lanes) {
    const { pts, name } = lane;
    for (let i = 1; i < pts.length; i++) {
      const [a, c] = pts[i - 1],
        dx = pts[i][0] - a,
        dz = pts[i][1] - c,
        n = Math.ceil(Math.hypot(dx, dz) * 4);
      for (let j = 0; j <= n; j++) {
        const x = a + (dx * j) / n,
          z = c + (dz * j) / n;
        samples++;
        if (!hit(walls, x, z, 0.405)) continue;
        const wall = walls.find((o) => hit([o], x, z, 0.405));
        if (!errors.some((e) => e.name === name && e.wall === wall)) errors.push({ name, x, z, wall });
      }
    }
  }
  console.log(lanes.length, 'paths,', samples, 'samples,', errors.length, 'obstructions');
  if (errors.length) console.error(JSON.stringify(errors.slice(0, 20)));
  assert.equal(errors.length, 0);
  // This sidewalk runs parallel to the road. Sampling only the lane centre
  // misses protruding seat walls and tree trunks on the garden side.
  for (const x of [23.24, 23.74, 24.24]) {
    for (let step = 0; step <= 440; step++) {
      const z = -15 - step / 10;
      assert(!hit(walls, x, z, 0.405), 'Hongye mosaic path obstructed at ' + x + ', ' + z);
    }
  }
  console.log('Hongye sidewalk clear along three lines from the entrance to the second crossing.');
  for (const [name, x, z] of stopsOnFoot) assert(!hit(walls, x, z, 0.405), name);
  // Exercise the turns continuously. A direct room link alone would miss a
  // sealed corner or a blocked connection between the two buildings.
  const link = await p.evaluate(() => {
    const { floors, travel, keys, state, player, simulate, placeAt } = inspectGame;
    const f = floors.find((v) => v.b.id === 'info' && v.i === 1);
    travel(f);
    const path = [
      [26.8, -2.02],
      [-19.93, -2.04],
      [-19.93, -13.1],
      [-6.85, -13.1],
      [-3.38, -11.72],
      [0.17, -11.72],
      [0.17, -17.84],
      [6.25, -17.84],
      [17.17, -17.84],
    ];
    const arrivals = [];
    for (const leg of [path, [...path].reverse()]) {
      for (const [x, z] of leg.slice(1)) {
        const dx = () => player.x - f.b.x - x,
          dz = () => player.z - f.b.z - z;
        keys.add('KeyW');
        for (let n = 0; n < 2300 && Math.hypot(dx(), dz()) > 0.12; n++) {
          state.camYaw = Math.atan2(dx(), dz());
          simulate(1 / 90);
        }
        keys.clear();
        if (Math.hypot(dx(), dz()) > 0.15)
          return { target: [x, z], stopped: [player.x - f.b.x, player.z - f.b.z] };
      }
      arrivals.push(placeAt(player)?.id);
    }
    return arrivals;
  });
  assert.deepEqual(link, ['admin', 'info']);
  console.log('Walked from Information through the west lobby into Administration and back.');
  // Decorative meshes have no collision boxes. Check that the passage is visually open too.
  const crossings = await p.evaluate(() => {
    const { Raycaster, campus, floors } = inspectGame;
    const floor = floors.find((f) => f.b.id === 'zk' && f.i === 1);
    const hall = campus.storeys.get(floor).g;
    hall.updateWorldMatrix(true, true);
    const blocked = [];
    for (const direction of [-1, 1]) {
      for (const height of [0.4, 1.05, 1.67]) {
        for (const offset of [-1.8, 0, 1.8]) {
          const ray = new Raycaster();
          ray.ray.origin.set(floor.b.x - 28.5 * direction, height, floor.b.z + offset);
          ray.ray.direction.set(direction, 0, 0);
          ray.far = 57;
          const hit = ray.intersectObject(hall, true)[0];
          if (hit) blocked.push([direction, height, offset, hit.point.x]);
        }
      }
    }
    return blocked;
  });
  assert.deepEqual(crossings, [], '中科大樓東西穿堂有模型遮擋通道');
  console.log('Both directions of the Zhongke passage visually clear at three heights and three offsets.');
  const visits = {
    '２３０１': '2301',
    2306: '2306',
    2401: '2401',
    2407: '2407',
    2507: '2507',
    2801: '2801',
    '1403C': '1403C',
    '6903A': '6903A',
    2605: '2605',
    2401: '2401',
    2407: '2407',
    2507: '2507',
    2801: '2801',
    '1403C': '1403C',
    '6903A': '6903A',
    2605: '2605',
    '4418Ａ': '4418A',
    '4418B': '4418B',
    '7302-4': '7302-4',
    7208: '7208',
    7603: '7603',
    7708: '7708',
    5306: '5306',
    7807: '7807',
    7805: '7805',
    清心亭: '3612',
    H501: 'H501',
    餐飲服務: 'H502',
    烹調實務: 'H503',
    3712: '3712',
    '4411B': '4411B',
    數位攝影棚: '4510',
    8303: '8303',
    '3104B': '3104B',
    H402: 'H402',
    3512: '3512',
    3917: '3917',
    白板: '3903',
  };
  for (const [search, code] of Object.entries(visits)) {
    await p.keyboard.press('g');
    assert.equal(await p.locator('#find').inputValue(), '');
    assert.equal(await p.locator('.featuredRooms button:visible').count(), 10);
    await p.locator('#find').fill(search);
    const choices = p.locator('#places button').filter({ hasText: code });
    if (['2301', '2306', '7208', '2401', '2407', '2507', '2801'].includes(code)) {
      assert.equal(await choices.count(), 2);
      assert.equal(await choices.filter({ hasText: '左門' }).count(), 1);
      assert.equal(await choices.filter({ hasText: '右門' }).count(), 1);
      await choices.nth(1).click({ timeout: 6000 });
    } else await choices.first().click({ timeout: 6000 });
    const inside = await p.evaluate(() => {
      const { keys, player, simulate, state, floors, roomAt, placeAt } = inspectGame;
      keys.add('KeyW');
      for (let j = 0; j < 130 && !roomAt(placeAt(player)?.levels[state.level], player); j++) simulate(1 / 90);
      keys.clear();
      return roomAt(placeAt(player)?.levels[state.level], player)?.code;
    });
    assert.equal(inside, code);
    if (code === '3903') {
      await p.waitForTimeout(350);
      await p.keyboard.press('q');
      await p.waitForSelector('#drawing', { state: 'visible', timeout: 8500 });
      assert.equal(await p.locator('#keepBoard').textContent(), '寫到白板上');
      const box = await p.locator('#drawing').boundingBox();
      await p.mouse.move(box.x + 46, box.y + 19);
      await p.mouse.down();
      await p.mouse.move(box.x + 96, box.y + 63, { steps: 6 });
      await p.mouse.up();
      await p.locator('#keepBoard').click();
      assert(await p.evaluate(() => localStorage.getItem('nutc-v2-board-zk-9-3903')?.length > 4));
    }
  }
  console.log('All', Object.keys(visits).length, 'directory searches and entries passed.');
} finally {
  await b.close();
}
