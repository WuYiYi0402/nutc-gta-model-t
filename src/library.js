import { cutStairs } from './stairModels.js';
import { libraryGround } from './groundHalls.js';
import {
  PI,
  group,
  box,
  panel,
  flat,
  label,
  mat,
  canvas,
  mapped,
  tile,
  grain,
  pick,
  rand,
  bake,
} from './kit.js';
import { libraryPlan as plan } from './layout.js';
import { lights, litGlass } from './scenery.js';
const floorTile = tile('#dfddd1', '#8c898566', 10, 10, 13);
const ceilingTile = tile('#f7f5ef', '#bdb7b388', 8, 8, 9);
const books = mat(0xffffff, {
  map: canvas(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#2a2326';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      for (let i = 1; i < w - 26;) {
        const width = Math.floor(rand(6, 19)),
          height = Math.floor(rand(33, 57));
        ctx.fillStyle = pick([
          '#92614b',
          '#645c49',
          '#b7c3a5',
          '#3e796a',
          '#a54532',
          '#d9b571',
          '#456781',
          '#f7f1e6',
        ]);
        ctx.fillRect(i, y + 60 - height, width - 1, height);
        ctx.fillStyle = '#f8f1d3';
        ctx.fillRect(i, y + 50, width - 1, 6);
        ctx.fillStyle = '#222e48a8';
        ctx.fillRect(i + 1, y + 65 - height, width - 3, 2);
        i += width;
      }
      ctx.fillStyle = '#bd9673';
      ctx.fillRect(0, y + 59, w, 5);
    }
    grain(ctx, w, h, 17);
  }),
});
const neutral = 0xeddfcd,
  walnut = 0x966647;
const signs = new Map();
function tag(g, x, y, z, w, h, text, bg = '#2e5755', fg = '#fffae7', yaw = 0) {
  const k = text + bg + w + h;
  if (!signs.has(k))
    signs.set(k, label(text, bg, fg, w / h, { width: text.length < 6 ? 256 : 768, scale: 0.63, glow: 0.32 }));
  panel(g, x, y, z, w, h, signs.get(k), yaw);
}
function booth(g, x, z, id) {
  box(g, x, 1.165, z, 1.51, 2.33, 0.16, 0x514443);
  box(g, x, 1.14, z + 0.084, 1.396, 2.27, 0.058, walnut);
  panel(g, x, 1.63, z + 0.135, 0.763, 0.61, litGlass);
  box(g, x + 0.485, 1.07, z + 0.137, 0.18, 0.06, 0.11, 0xd0c6af);
  tag(g, x, 2.672, z + 0.096, 1.43, 0.42, id);
}
function elevators(g, i, s, z = 22) {
  const b = group(g, s * 16, 0, z, (-s * PI) / 2);
  box(b, 0, 1.95, -3.25, 12, 3.9, 6.5, 0xbeb1a1);
  for (const x of [-2, 2]) {
    box(b, x, 1.32, 0.09, 2.5, 2.64, 0.21, 0x545054);
    for (const j of [-1, 1]) box(b, x + j * 0.545, 1.25, 0.181, 1.074, 2.5, 0.098, 0xa5a9aa);
    tag(b, x, 2.89, 0.108, 0.655, 0.321, String(i) + ' F', '#292f37', '#ffb454');
  }
  box(b, 0, 1.21, 0.089, 0.157, 0.495, 0.042, 0x4b504f);
  box(b, 0, 1.277, 0.121, 0.077, 0.072, 0.036, lights);
  tag(b, 0, 2.45, 0.12, 0.8, 0.88, String(i), '#466666', '#ffedc3');
}
function readingTable(b, x, z) {
  box(b, x, 0.805, z, 3.41, 0.087, 1.178, 0xb98759);
  box(b, x, 0.975, z, 3.4, 0.34, 0.066, 0xd4c7ae);
  for (const s of [-1, 1]) {
    box(b, x + s * 1.53, 0.431, z, 0.082, 0.765, 1.03, 0x755342);
    for (const n of [-1, 1]) {
      box(b, x + n * 0.78, 0.49, z + s * 0.876, 0.56, 0.105, 0.523, 0x3f6467);
      box(b, x + n * 0.78, 0.746, z + s * 1.093, 0.56, 0.64, 0.092, 0x43665f);
      box(b, x + n * 0.78, 0.275, z + s * 0.876, 0.089, 0.481, 0.124, 0x535458);
    }
  }
}
function stacks(b, x, z) {
  box(b, x, 1.05, z, 3.17, 2.08, 0.811, walnut);
  for (const s of [-1, 1]) panel(b, x, 1.07, z + 0.412 * s, 3.04, 1.96, books, s === 1 ? 0 : PI);
}

function libraryLift(g, block, i) {
  const x = i === 1 ? 2 : 0;
  box(g, x, 1.93, 12.36, 5.86, 3.86, 1.71, 0xcbba9e);
  block(x, 12.36, 5.91, 1.96);
  const face = group(g, x, 0, 13.22);
  for (const a of [-1.32, 1.32]) {
    box(face, a, 1.32, 0.012, 2.21, 2.641, 0.128, 0x4d4948);
    for (const k of [-1, 1]) box(face, a + k * 0.486, 1.25, 0.092, 0.955, 2.5, 0.083, 0xb9b9b3);
    tag(face, a, 2.85, 0.103, 0.601, 0.249, i + ' F', '#253634', '#f8bc69');
  }
  box(face, 0, 1.27, 0.095, 0.204, 0.413, 0.081, 0x444344);
  box(face, 0, 1.326, 0.154, 0.061, 0.068, 0.052, lights);
  tag(face, 0, 3.324, 0.06, 5.64, 0.44, '圖書館專用　 1・10・11・12 F', '#294b4b');
}
function computer(g, x, z) {
  box(g, x, 1.079, z, 0.075, 0.5, 0.11, 0x423d3c);
  box(g, x, 1.34, z, 0.865, 0.52, 0.11, 0x383b3f);
  panel(g, x, 1.34, z + 0.067, 0.785, 0.44, litGlass);
  box(g, x, 0.888, z + 0.35, 0.671, 0.055, 0.249, 0x595452);
}
function groundFloor(g, block, solid) {
  libraryGround({ g, block, sign: tag, story: 3.98 });
  // Full-length public passage. The entrance to the reading rooms is on its east side.
  for (const s of [-1, 1]) {
    solid(s * 22.27, 0, 0.46, 56);
    solid(-17.28, s * 27.83, 10.44, 0.33);
    solid(8.22, s * 27.83, 28.56, 0.33);
    elevators(g, 1, -1, 22 * s);
    block(-19.25, 22 * s, 6.63, 12);
    box(g, -9.06, 3.77, s * 22, 0.57, 0.095, 2.49, lights);
    tag(g, -13.74, 2.58, s * 27.62, 2.67, 0.488, '中商大樓  1F', '#405761', '#f7edd9', s > 0 ? PI : 0);
  }
  solid(-4.81, -6.68, 0.304, 42.64);
  solid(-4.81, 24.28, 0.304, 7.44);
  const b = group(g, -4.813, 0, 17.6, -PI / 2);
  const glass = mat(0x95c2bc, { transparent: true, opacity: 0.245, depthWrite: false });
  for (let j = 0; j <= 3; j++) flat(g, -6.27 - j * 2.88, 0.059, 0, 0.388, 55.52, 0x827560);
  for (let j = -9; j <= 9; j++) flat(g, -10.406, 0.061, 2.88 * j, 10.816, 0.288, 0x827560);
  for (const k of [-1, 1]) {
    box(b, 1.03 * k, 3.751, 2.095, 1.227, 0.143, 0.613, 0x77716a);
    for (let j = -2; j <= 2; j++) box(b, 1.03 * k + j * 0.223, 3.671, 2.095, 0.132, 0.037, 0.566, lights);
  }

  for (const s of [-1, 1]) {
    box(b, 3.001 * s, 1.57, 0.199, 1.85, 3.14, 0.096, glass);
    box(b, 1.752 * s, 1.482, 0.317, 0.61, 2.964, 0.063, glass);
    box(b, s * 1.441, 1.503, 0.392, 0.081, 3.012, 0.098, 0xbbbbb5);
    for (const y of [0.21, 0.842, 1.389, 1.971, 2.451, 2.884])
      box(b, 2.695 * s, y, 0.395, 2.543, 0.07, 0.09, 0xb4b3ae);
    box(b, s * 1.79, 1.167, 0.459, 0.636, 0.079, 0.101, 0x383534);
    block(-4.814, 17.6 + s * 1.744, 0.604, 0.666);
    box(b, 4.563 * s, 1.912, 0.293, 1.03, 3.818, 0.683, 0xa49d90);
    for (const y of [0.281, 2.662]) box(b, 4.563 * s, y, 0.647, 1.036, 0.137, 0.059, 0x5d5146);

    block(-4.83, 17.6 + 3.001 * s, 0.46, 1.881);
    for (let j = 0; j < 3; j++) box(b, s * (2.075 + j * 0.92), 1.562, 0.337, 0.104, 3.12, 0.104, 0x96988f);

    box(b, 2.04 * s, 1.96, 0.514, 0.321, 3.92, 0.354, 0xd8762a);
    tag(b, 2.04 * s, 1.67, 0.696, 0.267, 0.349, '↓', '#fffcf2', '#b93022');
    box(b, 1.33 * s, 1.31, -1.331, 0.085, 0.067, 1.21, 0x4a4741);
    box(b, 1.33 * s, 1.12, -1.851, 0.125, 0.531, 0.15, 0x44413a);
    box(b, s * 1.325, 0.469, -1.314, 0.131, 0.938, 1.188, 0x93b0b7);
    block(-3.499, 17.6 + s * 1.325, 0.999, 0.124, 1.05);
  }
  box(b, 0, 3.379, 0.25, 7.93, 0.748, 0.53, 0xe2853c);
  tag(b, 0, 3.39, 0.537, 3.71, 0.643, '圖　書　館　 LIBRARY', '#e2853c', '#2b2524');
  tag(b, 0, 3.39, -0.045, 4.47, 0.51, '出 口　EXIT', '#355b59', '#ffffff', PI);
  tag(g, -4.992, 2.43, 5, 4.052, 0.644, '展示區　 EXHIBITION', '#7a523d', '#fcf5e7', -PI / 2);
  for (let j = 0; j < 5; j++) {
    const z = j * 6.12 - 12.24;
    const xx = j >= 3 ? -20.94 : j % 2 ? -17.99 : -15.99;
    const stand = group(g, xx, 0, z, PI / 2);
    box(stand, 0, 1.32, 0, 2.64, 2.367, 0.203, 0x6c6056);
    box(stand, 0, 0.138, 0, 2.887, 0.276, 0.764, 0x756e62);
    for (const a of [-1, 1])
      tag(
        stand,
        0,
        1.38,
        a * 0.112,
        2.401,
        2.08,
        ['校　史', '三　民', '商　學', '設　計', '資　訊'][j],
        ['#51676a', '#6c7a58', '#984529', '#977a49', '#315566'][j],
        '#efe6d1',
        a === 1 ? 0 : PI
      );
    block(xx, z, 0.816, 2.91, 2.59);
    for (const x of [-18, -9, 2, 11, 19]) box(g, x, 3.769, z, 0.635, 0.102, 2.361, lights);
  }
  libraryLift(g, block, 1);
  solid(8.744, -21.68, 26.37, 12.64);
  solid(8.744, -10.83, 26.37, 9.062, 0xd9c09b);
  booth(g, 8.79, -6.259, '校史室');
  for (const x of [1, 4.9, 12.64, 16.54, 20]) {
    panel(g, x, 1.875, -6.24, 2.894, 1.38, litGlass);
    box(g, x, 1.871, -6.17, 0.079, 1.392, 0.086, 0xd2c3ac);
  }
  for (const x of [-1.46, 4.08, 9.64]) {
    for (const z of [-2.98, 2.82]) {
      readingTable(g, x, z);
      block(x, z, 3.47, 2.39, 1.31);
    }
    stacks(g, x, 8.32);
    block(x, 8.32, 3.21, 0.908, 2.154);
    tag(g, x, 2.244, 8.626, 2.832, 0.333, x < 0 ? '閱報區' : x < 9 ? '新書展示區' : '現期期刊區');
    box(g, x, 2.214, 8.32, 3.17, 0.399, 0.577, walnut);
  }
  for (const z of [1.3, 6.13, 10.96]) {
    readingTable(g, 17.456, z);
    block(17.456, z, 3.51, 2.4, 1.382);
    for (const x of [16.68, 18.23]) computer(g, x, z + 0.11);
  }
  tag(g, 21.986, 2.58, 5.688, 5.4, 0.7, '資訊檢索區', '#436768', '#fff6e4', -PI / 2);
  solid(16.72, 24.917, 10.341, 6.124);
  booth(group(g, 16.66, 0, 21.826, PI), 0, 0, '閱覽典藏組');
  box(g, 3.591, 0.572, 22.967, 12.5, 1.144, 1.745, walnut);
  box(g, 3.591, 1.138, 22.967, 12.696, 0.135, 1.858, 0xe8ccb0);
  block(3.591, 22.967, 12.7, 1.881, 1.25);
  for (const x of [-0.92, 3.48, 7.66]) computer(group(g, x, 0.325, 22.866), 0, 0);
  tag(g, 2.71, 0.63, 22.046, 5.381, 0.55, '借還書櫃檯　 Circulation', '#935633', '#fff4dc', PI);
  tag(g, 3.45, 2.628, 27.611, 8.63, 0.9, '國立臺中科技大學圖書館', '#735442', '#fff5e1', PI);
}
function upperLibrary(g, i, block, solid) {
  libraryLift(g, block, i);
  const section = (x, z, name, color, yaw = 0, w = 3.68) => {
    const b = group(g, x, 0, z, yaw);
    box(b, 0, 3.077, 0, w, 0.58, 0.1, 0x443b36);
    for (const a of [-1, 1]) {
      box(b, a * w * 0.407, 3.597, 0, 0.021, 0.596, 0.022, 0x52524e);
      tag(b, 0, 3.076, a * 0.059, w - 0.02, 0.572, name, color, '#fff5dc', a === 1 ? 0 : PI);
    }
  };
  const shelf = (x, z) => {
    stacks(g, x, z);
    block(x, z, 3.19, 0.871, 2.13);
  };
  function room(x, z, w, d, id, face = 0) {
    solid(x, z, w, d, 0xddcdb7);
    booth(group(g, x, 0, z + ((face === 0 ? 1 : -1) * d) / 2, face), 0, 0, id);
  }
  for (const a of [-1, 1]) {
    solid(a * 22.16, 0, 0.69, 56);
    solid(0, 27.73 * a, 44.3, 0.54);
    for (let j = -3; j <= 3; j++) {
      const win = group(g, a * 21.78, 0, j * 4.121, (-a * PI) / 2);
      panel(win, 0, 2.02, 0.088, 3.22, 1.91, litGlass);
      for (const x of [-0.77, 0, 0.77]) box(win, x, 2.03, 0.14, 0.086, 2.03, 0.071, 0x666969);
      box(win, 0, 1.036, 0.058, 3.46, 0.134, 0.373, 0xbda486);
      box(g, a * 17.398, 3.78, j * 4.121, 2.258, 0.12, 0.434, lights);
    }
    for (const z of [-22.33, 22.33])
      for (const x of [3.56, 10.6, 17]) box(g, x * a, 3.788, z, 2.39, 0.122, 0.51, lights);
    solid(17.51 * a, -22.92, 8.54, 9.1);
    if (i === 12 && a === -1) {
      for (let j = -2; j <= 2; j++) {
        const z = j * 4.588;
        const pod = group(g, -17.006, 0, z, -PI / 2);
        readingTable(pod, 0, 0);
        for (const x of [-0.78, 0.78]) computer(pod, x, 0.26);
        block(-17.006, z, 2.41, 3.51, 1.48);
      }
      section(-16.87, 13.34, '視聽欣賞區', '#963d49');
      room(-18, 21.61, 7.67, 11.55, '大團體放映室', PI);
    } else {
      for (let j = 0; j < 10; j++) for (const x of [14.82, 18.07]) shelf(a * x, j * 2.913 - 14.56);
      if (i === 12) {
        for (const [k, id] of ['西文過刊區', '日文過刊區', '大學學報區'].entries())
          section(16.49, -6.61 + 10.08 * k, id, ['#4b6494', '#993f7e', '#407262'][k]);
      } else
        section(
          a * 16.49,
          13.494,
          a < 0 && i === 10 ? '西文圖書區' : '中文圖書區',
          a < 0 && i === 10 ? '#557539' : '#22647c'
        );
      room(
        a * 18.39,
        23.134,
        6.837,
        8.61,
        i === 10
          ? a > 0
            ? '團體討論室'
            : '書庫'
          : i === 11
            ? a > 0
              ? '會議室'
              : '電腦主機房'
            : '小團體放映室',
        PI
      );
    }
    for (const x of [1.701, 4.942, 8.183, 11.424])
      for (const z of [-25.907, -22.594, -19.281]) shelf(x * a, z);
    section(
      a * 6.641,
      -17.192,
      i === 12 ? (a > 0 ? '過期報紙區' : '中文過刊區') : i === 10 && a < 0 ? '日文圖書區' : '中文圖書區',
      i === 12 ? '#995577' : a < 0 && i === 10 ? '#99631c' : '#21677e'
    );
    if (i === 10) {
      for (const x of [1.77, 5.01, 8.25, 11.49]) for (const z of [20.1, 23.063, 26.026]) shelf(a * x, z);
      section(a * 7.61, 18.591, '中文圖書區', '#22647c');
      room(a * 4.573, -12.825, 9.142, 2.074, '研究小間', PI);
    }
  }
  if (i === 10) section(0, 17.946, '主題展示區', '#97405b');
  if (i === 11) {
    room(-6.482, 23.03, 8.676, 8.801, '讀者服務組', PI);
    room(4.146, 23.03, 12.477, 8.801, '採編組', PI);
  }
  if (i === 12) {
    room(-10.1, 23.589, 4.43, 7.702, '小團體放映室', PI);
    room(-5.66, 23.589, 4.43, 7.702, '館長室', PI);
    section(1.091, 19.122, '休閒閱讀區', '#985d42');
    for (const a of [-1, 1]) {
      const couch = group(g, 1.3 + a * 2.461, 0, 23.487, (-a * PI) / 2);
      box(couch, 0, 0.306, 0, 3.55, 0.589, 1.103, 0x818265);
      box(couch, 0, 0.762, -0.497, 3.55, 0.903, 0.241, 0x788063);
      block(1.3 + a * 2.461, 23.487, 1.23, 3.561, 1.218);
    }
    box(g, 1.3, 0.346, 23.487, 1.385, 0.118, 2.5, walnut);
    block(1.3, 23.487, 1.385, 2.5, 0.415);
    for (const x of [7.93, 11.19]) for (const z of [20.492, 23.325, 26.158]) shelf(x, z);
    section(9.51, 18.951, '學位論文與教師著作', '#444574', 0, 5.23);
  }
}
// Circulation is built in the same coordinates as the shell, with independent bounds per storey.
export function buildLibrary(root, obstacle) {
  const levels = [null];
  for (const i of [1, 10, 11, 12]) {
    const g = group(root, plan.x, (i - 1) * plan.step, plan.z);
    g.name = '中商大樓 ' + i + 'F ' + plan.floors[i - 1];
    const blocks = [];
    function block(x, z, w, d, h = 3.98) {
      x += plan.x;
      z += plan.z;
      if (i === 1) return obstacle(x, z, w, d, h);
      blocks.push({ x, z, w, d, h, left: x - w / 2, right: x + w / 2, back: z - d / 2, front: z + d / 2 });
    }
    function solid(x, z, w, d, c = neutral) {
      box(g, x, 1.989, z, w, 3.978, d, c);
      block(x, z, w, d);
    }
    function slab(x, z, w, d) {
      flat(g, x, 0.049, z, w, d, mapped(floorTile, w / 6, d / 6));
      box(g, x, 3.936, z, w, 0.136, d, 0xe9e7dc);
      panel(g, x, 3.854, z, w, d, mapped(ceilingTile, w / 5, d / 5)).rotation.x = PI / 2;
    }
    if (i < 4) slab(0, 0, 45, 56);
    else
      for (const s of [-1, 1]) {
        slab(0, 19.75 * s, 45, 16.5);
        slab(15.75 * s, 0, 13.5, 23);
        box(g, 0, 0.56, s * 11.58, 18.55, 1.12, 0.187, 0xd3c0a3);
        box(g, s * 9.08, 0.56, 0, 0.186, 1.12, 23.36, 0xd3c0a3);
        box(g, 0, 1.157, s * 11.58, 18.6, 0.093, 0.27, walnut);
        box(g, s * 9.08, 1.157, 0, 0.27, 0.093, 23.37, walnut);
        for (const j of [-1, 0, 1]) box(g, 8.96 * j, 1.943, s * 11.55, 0.39, 3.9, 0.39, 0xead4b4);
      }
    if (i >= 4) block(0, 0, 18.4, 23.4);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        box(g, s * 11.91, 3.797, k * 8 - 14.7, 0.53, 0.113, 2.32, lights);
        box(g, k * 5 - 10, 3.797, s * 14.5, 1.99, 0.113, 0.496, lights);
      }
      box(g, s * 8, 3.797, 22, 2.8, 0.113, 0.585, lights);
    }
    if (i === 1) groundFloor(g, block, solid);
    if (i >= 10) upperLibrary(g, i, block, solid);
    cutStairs(g, 'zs', i, block);
    bake(g, false);
    levels[i] = { g, blocks };
  }
  return levels;
}
