// Local coordinates for the three-dimensional frontage details. In each
// storefront positive Z faces the viewer. Sign panels are drawn locally.
import {
  T,
  PI,
  group,
  box,
  panel,
  cyl,
  beam,
  V,
  ball,
  mat,
  canvas,
  font,
  mapped,
  label,
  tile,
  withSeed,
  rand,
  blob,
  grain,
} from './kit.js';
const ivory = 0xeee8de,
  coal = 0x353436,
  steel = 0x807e76;
const brick = withSeed(741, () => mapped(tile('#ae6955', '#f7d5b072', 16, 30, 25, true), 1.6, 3));
const ribs = withSeed(823, () => mapped(tile('#888d8d', '#34353ab0', 62, 2, 19), 2.53, 1));
const glow = new T.MeshBasicMaterial({ color: 0xffedcb });
const solidGlass = mat(0x7c938e, { transparent: true, opacity: 0.23, depthWrite: false });
const shadow = mat(0x171721, { transparent: true, opacity: 0.29, depthWrite: false });
// Pale letters on a dimensional face, without a second rectangular sign.
export function letters(b, x, y, z, w, h, text, color = '#ece7d0', scale = 0.66) {
  panel(b, x, y, z, w, h, label(text, null, color, w / h, { width: 512, scale, weight: 650, shadow: true }));
}
function palm(b, x, z) {
  const p = group(b, x, 0, z);
  cyl(p, 0, 0.418, 0, 0.333, 0.267, 0.645, ivory, 14);
  cyl(p, 0, 0.749, 0, 0.295, 0.292, 0.052, 0x36271f);
  cyl(p, 0, 1.316, 0, 0.051, 0.075, 1.139, 0x765539, 7);
  for (let j = 0; j < 16; j++) {
    const f = group(p, 0, 1.806 + 0.172 * Math.cos(j * 2), 0, j * 2.3999);
    const angle = 0.285 + 0.481 * Math.sin(j * 1.23);
    const l = ball(
      f,
      0.307,
      0.156 + angle * 0.46,
      0,
      0.475,
      0.059,
      0.112,
      [0x416337, 0x315032, 0x657636][j % 3],
      6
    );
    l.rotation.z = angle;
  }
  blob(p, 0, 0, 1.8, 1.33, 0.75, 0.103);
}
function arch(b, w) {
  // The bottom of the opening stays clear. The soffit follows the curve.
  const r = w * 0.372,
    y = 1.695,
    outer = w * 0.5;
  const a = new T.Shape();
  a.moveTo(-outer, 0.074);
  a.lineTo(-r, 0.074);
  a.lineTo(-r, y);
  a.bezierCurveTo(-r, 3.583, r, 3.583, r, y);
  a.lineTo(r, 0.074);
  a.lineTo(outer, 0.074);
  a.lineTo(outer, 7.731);
  a.lineTo(-outer, 7.731);
  a.closePath();
  const wall = new T.Mesh(
    new T.ExtrudeGeometry(a, { depth: 0.64, curveSegments: 20, bevelEnabled: false }),
    mat(0xf0e9dd)
  );
  wall.position.z = 0.16;
  wall.castShadow = wall.receiveShadow = true;
  b.add(wall);
  letters(b, 0, 3.918, 0.809, w * 0.697, 0.657, 'S’ A I M E', '#51473b', 0.73);
  palm(b, -0.37, -1.234);
  for (const s of [-1, 1]) {
    box(b, s * 0.86, 0.511, -1.224, 1.128, 0.094, 0.421, 0xbca27a);
    for (const t of [-1, 1]) box(b, s * 0.86 + t * 0.39, 0.292, -1.224, 0.037, 0.46, 0.383, ivory);
  }
  for (let j = 0; j < 3; j++)
    box(b, 0, 0.079 + 0.028 * j, 1.244 - j * 0.238, w * 0.722, 0.075, 0.247, 0xb4aa98);
  for (let j = 0; j < 9; j++) box(b, 0, 10.527 + j * 0.13, 0.339, w - 0.29, 0.07, 0.336, ivory);
}
function stripedStop(b, x) {
  const p = group(b, x, 0, 1.361);
  cyl(p, 0, 1.297, 0, 0.033, 0.043, 2.533, steel);
  cyl(p, 0, 2.358, 0, 0.423, 0.423, 0.063, 0xb12427, 28).rotation.x = PI / 2;
  cyl(p, 0, 2.358, 0.039, 0.339, 0.339, 0.031, ivory, 28).rotation.x = PI / 2;
  letters(p, 0, 2.352, 0.057, 0.508, 0.546, '停', '#292932', 0.849);
  box(p, 0, 2.347, 0.077, 0.758, 0.052, 0.014, 0xba2223).rotation.z = -0.831;
  box(p, 0, 1.639, 0, 0.358, 0.607, 0.05, ivory);
  for (let j = 0; j < 3; j++)
    letters(p, 0, 1.813 - j * 0.181, 0.032, 0.29, 0.137, ['人行道', '禁止', '停車'][j], '#29292b', 0.945);
}
function bayShade(b, x, y, z, w, h, glassSet) {
  box(b, x, y, z, w, h, 0.075, coal);
  panel(b, x, y, z + 0.041, w - 0.078, h - 0.058, glassSet[1]);
  for (const t of [-1, 1]) {
    box(b, x + t * 0.481 * w, y, z + 0.154, 0.134, h, 0.346, steel);
    box(b, x, y + t * h * 0.491, z + 0.161, w, 0.078, 0.411, ivory);
  }
  panel(b, x, y + h * 0.395, z + 0.053, w - 0.08, h * 0.155, shadow);
}
function shutter(b, x, y, z, w, h, c) {
  box(b, x, y, z, w, h, 0.16, c);
  for (let q = 0.082; q < h; q += 0.114) box(b, x, y + h / 2 - q, z + 0.096, w, 0.027, 0.041, steel);
}
function restaurant(b, w, { dusk, glassSet }) {
  const timber = withSeed(264, () => mapped(tile('#9c6844', '#43301e75', 3, 9, 26), 1.56, 1));
  for (let i = 0; i < 3; i++) {
    const y = 5.657 + i * 3.29;
    bayShade(b, 0, y, 0.84, w - 0.34, 2.647, glassSet);
    for (const side of [-1, 1]) box(b, side * w * 0.286, y, 1.015, 0.137, 2.654, 0.163, ivory);
    box(b, 0, y + 1.526, 1.012, w, 0.748, 0.361, ivory);
  }
  box(b, 0, 3.746, 1.008, w, 1.346, 0.373, timber);
  box(b, 0, 3.052, 1.078, w, 0.126, 0.512, 0x9e302b);
  letters(b, -w * 0.296, 3.757, 1.206, w * 0.345, 1.053, '漢 堡 王', '#fff6e7', 0.61);
  letters(b, w * 0.209, 3.746, 1.206, w * 0.498, 0.693, 'BURGER KING', '#fff6e7', 0.719);
  letters(b, 0.351, 7.283, 1.208, w * 0.872, 0.655, 'FLAME GRILLING SINCE 1954', '#f1ece1');
  const disk = dusk(
    canvas(256, 256, (c) => {
      c.fillStyle = '#eee6d4';
      c.beginPath();
      c.arc(128, 128, 126, 0, 2 * PI);
      c.fill();
      c.fillStyle = '#d38a32';
      c.beginPath();
      c.ellipse(128, 128, 100, 98, -0.13, 0, 2 * PI);
      c.fill();
      c.fillStyle = '#fff1d6';
      c.fillRect(28, 83, 200, 95);
      c.font = '900 48px Arial';
      c.textAlign = 'center';
      c.fillStyle = '#992721';
      c.fillText('BURGER', 128, 125, 191);
      c.fillText('KING', 128, 171);
    })
  );
  disk.transparent = true;
  disk.alphaTest = 0.55;
  for (const s of [-1, 1]) {
    cyl(b, -w * 0.077, 3.75, 1.245, 0.559, 0.559, 0.135, steel, 24).rotation.x = PI / 2;
    const f = group(b, -w * 0.426, 7.229, 1.85, (s * PI) / 2);
    panel(f, 0, 0, 0.111, 1.42, 1.42, disk);
  }
  cyl(b, -w * 0.426, 7.229, 1.85, 0.717, 0.717, 0.199, steel, 24).rotation.z = PI / 2;
  panel(b, -w * 0.077, 3.75, 1.32, 1.096, 1.096, disk);
  panel(
    b,
    -w * 0.253,
    2.612,
    1.18,
    w * 0.438,
    0.661,
    label('經典火烤    限時供應', '#ffddae', '#993520', 6, { width: 512, sub: 'BURGER  KING' })
  );
}
function rental(b, w, { glassSet, marquee }) {
  for (let i = 0; i < 3; i++) {
    const y = 5.371 + i * 3.21;
    box(b, 0, y, 1.183, w, 3.213, 0.246, 0xe0dbcd);
    for (let j = -3; j <= 3; j++) panel(b, (j * (w - 0.49)) / 7, y, 1.316, w / 7 - 0.174, 1.714, glassSet[2]);
  }
  for (const s of [-1, 0, 1]) box(b, s * (w / 2 - 0.282), 1.579, -0.32, 0.516, 3.044, 0.835, 0xa3523a);
  box(b, 0, 3.276, 0.296, w, 0.496, 1.37, 0x944d3c);
  marquee(
    b,
    0,
    4.14,
    1.452,
    w - 0.269,
    1.399,
    '租    金 店 面 出 租    租',
    '#ffdb84',
    '#952f24',
    '三 民 路 三 段'
  );
  marquee(b, 0.822, 9.689, 1.438, 4.652, 4.301, '店 面 出 租', '#f3e0bb', '#9c4438', 'FOR  RENT');
  for (const s of [-1, 1]) {
    shutter(b, s * w * 0.244, 1.543, -3.639, w * 0.429, 2.891, 0x383637);
    for (const t of [-1, 1])
      beam(
        b,
        V(s * w * 0.244 - t * 1.89, 0.143, -3.506),
        V(s * w * 0.244 + t * 1.89, 2.966, -3.506),
        0.021,
        steel
      );
    letters(b, s * w * 0.244, 1.513, -3.463, 1.068, 0.472, '出租', '#f9da62');
  }
}
function station(b, w, { glassSet, marquee }) {
  box(b, 0, 8.347, 1.045, w, 10.672, 0.456, brick);
  for (const i of [0, 1, 2]) {
    const y = 5.551 + i * 3.368;
    for (const t of [-1, 0, 1]) {
      const x = t * w * 0.321;
      box(b, x, y, 1.275, w * 0.253, 1.86, 0.083, coal);
      panel(b, x, y, 1.321, w * 0.248, 1.809, glassSet[3]);
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = ((i - 1.5) * (w - 0.48)) / 3;
    box(b, x, 8.311, 1.483, 0.312, 10.6, 0.443, ivory);
    box(b, x, 1.559, -0.235, 0.653, 3.044, 0.796, brick);
  }
  const u = 0;
  marquee(
    b,
    u,
    3.972,
    1.667,
    w * 0.65,
    1.381,
    '育 才 派 出 所     110',
    '#1a6599',
    '#fffae8',
    'Yucai Police Station'
  );
  letters(b, u, 6.157, 1.792, w * 0.52, 0.672, '育 才 派 出 所', '#e2c674');
  box(b, u, 3.013, 1.723, w * 0.428, 0.349, 0.271, coal);
  for (let i = 0; i < 4; i++) box(b, u, 0.125 + i * 0.104, -2.99 - i * 0.218, 2.96, 0.122, 0.226, 0x857e75);
  for (const side of [-1, 1]) box(b, u + side * 1.214, 1.433, -3.953, 0.991, 2.621, 0.119, 0x4f403b);
}
export function opposite(b, w, i, tools) {
  const { marquee, glassSet, blade } = tools;
  if (i === 1) {
    marquee(b, 0, 3.998, 0.653, w, 1.616, '年 青 人 眼 鏡', '#efbe33', '#233363');
    marquee(b, 0, 2.874, 0.715, w - 0.879, 0.636, '眼鏡專賣', '#cc527e', '#ffcc32');
    stripedStop(b, -w * 0.437);
  }
  if (i === 3 || i === 4) {
    const light = i === 4;
    box(b, 0, 5.62, 1.034, w, 5.462, 0.611, light ? 0xeee7de : 0x323131);
    marquee(
      b,
      0,
      3.99,
      1.396,
      w - 0.19,
      1.655,
      light ? 'LO GUSTA' : 'QUEEN SHOP',
      light ? '#eee7de' : '#292829',
      light ? '#292826' : '#f3ebdb'
    );
    if (!light) bayShade(b, 0, 6.565, 1.471, w - 0.6, 2.463, glassSet);
  }
  if (i === 5) {
    box(b, 0, 5.756, 1.189, w, 5.281, 0.544, 0x4f5b56);
    bayShade(b, 0, 6.513, 1.513, w - 0.252, 2.83, glassSet);
    marquee(b, 0, 4.023, 1.752, w - 0.05, 1.854, '圖書文具百貨廣場', '#16584e', '#fcfaf5');
    marquee(b, 0, 2.714, 0.714, w * 0.518, 0.584, '文具　書籍　生活百貨', '#ba4736', '#f5dfbb');
  }
  if (i === 10) marquee(b, 0, 3.913, 0.672, w, 1.426, 'OSMAR', '#e6e0df', '#825c62');
  if (i === 8) {
    marquee(b, 0, 3.735, 0.586, w - 0.137, 1.391, '崩潰潮玩', '#eee7de', '#2d2b34', 'COLLAPSE  TOYS');
    for (let j = -3; j <= 3; j++) {
      const u = j * 0.777;
      for (let k = 0; k < 4; k++) {
        box(
          b,
          u,
          0.364 + k * 0.54,
          -3.33,
          0.714,
          0.51,
          0.711,
          [0x93a948, 0xe9793f, 0x418d91, 0xfabb4e][(k + j + 4) % 4]
        );
        box(b, u, 0.384 + k * 0.54, -2.967, 0.49, 0.254, 0.036, ivory);
      }
    }
  }
  if (i === 9 || i === 11) {
    box(b, 0, 5.414, 1.182, w, 4.387, 0.575, ivory);
    if (i === 9) marquee(b, 0, 4.161, 1.606, w - 0.12, 1.462, 'CONI', '#efebe9', '#21212a');
    else {
      letters(b, 0, 7.013, 1.484, w * 0.829, 0.807, '2nd STREET', '#be3b32');
      bayShade(b, 0, 4.839, 1.526, w * 0.873, 2.71, glassSet);
      letters(b, 0, 2.59, 0.037, w * 0.72, 0.653, 'BUY  &  SELL', '#842728');
    }
  }
  if (i === 20) {
    arch(b, w);
    stripedStop(b, w * 0.419);
  }
  if (i === 21) restaurant(b, w, tools);
  if (i === 22) rental(b, w, tools);
  if (i === 23) {
    box(b, 0, 8.45, 0.946, w, 10.658, 0.835, brick);
    for (const t of [-1, 1]) box(b, t * (w / 2 - 0.256), 7.118, 1.431, 0.304, 13.369, 0.37, ivory);
    const f = group(b, w * 0.5, 7.814, -4.521, PI / 2);
    for (const [j, ch] of [...'POLICE'].entries())
      letters(f, 0, 3.918 - 1.41 * j, 0.178, 1.782, 1.349, ch, '#f4d18c', 0.808);
    blade(b, w * 0.32, 4.016, 'POLICE', '#174476', '#e9e5cc', 0.842, 2.017);
  }
  if (i === 26) {
    box(b, 0, 4.457, 1.106, w, 2.617, 0.527, ivory);
    letters(b, 0, 4.102, 1.389, w - 0.38, 0.92, 'SEXY IN SHAPE', '#383635');
    marquee(b, 0, 6.737, 0.801, w - 0.122, 1.113, 'Holiday  KTV', '#e3893f', '#251e1d');
    blade(b, -w * 0.427, 9.38, 'Holiday', '#ea8836', '#272126', 1.319, 6.322);
  }
  if (i === 27) marquee(b, 0, 3.775, 0.522, w, 1.33, 'OLENS', '#ede2df', '#4a3138');
  if (i === 28) {
    box(b, 0, 3.762, 0.772, w, 1.426, 0.396, ivory);
    for (const x of [-0.83, 0.46, 1.756]) cyl(b, x, 3.696, 1.31, 0.029, 0.032, 7.33, steel);
    for (let k = 0; k < 5; k++) box(b, 0.421, 0.513 + k * 1.536, 1.335, 2.72, 0.063, 0.081, steel);
  }
  if (i === 29) {
    marquee(b, 0, 3.826, 0.541, w, 1.561, 'Dr. Martens', '#262634', '#f4db92');
    marquee(b, 0, 7.183, 0.748, w - 0.21, 1.301, 'trippen', '#f0ece5', '#555559', 'MADE IN GERMANY');
  }
  if (i === 31) {
    box(b, 0, 1.483, -3.782, w - 0.609, 2.887, 0.194, 0x392f2a);
    for (let j = -2; j <= 2; j++) {
      panel(b, j * 1.201, 1.51, -3.671, 1.164, 2.631, glassSet[1]);
      box(b, j * 1.201 + 0.566, 1.513, -3.622, 0.047, 2.635, 0.051, 0xc9ba92);
    }
    letters(b, 0, 2.643, -3.551, 2.153, 0.392, '中 華 郵 政', '#d8e0bf');

    marquee(b, 0, 3.736, 0.708, w - 0.079, 1.266, '郵 局     POST', '#117c4b', '#eaf6db');
    marquee(b, -w * 0.283, 3.736, 0.888, w * 0.394, 1.266, '郵 局', '#edeadf', '#1c774b');
    for (let i = 0; i < 3; i++) {
      const y = 6.137 + i * 3.144;
      for (let j = -1; j <= 1; j++) {
        box(b, j * w * 0.319, y, 0.912, 0.207, 3.489, 0.481, 0xbba883);
        for (let k = -5; k <= 5; k++) box(b, j * w * 0.301 + k * 0.17, y, 0.682, 0.025, 1.951, 0.044, ivory);
        box(b, j * w * 0.306, y - 0.266, 0.721, 2.084, 0.055, 0.058, ivory);
      }
    }
    for (const t of [-1, 1]) {
      const c = group(b, t * 0.778, 0, 1.944),
        paint = t > 0 ? 0xb9312e : 0x147548;
      cyl(c, 0, 0.44, 0, 0.089, 0.112, 0.873, paint);
      box(c, 0, 1.129, 0, 0.55, 0.784, 0.462, paint);
      box(c, 0, 1.513, 0, 0.603, 0.083, 0.504, paint);
      box(c, 0, 1.272, 0.243, 0.392, 0.059, 0.039, coal);
      letters(c, 0, 1.082, 0.244, 0.443, 0.166, 'POST');
      blob(c, 0, 0, 1.044, 1.136, 0.76, 0.1);
    }
  }
  if (i === 32) {
    const span = w * 0.64;
    box(b, 0.174 * w, 4.167, 0.763, span, 2.02, 0.497, ivory);
    marquee(b, 0.174 * w, 4.132, 1.065, span * 0.762, 1.345, 'Roots', '#263331', '#efe8df');
    marquee(
      b,
      0.174 * w,
      6.427,
      0.881,
      span,
      2.512,
      'Roots.  A world',
      '#3b4949',
      '#eee8de',
      'of quality awaits.'
    );
    marquee(b, -w * 0.327, 3.832, 0.72, w * 0.337, 1.734, '8 德司', '#cd9689', '#562e2a', 'Brothers');
    for (const t of [-1, 1])
      box(b, 0.174 * w + t * (span / 2 - 0.246), 1.56, -0.392, 0.536, 3.086, 0.611, ivory);
  }
  if (i === 33) {
    marquee(b, 0, 3.75, 0.433, w, 1.382, 'gogoro', '#f3f0ee', '#233a47');
    box(b, 0, 6.618, 0.696, w, 4.159, 0.242, coal);
    const ad = canvas(920, 280, (c, W, H) => {
      const sky = c.createLinearGradient(0, 0, W, H);
      sky.addColorStop(0, '#2f404c');
      sky.addColorStop(1, '#989695');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 20; i++) {
        c.fillStyle = i % 3 === 0 ? '#ccd4d91a' : '#2a242f22';
        c.fillRect(i * 49, 0, 25, 220);
      }
      c.fillStyle = '#303234';
      c.fillRect(0, 221, W, 59);
      c.fillStyle = '#ffffff';
      c.font = 'bold 27px Arial';
      c.fillText('gogoro', 53, 57);
      c.font = 'italic bold 78px Arial';
      c.fillText('EZZY', 84, 139);
      c.fillStyle = '#d5da77';
      c.font = 'bold 48px Arial';
      c.fillText('GO Easy!', 68, 203);
      for (const x of [535, 747]) {
        c.fillStyle = '#181c1d';
        c.beginPath();
        c.arc(x, 206, 48, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#59636c';
        c.beginPath();
        c.arc(x, 206, 23, 0, Math.PI * 2);
        c.fill();
      }
      c.save();
      c.translate(523, 164);
      c.rotate(-0.78);
      c.fillStyle = '#bacc42';
      c.fillRect(0, -31, 134, 40);
      c.restore();
      c.fillStyle = '#bacc42';
      c.beginPath();
      c.ellipse(698, 153, 93, 49, -0.17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#252529';
      c.fillRect(648, 101, 128, 16);
      c.fillRect(544, 59, 78, 13);
      c.fillRect(566, 175, 154, 18);
      grain(c, W, H, 24);
    });
    panel(b, 0, 6.618, 0.823, w - 0.114, 4.03, mapped(ad));
  }
  if (i === 34) {
    marquee(b, 0, 3.739, 0.597, w, 1.327, '美爾頓   證照檢定', '#203686', '#eae9e2', 'LANGUAGE CENTER');
    marquee(b, 0, 6.989, 0.599, w, 1.213, '地球村美日韓語', '#ede6d5', '#253878');
    blade(b, w * 0.429, 6.017, '地球村美日韓語', '#e9e3cf', '#244398', 1.185, 6.795);
  }
  if (i === 24) station(b, w, tools);
  if (i === 12) {
    box(b, 0, 6.341, 1.216, w, 6.557, 0.492, 0xe2ddd9);
    bayShade(b, 0, 5.15, 1.52, w * 0.805, 2.337, glassSet);
    for (const s of [-1, 1]) {
      box(b, s * w * 0.45, 1.568, -0.291, w * 0.092, 3.083, 0.787, ivory);
      for (let q = 0; q < 12; q++)
        box(b, s * w * 0.35 - q * s * 0.097, 5.143, 1.61, 0.081, 2.202, 0.087, 0xa6aeab);
    }
    letters(b, w * 0.262, 6.809, 1.485, 2.229, 0.541, 'D+AF', '#e6dbc6');
    stripedStop(b, -w * 0.426);
  }
  if (i === 13) {
    box(b, 0, 6.68, 1.05, w, 7.07, 0.93, ribs);
    for (const s of [-1, 1]) bayShade(b, w * 0.255 * s, 5.039, 1.529, w * 0.35, 1.913, glassSet);
    letters(b, 0, 8.253, 1.524, w * 0.497, 0.697, 'ONE BOY');
    letters(b, 0, 9.065, 1.525, 1.68, 1.085, 'OB');
    box(b, 0, 1.57, -0.32, 1.024, 3.095, 0.82, steel);
  }
  if (i === 14) {
    box(b, 0, 3.695, 1.062, w * 0.998, 1.339, 0.511, ivory);
    marquee(b, 0, 3.709, 1.385, w * 0.59, 0.878, 'innisfree', '#3b9287', '#212523');
    const leaf = withSeed(281, () =>
      mapped(
        canvas(512, 352, (c, W, H) => {
          c.fillStyle = '#30493f';
          c.fillRect(0, 0, W, H);
          for (let j = 0; j < 4400; j++) {
            const x = rand(0, W),
              y = rand(0, H);
            c.fillStyle = y < 0.4 * x || y > 151 + x * 0.23 ? '#85ae806c' : '#4a76604d';
            c.fillRect(x, y, rand(1, 10), rand(2, 9));
          }
          c.font = 'italic 19px Arial';
          c.fillStyle = '#dbe8d7';
          c.fillText('Natural benefits from JEJU', 147, 289);
          grain(c, W, H, 26);
        })
      )
    );
    box(b, 0, 7.414, 1.176, w, 6.059, 0.428, coal);
    panel(b, 0, 7.414, 1.399, w * 0.98, 5.954, leaf);
    for (const s of [-1, 1]) box(b, s * (w * 0.5 - 0.345), 1.51, -0.302, 0.52, 2.998, 0.713, 0x197652);
    box(b, 0, 2.902, -1.998, w * 0.96, 0.113, 4.089, 0x197652);
    letters(b, 0, 2.454, -3.951, w * 0.53, 0.69, 'innisfree', '#c5d9bc');
  }
  if (i === 25) {
    box(b, 0, 10.921, 1.088, w, 15.38, 0.563, 0x52575a);
    for (let k = 0; k < 4; k++) bayShade(b, 0, 5.539 + 3.305 * k, 1.402, w - 0.951, 2.475, glassSet);
    marquee(b, 0, 3.627, 1.698, w - 0.12, 0.823, '兆基屋管', '#c67742', '#fff8df');
    blade(group(b, 0, 0, 1.378), w * 0.383, 8.664, '兆基屋管', '#ca7446', '#fff8ef', 1.403, 8.23);
  }
}
export function arcadeDetail(b, w, i, back) {
  // A darker ceiling band and recessed door jambs give the path a legible edge.
  box(b, 0, 2.94, -0.362, w - 0.044, 0.162, 0.398, 0x6c665e);
  for (const t of [-1, 1]) {
    const px = t * (w / 2 - 0.228);
    box(b, px, 1.565, -back + 0.127, 0.28, 2.945, 0.419, i % 2 ? steel : ivory);
    box(b, px, 2.83, -back * 0.5, 0.119, 0.124, back - 0.116, coal);
    blob(b, px, -0.37, 1.88, 2.307, 0.719, 0.096);
  }
  const pane = group(b, 0, 0, -back + 0.289);
  if (![12, 14, 15, 16, 17, 19, 22, 24].includes(i)) {
    const u = Math.min(1.091, w * 0.23);
    panel(pane, 0, 1.469, 0.039, 2 * u, 2.688, solidGlass);
    for (const side of [-1, 1]) {
      box(pane, u * side, 1.469, 0.083, 0.051, 2.761, 0.064, steel);
      box(pane, 0.089 * side, 1.247, 0.128, 0.028, 0.567, 0.05, ivory);
    }
    box(pane, 0, 2.804, 0.084, 2 * u, 0.067, 0.078, steel);
    box(pane, 0, 0.147, 0.084, 2 * u, 0.062, 0.127, steel);
  }
  if (i === 18) {
    shutter(b, 0, 2.577, -3.298, w - 0.792, 0.777, 0xb9a88d);
    for (const s of [-1, 1]) box(b, s * 0.833, 2.125, -3.219, 1.121, 0.048, 0.158, glow);
  }
  if (i === 19) {
    for (const s of [-1, 1]) {
      const x = s * w * 0.317;
      for (let k = 0; k < 25; k++)
        box(
          b,
          x,
          2.727,
          -2.288 + k * 0.069,
          2.484,
          0.104,
          0.07,
          k % 3 === 0 ? 0x326381 : 0xe0d5bf
        ).rotation.z = s * 0.106;
      for (let k = 0; k < 8; k++) {
        const u = x + (k - 4) * 0.206;
        box(b, u, 0.794, -2.934, 0.182, 1.322, 0.113, ivory).rotation.x = 0.104;
        box(b, u, 1.266, -2.838, 0.179, 0.111, 0.046, [0x985433, 0x456480, 0x885345][k % 3]);
      }
    }
  }
}

// Sign boxes at the market are not at the same depth or height as the
// sidewalk. Keep mobile stock behind a continuous central passage.
export function marketDetail(f, w, title, type, { marquee, ac }, block) {
  const edge = w / 2;
  if (title === 'CALME D’OR') {
    box(f, 0, 5.299, 0.617, w - 0.034, 4.655, 0.202, 0xc49593);
    letters(f, 0, 5.109, 0.727, w - 0.133, 0.691, title, '#483440');
    shutter(f, w * 0.097, 1.398, -0.331, w * 0.694, 2.53, 0x844c42);
    block(0.097 * w, -0.331, 0.694 * w, 0.19, 2.65);
  }
  if (type === 'entry') {
    box(f, 0, 1.517, 0.094, w - 0.218, 2.96, 0.13, 0x272322);
    for (let i = 0; i < 5; i++)
      box(f, 0, 0.171 + i * 0.118, 1.099 - i * 0.214, w - 0.48, 0.224, 0.225, 0x7b7472);
    for (const t of [-1, 1]) {
      beam(f, V(t * (edge - 0.32), 1.016, 1.18), V(t * (edge - 0.32), 1.632, 0.109), 0.026, ivory);
      box(f, t * (edge - 0.32), 0.61, 1.087, 0.041, 0.918, 0.041, steel);
    }
    block(0, 0.578, w - 0.451, 1.17, 0.779);
  }
  if (title === '七盞茶') {
    box(f, 0, 3.821, 0.677, w - 0.258, 1.467, 0.297, 0x233763);
    box(f, 0, 3.807, 0.833, w - 0.544, 1.154, 0.047, 0x193261);
    letters(f, w * 0.247, 3.917, 0.869, w * 0.251, 0.648, '七 盞 茶', '#e6c382');
    letters(f, w * 0.247, 3.518, 0.869, w * 0.251, 0.202, 'TAIWAN SEVEN TEA', '#efd293');
    letters(f, -w * 0.244, 3.867, 0.869, w * 0.257, 0.451, 'Handmade Tea', '#edd199');
    cyl(f, 0, 3.818, 0.886, 0.457, 0.457, 0.038, 0xc49b67, 24).rotation.x = PI / 2;
    cyl(f, 0, 3.818, 0.913, 0.413, 0.413, 0.026, 0x18356c, 24).rotation.x = PI / 2;
    letters(f, 0, 3.835, 0.934, 0.629, 0.803, '7', '#ecc982', 0.866);
    for (let j = 0; j < 3; j++) ac(f, -1.284 + j * 1.17, 5.728, 0.677);
    for (let j = 0; j < 5; j++)
      box(f, (j - 2) * 1.184, 4.655, 1.134, 0.279, 0.087, 0.431, steel).rotation.x = -0.312;
    box(f, 0, 4.65, 0.683, w - 0.44, 0.07, 1.442, steel);
  }
  if (type === 'capsules') {
    const u = -w * 0.397;
    const c = group(f, u, 0, 1.71, -PI / 2);
    cyl(c, 0, 4.681, 0, 0.772, 0.772, 0.205, 0xc4a151, 30).rotation.x = PI / 2;
    for (const face of [0, PI])
      letters(group(c, 0, 4.666, 0, face), 0, 0, 0.108, 1.26, 0.592, '東西牆', '#292936');
    box(c, -0.911, 4.691, -0.02, 1.458, 0.086, 0.102, steel);
    shutter(f, 0, 1.541, -0.616, w - 0.388, 2.853, 0x45403f);
    for (const dx of [-2.26, -0.906, 0.906, 2.26]) {
      const rack = group(f, dx, 0, 0.46);
      for (const j of [0, 1, 2]) {
        const y = 0.387 + 0.589 * j;
        box(rack, 0, y, 0, 0.818, 0.587, 0.824, 0xb1b43c);
        box(rack, 0, y + 0.082, 0.422, 0.756, 0.355, 0.046, 0x536168);
        for (let k = 0; k < 5; k++)
          ball(
            rack,
            (k - 2) * 0.132,
            y + 0.028 + (k % 2) * 0.102,
            0.449,
            0.068,
            0.079,
            0.059,
            [0xead44c, 0xf2ece9, 0xab5055, 0x69b7b5][(j + k) % 4],
            5
          );
        cyl(rack, 0.168, y - 0.179, 0.421, 0.077, 0.077, 0.053, ivory, 8).rotation.x = PI / 2;
        box(rack, -0.151, y - 0.188, 0.418, 0.205, 0.088, 0.028, coal);
      }
      block(dx, 0.46, 0.859, 0.872, 1.86);
    }
  }
  if (type === 'cloud') {
    box(f, 0, 3.598, 0.447, w, 1.259, 0.377, 0x234d91);
    for (let j = -3; j <= 3; j++) {
      const x = j * w * 0.138;
      for (let k = -1; k <= 1; k++)
        ball(f, x + 0.108 * k, 3.647 - 0.067 * Math.abs(k), 0.633, 0.14, 0.133, 0.063, ivory, 6);
    }
    marquee(f, 0, 2.516, 0.61, w * 0.774, 0.758, '拍   貼', '#bcd9ef', '#163b70');
    for (const s of [-1, 1]) {
      const x = s * w * 0.341;
      box(f, x, 1.185, 0.261, 1.069, 2.179, 0.986, s > 0 ? 0x507aa4 : 0x679044);
      box(f, x, 1.518, 0.771, 0.867, 0.879, 0.069, 0x243a49);
      box(f, x, 1.519, 0.811, 0.783, 0.798, 0.052, 0x9ec4cc);
      box(f, x, 0.822, 0.766, 0.611, 0.143, 0.032, coal);
      block(x, 0.262, 1.08, 1.032, 2.217);
    }
  }
  if (type === 'fruit' || type === 'juice') {
    const cart = group(f, 0, 0, 0.674);
    box(cart, 0, 0.608, 0, w - 0.653, 1.063, 0.896, ivory);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) {
        ball(
          cart,
          (i - 4.5) * (w - 0.92) * 0.093,
          1.146 + j * 0.083,
          0.347 - j * 0.207,
          0.094,
          0.101,
          0.094,
          [0xf8d35d, 0xd67e33, 0xbf562e, 0x769a3c][i % 4],
          6
        );
      }
    for (const t of [-1, 1]) box(cart, t * (edge - 0.379), 1.779, 0.362, 0.069, 1.503, 0.069, steel);
    marquee(
      cart,
      0,
      2.314,
      0.357,
      w - 0.52,
      0.61,
      type === 'fruit' ? '新 鮮 水 果' : '小 森 檸',
      '#ece1b8',
      '#40783b'
    );
    block(0, 0.674, w - 0.633, 0.92, 2.61);
  }
  if (type === 'shutter') {
    shutter(f, -w * 0.172, 1.456, 0.017, w * 0.471, 2.717, 0x686650);
    marquee(f, 0, 5.824, 0.583, w - 0.134, 2.516, 'AIR SPACE', '#e2bdbc', '#956e81');
    block(-w * 0.172, 0.036, w * 0.471, 0.199, 2.718);
  }
  if (type === 'bags') {
    box(f, 0, 4.172, 0.39, w - 0.06, 2.352, 1.003, 0xe5e1db);
    letters(f, w * 0.181, 4.086, 0.908, w * 0.219, 0.531, 'ROBINMAY', '#8a7358', 0.71);
    const corner = group(f, -edge + 0.043, 0, 0, -PI / 2);
    // Local negative X runs back along the cross street, away from traffic.
    box(corner, -3.144, 4.172, 0, 6.367, 2.352, 0.629, 0xe5e1db);
    letters(corner, -2.14, 4.11, 0.33, 2.809, 0.563, 'ROBINMAY', '#8a7358', 0.73);
    for (const t of [-1, 1]) {
      panel(corner, -3.194 + t * 1.53, 1.542, 0.094, 2.866, 2.94, solidGlass);
      box(corner, -3.194 + t * 1.53, 1.538, 0.013, 2.865, 2.946, 0.135, 0x655751);
      box(corner, -3.194 + t * 1.53, 1.48, 0.143, 0.061, 2.781, 0.061, steel);
    }
    cyl(f, -edge + 0.617, 4.171, 0.182, 0.72, 0.72, 2.344, 0xe5e1db, 20);
    for (const s of [-1, 1]) {
      const u = s * w * 0.232;
      box(f, u, 1.568, 0.013, 1.681, 3.015, 0.883, 0x988477);
      letters(f, u, 1.764, 0.469, 1.028, 0.97, 'R/M', '#e4d5c6');
      block(u, 0, 1.716, 0.913, 3.09);
      shutter(f, u + 1.912, 1.512, -0.477, 1.956, 2.89, 0x453e39);
      block(u + 1.912, -0.477, 1.951, 0.197, 2.908);
    }
    for (let j = -4; j < 5; j++) box(f, j * 1.594, 3.019, 0.61, 0.204, 0.063, 0.173, glow);
  }
  if (title === '年青人眼鏡') {
    marquee(f, -w * 0.394, 3.857, 0.587, 1.289, 1.099, 'Y m', '#263870', '#efc846', 'Young Man');
    box(f, 0, 2.951, 1.241, w - 0.085, 0.203, 0.746, 0x273971);
    marquee(f, 0, 2.429, 1.311, w - 0.243, 0.751, 'C A R I N    •    EYEWEAR', '#535572', '#fff6ea');
    for (const j of [-1, 1]) box(f, w * 0.367 * j, 4.876, 0.671, 0.633, 0.194, 0.221, steel);
  }
  if (title === 'PLAN.B STUDIO' || title === '#CACO' || title === 'PATH OF MOON') {
    const pale = title === '#CACO';
    const ink = pale ? 0xd6cfc0 : 0x27272b;
    box(f, 0, 3.862, 0.574, w - 0.112, 1.516, 0.191, ink);
    if (title === 'PLAN.B STUDIO')
      for (let i = 0; i < 19; i++) box(f, 0, 3.201 + i * 0.074, 0.687, w - 0.138, 0.026, 0.046, 0x3e3b3b);
    letters(f, 0, 3.936, 0.742, w * 0.877, 0.782, title, pale ? '#d69c4f' : '#ece8dc', 0.678);
    if (!pale)
      letters(f, 0, 3.506, 0.758, w * 0.438, 0.267, title === 'PATH OF MOON' ? '迎 月 小 舖' : 'men    X');
    if (title === 'PATH OF MOON')
      marquee(f, 0, 2.549, 1.558, w - 0.496, 0.627, '即日起買1送1', '#416791', '#f9dfb3');
    for (const t of [-1, 1]) {
      box(f, t * (edge - 0.209), 1.569, 0, 0.317, 3.037, 0.433, ink);
      box(f, t * edge * 0.61, 4.838, 0.911, 0.286, 0.173, 0.217, coal).rotation.x = -0.346;
    }
  }
  if (title === '婷 姐 內 衣') letters(f, 0, 3.449, 0.469, w * 0.491, 0.306, 'TINGBRA', '#654b38', 0.69);
  if (type === 'grill') {
    for (const s of [-1, 1]) {
      box(f, s * (edge - 0.18), 1.561, 0.22, 0.341, 2.98, 0.563, brick);
    }
    if (title === '精緻雞爪凍') {
      box(f, 0, 3.879, 0.559, w - 0.103, 1.478, 0.429, 0xe8c489);
      [...title].forEach((ch, i) => {
        const x = (i - 2) * w * 0.177;
        cyl(f, x, 3.857, 0.794, 0.57, 0.57, 0.074, 0xb8513c, 20).rotation.x = PI / 2;
        letters(f, x, 3.875, 0.841, 1.208, 1.167, ch, '#262025', 0.801);
      });
    }
    for (const t of [-1, 0, 1]) {
      const x = t * w * 0.288;
      box(f, x, 0.562, 1.011, w * 0.275, 0.991, 0.812, 0x804732);
      box(f, x, 1.063, 1.011, w * 0.28, 0.068, 0.839, steel);
      for (const j of [-1, 0, 1]) cyl(f, x + j * 0.351, 1.127, 1.08, 0.163, 0.142, 0.056, 0xb97746, 9);
      for (const k of [-1, 1]) box(f, x + k * w * 0.126, 1.705, 1.251, 0.049, 1.272, 0.053, steel);
      box(f, x, 2.334, 1.031, w * 0.278, 0.163, 0.937, 0x254687).rotation.x = 0.229;
    }
    block(0, 1.01, w * 0.859, 0.871, 2.46);
  }
  if (type === 'tea' || type === 'apparel' || type === 'grill' || type === 'optic') {
    for (let j = -2; j <= 2; j++) box(f, j * w * 0.167, 2.724, 0.362, 0.187, 0.071, 0.14, glow);
  }
  if (title === 'OB 嚴選') {
    for (let j = -1; j <= 1; j++) {
      for (const s of [-1, 1]) box(f, j * 1.246 + s * 0.383, 0.285, 1.13, 0.067, 0.426, 0.069, ivory);
      box(f, j * 1.246, 0.487, 1.13, 0.828, 0.067, 0.067, ivory);
      block(j * 1.246, 1.13, 0.827, 0.084, 0.518);
    }
  }
}
