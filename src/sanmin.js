import { signals, walker } from './traffic.js';
import { platforms } from './transitPlan.js';
import { bridge } from './footbridge.js';
import { avenue } from './avenue.js';
import { curbside } from './curbside.js';
import {
  T,
  withSeed,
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
import { crossings, medians, yucaiX } from './streetPlan.js';
import { shopfronts } from './shopfronts.js';

const warm = 0xe1ded0,
  iron = 0x495053,
  chrome = 0xa8afab,
  gold = 0xe2a52c;
function asphalt(inner = false) {
  const map = canvas(1024, 1024, (c, w, h) => {
    c.fillStyle = inner ? '#797671' : '#66686a';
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
    for (let i = 0; i < 3; i++) {
      const y = [138, 511, 908][i];
      c.fillStyle = '#20211e27';
      c.fillRect(0, y, w, 1.3);
      c.fillStyle = '#e4e4d416';
      c.fillRect(0, y + 1.3, w, 1);
    }
    grain(c, w, h, inner ? 21 : 25);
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
    [94.48, 6.16],
    [180, 9.98],
  ]) {
    if (x === yucaiX) continue;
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
      // Leave the median gaps free of paint and preserve the double
      // yellow line only on the stretches without a raised divider.
      let from = start;
      for (const [a, b] of medians) {
        if (b <= from || a >= end) continue;
        if (a > from) flat(g, (from + a) / 2, 0.05, 17 + 0.146 * s, a - from, 0.109, 0xeab349);
        from = b;
      }
      if (from < end) flat(g, (from + end) / 2, 0.05, 17 + 0.146 * s, end - from, 0.109, 0xeab349);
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
  for (const [x, s] of [...platforms.map((p) => [p.bay, p.dir])]) {
    const z = 17 + s * 8.918;
    flat(g, x, 0.056, z, 8.137, 1.379, bayText, s > 0 ? 0 : PI);
    for (const k of [-1, 1]) {
      flat(g, x + 13.774 * k, 0.052, z, 0.108, 2.82, paint);
      flat(g, x + 12.202 * k, 0.052, z - s * 1.41, 3.194, 0.119, paint);
    }
    for (let i = -4; i <= 4; i++) flat(g, x + i * 2.43, 0.052, z - s * 1.41, 1.369, 0.099, paint);
  }
}
// Green underpaint at the two campus crossings and the two-stage turn
// pocket at the mouth of Yucai are visible in the Sanmin Street View.
function junction(g) {
  const green = withSeed(207, () => mapped(tile('#468a78', '#297a72', 0, 0, 34), 1, 4));
  for (const x of crossings.slice(1, 3)) flat(g, x, 0.048, 17.005, 4.101, 20.04, green);
  const paint = 0xe9e7de;
  const pocket = withSeed(211, () =>
    marking((c, w, h) => {
      c.font = 'bold 95px ' + font;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('機慢車待轉區', w / 2, h / 2, w * 0.94);
    }, 3.84)
  );
  const patch = group(g, -6.709, 0, 24.82, PI);
  for (const s of [-1, 1]) {
    flat(patch, s * 5.41, 0.062, 0, 0.148, 4.316, paint);
    flat(patch, 0, 0.064, s * 2.16, 10.947, 0.132, paint);
  }
  flat(patch, 0, 0.061, 0, 1.159, 0.134, paint);
  flat(patch, 0, 0.067, 0, 0.123, 4.188, paint);
  flat(patch, -2.673, 0.065, 0.055, 3.913, 1.134, pocket);
  for (const [x, angle] of [
    [-13.699, 0.398],
    [-0.616, -0.437],
  ]) {
    flat(g, x, 0.064, 26.984, 0.133, 5.069, paint, angle);
  }
  for (const s of [-1, 1]) {
    const x = yucaiX + s * 6.568;
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * PI) / 16;
      flat(
        g,
        x - s * 1.074 * Math.cos(a),
        0.081,
        28.37 - 1.074 * Math.sin(a),
        0.154,
        0.244,
        0xab352c,
        -s * a
      );
    }
  }
  for (let j = 0; j < 8; j++) flat(g, yucaiX + (j - 3.5) * 1.305, 0.067, 30.873, 0.678, 2.72, paint);
  const twoWay = withSeed(214, () =>
    marking((c, w, h) => {
      c.strokeStyle = '#f7f4e7';
      c.lineWidth = 15;
      c.lineJoin = 'round';
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(w / 2, 26);
        c.lineTo(w / 2, h * 0.38);
        c.lineTo(w / 2 + s * 92, h * 0.69);
        c.lineTo(w / 2 + s * 176, h * 0.69);
        c.stroke();
        c.beginPath();
        c.moveTo(w / 2 + s * 159, h * 0.427);
        c.lineTo(w / 2 + s * 241, h * 0.69);
        c.lineTo(w / 2 + s * 159, h * 0.932);
        c.closePath();
        c.fill();
      }
    }, 2.39)
  );
  flat(patch, 2.673, 0.067, 0, 3.72, 2.156, twoWay);
  const text = label('禁 行 機 車', null, '#ffbc43', 4.944, { scale: 0.879, width: 768 });
  for (const s of [-1, 1]) {
    const x = s === 1 ? -32.14 : 20.56;
    flat(g, x, 0.063, 17 + s * 2.186, 7.681, 1.49, text, s === 1 ? PI : 0);
  }
  for (const [x, z] of [
    [-10.991, 18.941],
    [-3.048, 22.871],
    [8.948, 12.968],
  ]) {
    cyl(g, x, 0.057, z, 0.374, 0.374, 0.021, 0x403f40, 28);
    cyl(g, x, 0.071, z, 0.331, 0.331, 0.016, 0x626060, 24);
    for (let j = -3; j <= 3; j++) box(g, x, 0.086, z + j * 0.073, 0.451, 0.013, 0.021, 0x404341);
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
        [64.68, 91.4],
        [97.56, 175],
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
  for (const [a, b] of [
    [9.16, 23.7],
    [82.614, 91.527],
    [-98, -83.19],
    [104, 114],
    [152, 167.938],
  ]) {
    for (const side of [-1, 1]) flat(g, (a + b) * 0.5, 0.069, 26.046 + side * 1.085, b - a, 0.078, warm);
    for (const x of [a, b]) flat(g, x, 0.069, 26.046, 0.071, 2.238, warm);
  }
  for (const x of [-92, -64, -29, 35, 78, 123]) {
    const z = x < 0 ? 23.684 : 11.693;
    cyl(g, x, 0.054, z, 0.419, 0.419, 0.019, 0x333739, 22);
    cyl(g, x, 0.066, z, 0.376, 0.376, 0.011, 0x4e5355, 22);
    for (let i = -5; i <= 5; i++)
      box(g, x, 0.074, z + 0.059 * i, 2 * Math.sqrt(0.116 - (0.059 * i) ** 2), 0.008, 0.019, 0x333638);
  }
}
// The Sanmin resurfacing photos show a shallow notch and two rings between
// square steel uprights. Keep the thin inserts on a single cut-out panel.
const railing = mat(0xffffff, {
  side: T.DoubleSide,
  alphaTest: 0.38,
  map: canvas(512, 200, (c) => {
    c.strokeStyle = '#d8d3c6';
    c.lineWidth = 6;
    for (const x of [143, 369]) {
      c.beginPath();
      c.arc(x, 121, 43, 0, TAU);
      c.stroke();
    }
    for (const x of [29, 483]) {
      c.fillStyle = '#c6c7c2';
      c.fillRect(x - 5, 0, 10, 200);
    }
  }),
});
function medianLamp(g, x, obstacle) {
  const b = group(g, x, 0, 17, PI / 2);
  cyl(b, 0, 4.87, 0, 0.076, 0.142, 9.314, 0xdcdad2, 10);
  cyl(b, 0, 1.13, 0, 0.217, 0.259, 1.798, 0x92958b, 10);
  for (const s of [-1, 1]) {
    const curve = [
      [0, 7.632],
      [0.757, 8.271],
      [1.625, 8.903],
      [2.401, 9.281],
      [3.195, 9.41],
      [4.139, 9.412],
    ];
    for (let i = 1; i < curve.length; i++) {
      const [x, y] = curve[i - 1],
        [u, v] = curve[i];
      beam(b, V(s * x, y, 0), V(s * u, v, 0), 0.063, warm);
    }
    beam(b, V(0, 9.14, 0), V(s * 1.59, 8.871, 0), 0.039, warm);
    ball(b, s * 4.306, 9.408, 0, 0.598, 0.141, 0.218, 0x878b83, 10);
    box(b, s * 4.316, 9.31, 0, 0.811, 0.055, 0.303, lights);
  }
  obstacle(x, 17, 0.443, 0.443, 9.51);
}
function islands(g, obstacle) {
  for (const [start, end] of medians) {
    const w = end - start,
      x = (start + end) / 2;
    box(g, x, 0.122, 17, w - 0.61, 0.244, 0.754, 0x847f76);
    obstacle(x, 17, w, 0.77, 1.063);
    for (const s of [-1, 1]) flat(g, x, 0.054, 17 + s * 0.558, w + 0.16, 0.106, 0xe5b039);
    const len = w - 4.477,
      count = Math.round(len / 2.346),
      step = len / count;
    box(g, x, 0.606, 17, len, 0.063, 0.059, chrome);
    for (let i = 0; i <= count; i++) {
      const u = x - len / 2 + i * step;
      box(g, u, 0.659, 17, 0.066, 0.854, 0.069, chrome);
      box(g, u, 0.26, 17, 0.153, 0.066, 0.143, iron);
      if (i === count) continue;
      panel(g, u + step * 0.5, 0.665, 17, step, 0.828, railing);
      for (const s of [-1, 1]) {
        const root = u + step * (s > 0 ? 1 : 0);
        box(g, root - s * 0.138, 1.067, 17, 0.282, 0.061, 0.076, chrome);
        box(g, root - s * 0.411, 0.945, 17, 0.401, 0.062, 0.075, chrome).rotation.z = s * 0.69;
      }
      box(g, u + step * 0.5, 0.822, 17, step - 1.102, 0.062, 0.075, chrome);
    }
    for (const xx of [x - step * Math.floor(count * 0.36), x, x + step * Math.floor(count * 0.36)])
      medianLamp(g, xx, obstacle);
    for (const s of [-1, 1]) {
      const xx = s === 1 ? start : end;
      cyl(g, xx + s * 0.316, 0.154, 17, 0.391, 0.43, 0.274, 0x383837, 14);
      box(g, xx + s * 1.148, 0.463, 17, 1.5, 0.36, 0.712, 0xaba497);
      for (const t of [-1, 1]) {
        box(g, xx + s * 1.149, 0.441, 17 + t * 0.362, 1.481, 0.26, 0.026, 0x332f2b);
        for (let i = 0; i < 4; i++)
          box(g, xx + s * (0.587 + i * 0.369), 0.441, 17 + t * 0.38, 0.182, 0.286, 0.019, gold).rotation.z =
            0.474;
      }
      cyl(g, xx + s * 1.086, 0.698, 17, 0.117, 0.117, 0.153, 0xedb138, 10);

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
  // A second arm spans the mouth of Yucai Street. Keep the existing
  // mast and the pedestrian signal at the edge of the arcade.
  if (x === 1.39) {
    const reverse = group(b, 5.694, 5.61, -0.091, PI);
    panel(
      reverse,
      0,
      0,
      0,
      2.545,
      0.788,
      label('三 民 路 三 段', '#137359', '#f4f2df', 3.35, {
        sub: 'Sanmin Rd. Sec. 3',
        width: 512,
        scale: 0.524,
      })
    );
    beam(b, V(0, 5.498, 0), V(1.186, 6.248, 0), 0.088, chrome);
    beam(b, V(1.186, 6.248, 0), V(9.114, 6.248, 0), 0.077, chrome);
    beam(b, V(0, 6.388, 0), V(5.737, 6.248, 0), 0.037, warm);
    for (const u of [4.642, 6.74, 7.785, 8.946]) box(b, u, 6.036, 0, 0.058, 0.476, 0.064, iron);
    box(b, 5.694, 5.612, 0, 2.616, 0.82, 0.136, 0xe6ede7);
    panel(
      b,
      5.694,
      5.612,
      0.074,
      2.562,
      0.767,
      label('育 才 街', '#187559', '#fcfff7', 3.365, { sub: 'Yucai St.', width: 512, scale: 0.612 })
    );
    box(b, 8.361, 5.559, 0, 1.863, 0.676, 0.474, 0x25292b);
    for (let j = 0; j < 3; j++) {
      const u = 7.786 + j * 0.575;
      cyl(b, u, 5.562, 0.244, 0.209, 0.209, 0.05, [0xeb3c2d, 0x725328, 0x254438][j], 18).rotation.x = PI / 2;
      box(b, u, 5.837, 0.315, 0.463, 0.055, 0.287, iron);
    }
  }
  const arm = group(b, 0, 0, 0, PI / 2);
  beam(arm, V(0, 5.772, 0), V(-5.26, 5.772, 0), 0.064, iron);
  beam(arm, V(0, 6.359, 0), V(-4.227, 5.772, 0), 0.035, iron);
  for (const k of [-1, 1]) box(arm, -4.16 + k * 0.59, 5.611, 0, 0.062, 0.439, 0.066, iron);
  box(arm, -4.16, 5.267, 0, 1.714, 0.591, 0.454, 0x282d2d);
  for (const [i, c] of signals.entries()) {
    const x = -4.702 + 0.546 * i;
    cyl(arm, x, 5.271, 0.244, 0.192, 0.192, 0.07, c, 18).rotation.x = PI / 2;
    box(arm, x, 5.508, 0.31, 0.424, 0.05, 0.261, iron);
  }
  box(b, 0, 2.694, 0.196, 0.466, 0.916, 0.305, 0x252b2d);
  const walk = group(b, 0, 2.495, 0.364);
  cyl(walk, 0, 0.132, 0, 0.044, 0.044, 0.027, walker, 10).rotation.x = PI / 2;
  for (const [a, y, x2, y2] of [
    [0, 0.065, -0.027, -0.03],
    [0, 0.042, -0.114, -0.036],
    [0, 0.032, 0.112, -0.015],
    [-0.03, -0.018, -0.11, -0.16],
    [-0.03, -0.022, 0.108, -0.156],
  ])
    beam(walk, V(a, y, 0), V(x2, y2, 0), 0.019, walker);
  panel(
    b,
    0,
    2.913,
    0.363,
    0.386,
    0.308,
    label('行人', '#161b20', '#ff7d3b', 1.29, { scale: 0.881, width: 96, glow: 0.59 })
  );
  if (Math.abs(x) < 24 && x !== 1.39) {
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
      c.fillText(['  6', '12', '15', '26'][j], x + 5, 72);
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
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 6; j++)
      flat(b, (i - 8) * 0.417, 0.076, (j - 2.5) * 0.417, 0.412, 0.412, (i + j) % 2 ? 0xd5c5ad : 0xb07f6e);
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
  for (const k of [2.48]) {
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
function parking(g, obstacle) {
  for (const [x, n, sgn] of [
    [-161.4, 14, 1],
    [-136, 5, 1],
    [-34.46, 7, 1],
    [-23.69, 5, 1],
    [79.49, 4, 1],
    [39.6, 3, 1],
    [67.3, 7, 1],
    [127.1, 6, 1],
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
  junction(g);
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
  for (const x of [-142, -84, -33, 26.918, 76, 124, 154]) streetlight(g, x, 28.14, -1, obstacle);
  for (const p of platforms) {
    const { x, z, dir, index, name, dest } = p;
    if (index === 1 && dir < 0) shelter(g, x, z, 1, obstacle);
    else {
      const b = group(g, x, 0, z, dir > 0 ? PI : 0);
      for (const k of [-1, 1]) cyl(b, k * 0.38, 1.18, 0, 0.036, 0.041, 2.306, chrome);
      box(b, 0, 1.466, 0, 0.879, 1.76, 0.115, iron);
      const route = label('6  往' + dest, '#0b6659', '#ffffff', 3.46, { width: 256, scale: 0.65 });
      for (const k of [-1, 1]) {
        const rot = k < 0 ? PI : 0;
        panel(b, 0, 1.211, k * 0.063, 0.815, 1.14, timetable, rot);
        panel(
          b,
          0,
          2.163,
          k * 0.067,
          0.83,
          0.316,
          label(name, '#eaece5', '#15404d', 2.63, { width: 384, scale: 0.5 }),
          rot
        );
        panel(b, 0, 1.897, k * 0.068, 0.83, 0.209, route, rot);
      }
      obstacle(x, z, 0.887, 0.134, 2.39);
    }
  }
  bridge(g, obstacle);
  avenue(g, obstacle, asphalt, railing);
  curbside(g, obstacle);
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
  const street = withSeed(332, () => asphalt(true));
  street.map.repeat.set(0.793, 6.318);
  shopfronts(g, obstacle, street);
}
