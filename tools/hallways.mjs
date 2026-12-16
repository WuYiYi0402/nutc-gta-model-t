import { browser, file } from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b = await browser(),
  dest = 'NUTC-Hallways',
  testsOnly = process.argv.includes('--test');
const guide = fs.readFileSync('NUTC-Guide.html', 'utf8');
const selected = JSON.parse(guide.split('/*ROOM_INDEX*/')[1].split('/*END_INDEX*/')[0]).map((r) => r.code);
const errors = [];
try {
  const page = await b.newPage({ viewport: { width: 864, height: 540 }, offline: true });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('crash', () => errors.push('crash'));
  await page.goto(file('.preview/test.html'), { waitUntil: 'commit' });
  await page.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
  const results = await page.evaluate(() => {
    const { floors, travel, player, state, roomAt, simulate, keys } = inspectGame;
    const failed = [];
    let total = 0,
      angled = 0;
    for (const f of floors) {
      for (const r of f.rooms)
        for (let entry = 0; entry < r.doors.length; entry++) {
          travel(f, r, true, entry);
          total++;
          if (Math.abs(state.camYaw - r.yaw) > 0.1) angled++;
          if (roomAt(f, player)) failed.push([f.b.name, f.i, r.code, entry, 'start inside']);
          keys.add('KeyW');
          for (let j = 0; j < 130 && !roomAt(f, player); j++) simulate(1 / 90);
          keys.clear();
          if (roomAt(f, player) !== r)
            failed.push([
              f.b.name,
              f.i,
              r.code,
              entry,
              'missed',
              Math.round((state.camYaw - r.yaw) * 100),
              player.x - f.b.x,
              player.z - f.b.z,
            ]);
        }
    }
    return { failed, total, angled };
  });
  console.log(JSON.stringify(results));
  assert.deepEqual(results.failed, []);
  if (!testsOnly) {
    fs.mkdirSync(dest, { recursive: true });
    for (const [i, code] of selected.entries()) {
      const data = await page.evaluate(async (code) => {
        const { floors, travel, view, player } = inspectGame;
        const { f, r } = inspectGame.destinationFor(code);
        travel(f, r, true);
        await new Promise(requestAnimationFrame);
        view.draw(0, player.x, player.z);
        return view.renderer.domElement.toDataURL('image/jpeg', 0.868).split(',')[1];
      }, code);
      assert(data.length > 5000, 'missing view ' + code);
      fs.writeFileSync(dest + '/' + code + '.jpg', Buffer.from(data, 'base64'));
      if (i % 60 === 0) console.log(i, code);
    }
    console.log(selected.length, 'entrance images');
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
