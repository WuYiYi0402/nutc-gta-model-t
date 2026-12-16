import { writeFileSync } from 'node:fs';
import { floors, floorText, classrooms, namedPlaces } from '../src/plans.js';
import assert from 'node:assert/strict';
const totals = {};
const all = floors.flatMap((f) =>
  f.rooms
    .filter((r) => r.type === 'class')
    .map((r) => {
      totals[f.b.name] = (totals[f.b.name] || 0) + 1;
      return [
        f.b.name,
        floorText(f.i),
        r.code,
        r.label,
        r.code.startsWith('H')
          ? '中技大樓上課教室平面圖 109年9月2日'
          : r.code.startsWith('7')
            ? '中商大樓上課教室平面圖 114年3月25日'
            : '上課教室平面圖 114年3月25日',
        r.layout.seats,
        r.layout.rows,
        r.layout.note,
        '位置與間距推估',
        'index.html#room-' + r.code,
      ];
    })
);
assert.deepEqual(totals, { 中科大樓: 38, 昌明樓: 5, 翰英樓: 36, 弘業樓: 16, 中商大樓: 25, 中技大樓: 13 });
assert.equal(all.length, classrooms.length);
all.sort((a, b) => a[2].localeCompare(b[2]));
writeFileSync(
  'NUTC-Classrooms.csv',
  '\uFEFF' +
    [
      [
        '校舍',
        '樓層',
        '教室門牌',
        '類型',
        '門牌參照',
        '模型席次',
        '模型排數',
        '配置依據',
        '限制',
        '開啟方式',
      ],
      ...all,
    ]
      .map((a) => a.join(','))
      .join('\r\n') +
    '\r\n'
);
console.log('Checked', all.length, 'classrooms', totals);

// Keep the full game inventory separate from the 133 ordinary classrooms.
const details = new Map([
  ...['4110', '4111'].map((k) => [k, '依學務處健康中心照片配置，分區示意']),
  ...['2101', '2102', '2107', '1101', '1106', '1107'].map((k) => [
    k,
    '依校方一樓圖與照度監測紀錄標示，家具推估',
  ]),
  ['1108', '總務處網站列營繕組，平面位置推估'],
  ['5103', '合作社門口依校方照片，門向與擺設推估'],
  ['3612', '依應日系借用要點分和室、會議桌區'],
  ...['H401', 'H402', 'H417', 'H501', 'H502', 'H503'].map((k) => [k, '依休閒系設備或照片建模']),
  ...['3902', '3903', '3904', '3905', '3906', '3907', '3908', '3911', '3917'].map((k) => [
    k,
    '參考應中系教學品保資料',
  ]),
  ...['3501', '3502', '3512', '3514'].map((k) => [k, '依應英系空間用途配置']),
  ...['3305', '4510', '4508', '8303'].map((k) => [k, '依教室用途設計設備，尚無完整實測資料']),
]);
const aliases = new Map(namedPlaces.filter((x) => x.r).map((x) => [x.r, x.id]));
const inventory = floors.flatMap((f) =>
  f.rooms.map((r) => [
    f.b.name,
    floorText(f.i),
    r.code,
    r.label,
    r.type === 'class' ? '普通教室' : /^(床位|示意|房型)/.test(r.code) ? '示意房型' : '其他空間',
    r.layout?.note || details.get(r.code) || '遊戲示意配置',
    (r.layout?.seats ? '模型 ' + r.layout.seats + ' 席，' : '') + '位置與尺寸為估算',
    String(r.doors.length),
    aliases.has(r)
      ? 'index.html#room-' + aliases.get(r)
      : /^[0-9H][0-9A-Z-]+$/.test(r.code)
        ? 'index.html#room-' + r.code
        : '使用 G 選擇樓層或搜尋名稱',
  ])
);
inventory.sort(
  (a, b) =>
    a[0].localeCompare(b[0], 'zh-Hant') ||
    a[1].localeCompare(b[1], 'en', { numeric: true }) ||
    a[2].localeCompare(b[2], 'en', { numeric: true })
);
assert.equal(inventory.length, new Set(inventory.map((v) => v.slice(0, 3).join('/'))).size);
const quote = (s) => '"' + s.replaceAll('"', '""') + '"';
writeFileSync(
  'NUTC-Rooms.csv',
  '\uFEFF' +
    [
      ['校舍', '樓層', '遊戲門牌或區域', '遊戲名稱', '分類', '建模方式', '限制', '模型門數', '開啟方式'],
      ...inventory,
    ]
      .map((a) => a.map(quote).join(','))
      .join('\r\n') +
    '\r\n'
);
console.log(inventory.length, 'rooms including model dorm rooms and activity spaces');
