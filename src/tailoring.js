// The same section curves drive the garment, its welts and the curved patches.
// Coordinates stay in the existing joint frames, in metres.
import {
  T,
  PI,
  TAU,
  group,
  ball,
  beam,
  mat,
  canvas,
  surface,
  clamp,
  V,
  bake,
  withSeed,
  rand,
} from './kit.js';
import { sweep } from './faces.js';

const dark = 0x16253d,
  milk = 0xf3e7cb;
const shade = (c, k) => new T.Color(c).multiplyScalar(k);

const bell = (t, r) => Math.exp(-((t / r) ** 2));

// Adaptive sections avoid flat facets on sleeves, while distant students use
// fewer rings. The fourth and fifth entries shift a section relative to the joint.
function section(rows, y) {
  let i = 1;
  while (i < rows.length - 1 && y > rows[i][0]) i++;
  const a = rows[i - 1],
    b = rows[i],
    t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3, 4].map((k) => (a[k] || 0) * (1 - t) + (b[k] || 0) * t);
}
function cloth(g, rows, c, n = 14, folds = 0, detail = 1) {
  const v = [],
    idx = [],
    col = [];
  const bottom = rows[0][0],
    h = rows.at(-1)[0] - bottom;
  const levels = [bottom];
  for (let j = 1; j < rows.length; j++)
    for (let k = 1; k <= detail; k++)
      levels.push(rows[j - 1][0] + ((rows[j][0] - rows[j - 1][0]) * k) / detail);
  function point(y, a, raise = 0, record = false) {
    const [w, d, x, z] = section(rows, y),
      sx = Math.sin(a),
      sz = Math.cos(a);
    const u = (y - bottom) / h;
    let wave = 0,
      tone = 1;
    if (folds) {
      const side = Math.abs(sx);
      const scale = folds === 1 ? 1 : 0.56;
      const tension = folds === 1 ? 0.14 + 0.78 * side ** 2 + 0.16 * Math.cos(u * 9) : 0.69;
      const high = folds === 1 ? 0.04 + 0.29 * side : 1;
      const curve = 2.8 * Math.sin(a * 2 + 0.6) + 0.62 * Math.sin(4 * a + 3 * u);
      const run = Math.sin(35 * u + curve) + 0.36 * Math.cos(73 * u + curve * 1.34);
      const crease = Math.sin(14 * a + u * 4.6) + 0.43 * Math.sin(24 * a - 3.8 * u);
      wave =
        scale * (0.0067 * run * tension + 0.0039 * crease * high) * Math.max(0, Math.sin(PI * u)) ** 0.54;
      tone = 0.955 + Math.min(0.04, 13.2 * wave) - 0.114 * bell(u, 0.146) - 0.103 * bell(1 - u, 0.126);
      if (folds === 1) tone -= 0.16 * bell(side - 1, 0.113) * bell(u - 0.721, 0.288);
    }
    if (record) col.push(tone, tone, tone);
    return [x + (w + raise + wave) * sx, y, z + (d + raise + wave) * sz];
  }
  for (const [j, y] of levels.entries())
    for (let k = 0; k < n; k++) {
      v.push(...point(y, (k * TAU) / n, 0, true));
      const a = j * n + k,
        b = j * n + ((k + 1) % n);
      if (j) idx.push(a - n, b - n, a, a, b - n, b);
      if (k > 0 && k < n - 1) {
        if (j === 0) idx.push(0, k + 1, k);
        if (j === levels.length - 1) idx.push(j * n, a, a + 1);
      }
    }
  surface(g, v, idx, c, null, col);
  return point;
}
function strip(g, point, ink, path, width = 0.002, height = 0.003) {
  const v = [],
    idx = [],
    uv = [];
  for (const [i, [y, a]] of path.entries()) {
    for (const s of [-1, 1]) {
      v.push(...point(y, a + s * width, height));
      uv.push((s + 1) / 2, i / (path.length - 1));
    }
    const j = 2 * i;
    if (i) idx.push(j - 2, j - 1, j, j, j - 1, j + 1);
  }
  surface(g, v, idx, ink, uv);
}
function curve(g, point, start, end, y1, y2, r, ink, lift = 0.004, n = 15) {
  const pts = [];
  for (let i = 0; i <= n; i++)
    pts.push([...point(y1 + ((y2 - y1) * i) / n, start + ((end - start) * i) / n, lift), r]);
  sweep(g, pts, ink, n, 5);
}
function piping(g, point, y, h, c, n) {
  const v = [],
    idx = [];
  for (let j = 0; j <= 3; j++)
    for (let i = 0; i < n; i++) {
      v.push(...point(y + (h * j) / 3, (TAU * i) / n, j === 0 || j === 3 ? 0.0018 : 0.0034));
      const k = j * n + i,
        b = j * n + ((i + 1) % n);
      if (j) idx.push(k - n, b - n, k, k, b - n, b);
    }
  surface(g, v, idx, c);
}
function badge(g, point, ink, y1, y2, start, end) {
  const v = [],
    uv = [],
    idx = [],
    n = ink.map ? 24 : 8;
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = i / n,
        y = j / n;
      v.push(...point(y1 + y * (y2 - y1), start + (end - start) * x, 0.005));
      uv.push(x, y);
      const k = j * (n + 1) + i;
      if (i && j) idx.push(k - n - 2, k - n - 1, k, k, k - 1, k - n - 2);
    }
  surface(g, v, idx, ink, uv).castShadow = false;
}
const crest = mat(0xffffff, {
  map: canvas(256, 256, (c, w) => {
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.font = '900 226px Georgia,serif';
    for (const [width, tint] of [
      [26, '#15233d'],
      [16, '#ffecc7'],
      [5, '#132440'],
    ]) {
      c.strokeStyle = tint;
      c.lineWidth = width;
      c.strokeText('N', w / 2, 207);
    }
    c.fillStyle = '#192b47';
    c.fillText('N', w / 2, 207);
    c.strokeStyle = '#ffffff34';
    c.lineWidth = 1.6;
    c.globalCompositeOperation = 'source-atop';
    for (let i = -60; i < 125; i++) {
      c.beginPath();
      c.moveTo(i * 4, 0);
      c.lineTo(i * 4 - 90, w);
      c.stroke();
    }
  }),
  alphaTest: 0.38,
  side: T.DoubleSide,
});
export function jacketBody(g, { hero, skin, coat, varsity, style }) {
  const n = hero ? 44 : 16;
  const point = cloth(
    g,
    [
      [0.939, 0.181, 0.123],
      [0.967, 0.193, 0.133],
      [0.991, 0.202, 0.146],
      [1.016, 0.212, 0.142],
      [1.039, 0.207, 0.149],
      [1.06, 0.205, 0.143],
      [1.118, 0.191, 0.136],
      [1.213, 0.194, 0.134, 0, -0.004],
      [1.313, 0.212, 0.147, 0, -0.013],
      [1.388, 0.224, 0.137, 0, -0.017],
      [1.435, 0.224, 0.124, 0, -0.016],
      [1.465, 0.206, 0.116, 0, -0.014],
      [1.498, 0.154, 0.101, 0, -0.015],
      [1.526, 0.092, 0.079, 0, -0.016],
    ],
    coat,
    n,
    1,
    hero ? 3 : 1
  );
  cloth(
    g,
    [
      [1.473, 0.091, 0.074, 0, -0.014],
      [1.521, 0.067, 0.062, 0, -0.018],
      [1.558, 0.053, 0.056, 0, -0.023],
      [1.611, 0.052, 0.061, 0, -0.028],
      [1.647, 0.053, 0.052, 0, -0.034],
    ],
    hero ? new T.MeshPhongMaterial({ color: skin, specular: 0x121111 }) : skin,
    hero ? 28 : 14
  );
  const seam = hero ? dark : shade(coat, 0.63);
  const rib = hero ? dark : shade(coat, 0.544);
  for (const [y, w, d, h, c] of [
    [0.913, 0.196, 0.149, 0.051, rib],
    [0.943, 0.196, 0.15, 0.011, hero ? milk : rib],
    [0.956, 0.197, 0.148, 0.016, rib],
    [0.97, 0.198, 0.147, 0.011, hero ? coat : rib],
  ]) {
    cloth(
      g,
      [
        [y - h / 2, w, d],
        [y + h / 2, w + 0.002, d + 0.002],
      ],
      c,
      n
    );
  }
  cloth(
    g,
    [
      [1.497, 0.113, 0.082, 0, -0.012],
      [1.519, 0.099, 0.086, 0, -0.017],
      [1.547, 0.083, 0.073, 0, -0.019],
      [1.558, 0.076, 0.068, 0, -0.021],
    ],
    rib,
    n
  );
  if (!hero) {
    if (style % 2 === 0) curve(g, point, PI, PI, 0.973, 1.505, 0.0041, shade(coat, 0.43), 0.006, 24);
    else {
      // The gathered hood follows the back rather than intersecting the chin.
      sweep(
        g,
        [
          [-0.102, 1.503, -0.062, 0.017],
          [-0.104, 1.448, 0.073, 0.044],
          [0, 1.379, 0.123, 0.051],
          [0.104, 1.448, 0.073, 0.044],
          [0.102, 1.503, -0.062, 0.017],
        ],
        shade(coat, 0.84),
        16,
        7
      );
      for (const s of [-1, 1]) {
        const a = PI + s * 0.21;
        curve(g, point, a, PI + s * 0.32, 1.32, 1.502, 0.0032, milk, 0.007, 13);
        ball(g, ...point(1.32, a, 0.007), 0.0043, 0.008, 0.0043, dark, 7);
      }
    }
    return;
  }
  const threadGold = shade(coat, 0.68);
  for (const [y, w, d, c] of [
    [1.539, 0.089, 0.078, milk],
    [1.526, 0.098, 0.086, coat],
  ])
    cloth(
      g,
      [
        [y - 0.003, w + 0.002, d + 0.002, 0, -0.019],
        [y + 0.003, w, d, 0, -0.019],
      ],
      c,
      36
    );
  for (let k = 0; k < 54; k++) {
    const a = (TAU * k) / 54;
    beam(
      g,
      V(0.196 * Math.sin(a), 0.891, 0.149 * Math.cos(a)),
      V(0.198 * Math.sin(a), 0.935, 0.151 * Math.cos(a)),
      0.00151,
      0x2b3c53,
      0.00138,
      4
    );
  }
  badge(g, point, varsity, 1.081, 1.426, -0.816, 0.816);
  badge(g, point, crest, 1.305, 1.429, PI + 0.26, PI + 0.85);
  const path = Array.from({ length: 46 }, (_, i) => [0.967 + i * (0.555 / 45), PI]);
  strip(g, point, seam, path, 0.063, 0.006);
  for (let i = 0; i < 7; i++) {
    const p = point(1.008 + i * 0.077, PI, 0.01);
    ball(g, ...p, 0.0089, 0.0089, 0.004, 0x8e5e2a, 10);
    ball(g, p[0], p[1], p[2] - 0.0028, 0.0067, 0.0067, 0.003, 0xe7c28b, 9);
  }
  for (const s of [-1, 1]) {
    curve(g, point, PI + 0.079 * s, PI + 0.079 * s, 0.974, 1.485, 0.00168, threadGold, 0.003, 36);
    curve(g, point, PI + s * 0.511, PI + s * 1.04, 1.032, 1.165, 0.012, dark, 0.003, 16);
    curve(g, point, PI + s * 0.55, PI + s * 1.07, 1.023, 1.156, 0.00245, milk, 0.007, 16);
    curve(g, point, s * 1.27, s * 1.34, 1.004, 1.356, 0.0022, threadGold, 0.002, 17);
    curve(g, point, s * 1.119, s * 0.424, 1.406, 1.508, 0.0026, threadGold, 0.003, 13);
  }
}
// Sample the complete garment in the upper joint's rest frame. Both sets of
// stitching still use the local coordinates of the joint they follow.
function continuousCloth(top, fore, upper, lower, c, n, detail) {
  const { x, y, z } = fore.parent.position;
  const rows = lower.map(([h, w, d, u = 0, v = 0]) => [h + y, w, d, u + x, v + z]);
  const p = cloth(top, [...rows, ...upper.slice(1)], c, n, 2, detail);
  return [
    p,
    (h, a, t) => {
      const [px, py, pz] = p(h + y, a, t);
      return [px - x, py - y, pz - z];
    },
  ];
}
export function sleeves(top, fore, s, { hero, coat, skin }) {
  const c = hero ? milk : coat,
    n = hero ? 24 : 12;
  const upper = [
    [-0.317, 0.056, 0.059, s * 0.053, 0.019],
    [-0.292, 0.071, 0.077, s * 0.053, 0.023],
    [-0.242, 0.076, 0.082, s * 0.046, 0.02],
    [-0.208, 0.073, 0.08, s * 0.041, 0.014],
    [-0.15, 0.08, 0.086, s * 0.029, 0.01],
    [-0.073, 0.083, 0.095, s * 0.023, 0.005],
    [-0.014, 0.08, 0.094, s * 0.016, 0],
    [0.033, 0.069, 0.086, s * 0.006],
    [0.064, 0.05, 0.067, -s * 0.012],
    [0.081, 0.021, 0.032, -s * 0.034],
  ];
  const lower = [
    [-0.248, 0.052, 0.056, 0, -0.036],
    [-0.229, 0.063, 0.064, s * 0.006, -0.034],
    [-0.205, 0.069, 0.069, s * 0.004, -0.03],
    [-0.192, 0.063, 0.069, s * 0.003, -0.026],
    [-0.174, 0.069, 0.073, s * 0.006, -0.024],
    [-0.122, 0.073, 0.076, s * 0.01, -0.016],
    [-0.069, 0.072, 0.076, s * 0.008, -0.004],
    [-0.021, 0.074, 0.077, s * 0.003, 0],
    [0.019, 0.064, 0.065],
    [0.032, 0.052, 0.053],
  ];
  if (!hero) {
    cloth(top, upper, c, n, 2);
    ball(fore, 0, 0, 0, 0.07, 0.072, 0.074, c, 9);
    cloth(fore, lower, c, n, 2);
  }
  const [p, p2] = hero ? continuousCloth(top, fore, upper, lower.slice(0, -2), c, n, 3) : [];
  if (hero) {
    for (const [y, h, color] of [
      [-0.175, 0.023, coat],
      [-0.137, 0.017, dark],
      [-0.108, 0.005, 0xab9f89],
    ]) {
      piping(top, p, y, h, color, n);
    }
    curve(top, p, 0, 0, -0.231, 0.055, 0.0018, 0xc8bba3, 0.002, 20);
  }
  const band = hero ? dark : shade(coat, 0.58);
  cloth(
    fore,
    [
      [-0.289, 0.044, 0.046, 0, -0.043],
      [-0.271, 0.048, 0.05, 0, -0.041],
      [-0.235, 0.059, 0.061, 0, -0.035],
    ],
    band,
    n
  );
  if (hero) {
    for (const [y, w, c] of [
      [-0.268, 0.051, coat],
      [-0.252, 0.056, milk],
    ])
      cloth(
        fore,
        [
          [y - 0.005, w, w + 0.002, 0, -0.04],
          [y + 0.005, w + 0.002, w + 0.004, 0, -0.04],
        ],
        c,
        n
      );
    curve(fore, p2, 0.31, 0.012, -0.229, -0.015, 0.00145, 0xbeb39c, 0.0018, 17);
  }
  const palm = group(hero ? null : fore, 0, -0.276, -0.042);
  palm.rotation.x = 0.138;
  palm.rotation.z = -0.095 * s;
  cloth(
    palm,
    [
      [-0.098, 0.021, 0.039, 0, -0.003],
      [-0.071, 0.027, 0.044],
      [-0.04, 0.027, 0.036],
      [-0.002, 0.031, 0.031],
    ],
    skin,
    hero ? 14 : 8
  );
  ball(palm, -s * 0.016, -0.054, -0.026, 0.019, 0.032, 0.021, skin, 9);
  let fingers;
  if (hero) {
    fingers = group(null, 0, -0.087, 0);
    for (let i = 0; i < 4; i++) {
      const z = -0.033 + i * 0.0219,
        dy = [0.059, 0.069, 0.064, 0.049][i],
        rad = [0.0113, 0.0117, 0.011, 0.0097][i];
      sweep(
        fingers,
        [
          [0.003 * s, 0.012, z, rad],
          [0.007 * s, -0.01, z, rad * 0.98],
          [-0.004 * s, -0.01 - dy * 0.58, z - 0.004, rad * 0.901],
          [-s * 0.031, -0.003 - dy, z - 0.009, rad * 0.73],
          [-s * 0.039, 0.002 - dy, z - 0.01, 0.002],
        ],
        skin,
        9,
        7
      );
      ball(fingers, 0.011 * s, -0.01, z, 0.005, 0.009, 0.008, shade(skin, 0.942), 7);
    }
  } else ball(palm, -0.004 * s, -0.109, -0.003, 0.021, 0.039, 0.038, skin, 8);
  sweep(
    palm,
    [
      [-s * 0.009, -0.042, -0.025, 0.018],
      [-s * 0.027, -0.064, -0.041, 0.015],
      [-s * 0.038, -0.091, -0.044, 0.011],
      [-s * 0.036, -0.103, -0.042, 0.004],
    ],
    skin,
    hero ? 9 : 5,
    7
  );
  // Keep the fingers hinged at the knuckles after merging the forearm.
  if (fingers) {
    bake(fingers);
    bake(palm);
    palm.add(fingers);
    return { palm, fingers };
  }
}

export function waist(g, { hero, denim }) {
  cloth(
    g,
    [
      [0.787, 0.124, 0.082, 0, 0.011],
      [0.858, 0.173, 0.123, 0, 0.01],
      [0.915, 0.178, 0.124],
      [0.943, 0.155, 0.107],
    ],
    denim,
    hero ? 26 : 12
  );
}
export function trousers(thigh, shin, s, { hero, denim }) {
  const n = hero ? 26 : 12;
  const thighRows = [
    [-0.432, 0.062, 0.065, s * 0.012],
    [-0.396, 0.073, 0.081, s * 0.013],
    [-0.36, 0.079, 0.085, s * 0.011, -0.004],
    [-0.322, 0.075, 0.083, s * 0.012],
    [-0.283, 0.079, 0.09, s * 0.012],
    [-0.146, 0.089, 0.105, s * 0.007],
    [-0.053, 0.093, 0.113, s * 0.002],
    [0.014, 0.09, 0.105],
    [0.061, 0.076, 0.092],
  ];
  const shinRows = [
    [-0.384, 0.058, 0.059, s * 0.025],
    [-0.351, 0.064, 0.068, s * 0.024],
    [-0.331, 0.069, 0.074, s * 0.023, 0.003],
    [-0.307, 0.064, 0.069, s * 0.025, 0.004],
    [-0.279, 0.067, 0.073, s * 0.023, 0.006],
    [-0.177, 0.072, 0.084, s * 0.02, 0.013],
    [-0.097, 0.074, 0.084, s * 0.018, 0.007],
    [-0.035, 0.071, 0.076, s * 0.014],
    [0.024, 0.069, 0.075, s * 0.013],
  ];
  if (!hero) {
    cloth(thigh, thighRows, denim, n, 2);
    cloth(shin, shinRows, denim, n, 2);
    ball(shin, s * 0.013, -0.007, 0, 0.074, 0.078, 0.08, denim, 8);
    return;
  }
  const [upper, lower] = continuousCloth(thigh, shin, thighRows, shinRows.slice(0, -1), denim, n, 4);
  const hem = shade(denim, 1.69);
  const stitch = 0x88705a;
  for (const [g, p, y1, y2] of [
    [thigh, upper, -0.39, -0.008],
    [shin, lower, -0.361, -0.026],
  ]) {
    for (const offset of [-0.05, 0.05])
      curve(g, p, s * 1.55 + offset, s * 1.64 + offset, y1, y2, 0.00126, hem, 0.003, 33);
  }
  cloth(
    shin,
    [
      [-0.385, 0.06, 0.062, s * 0.025],
      [-0.363, 0.065, 0.068, s * 0.024],
    ],
    hem,
    24
  );
  curve(shin, lower, -PI, PI, -0.372, -0.372, 0.0014, 0x384863, 0.005, 26);

  badge(thigh, upper, shade(denim, 1.24), -0.126, -0.045, -0.58, 0.58);
  for (const side of [-1, 1]) {
    curve(thigh, upper, side * 0.58, side * 0.58, -0.124, -0.041, 0.00139, stitch, 0.007, 10);
    curve(thigh, upper, 0, side * 0.58, -0.147, -0.124, 0.00144, stitch, 0.007, 8);
  }
  curve(thigh, upper, -0.58, 0.58, -0.054, -0.054, 0.00146, stitch, 0.007, 14);
}

export function sneakers(shoe, { hero }) {
  // Keep the heel, contact plane and toe pivot consistent with strideFoot.
  const n = hero ? 24 : 12,
    red = 0x9a3827,
    white = 0xf9efdc;
  cloth(
    shoe,
    [
      [0, 0.068, 0.145, 0, -0.039],
      [0.016, 0.073, 0.155, 0, -0.04],
      [0.022, 0.073, 0.155, 0, -0.04],
    ],
    hero ? 0x633d31 : dark,
    n
  );
  cloth(
    shoe,
    [
      [0.015, 0.074, 0.156, 0, -0.04],
      [0.036, 0.075, 0.158, 0, -0.04],
      [0.05, 0.073, 0.155, 0, -0.039],
    ],
    white,
    n
  );
  const upper = cloth(
    shoe,
    [
      [0.045, 0.072, 0.152, 0, -0.038],
      [0.067, 0.07, 0.147, 0, -0.036],
      [0.081, 0.068, 0.138, 0, -0.029],
      [0.09, 0.066, 0.119, 0, -0.015],
      [0.106, 0.065, 0.098],
      [0.134, 0.064, 0.085, 0, 0.006],
      [0.151, 0.061, 0.076, 0, 0.006],
      [0.161, 0.057, 0.07, 0, 0.008],
    ],
    hero ? 0xe5dbca : 0x464b54,
    n
  );
  if (!hero) return;
  strip(
    shoe,
    upper,
    red,
    [
      [0.047, 0],
      [0.065, 0],
      [0.082, 0],
      [0.093, 0],
      [0.108, 0],
      [0.123, 0],
    ],
    0.753,
    0.003
  );
  cloth(
    shoe,
    [
      [0.135, 0.066, 0.086, 0, 0.006],
      [0.15, 0.063, 0.081, 0, 0.006],
      [0.159, 0.06, 0.074, 0, 0.007],
    ],
    red,
    n
  );
  cloth(
    shoe,
    [
      [0.158, 0.061, 0.076, 0, 0.007],
      [0.166, 0.058, 0.072, 0, 0.007],
    ],
    dark,
    n
  );
  for (const sign of [-1, 1]) {
    curve(shoe, upper, sign * 1.16, sign * 2.05, 0.118, 0.055, 0.008, red, 0.002, 13);
    curve(shoe, upper, sign * 1.49, sign * 2.31, 0.119, 0.059, 0.004, red, 0.002, 13);
    curve(shoe, upper, sign * 1.008, sign * 1.833, 0.106, 0.05, 0.00127, 0x99796a, 0.0025, 10);
  }
  curve(shoe, upper, 2.018, TAU - 2.018, 0.071, 0.071, 0.00182, 0xbda991, 0.003, 19);
  for (let j = 0; j < 5; j++) {
    const y = 0.085 + 0.0129 * j;
    for (const sign of [-1, 1]) {
      const p = upper(y, PI + sign * 0.512, 0.003);
      ball(shoe, ...p, 0.0066, 0.005, 0.005, 0x674f43, 7);
      curve(shoe, upper, PI + sign * 0.515, PI - sign * 0.515, y, y + 0.01, 0.00346, white, 0.007, 11);
    }
  }
}

// Use object-space coordinates on the baked parts so the weave follows the joints.
// Mipmaps average the tiny fibres to a neutral tint beyond portrait range.
const twill = withSeed(1336, () => {
  const map = canvas(256, 256, (ctx, w, h) => {
    const p = ctx.createImageData(w, h);
    for (let i = 0; i < p.data.length; i += 4) {
      const x = (i / 4) % w,
        y = Math.floor(i / (4 * w));
      const value =
        234 + rand(-11, 11) + 8 * Math.sin(((x + 2 * y) * PI) / 4) + 6 * Math.cos(((y - x) * PI) / 2);
      p.data.set([value, value, value, 255], i);
    }
    ctx.putImageData(p, 0, 0);
  });
  return new T.MeshPhongMaterial({
    map,
    vertexColors: true,
    color: new T.Color(1.16, 1.16, 1.16),
    specular: 0x101010,
    shininess: 14,
  });
});
export function finishCloth(parts) {
  for (const part of parts) {
    for (const mesh of part.children) {
      if (!mesh.isMesh || !mesh.material.vertexColors) continue;
      const geom = mesh.geometry,
        pos = geom.attributes.position,
        uv = [];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i);
        uv.push(5.3 * x + 3.2 * z, 4.9 * y - 1.36 * z);
      }
      geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      mesh.material = twill;
    }
  }
}

// Blend the two joint transforms across the elbow or knee. The same bones
// are animated by locomotion, sports, portraits and driving.
export function bindGarment(limb, joint, top, fore) {
  top.add(fore);
  fore.position.copy(joint.position);
  bake(top);
  finishCloth([top]);
  const shell = top.children[0];
  const geo = shell.geometry,
    pos = geo.attributes.position;
  const ids = [],
    weights = [];
  for (let i = 0; i < pos.count; i++) {
    const t = clamp(0.5 + (joint.position.y - pos.getY(i)) / 0.27, 0, 1);
    const w = t * t * (3 - 2 * t);
    ids.push(0, 1, 0, 0);
    weights.push(1 - w, w, 0, 0);
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  const clothMesh = new T.SkinnedMesh(geo, shell.material);
  clothMesh.castShadow = clothMesh.receiveShadow = true;
  top.remove(shell);
  top.add(clothMesh);
  limb.updateWorldMatrix(true, true);
  clothMesh.bind(new T.Skeleton([limb, joint]));
  // Covers both the bent and straight limb in local space.
  clothMesh.boundingSphere = new T.Sphere(V(0, -0.266, 0), 0.768);
}
