// A continuous face surface, with smaller pieces fitted to the same profile.
// Head-local dimensions are in millimetres. Forward is -Z.
import { T, TAU, PI, V, group, surface, ball, clamp, mat, canvas, bake, rand, withSeed } from './kit.js';

import { cropHair, wireGlasses } from './playerLook.js';

const base = [
  // Height, half-width, front and back of skull
  [-113, 2, -67, -60],
  [-110, 21, -83, -41],
  [-104, 33, -89, -20],
  [-95, 46, -90, 2],
  [-83, 56, -88, 22],
  [-70, 63, -90, 37],
  [-52, 69, -91, 54],
  [-36, 73, -89, 70],
  [-20, 76, -88, 84],
  [-7, 76, -87, 92],
  [7, 75, -90, 96],
  [20, 74, -92, 98],
  [40, 76, -90, 97],
  [60, 75, -84, 93],
  [76, 69, -74, 85],
  [92, 59, -57, 71],
  [104, 46, -42, 58],
  [114, 24, -22, 39],
  [118, 1, 5, 9],
];
const bell = (x, y, w, h) => Math.exp(-((x * x) / (w * w) + (y * y) / (h * h)));
const tint = (col, k) => new T.Color(col).multiplyScalar(k);
// Swept, tapered sections let the brows, hair, lips and ears cast their own shadows.
export function sweep(g, points, ink, sections = 12, sides = 6, squash = 1) {
  const vs = [],
    ids = [],
    light = [];
  const spline = new T.CatmullRomCurve3(points.map(([x, y, z]) => V(x, y, z)));
  const previous = V(0, 0, 1);
  for (let j = 0; j <= sections; j++) {
    const f = j / sections,
      p = spline.getPoint(f),
      t = spline.getTangent(f);
    const index = f * (points.length - 1),
      i = Math.min(points.length - 2, Math.floor(index));
    const r = points[i][3] + (points[i + 1][3] - points[i][3]) * (index - i);
    if (Math.abs(previous.dot(t)) > 0.99) previous.set(0, 1, 0);
    const a = V().crossVectors(previous, t).normalize();
    const b = previous.crossVectors(t, a).normalize();
    for (let k = 0; k < sides; k++) {
      const th = (TAU * k) / sides;
      const q = p
        .clone()
        .addScaledVector(a, r * Math.cos(th))
        .addScaledVector(b, r * squash * Math.sin(th));
      vs.push(q.x, q.y, q.z);
      const value = 0.79 + 0.21 * Math.sin(f * PI);
      light.push(value, value, value);
      const u = j * sides + k,
        v = j * sides + ((k + 1) % sides);
      if (j) ids.push(u - sides, v - sides, u, u, v - sides, v);
    }
  }
  return surface(g, vs, ids, ink, null, light);
}
function form(y, shape) {
  let i = 1;
  while (i < base.length - 1 && y > base[i][0]) i++;
  const b = base[i - 1],
    c = base[i],
    a = base[Math.max(i - 2, 0)],
    d = base[Math.min(i + 1, base.length - 1)];
  const t = clamp((y - b[0]) / (c[0] - b[0]), 0, 1);
  const at = (k) =>
    b[k] +
    (c[k] - b[k]) * t * t * (3 - 2 * t) +
    t *
      (1 - t) *
      (c[0] - b[0]) *
      (((1 - t) * (c[k] - a[k])) / (c[0] - a[0]) - (t * (d[k] - b[k])) / (d[0] - b[0]));
  if (shape.player) {
    // Broad cheek plane, rounder jaw and a shorter chin in profile.
    return [
      at(1) * (1 + 0.095 * bell(0, y + 72, 1, 37) + 0.041 * bell(0, y + 28, 1, 28)),
      at(2) + 5.7 * bell(0, y + 105, 1, 17) - 1.95 * bell(0, y + 49, 1, 26),
      at(3),
    ];
  }
  return [at(1) * (1 - shape.taper * bell(0, y + 87, 1, 42)), at(2), at(3)];
}
function relief(x, y, shape) {
  const u = Math.abs(x);
  if (shape.player)
    return (
      4.3 * bell(u - 32, y + 6, 21, 11) -
      2.9 * bell(u - 35, y - 10, 20, 7) -
      5.1 * bell(u - 42, y + 39, 31, 35) -
      1.6 * bell(u - 48, y + 66, 27, 30) -
      7.9 * bell(x, y + 22, 10, 28) -
      15.9 * bell(x, y + 38, 11.7, 10.9) -
      9.7 * bell(u - 12.2, y + 43, 6.5, 6.8) +
      2.3 * bell(x, y + 52, 3.6, 6.2) -
      4.7 * bell(x, y + 65, 24, 15) +
      2.5 * bell(u - 21, y + 67, 4.8, 5) -
      3.3 * bell(x, y + 93, 23, 12) +
      2.4 * bell(x, y + 80, 18, 5)
    );
  return (
    6.4 * bell(u - 32, y + 6, 20, 13) -
    4 * bell(u - 34, y - 11, 21, 8) -
    4.85 * bell(u - 40, y + 26, 24, 20) +
    2.45 * bell(u - 55, y + 58, 19, 25) -
    11.5 * bell(x, y + 19, 8.4, 30) -
    18.3 * bell(x, y + 39, 10.1, 10) -
    8.6 * bell(u - 11.5, y + 43, 6.3, 6.2) +
    1.7 * bell(x, y + 52, 3.2, 6.1) -
    5.8 * bell(x, y + 65, 25, 15) +
    1.9 * bell(u - 23, y + 67, 4, 6) -
    3 * bell(x, y + 94, 19, 9) +
    3.6 * bell(x, y + 81, 17, 5)
  );
}
function depth(x, y, shape) {
  const [w, f, b] = form(y, shape),
    r = Math.max(0.00001, 1 - (x / w) ** 2);
  return (f + b) / 2 + ((f - b) / 2) * r ** 0.315 + relief(x, y, shape) * r;
}
function sculpt(g, skin, shape, fine) {
  const vs = [],
    ids = [],
    tone = [];
  const n = fine ? 96 : 34,
    levels = fine ? 79 : 29;
  for (let j = 0; j <= levels; j++) {
    const y = -113 + (231 * j) / levels,
      [w, f, b] = form(y, shape);
    for (let k = 0; k < n; k++) {
      // Extra horizontal samples around the nose, without a seam on the cheeks.
      const a = (TAU * k) / n - 0.275 * Math.sin((TAU * k) / n);
      const x = w * Math.sin(a),
        u = Math.abs(x),
        c = Math.cos(a);
      const z = c > 0 ? depth(x, y, shape) : (b + f - (b - f) * c) / 2;
      vs.push(x, y, z);
      const shade = 1 - 0.34 * bell(0, y + 119, 1, 22) - 0.186 * bell(0, y - 65, 1, 36);
      const blush = c > 0 ? 0.086 * bell(u - 43, y + 33, 22, 16) + 0.08 * bell(x, y + 42, 16, 9) : 0;
      const ao =
        c > 0
          ? 0.31 * bell(u - 33, y + 3, 20, 10) +
            0.15 * bell(u - 12, y + 47, 8, 5) +
            0.151 * bell(x, y + 77, 19, 5) +
            0.085 * bell(x, y + 62, 27, 8) +
            0.085 * bell(u - 10, y + 16, 5, 19)
          : 0;
      const v =
        shade *
        (1 - ao - (c > 0 ? 0.105 * bell(u - 31, y - 30, 45, 16) : 0)) *
        (1 - 0.065 * bell(u - 56, y - 5, 24, 12));
      tone.push(v + blush * 0.2, v - blush * 1.33, v - blush * 0.87);
      const i = j * n + k,
        m = j * n + ((k + 1) % n);
      if (j) ids.push(i - n, i, m, m, m - n, i - n);
    }
  }
  surface(g, vs, ids, skin, null, tone);
}
const iris = withSeed(29241, () =>
  mat(0xffffff, {
    map: canvas(512, 144, (c, w, h) => {
      const white = c.createLinearGradient(0, 0, 0, h);
      for (const [stop, col] of [
        [0, '#775950'],
        [0.39, '#e1c8b8'],
        [0.63, '#ffefe1'],
        [1, '#ca9b88'],
      ])
        white.addColorStop(stop, col);
      c.fillStyle = white;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(251, 63);
      c.scale(1, 0.88);
      const iris = c.createRadialGradient(0, 0, 25, 0, 0, 94);
      iris.addColorStop(0, '#1c1416');
      iris.addColorStop(0.62, '#71472b');
      iris.addColorStop(0.86, '#49291d');
      iris.addColorStop(1, '#160f14');
      c.fillStyle = iris;
      c.beginPath();
      c.arc(0, 0, 94, 0, TAU);
      c.fill();
      for (let i = 0; i < 110; i++) {
        c.rotate(TAU / 110);
        c.strokeStyle = i % 2 ? '#1f100c8a' : '#ac865347';
        c.lineWidth = rand(1, 3.6);
        c.beginPath();
        c.moveTo(0, 34);
        c.lineTo(rand(-3, 4), rand(62, 85));
        c.stroke();
      }
      c.fillStyle = '#110f14';
      c.beginPath();
      c.arc(0, 0, 46, 0, TAU);
      c.fill();
      c.restore();
      const lid = c.createLinearGradient(0, 0, 0, 81);
      lid.addColorStop(0, '#201a21c4');
      lid.addColorStop(1, '#27161600');
      c.fillStyle = lid;
      c.fillRect(0, 0, w, 81);
      for (const [x, y, r] of [
        [212, 39, 17],
        [279, 89, 6],
      ]) {
        c.fillStyle = '#fffef2';
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      }
    }),
    side: T.DoubleSide,
  })
);
function eyes(g, skin, hair, shape, fine) {
  const raw = [],
    uv = [],
    idx = [],
    lid = tint(skin, 0.69);
  const look = group(g, 0, -6, 0);
  for (const s of [-1, 1]) {
    const top = [],
      bottom = [],
      fold = [],
      brow = [];
    const n = fine ? 24 : 10,
      offset = raw.length / 3;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        x = s * (16.5 + 31 * t);
      const centre = fine ? -8.37 + 2.35 * t : -7.7 + 2.37 * t;
      const a = Math.sin(PI * t) ** 0.74;
      const y1 = centre + (fine ? 4.35 : 5.72) * a,
        y2 = centre - (fine ? 2.87 : 3.82) * a;
      // Keep the whites inset under the dark upper edge.
      for (let j = 0; j < 4; j++) {
        const y = y2 + ((y1 - y2) * j) / 3;
        raw.push(x, y + 6, depth(x, y, shape) - 1.3 - a * (0.36 + 1.45 * Math.sin((j * PI) / 3)));
        uv.push(s === 1 ? t : 1 - t, clamp((y + 11.8) / 11.6, 0, 1));
        const p = offset + 4 * k + j;
        if (k && j) idx.push(p - 5, p - 4, p, p - 5, p, p - 1);
      }
      top.push([x, y1, depth(x, y1, shape) - 1.83, 0.28 + 1.03 * a + 0.24 * t]);
      bottom.push([x, y2, depth(x, y2, shape) - 1.16, 0.17 + 0.63 * a]);
      fold.push([x, y1 + 3.75 * a, depth(x, y1 + 3.75 * a, shape) - 0.67, 0.1 + 0.37 * a]);
      const bx = s * (fine ? 13.7 + 37.5 * t : 14.5 + 39 * t),
        by = fine
          ? 8.1 + 6.05 * Math.sin(t * PI * 0.75) - 1.27 * t * t
          : 10.2 + 4.7 * Math.sin(t * PI * 0.904) - 3.18 * t * t;
      brow.push([bx, by, depth(bx, by, shape) - 0.843, (1.21 + 2.24 * a) * (1 - 0.54 * t) + 0.66 * (1 - t)]);
    }
    sweep(g, brow, fine ? 0x47302e : hair, fine ? 17 : 7, 5, 0.42);
    sweep(g, fold, lid, fine ? 16 : 6, 4, 0.57);
    for (const pt of top) pt[1] += 6;
    for (const pt of bottom) pt[1] += 6;
    sweep(look, top, 0x281b1c, fine ? 21 : 8, 5, 0.8);
    sweep(look, bottom, lid, fine ? 17 : 8, 5, 0.83);
    if (fine)
      for (let i = 1; i < 19; i++) {
        const [x, y, z, r] = brow[i];
        sweep(
          g,
          [
            [x, y - r * 0.63, z - 0.46, 0.14],
            [x + 2.6 * s, y + 1.34, z + 0.1, 0.33],
            [x + 5 * s, y + 1.6, z + 1.3, 0.06],
          ],
          0x4e352b,
          4,
          4
        );
      }
  }
  surface(look, raw, idx, iris, uv);
  bake(look);
  return look;
}
function profile(g, skin, hair, shape, fine) {
  const crease = tint(skin, 0.328);
  const line = [],
    lower = [],
    upper = [];
  for (let i = -10; i <= 10; i++) {
    const t = i / 10,
      x = t * (fine ? 21 : 23);
    const r = Math.sqrt(1 - t * t),
      y = fine
        ? -65.86 - 1.45 * t * t + 0.44 * t + 0.35 * Math.cos(t * PI * 2.4) * r
        : -66.2 + 1.61 * t * t + 0.42 * Math.cos(t * PI * 2.5) * r;
    const z = depth(x, y, shape);
    line.push([x, y, z - 2.16, 0.36 + r * (fine ? 1.85 * r : 0.395)]);
    upper.push([
      x,
      y + (fine ? 3.14 : 1.64) * r,
      depth(x, y + 1.64 * r, shape) - 0.54,
      0.14 + r * (1.57 + 0.77 * bell(Math.abs(t) - 0.28, 0, 0.2, 1)),
    ]);
    lower.push([x, y - (fine ? 4.13 : 2.17) * r, depth(x, y - 2.17 * r, shape) - 0.41, 0.12 + r * 2.68]);
  }
  sweep(
    g,
    upper,
    new T.Color(skin).lerp(new T.Color(fine ? 0x8c3d40 : 0x853932), 0.69),
    fine ? 22 : 10,
    7,
    0.77
  );
  sweep(g, lower, new T.Color(skin).lerp(new T.Color(0xc25e58), 0.637), fine ? 22 : 10, 8, 0.88);
  sweep(g, line, fine ? 0x4e2928 : 0x68372f, fine ? 22 : 10, fine ? 7 : 5, 0.77);
  if (fine) {
    for (let i = 8; i <= 12; i++) {
      const [x, y, z] = line[i];
      ball(g, x, y + 0.65, z - 1.56, 1.73, 0.98, 0.58, 0xb49a8c, 7);
    }
    for (const [x, y, r] of [
      [32, -54, 0.53],
      [50, -44, 0.32],
      [24, -59, 0.29],
      [-38, -39, 0.34],
      [29, 5, 0.31],
    ]) {
      ball(g, x, y, depth(x, y, shape) - 0.15, r, r * 1.18, r, 0x865349, 6);
    }
  }
  for (const s of [-1, 1]) {
    ball(g, s * 9.8, -46.39, depth(9.8, -46.39, shape) - 0.19, 3.19, 1.27, 0.86, crease, 8).rotation.z =
      -s * 0.298;
    const ear = group(g, s * 76, -19, -4);
    ear.rotation.z = -s * 0.164;
    ball(ear, 0, 0, 0, 10.7, 25.5, 13.9, skin, fine ? 16 : 8);
    ball(ear, 6.9 * s, 2, -1, 4.81, 15.9, 9.42, tint(skin, 0.588), fine ? 12 : 7);
    if (fine) {
      sweep(
        ear,
        [
          [s * 9, -12, 6, 0.92],
          [s * 10, 1, 11, 2],
          [s * 8, 19, 8, 2.91],
          [s * 6, 23, -5, 2.84],
          [s * 8, 15, -10, 1.55],
        ],
        skin,
        13,
        6
      );
      sweep(
        ear,
        [
          [s * 8, -6, 6, 1],
          [s * 11, 4, 3, 2],
          [s * 10, 12, -1, 0.8],
        ],
        skin,
        8,
        6
      );
      ball(ear, 9.85 * s, -7.1, -7.23, 3.68, 5.47, 4.241, skin, 9);
    }
  }
}
function haircut(g, hair, style, distant = false) {
  const bob = style === 1,
    tied = style === 3,
    side = style === 2;
  const count = distant ? 12 : 26,
    m = distant ? 6 : 9;
  const v = [],
    idx = [],
    col = [];
  function cap(a, t, lift = 0) {
    const front = Math.cos(a),
      f = Math.max(front, 0);
    const edge =
      1.878 -
      0.642 * f ** 1.66 +
      0.648 * Math.max(-front, 0) +
      0.121 * Math.sin(a * 8 + 0.24) * f +
      0.041 * Math.sin(19 * a);
    const u = t * edge;
    const w = 87 + lift + (bob || tied ? 4 : 0);
    const x = Math.sin(a) * Math.sin(u) * w;
    const z = 5 - front * Math.sin(u) * (111 + lift);
    const y = 17 + (112 + lift) * Math.cos(u);
    return [x, y, z];
  }
  for (let j = 0; j <= m; j++) {
    for (let k = 0; k < count; k++) {
      const t = j / m,
        a = (k * TAU) / count;
      const r = cap(a, t, t > 0.975 ? -2 : 1);
      v.push(...r);
      const h = (1.11 + 0.125 * Math.cos(27 * a + t * 6)) * (1 + 0.101 * Math.sin(t * 5) - 0.321 * t * t);
      col.push(h, h, h);
      const i = j * count + k,
        l = j * count + ((k + 1) % count);
      if (j) idx.push(i - count, l, i, l, i - count, l - count);
    }
  }
  surface(g, v, idx, hair, null, col);
  if (distant) {
    if (tied) ball(g, 0, -27, 132, 27, 96, 29, hair, 7);
    if (bob) ball(g, 0, -26, 48, 86, 80, 57, hair, 9);
    return;
  }
  ball(g, 0, 107, 5, 44, 24.29, 53, hair, 12);
  const n = 17;
  // Crown to nape. A shallow curve changes direction around the part.
  for (let k = 0; k < n; k++) {
    const a = (k * TAU) / n,
      front = Math.cos(a);
    const end = rand(0.957, 1.043),
      w = rand(5.18, 10.4) * 1.45;
    const path = [];
    for (const [t, r] of [
      [0.054, 0.09],
      [0.286, 0.87],
      [0.622, 1],
      [0.873, 0.69],
      [end, 0.012],
    ]) {
      const curl = (1 - t) * (0.44 + 0.126 * Math.sin(a * 4.3));
      const p = cap(a + curl, t, Math.sin(t * PI) * rand(1.26, 4.87));
      if (t > 0.928 && bob && front < 0.51) {
        p[1] -= rand(51, 89);
        p[0] *= 1.054;
        p[2] += 13;
      }
      path.push([...p, r * w]);
    }
    sweep(g, path, tint(hair, rand(0.768, 1.824)), 5, 4, 0.753);
  }
  // Swept fringe, short temples and a few fine flyaway ends.
  for (const s of [-1, 1]) {
    const n = 6,
      part = side ? 0.5 : tied ? -0.22 : bob ? 0.045 : -0.29;
    for (let k = 0; k < n; k++) {
      const q = k / (n - 1);
      const a = part + s * (0.103 + 1.079 * q);
      const r = rand(6.74, 11.62);
      const x = Math.sin(a) * 79,
        z = -104 * Math.cos(a);
      const drop =
        (tied || side ? 53 : 32) +
        (s > 0 ? 4 : -1) -
        q * q * 30 +
        11 * Math.sin(q * 7.3 + s) +
        rand(-6.36, 7.18);
      const path = [
        [part * 65 + s * 34 * q, 102, -42 + 41 * q, 3.8],
        [x * 0.69 + part * 25, 111 - 33 * q, -78 + 23 * q, 1.17 * r],
        [x * 0.924 + part * 9, 84 - 36 * q, z * 0.86 - 13, 1.087 * r],
        [x, drop + 21, z - 1, 0.773 * r],
        [x - s * rand(5, 16), drop, z - rand(1, 7), 0.12],
      ];
      sweep(g, path, tint(hair, rand(1.04, 1.82)), 7, 5, 0.672);
    }
    sweep(
      g,
      [
        [s * 65, 54, -36, 9],
        [s * 76, 22, -21, 9.58],
        [s * 73, -22, -21, 1.43],
      ],
      hair,
      8,
      6
    );
    if (bob)
      for (let k = 0; k < 6; k++) {
        const z = 7 + k * 10;
        sweep(
          g,
          [
            [51 * s, 53, z, 12],
            [84 * s, 1, z, 17],
            [83 * s, -65, z + 3, 14],
            [67 * s, -117 + rand(-8, 11), z - 3, 5],
          ],
          tint(hair, rand(0.82, 1.62)),
          7,
          6
        );
      }
  }
  if (tied) {
    ball(g, 0, 43, 101, 37, 39, 37, hair, 12);
    ball(g, 0, 35, 126, 23, 24, 13, 0x302635, 10);
    for (let j = 0; j < 8; j++) {
      const x = rand(-24, 24);
      sweep(
        g,
        [
          [0, 43, 112, 12],
          [x, 23, 141, 19],
          [x * 0.71, -56, 157, 17],
          [x - 12, -143 + rand(-16, 21), 139, 1],
        ],
        tint(hair, rand(0.92, 1.67)),
        8,
        5
      );
    }
  }
}
function spectacles(g) {
  const ink = 0x322a28;
  for (const s of [-1, 1]) {
    const path = [];
    for (let j = 0; j <= 18; j++) {
      const a = (j * TAU) / 18;
      path.push([s * (33 + 23.9 * Math.cos(a)), -5 + 17.52 * Math.sin(a), -97 + Math.cos(a) * 3.5, 1.37]);
    }
    sweep(g, path, ink, 22, 5);
    sweep(
      g,
      [
        [s * 56, -3, -94, 1.6],
        [s * 70, 0, -86, 1.84],
        [s * 81, 3, 1, 1.64],
      ],
      ink,
      7,
      5
    );
  }
  sweep(
    g,
    [
      [-9, -2, -101, 1.24],
      [0, 1, -104, 1.53],
      [9, -2, -101, 1.24],
    ],
    ink,
    6,
    5
  );
}
const complexion = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x1d1918, shininess: 24 });
export function makeHead(head, skin, hair, style, fine, seed) {
  return withSeed(seed, () => {
    const shape = { player: fine, taper: [0.072, 0.105, 0.015, 0.153][style] };
    const sculpted = group(head);
    sculpted.scale.setScalar(0.001);
    sculpt(sculpted, skin, shape, fine);
    profile(sculpted, skin, hair, shape, fine);
    const look = eyes(sculpted, skin, hair, shape, fine);
    sculpted.remove(look);
    if (fine) {
      cropHair(sculpted, hair, sweep);
      wireGlasses(sculpted, sweep);
    } else {
      haircut(sculpted, hair, style);
      if (style === 2 || style === 3) spectacles(sculpted);
    }
    bake(head);
    if (fine) head.children[0].material = complexion;
    const socket = group(head);
    socket.scale.setScalar(0.001);
    socket.add(look);
    // Past portrait range a small head and the outer hair surface preserve
    // the silhouette without drawing individual locks, lips and eyelids.
    if (!fine) {
      const levels = new T.LOD(),
        near = group(),
        far = group();
      near.add(...head.children.slice());
      const mm = group(far);
      mm.scale.setScalar(0.001);
      ball(mm, 0, 1, 0, 76, 112, 93, skin, 12);
      for (const side of [-1, 1]) ball(mm, 33 * side, -6, -84, 14, 5, 4, hair, 6);
      haircut(mm, hair, style, true);
      bake(far);
      levels.addLevel(near, 0).addLevel(far, 16, 0.09);
      head.add(levels);
    }
    const phase = rand(0, 3.4),
      period = rand(3.5, 5.63);
    return (t) => {
      const u = (t + phase) % period;
      look.scale.y = u < 0.155 ? 1 - 0.97 * Math.sin((u / 0.155) * PI) ** 2 : 1;
    };
  });
}
