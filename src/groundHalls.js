// The facade and the indoor collider share a sill. Build the glass in the
// permanent shell so distant courtyards retain their ground floor too.
import {
  T,
  PI,
  box,
  cyl,
  flat,
  beam,
  group,
  V,
  mat,
  panel,
  canvas,
  withSeed,
  tile,
  mapped,
  blob,
} from './kit.js';
import { bush, lights } from './scenery.js';
const H = PI / 2,
  sides = [-1, 1],
  cream = 0xeee7d5,
  dark = 0x414849,
  alum = 0x989f9c,
  stone = 0x988d7b;
const clear = mat(0x9bc2c2, { transparent: true, opacity: 0.126, depthWrite: false, side: T.DoubleSide });
const frost = mat(0xb6c8c9, { transparent: true, opacity: 0.71, depthWrite: false, side: T.DoubleSide });
const terrazzo = withSeed(5103, () => tile('#a69f94', '#584d4361', 4, 4, 48));
const course = withSeed(5105, () => tile('#bdab96', '#75624d68', 14, 6, 21));
const blue = mat(0xffffff, {
  map: canvas(160, 768, (ctx, w, h) => {
    ctx.fillStyle = '#163276';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#faf6e8';
    ctx.font = 'bold 55px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [a, s] of ['國立臺中科技大學有限責任', '員生消費合作社服務站'].entries())
      [...s].forEach((c, j) => ctx.fillText(c, a ? 44 : 116, a ? 46 + j * 75 : 37 + j * 62, 62));
  }),
});
export function groundBays(plane, lo, hi, kind, story) {
  const w = hi - lo,
    n = Math.max(1, Math.round(w / (kind === 'han' ? 3.67 : 3.53))),
    cell = w / n;
  const b = group(plane, (lo + hi) / 2, 0, -0.119);
  const warm = kind === 'han' || kind === 'chang';
  const sill = kind === 'tech' ? 0.49 : kind === 'dorm' ? 0.945 : 0.861;
  const top = story - 0.502;
  box(b, 0, sill / 2, 0, w, sill, 0.224, warm ? 0xbc9078 : 0xcfc4b0);
  panel(b, 0, sill * 0.54, -0.118, w, sill * 0.88, mapped(course, w / 2.84, 1), PI);
  box(b, 0, 0.139, -0.134, w, 0.156, 0.049, 0x706c61);
  box(b, 0, sill + 0.017, 0, w, 0.088, 0.364, stone);
  box(b, 0, top + 0.251, 0, w, 0.502, 0.315, cream);
  panel(b, 0, (sill + top) * 0.5, 0, w, top - sill, clear);
  for (let i = 0; i <= n; i++) {
    const a = i * cell - w / 2;
    if (i < n)
      for (const k of [1, 2, 3])
        box(b, a + (k * cell) / 4, (top + sill) / 2, 0, k === 2 ? 0.062 : 0.033, top - sill, 0.082, 0x53635d);
    const heavy = i % 2 === 0 || i === n;
    box(b, a, story / 2, 0, heavy ? 0.312 : 0.093, story, heavy ? 0.512 : 0.173, heavy ? cream : alum);
    if (heavy) box(b, a, 0.55, -0.025, 0.338, 1.08, 0.519, warm ? 0xaa8c77 : 0xa69e8d);
  }
  for (const y of [sill + 0.082, top - 0.562, top - 0.041]) box(b, 0, y, 0, w, 0.074, 0.113, 0x606c67);
}
export function groundOpening(id, vertical, x, z) {
  return (
    (!vertical && ((id === 'han' && z > 5.5) || (id === 'qi' && z < -6))) ||
    (vertical &&
      ((id === 'chang' && Math.abs(x) === 18) || (['tech', 'male', 'female'].includes(id) && x < 0)))
  );
}

// 5103 has its own service front in the Co-op's photograph. The sign, gridded
// sliders and stone base are visible there. Door width and offset are inferred.
export function cooperative(b, r, story, sign, collide) {
  const w = r.w,
    dx = r.doors[0].offset,
    l = dx - 0.767,
    h = dx + 0.767;
  const metal = 0x768583;
  for (const [a, end] of [
    [-w / 2, l],
    [h, w / 2],
  ]) {
    const x = (a + end) / 2,
      d = end - a;
    box(b, x, story / 2, 0, d, story, 0.169, cream);
    collide(x, 0, d, 0.17);
    panel(b, x, 0.519, 0.093, d, 0.954, mapped(terrazzo, d / 1.822, 0.5));
    box(b, x, 0.106, 0.101, d, 0.132, 0.072, 0x777368);
  }
  const x = (l - w / 2) / 2 - 0.244;
  box(b, x, 1.945, 0.118, 3.591, 1.852, 0.132, metal);
  const curtain = mat(0xd5d9d6);
  for (let j = 0; j < 8; j++) {
    const xx = x + (j - 3.5) * 0.433;
    box(b, xx, 1.938, 0.195, 0.394, 1.687, 0.029, curtain);
    box(b, xx - 0.156, 1.948, 0.214, 0.061, 1.682, 0.018, 0xbfc7c6);
  }
  for (let j = 0; j <= 8; j++)
    box(b, x + (j - 4) * 0.433, 1.946, 0.236, j % 2 ? 0.032 : 0.073, 1.808, 0.059, metal);
  for (const y of [1.08, 1.511, 1.947, 2.39, 2.799]) box(b, x, y, 0.236, 3.54, 0.045, 0.06, metal);
  box(b, x, 0.994, 0.154, 3.724, 0.103, 0.398, stone);
  panel(b, l - 0.576, 1.996, 0.112, 0.405, 1.879, blue);
  for (const a of [l, h]) box(b, a, 1.465, 0.031, 0.087, 2.93, 0.227, metal);
  box(b, dx, 2.352, 0.016, h - l, 0.128, 0.192, metal);
  sign(b, dx, 2.351, 0.119, 0.367, 0.109, '5103', '#dde2de', '#203773');
  panel(b, dx, 2.669, 0, h - l, 0.505, frost);
  box(b, dx, 2.669, 0, 0.044, 0.512, 0.093, metal);
  box(b, dx, (story + 2.929) / 2, 0, h - l, story - 2.929, 0.19, cream);
  box(b, 0, 3.089, 0.178, w, 0.332, 0.461, 0x8a8479);
  box(b, 0, 2.926, 0.383, w, 0.046, 0.114, alum);
  box(b, dx, 0.088, 0, 1.48, 0.029, 0.189, dark);
  for (const x of [-3.875, 3.869]) box(b, x, 1.57, 0.138, 0.159, 3.12, 0.126, 0xcebe99);
}
export function cooperativeInside({ b, u, d, add, collide }) {
  for (let j = 0; j < 4; j++) {
    const x = -2.76 + j * 1.75;
    add('shelf', x, -d + 0.45);
    collide(x, -d + 0.45, 1.32, 0.64, 2.31);
    add('shelf', -u + 0.473, -2.3 - j * 1.84, H);
    collide(-u + 0.473, -2.3 - j * 1.84, 0.68, 1.37, 2.31);
  }
  box(b, -0.472, 0.506, -3.61, 4.415, 0.871, 0.743, 0x879595);
  box(b, -0.472, 0.971, -3.61, 4.552, 0.094, 0.808, 0xd4cbaf);
  collide(-0.472, -3.61, 4.55, 0.813, 1.31);
  for (const x of [-1.719, 0.721]) {
    box(b, x, 1.058, -3.599, 0.478, 0.094, 0.29, 0x525e61);
    box(b, x, 1.248, -3.641, 0.09, 0.366, 0.07, dark);
    box(b, x, 1.432, -3.61, 0.61, 0.413, 0.071, dark);
  }
  for (let j = 0; j < 3; j++) {
    add('office', -1.577 + j * 1.64, -7.13);
    collide(-1.577 + j * 1.64, -7.13, 1.199, 1.24, 1.46);
    for (let k = 0; k <= j; k++)
      box(
        b,
        u - 0.666,
        0.264 + 0.392 * k,
        -3.891 - j * 0.907,
        0.758,
        0.37,
        0.826,
        k % 2 ? 0xaa956b : 0x3c8c8d
      );
  }
  collide(u - 0.666, -4.798, 0.783, 2.736, 1.281);
}

function water({ g, block }, x, z, a) {
  const b = group(g, x, 0, z, a);
  box(b, 0, 0.86, 0, 0.615, 1.589, 0.506, 0xaeafaa);
  box(b, 0, 1.276, 0.259, 0.554, 0.601, 0.051, 0x33474f);
  box(b, 0, 1.703, 0.014, 0.645, 0.093, 0.56, 0x425c65);
  box(b, 0, 0.963, 0.328, 0.591, 0.073, 0.339, 0x797f81);
  for (let j = -5; j <= 5; j++) box(b, 0.044 * j, 1.002, 0.384, 0.019, 0.014, 0.164, dark);
  for (const i of [-1, 0, 1]) {
    const x = i * 0.171;
    box(b, x, 1.33, 0.335, 0.074, 0.083, 0.173, alum);
    cyl(b, x, 1.263, 0.397, 0.023, 0.021, 0.108, dark, 7);
    box(b, x, 1.469, 0.292, 0.132, 0.074, 0.031, [0xe67e69, 0x76beaf, 0x63a3d7][i + 1]);
  }
  for (let j = 0; j < 6; j++) box(b, 0, 0.247 + j * 0.035, 0.256, 0.406, 0.018, 0.016, 0x606865);
  box(b, 0, 0.636, 0.257, 0.484, 0.286, 0.015, 0xdbe2d9);
  box(b, 0, 0.612, 0.267, 0.308, 0.012, 0.009, 0x678190);
  blob(b, 0, 0.1, 1.54, 1.46, 0.41, 0.084);
  block(
    x + Math.sin(a) * 0.104,
    z + Math.cos(a) * 0.104,
    Math.abs(a) === H ? 0.69 : 0.64,
    Math.abs(a) === H ? 0.64 : 0.69,
    1.75
  );
}
function board({ g, sign }, x, z, a, title, w = 2.5, tone = '#24685f') {
  const b = group(g, x, 0, z, a);
  box(b, 0, 1.698, 0, w, 1.386, 0.119, 0x7b766a);
  box(b, 0, 1.58, 0.061, w - 0.086, 1.031, 0.026, 0x747870);
  sign(b, 0, 2.2, 0.063, w - 0.098, 0.302, title, tone, '#fff9e7');
  const n = Math.floor(w / 0.398);
  for (let j = 0; j < n; j++) {
    const xx = (j - (n - 1) * 0.5) * 0.392;
    const y = 1.671 - 0.033 * (j % 3);
    box(b, xx, y, 0.089, 0.343, 0.613, 0.015, j % 3 ? 0xf6f5e7 : 0xe1ebd9);
    box(b, xx, y + 0.224, 0.101, 0.282, 0.059, 0.011, [0x567f84, 0xb26953, 0xac925d][j % 3]);
    for (let k = 0; k < 5; k++)
      box(b, xx, y + 0.114 - 0.055 * k, 0.102, 0.236 - (k % 3) * 0.031, 0.013, 0.012, 0xa2a398);
    cyl(b, xx, y + 0.283, 0.111, 0.015, 0.015, 0.014, 0xbb533e, 6).rotation.x = H;
  }
  panel(b, 0, 1.571, 0.129, w - 0.071, 0.956, clear);
  for (const s of [-1, 0, 1]) box(b, s * (w * 0.5 - 0.052), 1.576, 0.119, 0.037, 0.991, 0.032, alum);
}
function plinth(g, x, z, w, d, h, c = 0x9c8977) {
  box(g, x, 0.057 + h / 2, z, w, h, d, c);
  box(g, x, h + 0.081, z, w + 0.041, 0.059, d + 0.037, 0xdfd5bf);
  box(g, x, 0.127, z, w + 0.016, 0.12, d + 0.014, 0x686458);
}
function bench({ g, block }, x, z, a = 0) {
  const b = group(g, x, 0, z, a);
  for (const i of [-1, 0, 1]) {
    box(b, 0, 0.508, i * 0.137, 2.213, 0.092, 0.127, 0xa77046);
    box(b, 0, 0.787 + 0.116 * i, -0.217, 2.213, 0.101, 0.053, 0x945d3a);
  }
  for (const s of sides) {
    box(b, s * 0.896, 0.28, 0, 0.102, 0.434, 0.352, dark);
    box(b, s * 0.896, 0.68, -0.221, 0.078, 0.552, 0.055, dark);
  }
  block(x, z, a === H || a === -H ? 0.546 : 2.25, a === H || a === -H ? 2.25 : 0.546, 0.948);
}
function route({ g, story }, x, z, len, width, yaw = 0, colour = 0x7e7267, step = 4.42) {
  const f = group(g, x, 0, z, yaw);
  for (const s of sides) {
    flat(f, 0, 0.075, s * (width * 0.5 - 0.163), len, 0.132, colour);
    flat(f, 0, 0.076, s * (width * 0.5 - 0.261), len, 0.024, 0xb9ab93);
    box(f, 0, story - 0.195, s * (width * 0.5 - 0.328), len, 0.067, 0.054, 0xb9b4a8);
  }
  const n = Math.max(1, Math.round(len / step));
  for (let i = 0; i < n; i++) {
    const px = ((i + 0.5) / n - 0.5) * len;
    if (i > 0) box(f, px - (len / n) * 0.5, story - 0.288, 0, 0.244, 0.349, width, cream);
    box(f, px, story - 0.24, 0, 1.429, 0.104, 0.315, 0xa8a69c);
    for (const a of sides) box(f, px, story - 0.311, a * 0.075, 1.327, 0.044, 0.05, lights);
  }
}
function trunk(g, x, z, len, yaw, story) {
  const f = group(g, x, story - 0.476, z, yaw);
  for (const k of [-1, 0, 1]) box(f, 0, 0, 0.061 * k, len, 0.043, 0.044, k ? 0xaaa08c : 0x757a79);
  for (let j = -Math.floor(len / 4.6); j <= Math.floor(len / 4.6); j++) {
    box(f, j * 2.278, -0.041, 0, 0.046, 0.038, 0.259, dark);
    for (const s of sides) box(f, j * 2.278, 0.136, s * 0.112, 0.019, 0.342, 0.018, alum);
  }
}

// Fixtures placed in the common corridors. The water dispenser survey and
// floor plans refer to different years. See SURVEY.md for location confidence.
function display(ctx, x, z, a, title, sub, palette) {
  const { g, sign, block } = ctx,
    b = group(g, x, 0, z, a);
  for (const s of sides) box(b, 0.955 * s, 1.117, 0, 0.055, 2.131, 0.079, dark);
  box(b, 0, 0.178, 0, 2.278, 0.199, 0.512, 0x606165);
  box(b, 0, 1.642, 0, 2.54, 1.589, 0.142, 0x22292c);
  box(b, 0, 1.644, 0.079, 2.434, 1.484, 0.025, palette[0]);
  for (let i = 0; i < 6; i++) {
    const u = 0.73 + 0.124 * Math.cos(i),
      v = 1.591 + 0.073 * Math.sin(i * 2);
    box(b, u, v, 0.103 + i * 0.008, 0.469, 0.843, 0.011, palette[1 + (i % 2)]).rotation.z = i * 0.41;
  }
  sign(b, -0.457, 1.775, 0.103, 1.343, 0.397, title, palette[3], '#ffffed');
  sign(b, -0.446, 1.332, 0.103, 1.338, 0.207, sub, palette[3], '#f1d98e');
  block(x, z, Math.abs(a) === H ? 0.529 : 2.51, Math.abs(a) === H ? 2.51 : 0.529, 2.46);
}
function gable({ g, sign }, x, z, a, text, tone = '#415a5a', y = 2.955, w = 2.551) {
  const b = group(g, x, y, z, a);
  for (const s of sides) {
    box(b, s * w * 0.382, 0.374, 0, 0.03, 0.501, 0.031, dark);
    sign(b, 0, 0, 0.064 * s, w, 0.328, text, tone, '#fff9ea', s > 0 ? 0 : PI);
  }
  box(b, 0, 0, 0, w + 0.06, 0.39, 0.12, 0x495250);
}
function recess(g, x, z, a, w, colour = 0x718888) {
  const b = group(g, x, 0, z, a);
  plinth(b, 0, 0, w, 0.093, 0.879, 0xb5a48f);
  box(b, 0, 1.882, 0, w, 1.749, 0.091, 0x535751);
  const n = Math.round(w / 0.687);
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) / n - 0.5) * w;
    box(b, u, 1.873, 0.051, w / n - 0.056, 1.655, 0.023, colour);
    box(b, u, 2.342, 0.082, w / n, 0.047, 0.037, dark);
    box(b, u - w / (2 * n) + 0.023, 1.886, 0.078, 0.055, 1.673, 0.034, alum);
  }
  box(b, 0, 1.011, 0, w + 0.086, 0.068, 0.229, 0x787871);
}
function guideWall(g, x, z, a, w, h, stoneColour) {
  const unit = group(g, x, 0, z, a);
  panel(unit, 0, 0.57, 0.01, w, 1.088, mapped(course, w / 3.05, 1));
  box(unit, 0, 0.135, 0.026, w, 0.126, 0.071, 0x635e54);
  box(unit, 0, 1.132, 0.049, w, 0.064, 0.104, stoneColour);
  for (let j = -1; j <= 1; j++) {
    const px = j * (w / 2 - 0.124);
    box(unit, px, h * 0.5, 0.067, 0.247, h, 0.134, cream);
    box(unit, px, 0.671, 0.103, 0.251, 1.21, 0.143, stoneColour);
  }
}
function letterCase(ctx, x, z, a, title) {
  const { g, block, sign } = ctx,
    b = group(g, x, 0, z, a);
  plinth(b, 0, 0, 2.671, 0.531, 0.364, 0x7a7060);
  box(b, 0, 1.28, 0, 2.652, 1.824, 0.393, 0x786e62);
  for (let j = 0; j < 8; j++)
    for (let k = 0; k < 6; k++) {
      const u = (j - 3.5) * 0.316,
        v = 0.587 + k * 0.278;
      box(b, u, v, 0.207, 0.301, 0.259, 0.084, j % 3 === 1 ? 0xb0afa5 : 0xbfbeb5);
      box(b, u, v + 0.066, 0.257, 0.196, 0.032, 0.019, dark);
      box(b, u - 0.067, v - 0.042, 0.257, 0.106, 0.055, 0.018, 0xede9d6);
    }
  sign(b, 0, 2.349, 0.193, 2.329, 0.274, title, '#466569', '#faf8e5');
  block(x, z, 0.61, 2.729, 2.195);
}
export function groundHall(ctx) {
  const { g, b, story, sign, block } = ctx;
  const id = b.id;
  if (id === 'han') {
    for (const [x, length] of [
      [-57.56, 22.26],
      [16.13, 105.18],
    ]) {
      route(ctx, x, 4.079, length, 2.924, 0, 0x766860, 3.884);
      trunk(g, x, 3.168, length, 0, story);
      flat(g, x, 0.069, 4.083, length, 2.92, mapped(terrazzo, length / 2.986, 1));
    }
    flat(g, -41.5, 0.071, 0, 9.805, 11.46, mapped(terrazzo, 3.26, 3.81));
    route(ctx, -41.5, 0, 11.353, 9.57, H, 0x777369, 3.77);
    for (const x of [-38.29]) trunk(g, x, 0.093, 10.998, H, story);
    board(ctx, -46.37, -3.92, H, '翰英樓　公告欄', 2.12, '#3c625d');
    guideWall(g, -46.385, -1.3, H, 7.684, story, 0x9c907e);
    guideWall(g, -30.72, 2.663, 0, 11.34, story, 0x9e9380);
    board(ctx, -31.4, 2.791, 0, '員生消費合作社', 2.638, '#283d74');
    for (const x of [-22.98, 31.49]) water(ctx, x, 3.092, 0);
    for (const x of [-68.466, 68.466]) board(ctx, x, 4.136, -Math.sign(x) * H, '翰英樓　1 F', 2.224);
  } else if (id === 'qi') {
    for (const s of sides) {
      const x = s * 14.646;
      route(ctx, x, -4.589, 24.12, 3.515, 0, 0x677676, 4.059);
      trunk(g, x, -3.358, 24.092, 0, story);
      board(ctx, s * 26.681, -4.561, -s * H, s > 0 ? '體育室　活動公告' : '運動器材借用', 2.57, '#29656a');
    }
    water(ctx, 24.767, -3.237, PI);
    gable(ctx, 4.917, -4.628, H, '體 育 室　8101', '#286777');
    for (const s of sides) flat(g, s * 1.577, 0.076, -4.595, 0.055, 3.321, 0x906044);
  } else if (id === 'chang') {
    for (const s of sides) {
      route(ctx, s * 20.613, 0, 47.239, 4.988, H, 0x995c46, 4.296);
      for (const v of sides) {
        board(
          ctx,
          s * 20.542,
          v * 23.664,
          v > 0 ? PI : 0,
          s > 0 ? '學 生 事 務 處' : '進 修 學 院',
          3.369,
          s > 0 ? '#47585d' : '#8d5240'
        );
        bench(ctx, s * 20.637, v * 23.181, v > 0 ? PI : 0);
      }
    }
    for (const x of [-11.55, 11.55]) route(ctx, x, 1.949, 12.42, 3.124, 0, 0x98593e);
    route(ctx, 0, 3.021, 16.68, 9.327, H, 0x974c3c, 5.54);
    flat(g, 0, 0.071, 6.965, 9.54, 8.794, mapped(terrazzo, 2.93, 2.71));
    display(ctx, 4.643, 7.535, -H, '昌明樓', '設計展覽　示意', [0x183b42, 0xf4aa4f, 0xb5564e, '#183b42']);
    display(ctx, -4.642, 6.631, H, '設計學院', '創意作品　示意', [0x362839, 0x58b4a9, 0xe79697, '#362839']);
    for (const s of sides) {
      const x = 4.85 * s;
      box(g, x, 1.833, 3.399, 0.372, 3.597, 0.488, 0xb29276);
      box(g, x, 0.584, 3.399, 0.398, 1.053, 0.512, 0x796c61);
      block(x, 3.399, 0.413, 0.538);
    }
    water(ctx, 22.781, 2.358, -H);
    water(ctx, -22.793, 14.674, H);
    gable(ctx, 20.489, -8.413, 0, '健 康 中 心', '#287261');
    for (let j = 0; j < 2; j++) bench(ctx, 18.604, -17.633 + 3.189 * j, H);
  } else if (id === 'info') {
    route(ctx, 1.125, -2.068, 44.961, 1.926, 0, 0x747665, 5.601);
    const { deck, wall } = ctx;
    deck(1.19, -5.274, 45.396, 4.464);
    deck(-22.737, -5.315, 2.411, 4.402);
    deck(-19.962, -8.831, 3.095, 2.539);
    deck(-12.912, -13.219, 22.097, 6.193);
    deck(-11.73, -22.447, 19.536, 12.247);
    // The lobby opens toward the lane beside Administration. Only the
    // northern half of the end bay is glazed on the permanent facade.
    const entry = group(g, -1.943, 0, -11.694, -H);
    groundBays(entry, -4.614, -1.566, 'info', story);
    block(-1.943, -14.784, 0.28, 3.048);
    for (const s of sides) {
      box(entry, s * 1.466, 1.787, 0, 0.216, 3.574, 0.355, 0x526660);
      block(-1.943, -11.694 + s * 1.466, 0.36, 0.221);
    }
    box(entry, 0, 3.224, 0, 3.105, 1.012, 0.357, 0xe4decb);
    sign(entry, 0, 3.011, 0.194, 2.276, 0.364, '往 行 政 大 樓', '#355751');
    sign(entry, 0, 3.011, -0.194, 2.276, 0.364, '資 訊 館　1 F', '#355751', '#fff9db', PI);
    flat(g, -2.523, 0.077, -11.694, 1.148, 2.472, 0x53665c);
    wall(16.548, 0.424, 0.134, 2.952);
    board(ctx, 16.71, 0.439, H, '教 室 公 告', 2.207);
    for (const x of [18.43, 21.94]) box(g, x, story - 0.234, 0.418, 1.36, 0.086, 0.243, lights);
    wall(-22.77, -10.093, 2.45, 0.175);
    wall(0.699, 7.344, 6.418, 0.211);
    guideWall(g, -10.423, -3.061, 0, 15.841, story, 0x797e73);
    for (const x of [-14.372, -6.541]) recess(g, x, -2.972, 0, 6.91, 0x8ba4a4);
    guideWall(g, 20.235, -3.061, 0, 7.398, story, 0x797e73);
    board(ctx, 20.382, -2.973, 0, '資訊館　1 F', 3.391);
    bench(ctx, 20.421, -2.657, 0);
    water(ctx, 24.68, -4.091, 0);
    // Information building floor plan, p.15, and the card machine directory.
    route(ctx, -19.984, -8.09, 11.577, 2.936, H, 0x737867, 3.626);
    route(ctx, -11.739, -13.197, 19.149, 5.927, 0, 0x687263, 4.49);
    gable(ctx, -19.936, -7.688, 0, '事務組　2101', '#2d5e57', 2.78, 2.388);
    guideWall(g, -10.131, -10.131, PI, 16.387, story, 0x647574);
    board(ctx, -8.128, -10.255, PI, '事 務 組', 3.821);
    kiosk(ctx, -4.478, -10.489, PI);
    bench(ctx, -14.778, -10.598, PI);
    board(ctx, 0.664, 7.218, PI, '資訊館　1 F', 3.906);
    for (const x of [-1.953, 3.327]) bench(ctx, x, 3.58, x < 0 ? H : -H);
    for (const s of sides) flat(g, 27.698, 0.072, -1.97 + 1.641 * s, 7.211, 0.107, 0x53696a);
  } else if (id === 'admin') {
    ctx.deck(12.49, 6.372, 5.065, 6);
    route(ctx, 0, 0, 19.609, 2.61, 0, 0x806752);
    for (const s of sides) {
      route(ctx, s * 12.439, 0, 5.105, 6.619, 0, 0x856b53, 2.66);
    }

    water(ctx, -12.063, 3.03, PI);
    water(ctx, -12.83, 3.03, PI);
    for (const s of sides) plinth(g, 10.042, 2.282 * s, 0.177, 1.796, 1.121);
  } else if (id === 'zk') {
    for (const s of sides) {
      route(ctx, s * 20.038, -13.992, 15.832, 3.786, 0, 0x817055, 3.984);
      guideWall(g, s * 20.183, -12.138, PI, 15.821, story, 0x947d67);
      board(ctx, s * 17.598, -12.328, PI, s > 0 ? '國 際 事 務 處' : '校 務 資 訊', 3.874, '#695744');
      recess(g, 23.845 * s, -12.294, PI, 6.214);
      water(ctx, 19.695 + s * 2.782, -15.574, 0);
      for (const x of [8.371, 11.858]) {
        box(g, s * x, 1.893, 12.036, 0.369, 3.717, 0.47, 0xdbcdb0);
        box(g, s * x, 0.556, 12.036, 0.416, 1.012, 0.508, 0xad967b);
        block(s * x, 12.036, 0.42, 0.51);
      }
    }
    gable(ctx, 0, -12.729, 0, '中科大樓　1 F', '#825d40', 2.915, 3.119);
    for (const s of sides) box(g, s * 1.18, 3.426, -12.729, 0.049, 0.682, 0.054, dark);
    // The planted seating steps are in the exterior scene. Keep both reading-room entrances clear.
    for (const k of sides) {
      box(g, k * 10.164, 3.104, 12.068, 3.672, 0.36, 0.55, 0xc1b098);
      box(g, k * 10.164, 2.899, 12.018, 1.919, 0.067, 0.302, lights);
      flat(g, k * 10.277, 0.079, 11.658, 2.353, 0.748, 0x665e53);
      for (let i = -4; i <= 4; i++) flat(g, k * 10.277, 0.084, 11.661 + i * 0.069, 2.192, 0.026, 0x9d9080);
    }
  } else if (id === 'tech') {
    route(ctx, -5.445, 0, 51.29, 14.869, H, 0x707572, 5.168);
    for (const s of sides) {
      const z = s * 25.689;
      guideWall(g, -5.48, z, s < 0 ? 0 : PI, 14.642, story, 0x8c8879);
      board(ctx, -5.52, z - 0.126 * s, s > 0 ? PI : 0, '中 技 大 樓', 4.795);
      for (const x of [-10.531, -0.513]) bench(ctx, x, z - 0.491 * s, s > 0 ? PI : 0);
      for (const k of [-1, 1]) {
        const x = -5.532 + k * 4.207;
        box(g, x, story * 0.5, s * 7.501, 0.698, story, 0.698, 0xb3aca2);
        box(g, x, 0.646, s * 7.501, 0.735, 1.248, 0.735, 0x706d68);
        block(x, s * 7.501, 0.742, 0.742);
      }
      for (let i = 0; i < 3; i++) bench(ctx, -11.766, s * (12.484 + i * 3.572), H);
    }
    for (const s of sides) {
      bench(ctx, -9.682, s * 8.386, s > 0 ? 0 : PI);
      for (const x of [-1.36, -9.739]) {
        box(g, x, 2.021, s * 7.501, 0.707, 0.152, 0.708, 0x825842);
        box(g, x, 2.144, s * 7.501, 0.707, 0.052, 0.708, 0xb7865f);
      }
      for (const x of [-9.736, -1.328]) {
        const z = s * 5.971;
        cyl(g, x, 0.341, z, 0.383, 0.295, 0.547, 0x795c49);
        cyl(g, x, 0.625, z, 0.408, 0.408, 0.083, 0xad8e69);
        withSeed(s * 52 + Math.floor(x), () => bush(g, x, 0.948, z, 0.497, 0.531, 0.492));
        block(x, z, 0.823, 0.823, 1.451);
      }
    }
    display(ctx, 1.762, 4.472, -H, '中技大樓', '教學展示　示意', [0x25485c, 0x588684, 0xe7bd77, '#25485c']);
    for (const x of [-7.565, -3.342]) flat(g, x, 0.071, 0, 0.07, 50.953, 0x9e9077);
  } else if (id === 'female' || id === 'male') {
    const female = id === 'female';
    route(ctx, -4.178, 0, b.d - 0.784, 9.381, H, female ? 0x886359 : 0x537575, 5.048);
    letterCase(ctx, -8.571, 5.06, H, '信 件 區');
    board(ctx, 0.577, -4.759, -H, '宿舍公告', 2.789, female ? '#864e50' : '#3e615a');
    for (const s of sides) {
      const z = s * (b.d / 2 - 0.319);
      guideWall(g, -4.193, z, s > 0 ? PI : 0, 9.534, story, 0x917e6b);
      gable(ctx, -4.142, s * 9.386, 0, s > 0 ? '自 修 區' : female ? '健身運動教室' : '交 誼 區');
      bench(ctx, -8.41, 9.43 * s, H);
    }
    if (female) water(ctx, -8.514, -4.026, H);
    else water(ctx, -8.514, -14.696, H);
    for (const s of sides) {
      plinth(g, -3.4, 4.89 * s, 0.422, 0.427, story - 0.116, 0xafaa99);
      block(-3.4, 4.89 * s, 0.484, 0.47);
    }
    for (const k of sides) {
      const z = k * 2.687;
      box(g, -0.412, story / 2, z, 0.467, story, 0.398, 0xc6bfae);
      box(g, -0.412, 0.636, z, 0.485, 1.154, 0.425, female ? 0x886554 : 0x576f70);
      block(-0.412, z, 0.5, 0.462);
    }
    for (const k of sides) flat(g, -4.171, 0.078, k * 2.681, 8.262, 0.097, 0x776951);
    bench(ctx, -1.363, 4.909, -H);
    bench(ctx, -0.137, -4.446, -H);
  } else if (id === 'gym') {
    for (const s of sides) {
      const z = -11.46 + s * 2.182;
      box(g, -14.097, 1.99, z, 0.263, 3.941, 0.261, 0x8f7d6a);
      box(g, -14.054, 0.589, z, 0.361, 1.131, 0.341, 0xa47b56);
      block(-14.081, z, 0.332, 0.36);
    }
    box(g, -14.007, 3.631, -11.46, 0.44, 0.525, 4.718, 0xe2d7c0);
    sign(g, -13.758, 3.618, -11.46, 3.415, 0.364, '弘 業 樓　連 通 道', '#365859', '#f6f4e9', H);
    for (const z of [-17.212, -5.952]) board(ctx, -14.069, z, H, '體 育 館', 2.84);
    water(ctx, 11.411, -24.78, 0);
    for (const s of sides) {
      const wall = group(g, s * 14.121, 0, -19.563, -s * H);
      for (let j = -2; j < 3; j++) {
        box(wall, j * 1.726, 1.049, 0.04, 1.703, 1.996, 0.092, 0x38586d);
        box(wall, j * 1.726, 2.134, 0.04, 1.703, 0.128, 0.117, 0xb48e57);
      }
      for (const end of sides) {
        const boxEnd = group(g, s * 7, 0, end * 24.103, end < 0 ? 0 : PI);
        for (let j = -3; j <= 3; j++) box(boxEnd, 0.929 * j, 1.968, 0.026, 0.91, 3.746, 0.053, 0x615849);
        for (const k of sides) box(boxEnd, 2.786 * k, 1.988, 0.072, 0.078, 3.747, 0.064, alum);
        if (end < 0)
          sign(boxEnd, 0, 2.593, 0.07, 3.528, 0.516, '國 立 臺 中 科 技 大 學', '#253b4f', '#faf8df');
      }
    }
    for (const z of [-14.725, -8.221]) {
      box(g, -13.937, 3.435, z, 0.226, 1.194, 2.317, 0xc0ae91);
      box(g, -13.877, 3.16, z, 0.327, 0.086, 2.324, 0x957854);
      box(g, -13.984, 1.157, z, 0.288, 2.207, 1.977, 0x405b73);
    }
    for (const s of sides) {
      for (let k = -2; k <= 2; k++) box(g, s * 12.48, 4.237, k * 8.926, 0.492, 0.132, 1.762, lights);
      board(ctx, s * 7, 23.959, PI, '場 地 資 訊', 3.164, '#2c4259');
    }
  } else if (id === 'student') {
    // A tiled vestibule separates the exterior entrance from the rear row.
    flat(g, 0, 0.081, 20.091, 28.815, 6.325, mapped(terrazzo, 9.16, 2.04));
    for (const s of sides) {
      const x = s * 8.87;
      box(g, x, 1.732, 17.272, 11.918, 3.383, 0.122, 0x8c5641);
      for (let k = -7; k <= 7; k++) box(g, x + k * 0.76, 1.73, 17.349, 0.028, 3.296, 0.054, 0x603e32);
      for (const k of [-1, 1]) box(g, x + k * 5.854, 1.746, 17.262, 0.171, 3.397, 0.258, 0xe2c7a6);
      for (const k of [-1, 1]) box(g, x, 1.711, k * 0.114 + 17.272, 11.891, 0.074, 0.071, 0xceb089);
      block(x, 17.272, 11.958, 0.352, 3.524);
      board(ctx, x, 17.453, 0, s < 0 ? '音 樂 廳' : '學生活動中心', 3.114, '#824d38');
      bench(ctx, s * (s > 0 ? 11.46 : 9.092), 22.806, PI);
      for (let j = 0; j < 3; j++) box(g, s * (3.162 + j * 4.13), 3.398, 20.197, 1.656, 0.107, 0.44, lights);
    }
    gable(ctx, 0, 17.295, 0, '音 樂 廳　CONCERT HALL', '#6b4837', 2.955, 4.193);
    water(ctx, -13.297, 17.803, 0);
  }
}
export function libraryGround(ctx) {
  const { g, story } = ctx;
  // This lobby belongs to the continuously visible library scene, not the
  // on-demand classroom floors.
  kiosk(ctx, -5.308, 11.687, -H);
  water(ctx, -5.301, -21.862, -H);
  board(ctx, -5.054, 1.283, -H, '中商大樓　展 覽 訊 息', 3.617, '#844929');
  for (const s of sides) {
    bench(ctx, -5.54, -10.676 + s * 2.053, -H);
    for (let j = 0; j < 3; j++)
      box(g, -10.159, story - 0.262, s * (3.85 + j * 7.298), 10.105, 0.244, 0.269, 0xd2c4ad);
  }
  display(ctx, -5.409, 24.586, -H, '圖書館', '館藏導覽　示意', [0x223e43, 0xf09337, 0xfbc978, '#223e43']);
}
export function hongGround(g, story, link) {
  // Keep the through hall and lift approach clear. Nothing in the floor plane.
  for (const x of [-4.61, 4.648]) {
    trunk(g, x, 0, 40.267, H, story);
    flat(g, x, 0.072, 0, 0.088, 40.856, 0x985541);
    flat(g, x - Math.sign(x) * 0.111, 0.073, 0, 0.053, 40.851, 0xe6d6ba);
  }
  for (const s of sides) {
    const z = link + 1.957 * s;
    box(g, 5.234, 1.719, z, 0.241, 3.237, 0.187, 0xb7a58c);
    box(g, 5.198, 0.595, z, 0.319, 1.124, 0.206, 0x827261);
    box(g, 5.202, 1.164, z, 0.298, 0.057, 0.221, 0xf0e2c5);
  }
  for (const z of [-17.187, -8.516, 0.036, 8.517, 17.207]) {
    for (const x of [-2.978, 2.972]) box(g, x, story - 0.286, z, 1.232, 0.089, 0.264, lights);
  }
  flat(g, 5.252, 0.076, link, 0.559, 3.687, 0x93887c);
  for (const x of [5.093, 5.279, 5.414]) flat(g, x, 0.08, link, 0.029, 3.638, 0x504942);
}
function kiosk({ g, sign, block }, x, z, yaw) {
  const unit = group(g, x, 0, z, yaw);
  box(unit, 0, 0.969, 0, 0.76, 1.831, 0.496, 0x404d53);
  box(unit, 0, 0.965, 0.237, 0.713, 1.743, 0.07, 0xb7c4c2);
  sign(unit, 0, 1.68, 0.277, 0.674, 0.176, '冷氣儲值', '#206a70', '#fdfbeb');
  box(unit, 0, 1.323, 0.278, 0.476, 0.318, 0.059, dark);
  box(unit, 0, 1.323, 0.311, 0.412, 0.261, 0.015, 0x85c9d1);
  box(unit, 0, 0.888, 0.276, 0.584, 0.124, 0.257, 0x747a79);
  for (let j = 0; j < 3; j++)
    box(unit, -0.13 + 0.13 * j, 1.071, 0.304, 0.09, 0.052, 0.039, [0xffda77, 0x6bc7b2, 0xdc8064][j]);
  box(unit, 0, 0.629, 0.283, 0.287, 0.058, 0.036, dark);
  block(x, z, Math.abs(yaw) === H ? 0.78 : 0.817, Math.abs(yaw) === H ? 0.82 : 0.79, 1.906);
}
