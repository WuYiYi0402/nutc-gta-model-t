// Zhongshang, campus end at +Z. Local metres estimated from the 1F plan
// and the library guide. Keep the public passage open along x = -9.06.
import {
  T,
  PI,
  V,
  group,
  blob,
  box,
  panel,
  flat,
  beam,
  cyl,
  mat,
  label,
  tile,
  mapped,
  canvas,
  grain,
  rand,
  withSeed,
  clamp,
  bake,
  font,
} from './kit.js';
import { libraryPlan } from './layout.js';

const sides = [-1, 1],
  H = PI / 2;
const stone = 0xd9d6ce,
  trim = 0x81827e,
  bronze = 0x55514e,
  silver = 0xb3b8b5;
const glass = mat(0x87b8bb, { side: T.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false });
const light = new T.MeshBasicMaterial({ color: 0xfffcf2 });
const steel = withSeed(623, () =>
  mat(0xffffff, {
    map: canvas(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      for (const [t, v] of [
        [0, '#84898a'],
        [0.12, '#b5bbbc'],
        [0.38, '#d2d5cc'],
        [0.72, '#9fa5a8'],
        [1, '#c6cac6'],
      ])
        g.addColorStop(t, v);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      grain(c, w, h, 9);
    }),
  })
);
const wall = withSeed(352, () => mapped(tile('#d8d5cd', '#625b5438', 3, 4, 12), 1, 1));
const floor = withSeed(973, () =>
  mapped(
    canvas(640, 640, (c, w, h) => {
      c.fillStyle = '#d9d8d3';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = (i + j) % 3 ? '#cecfc9' : '#d8d6ce';
          c.fillRect(i * 160, j * 160, 160, 160);
          c.strokeStyle = '#736e6454';
          c.lineWidth = 1;
          c.strokeRect(i * 160, j * 160, 160, 160);
        }
      c.fillStyle = '#848485';
      c.fillRect(0, 0, w, 51);
      c.fillRect(0, 0, 51, h);
      c.fillStyle = '#696a6d';
      c.fillRect(0, 0, 51, 51);
      for (let i = 0; i < 18500; i++) {
        c.fillStyle = i % 2 ? '#52525038' : '#fffef955';
        c.fillRect(rand(0, w), rand(0, h), rand(0.5, 2.6), rand(0.5, 2.6));
      }
      grain(c, w, h, 20);
    }),
    7.02,
    22
  )
);
const rightWall = withSeed(403, () => mapped(tile('#dedbd0', '#6d6c6629', 14, 4, 10), 2, 1));
const slats = withSeed(63, () => mapped(tile('#858582', '#28292a8f', 1, 22, 14)));
function lamp(b, x, z, h = 3.72) {
  box(b, x, h, z, 0.588, 0.069, 0.588, 0x888986);
  box(b, x, h - 0.038, z, 0.55, 0.014, 0.55, light);
}
function metalLeaf(b, x) {
  box(b, x, 1.34, 0, 1.12, 2.56, 0.057, bronze);
  panel(b, x, 1.34, 0.031, 1.075, 2.508, steel);
  for (const s of sides) box(b, x + s * 0.529, 1.34, 0.043, 0.017, 2.53, 0.018, silver);
}
// In the entrance recess the two pairs of lift doors face one another.
export function teachingFoyer(g, block, sign, level = 1, end = 1) {
  const center = 19.83 * end;
  const x = -18.78;
  for (const s of sides) {
    const z = center + s * 3.41;
    const b = group(g, x, 0, z, s > 0 ? PI : 0);
    box(b, 0, 1.99, 0, 6.59, 3.98, 2.76, wall);
    block(x, z, 6.59, 2.76);
    box(b, 0, 0.175, 1.397, 6.56, 0.207, 0.054, trim);
    for (const side of sides) {
      const unit = group(b, side * 1.54, 0, 1.406);
      box(unit, 0, 1.375, 0, 2.538, 2.67, 0.17, bronze);
      for (const d of sides) {
        metalLeaf(group(unit, 0, 0, 0.094), d * 0.561);
        box(unit, d * 1.202, 1.392, 0.111, 0.102, 2.671, 0.107, silver);
      }
      box(unit, 0, 2.695, 0.112, 2.494, 0.103, 0.099, silver);
      box(unit, 0, 0.083, 0.212, 2.49, 0.034, 0.283, silver);
      sign(unit, 0, 2.976, 0.114, 0.643, 0.248, level + '　▲', '#24282a', '#ffc37b');
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 2; j++)
          cyl(unit, i * 0.111, 0.088, 0.533 + j * 0.103, 0.033, 0.034, 0.016, 0xc0a260, 8);
    }
    box(b, 0, 1.321, 1.414, 0.224, 0.677, 0.106, bronze);
    for (const dir of sides)
      sign(b, 0, 1.317 + dir * 0.124, 1.47, 0.134, 0.135, dir > 0 ? '▲' : '▼', '#e1e1db', '#403f3f');
    const nose = group(b, s < 0 ? 3.31 : -3.31, 0, 0, s < 0 ? H : -H);
    box(nose, 0, 1.956, 0.021, 2.695, 3.82, 0.093, stone);
    for (let j = -1; j < 2; j++) box(nose, j * 0.883, 1.973, 0.076, 0.013, 3.832, 0.018, 0xb4b3ad);
    sign(nose, 0, 2.495, 0.083, 1.087, 1.18, String(level), '#4a696f', '#f8f5e9');
    sign(nose, 0, 1.677, 0.085, 1.873, 0.274, '教 學 區　電 梯', '#4a696f', '#f8f5e9');
    box(nose, 0, 0.176, 0.1, 2.7, 0.224, 0.13, trim);
    if (level === 1) blob(g, -15.52, z, 3.613, 4.46, 0.685, 0.084);
    lamp(g, -16.9, center + s * 0.938);
    lamp(g, -20.24, center + s * 0.938);
  }
  box(g, -21.986, 1.94, center, 0.103, 3.85, 4.211, stone);
  sign(g, -21.909, 1.63, center, 2.161, 1.26, '中 商 大 樓', '#58747c', '#ffffff', H);
}

function pane(b, x, width, h) {
  panel(b, x, 0.09 + h / 2, 0, width - 0.05, h - 0.067, glass).castShadow = false;
  for (const s of sides) box(b, x + s * (width / 2 - 0.031), 0.09 + h / 2, 0, 0.062, h, 0.088, silver);
  for (const [y, height] of [
    [0.151, 0.123],
    [1.036, 0.078],
    [h + 0.058, 0.069],
  ])
    box(b, x, y, 0, width, height, 0.086, silver);
  box(b, x, 1.47, 0, width - 0.08, 0.042, 0.014, 0xc3d8d6);
}
// Moving leaves remain outside the static draw batches. Slide the pivot angle
// from either side of the threshold, including when reversing or sprinting.
export function entranceDoors(g) {
  const leaves = [];
  for (const end of sides) {
    const frame = group(g, -9.06, 0, end * 27.92, end < 0 ? PI : 0);
    for (const s of sides) {
      const leaf = group(frame, 1.463 * s, 0, 0);
      pane(leaf, -0.727 * s, 1.455, 2.597);
      for (const face of sides) {
        for (const y of [1.021, 1.557]) box(leaf, -s * 1.27, y, face * 0.084, 0.034, 0.027, 0.143, bronze);
        beam(leaf, V(-s * 1.27, 1.017, face * 0.147), V(-s * 1.27, 1.564, face * 0.147), 0.021, silver);
        panel(
          leaf,
          -s * 1.051,
          1.321,
          face * 0.028,
          0.104,
          0.286,
          label(face > 0 ? '入' : '出', '#2f5e65', '#ffffff', 0.363, { width: 64 }),
          face < 0 ? PI : 0
        );
      }
      box(leaf, -s * 0.32, 2.541, 0.067, 0.426, 0.088, 0.071, trim);
      bake(leaf);
      leaf.name = '中商玻璃門 ' + end + '/' + s;
      leaf.rotation.y = s * H;
      leaves.push({ leaf, s, end });
    }
  }
  return (p, camera) => {
    const dx = Math.abs(p.x - (libraryPlan.x - 9.06));
    for (const { leaf, s, end } of leaves) {
      const dz = Math.abs(p.z - (libraryPlan.z + end * 27.92));
      let distance = Math.max(dz, dx * 0.87);
      // Keep a retreating third-person camera clear of closing door leaves.
      if (camera && distance < 12) {
        const fromLens = Math.hypot(camera.x - libraryPlan.x + 9.06, camera.z - libraryPlan.z - end * 27.92);
        distance = Math.min(distance, fromLens + 1.12);
      }
      const t = clamp((5.3 - distance) / 3.5, 0, 1);
      leaf.rotation.y = s * H * t * t * (3 - 2 * t);
    }
  };
}
function entrance(g, block, sign, end) {
  const b = group(g, -9.06, 0, end * 27.92, end < 0 ? PI : 0);
  // A transom fills the space between the doors and the soffit.
  box(b, 0, 3.575, 0, 8.24, 0.627, 0.315, stone);
  for (const s of sides) {
    for (const [x, w] of [
      [2.201, 1.39],
      [3.426, 1.061],
    ]) {
      pane(b, x * s, w, 2.597);
      box(b, x * s, 1.35, 0.07, 0.034, 0.541, 0.076, silver);
    }
    block(-9.06 + s * 2.811, end * 27.92, 2.71, 0.239);
    for (const x of [1.485, 2.903, 4.008]) box(b, x * s, 1.68, 0, 0.09, 3.291, 0.147, bronze);
    for (const x of [0.735, 2.193, 3.49]) {
      panel(b, s * x, 2.993, 0, x < 3 ? 1.411 : 1.038, 0.533, glass);
    }
    box(b, s * 4.134, 1.935, 0, 0.268, 3.846, 0.605, trim);
    box(b, s * 4.134, 0.384, 0, 0.274, 0.716, 0.612, bronze);
  }
  for (const y of [2.732, 3.282]) box(b, 0, y, 0, 8.08, 0.087, 0.155, bronze);
  sign(b, 0, 3.494, -0.169, 1.07, 0.325, '出 口　EXIT', '#317061', '#f6ffdf', PI);
  flat(b, 0, 0.089, 0, 8.24, 0.54, 0x8d9390);
  flat(b, 0, 0.091, -1.314, 4.172, 1.79, slats);
  box(b, 0, 3.695, 1.427, 10.12, 0.239, 3.959, 0x747a75);
  for (let j = -8; j <= 8; j++) box(b, j * 0.58, 3.553, 1.492, 0.562, 0.062, 3.75, 0xb1b3ab);
  for (const k of [-3, -1, 1, 3]) {
    box(b, k * 1.196, 3.477, 1.633, 0.123, 0.092, 1.376, bronze);
    box(b, k * 1.196, 3.417, 1.633, 0.091, 0.035, 1.303, light);
  }
  for (const z of [0, 3.265]) box(b, 0, 3.781, z, 10.245, 0.442, 0.379, 0x8b918f);
  for (const s of sides) box(b, s * 5.042, 3.78, 1.605, 0.188, 0.457, 3.361, 0x989e9c);
  if (end > 0) {
    // Individual letter plates on the metal fascia.
    for (const [i, l] of [...'中商大樓'].entries()) {
      const m = label(l, null, '#f2d09a', 1, { width: 192, scale: 0.85, shadow: true });
      panel(b, (i - 1.5) * 1.013, 3.765, 3.464, 0.513, 0.513, m);
    }
  }
  for (let j = -3; j <= 3; j++) flat(b, j * 1.091, 0.083, 1.773, 1.084, 2.924, j % 2 ? 0xb8b6ae : 0xc5c1b9);
  for (const z of [0.388, 3.281]) flat(b, 0, 0.094, z, 7.778, 0.159, 0x6c706e);
}

const art = withSeed(939, () =>
  [0, 1, 2].map((i) =>
    mat(0xffffff, {
      map: canvas(384, 512, (c, w, h) => {
        const [bg, ink, accent] = [
          ['#ede4c9', '#173436', '#da562d'],
          ['#193960', '#efb544', '#efecd8'],
          ['#cd4c4f', '#201e3c', '#f5d6bd'],
        ][i];
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.fillStyle = ink;
        c.font = 'bold 20px ' + font;
        c.fillText('NUTC   /   DESIGN           0' + (i + 1), 23, 39);
        c.save();
        c.beginPath();
        c.rect(20, 62, 344, 315);
        c.clip();
        c.translate(192, 220);
        for (let j = 0; j < 15; j++) {
          c.rotate(0.186 + i * 0.045);
          c.strokeStyle = j % 3 ? ink : accent;
          c.lineWidth = 12;
          c.beginPath();
          c.ellipse(22 + j * 4, -23, 132, 47 + j * 4, 0.23, 0, 2 * PI);
          c.stroke();
        }
        c.restore();
        c.font = 'bold 44px ' + font;
        c.fillStyle = ink;
        c.fillText(['城 市 紋 理', '光 的 軌 跡', '日 常 切 片'][i], 21, 439);
        for (let k = 0; k < 4; k++) c.fillRect(24, 459 + k * 7, rand(192, 330), 2);
        grain(c, w, h, 9);
      }),
    })
  )
);
function gallery(g, block) {
  // The column line is just inside the boundary of the western display area.
  for (const z of [-15, -5, 5, 15]) {
    const x = -13.54;
    box(g, x, 1.94, z, 0.814, 3.88, 0.816, wall);
    box(g, x, 0.151, z, 0.858, 0.163, 0.862, trim);
    box(g, x, 3.68, z, 0.862, 0.149, 0.861, stone);
    block(x, z, 0.856, 0.854);
    blob(g, x, z, 3.082, 2.99, 0.73, 0.081);
  }
  for (let j = -2; j <= 2; j++) {
    const b = group(g, -21.91, 0, j * 5.81, H);
    box(b, 0, 1.88, 0, 5.79, 3.722, 0.127, 0xd1d1ce);
    for (let k = -1; k <= 1; k++) {
      box(b, 1.74 * k, 1.756, 0.107, 1.524, 2.013, 0.071, 0xf5f3e9);
      panel(b, 1.74 * k, 1.76, 0.151, 1.31, 1.759, art[(j + k + 6) % 3]);
    }
  }
  for (const [j, z] of [-10, 0, 10].entries()) {
    const b = group(g, -17.12, 0, z, H);
    box(b, 0, 1.307, 0, 4.293, 2.452, 0.192, 0xe1ded5);
    box(b, 0, 0.144, 0, 4.438, 0.111, 0.58, bronze);
    for (const s of sides) {
      panel(b, 1.014 * s, 1.35, 0.101, 1.45, 1.91, art[(j + s + 3) % 3]);
      panel(b, 1.014 * s, 1.35, -0.101, 1.45, 1.91, art[j], PI);
    }
    block(-17.12, z, 0.599, 4.452, 2.62);
    blob(g, -17.12, z, 2.84, 6.981, 0.61, 0.081);
  }
  for (let k = -1; k <= 1; k++) {
    const x = -17.76 + 2.614 * k;
    box(g, x, 3.593, 0, 0.063, 0.073, 29.73, bronze);
    for (let j = -5; j <= 5; j++) {
      const z = j * 2.737;
      cyl(g, x, 3.48, z, 0.066, 0.08, 0.175, 0x484849);
      cyl(g, x, 3.391, z, 0.061, 0.061, 0.013, light);
    }
  }
}
const polished = mat(0xffffff, {
  map: canvas(160, 192, (c, w, h) => {
    const falloff = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    falloff.addColorStop(0, '#fffdf7a8');
    falloff.addColorStop(0.51, '#fffdf746');
    falloff.addColorStop(1, '#fffdf700');
    c.fillStyle = falloff;
    c.fillRect(0, 0, w, h);
    c.shadowBlur = 9;
    c.shadowColor = '#ffffff';
    c.fillStyle = '#ffffff68';
    c.fillRect(55, 69, 50, 54);
  }),
  transparent: true,
  opacity: 0.62,
  depthWrite: false,
  emissive: 0x52504c,
});
export function concourse(g, block, sign) {
  flat(g, -13.552, 0.063, 0, 17.056, 55.52, floor);
  for (const end of sides) {
    entrance(g, block, sign, end);
    teachingFoyer(g, block, sign, 1, end);
    if (end < 0) {
      box(g, -18.81, 1.94, -26.072, 6.504, 3.88, 3.243, wall);
      block(-18.81, -26.072, 6.504, 3.243);
      sign(g, -15.53, 1.761, -26, 1.531, 0.414, '樓 層 導 覽', '#506665', '#ffffff', H);
    }
  }
  gallery(g, block);
  // Low ceiling of the through hall has flush light panels and spots,
  // separate from the track lighting over exhibits.
  box(g, -9.01, 3.804, 0, 8.991, 0.145, 55.31, 0xeae8df);
  for (let i = -6; i <= 6; i++) {
    const z = i * 4.23;
    for (const s of sides) {
      lamp(g, -9.06 + s * 1.56, z);
      flat(g, -9.06 + s * 1.56, 0.075, z, 2.019, 2.113, polished);
      box(g, -9.06 + s * 3.788, 3.703, z, 0.124, 0.039, 1.519, 0x959490);
      cyl(g, -9.06 + s * 3.08, 3.714, z + 1.339, 0.086, 0.086, 0.037, light);
    }
    if (i % 2 === 0) {
      box(g, -9.06, 3.71, z, 0.661, 0.059, 0.667, slats);
      for (let j = -2; j <= 2; j++) box(g, -9.06, 3.67, z + j * 0.11, 0.598, 0.018, 0.039, 0xd2d2ce);
    }
  }
  // Stone panels, baseboards and exhibition rail along the library wall.
  for (const [z, d] of [
    [-6.55, 42.02],
    [24.34, 6.638],
  ]) {
    box(g, -4.995, 1.89, z, 0.087, 3.739, d, rightWall);
    box(g, -5.052, 0.174, z, 0.076, 0.212, d, trim);
    for (let j = 0; j < d - 1; j += 2.385) blob(g, -5.039, z - d / 2 + j + 1.05, 2.343, 5.774, 0.518, 0.086);
    box(g, -5.05, 3.089, z, 0.066, 0.055, d, 0x858981);
  }
  for (const s of sides) {
    const z = 23.14 * s;
    const signboard = group(g, -10.46, 0, z, s > 0 ? 0 : PI);
    for (const x of [-1.22, 1.22]) cyl(signboard, x, 3.52, 0, 0.018, 0.018, 0.515, bronze);
    box(signboard, 0, 3.145, 0, 3.503, 0.413, 0.122, bronze);
    sign(
      signboard,
      0,
      3.143,
      0.068,
      3.436,
      0.37,
      s > 0 ? '← 教學區電梯　　展示區 ↑　　圖書館 →' : '圖書館 ↑　　展示區 ↑　　電梯 →',
      '#334b51',
      '#fffef7'
    );
    sign(
      signboard,
      0,
      3.14,
      -0.067,
      3.435,
      0.366,
      s > 0 ? '↑　中商廣場　　大門出口' : '↑　後門出口',
      '#334b51',
      '#fffef7',
      PI
    );
  }
}
