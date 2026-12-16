import {
  T,
  V,
  PI,
  TAU,
  group,
  box,
  flat,
  panel,
  beam,
  cyl,
  ball,
  blob,
  mat,
  canvas,
  tile,
  mapped,
  label,
  font,
  grain,
  rand,
  pick,
} from './kit.js';
import { lights, scooter, tree } from './scenery.js';
import { crossings, medians, stops, yucaiX } from './streetPlan.js';
import { shopfronts } from './shopfronts.js';

const warm = 0xe1ded0,
  iron = 0x495053,
  chrome = 0xa8afab,
  gold = 0xe2a52c;
function asphalt() {
  const map = canvas(1024, 1024, (c, w, h) => {
    c.fillStyle = '#52555b';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      const y = rand(0, h);
      c.fillStyle = pick(['#1615140a', '#ecebd307', '#1a212609']);
      c.fillRect(0, y, w, rand(0.4, 5.6));
    }
    for (let i = 0; i < 440; i++) {
      const x = rand(0, w),
        y = rand(0, h),
        r = rand(13, 100);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 2 ? '#3a37332a' : '#a6a89d1f');
      g.addColorStop(1, '#6f645a00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 9; i++) {
      let x = rand(0, w),
        y = rand(0, h);
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 25; j++) {
        x += rand(-2, 13);
        y += rand(-5, 6);
        c.lineTo(x, y);
      }
      c.strokeStyle = '#28262899';
      c.lineWidth = rand(0.6, 1.45);
      c.stroke();
    }
    grain(c, w, h, 42);
  });
  return mapped(map, 23, 1.23);
}
function marking(draw, ratio = 1) {
  const map = canvas(512, Math.round(512 / ratio), (c, w, h) => {
    c.fillStyle = '#eeebde';
    draw(c, w, h);
    c.globalCompositeOperation = 'destination-out';
    for (let j = 0; j < 4500; j++) {
      c.fillStyle = 'rgba(0,0,0,' + rand(0.19, 0.85) + ')';
      c.fillRect(rand(0, w), rand(0, h), rand(0.56, 4.6), rand(0.83, 3.8));
    }
    grain(c, w, h, 38);
  });
  return mat(0xffffff, { map, alphaTest: 0.47 });
}
function lanes(g) {
  const paint = marking((c, w, h) => c.fillRect(0, 0, w, h), 4);
  const arrow = marking((c, w, h) => {
    c.beginPath();
    for (const [x, y] of [
      [0, 0.36],
      [0.61, 0.36],
      [0.48, 0.03],
      [1, 0.5],
      [0.48, 0.97],
      [0.61, 0.64],
      [0, 0.64],
    ])
      c.lineTo(x * w, y * h);
    c.closePath();
    c.fill();
  }, 2.89);
  const bayText = marking((c, w, h) => {
    c.font = 'bold 154px ' + font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    Array.from('公車停靠區').forEach((key, i) => {
      c.save();
      c.translate(52 + i * 102, h * 0.5);
      c.rotate(PI / 2);
      c.fillText(key, 0, 0, 137);
      c.restore();
    });
  }, 3.28);
  flat(g, 0, 0.039, 17.05, 407, 21.64, asphalt());
  // Recessed paths between the perimeter blocks.
  for (const [x, w] of [
    [yucaiX, 11.95],
    [-107.61, 8.51],
    [-57.17, 4.95],
    [29.8, 4.29],
    [62.28, 4.81],
    [99.7, 5.18],
    [180, 9.98],
  ]) {
    flat(g, x, 0.041, 38.06, w, 23.51, 0x5e6061);
    flat(g, x, 0.048, 29.93, w - 0.23, 0.294, paint);
    for (const s of [-1, 1]) flat(g, x + s * (w / 2 - 0.217), 0.046, 39.26, 0.157, 18.29, 0xa74038);
  }
  for (const s of [-1, 1]) {
    for (let j = -177; j < 180; j += 5.94) {
      if (crossings.some((x) => Math.abs(x - j) < 5.74)) continue;
      flat(g, j, 0.051, 17 + s * 3.89, 3.09, 0.132, paint);
      if (j < -122 || j > 108) flat(g, j, 0.052, 17 + s * 7.281, 2.931, 0.109, paint);
    }
    for (const [start, end] of [
      [-181, -116],
      [-108, -21.6],
      [8, 96],
      [105, 168],
    ]) {
      flat(g, (start + end) / 2, 0.05, 17 + 0.146 * s, end - start, 0.109, 0xeab349);
    }
    for (const x of [-149, -91, -45, 34, 79, 129]) {
      for (const v of [1.984, 5.516]) flat(g, x, 0.053, 17 + s * v, 3.86, 1.029, arrow, s < 0 ? PI : 0);
    }
  }
  for (const x of crossings) {
    for (let j = 0; j < 19; j++) flat(g, x, 0.053, 7.29 + j * 1.075, 4.13, 0.533, paint);
    const gate = x === crossings[1] || x === crossings[2];
    for (const s of [-1, 1]) {
      if (gate && s * x > 0) continue;
      flat(g, x - 3.653 * s, 0.052, 17 + s * 4.858, 0.357, 9.493, paint);
    }
  }
  for (const [x, s] of [
    [-56, -1],
    [56, -1],
    [-46, 1],
    [49, 1],
  ]) {
    const z = 17 + s * 8.918;
    flat(g, x, 0.056, z, 8.137, 1.379, bayText, s > 0 ? 0 : PI);
    for (const k of [-1, 1]) {
      flat(g, x + 13.774 * k, 0.052, z, 0.108, 2.82, paint);
      flat(g, x + 12.202 * k, 0.052, z - s * 1.41, 3.194, 0.119, paint);
    }
    for (let i = -4; i <= 4; i++) flat(g, x + i * 2.43, 0.052, z - s * 1.41, 1.369, 0.099, paint);
  }
}
function pavements(g) {
  const paver = tile('#b5a396', '#675e5672', 12, 12, 32);
  const kerb = mapped(tile('#868683', '#69686188', 16, 1, 35), 4, 1);
  const grating = mapped(tile('#4b5053', '#22262a', 21, 4, 48));
  const tactile = mapped(tile('#d4a856', '#957a45', 11, 3, 23));
  // Preserve apron and driveway openings on the school side.
  for (const [z, depth, runs] of [
    [
      4.263,
      4.712,
      [
        [-181, -115.4],
        [-109.53, -21.93],
        [10.76, 97.64],
        [104.69, 169.36],
      ],
    ],
    [
      28.97,
      3.293,
      [
        [-204, -112.0],
        [-103.28, -59.74],
        [-54.65, -16.14],
        [-4.18, 27.6],
        [31.94, 59.88],
        [64.68, 97.1],
        [102.3, 175],
        [185, 204],
      ],
    ],
  ]) {
    const s = z < 17 ? 1 : -1;
    for (const [a, b] of runs) {
      const x = (a + b) / 2,
        w = b - a,
        edge = z + (s * depth) / 2;
      flat(g, x, 0.057, z, w, depth, mapped(paver, w / 4.681, depth / 4.681));
      box(g, x, 0.062, edge, w, 0.118, 0.247, kerb);
      box(g, x, 0.116, edge + s * 0.021, w, 0.017, 0.193, 0xae4035);
      flat(g, x, 0.054, edge + s * 0.43, w, 0.124, warm);
      for (let q = a + 1.91; q < b - 1; q += 5.71) {
        flat(g, q, 0.056, edge + s * 0.429, 0.793, 0.421, grating);
        box(g, q, 0.115, edge, 0.538, 0.022, 0.168, 0x7c7972);
      }
    }
    for (const x of crossings) {
      const zz = z + s * (depth * 0.5 - 0.336);
      if (s === -1 && x < 0 && x > -24) continue;
      for (let i = -1; i <= 1; i++) flat(g, x + i * 1.093, 0.079, zz, 1.075, 0.413, tactile);
    }
  }
  for (const x of [-92, -64, -29, 35, 78, 123]) {
    const z = x < 0 ? 23.684 : 11.693;
    cyl(g, x, 0.054, z, 0.419, 0.419, 0.019, 0x333739, 22);
    cyl(g, x, 0.066, z, 0.376, 0.376, 0.011, 0x4e5355, 22);
    for (let i = -5; i <= 5; i++)
      box(g, x, 0.074, z + 0.059 * i, 2 * Math.sqrt(0.116 - (0.059 * i) ** 2), 0.008, 0.019, 0x333638);
  }
}
function islands(g, obstacle) {
  for (const [start, end] of medians) {
    const w = end - start,
      x = (start + end) / 2;
    box(g, x, 0.131, 17, w - 0.58, 0.262, 0.764, 0x54504b);
    obstacle(x, 17, w, 0.77, 0.275);
    box(g, x, 0.265, 17, w - 0.76, 0.026, 0.374, 0x8f8a7e);
    const n = Math.floor((w - 0.536) / 0.812),
      step = (w - 0.536) / n;
    for (let i = 0; i < n; i++) {
      const at = start + 0.268 + (i + 0.5) * step;
      box(g, at, 0.144, 17, step - 0.014, 0.272, 0.789, i % 2 === 0 ? 0x353335 : 0xe4ab47);
    }
    for (const s of [-1, 1]) {
      const xx = s === 1 ? start : end;
      cyl(g, xx + s * 0.316, 0.154, 17, 0.391, 0.43, 0.274, 0x383837, 14);
      box(g, xx + s * 1.148, 0.463, 17, 1.5, 0.36, 0.712, 0xaba497);
      for (const t of [-1, 1]) box(g, xx + s * 1.143, 0.47, 17 + t * 0.362, 1.442, 0.13, 0.02, gold);
      cyl(g, xx + s * 1.086, 0.698, 17, 0.117, 0.117, 0.153, 0xedb138, 10);
      if (Math.abs(xx) < 24) continue;
      cyl(g, xx + s * 2.15, 1.4, 17, 0.048, 0.068, 2.38, iron, 8);
      const sign = group(g, xx + s * 2.15, 2.436, 17, (-s * PI) / 2);
      cyl(sign, 0, 0, 0, 0.434, 0.434, 0.078, warm, 20).rotation.x = PI / 2;
      cyl(sign, 0, 0, 0.045, 0.394, 0.394, 0.044, 0x225a88, 20).rotation.x = PI / 2;
      panel(sign, 0, 0, 0.08, 0.597, 0.597, label('↘', null, '#ffffff', 1, { width: 128, scale: 0.92 }));
      obstacle(xx + s * 2.15, 17, 0.22, 0.22, 2.81);
    }
  }
}
function striped(g, x, z, h = 5.8) {
  cyl(g, x, h / 2, z, 0.074, 0.124, h, iron, 10);
  for (let j = 0; j < 6; j++) {
    const layer = cyl(g, x, 0.31 + j * 0.226, z, 0.126, 0.13, 0.129, 0xe5a325, 10);
    layer.rotation.z = 0.342;
  }
  cyl(g, x, 0.144, z, 0.154, 0.201, 0.248, 0x575a5d);
}
function signal(g, x, z, s, obstacle) {
  const b = group(g, x, 0, z, s > 0 ? 0 : PI);
  striped(b, 0, 0, 6.491);
  obstacle(x, z, 0.358, 0.358, 6.5);
  const arm = group(b, 0, 0, 0, PI / 2);
  beam(arm, V(0, 5.772, 0), V(-5.26, 5.772, 0), 0.064, iron);
  beam(arm, V(0, 6.359, 0), V(-4.227, 5.772, 0), 0.035, iron);
  for (const k of [-1, 1]) box(arm, -4.16 + k * 0.59, 5.611, 0, 0.062, 0.439, 0.066, iron);
  box(arm, -4.16, 5.267, 0, 1.714, 0.591, 0.454, 0x282d2d);
  for (const [i, c] of [0xf3332c, 0x5c4726, 0x173f3c].entries()) {
    const x = -4.702 + 0.546 * i;
    cyl(arm, x, 5.271, 0.244, 0.192, 0.192, 0.07, c, 18).rotation.x = PI / 2;
    box(arm, x, 5.508, 0.31, 0.424, 0.05, 0.261, iron);
  }
  box(b, 0, 2.694, 0.196, 0.466, 0.916, 0.305, 0x252b2d);
  const walk = group(b, 0, 2.495, 0.364);
  cyl(walk, 0, 0.132, 0, 0.044, 0.044, 0.027, 0x63dc8b, 10).rotation.x = PI / 2;
  for (const [a, y, x2, y2] of [
    [0, 0.065, -0.027, -0.03],
    [0, 0.042, -0.114, -0.036],
    [0, 0.032, 0.112, -0.015],
    [-0.03, -0.018, -0.11, -0.16],
    [-0.03, -0.022, 0.108, -0.156],
  ])
    beam(walk, V(a, y, 0), V(x2, y2, 0), 0.019, 0x63dc8b);
  panel(
    b,
    0,
    2.913,
    0.363,
    0.386,
    0.308,
    label('45', '#161b20', '#ff7d3b', 1.29, { scale: 0.881, width: 96, glow: 0.59 })
  );
  if (Math.abs(x) < 24) {
    const title = s > 0 ? '三民路三段' : '育才街';
    const w = s > 0 ? 2.96 : 2.39;
    box(b, 0, 4.694, 0, w, 0.711, 0.132, 0xf1efe3);
    panel(
      b,
      0,
      4.694,
      0.074,
      w - 0.069,
      0.656,
      label(title, '#117a59', '#ffffff', w / 0.694, {
        scale: 0.574,
        sub: s > 0 ? 'Sec. 3, Sanmin Rd.' : 'Yucai St.',
      })
    );
  }
}
function streetlight(g, x, z, dir, obstacle) {
  cyl(g, x, 4.144, z, 0.065, 0.136, 8.29, 0x656c69, 9);
  for (let j = 0; j < 4; j++) cyl(g, x, 0.312 + j * 0.322, z, 0.14, 0.14, 0.178, 0xf1ac3d).rotation.z = 0.389;
  beam(g, V(x, 7.93, z), V(x, 8.65, z + dir * 1.88), 0.059, iron);
  box(g, x, 8.64, z + dir * 2.15, 0.391, 0.141, 1.072, 0x979c98);
  box(g, x, 8.559, z + dir * 2.12, 0.315, 0.044, 0.944, lights);
  obstacle(x, z, 0.303, 0.303, 8.23);
}
const stopName = label('國立臺中科技大學', '#203844', '#fffef3', 7.1, {
  width: 768,
  scale: 0.541,
  sub: 'National Taichung University of Science and Technology',
  glow: 0.36,
});
const timetable = mat(0xffffff, {
  map: canvas(480, 336, (c, w, h) => {
    c.fillStyle = '#f5f4ec';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#3b5962';
    c.fillRect(0, 0, w, 42);
    c.fillStyle = '#fff';
    c.font = 'bold 23px ' + font;
    c.fillText('臺中市公車     TAICHUNG CITY BUS', 16, 29);
    for (let j = 0; j < 4; j++) {
      const x = 6 + 117 * j,
        color = ['#58877b', '#d18742', '#a45148', '#577187'][j];
      c.fillStyle = color;
      c.fillRect(x, 52, 110, 26);
      c.fillStyle = '#fff';
      c.font = 'bold 20px Arial';
      c.fillText(['  1', '  9', '15', '26'][j], x + 5, 72);
      c.fillStyle = '#697576';
      for (let k = 0; k < 16; k++) {
        c.fillRect(x + 30, 91 + k * 14, rand(38, 77), 3);
        c.fillRect(x + 30, 96 + k * 14, rand(23, 58), 1);
        c.beginPath();
        c.arc(x + 17, 91 + k * 14, 4, 0, TAU);
        c.fill();
      }
      c.fillStyle = color;
      c.fillRect(x + 16, 92, 2, 211);
    }
    grain(c, w, h, 19);
  }),
});
function shelter(g, x, z, s, obstacle) {
  const b = group(g, x, 0, z, s > 0 ? 0 : PI);
  flat(b, 0, 0.071, 0, 6.789, 2.47, mapped(tile('#baa590', '#806b566a', 12, 5, 24)));
  box(b, 0, 1.277, -0.649, 4.71, 1.552, 0.097, 0x838988);
  for (let j = -1; j < 2; j++) {
    panel(b, j * 1.506, 1.25, -0.592, 1.393, 1.307, timetable);
    box(b, j * 1.506 - 0.735, 1.243, -0.57, 0.037, 1.427, 0.055, iron);
  }
  for (const a of [-1, 1]) {
    cyl(b, 2.422 * a, 1.246, -0.643, 0.054, 0.065, 2.497, chrome);
    cyl(b, 2.422 * a, 0.186, -0.643, 0.088, 0.091, 0.256, iron);
    beam(b, V(a * 2.421, 2.439, -0.87), V(a * 2.421, 2.65, 1.096), 0.058, chrome);
    beam(b, V(a * 2.421, 2.081, -0.635), V(a * 2.421, 2.633, 0.878), 0.043, chrome);
    for (let j = 0; j < 2; j++) cyl(b, a * 2.421, 0.218 + j * 2.079, -0.646, 0.085, 0.085, 0.055, iron);
  }
  for (let j = 0; j < 5; j++)
    box(b, 0.28, 2.47 + j * 0.047, -0.771 + j * 0.399, 5.763, 0.072, 0.409, 0xb9bfb9).rotation.x = -0.111;
  box(b, 0.26, 2.621, 1.052, 5.91, 0.139, 0.123, chrome);
  box(b, -0.193, 2.398, 0.937, 4.046, 0.126, 0.164, lights);
  box(b, 0.514, 2.081, 0.882, 2.976, 0.511, 0.126, iron);
  panel(b, 0.514, 2.081, 0.952, 2.857, 0.411, stopName);
  for (let j = 0; j < 4; j++) box(b, -0.065, 0.511, -0.371 + j * 0.094, 3.87, 0.051, 0.083, chrome);
  for (const a of [-1, 0, 1]) box(b, a * 1.641, 0.251, -0.198, 0.081, 0.481, 0.366, iron);
  box(b, 2.85, 1.37, 0, 0.23, 2.606, 1.181, chrome);
  panel(
    b,
    2.85,
    1.495,
    0.601,
    0.215,
    1.797,
    label('i', '#0e5978', '#ffffff', 0.17, { width: 74, scale: 0.32 })
  );
  for (const a of [-1, 1]) {
    panel(b, 2.85 + a * 0.123, 1.495, 0, 1.078, 1.558, timetable, (a * PI) / 2);
    for (let j = 0; j < 4; j++) box(b, 2.85 + a * 0.126, 0.39 + 0.065 * j, 0, 0.027, 0.027, 0.99, iron);
  }
  for (const k of [4.33, 7.79, 11.28]) {
    const at = -k;
    for (const u of [-1, 1]) cyl(b, at, 0.991, u * 0.649, 0.035, 0.049, 1.939, chrome);
    box(b, at, 1.17, 0, 0.118, 1.512, 1.437, 0x777e7c);
    for (const a of [-1, 1]) {
      panel(b, at + 0.061 * a, 1.171, 0, 1.377, 1.432, timetable, (a * PI) / 2);
      box(b, at + 0.034 * a, 1.98, 0, 0.156, 0.081, 1.499, chrome);
    }
    obstacle(x + s * at, z, 0.156, 1.46, 1.96);
  }
  obstacle(x, z - s * 0.399, 4.92, 0.868, 2.52);
  obstacle(x + s * 2.856, z, 0.273, 1.189, 2.641);
  blob(g, x, z, 7.95, 3.45, 0.7, 0.079);
}
function publicBus(g, x, z, obstacle) {
  // The bus is a parked scene prop, with its accessible side facing the school pavement.
  const b = group(g, x, 0, z);
  const blue = 0x288779,
    black = 0x202e35;
  box(b, 0, 1.498, 0, 10.814, 2.178, 2.347, warm);
  box(b, 0, 2.173, 0, 10.91, 1.393, 2.421, black);
  box(b, 0, 2.985, 0, 10.777, 0.243, 2.341, 0xe1e4db);
  box(b, 0.55, 3.178, 0, 4.602, 0.262, 1.746, 0xb2bcb8);
  for (let i = -6; i <= 6; i++) box(b, 0.6 + i * 0.307, 3.323, 0, 0.13, 0.048, 1.365, 0x515a59);
  for (const side of [-1, 1]) {
    box(b, 0, 1.061, side * 1.184, 10.81, 0.69, 0.043, blue);
    box(b, 0, 0.579, side * 1.178, 10.76, 0.257, 0.058, black);
    box(b, 0, 1.396, side * 1.216, 10.73, 0.057, 0.018, 0xc1bd5f);
    for (let i = 0; i < 9; i++) {
      const xx = -4.756 + i * 1.182;
      box(b, xx, 2.1, side * 1.212, 1.119, 1.062, 0.019, i % 3 === 1 ? 0x344d55 : 0x3f5b61);
      box(b, xx, 2.419, side * 1.226, 1.132, 0.046, 0.025, black);
      box(b, xx, 2.096, side * 1.229, 0.022, 1.067, 0.024, black);
    }
    for (const xx of [-3.1, 3.35]) {
      for (const [r, d, c] of [
        [0.51, 1.163, 0x202124],
        [0.321, 1.236, 0xa1a7a3],
        [0.154, 1.263, iron],
      ])
        cyl(b, xx, 0.519, side * d, r, r, 0.142, c, 20).rotation.x = PI / 2;
      for (let j = 0; j < 8; j++)
        cyl(
          b,
          xx + 0.243 * Math.cos((j * PI) / 4),
          0.519 + 0.243 * Math.sin((j * PI) / 4),
          side * 1.312,
          0.036,
          0.036,
          0.028,
          iron,
          6
        ).rotation.x = PI / 2;
    }
    for (let k = 0; k < 3; k++) box(b, 4.716, 0.689 + k * 0.102, side * 1.211, 1, 0.041, 0.047, iron);
    panel(
      b,
      0,
      1.027,
      side * 1.224,
      3.704,
      0.596,
      label('臺中市公車', '#288779', '#f8fff5', 6.2, { scale: 0.594, spaced: true }),
      side < 0 ? PI : 0
    );
    panel(b, 0.233, 2.179, side * 1.242, 2.741, 0.391, stopName, side < 0 ? PI : 0);
    box(b, -5.462, 1.996, side * 0.555, 0.033, 1.337, 1.067, 0x34525b);
    box(b, -5.443, 0.958, side * 0.597, 0.075, 0.72, 1.129, blue);
    box(b, -5.489, 0.719, side * 0.839, 0.054, 0.17, 0.476, lights);
    beam(b, V(-5.053, 2.768, side * 1.186), V(-5.623, 2.629, side * 1.428), 0.041, iron);
    box(b, -5.621, 2.361, side * 1.431, 0.116, 0.627, 0.225, black);
    box(b, 5.438, 0.981, side * 1.037, 0.084, 0.601, 0.199, 0xa43626);
  }
  for (const u of [-4.699, 1.717]) {
    box(b, u, 1.61, -1.236, 1.225, 2.35, 0.072, black);
    for (const s of [-1, 1]) box(b, u + s * 0.277, 1.664, -1.282, 0.47, 1.954, 0.04, 0x445a61);
  }
  box(b, -5.48, 2.713, 0, 0.139, 0.422, 2.24, black);
  panel(
    b,
    -5.554,
    2.71,
    0,
    2.171,
    0.335,
    label('低地板公車', '#142028', '#ffb343', 6.48, { scale: 0.718, glow: 0.56 }),
    -PI / 2
  );
  blob(g, x, z, 16, 4.81, 0.96, 0.077);
  obstacle(x, z, 10.97, 2.576, 3.11);
}
function parking(g, obstacle) {
  for (const [x, n, sgn] of [
    [-161.4, 14, 1],
    [-58, 6, 1],
    [-35, 8, 1],
    [-23.69, 5, 1],
    [12.94, 10, 1],
    [33.6, 4, 1],
    [67.3, 7, 1],
    [119.1, 14, 1],
    [145, 12, 1],
    [119, 10, -1],
    [141, 14, -1],
  ]) {
    const z = sgn > 0 ? 26.12 : 7.837;
    for (let k = 0; k < n; k++) {
      const u = x + k * 1.057;
      for (const a of [-1, 1]) flat(g, u, 0.052, z + sgn * a * 1.054, 1.057, 0.066, warm);
      flat(g, u - 0.517, 0.052, z, 0.058, 2.14, warm);
      if (k === 2 || k % 8 === 5) continue;
      const angle = (sgn === 1 ? PI : 0) + rand(-0.314, 0.209);
      scooter(g, u, z + rand(-0.124, 0.079), angle);
      for (const j of [-1, 1]) {
        const at = V(u + 0.296 * j, 0.99, z + 0.413 * sgn),
          tip = V(u + 0.394 * j, 1.271, z + 0.491 * sgn);
        beam(g, at, tip, 0.014, iron, 0.014, 4);
        ball(g, tip.x, tip.y, tip.z, 0.088, 0.063, 0.026, iron, 6);
      }
      obstacle(u, z, 0.829, 1.751, 1.154);
    }
  }
}
export function sanmin(g, obstacle) {
  lanes(g);
  pavements(g);
  islands(g, obstacle);
  for (const [x, z, s] of [
    [-20.85, 5.982, 1],
    [7.815, 5.94, 1],
    [-17.71, 28.254, -1],
    [1.39, 28.153, -1],
    [-114.78, 5.72, 1],
    [97.679, 5.638, 1],
    [168.6, 5.76, 1],
  ])
    signal(g, x, z, s, obstacle);
  for (const x of [-164, -122, -92, -44, 26, 69, 116, 151]) streetlight(g, x, 5.964, 1, obstacle);
  for (const x of [-142, -84, -33, 21.917, 76, 124, 154]) streetlight(g, x, 28.14, -1, obstacle);
  for (const [x, z, s] of stops) shelter(g, x, z, s, obstacle);
  publicBus(g, 49.39, 8.59, obstacle);
  parking(g, obstacle);
  for (const x of [
    -165, -151, -136, -93, -87.21, -79.58, -71.98, -59.13, -50.32, -39.25, -33.61, 33.52, 40.83, 55.36, 62.42,
    71.87, 78.5, 86.74, 118, 126, 143, 156,
  ]) {
    const z = x > -95 && x < -44 ? 4.21 : 3.756;
    flat(g, x, 0.073, z, 1.562, 1.503, 0x645947);
    tree(g, x, z, rand(6.05, 8.59));
    obstacle(x, z, 0.595, 0.595, 6.5);
    for (const side of [-1, 1]) box(g, x + side * 0.765, 0.086, z, 0.096, 0.111, 1.537, 0x858478);
  }
  shopfronts(g, obstacle);
}
