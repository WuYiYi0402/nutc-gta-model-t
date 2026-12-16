import { layoutFor, roomNames } from './classroomPlans.js';
// Room identifiers follow the teaching maps listed in SURVEY.md. Positions are estimates in metres.
const P = Math.PI,
  H = P / 2;
export const floorText = (i) => (i < 0 ? 'B' + -i : i + 'F');
const seq = (from, to, prefix = '') => Array.from({ length: to - from + 1 }, (_, k) => prefix + (from + k));
const ordinary = new Set(
  [
    3302,
    3303,
    3304,
    ...[3500, 3600].flatMap((n) => [3, 4, 5, 6, 8, 9, 10, 11].map((i) => i + n)),
    3701,
    3702,
    3703,
    3704,
    3706,
    3708,
    3709,
    3710,
    3711,
    3713,
    ...seq(3801, 3805),
    ...seq(3902, 3905),
    4202,
    4203,
    4204,
    4206,
    4307,
    ...seq(5104, 5110).filter((x) => x !== '5106'),
    ...[5200, 5300, 5400].flatMap((n) => seq(n + 1, n + 11).filter((x) => +x !== n + 6)),
    ...seq(6502, 6505),
    ...seq(6601, 6605),
    6701,
    6703,
    6704,
    ...seq(6801, 6804),
    ...seq(7304, 7308),
    7401,
    7402,
    7403,
    7416,
    7417,
    7418,
    7505,
    7506,
    7507,
    7508,
    7702,
    7703,
    7705,
    7706,
    7802,
    7803,
    7808,
    7918,
    7919,
    7920,
    'H317',
    'H415',
    'H416',
    ...seq(514, 517, 'H'),
    'H614',
    'H615',
    ...seq(714, 717, 'H'),
  ].map(String)
);
const kinds = {
  class: '普通教室',
  pc: '電腦教室',
  art: '設計教室',
  lang: '語言教室',
  talk: '會議室',
  studio: '攝影棚',
  read: '閱覽室',
  lab: '專業教室',
  office: '辦公室',
  study: '研究室',
  bed: '六人房示意',
  four: '四人房示意',
  fitness: '健身運動教室',
  club: '社團活動室',
  lecture: '階梯教室',
  gear: '器材室',
  sport: '體育室',
};
export const schools = {},
  floors = [];
function school(id, name, x, z, w, d, step, entrance, labels) {
  const b = { id, name, x, z, w, d, step, entrance, levels: {} };
  schools[id] = b;
  for (const [str, desc] of Object.entries(labels)) {
    const i = +str;
    const f = {
      b,
      i,
      desc,
      rooms: [],
      shape: 'rect',
      point: i === 1 ? entrance : [0, 0, 0],
      y: (i < 0 ? i : i - 1) * step,
    };
    b.levels[i] = f;
    floors.push(f);
  }
  return b.levels;
}
function room(f, str, x, z, w, d, yaw) {
  let [code, type, title] = String(str).split(':');
  if (code === '-') return;
  if (ordinary.has(code)) type = 'class';
  type = type || 'study';
  const label = title || kinds[type];
  const cos = Math.round(Math.cos(yaw)),
    sin = Math.round(Math.sin(yaw));
  // Preserve the two entrances flanking the atrium planter when merging the reading areas.
  // Leave enough space to read the sign and frame on arrival, even in the short west passage.
  const entry =
    f.i <= 1 || ['female', 'male'].includes(f.b.id)
      ? 0.95
      : ['3202', '3215'].includes(code)
        ? 1.14
        : f.b.id === 'zk' && f.i >= 5 && f.i <= 7 && x < -12 && sin !== 0
          ? 1.17
          : 1.828;
  const paired = /^(230[1-467]|240[1-467]|250[1-467]|280[1-3]|720[3489]|7212)$/.test(code);
  const split = paired ? w * 0.5 - (code === '7212' ? 2.185 : 1.118) : code === '3107' ? w * 0.25 : 0;
  const doors = (split ? [split, -split] : [code === '5103' ? 1.93 : 0]).map((offset) => ({
    offset,
    x: x + sin * entry + cos * offset,
    z: z + cos * entry - sin * offset,
  }));
  f.rooms.push({
    code,
    type,
    label,
    x,
    z,
    w,
    d,
    yaw,
    cos,
    sin,
    doors,
    doorX: doors[0].x,
    doorZ: doors[0].z,
    centerX: x - sin * d * 0.5,
    centerZ: z - cos * d * 0.5,
  });
}
// Pair of wall-aligned rows. Each room opens onto its nearest corridor.
function row(f, ids, lo, hi, edge, depth, yaw = 0) {
  const span = (hi - lo) / ids.length;
  ids.forEach((id, k) => {
    const v = lo + span * (k + 0.5);
    room(f, id, Math.abs(yaw) === H ? edge : v, Math.abs(yaw) === H ? v : edge, span - 0.05, depth, yaw);
  });
}
function pair(f, top, bot, lo, hi, gap, depth) {
  row(f, top, lo, hi, -gap, depth);
  row(f, bot, lo, hi, gap, depth, P);
}
function sides(f, west, east, lo, hi, gap, depth) {
  row(f, west, lo, hi, -gap, depth, H);
  row(f, east, lo, hi, gap, depth, -H);
}
const a = school('admin', '行政大樓', -56.575, -23.7, 30.15, 19.05, 3.88, [11.75, 0, H], {
  1: '文書組、出納組、總務處',
  2: '人事室、秘書室',
  3: '主計室、第一會議室',
  4: '企業電子化中心、研討室',
});
a[1].shape = 'original';
// The clerical office opens into the wider east vestibule. Unit names
// follow the published directory where it differs from the floor plan.
room(a[1], '1106:office:營繕組', -5.87, -1.34, 7.91, 6.75, 0);
room(a[1], '1108:office:營繕組', 0.54, -1.34, 4.81, 6.75, 0);
room(a[1], '1104:office:資產經營管理組', 6.43, -1.34, 6.86, 6.75, 0);
room(a[1], '1107:office:總務處', -5.87, 1.34, 7.91, 6.75, P);
room(a[1], '1105:office:出納組', 1.38, 1.34, 6.5, 6.75, P);
room(a[1], '文書組檔案間:office:文書組檔案間', 7.29, 1.34, 5.17, 6.75, P);
room(a[1], '1101:office:文書組', 12.49, 3.375, 5.07, 6.0, P);
pair(
  a[2],
  ['1208:office:人事室', '1206:office', '1204:office:秘書室', '1202:office'],
  ['1207:office:人事室', '1205:office', '1203:office', '1201:office'],
  -10.06,
  10.06,
  1.48,
  7.64
);
pair(
  a[3],
  ['1306:office:主計室', '1304:office:主計室', '1302:office'],
  ['1305:office', '1303:talk:第一會議室', '1301:office'],
  -13.6,
  13.6,
  1.48,
  7.64
);
// The department shows three different interiors in 1403. Their relative order is estimated.
room(a[4], '1403:lecture', -7, -1.6, 12.85, 7.6, 0);
room(a[4], '1403B:talk:企業電子化中心研討室', 2.63, -1.6, 6.31, 7.6, 0);
room(a[4], '1403C:talk:企業電子化中心研討室', 9.67, -1.6, 7.66, 7.6, 0);
row(a[4], ['1401:office', '1402:office'], -13.5, 13.5, 1.6, 7.6, P);
const inf = school('info', '資訊館', -73.75, -5.86, 63.5, 15.12, 3.73, [26.8, -2.02, H], {
  1: '事務組、走廊',
  2: '會議室、電算中心',
  3: '電腦教室、自由上機',
  4: '資管系、電腦教室',
  5: '實驗室、專業教室',
  6: '研究室、教學空間',
  7: '多媒體、習作教室',
  8: '資訊與流通學院',
  9: '韻律教室、人工智慧特色教室',
});
inf[1].shape = 'original';
// Leave the transverse lobby between the two teaching spaces and the
// western turn clear. The two branches share a continuous walkable floor.
room(inf[1], '2108:lab:專業教室', -15.16, -1.05, 12.58, 8.45, P);
room(inf[1], '2107:office:智慧工程系辦公室', -5.66, -1.05, 6.32, 8.45, P);
room(inf[1], '2106:lab:專業教室', 10.18, -1.05, 12.58, 8.45, P);
room(inf[1], '2104:office:辦公室', 20.21, 1.96, 7.34, 5.44, P);
row(inf[1], ['2111:office:研究中心', '2110:study:研究室', '2109:study:研究室'], -2.455, 16.5, -3.076, 4.402);
room(inf[1], '2117:office:辦公室', -21.55, -5.313, 4.35, 2.38, H);
row(inf[1], ['2102:office:文書組檔案室', '2101:office:事務組'], -21.49, -1.971, -16.31, 12.255);
for (const i of [2, 3, 4, 5, 6, 7, 8, 9]) {
  const f = inf[i],
    n = i * 100 + 2000;
  f.shape = 'L';
  f.point = [26, i === 2 ? -1.25 : -2, H];
  const ids = {
    2: ['2203:office', '2202:office', '2201:talk:會議室'],
    3: ['2305:office', '2304:pc', '2303:pc', '2302:pc', '2301:pc'],
    4: ['2405:pc', '2404:lab', '2403:pc', '2402:lab', '2401:pc'],
    5: ['2505:office', '2504:lab', '2503:lab', '2502:lab', '2501:lab'],
    6: ['2605:office', '2604:study', '2603:study', '2602:study', '2601:study'],
    7: ['2704:lab', '2703:pc', '2702:pc', '2701:pc'],
    8: ['2804:lab', '2803:lecture', '2802:lecture', '2801:lab'],
    9: ['2901:lecture', '2904:lecture'],
  }[i];
  const drawn = [3, 4, 5, 8].includes(i);
  if (drawn) {
    // Floor plans pp.17–20. The return wing opens beyond the bank of lifts.

    f.point = [25, -5.34, H];
    room(f, ids[0], -24.35, -3.86, 5.39, 10.94, P);
    row(f, ids.slice(1), -21.58, 14.6, -3.86, 10.94, P);
  } else row(f, ids, -30.9, 26.9, -0.35, 7.58, P);
  const rear = {
    2: ['2204:office', '2205:talk:第一會議室'],
    3: ['2306:pc:自由上機教室', '2307:pc:自由上機教室'],
    4: ['2406:office', '2407:office'],
    5: ['2506:lab', '2507:study'],
    6: ['2606:study', '2607:lab'],
    7: ['2705:lab', '2706:pc:多媒體教室'],
    8: ['2805:office:資訊與流通學院'],
    9: ['2902:study', '2903:study'],
  }[i];
  row(f, rear, drawn ? -22.43 : -31.3, -2.32, -15.8, 12.54);
}
const zk = school('zk', '中科大樓', -71.5, -72, 57, 54, 3.73, [20, 0, H], {
  1: '中庭、閱覽室',
  2: '教務處、會議室',
  3: '通識中心、普通教室',
  4: '語言中心、語言教室',
  5: '應用英語系、普通教室',
  6: '應用日語系、普通教室',
  7: '國際貿易、普通教室',
  8: '國際會議廳、普通教室',
  9: '應用中文系、普通教室',
});
row(
  zk[1],
  [
    '3102:office:環安中心',
    '3103:office:校務研究中心',
    '3104B:office:商業經營系辦公室',
    '3106:office:高教深耕計畫辦公室',
    '3104A:office:智慧產業學院辦公室',
    '3101:read:資源教室',
    '3105:office:國際事務處',
  ],
  -27.6,
  27.6,
  -16,
  10.59
);
row(zk[1], ['3107:read:中科大樓閱覽室'], -20, 20, 12.53, 14.1, P);
for (let i = 2; i <= 9; i++) {
  const f = zk[i],
    n = 3000 + i * 100;
  f.shape = i >= 5 ? 'ring' : 'rect';
  f.point = [14.26, 12.7, 0];
  const north = {
    2: ['3208:talk', '3206:office'],
    3: ['3307:office', '3306:pc'],
    4: ['3407:study', '3406:pc'],
    5: [3508, 3507, '3506:lab'],
    6: [3608, 3607, 3606],
    7: [3708, 3707, 3706],
    8: ['3808:talk', 3807, '3806:pc'],
    9: ['3910:office', 3909, '3908:office', '3907:read', 3906],
  }[i];
  const south = {
    2: ['3213:office', '3207:office'],
    3: [3308, '3314:office'],
    4: [3408, '3409:lang:語文學院專業教室'],
    5: [3513, 3514, '3515:office'],
    6: ['3613:lab', 3614, '3615:office'],
    7: [3713, 3714, '3715:talk'],
    8: ['3809:office', 3810, '3811:pc'],
    9: ['3911:read', 3912, '3913:lang', '3914:art', 3915],
  }[i];
  row(f, north, -16.7, 16.7, -17.55, 9.08);
  row(f, south, -16.7, 16.7, 17.55, 9.08, P);
  const west = {
    2: ['3214:office:課務組', '3215:office:註冊組'],
    3: ['3312:office', '3313:office'],
    4: ['3416:read:自學室', '3410:office:語言中心', '3411:lang'],
    5: [3509, 3510, 3511],
    6: [3609, 3610, 3611],
    7: [3709, 3710, 3711],
    8: ['3812:lecture:國際會議廳'],
    9: seq(3916, 3931),
  }[i];
  const east =
    i === 2
      ? [3205, 3204, 3203, '3202:lang', '3201:lang']
      : i === 3
        ? ['3305:music:通識中心音樂專業教室', 3304, 3303, 3302, '3301:office']
        : i === 4
          ? ['3405:lang', '3404:lang', '3403:lang', '3402:lang', '3401:lang']
          : seq(n + 1, n + 5).reverse();
  // The x12 room sits behind the three west-side classrooms. Leave both ends of the aisle open.
  if (i >= 5 && i <= 7) {
    row(f, west, -13.6, 13.6, -14.05, 6.18, H);
    room(
      f,
      {
        5: '3512:talk:教授休息室・系學會討論',
        6: '3612:tea:日本文化教室・清心亭',
        7: '3712:lab:國貿系專業教室',
      }[i],
      -21.86,
      0,
      11.8,
      6.24,
      H
    );
    row(f, east, -17.35, 17.35, 17.1, 11.03, -H);
  } else if (i === 9) {
    // Two banks of faculty offices, even and odd numbers on opposite sides.
    row(
      f,
      west.filter((n) => n % 2 === 0),
      -13.9,
      13.9,
      -19.45,
      5.03,
      -H
    );
    row(
      f,
      west.filter((n) => n % 2 === 1),
      -13.9,
      13.9,
      -21.86,
      6.24,
      H
    );
    row(f, east, -17.35, 17.35, 17.1, 11.03, -H);
  } else sides(f, west, east, -17.35, 17.35, 17.1, 11.03);
  if (i === 4) pair(f, ['3415:lang', '3414:lang'], ['3413:lang', '3412:lang'], -11.3, 11.3, 1.63, 10.7);
  if (i === 2)
    row(
      f,
      [
        '3209:office:儲藏室',
        '3210:office:共同印刷室',
        '3211:office:教學與學習資源中心',
        '3212:office:教學與學習資源中心',
      ],
      -13,
      13,
      -0.2,
      10.7
    );
  if (i === 3) row(f, ['3310:office', '3311:office'], -10, 10, -0.2, 10.7);
}
const ch = school('chang', '昌明樓', -1, -112, 74, 48, 3.73, [0, 6.4, 0], {
  1: '穿堂、學務空間',
  2: '普通教室、演講廳',
  3: '室內設計、分組教室',
  4: '多媒體設計、電腦教室',
  5: '商業設計、攝影棚',
});
ch[1].shape = 'U';
sides(
  ch[1],
  [
    '4104:pc:多媒系電腦教室',
    '4105:office',
    '4106:office:研發處',
    '4103:office:進修學院註冊組',
    '4102:office',
    '4101:office:進修學院綜合業務組與課務組',
  ],
  [
    '4110:office',
    '4111:office',
    '4112:office',
    '4113A:talk',
    '4113B:office',
    '4114:office:軍訓教官室',
    '4115:office',
    '4116:office:生活輔導組',
    '4117:office:生活輔導組',
  ],
  -23.42,
  23.42,
  23.23,
  13.36
);
for (const a of [-1, 1]) {
  const x = a * 11.21;
  row(ch[1], a < 0 ? ['4107:office'] : ['4108:office', '4109:office'], x - 6.09, x + 6.09, 0.33, 5.52);
  row(ch[1], a < 0 ? ['4119:office'] : ['4118:talk'], x - 6.09, x + 6.09, 3.63, 7.34, P);
}
for (let i = 2; i <= 5; i++) {
  const f = ch[i];
  f.shape = 'U';
  f.point = [0, 2, -H];
  const west = {
    2: [4204, '4205:art:品設系漆藝教室', 4203, 4202, 4206, '4201:lecture:演講廳'],
    3: ['4306:art', '4305:art', 4307, '4304:art', '4303:art', '4301:art', '4302:art'],
    4: [4407, 4408, 4409, 4406, 4405, '4404:art', '4403:pc', '4402:art', '4401:art'],
    5: ['4504:pc:MAC 電腦教室', '4503:pc:PC 電腦教室', '4505:art:包裝設計產學研究室', 4501, 4502],
  }[i];
  const east = {
    2: [
      4211,
      4210,
      '4212:art:多媒系專業教室',
      '4213:office:設計學院辦公室',
      '4214:talk:設計學院會議室',
      '4215:art',
      '4216:art',
      '4217:art',
    ],
    3: [4312, 4311, '4314:art', '4315:art', '4316:art', '4317:art', '4318:art:室內設計系碩士班'],
    4: [
      4413,
      4414,
      4412,
      '4415A:pc:數位動畫與遊戲創作研究室',
      '4415B:pc:影像技術與網路研究室',
      '4416A:pc:互動行動裝置與無線網路研究室',
      '4416B:pc:資訊設計研究室',
    ],
    5: ['攝影棚:studio', '4508:studio', '4509:pc', '4510:photo:多媒體設計系數位攝影棚與錄音室'],
  }[i];
  sides(f, west, east, -23.31, 23.31, 23.23, 13.36);
  const bridge = {
    2: [
      ['4207:art', '4208:art', '4209:art'],
      ['4221:talk:綜合教室', '4220:office:創意商品設計系辦公室', '4219:art', '4218:art:設計學院專業教室'],
    ],
    3: [
      ['4308:pc:多媒系專業教室', '4309:art:室設系專業教室', '4310:office:室內設計系辦公室'],
      [4321, 4320, 4319],
    ],
    4: [
      [
        '4410:office:多媒體設計系辦公室',
        '4411C:office:系學會辦公室',
        '4411A:gear:專業設備管理室',
        '4411B:pc:專題製作電腦教室',
      ],
      [
        '4419:pc:多媒體設計系電腦教室',
        '4418A:studio:互動媒體展示室',
        '4418B:studio:數位作品展示室',
        ...Array.from('ABCDE', (letter) => '4417' + letter),
        '4417F:talk:討論室',
      ],
    ],
    5: [
      [4506, 4507],
      ['4512:office', '4513:office', '4511:art'],
    ],
  }[i];
  row(f, bridge[0], -17.64, 17.64, 0.33, 5.52);
  if (i === 4) {
    // The department distinguishes two installations in the area marked 4418 on the campus map.
    row(f, bridge[1].slice(0, 1), -17.64, -7.6, 3.63, 7.34, P);
    row(f, bridge[1].slice(1, 3), -7.6, 3.9, 3.63, 7.34, P);
    row(f, bridge[1].slice(3), 3.9, 17.64, 3.63, 7.34, P);
  } else row(f, bridge[1], -17.64, 17.64, 3.63, 7.34, P);
}
const han = school('han', '翰英樓', 84, -153, 138, 11.5, 3.73, [-41.5, 3.7, -H], {
  1: '穿堂、普通教室',
  2: '普通教室、休息室',
  3: '普通教室、休息室',
  4: '普通教室、專業教室',
});
for (let i = 1; i <= 4; i++) {
  const f = han[i];
  f.point = [-41.5, 3.92, -H];
  const ids = seq(5001 + i * 100, 5011 + i * 100);
  ids[5] += i === 4 ? ':talk:專業教室' : ':club:教師休息室';
  if (i === 1) {
    ids[0] += ':office';
    ids[1] += ':office';
    ids[2] += ':office';
    ids[10] += ':gear';
    row(f, ids.slice(0, 2), -68.59, -46.45, 2.6, 7.97);
    // The co-op counter faces the through passage. Preserve its old footprint.
    const end = -36.55 + (68.59 + 36.55) / 9;
    room(f, '5103:office:員生消費合作社服務站', -36.525, -1.385, 7.97, end + 36.5, -H);
    row(f, ids.slice(3), end, 68.59, 2.6, 7.97);
  } else if (i === 2) {
    row(f, ids.slice(0, 2), -68.59, -46.43, 2.6, 7.97);
    row(f, ids.slice(2), -42.49, 68.59, 2.6, 7.97);
  } else row(f, ids, -68.59, 68.59, 2.6, 7.97);
}
const hy = school('hong', '弘業樓', 43.7, -28, 11.6, 56, 3.73, [0, 0, -H], {
  1: '穿堂、左側電梯與體育館通道',
  2: '流通管理系、研究室',
  3: '教師研究室',
  4: '教師研究室',
  5: '普通教室、專題研究室',
  6: '普通教室',
  7: '普通教室、智慧零售',
  8: '普通教室、研究室',
  9: '實驗室、研究室',
});
for (let i = 2; i <= 9; i++) {
  const f = hy[i],
    n = 6000 + i * 100;
  f.point = [-4.1, 23.7, 0];
  if (i <= 4) {
    f.point = [0, i === 2 ? 17.42 : 24, 0];
    const k = i === 2 ? 18 : i === 3 ? 25 : 34;
    const ids = seq(n + 1, n + k);
    if (i === 2) ids[0] = '6201:office:流通管理系';
    sides(
      f,
      ids.filter((_, j) => j % 2 === 0),
      ids.filter((_, j) => j % 2),
      -27.3,
      i === 2 ? 18.65 : 27.3,
      1.27,
      4.15
    );
  } else {
    const ids = seq(n + 1, n + 5);
    if (i === 5) ids[0] += ':lab:專題研究室';
    if (i === 7) {
      ids[1] += ':lab:智慧零售與物流';
      ids[4] += ':talk:多功能研討室';
    }
    if (i === 9) ids.splice(0, 5, '6901:lab', '6902A:lab', '6902B:lab', '6903A:study', '6903B:study');
    row(f, ids, -27.51, 27.51, -2.68, 8.15, -H);
  }
}
const zs = school('zs', '中商大樓', 67.5, -215.5, 45, 56, 3.98, [-12.56, 21.8, H], {
  1: '展示區、圖書館入口',
  2: '討論室、會議廳',
  3: '普通教室、會議廳',
  4: '會計資訊系',
  5: '應用統計系',
  6: '電腦教室',
  7: '保險金融管理系',
  8: '企業管理系、普通教室',
  9: '財政稅務系',
  10: '中、西、日文書區',
  11: '中文圖書與採編組',
  12: '期刊、視聽區',
});
for (let i = 2; i <= 9; i++) {
  const f = zs[i];
  f.shape = 'atrium';
  f.point = [-12.56, 21.8, 0.08];
  const [front, back, left, right] = {
    2: [
      ['7201:talk', '7202:talk', '7203:talk', '7204:talk'],
      ['7211:talk', '7210:talk', '7209:talk', '7208:talk'],
      [],
      ['7207:talk', '7206:talk', '7205:talk'],
    ],
    3: [
      ['7301:study:會資系研究生教室', ...[1, 2, 3, 4].map((n) => '7302-' + n + ':study:會資系研究室')],
      [7306, 7305, 7304],
      [7307, 7308],
      ['7303:pc:會資系專業教室'],
    ],
    4: [
      [7401, 7402, 7403],
      [7418, 7417, 7416],
      [7421, 7422, 7423, 7424],
      ['7413:office', '7414:office', 7415],
    ],
    5: [
      ['7501:pc', '7502:office', '7503:pc'],
      [7508, 7507, 7506],
      ['7509:office', '7510:office', '7511:office'],
      [7505, '7504:lab'],
    ],
    6: [
      ['7601:pc', '7602:pc'],
      ['7606:pc', '7605:pc'],
      ['7609:office', '7609A:pc:統計諮詢中心', '7610:office'],
      ['7604:lab', '7603:lab'],
    ],
    7: [
      ['7701:lab', 7702, 7703],
      [7708, '7707:study', 7706],
      ['7711:office', '7712:office'],
      [7705, '7704:lab'],
    ],
    8: [
      ['7801:lab', 7802, 7803],
      [7808, '7807:art', 7806],
      ['7809:office', '7810:office', '7811:office'],
      [7805, 7804],
    ],
    9: [
      ['7901:lab', '7902:talk', '7903:talk'],
      [7920, 7919, 7918],
      ['7923:office', 7924, 7925],
      [7904, 7905, 7906, 7907, 7908],
    ],
  }[i];
  // The discussion rooms have about twice the frontage of the small rooms on the same wall.
  if (i === 2) {
    row(f, front.slice(0, 2), -10.3, -3.45, 19.36, 8.16, P);
    row(f, front.slice(2), -3.45, 10.3, 19.36, 8.16, P);
  } else if (i === 3) {
    row(f, front.slice(0, 1), -10.3, -2.65, 19.36, 8.16, P);
    row(f, front.slice(1), -2.65, 10.3, 19.36, 8.16, P);
  } else if (i === 5) {
    row(f, front.slice(0, 1), -10.3, -1.7, 19.36, 8.16, P);
    row(f, front.slice(1), -1.7, 10.3, 19.36, 8.16, P);
  } else row(f, front, -10.3, 10.3, 19.36, 8.16, P);
  if (i === 2) {
    row(f, back.slice(0, 2), -12.28, -4.09, -17.05, 10.43);
    row(f, back.slice(2), -4.09, 12.28, -17.05, 10.43);
  } else row(f, back, -16.4, 16.4, -17.05, 10.43);
  sides(f, left, right, -16.79, 15.63, 13.51, 8.53);
  if (i === 2) room(f, '7212:lecture:會議廳', 9.86, -1.779, 17.01, 19.71, H);
  if (i === 3) room(f, '7312:lecture:會議廳', 0, 11.28, 17.74, 22.6, 0);
}
const qi = school('qi', '奇秀樓', 120.5, -44.5, 54, 13, 3.73, [0, -4.51, P], {
  1: '體育室、器材室',
  2: '教授研究室',
  3: '體育韻律、通識',
  4: '通識專業教室',
});
row(qi[1], ['8102:gear', '8101:sport'], -26.5, 26.5, -2.78, 8.93, P);
pair(
  qi[2],
  seq(8201, 8223).filter((x) => x % 2),
  [8202, 8204, 8206, 8208, 8210, 8212, 8214, 8218],
  -19.92,
  26.4,
  1.23,
  4.93
);
row(
  qi[3],
  ['8303:dance:體育韻律教室', '8302:lab:通識專業教室', '8301:lab:軍護專業教室'],
  -26.4,
  26.4,
  2.84,
  8.93
);
row(qi[4], ['8402:lab:軍護專業教室', '8401:lab:通識專業教室'], -26.4, 26.4, 2.84, 8.93);
qi[3].point = qi[4].point = [0, 4.34, H];
const tech = school('tech', '中技大樓', 212.5, -116, 26.5, 52, 3.73, [-8, 0, -H], {
  1: '門廳、交流空間',
  2: '視訊會議、行政區',
  3: '普通與專業教室',
  4: '普通教室、休閒系',
  5: '客房實習、餐飲服務、烹調實務',
  6: '階梯教室、普通教室',
  7: '普通教室、研究室',
});
row(tech[1], ['大廳:club:交流區', '展示區:art'], -23, 23, 2.25, 10.46, -H);
for (let i = 2; i <= 7; i++) {
  const f = tech[i],
    n = i * 100;
  f.point = [0, 22, 0];
  const west = {
    2: ['H209:office', 'H207:talk', 'H208:office', 'H206:office', 'H205:office', 'H204:office'],
    3: ['H317', 'H316', 'H315', 'H314', 'H313'],
    4: ['H417:lab', 'H416', 'H415', 'H414:office', 'H413'],
    5: ['H517', 'H516', 'H515', 'H514', 'H513'],
    6: ['H615', 'H614', 'H613:lab', 'H612:lab', 'H611'],
    7: ['H717', 'H716', 'H715', 'H714', 'H713'],
  }[i];
  const east =
    i === 2
      ? ['H201:talk:視訊會議室', 'H202:office', 'H203:office']
      : i === 6
        ? ['H601:lecture', 'H602:office', 'H603:office', 'H604:talk', 'H605:talk']
        : [...seq(n + 1, n + 5, 'H').map((x, j) => (j < 2 && i < 6 ? x + ':lab' : x))];
  if (i === 2) {
    row(f, west.slice(0, 3), -25.4, -5.95, -1.97, 10.91, H);
    row(f, west.slice(3), -2.04, 25.4, -1.97, 10.91, H);
    row(f, east, -25.4, 25.4, 1.97, 10.91, -H);
  } else {
    // Keep the large practical classrooms together. The smaller numbered offices are at the far end.
    const k = i === 6 ? 10 : 12;
    row(f, west.slice(0, 4), -25.4, 11.6, -1.97, 10.91, H);
    row(f, [west[4], ...seq(n + 8, n + k, 'H').reverse()], 11.6, 25.4, -1.97, 10.91, H);
    row(f, east.slice(0, 2), -25.4, i === 4 ? -2.3 : -5.4, 1.97, 10.91, -H);
    row(f, [...east.slice(2), ...seq(n + 6, n + 7, 'H')], i === 4 ? -2.3 : -5.4, 25.4, 1.97, 10.91, -H);
  }
}
const act = school('student', '學生活動中心', -63, -140, 31, 47, 3.73, [0, 18.58, 0], {
  '-1': '社團活動空間',
  1: '音樂廳',
  2: '學生諮商、資源教室',
  3: '課指組、會議室',
  4: '社團教室',
  5: '社團活動空間',
  6: '社團活動空間',
});
for (const i of [-1, 2, 3, 4, 5, 6]) {
  const f = act[i];
  f.point = [0, 19, 0];
  if (i === 2) {
    // CSC inventory. Adjacencies and dimensions are schematic.
    sides(
      f,
      ['諮商組:office:學生諮商輔導組', '資源教室:lab', '諮商室:talk:心理諮商室', '紓壓室:talk:心靈紓壓室'],
      ['初談室:talk:初談室', '諮詢室:talk:諮詢室', '測驗室:talk:心理測驗室', '團體室:talk:團體諮商室'],
      -22.9,
      17.62,
      2.114,
      12.938
    );
    continue;
  }
  const names =
    i === 3
      ? ['課指組:office', '會議室:talk', '活動室:club']
      : ['活動室甲:club', '活動室乙:club', '社室:club'];
  sides(f, names, ['社團空間:club', '研討區:talk', '交流區:club'], -22.9, 22.9, 2.114, 12.938);
}
school('gym', '體育館', 67, -31.5, 29, 51, 4.62, [0, 14.27, 0], {
  '-1': '桌球教室',
  1: '籃球場、羽球場',
  2: '環場看台',
});
schools.gym.levels[2].point = [0, 18.6, 0];
schools.gym.levels[-1].point = [0, 21.72, 0];
for (const female of [true, false]) {
  const dorm = school(
    female ? 'female' : 'male',
    female ? '女生宿舍' : '男生宿舍',
    female ? 162.5 : 161.25,
    female ? -120 : -59,
    female ? 18.5 : 19,
    female ? 81 : 41,
    3.73,
    [-4.3, 0, -H],
    {
      ...(!female ? { '-1': '桌球空間' } : {}),
      1: female ? '大廳、健身教室' : '大廳、交誼區',
      2: '寢室示意',
      3: '寢室示意',
      4: '寢室示意',
      5: '寢室示意',
      6: '寢室示意',
      7: '寢室示意',
      8: '寢室示意',
    }
  );
  if (!female) dorm[-1].point = [0, 17.69, 0];
  const range = female ? 39.92 : 19.9;
  row(
    dorm[1],
    female ? ['健身運動教室:fitness', '交誼區:club', '自修區:read'] : ['交誼區:club', '自修區:read'],
    -range,
    range,
    0.81,
    female ? 8 : 8.2,
    -H
  );
  for (let i = 2; i <= 8; i++) {
    const f = dorm[i];
    f.point = [0, 0, 0];
    const items = Array.from(
      { length: female ? 12 : 6 },
      (_, n) => '示意 ' + (n + 1) + ':' + (female && n % 2 ? 'four' : 'bed')
    );
    if (i === 2) {
      const mid = female ? 5 : 2;
      row(f, items.slice(0, mid), -range, -9.24, -1.58, 7.29, H);
      row(f, items.slice(mid), -5.54, range, -1.58, 7.29, H);
      row(
        f,
        items.map((s) => s.replace('示意', '房型')),
        -range,
        range,
        1.58,
        7.29,
        -H
      );
      continue;
    }
    sides(
      f,
      items,
      items.map((s) => s.replace('示意', '房型')),
      -range,
      range,
      1.58,
      7.29
    );
  }
}
// Department inventories sometimes identify uses that the older teaching map lacks.
const uses = {
  3201: 'lang:英語寫作教室',
  3402: 'lang:電腦輔助語言教學教室',
  3206: 'office:學籍檔案室',
  3207: 'study:應日系研究生研究室',
  3208: 'talk:註冊組辦事室',
  3213: 'office:教務長室',
  3301: 'office:語文學院辦公室',
  3306: 'pc:會資系電腦教室',
  3307: 'office:教學助理辦公室',
  3312: 'office:通識中心',
  3313: 'office:綜合業務組行政事務工作間',
  3314: 'office:綜合業務組',
  3406: 'lang:語文學院專業教室',
  3501: 'talk:情境教室・語言學習角落',
  3502: 'talk:多功能學習教室',
  3514: 'talk:多功能學習教室',
  3515: 'office:應用英語系辦公室',
  3601: 'lang:應日系專業教室',
  3602: 'club:教授休息室',
  3613: 'lang:應日系專業教室',
  3615: 'office:應用日語系辦公室',
  3705: 'office:國際貿易系辦公室',
  3806: 'pc:國貿系電腦教室',
  3808: 'talk:國貿系會議室',
  3809: 'talk:國貿系研討室',
  3811: 'pc:國貿系電腦教室',
  3906: 'photo:文創展演專業教室',
  3907: 'talk:人文與圖書專業教室',
  3908: 'talk:學生學習與討論室',
  3917: 'ink:書畫情境教室',
  3910: 'office:應用中文系辦公室',
  3911: 'read:語言應用與創意圖書研究室',
  3913: 'lang:華語中心',
  3914: 'talk:文創研討室',
  4107: 'office:實習與就業輔導組',
  4109: 'office:學務長室',
  4110: 'office:健康中心',
  4111: 'office:健康中心',
  4112: 'office:衛保組',
  '4113A': 'office:學生宿舍組',
  '4113B': 'office:校安中心',
  4119: 'office:服務學習輔導組',
  4508: 'photo:攝影研究室',
  4509: 'pc:多媒系專業教室',
  4511: 'art:展示教室',
  4512: 'office:商設系辦公室',
  4513: 'office:商設系辦公室',
  6702: 'lab:智慧零售與物流研究室',
  '6902A': 'lab:智慧流通與運輸研究室',
  H401: 'lecture:多媒體解說專業教室',
  H402: 'pc:休閒及遊憩資訊專業教室',
  H403: 'study:研究生教室',
  H404: 'study:休閒事業經營系學生會',
  H414: 'office:休閒事業經營系辦公室',
  H417: 'lab:遊憩資源規劃專業教室',
  H501: 'hotel:客房實習專業教室',
  H502: 'service:餐飲服務技能專業教室',
  H503: 'kitchen:烹調實務專業教室',
  H504: 'study:研究生研究室',
  H602: 'office:財金系辦公室',
  H604: 'talk:財金專題研討室',
  H605: 'talk:會議室',
  H701: 'study:研究生研究室',
  H702: 'study:研究生研究室',
  H703: 'study:財金所',
  H704: 'study:財金所',
  4412: 'talk:感性設計討論室',
  4419: 'pc:互動媒體電腦教室',
  5306: 'talk:師生互動暨教師休息室',
  7421: 'office:保險金融服務中心',
  7423: 'talk:綜合晤談室',
  7603: 'pc:保險金融商品資訊教室',
  7604: 'talk:保險金融產業研討教室',
  7701: 'talk:保險金融管理系專業教室',
  7707: 'talk:保險金融專業證照輔導教室',
  7708: 'study:保險金融管理系研究生研究室',
  7711: 'office:保險金融管理系辦公室',
  7801: 'lab:個案討論教室',
  7804: 'study:研究生專業研究室',
  7805: 'study:研究生專業研究室',
  7806: 'study:研究生研究室',
  7807: 'art:創意工作坊',
  7413: 'office:會計資訊系辦公室',
  7510: 'office:應用統計系辦公室',
  7810: 'office:企業管理系辦公室',
  H601: 'lecture:階梯教室',
  ...roomNames,
};
for (const f of floors) {
  const seen = new Set();
  for (const r of f.rooms) {
    if (seen.has(r.code)) throw Error('Duplicate door ' + f.b.name + f.i + ' ' + r.code);
    seen.add(r.code);
    if (/^390[2-5]$/.test(r.code)) r.whiteboard = true;
    if (r.code === '3506') r.label = '普通教室・大班授課專業教室';
    if (uses[r.code] && !ordinary.has(r.code)) [r.type, r.label] = uses[r.code].split(':');
    r.layout = layoutFor(r);
  }
}
export const classrooms = floors.flatMap((f) => f.rooms.filter((r) => r.type === 'class').map((r) => r.code));
if (classrooms.length !== 133 || new Set(classrooms).size !== 133)
  throw Error('Check classroom crosswalk ' + classrooms.length);

// The full building and level identify rooms without unique posted numbers.
// These link keys never replace the names on the doors.
const featuredPlaces = [
  ['student', 2, '諮商組', 'STUDENT-OFFICE'],
  ['student', 2, '諮商室', 'STUDENT-LOUNGE'],
  ...['初談室', '諮詢室', '測驗室', '團體室', '紓壓室'].map((code, i) => [
    'student',
    2,
    code,
    'STUDENT-' + i,
  ]),
  ['student', 2, '資源教室', 'STUDENT-STUDY'],
  ['student', 3, '會議室', 'STUDENT-MEET'],
  ['female', 2, '示意 2', 'DORM-F4'],
  ['female', 2, '示意 1', 'DORM-F6'],
  ['male', 2, '示意 1', 'DORM-M6'],
  ['male', 1, '自修區', 'DORM-STUDY'],
  ['female', 1, '交誼區', 'DORM-LOUNGE'],
  ['gym', 1, null, 'GYM-COURT'],
  ['gym', -1, null, 'GYM-TABLE'],
  ['gym', 2, null, 'GYM-UPPER'],
  ['student', 1, null, 'STUDENT-HALL'],
];
export const namedPlaces = featuredPlaces.map(([building, level, code, id]) => {
  const f = schools[building].levels[level],
    r = code ? f.rooms.find((r) => r.code === code) : null;
  if (code && !r) throw Error('Missing preview ' + id);
  return { f, r, id };
});
export const currentCode = (code) =>
  code === '1403A'
    ? '1403'
    : code === '6903'
      ? '6903A'
      : code === '4418'
        ? '4418A'
        : code === '7302'
          ? '7302-1'
          : code;
export function destinationFor(key) {
  const code = currentCode(key);
  const named = namedPlaces.find((x) => x.id === code);
  if (named) return named;
  const f = floors.find((f) => f.rooms.some((r) => r.code === code));
  return f && { f, r: f.rooms.find((r) => r.code === code) };
}
