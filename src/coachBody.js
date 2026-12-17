// Low-floor, two-door city bus. All dimensions are local metres, front at -X, doors on -Z.
import {
  T,
  PI,
  V,
  mesh,
  group,
  box,
  cyl,
  beam,
  panel,
  label,
  mat,
  bake,
  canvas,
  font,
  blob,
  clamp,
} from './kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { reflection } from './actors.js';
import { exteriorAds } from './busAds.js';
import { rearLed } from './busLed.js';
import { rearDoor } from './busLayout.js';

const curves = new Map();
export function mould(g, x, y, z, w, h, d, r, m, segments = 1) {
  const key = [w, h, d, r, segments].join('/');
  if (!curves.has(key)) curves.set(key, new RoundedBoxGeometry(w, h, d, segments, r));
  return mesh(g, curves.get(key), m, x, y, z);
}
function lacquer(color, reflectivity = 0.084) {
  return new T.MeshPhongMaterial({
    color,
    envMap: reflection,
    combine: T.AddOperation,
    reflectivity,
    shininess: 69,
    specular: 0x657279,
  });
}
const enamel = lacquer(0xf2f6fc),
  gasket = 0x171b22,
  rubber = 0x1d1f22;
const chrome = lacquer(0x9a9c9c, 0.35),
  smoked = lacquer(0x10161e, 0.21),
  trim = 0xa0a5a3;
const pane = new T.MeshPhongMaterial({
  color: 0x0e1925,
  transparent: true,
  opacity: 0.69,
  depthWrite: false,
  envMap: reflection,
  reflectivity: 0.41,
  shininess: 90,
  specular: 0x586471,
  combine: T.AddOperation,
});
const insidePane = mat(0x608897, { transparent: true, opacity: 0.088, depthWrite: false, side: T.BackSide });
const lights = mat(0xf1fbff, { emissive: 0xebf6ff, emissiveIntensity: 0.89 });
// Taichung Bus FOXTRON Model T (first generation) plates. Electric buses carry green plates.
export const busNo = ['EAL-0395', 'EAL-0398'];
export const plateOf = (dir) => busNo[dir > 0 ? 0 : 1];
function decal(g, x, y, z, w, h, str, color, rotation = 0, bg = null, scale = 0.74) {
  return panel(g, x, y, z, w, h, label(str, bg, color, w / h, { width: 320, scale }), rotation);
}
// Model T dimensions from the manufacturer brochure in SURVEY.md.
export const modelT = Object.freeze({ length: 11.94, width: 2.5, height: 3.279, wheelbase: 6 });
const axles = [-2.68, -2.68 + modelT.wheelbase];
const skirtLength = modelT.length - 0.49;

function livery(s) {
  const map = canvas(1472, 151, (c, w, h) => {
    c.translate(w / 2, h);
    c.scale((s * w) / skirtLength, -h / 0.868);
    c.translate(0, -0.308);
    const half = skirtLength / 2;
    const coat = c.createLinearGradient(0, 0.308, 0, 1.176);
    for (const [k, col] of [
      [0, '#242732'],
      [0.139, '#444854'],
      [0.143, '#adb3b8'],
      [0.194, '#d2d6da'],
      [0.563, '#e8ebef'],
      [0.944, '#fcfdfd'],
      [0.952, '#161a1f'],
      [1, '#12161e'],
    ])
      coat.addColorStop(k, col);
    c.fillStyle = coat;
    c.fillRect(-half, 0.308, skirtLength, 0.868);
    for (const x of [-5.17, -3.86, -2.018, -1.05, -0.06, 0.95, 2.53, 4.025, 4.923]) {
      c.fillStyle = '#8e9599';
      c.fillRect(x, 0.438, 0.009, 0.69);
      if (x > 2.5 || x < -3) continue;
      c.fillStyle = '#555b61';
      c.fillRect(x + 0.422, 0.937, 0.105, 0.04);
      c.fillStyle = '#d9dadc';
      c.fillRect(x + 0.428, 0.962, 0.093, 0.012);
    }
    for (const x of axles) {
      c.beginPath();
      c.arc(x, 0.567, 0.592, 0, PI * 2);
      c.strokeStyle = '#32363c';
      c.lineWidth = 0.051;
      c.stroke();
      c.globalCompositeOperation = 'destination-out';
      c.fill();
      c.fillRect(x - 0.596, 0.3, 1.192, 0.263);
      c.globalCompositeOperation = 'source-over';
    }
    if (s < 0) for (const x of [-4.515, rearDoor]) c.clearRect(x - 0.646, 0.3, 1.292, 1.2);
  });
  return new T.MeshPhongMaterial({
    color: 0xffffff,
    map,
    alphaTest: 0.45,
    envMap: reflection,
    combine: T.AddOperation,
    reflectivity: 0.035,
    shininess: 40,
  });
}
const sides = [livery(-1), livery(1)];
function destination(dir) {
  const map = canvas(832, 143, (c, w, h) => {
    c.fillStyle = '#100e11';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#8cffff';
    c.shadowColor = '#238cba';
    c.shadowBlur = 7;
    c.font = 'bold 126px Arial';
    c.fillText('6', w * 0.482, h * 0.53);
    c.fillStyle = '#ffb363';
    c.shadowColor = '#ff6c16';
    c.font = 'bold 77px ' + font;
    c.fillText(dir === 1 ? '干城站' : '忠義里', w * 0.213, h * 0.47, w * 0.39);
    c.fillText(dir === 1 ? '忠義里' : '干城站', w * 0.789, h * 0.47, w * 0.39);
    c.fillStyle = '#ff9f37';
    c.font = 'bold 24px Arial';
    c.fillText(dir === 1 ? 'Zhongyi Village' : 'Gancheng Station', w * 0.79, h * 0.862, w * 0.32);
    c.fillText(dir === 1 ? 'Gancheng Station' : 'Zhongyi Village', w * 0.212, h * 0.862, w * 0.32);
    c.beginPath();
    c.moveTo(475, 52);
    c.lineTo(511, 74);
    c.lineTo(475, 96);
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = '#100e114c';
    for (let i = 0; i < w; i += 5) c.fillRect(i, 0, 1, h);
    for (let i = 0; i < h; i += 5) c.fillRect(0, i, w, 1);
  });
  return new T.MeshBasicMaterial({ map });
}
function glass(g, x, y, z, w, h, angle) {
  for (const m of [pane, insidePane]) panel(g, x, y, z, w, h, m, angle).castShadow = false;
}
// Split a continuous windshield across a bowed profile so changing view angles move the reflections.
function windscreen(g) {
  const pos = [],
    idx = [];
  for (let i = 0; i <= 24; i++) {
    const f = (i - 12) / 12,
      z = f * 1.125;
    const x = -5.946 + 0.036 * f * f + 0.052 * f ** 8;
    pos.push(x, 1.171, z, x + 0.021, 2.604, z);
    if (i) {
      const k = i * 2;
      idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  for (const m of [pane, insidePane]) mesh(g, geo, m, 0, 0, 0).castShadow = false;
}
// Taichung Model T. The panoramic glass wraps into black corner pieces, with
// one low strip per end for the running lights, brakes and indicators.
const badge = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: canvas(432, 184, (c) => {
    c.fillStyle = '#252a2d';
    c.textAlign = 'right';
    for (const [text, x, y, h] of [
      ['Power', 246, 59, 54],
      ['Taichung', 246, 103, 39],
      ['Force', 246, 142, 39],
    ]) {
      c.font = 'italic 900 ' + h + 'px Arial';
      c.fillText(text, x, y);
    }
    for (const [dx, col] of [
      [20, '#21392d'],
      [0, '#65cc32'],
    ]) {
      c.beginPath();
      for (const [x, y] of [
        [287, 4],
        [366, 4],
        [331, 66],
        [381, 66],
        [285, 181],
        [310, 94],
        [255, 94],
      ])
        c.lineTo(x + dx, y);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
  }),
});
function ends(b, dir, led, turn, brake, rear) {
  const edge = 0x444952;
  windscreen(b);
  for (const e of [-1, 1]) {
    const front = e === -1,
      rot = (e * PI) / 2;
    mould(b, 5.75 * e, 0.752, 0, 0.391, 0.846, 2.488, 0.154, enamel, 4);
    mould(b, 5.755 * e, 0.397, 0, 0.363, 0.212, 2.479, 0.101, edge, 3);
    mould(b, 5.774 * e, 1.16, 0, 0.358, 0.121, 2.477, 0.056, smoked);
    mould(b, 5.735 * e, 2.842, 0, 0.412, 0.584, 2.481, 0.153, smoked, 4);
    mould(b, 5.73 * e, 3.155, 0, 0.414, 0.216, 2.449, 0.107, enamel, 4);
    for (const s of [-1, 1]) {
      mould(b, e * 5.748, 2.091, s * 1.098, 0.298, 1.976, 0.293, 0.145, smoked, 5);
      mould(b, e * 5.946, 3.019, s * 0.903, 0.021, 0.04, 0.343, 0.01, front ? trim : brake);
      for (const y of [2.605, 3.076]) box(b, e * 5.937, y, s * 0.834, 0.014, 0.015, 0.395, edge);
    }
    mould(b, e * 5.949, 0.628, 0, 0.031, 0.159, 2.268, 0.015, gasket);
    for (const s of [-1, 1]) {
      mould(b, e * 5.963, 0.637, s * 0.875, 0.011, 0.092, 0.42, 0.005, smoked);
      for (let j = 0; j < 7; j++) {
        box(b, e * 5.969, 0.633, s * (0.712 + j * 0.046), 0.002, 0.046, 0.043, front ? lights : brake);
      }
      box(b, e * 5.969, 0.639, s * 1.057, 0.002, 0.063, 0.078, turn[s > 0 ? 1 : 0]);
    }
    // Front: full-width route sign. Rear: the short LED strip above the Power Taichung logo.
    if (front) panel(b, e * 5.949, 2.824, 0, 1.952, 0.352, led, rot);
    else {
      box(b, e * 5.94, 2.84, 0.08, 0.012, 0.29, 1.62, 0x07090b);
      panel(b, e * 5.948, 2.84, 0.08, 1.56, 0.244, rear.material, rot);
    }
    box(b, e * 5.951, 0.416, 0, 0.02, 0.196, 0.499, 0x111419);
    decal(b, e * 5.964, 0.416, 0, 0.462, 0.165, busNo[dir > 0 ? 0 : 1], '#f5ffff', rot, '#177659', 0.75);
  }
  // Back hatch, concealed service panels and the wide black rear window.
  mould(b, 5.771, 1.917, 0, 0.343, 1.537, 2.416, 0.141, smoked, 4);
  glass(b, 5.946, 1.914, 0, 2.174, 1.36, PI / 2);
  decal(b, 5.955, 1.276, 0, 1.098, 0.116, 'F O X T R O N', '#d5dce4', PI / 2);
  decal(b, 5.952, 0.916, 0, 1.147, 0.142, '台 中 客 運   MODEL T', '#23272d', PI / 2);
  panel(b, -5.952, 0.907, 0, 0.874, 0.376, badge, -PI / 2);
  // Pillar cameras replace bus-size exterior mirror housings.
  for (const s of [-1, 1]) {
    beam(b, V(-5.683, 2.63, s * 1.171), V(-5.694, 2.637, s * 1.301), 0.037, gasket);
    mould(b, -5.687, 2.634, s * 1.311, 0.18, 0.127, 0.11, 0.052, smoked, 3);
    cyl(b, -5.59, 2.632, s * 1.315, 0.03, 0.03, 0.013, 0x526b81).rotation.z = PI / 2;
    beam(b, V(-5.961, 1.187, s * 0.83), V(-5.97, 1.378, s * 0.334), 0.015, gasket);
    beam(b, V(-5.968, 1.297, s * 0.056), V(-5.944, 1.446, s * 0.947), 0.017, gasket);
    mould(b, -5.847, 2.121, s * 1.083, 0.121, 1.371, 0.066, 0.031, 0xe0dedc);
  }
}
function wheels(root) {
  const parts = [];
  for (const x of axles)
    for (const s of [-1, 1]) {
      const steer = group(root, x, 0.548, s * 1.061);
      steer.name = x < 0 ? 'Front hub' : 'Rear hub';
      const g = group(steer);
      const disc = (z, r, d, m, n = 28) => {
        cyl(g, 0, 0, z * s, r, r, d, m, n).rotation.x = PI / 2;
      };
      disc(0, 0.496, 0.272, rubber, 44);
      disc(0.13, 0.46, 0.036, 0x232323);
      disc(0.14, 0.381, 0.032, 0x17181a);
      for (const [r, z, d, m] of [
        [0.463, 0.142, 0.005, 0x373533],
        [0.362, 0.154, 0.014, 0x14171c],
        [0.327, 0.155, 0.02, chrome],
        [0.262, 0.16, 0.013, 0x7d7771],
      ]) {
        mesh(g, new T.TorusGeometry(r, d, 6, 36), m, 0, 0, z * s);
      }
      disc(0.147, 0.32, 0.023, chrome);
      disc(0.163, 0.216, 0.025, 0x5a5652);
      disc(0.183, x > 0 ? 0.157 : 0.135, 0.026, chrome);
      disc(0.202, 0.092, 0.024, 0x403f3b);
      for (let j = 0; j < 10; j++) {
        const angle = (PI * j) / 5;
        for (const [r, d, len, c] of [
          [0.263, 0.038, 0.168, gasket],
          [0.174, 0.021, 0.191, chrome],
        ]) {
          cyl(g, r * Math.cos(angle), r * Math.sin(angle), s * len, d, d, 0.019, c, 8).rotation.x = PI / 2;
        }
      }
      bake(g);
      blob(root, x, s * 0.956, 1.804, 1.085, 0.79, 0.076);
      parts.push({ steer, g, front: x < 0 });
    }
  return (v) => {
    for (const part of parts) {
      part.g.rotation.z = (v.dir * v.x) / 0.496;
      if (part.front) part.steer.rotation.y = v.steer;
    }
  };
}
export function coachBody(root, body, b, dir, turn, brake) {
  root.name = 'FOXTRON Model T';
  const led = destination(dir);
  const rear = rearLed(led);
  box(b, 0, 0.404, 0, 11.529, 0.183, 2.274, 0x292e33);
  box(b, 0, 0.508, 0, 11.451, 0.056, 2.32, 0xc8cacc);
  mould(b, 0, 2.873, 0, 11.587, 0.26, 2.404, 0.103, 0xe1e5e9, 2);
  mould(b, 0, 3.013, 0, 11.59, 0.216, 2.472, 0.081, smoked, 2);
  mould(b, 0, modelT.height - 0.101, 0, 11.601, 0.202, 2.475, 0.093, enamel, 3);
  // Battery fairings and a flush roof heat exchanger.
  for (const x of [-3.59, 0.016, 3.54]) {
    mould(b, x, 3.268, 0, 3.285, 0.019, 1.711, 0.008, 0xbcc4c9);
    for (const s of [-1, 1]) {
      cyl(b, x, 3.278, s * 0.411, 0.365, 0.365, 0.003, 0x545d64, 32);
      for (let i = -5; i <= 5; i++)
        box(
          b,
          x + i * 0.066,
          3.28,
          s * 0.411,
          0.022,
          0.005,
          Math.sqrt(0.365 ** 2 - (i * 0.066) ** 2) * 2,
          0xabb0b1
        );
    }
  }
  for (const s of [-1, 1]) {
    const rot = s < 0 ? PI : 0;
    panel(b, 0, 0.742, s * 1.237, skirtLength, 0.868, sides[s > 0 ? 1 : 0], rot);
    const bays =
      s < 0
        ? [
            [-5.728, -5.156],
            [-3.875, -2.44],
            [-2.44, -1.04],
            [-1.04, rearDoor - 0.641],
            [rearDoor + 0.642, 3.5],
            [3.5, 4.6],
            [4.6, 5.728],
          ]
        : [
            [-5.728, -3.875],
            [-3.875, -2.44],
            [-2.44, -1.04],
            [-1.04, 0.34],
            [0.34, 1.444],
            [1.444, 2.727],
            [2.727, 4.13],
            [4.13, 5.728],
          ];
    for (const [a, d] of bays) {
      const w = d - a,
        x = (a + d) / 2;
      box(b, x, 0.791, s * 1.164, w, 0.789, 0.083, 0xe6e7e4);
      box(b, x, 1.226, s * 1.172, w, 0.183, 0.122, 0xe4e6e7);
      box(b, x, 1.213, s * 1.229, w, 0.157, 0.025, smoked);
      box(b, x, 2.807, s * 1.17, w, 0.512, 0.128, smoked);
      box(b, a + 0.018, 1.925, s * 1.178, 0.049, 1.351, 0.122, 0x202328);
      if (w > 0.42) {
        glass(b, x, 1.962, s * 1.243, w, 1.536, rot);
        box(b, x, 1.318, s * 1.146, w, 0.051, 0.03, 0xb4b8bb);
        box(b, x, 2.497, s * 1.139, w, 0.051, 0.027, 0xb4b8bb);
        box(b, a + 0.019, 1.939, s * 1.112, 0.071, 1.327, 0.044, 0xf1f1ef);
      }
    }
    for (const e of [-1, 1]) mould(b, e * 5.663, 2.098, s * 1.183, 0.264, 1.924, 0.124, 0.055, smoked);
    box(b, 0, 2.888, s * 1.223, 11.33, 0.375, 0.041, smoked);
    for (const x of axles) {
      box(b, x, 0.79, 0.876 * s, 1.258, 0.456, 0.509, 0x354451);
      cyl(b, x, 0.567, s * 1.139, 0.586, 0.586, 0.031, 0x101315, 36).rotation.x = PI / 2;
      for (let j = 0; j < 20; j++) {
        const pt = (k) =>
          V(x + 0.602 * Math.cos((k * PI) / 20), 0.566 + 0.602 * Math.sin((k * PI) / 20), s * 1.237);
        beam(b, pt(j), pt(j + 1), 0.023, enamel);
      }
    }
    for (const x of [-3.566, 0.986, 4.278, 5.24])
      mould(b, x, 1.182, 1.244 * s, 0.133, 0.031, 0.012, 0.005, 0xf78321);
    decal(b, -4.626, 2.934, s * 1.249, 1.433, 0.135, '❮  F O X T R O N', '#f5f8ff', rot);
    decal(b, 4.037, 2.886, s * 1.249, 2.497, 0.254, '台中客運  ' + busNo[dir > 0 ? 0 : 1], '#ffffff', rot);
    decal(b, 4.568, 0.861, s * 1.245, 0.95, 0.127, 'M O D E L   T', '#404853', rot);
    decal(b, 4.568, 0.701, s * 1.245, 1.027, 0.096, '台中汽車客運股份有限公司', '#273441', rot);
    panel(b, -1.648, 2.844, s * 1.249, 1.722, 0.298, led, rot);
    for (let i = 0; i < 6; i++) box(b, 5.222 + i * 0.032, 0.716, s * 1.24, 0.009, 0.307, 0.008, 0x737881);
    for (const x of axles) box(b, x, 1.172, s * 1.223, 1.233, 0.078, 0.025, gasket);
  }
  ends(b, dir, led, turn, brake, rear);
  exteriorAds(b);
  // Inward-swinging twin leaves. Each hangs from a post at the outer edge of the opening
  // and folds back into the vestibule, clear of the validator.
  const leaves = [];
  for (const x of [-4.515, rearDoor])
    for (const s of [-1, 1]) {
      const hinge = group(body, x + s * 0.601, 0, -1.19);
      const leaf = group(hinge, -s * 0.284, 0, 0);
      box(body, x + s * 0.618, 1.565, -1.2, 0.04, 2.3, 0.07, gasket);
      // Open glazing apertures are framed separately from the hinge and threshold.
      for (const a of [-1, 1]) {
        box(leaf, a * 0.268, 1.565, 0, 0.045, 2.304, 0.07, gasket);
        box(leaf, a * 0.262, 1.565, -0.038, 0.025, 2.275, 0.012, smoked);
        box(leaf, 0, 1.565 + a * 1.071, 0, 0.58, 0.164, 0.07, smoked);
      }
      glass(leaf, 0, 1.599, -0.018, 0.51, 2.008, PI);
      box(leaf, 0, 1.577, 0, 0.54, 0.046, 0.064, smoked);
      box(leaf, 0, 1.549, 0.06, 0.5, 0.035, 0.04, 0xb0b4b5);
      box(leaf, 0, 0.496, 0.012, 0.57, 0.094, 0.064, gasket);
      decal(leaf, 0, 1.712, -0.042, 0.41, 0.096, x < 0 ? '前門上車' : '後門下車', '#ffffff', PI, '#1c4675');
      for (let j = -2; j <= 2; j++) box(leaf, j * 0.1, 0.677, 0.006, 0.017, 0.18, 0.029, 0x6b7578);
      bake(leaf);
      leaves.push([hinge, s]);
    }
  const spin = wheels(root);
  return (v) => {
    spin(v);
    rear.update(v);
    const k = v.doors * v.doors * (3 - 2 * v.doors);
    for (const [hinge, s] of leaves) hinge.rotation.y = s * 1.4 * k;
  };
}
