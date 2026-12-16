// Uses the test bundle, so the previews always show the same scene that players walk into.
import { browser, file } from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { floors, namedPlaces } from '../src/plans.js';
const dest = 'NUTC-Interiors';
const rows = floors.flatMap((f) =>
  f.rooms
    .filter(
      (r) =>
        /^[0-9H][0-9A-Z-]+$/.test(r.code) &&
        (f.i === 1 ||
          r.layout ||
          r.code.startsWith('7302-') ||
          /教室|專業研討|攝影|書畫|會議廳|演講廳|研修|專題製作/.test(r.label) ||
          [
            '3907',
            '3908',
            '3911',
            '3512',
            '4412',
            '4417F',
            '1106',
            '1303',
            '7421',
            '6201',
            '3206',
            '2201',
            'H604',
            'H605',
          ].includes(r.code))
    )
    .map((r) => ({
      code: r.code,
      building: f.b.name,
      floor: f.i,
      title: r.label,
      ordinary: r.type === 'class',
      seats: r.layout?.seats ?? { H401: 69, H402: 66 }[r.code],
      rows: r.layout?.rows,
      paired: r.doors.length === 2 || undefined,
      instructor: r.layout?.instructor,
      note:
        (/^411[01]$/.test(r.code)
          ? '設備外觀參考校方健康中心照片，兩間的分工、家具與設備位置為推估。'
          : null) ||
        (/^110[68]$/.test(r.code) ? '校方監測表與總務處分別列 1106、1108。兩間的分工及間距為示意。' : null) ||
        (/^(210[127]|110[17])$/.test(r.code)
          ? '參考校方 114 年照度監測紀錄與一樓圖，櫃台和隔板為推估。'
          : null) ||
        (r.code === '5103' ? '參考員生社門口照片。穿堂側的門位、店內櫃台及貨架間距為推估。' : null) ||
        r.layout?.note ||
        (/^H[45]/.test(r.code) ? '參考休閒系教室資料，細節推估' : '依圖面與用途配置，部分擺設為示意'),
    }))
);
for (const { f, r, id } of namedPlaces) {
  const dorm = ['male', 'female'].includes(f.b.id);
  rows.push({
    code: id,
    alias: true,
    levelOnly: !r,
    building: f.b.name,
    floor: f.i,
    title: r ? ((dorm && f.i === 1) || r.code === '資源教室' ? r.code : r.label) : f.desc,
    ordinary: false,
    note: dorm
      ? '依學務處房型及公共空間照片，樓層與位置為示意'
      : f.b.id === 'gym'
        ? '參考體育館場地照片，依遊戲使用方式配置'
        : '參考活動中心與輔導組資料，空間位置推估',
  });
}
assert.equal(new Set(rows.map((r) => r.building)).size, 13);
assert.equal(rows.filter((r) => r.ordinary).length, 133);
assert.equal(new Set(rows.map((r) => r.code)).size, rows.length);
if (!process.argv.includes('--index-only')) {
  fs.mkdirSync(dest, { recursive: true });
  const b = await browser();
  const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 864, height: 540 }, offline: true });
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    for (const [i, row] of rows.entries()) {
      const result = await p.evaluate(async (code) => {
        const { view, travel, floors, campus, roomAt, player } = inspectGame;
        const { f, r } = inspectGame.destinationFor(code);
        travel(f, r);
        await new Promise(requestAnimationFrame);
        if (!r) {
          const { camera, renderer } = view;
          const gy = f.b.id === 'gym',
            level = f.i;
          camera.position.set(
            f.b.x + (gy && level === 1 ? 7.2 : 0),
            f.y + (level === 2 ? 1.78 : 2.125),
            f.b.z + (gy ? (level < 0 ? 21.98 : level === 2 ? 19.12 : 15.1) : 14)
          );
          camera.lookAt(f.b.x, level === 2 ? 2.757 : f.y + 1.567, f.b.z - 6);
          camera.fov = 69;
          camera.updateProjectionMatrix();
          view.draw(0, player.x, player.z);
          return { seats: 0, preview: renderer.domElement.toDataURL('image/jpeg', 0.882).split(',')[1] };
        }
        const data = campus.storeys.get(f);
        let seats = 0;
        const types = [
          'readingChair',
          'statsPC',
          'oakDesk',
          'campusDesk',
          'towerPC',
          'birchPC',
          'plainPC',
          'cloudPC',
          'animation',
          'designMac',
          'languagePC',
          'partitionPC',
          'theater',
          'blueSeat',
          'tealSeat',
          'skySeat',
          'blackSeat',
          'bluePad',
          'taskChair',
          'whiteChair',
          'redTask',
        ];
        for (const o of data.g.children) {
          if (!o.isInstancedMesh || !types.includes(o.name)) continue;
          for (let k = 0; k < o.count; k++) {
            const m = o.instanceMatrix.array;
            const p = { x: f.b.x + m[k * 16 + 12], z: f.b.z + m[k * 16 + 14] };
            if (roomAt(f, p) === r) seats++;
          }
        }
        const { camera, renderer } = view;
        const local = (x, y, z) => [
          f.b.x + r.x + x * r.cos + z * r.sin,
          f.y + y,
          f.b.z + r.z - x * r.sin + z * r.cos,
        ];
        const side =
          code === '7807' ||
          code.startsWith('STUDENT-') ||
          code.startsWith('DORM-') ||
          code.startsWith('4418') ||
          code.startsWith('7302-')
            ? 0.031
            : code === '3107'
              ? 0.035
              : code === '7609A'
                ? -0.32
                : code === '6902A'
                  ? 0.26
                  : code === '6702'
                    ? -0.19
                    : r.w > 13
                      ? 0.29
                      : r.w > 9
                        ? 0.265
                        : 0.238;
        camera.position.set(...local(r.w * side, 1.837, -0.344));
        camera.lookAt(...local(-0.046 * r.w, 1.031, -0.666 * r.d));
        camera.fov = code.startsWith('DORM-')
          ? 76
          : ['7303', '7807', '7804', '7805'].includes(code)
            ? 82
            : 63;
        camera.updateProjectionMatrix();
        view.draw(0, player.x, player.z);
        return { seats, preview: renderer.domElement.toDataURL('image/jpeg', 0.866).split(',')[1] };
      }, row.code);
      if (row.seats && row.code !== 'H402' && row.seats !== result.seats)
        errors.push([row.code, row.seats, result.seats]);
      if (result.preview.length < 5400) errors.push('empty image ' + row.code);
      fs.writeFileSync(dest + '/' + row.code + '.jpg', Buffer.from(result.preview, 'base64'));
      if (i % 50 === 0) console.log(i, row.code);
    }
  } finally {
    await b.close();
  }
  console.log('Seat counts and render errors', JSON.stringify(errors));
  assert.deepEqual(errors, []);
}
const guide = fs.readFileSync('NUTC-Guide.html', 'utf8');
if (guide.includes('/*ROOM_INDEX*/')) {
  const data = JSON.stringify(rows);
  fs.writeFileSync(
    'NUTC-Guide.html',
    guide.replace(
      /\/\*ROOM_INDEX\*\/[\s\S]*?\/\*END_INDEX\*\//,
      () => '/*ROOM_INDEX*/' + data + '/*END_INDEX*/'
    )
  );
}
console.log(rows.length, 'room previews,', rows.filter((r) => r.seats).length, 'with seat targets.');
