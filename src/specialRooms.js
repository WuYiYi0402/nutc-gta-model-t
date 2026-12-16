// Furniture in room-local metres. See SURVEY.md for equipment lists and photo references.
import { PI, box, flat, group, beam, V, ball, cyl, blob, panel, mat, canvas, grain } from './kit.js';
import { lights } from './scenery.js';
const walnut = 0x603e2f,
  ash = 0x976443,
  white = 0xfff8e8,
  iron = 0x323439,
  chrome = 0xb4b7b3,
  brass = 0xcb994a;
const pair = [-1, 1];
function plank(b, w, d, color) {
  flat(b, 0, 0.075, -d / 2, w - 0.21, d - 0.22, color);
  for (let j = 0; j < d - 0.3; j += 0.22) flat(b, 0, 0.078, -0.14 - j, w - 0.22, 0.007, 0x97704b);
}
function table(b, x, z, w, d, h, top, legs = iron) {
  box(b, x, h - 0.034, z, w, 0.068, d, top);
  for (const s of pair)
    for (const t of pair)
      box(b, x + s * (w / 2 - 0.071), h / 2, z + t * (d / 2 - 0.07), 0.065, h - 0.08, 0.065, legs);
  blob(b, x, z, w * 1.52, d * 1.81, 0.68, 0.089);
}
function seat(b, x, z, a, c, back = c) {
  const f = group(b, x, 0, z, a);
  box(f, 0, 0.495, 0, 0.47, 0.09, 0.455, c);
  box(f, 0, 0.753, 0.222, 0.474, 0.526, 0.072, back).rotation.x = 0.095;
  for (const s of pair) for (const i of pair) box(f, 0.19 * s, 0.275, 0.174 * i, 0.041, 0.43, 0.042, iron);
}
function flowers(b, x, y, z) {
  cyl(b, x, y + 0.122, z, 0.067, 0.096, 0.245, 0x3c6358);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      v = V(x + 0.191 * Math.cos(a), y + 0.46 + 0.086 * (i % 3), z + 0.152 * Math.sin(a));
    beam(b, V(x, y + 0.198, z), v, 0.009, 0x597641);
    ball(b, v.x, v.y, v.z, 0.073, 0.052, 0.058, [0xc4543b, 0xffb4a3, 0xffda8c][i % 3]);
  }
}
function curtain(b, x, z, n) {
  for (let j = 0; j < n; j++)
    cyl(
      b,
      x + 0.046 * (j % 2),
      1.76,
      z + j * 0.13,
      0.083,
      0.12,
      3.28,
      [0x494a4d, 0x666362, 0x565457][j % 3],
      9
    );
  box(b, x, 3.447, z + (n - 1) * 0.065, 0.24, 0.129, n * 0.13 + 0.21, iron);
}
function tea({ b, w, d, u, front: F, sign, collide }) {
  plank(b, w, d, 0xc28b59);
  // Tatami and the meeting area share the same doorway.
  const x = 2.62,
    z = -3.04;
  box(b, x, 0.109, z, 5.89, 0.082, 5.53, walnut);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 3; k++) {
      const a = x + (k - 1) * 1.89,
        q = z + (j - 1.5) * 1.315;
      box(b, a, 0.164, q, 1.866, 0.044, 1.3, (j + k) % 2 ? 0xd2c58a : 0xcac28c);
      for (const s of pair) flat(b, a, 0.189, q + s * 0.625, 1.873, 0.047, 0x35483c);
      for (let i = -9; i <= 9; i++) flat(b, a + i * 0.093, 0.189, q, 0.008, 1.18, 0xb2ab75);
    }
  // Framed translucent sliding screens and a recessed scroll alcove.
  for (let i = 0; i < 8; i++) {
    const a = -4.9 + i * 1.4;
    if (i === 4 || i === 5) continue;
    const f = group(b, a, 0, F + 0.09);
    box(f, 0, 1.65, 0, 1.439, 3.3, 0.136, walnut);
    box(f, 0, 1.76, 0.086, 1.279, 2.66, 0.05, 0xfbf0cd);
    for (let j = -1; j <= 1; j++) box(f, j * 0.316, 1.76, 0.134, 0.027, 2.665, 0.038, ash);
    for (let j = 0; j <= 8; j++) box(f, 0, 0.46 + j * 0.327, 0.13, 1.295, 0.027, 0.031, ash);
  }
  for (let i = 0; i < 5; i++) box(b, 0, 3.312, -0.29 - i * 1.4, w - 0.21, 0.163, 0.172, walnut);
  box(b, 0, 3.122, F + 0.23, w - 0.22, 0.233, 0.199, walnut);
  box(b, 1.4, 0.265, F + 0.42, 2.8, 0.245, 0.77, walnut);
  collide(1.4, F + 0.42, 2.8, 0.77, 0.4);
  box(b, 1.42, 1.797, F + 0.081, 0.83, 2.2, 0.074, 0x826749);
  box(b, 1.42, 1.797, F + 0.124, 0.718, 1.89, 0.022, white);
  Array.from('清心亭').forEach((c, i) =>
    sign(b, 1.42, 2.319 - i * 0.527, F + 0.14, 0.452, 0.494, c, '#fff6df', '#3e3727')
  );
  flowers(b, 2.17, 0.398, F + 0.5);
  table(b, x, z, 2.36, 0.975, 0.53, walnut, walnut);
  collide(x, z, 2.36, 0.975, 0.54);
  for (const s of pair)
    for (const t of [-1, 0, 1]) {
      const a = x + t * 0.76;
      box(b, a, 0.256, z + s * 1.039, 0.628, 0.134, 0.639, 0x2c4760, 0.031 * t);
      box(b, a, 0.329, z + s * 1.039, 0.568, 0.024, 0.578, 0x425d74, 0.031 * t);
      cyl(b, a, 0.548, z + s * 0.337, 0.114, 0.094, 0.025, ash, 16);
      cyl(b, a, 0.603, z + s * 0.337, 0.083, 0.054, 0.096, 0xebe5cd, 16);
      cyl(b, a, 0.652, z + s * 0.337, 0.072, 0.072, 0.007, 0x879548, 16);
    }
  ball(b, x, 0.695, z, 0.186, 0.154, 0.176, iron);
  cyl(b, x, 0.815, z, 0.121, 0.145, 0.034, iron);
  for (const s of pair) beam(b, V(x + s * 0.153, 0.712, z), V(x + s * 0.09, 0.972, z), 0.015, iron);
  box(b, x, 0.967, z, 0.202, 0.034, 0.032, walnut);
  beam(b, V(x + 0.116, 0.67, z), V(x + 0.303, 0.81, z), 0.054, iron, 0.024);
  table(b, -3.1, -2.84, 1.29, 3.17, 0.805, 0xbf8c59, walnut);
  for (const s of pair)
    for (let j = -1; j <= 1; j++) seat(b, -3.1 + s * 0.944, -2.84 + j, (PI * s) / 2, 0x54685d);
  collide(-3.1, -2.84, 2.37, 3.17, 1.01);
  for (let i = 0; i < 2; i++) {
    const xx = -4.61 + i * 1.472;
    box(b, xx, 0.584, F + 0.55, 1.45, 1.018, 0.638, ash);
    for (const s of pair) box(b, xx + s * 0.34, 0.591, F + 0.895, 0.666, 0.923, 0.063, walnut);
    collide(xx, F + 0.55, 1.45, 0.68, 1.09);
  }
  flowers(b, -4.59, 1.093, F + 0.55);
}
const carpet = mat(0xffffff, {
  map: canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#687f94';
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 32);
  }),
});
function hotel({ b, u, front: F, w, d, collide, add, sign }) {
  flat(b, 0, 0.079, -d / 2, w - 0.23, d - 0.22, carpet);
  const x = 1.08,
    z = F + 1.57,
    dark = 0x3c2924;
  box(b, x, 0.733, F + 0.34, 2.16, 1.355, 0.153, dark);
  box(b, x, 0.299, z, 2.006, 0.434, 2.364, 0xc59a5a);
  box(b, x, 0.56, z, 2.033, 0.263, 2.32, white);
  box(b, x, 0.695, z + 0.164, 2.101, 0.118, 2.114, 0xf5f4eb);
  for (const s of pair) {
    const a = x + s * 0.476;
    box(b, a, 1.07, F + 0.677, 0.862, 0.556, 0.208, white).rotation.x = -0.27;
    ball(b, a, 0.872, F + 0.982, 0.459, 0.139, 0.296, 0xfffdf5);
    box(b, x + s * 1.031, 0.606, z + 0.188, 0.08, 0.306, 2.082, 0xebe6dc);
    const q = x + s * 1.528;
    box(b, q, 0.386, F + 0.722, 0.832, 0.603, 0.676, dark);
    box(b, q, 0.478, F + 1.068, 0.745, 0.242, 0.028, walnut);
    ball(b, q, 0.479, F + 1.111, 0.038, 0.038, 0.036, brass);
  }
  box(b, x, 0.76, z + 0.681, 2.19, 0.035, 0.566, 0xdaa963);
  for (const s of pair) {
    box(b, x, 0.781, z + 0.681 + 0.22 * s, 2.19, 0.015, 0.056, walnut);
    box(b, x + s * 1.075, 0.567, z + 0.681, 0.047, 0.384, 0.563, 0xc69354);
  }
  blob(b, x, z, 4.62, 3.93, 0.75, 0.085);
  collide(x, F + 1.556, 2.153, 2.493, 1.3);
  collide(x, F + 0.7, 4.04, 0.78, 1.0);
  curtain(b, u - 0.343, F + 0.27, 41);
  // Bath, mirror and a folding screen.
  box(b, -3.332, 1.255, F + 0.088, 2.95, 2.445, 0.123, 0xbabbb4);
  box(b, -3.37, 0.537, F + 0.473, 2.49, 0.909, 0.684, walnut);
  box(b, -3.37, 1.0, F + 0.473, 2.588, 0.093, 0.849, white);
  box(b, -3.34, 1.835, F + 0.199, 2.298, 1.261, 0.082, 0x94aaaf);
  for (const s of pair) box(b, -3.34 + s * 1.129, 1.831, F + 0.248, 0.046, 1.28, 0.06, lights);
  cyl(b, -3.76, 1.111, F + 0.556, 0.307, 0.221, 0.129, white, 24);
  box(b, -3.76, 1.211, F + 0.251, 0.045, 0.361, 0.047, chrome);
  box(b, -3.76, 1.375, F + 0.343, 0.043, 0.053, 0.209, chrome);
  box(b, -1.737, 1.34, F + 1.31, 0.105, 2.54, 2.329, 0xb2c8c7);
  for (const j of [0.18, 2.5]) box(b, -1.737, 1.34, F + j, 0.131, 2.584, 0.077, chrome);
  collide(-3.332, F + 0.52, 2.95, 0.969, 1.17);
  collide(-1.737, F + 1.31, 0.13, 2.36, 2.63);
  box(b, -u + 0.542, 1.341, -5.61, 0.796, 2.573, 2.401, dark);
  collide(-u + 0.542, -5.61, 0.83, 2.405, 2.66);
  for (let i = 0; i < 4; i++) {
    box(b, -u + 0.95, 1.321, -6.499 + i * 0.596, 0.049, 2.391, 0.558, walnut);
    box(b, -u + 1.004, 1.181, -6.499 + i * 0.596 + (i % 2 ? -0.221 : 0.221), 0.061, 0.323, 0.025, brass);
  }
  // Housekeeping trolley with folded and rolled linens, casters and supply bottles.
  const a = -1.87,
    q = -4.88;
  for (const s of pair)
    for (const i of pair) {
      cyl(b, a + s * 0.51, 0.172, q + i * 0.308, 0.092, 0.092, 0.071, iron).rotation.x = PI / 2;
      box(b, a + s * 0.51, 0.762, q + i * 0.308, 0.047, 1.118, 0.047, chrome);
    }
  for (let j = 0; j < 3; j++) {
    box(b, a, 0.31 + j * 0.456, q, 1.16, 0.06, 0.747, 0x785439);
    for (let i = 0; i < 3; i++)
      box(b, a - 0.224, 0.417 + j * 0.456 + i * 0.093, q, 0.504, 0.091, 0.514, i % 2 ? 0xe6e4d3 : white);
    if (j < 2)
      for (let i = 0; i < 2; i++)
        cyl(b, a + 0.163 + i * 0.19, 0.462 + j * 0.456, q, 0.092, 0.092, 0.416, white, 16).rotation.x = PI / 2;
  }
  for (let i = 0; i < 3; i++) {
    cyl(b, a + 0.119 + i * 0.147, 1.362, q, 0.049, 0.063, 0.209, [0xa5c8c3, 0xede6c3, 0x99abc2][i]);
    cyl(b, a + 0.119 + i * 0.147, 1.493, q, 0.034, 0.033, 0.072, iron);
  }
  collide(a, q, 1.21, 0.77, 1.46);
  sign(b, a, 0.825, q + 0.36, 0.931, 0.217, '房務實習', '#493933');
  add('pc', u - 1.18, -2.37, -PI / 2);
  collide(u - 1.36, -2.37, 1.22, 1.03, 1.38);
  box(b, -u + 0.277, 2.14, -2.39, 0.095, 1.663, 2.63, white);
}
function service({ b, u, front: F, w, d, collide, sign }) {
  const wood = 0xaf6842;
  box(b, 0, 1.823, F + 0.04, w - 0.24, 3.48, 0.074, 0x8b9f69);
  box(b, 1.36, 2.052, F + 0.124, 5.59, 1.761, 0.165, walnut);
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 4; k++) {
      const x = -0.694 + k * 1.37,
        y = 1.23 + j * 0.84;
      box(b, x, y + 0.392, F + 0.21, 1.296, 0.763, 0.118, 0x4a3935);
      for (let i = 0; i < 7; i++) {
        const a = x - 0.511 + i * 0.17,
          h = 0.267 + ((j + k + i * 2) % 4) * 0.053;
        cyl(
          b,
          a,
          y + h / 2,
          F + 0.366,
          0.055,
          0.065,
          h,
          [0x326952, 0xa6532a, 0xc9c7ac, 0x684037, 0xb79748][(k + j + i) % 5]
        );
        cyl(b, a, y + h + 0.066, F + 0.366, 0.026, 0.045, 0.146, 0x575749);
        cyl(b, a, y + h * 0.482, F + 0.366, 0.067, 0.067, 0.089, i % 2 ? white : 0xd48a56);
      }
      box(b, x, y, F + 0.316, 1.338, 0.059, 0.428, ash);
    }
  for (let i = 0; i < 3; i++) {
    box(b, -4.279 + i * 0.93, 1.965, F + 0.316, 0.905, 1.811, 0.459, 0xdcd8c8);
    box(b, -4.279 + i * 0.93, 1.726, F + 0.569, 0.051, 0.29, 0.04, iron);
  }
  // Separate teaching bars, black worktops and brushed metal lamps.
  for (const s of pair) {
    const x = s * 1.995,
      z = F + 3.02;
    box(b, x, 0.59, z, 3.96, 1.047, 0.844, wood);
    box(b, x, 1.118, z, 4.006, 0.084, 0.951, 0x29282a);
    for (const y of [0.214, 0.96]) box(b, x, y, z + 0.431, 3.96, 0.062, 0.041, walnut);
    for (const i of [-1, 0, 1]) {
      box(b, x + i * 1.19, 0.567, z + 0.433, 0.024, 0.72, 0.029, chrome);
      const a = x + i * 1.08;
      cyl(b, a, 3.208, z, 0.014, 0.014, 0.837, iron);
      cyl(b, a, 2.75, z, 0.112, 0.253, 0.214, chrome, 20);
      cyl(b, a, 2.636, z, 0.217, 0.219, 0.034, lights, 20);
    }
    collide(x, z, 3.986, 0.973, 1.32);
    box(b, x, 0.609, F + 0.65, 3.97, 1.03, 0.788, chrome);
    for (const j of [-1, 1]) {
      box(b, x + j * 0.95, 0.63, F + 1.07, 1.806, 0.788, 0.056, 0x858b89);
      box(b, x + j * 0.95, 0.861, F + 1.111, 0.566, 0.055, 0.043, iron);
    }
    collide(x, F + 0.65, 3.98, 0.881, 1.19);
  }
  const z = F + 3.02;
  box(b, 2.74, 1.468, z, 1.42, 0.54, 0.689, chrome);
  for (const s of pair) box(b, 2.74 + s * 0.715, 1.467, z, 0.132, 0.644, 0.721, 0xb31d12);
  for (let k = 0; k < 4; k++) {
    cyl(b, 2.32 + k * 0.286, 1.805, z, 0.083, 0.056, 0.144, white);
    cyl(b, 2.32 + k * 0.286, 1.516, z + 0.355, 0.045, 0.045, 0.045, iron).rotation.x = PI / 2;
  }
  box(b, 1.428, 1.387, z, 0.369, 0.439, 0.388, iron);
  cyl(b, 1.428, 1.772, z, 0.194, 0.115, 0.329, 0x61422e);
  for (let i = 0; i < 2; i++) {
    const x = -3.082 + i * 0.435;
    box(b, x, 1.25, z, 0.426, 0.178, 0.414, chrome);
    box(b, x, 1.621, z, 0.384, 0.552, 0.393, i ? 0xedaf43 : 0xb33824);
    box(b, x, 1.919, z, 0.419, 0.049, 0.416, iron);
    box(b, x, 1.425, z + 0.248, 0.06, 0.06, 0.123, iron);
  }
  for (let k = 0; k < 6; k++)
    cyl(b, -1.41 + k * 0.286, 1.309, z, 0.08, 0.051, 0.298, k % 2 ? chrome : 0x834933);
  // White tableware, stemmed glasses and folded napkins.
  for (const s of pair) {
    const x = s * 2.52,
      z = -3.92;
    table(b, x, z, 1.63, 3.04, 0.843, 0xe8d4af, walnut);
    collide(x, z, 2.76, 3.14, 1.08);
    for (const a of pair)
      for (let j = -1; j <= 1; j++) {
        const q = z + j * 0.965;
        seat(b, x + a * 1.133, q, (a * PI) / 2, 0xc9a284);
        cyl(b, x + a * 0.528, 0.865, q, 0.184, 0.137, 0.047, white, 20);
        for (let k = -1; k <= 1; k++)
          box(b, x + a * 0.528, 0.979, q + k * 0.054, 0.154, 0.206, 0.041, 0x9e2238).rotation.x = k * 0.565;
        const v = x + a * 0.303;
        cyl(b, v, 0.957, q + 0.233, 0.012, 0.011, 0.219, chrome);
        cyl(b, v, 1.081, q + 0.233, 0.074, 0.039, 0.136, 0xf3c248, 14);
        for (const m of pair) box(b, x + a * 0.523, 0.861, q + m * 0.237, 0.233, 0.016, 0.025, chrome);
      }
    flowers(b, x, 0.843, z);
  }
}
function kitchen({ b, w, u, front: F, collide }) {
  const maple = 0xd2ba96;
  for (let i = -2; i <= 2; i++) {
    const a = i * 1.033;
    box(b, a, 0.575, F + 0.613, 1.025, 1.039, 0.808, maple);
    box(b, a, 1.118, F + 0.628, 1.031, 0.062, 0.846, chrome);
    box(b, a, 2.398, F + 0.397, 1.013, 0.991, 0.429, maple);
    for (const s of pair) box(b, a + s * 0.08, 2.208, F + 0.634, 0.021, 0.179, 0.023, iron);
    if (i >= 1) {
      box(b, a, 1.446, F + 0.64, 0.722, 0.507, 0.652, chrome);
      box(b, a, 1.442, F + 0.974, 0.552, 0.358, 0.024, iron);
    }
  }
  collide(0, F + 0.623, 5.16, 0.845, 1.75);
  const z = F + 3.35;
  table(b, 0, z, 3.317, 1.143, 0.959, chrome);
  collide(0, z, 3.33, 1.148, 1.02);
  for (const s of pair) {
    box(b, s * 0.782, 0.972, z, 1.46, 0.043, 0.791, iron);
    for (let j = 0; j < 2; j++) cyl(b, s * (0.428 + j * 0.697), 1.003, z, 0.246, 0.246, 0.019, 0x575554, 24);
    cyl(b, s * 1.132, 1.125, z, 0.21, 0.173, 0.241, chrome, 18);
    cyl(b, s * 1.132, 1.263, z, 0.159, 0.219, 0.051, chrome, 18);
    cyl(b, s * 1.132, 1.307, z, 0.04, 0.04, 0.06, iron);
  }
  for (let j = 0; j < 3; j++)
    for (const s of pair) {
      const x = s * 1.735,
        z = -1.854 - j * 1.419;
      table(b, x, z, 1.988, 0.599, 0.817, 0xe4e1d0);
      for (let k = -1; k <= 1; k++) seat(b, x + k * 0.581, z + 0.535, 0, 0x923845);
      collide(x, z + 0.196, 1.992, 1.08, 1.033);
    }
}
function recitation({ code, b, front: F, w, d, u, add, collide }) {
  if (code === 'H401' || code === 'H417') {
    box(b, 2.66, 0.648, F + 0.883, 1.223, 1.182, 0.684, code === 'H401' ? walnut : white);
    box(b, 2.66, 1.249, F + 0.887, 1.323, 0.099, 0.725, walnut);
    collide(2.66, F + 0.883, 1.35, 0.75, 1.36);
    if (code === 'H401') {
      for (let i = 0; i < 6; i++)
        for (const s of pair) {
          const z = -1.661 - i * 1.25,
            n = i < 3 && s < 0 ? 5 : 6;
          for (let k = 0; k < n; k++) add('blueSeat', s * (1.051 + k * 0.726), z);
          collide(s * (0.688 + n * 0.363), z, n * 0.726, 0.688, 1.22);
        }
    } else {
      box(b, 0, 2.032, F + 0.255, 3.26, 1.919, 0.067, white);
      for (let j = 0; j < 5; j++)
        for (const s of pair) {
          const x = s * 2.57,
            z = -1.795 - j * 1.551;
          table(b, x, z, 3.42, 0.557, 0.802, 0xdcdccd);
          for (let k = 0; k < 5; k++) seat(b, x + (k - 2) * 0.651, z + 0.522, 0, 0x396769);
          collide(x, z + 0.228, 3.42, 1.069, 1.05);
        }
    }
    return;
  }
  // Six rows of eleven terminals. The asymmetric split leaves a through aisle at x = 0.
  for (let j = 0; j < 6; j++) {
    const z = -1.534 - j * 1.399;
    for (const s of pair) {
      const n = s > 0 ? 5 : 6;
      for (let k = 0; k < n; k++) {
        const x = s * (1.072 + k * 0.798);
        const f = group(b, x, 0, z);
        box(f, 0, 0.766, 0, 0.796, 0.056, 0.562, 0xe1e0d1);
        box(f, 0, 0.411, 0, 0.081, 0.708, 0.47, chrome);
        box(f, 0, 0.926, -0.084, 0.065, 0.291, 0.051, iron);
        box(f, 0, 1.154, -0.078, 0.478, 0.33, 0.061, iron);
        box(f, 0, 1.149, -0.043, 0.431, 0.28, 0.01, 0x29343b);
        box(f, 0, 0.81, 0.173, 0.382, 0.03, 0.116, iron);
        box(f, -0.326, 1.013, -0.032, 0.148, 0.431, 0.371, iron);
        seat(f, 0, 0.514, 0, 0x323536);
      }
      collide(s * (0.68 + n * 0.399), z + 0.211, n * 0.796, 1.084, 1.334);
    }
  }
}
function music({ b, u, front: F, collide, add, sign, w }) {
  const x = -0.88,
    z = F + 0.71;
  plank(b, w, -F + 0.148, 0xc19768);
  box(b, x, 0.723, z, 2.03, 1.334, 0.623, 0x242224);
  box(b, x, 1.387, z, 2.105, 0.065, 0.71, iron);
  box(b, x, 0.789, z + 0.446, 2.055, 0.101, 0.437, iron);
  for (let i = 0; i < 52; i++) {
    const a = x + (i - 25.5) * 0.0369;
    box(b, a, 0.867, z + 0.445, 0.0356, 0.066, 0.324, white);
    if (![2, 6].includes((i + 5) % 7) && i < 51) box(b, a + 0.018, 0.922, z + 0.394, 0.021, 0.058, 0.198, iron);
  }
  for (const s of pair) box(b, x + 0.171 * s, 1.118, z + 0.338, 0.31, 0.367, 0.021, white);
  table(b, x, z + 1.218, 0.923, 0.376, 0.576, iron);
  collide(x, z + 0.587, 2.105, 1.777, 1.411);
  sign(b, 0, 2.343, F + 0.046, 3.721, 0.48, '3305　音樂專業教室', '#573628');
  for (let j = 0; j < 4; j++)
    for (const s of pair)
      for (const a of [1.26, 2.34]) {
        const x = s * a,
          z = -1.854 - j * 1.751;
        add('stand', x, z);
        cyl(b, x, 0.66, z - 0.622, 0.023, 0.025, 1.211, iron);
        cyl(b, x, 0.091, z - 0.622, 0.201, 0.219, 0.065, iron);
        box(b, x, 1.24, z - 0.622, 0.563, 0.348, 0.042, iron).rotation.x = -0.225;
        box(b, x, 1.252, z - 0.588, 0.481, 0.274, 0.024, white).rotation.x = -0.225;
        for (let i = -2; i <= 2; i++)
          box(b, x, 1.25 + i * 0.036, z - 0.565 - i * 0.008, 0.413, 0.009, 0.014, iron);
        collide(x, z - 0.263, 0.607, 1.101, 1.382);
      }
}
function photo({ b, u, front: F, collide, add }) {
  const w = Math.min(6, 2 * u - 1.3);
  box(b, 0, 1.732, F + 0.323, w, 3.383, 0.069, 0xe1e8e9);
  flat(b, 0, 0.078, F + 1.89, w, 3.146, 0xe1e8e9);
  cyl(b, 0, 3.414, F + 0.331, 0.104, 0.104, w + 0.28, chrome).rotation.z = PI / 2;
  for (const s of [-1, 0, 1]) {
    const z = s === 0 ? F + 6.66 : F + 4.06,
      x = s * (w / 2 - 0.195),
      h = s === 0 ? 1.62 : 2.23;
    const f = group(b, x, 0, z, s * 0.831);
    for (let i = 0; i < 3; i++)
      beam(f, V(0, 0.927, 0), V(0.54 * Math.sin(2.094 * i), 0.071, 0.54 * Math.cos(2.094 * i)), 0.028, iron);
    cyl(f, 0, h * 0.632, 0, 0.037, 0.045, h * 0.723, chrome);
    if (s === 0) {
      box(f, 0, h, 0, 0.43, 0.287, 0.533, iron);
      box(f, 0, h + 0.194, 0, 0.123, 0.159, 0.179, iron);
      cyl(f, 0, h, -0.395, 0.124, 0.128, 0.352, iron).rotation.x = PI / 2;
      box(f, 0, h, 0.269, 0.287, 0.174, 0.017, 0x7496a2);
    } else {
      box(f, 0, h, 0, 1.01, 1.191, 0.404, iron);
      box(f, 0, h, -0.206, 0.939, 1.111, 0.022, lights);
    }
    collide(x, z, 1.081, 1.095, h + 0.36);
  }
  for (let j = 0; j < 3; j++) add('pc', -u + 1.11, -1.631 - j * 1.064, PI / 2);
  collide(-u + 1.338, -2.713, 1.13, 3.233, 1.36);
}
function dance({ b, u, w, d, front: F, collide }) {
  plank(b, w, d, 0xdab17e);
  for (let i = 0; i < 10; i++) {
    const x = ((i - 4.5) * (w - 0.67)) / 10;
    box(b, x, 1.718, F + 0.097, (w - 0.74) / 10, 2.761, 0.118, 0x789499);
    box(b, x, 1.718, F + 0.174, (w - 0.994) / 10, 2.669, 0.043, 0xb7cbca);
    box(b, x, 1.774, F + 0.204, 0.202, 2.783, 0.013, 0xcededb).rotation.z = -0.282;
    cyl(b, x, 0.65, F + 0.56, 0.027, 0.03, 1.17, chrome);
  }
  cyl(b, 0, 1.236, F + 0.56, 0.052, 0.052, w - 0.357, ash).rotation.z = PI / 2;
  collide(0, F + 0.464, w - 0.38, 0.417, 1.31);
  for (const s of pair)
    for (let j = 0; j < 7; j++)
      cyl(b, s * (u - 0.513), 0.423, -2.131 - 0.372 * j, 0.151, 0.152, 0.696, j % 2 ? 0x46757d : 0x835c86, 16);
}
const workshops = {
  3612: tea,
  3305: music,
  4510: photo,
  4508: photo,
  8303: dance,
  H401: recitation,
  H417: recitation,
  H402: recitation,
  H501: hotel,
  H502: service,
  H503: kitchen,
};
export function specialRoom(ctx) {
  const fn = workshops[ctx.code];
  if (!fn) return false;
  fn(ctx);
  return true;
}

// Small-group language classrooms, library workstations and calligraphy practice.
function seminar({ b, u, front: F, w, d, code, add, collide, sign }) {
  const book = code === '3907' || code === '3911';
  if (book) {
    for (let k = 0; k < 3; k++) add('shelf', -u + 0.402, F + 1.003 + k * 1.26, PI / 2);
    collide(-u + 0.402, F + 2.24, 0.54, 3.81, 2.29);
  }
  if (code === '3911') {
    for (let i = 0; i < 3; i++)
      for (const s of pair) {
        const x = 1.503 * s,
          z = F + 0.935 + 1.27 * i;
        add('pc', x, z);
        collide(x, z + 0.199, 1.025, 1.015, 1.41);
      }
    for (const s of pair) {
      table(b, s * 1.766, -2.143, 1.877, 0.778, 0.808, 0xc8b188);
      for (const k of pair) seat(b, s * 1.766 + 0.458 * k, -1.439, 0, 0x4e6a5d);
      collide(s * 1.766, -1.923, 1.897, 1.521, 1.09);
    }
    return;
  }
  if (code === '3501') {
    add('sofa', -1.76, -2.04, -PI / 2);
    table(b, -2.01, -3.47, 1.317, 0.77, 0.529, ash);
    collide(-1.86, -2.591, 1.57, 2.932, 1.12);
    add('shelf', u - 0.4, -2.099, -PI / 2);
    collide(u - 0.4, -2.1, 0.55, 1.248, 2.265);
    sign(b, -u + 0.124, 1.761, -2.46, 2.61, 0.578, 'ENGLISH CORNER', '#335456', '#fffced', PI / 2);
  }
  const wide = w > 9;
  const n = d > 8 ? 2 : 1;
  for (let j = 0; j < n; j++)
    for (const s of pair) {
      if (j === 1 && code === '3501') continue;
      const x = s * (wide ? 2.91 : 1.631),
        z = F + 2.599 + j * 3.331;
      const width = wide ? 3.534 : 1.715;
      table(b, x, z, width, 1.167, 0.812, code === '3907' ? 0x9e6947 : 0xd6be91);
      for (const a of pair)
        for (let k = 0; k < (wide ? 4 : 2); k++)
          seat(b, x + ((k + 0.5) / (wide ? 4 : 2) - 0.5) * width, z + a * 0.864, a === 1 ? 0 : PI, 0x45736e);
      collide(x, z, width, 2.19, 1.081);
    }
  if (code === '3908') {
    add('pc', 2.24, F + 0.759, PI);
    collide(2.24, F + 0.648, 1.038, 1.016, 1.39);
  }
}
function calligraphy({ b, u, front: F, sign, collide }) {
  box(b, 0, 1.983, F + 0.113, 2.466, 1.371, 0.056, white);
  sign(b, 0, 2.072, F + 0.149, 1.961, 0.597, '書　畫　研　習', '#f3ead3', '#413529');
  for (let i = 0; i < 3; i++) {
    const z = F + 1.509 + 1.322 * i,
      x = -0.451;
    table(b, x, z, 1.835, 0.767, 0.815, walnut, walnut);
    box(b, x, 0.852, z, 1.556, 0.015, 0.714, iron);
    box(b, x, 0.868, z, 0.714, 0.013, 0.584, white);
    for (const k of pair) {
      box(b, x + k * 0.307, 0.891, z, 0.041, 0.031, 0.567, ash);
      beam(b, V(x + 0.478, 0.897, z - 0.24 * k), V(x + 0.54, 0.897, z + 0.202 * k), 0.01, 0xba8247);
    }
    cyl(b, x - 0.573, 0.896, z, 0.119, 0.119, 0.059, 0x191919, 18);
    seat(b, x, z + 0.564, 0, ash);
    collide(x, z + 0.193, 1.844, 1.141, 1.033);
  }
}
Object.assign(workshops, {
  3501: seminar,
  3502: seminar,
  3512: seminar,
  3514: seminar,
  3906: photo,
  3907: seminar,
  3908: seminar,
  3911: seminar,
  3917: calligraphy,
});
