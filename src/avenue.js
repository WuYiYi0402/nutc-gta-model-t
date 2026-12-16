import { shopWindow } from './retailDisplay.js';
import {
  PI,
  V,
  group,
  box,
  cyl,
  flat,
  panel,
  beam,
  label,
  mapped,
  tile,
  withSeed,
  pick,
  rand,
  rock,
} from './kit.js';
import { tree, bush, lights, scooter } from './scenery.js';
import { sedan } from './curbside.js';
import { roadMin, roadMax, extraCrossings, platforms } from './transitPlan.js';
const pale = 0xe7e5d6,
  iron = 0x525959,
  silver = 0xb1b6b8;
const names = [
  [243, 'vivo', '#1748a8'],
  [253, '好好味　冰火菠蘿油', '#edb829'],
  [263, '小林眼鏡', '#205f53'],
  [273, 'CW　行動通訊', '#272846'],
  [283, 'I-PRIMO', '#a59278'],
  [293, '好好吃肉', '#b94127'],
  [303, 'DOMISS', '#94887d'],
  [-381, 'Nikon', '#e6b72d'],
  [-391, '舊書攤', '#dbae32'],
  [-353, '騎士用品', '#a34034'],
  [-555, '精緻料理', '#912b34'],
  [-565, '無機設計', '#c99d1b'],
];
function arcade(g, x, w, side, block) {
  const z = side > 0 ? 34.4 : -0.4,
    b = group(g, x, 0, z, side > 0 ? PI : 0);
  const brand = names.find(
    ([u]) => Math.abs(x - u) < 4.95 && side === (u === -381 || u === -391 || u < -500 ? -1 : 1)
  );
  const n = x < -510 && side < 0 ? 2 : Math.floor(rand(3, 7)),
    h = n * 3.39 + 1;
  const wall = pick([0xaaa899, 0xb7ab9c, 0xb8bdb8, 0xa89f91, 0xb4aea2, 0xe3d2b3, 0xa78877]);
  box(b, 0, h / 2, -6, w, h, 12, wall);
  box(b, 0, 1.65, 0.04, w - 0.45, 3.17, 0.11, pick([0x484f4f, 0x665957, 0x5b625e, 0x36332e]));
  for (let s = -1; s <= 1; s++) {
    const a = s * w * 0.298;
    box(b, a, 2.995, 0.136, w * 0.215, 0.057, 0.099, lights);
    box(b, a - w * 0.136, 1.515, 0.164, 0.064, 3.015, 0.136, silver);
    for (let j = 0; j < 3; j++)
      box(
        b,
        a,
        0.61 + j * 0.55,
        0.12,
        w * 0.26,
        0.244,
        0.137,
        pick([0x847660, 0x535658, 0x766353, 0x826d6a])
      );
  }
  const type = brand
    ? ['好好吃肉', '好好味　冰火菠蘿油', '精緻料理'].includes(brand[1])
      ? 'food'
      : brand[1] === 'I-PRIMO'
        ? 'bag'
        : 'cloth'
    : pick(['cloth', 'bag', 'shoe', 'food']);
  if (brand || rand(0, 1) > 0.31)
    panel(
      b,
      0,
      1.697,
      0.255,
      w - 0.655,
      3.086,
      shopWindow(type, (map) => mapped(map))
    );
  else for (let j = 0; j < 17; j++) box(b, 0, 0.144 + j * 0.19, 0.212, w - 0.644, 0.172, 0.062, 0x727675);
  for (let j = -2; j <= 2; j++) box(b, j * w * 0.223, 1.655, 0.278, 0.066, 3.351, 0.071, iron);
  if (brand && brand[1] === '好好吃肉') {
    box(b, -3.98, 1.6, 3.141, 0.73, 3.35, 0.32, 0xa53219);
    box(b, 3.88, 1.6, 3.141, 0.66, 3.35, 0.32, 0xa53219);
    box(b, -0.4, 0.56, 1.2, 5, 0.131, 0.41, 0xdf7e38);
  }
  box(b, 0, 3.599, 1.602, w, 0.548, 3.29, wall);
  box(b, -w * 0.468, 1.77, 2.913, 0.65, 3.51, 0.65, wall);
  block(x + (side > 0 ? 1 : -1) * w * 0.468, z - 2.913 * side, 0.65, 0.65, 3.5);
  block(x, z + side * 5.99, w, 12.34, h);
  const shade = brand ? brand[2] : pick(['#814437', '#243f46', '#293c61', '#806c52', '#4a4844', '#a8a398']);
  box(b, 0, 3.681, 3.278, w - 0.045, 1.233, 0.265, parseInt(shade.slice(1), 16));
  if (brand) {
    panel(
      b,
      0,
      3.675,
      3.42,
      w - 0.25,
      1.178,
      label(brand[1], shade, brand[1] === 'Nikon' ? '#12131a' : '#fff5de', 7.6, {
        scale: 0.74,
        width: 512,
        glow: 0.28,
      })
    );
    box(b, w * 0.404, 6.388, 3.55, 0.245, 4.084, 1.44, parseInt(shade.slice(1), 16));
    const sign = label(brand[1].slice(0, 5), shade, '#fff6dc', 3.2, { width: 256, scale: 0.65 });
    for (const s of [-1, 1])
      panel(b, w * 0.404 + s * 0.13, 6.4, 3.55, 3.998, 1.346, sign, (s * PI) / 2).rotateZ(-PI / 2);
  } else for (let j = -2; j <= 2; j++) box(b, j * 1.35, 3.665, 3.431, 1.173, 0.046, 0.07, wall);
  for (let j = 1; j < n; j++) {
    const y = j * 3.39 + 2.57;
    box(b, 0, y, 0.13, w - 0.76, 2.022, 0.352, pick([0x364852, 0x7c898b, 0x506574, 0x303d44]));
    for (let i = -2; i <= 2; i++) box(b, i * w * 0.17, y, 0.359, 0.109, 2.039, 0.11, silver);
    box(b, 0, y - 1.1, 0.197, w, 0.173, 0.921, wall);
    if (rand(0, 1) > 0.4) {
      box(b, -w * 0.332, y - 0.72, 0.691, 0.916, 0.61, 0.513, 0xd1d0c5);
      cyl(b, -w * 0.332, y - 0.72, 0.964, 0.224, 0.224, 0.054, iron, 12).rotation.x = PI / 2;
    }
    if (j % 2 === 0)
      for (let k = 0; k < 3; k++) box(b, 0, y - 0.269 * k, 0.687, w - 0.51, 0.044, 0.044, iron);
  }
  if (rand(0, 1) > 0.5) box(b, 0, h + 0.759, -4, w * 0.64, 1.519, 6, iron);
}
function mall(g, obstacle) {
  const marble = mapped(tile('#8a5951', '#412f2d50', 4, 6, 17), 1, 1);
  const red = 0x86534a;
  for (const [i, left, right, title] of [
    [0, 196, 231, 'C 棟'],
    [1, 235, 274, 'B 棟'],
    [2, 279, 332, 'A 棟'],
  ]) {
    const w = right - left,
      x = (left + right) / 2;
    const b = group(g, x, 0, 0);
    box(b, 0, 23, -21, w, 46, 38, 0xc9bbaa);
    box(b, 0, 4, -2, w, 8, 0.211, red);
    obstacle(x, -21, w, 38.5, 46);
    for (let j = 0; j < 10; j++) {
      const y = 9.76 + 3.66 * j;
      box(b, 0, y, -0.837, w, 3.51, 2.97, 0xd6c9b9);
      box(b, 0, y + 1.784, 0.52, w, 0.177, 0.52, red);
      for (let k = -2; k <= 2; k++) box(b, k * w * 0.186, y, 0.677, 0.063, 3.51, 0.047, 0xa99989);
    }
    box(b, 0, 7.65, 0.07, w, 1.316, 3.01, red);
    box(b, 0, 6.811, 0.07, w, 0.292, 3.1, 0xf4e9cd);
    for (const s of [-1, 1]) {
      box(b, s * (w / 2 - 2.8), 4, 0.128, 3.2, 8, 3.389, marble);
      obstacle(x + s * (w / 2 - 2.8), 0, 3.2, 3.96, 8.16);
      panel(
        b,
        s * (w / 2 - 2.8),
        2.72,
        1.838,
        2.498,
        0.68,
        label(title, null, '#ddd5c9', 3.6, { width: 256, scale: 0.82 })
      );
    }
    for (let j = -2; j <= 2; j++) {
      const u = (j * (w - 9)) / 5;
      box(b, u, 2.321, -1.631, (w - 9) / 5 - 0.14, 4.432, 0.36, 0x304149);
      box(b, u, 4.46, -0.769, (w - 9) / 5 - 0.3, 0.104, 2.115, lights);
      for (let k = -1; k <= 1; k++) box(b, u + k * 1.16, 2.094, -1.396, 0.084, 4.173, 0.133, 0xc9b79d);
      for (let k = 0; k < 3; k++)
        box(b, u, 0.155 + 0.129 * k, -0.34 - 0.354 * k, (w - 9) / 5, 0.152, 0.378, 0x535855);
    }
    const name = ['中 友 百 貨', 'CHUNGYO', 'H&M'][i];
    panel(
      b,
      0,
      5.641,
      -1.114,
      w - 9.024,
      1.94,
      label(name, i === 2 ? '#efeae3' : '#75433e', i === 2 ? '#ba1224' : '#fff9dd', 12, {
        scale: 0.78,
        glow: 0.27,
      })
    );
    if (i === 1)
      panel(
        b,
        0,
        16.19,
        0.814,
        w - 3.12,
        5.25,
        label('中 友 百 貨', '#833e31', '#fff5df', 6.82, { scale: 0.64, sub: 'CHUNGYO DEPARTMENT STORE' })
      );
    for (let s of [-1, 1]) {
      const at = s * (w / 2 - 6.671);
      cyl(b, at, 0.368, 1.7, 0.67, 0.48, 0.701, pale, 14);
      cyl(b, at, 1.481, 1.7, 0.064, 0.097, 1.843, iron);
      for (let k = 0; k < 3; k++)
        bush(b, at + 0.12 * (k % 2), 1.11 + k * 0.639, 1.7, 0.49 - k * 0.066, 0.239, 0.432);
      obstacle(x + at, 1.7, 1.28, 1.28, 2.731);
    }
  }
  for (const x of [233, 276.5])
    for (const y of [10.24, 21.48]) box(g, x, y, -11, 5.07, 3.41, 8.001, 0xd5cbbd);
}
function park(g, obstacle) {
  flat(g, -575, 0.011, 53, 215, 55, 0x748560);
  flat(g, -570, 0.063, 33, 180, 11, mapped(tile('#aba59a', '#3e3e3c32', 8, 8, 32), 37, 3));
  for (let x = -645; x < -482; x += 14) {
    tree(g, x, rand(35, 39), rand(7.5, 12.1));
    tree(g, x + 2, rand(45, 57), rand(10, 14.5));
    if (extraCrossings.some((a) => Math.abs(a - x) < 6)) continue;
    box(g, x, 0.435, 32.81, 9.12, 0.81, 1.672, pale);
    box(g, x, 0.841, 32.81, 9.236, 0.072, 1.757, iron);
    obstacle(x, 32.81, 9.17, 1.75, 1.318);
    for (let k = -3; k <= 3; k++) bush(g, x + k * 1.28, 1.053, 32.81, 0.762, 0.509, 0.598);
  }
  flat(g, -555, 0.085, 44, 175, 2.342, 0xaba792);
  for (const x of [-634, -587, -524]) {
    const b = group(g, x, 0, 36.5, PI);
    box(b, 0, 1.534, 0, 7.81, 3.06, 4.276, pale);
    box(b, 0, 3.146, 0, 8.71, 0.441, 5.319, 0x224c3e);
    panel(
      b,
      0,
      2.76,
      2.174,
      6.61,
      0.94,
      label(x === -587 ? 'P　地下停車場' : '臺 中 公 園', '#235349', '#ffffff', 7.11, {
        scale: 0.74,
        width: 384,
      })
    );
    for (let i = -2; i <= 2; i++) box(b, i * 1.191, 1.235, 2.148, 1.092, 2.08, 0.042, 0x475b60);
  }
}
function extensions(g, obstacle, asphalt, rail) {
  const surface = mapped(tile('#aea597', '#4847444d', 8, 8, 26), 1, 1);
  for (const [lo, hi] of [
    [roadMin - 85, -203.5],
    [203.5, roadMax + 85],
  ]) {
    const w = hi - lo,
      x = (hi + lo) / 2;
    const road = asphalt();
    road.map.repeat.set(w / 18, 1.24);
    flat(g, x, 0.039, 17.05, w, 21.64, road);
    box(g, x, -0.407, 17, w, 0.79, 68, 0x969687);
    for (const s of [-1, 1]) {
      const z = 17 + s * 12.06;
      flat(g, x, 0.055, z, w, 4.82, mapped(surface.map, w / 4.678, 1));
      box(g, x, 0.078, 17 + s * 10.52, w, 0.097, 0.18, 0xb04d42);
      flat(g, x, 0.057, 17 + s * 10.041, w, 0.122, pale);
      for (let u = lo + 2.9; u < hi - 2; u += 5.966) {
        if (extraCrossings.some((a) => Math.abs(u - a) < 4.4)) continue;
        for (const k of [3.6, 7.145]) flat(g, u, 0.058, 17 + s * k, 2.891, 0.122, pale);
      }
      for (let u = lo + 13; u < hi - 6; u += 26.28) {
        if (platforms.some((p) => Math.abs(p.x - u) < 10) || extraCrossings.some((p) => Math.abs(p - u) < 4))
          continue;
        const pos = 17 + s * 11.47;
        cyl(g, u, 4.18, pos, 0.061, 0.138, 8.341, iron);
        beam(g, V(u, 7.252, pos), V(u, 8.33, pos - 2.48 * s), 0.063, iron);
        box(g, u, 8.311, pos - 2.62 * s, 0.429, 0.197, 1.32, lights);
        obstacle(u, pos, 0.268, 0.268, 8.4);
      }
    }
    for (const u of extraCrossings.filter((a) => a > lo && a < hi)) {
      flat(g, u, 0.05, 17, 4.3, 20.464, 0x469177);
      for (let j = 0; j < 19; j++) flat(g, u, 0.062, 7.29 + 1.075 * j, 4.137, 0.526, pale);
      for (const s of [-1, 1]) flat(g, u - 3.584 * s, 0.059, 17 + 5.156 * s, 0.264, 9.284, pale);
    }
    for (let u = lo + 1.25; u < hi - 1.25; u += 2.475) {
      if (extraCrossings.some((a) => Math.abs(a - u) < 6)) continue;
      box(g, u, 0.131, 17, 2.46, 0.241, 0.688, 0x67625a);
      for (const s of [-1, 1]) box(g, u + s * 0.51, 0.144, 17, 0.497, 0.179, 0.703, 0xd6a340);
      panel(g, u, 0.63, 17, 2.474, 0.862, rail);
      box(g, u + 1.201, 0.63, 17, 0.078, 0.84, 0.084, silver);
      obstacle(u, 17, 2.478, 0.69, 1.12);
    }
  }
  mall(g, obstacle);
  park(g, obstacle);
  for (const [lo, hi, side] of [
    [-755, -203, -1],
    [-755, -660, 1],
    [-470, -203, 1],
    [208, 393, 1],
    [345, 393, -1],
  ]) {
    for (let u = lo + 5; u < hi; u += 10) {
      if (extraCrossings.some((x) => Math.abs(u - x) < 4.4)) continue;
      arcade(g, u, 10, side, obstacle);
    }
  }
  for (const [x, s, taxi] of [
    [201, -1, 1],
    [206, -1, 1],
    [330, -1, 0],
    [352, -1, 1],
    [310, -1, 1],
    [320, -1, 0],
    [244, 1, 0],
    [233, 1, 0],
    [-292, -1, 0],
    [-308, 1, 0],
    [-383, -1, 0],
    [-408, 1, 0],
    [-488, -1, 0],
    [-592, -1, 0],
  ]) {
    const z = 17 + s * 9.11,
      b = group(g, x, 0, z, s < 0 ? PI : 0);
    sedan(b, 0, 0, taxi, taxi ? 0xf2aa1d : pick([0xc6c7be, 0x39373e, 0xf5f0dd]));
    obstacle(x, z, 4.66, 1.95, 1.54);
  }
  for (const u of [-239, -279, -341, -369, -451, -588, 217, 352])
    for (let i = 0; i < 6; i++) {
      scooter(g, u + i * 1.09, 26.031, PI + rand(-0.2, 0.2));
      obstacle(u + i * 1.09, 26.031, 0.885, 1.79, 1.24);
    }
  for (let x = -472; x < -213; x += 25) {
    tree(g, x, 3.42, rand(5.3, 8.47));
    obstacle(x, 3.42, 0.57, 0.57, 6.21);
  }
  // Distant skyline beyond the playable stretch, separated from the boarding lanes.
  for (const s of [-1, 1]) {
    for (let u = -770; u < 442; u += 18.1) {
      if (u > -211 && u < 202) continue;
      const h = rand(18, 52),
        z = s * rand(61, 99) + 17;
      box(g, u, h / 2, z, 16.1, h, 22, pick([0x9a9e9f, 0xacb3b5, 0x8b969d, 0xa59f92]));
      for (let j = 2; j < h - 1; j += 3.57) box(g, u, j, z - 11.04 * s, 15.92, 1.61, 0.135, 0x72818a);
    }
    for (let i = -2; i <= 2; i++) {
      const h = rand(15, 35);
      box(g, (s < 0 ? roadMin - 66 : roadMax + 66) + rand(-7, 7), h / 2, 17 + 22 * i, 13, h, 21.86, 0x9a9c9a);
    }
  }
}
export function avenue(g, obstacle, asphalt, rail) {
  withSeed(6148, () => extensions(g, obstacle, asphalt, rail));
}
