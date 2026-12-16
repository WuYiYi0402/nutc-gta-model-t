import { roadDetails } from './sidePaths.js';
import {
  withSeed,
  canvas,
  grain,
  surface,
  mat,
  tile,
  box,
  panel,
  flat,
  group,
  cyl,
  label,
  PI,
  blob,
} from './kit.js';
import { bench, lamp } from './scenery.js';
import { lanes } from './lanes.js';
// Offset the centreline with mitred joins. Shared world-space UVs keep pavers aligned at junctions.
function ribbon(g, points, width, y, color, shift = 0) {
  const verts = [],
    idx = [],
    uv = [];
  let dir = [0, 0];
  for (let j = 0; j < points.length; j++) {
    const [x, z] = points[j],
      next = points[j + 1];
    const old = dir;
    if (next) {
      const n = Math.hypot(next[0] - x, next[1] - z);
      dir = [(z - next[1]) / n, (next[0] - x) / n];
    }
    const miter = 1 + dir[0] * old[0] + dir[1] * old[1];
    for (const s of [-1, 1]) {
      const d = (width * 0.5 + s * shift) / miter;
      const a = x + s * (dir[0] + old[0]) * d,
        b = z + s * (dir[1] + old[1]) * d;
      verts.push(a, y, b);
      uv.push(a * 0.216, -b * 0.216);
    }
    const i = j * 2;
    if (j) idx.push(i - 2, i - 1, i, i, i - 1, i + 1);
  }
  surface(g, verts, idx, color, uv).castShadow = false;
}
// I-shaped interlocking pavers in the area around Zhongke. Widths and tones are estimates.
function interlock() {
  return canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#776c62';
    c.fillRect(0, 0, w, h);
    const dx = w / 16,
      dy = h / 28;
    for (let i = -1; i <= 16; i++)
      for (let j = -1; j <= 28; j++) {
        c.save();
        c.translate(i * dx, j * dy);
        c.fillStyle = ['#c1aea0', '#bdb4a8', '#bfafa2', '#b5aba2', '#b9aea0'][(i * 31 + j * 17 + 201) % 5];
        c.beginPath();
        for (const [x, y] of [
          [0, 0],
          [0.25, 0],
          [0.35, 0.13],
          [0.65, 0.13],
          [0.75, 0],
          [1, 0],
          [1, 1],
          [0.75, 1],
          [0.65, 1.13],
          [0.35, 1.13],
          [0.25, 1],
          [0, 1],
        ])
          c.lineTo(dx * x, dy * y);
        c.closePath();
        c.fill();
        c.lineWidth = 1.17;
        c.strokeStyle = '#5443399a';
        c.stroke();
        c.restore();
      }
    grain(c, w, h, 24);
  });
}
export function paths(g, block) {
  const brick = mat(0xffffff, { map: interlock() }),
    asphalt = mat(0xffffff, { map: tile('#777774', null, 0, 0, 47) }),
    stone = mat(0xffffff, { map: tile('#bfb3a1', '#54493d93', 9, 14, 28, true) }),
    clay = mat(0xffffff, { map: tile('#ad7661', '#4c30258a', 17, 28, 20, true) }),
    square = mat(0xffffff, { map: withSeed(503, () => tile('#b2b0a7', '#484d49b0', 15, 15, 24)) }),
    kerb = mat(0xffffff, { map: tile('#d2cec1', '#75665795', 6, 6, 31) }),
    grate = mat(0xffffff, { map: tile('#646461', '#232625ea', 39, 39, 15) });
  // Draw narrow side bands only. Full-width layers just millimetres apart flicker at shallow angles.
  const surfaced = lanes.filter((lane) => lane.kind !== 'existing');
  for (const { width, pts } of surfaced)
    for (const side of [-1, 1]) {
      ribbon(g, pts, 0.18, 0.028, kerb, side * (width * 0.5 + 0.355));
      ribbon(g, pts, 0.17, 0.031, grate, side * (width * 0.5 + 0.18));
      ribbon(g, pts, 0.095, 0.034, 0x8b6956, side * (width * 0.5 + 0.0475));
    }
  for (const { kind, width, pts } of surfaced) {
    const [y, m] =
      kind === 'square'
        ? [0.041, square]
        : kind === 'brick'
          ? [0.038, brick]
          : kind === 'paver'
            ? [0.037, stone]
            : kind === 'clay'
              ? [0.04, clay]
              : [0.043, asphalt];
    ribbon(g, pts, width, y, m);
  }
  // Extend the brick field into the two forecourts instead of a bare strip between paths.
  for (const [x, z, w, d] of [
    [-63.1, -111.39, 35.18, 10.04],
    [-104.48, -73, 7.81, 61],
    [-83.55, -40.09, 34.25, 8.63],
  ]) {
    ribbon(
      g,
      [
        [x - w / 2, z],
        [x + w / 2, z],
      ],
      d,
      0.033,
      brick
    );
  }
  // Entry court between the Hanying passage and Zhongshang's steps.
  for (const [x, z, w, d] of [
    [58.7, -181.2, 27.1, 12.56],
    [-1, -137.9, 15.91, 9.25],
  ]) {
    ribbon(
      g,
      [
        [x - w / 2, z],
        [x + w / 2, z],
      ],
      d,
      0.0325,
      stone
    );
    for (const s of [-1, 1]) {
      flat(g, x, 0.033, z + s * (d / 2 - 0.46), w - 0.67, 0.42, 0x8d5b48);
      flat(g, x + s * (w / 2 - 0.53), 0.033, z, 0.39, d - 0.66, 0x8d5b48);
    }
  }
  for (const [x, z, w] of [
    [-112.46, -8.46, 5.28],
    [-109.53, -68, 5.23],
    [29.72, -239.5, 4.36],
    [-150.55, -71.45, 4.44],
  ]) {
    const n = Math.floor(w / 0.39);
    for (let j = 0; j < n; j++) {
      const a = x + (j - (n - 1) / 2) * 0.39;
      box(g, a, 0.082, z, 0.382, 0.078, 0.378, j % 2 === 0 ? 0xd6a337 : 0x36383a);
      for (const s of [-1, 1]) box(g, a, 0.06, z + s * 0.23, 0.38, 0.049, 0.085, 0x404243);
    }
    for (const s of [-1, 1]) {
      const f = group(g, x + 0.86 * s, 0.058, z + 4 * s, s < 0 ? 0 : PI);
      flat(f, 0, 0, 0.41, 0.158, 1.828, 0xf7f3dc);
      for (const a of [-1, 1]) flat(f, 0.202 * a, 0, -0.424, 0.173, 0.814, 0xf7f3dc, -a * 0.54);
    }
  }
  // Crossing the street in front of Zhongji. Indicate the two separate sidewalks.
  flat(g, 186, 0.046, -116, 10.31, 4.79, 0x64656a);
  for (let j = 0; j < 9; j++) flat(g, 181.81 + j * 1.04, 0.05, -116, 0.489, 3.44, 0xe6e4d9);
  for (const z of [-119, -113]) flat(g, 186, 0.053, z, 9.82, 0.218, 0xebe1d3);
  // Surface drains, utility covers and tree wells.
  for (const [x, z] of [
    [-109.03, -81],
    [-81, -105.96],
    [-41.65, -137],
    [-9, -144.72],
    [43.1, -93.5],
    [41.39, -134],
    [51, -165.13],
    [115, -165.22],
    [149.92, -87],
    [99, -61.14],
    [50, -60.39],
    [-95, -40.35],
  ]) {
    cyl(g, x, 0.046, z, 0.347, 0.375, 0.021, 0x545752, 20);
    cyl(g, x, 0.056, z, 0.306, 0.306, 0.011, 0x787873, 20);
    for (let k = -2; k <= 2; k++) flat(g, x, 0.064, z + 0.081 * k, 0.437, 0.024, 0x464d4b);
  }
  for (const [x, z] of [
    ...Array.from({ length: 5 }, (_, i) => [46.7, -76.5 - i * 12]),
    ...Array.from({ length: 7 }, (_, i) => [48.84 + i * 13, -65.96]),
    ...Array.from({ length: 7 }, (_, i) => [-102, i === 5 ? -34.58 : -102 + i * 13]),
    ...Array.from({ length: 10 }, (_, i) => [[-32, -26, -19, -12, -5, 2, 9, 16, 23, 30][i], -138.9]),
  ]) {
    flat(g, x, 0.046, z, 1.547, 1.554, 0x80684c);
    for (let a = 0; a < 4; a++) {
      const f = group(g, x, 0, z, (a * PI) / 2);
      box(f, 0, 0.097, 0.845, 1.683, 0.163, 0.178, 0xb6aba1);
    }
  }
  for (const [x, z, s] of [
    [-106.13, -13, -1],
    [-105.92, -66, -1],
    [-106, -94, -1],
    [-67, -110.59, 1],
    [-46, -133, 1],
    [-25, -142.16, 1],
    [14, -142.01, -1],
    [38.7, -93, 1],
    [38.7, -122, 1],
    [38.7, -140, 1],
    [50, -168.22, 1],
    [72.76, -169.17, 1],
    [79, -65.33, 1],
    [103, -65.33, 1],
    [133, -65.33, 1],
    [146.31, -84, 1],
    [146.31, -114, 1],
    [146.31, -135, 1],
  ]) {
    lamp(g, x, z, s);
    block(x, z, 0.303, 0.303, 5.92);
  }
  for (const [x, z, a] of [
    [38.34, -97, -PI / 2],
    [38.34, -116, -PI / 2],
    [-28.58, -141.35, PI],
    [6.98, -141.35, PI],
    [68, -170.38, PI],
    [89, -65.08, 0],
    [128.5, -65.08, 0],
  ]) {
    // Seats face the route.
    bench(g, x, z, a === -PI / 2 ? PI / 2 : a);
    block(x, z, a === -PI / 2 ? 0.63 : 2.45, a === -PI / 2 ? 2.45 : 0.63, 1.1);
  }
  // Wayfinding boards are game aids. Preserve the clear path, including at every bend.
  for (const [x, z, yaw, first, second] of [
    [38.83, -73, 0, '↑　翰英樓・中商大樓', '←　昌明樓・花園廣場'],
    [38.21, -142, 0, '↑　翰英樓・圖書館', '←　昌明樓・活動中心'],
    [46.84, -169, 0, '↑　中商大樓・圖書館', '→　學生宿舍'],
    [-47.8, -102.03, -PI / 2, '←　學生活動中心', '→　花園廣場'],
    [-37.64, -141.89, 0, '←　學生活動中心', '→　翰英樓・中商大樓'],
    [110.92, -57.32, -PI / 2, '↑　學生宿舍', '→　奇秀樓'],
    [-106.39, -36, 0, '↑　中科大樓', '→　行政大樓・花園廣場'],
  ]) {
    const f = group(g, x, 0, z, yaw);
    box(f, 0, 1.237, 0, 0.125, 2.43, 0.145, 0x444841);
    for (const [i, str] of [first, second].entries()) {
      const y = 2.32 - i * 0.464;
      box(f, 0, y, 0, 2.655, 0.436, 0.115, 0x25443e);
      panel(
        f,
        0,
        y,
        0.063,
        2.633,
        0.413,
        label(str, '#235449', '#fffddf', 6.375, { width: 512, scale: 0.6, glow: 0.23 })
      );
    }
    blob(g, x, z, 1.78, 1.22, 0.5, 0.073);
    block(x, z, 0.21, 0.21, 2.59);
  }
  withSeed(228, () => roadDetails(g, block));
}
