import { courtInset } from './grove.js';
import { gatePaving } from './gatePaving.js';
import { brokenStone, forecourt } from './forecourt.js';
import {
  T,
  canvas,
  grain,
  rand,
  PI,
  TAU,
  box,
  cyl,
  withSeed,
  flat,
  group,
  mesh,
  tile,
  mapped,
  blob,
} from './kit.js';
import { lamp, bush } from './scenery.js';
import { planting } from './planting.js';
const edge = 0xa5957e;
const paving = tile('#bdb5aa', '#52493e85', 12, 12, 34);

const clinker = tile('#9c705e', '#513e355e', 20, 32, 32, true);
const turf = canvas(512, 512, (c, w, h) => {
  c.fillStyle = '#79884e';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 352; i++) {
    const x = rand(0, w),
      y = rand(0, h),
      r = rand(11, 53);
    const t = c.createRadialGradient(x, y, 0, x, y, r);
    t.addColorStop(0, i % 2 ? '#add35e2e' : '#463a2330');
    t.addColorStop(1, '#95a95700');
    c.fillStyle = t;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let k = 0; k < 33100; k++) {
    c.fillStyle = k % 3 ? '#ddec903a' : '#34452c61';
    c.fillRect(rand(0, w), rand(0, h), rand(0.8, 2.1), rand(1, 4));
  }
  grain(c, w, h, 42);
});
const mosaic = tile('#9c705b', '#59403284', 22, 22, 25);
const gravel = tile('#b3aa96', '#766e6175', 19, 19, 60);
const benchStone = mapped(tile('#976657', '#615044bd', 32, 9, 33), 5, 1);
const slate = brokenStone();
// Darker reused stone set into the light aggregate at the first main crossing.
const inlay = withSeed(13915, () => mapped(brokenStone(), 1, 1, 0x938f88));
const sandJoint = withSeed(1927, () => mapped(tile('#bda794', '#584a3c91', 26, 3, 29), 1, 1));
function gardenCrossing(g) {
  // The dark patch is offset towards the west side of the main walk.
  const cx = -0.77,
    cz = -27.38;
  flat(g, cx, 0.057, cz, 2.33, 2.23, inlay);
  for (const side of [-1, 1]) {
    flat(g, cx + side * 1.19, 0.061, cz, 0.066, 2.358, 0x978571);
    flat(g, cx, 0.061, cz + side * 1.15, 2.439, 0.069, 0x978571);
    // Narrow tile band framing the area of washed aggregate under the blue letters.
    const x = side * 3.98;
    flat(g, x, 0.069, -31.41, 0.233, 2.69, sandJoint, 0);
    flat(g, x - side * 0.167, 0.071, -31.41, 0.072, 2.69, 0x716a64);
  }
  // The mosaic continues past the azaleas on the east side. Gaps leave the
  // two transverse links and the openings between the corner benches intact.
  for (const [a, b] of [
    [15.27, 24.92],
    [30.13, 58.94],
  ]) {
    const d = b - a,
      z = -(a + b) * 0.5;
    path(g, 23.39, z, 3.39, d, 0.054, slate, 3.87);
    box(g, 24.976, 0.069, z, 0.117, 0.088, d, 0xaa9d85);
    box(g, 21.732, 0.057, z, 0.101, 0.067, d, 0x928474);
    for (let j = 0; j < d - 0.05; j += 2.01) flat(g, 23.39, 0.067, -a - j, 3.05, 0.019, 0x817665);
  }
  for (const [a, b] of [
    [15.27, 24.75],
    [30.4, 58.81],
  ]) {
    const d = b - a,
      z = -(a + b) / 2;
    box(g, 25.918, 0.092, z, 0.173, 0.146, d, 0xcac0ab);
    for (let j = 0; j < d - 0.15; j += 1.12) box(g, 25.92, 0.101, -a - j, 0.179, 0.139, 0.014, 0x7c7464);
  }
  // Short concrete wheel stops by the grass edge of the cross street.
  for (let i = 0; i < 4; i++) {
    const x = 12.6 + i * 3.15;
    box(g, x, 0.138, -14.719, 1.566, 0.161, 0.194, 0xa59b8b);
    box(g, x, 0.224, -14.719, 1.5, 0.022, 0.154, 0xb6b1a1);
    for (const dx of [-0.55, 0.55]) cyl(g, x + dx, 0.234, -14.719, 0.022, 0.022, 0.012, 0x615c53, 6);
    flat(g, x + 1.579, 0.071, -14.148, 0.074, 1.092, 0xe1ddcd);
  }
  // Shallow movement joints, exposed aggregate and areas darkened by the
  // shade of the planting beds. Break up the large open slabs between seats.
  for (const side of [-1, 1]) {
    const inset = courtInset(side);
    const cx = 14.2 * side - inset / 2;
    for (let i = -3; i <= 3; i++) {
      flat(g, cx + i * (1.84 - inset / 6), 0.049, -45.8, 0.017, 13.14, 0x9c9386);
      flat(g, cx, 0.048, -45.8 + i * 1.82, 12.11 - inset, 0.016, 0xa5998a);
    }
    for (let j = -1; j <= 1; j++) blob(g, cx + j * (5.87 - inset / 2), -45.8, 1.87, 1.93, 0.67, 0.086);
    for (const x of [6.6, 21.8 - inset]) {
      for (const d of [39.54, 52.06]) {
        blob(g, side * x, -d, 4.832, 4.832, 0.396, 0.074);
      }
    }
  }
  // Rim shadows follow the clipped hedge and planters without extra colliders.
  for (const s of [-1, 1]) {
    blob(g, 4.77 * s, -19.7, 1.83, 11.46, 0.5, 0.082);
    blob(g, 11.56 * s, -9.86, 7.91, 3.25, 0.396, 0.082);
  }
}
const stoneDust = tile('#bcb6aa', null, 0, 0, 61);
const path = (g, x, z, w, d, y, t, scale = 5) => flat(g, x, y, z, w, d, mapped(t, w / scale, d / scale));
function seat(g, x, z, s, t, obstacle) {
  // The entrance to each curved seat opens towards the central paving.
  const a = Math.atan2(-t, -s) + 0.72,
    theta = TAU - 1.44;
  function arc(r1, r2, height, y, c) {
    const points = [
      [r1, 0],
      [r2, 0],
      [r2, height],
      [r1, height],
      [r1, 0],
    ].map((pt) => new T.Vector2(...pt));
    const geo = new T.LatheGeometry(points, 36, PI / 2 - a - theta, theta);
    mesh(g, geo, c, x, y, z);
  }
  arc(1.91, 2.22, 0.47, 0, benchStone);
  arc(1.87, 2.254, 0.136, 0.066, 0x999489);
  arc(1.55, 2.27, 0.115, 0.46, 0xbfb9ad);
  arc(2.02, 2.245, 0.44, 0.56, benchStone);
  arc(1.988, 2.28, 0.085, 0.988, 0xb8b6af);
  // Radiating joints in the coping and the granite sitting ledge.
  for (let i = 1; i < 12; i++) {
    const v = a + (theta * i) / 12;
    for (const [r, w, y] of [
      [1.78, 0.41, 0.577],
      [2.134, 0.282, 1.076],
    ])
      box(g, x + r * Math.cos(v), y, z + r * Math.sin(v), w, 0.008, 0.014, 0x80786c, -v);
  }
  for (const angle of [a, a + theta]) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    for (const [r, y, w, h] of [
      [2.07, 0.285, 0.313, 0.562],
      [1.91, 0.515, 0.732, 0.113],
      [2.136, 0.79, 0.248, 0.526],
    ])
      box(g, x + c * r, y, z + s * r, w, h, 0.045, 0xc3b59f, -angle);
  }
  for (let k = 0; k <= 15; k++) {
    const v = a + (theta * k) / 15;
    obstacle(x + Math.cos(v) * 2.03, z + Math.sin(v) * 2.03, 0.738, 0.738, 1.05);
  }
  cyl(g, x, 0.056, z, 2.11, 2.11, 0.023, mapped(stoneDust, 1, 1), 48);
  // Radial joints around the terracotta pots and the narrow inner drain.
  for (let j = 0; j < 16; j++) {
    const a = (j * TAU) / 16;
    box(g, x + 0.975 * Math.cos(a), 0.069, z + 0.975 * Math.sin(a), 1.16, 0.004, 0.014, 0x8f8274, -a);
  }
  if (Math.abs(x) <= 15 || z <= -48) {
    cyl(g, x, 0.298, z, 0.351, 0.215, 0.468, 0x8e5137, 16);
    cyl(g, x, 0.512, z, 0.384, 0.365, 0.089, 0xba6e46, 24);
    cyl(g, x, 0.557, z, 0.324, 0.326, 0.014, 0x504137, 24);
    cyl(g, x, 0.82, z, 0.023, 0.039, 0.56, 0x584631, 7);
    bush(g, x, 1.122, z, 0.39, 0.344, 0.38);
    withSeed(135 * x + z, () => {
      for (let k = 0; k < 5; k++) {
        const a = k * 2.4;
        bush(g, x + 0.245 * Math.sin(a), rand(0.924, 1.31), z + 0.245 * Math.cos(a), 0.246, 0.246, 0.256);
      }
    });
    blob(g, x, z, 1.48, 1.39, 0.52, 0.081);
    obstacle(x, z, 0.614, 0.614, 0.865);
  }
  blob(g, x, z, 5.8, 5.8, 0.52, 0.079);
}
function hedge(g, x, z, w, d, height) {
  box(g, x, 0.154, z, w + 0.17, 0.308, d + 0.17, 0xa3836a);
  box(g, x, 0.303, z, w, 0.074, d, 0x4a4633);
  const n = Math.ceil(Math.max(w, d) / 0.92);
  for (let i = 0; i < n; i++) {
    const norm = (i + 0.5) / n - 0.5;
    bush(
      g,
      x + (w > d ? w * norm : 0),
      0.28 + height * 0.5,
      z + (d > w ? d * norm : 0),
      w > d ? 0.863 : w * 0.78,
      height * 0.63,
      d > w ? 0.87 : d * 0.78
    );
  }
}
function bowl(g, x, z) {
  cyl(g, x, 0.216, z, 0.505, 0.299, 0.383, 0x92543d, 18);
  cyl(g, x, 0.427, z, 0.546, 0.523, 0.09, 0xab7154, 18);
  cyl(g, x, 0.479, z, 0.466, 0.462, 0.015, 0x4b4535, 18);
  bush(g, x, 0.528, z, 0.448, 0.319, 0.448);
}
export function garden(g, obstacle) {
  path(g, -2, -44.2, 79, 86, 0.024, paving, 6);
  path(g, 0, 0, 23, 10.7, 0.032, clinker);
  path(g, 0, -52, 8.1, 94, 0.032, slate, 4.16);
  for (const z of [-27.5, -61.5, -72]) path(g, -1, z, 76, 4.91, 0.042, slate, 4.29);
  for (const side of [-1, 1]) {
    path(g, side * 3.903, -46, 0.178, 83, 0.044, clinker, 2.9);
    path(g, side * 3.744, -46, 0.144, 83, 0.044, gravel, 3);

    for (const z of [-30.06, -24.98, -58.97, -63.98]) path(g, side * 14.96, z, 22.137, 0.135, 0.064, clinker);
  }
  path(g, 0, -84, 8.1, 29, 0.035, clinker);

  for (const x of [-32, 32]) path(g, x, -44, 9.6, 81, 0.031, gravel);
  for (const s of [-1, 1]) {
    path(g, 4.18 * s, -53, 0.343, 91, 0.038, mosaic);
    path(g, s * 14.43, -46, 20.4, 14.8, 0.039, stoneDust);
    for (const [center, z, span, d] of [
      [15.1, -19.45, 21.3, 8.78],
      [15.1, -34.24, 20, 7.79],
      [14.8, -56.57, 20.8, 5.12],
      [18, -78.4, 26, 8.5],
    ]) {
      // Clip all three transverse lawn borders at the west edge of the
      // mosaic. A full-width rectangular kerb would cross the footpath.
      const excess = s > 0 && z > -60 ? Math.max(0, center + span / 2 - 21.65) : 0;
      const cx = center - excess / 2,
        w = span - excess;
      path(g, s * cx, z, w, d, 0.039, turf);
      for (const edgeSign of [-1, 1]) {
        box(g, s * cx + (edgeSign * w) / 2, 0.082, z, 0.152, 0.156, d, edge);
        box(g, s * cx, 0.082, z + (edgeSign * d) / 2, w, 0.156, 0.152, edge);
      }
    }
    const inset = courtInset(s),
      centre = 14.2 * s - inset / 2;
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const x = centre + side * (7.6 - inset / 2),
          z = -45.8 + end * 6.26;
        seat(g, x, z, side, end, obstacle);
        // Stretches of lawn between the four corner seats.
        path(g, x, z - end * 3.146, 3.4, 3.74, 0.052, turf, 5);
      }
    }
    for (const j of [-1, 1]) bowl(g, centre + j * (5.87 - inset / 2), -45.8);
    bowl(g, centre, -45.8);
    obstacle(centre, -45.8, 1.02, 1.02, 0.799);
    for (const end of [-1, 1]) {
      const z = -45.8 + end * 8.03;
      for (const edge of [-1, 1]) {
        box(g, 14.25 * s - inset / 2 + edge * (5.33 - inset / 2), 0.407, z, 0.336, 0.797, 1.852, benchStone);
        box(g, 14.25 * s - inset / 2 + edge * (5.33 - inset / 2), 0.842, z, 0.44, 0.105, 1.962, 0xaaa699);
      }
    }
    // Continuous planting strips stop at the two crossing paths and the portico.
    for (const [cx, z, w, d] of [
      [17, -66.78, 24, 5.38],
      [36, -14.04, 1.485, 21.12],
      [36, -43.78, 1.485, 26.93],
    ]) {
      const x = s < 0 && cx === 36 ? -38.33 : cx * s;
      if (s < 0 && cx === 36 && z > -20) continue;
      path(g, x, z, w, d, 0.058, turf);
      for (const edgeSign of [-1, 1]) {
        box(g, x + (edgeSign * w) / 2, 0.079, z, 0.119, 0.114, d, edge);
        box(g, x, 0.079, z + (edgeSign * d) / 2, w, 0.114, 0.12, edge);
      }
    }
    // The narrow grass verge between the drain and the garden paving.
    for (const [z, d] of [
      [-19.64, 10.21],
      [-44.64, 28.59],
    ]) {
      path(g, s * 25.594, z, 0.634, d, 0.062, turf);
      box(g, s * 25.19, 0.069, z, 0.155, 0.068, d, 0xc3b9a4);
      box(g, s * 25.987, 0.069, z, 0.143, 0.068, d, 0xb8af9d);
    }
    hedge(g, s * 10 - 1, -89.41, 9, 1.3, 1.02);
    obstacle(s * 10 - 1, -89.41, 9, 1.3, 1.25);
    for (const z of [-30, -59.6]) lamp(g, s * 27 - 5, z, -s);
  }
  gatePaving(g, obstacle);
  gardenCrossing(g);
  path(g, -26.26, -6.72, 6.096, 5.42, 0.05, turf);
  path(g, 29.36, -6.84, 10.967, 5.18, 0.05, turf);
  path(g, -27.05, -43.84, 1.156, 28.32, 0.065, turf);
  path(g, -40.31, -48.11, 1.208, 21.846, 0.065, turf);
  path(g, 25.508, -47.26, 0.568, 15.258, 0.065, turf);
  forecourt(g, obstacle);
  planting(g, obstacle);
  for (const z of [-56.58])
    for (const s of [-1, 1]) {
      const b = group(g, 4.08 * s, 0, z);
      box(b, 0, 0.673, 0, 0.48, 1.38, 0.48, 0x45443f);
      box(b, 0, 1.194, 0, 0.501, 0.27, 0.501, 0xffe6a4);
      box(b, 0, 1.38, 0, 0.549, 0.104, 0.549, 0x58594e);
    }
}
