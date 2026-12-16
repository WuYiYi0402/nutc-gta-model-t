import { locomotion, pelvis, thighLength, calfLength, sole } from './stride.js';
import {
  T,
  PI,
  TAU,
  V,
  group,
  box,
  cyl,
  ball,
  bake,
  beam,
  rock,
  mesh,
  mat,
  canvas,
  label,
  panel,
  surface,
  rand,
  pick,
  blob,
  clamp,
} from './kit.js';

function loft(g, rows, c, n = 12) {
  const vs = [],
    indices = [];
  for (let j = 0; j < rows.length; j++) {
    const [y, w, d, x = 0, z = 0] = rows[j];
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n;
      vs.push(x + w * Math.cos(a), y, z + d * Math.sin(a));
      const k = j * n + i,
        l = j * n + ((i + 1) % n);
      if (j) indices.push(k - n, k, l, l, l - n, k - n);
      if (i > 0 && i < n - 1) {
        if (!j) indices.push(0, i, i + 1);
        if (j === rows.length - 1) indices.push(j * n, k + 1, k);
      }
    }
  }
  return surface(g, vs, indices, c);
}
const varsity = mat(0xffffff, {
  map: canvas(512, 512, (ctx, w, h) => {
    ctx.save();
    ctx.translate(256, 398);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#16233a';
    ctx.font = '900 76px "Arial Black",sans-serif';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i - 1.5) * 0.205);
      ctx.fillText('NUTC'[i], 0, -273);
      ctx.restore();
    }
    ctx.restore();
    ctx.font = '900 292px "Arial Black",Arial';
    ctx.textAlign = 'center';
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#192139';
    ctx.strokeText('19', 256, 421, 419);
    ctx.fillStyle = '#fffbdf';
    ctx.fillText('19', 256, 421, 419);
  }),
  transparent: true,
  alphaTest: 0.1,
});
function patch(g) {
  const vs = [],
    uv = [],
    indices = [];
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12 - 0.5) * 1.7;
      vs.push(Math.sin(a) * 0.231, 1.105 + j * 0.352, Math.cos(a) * (0.158 - j * 0.006) + 0.019 - j * 0.017);
      uv.push(i / 12, j);
      const k = j * 13 + i;
      if (j && i) indices.push(k - 14, k - 13, k, k, k - 1, k - 14);
    }
  }
  surface(g, vs, indices, varsity, uv);
}
export function person(hero = true, jacket) {
  const root = group(),
    rig = group(root),
    chest = group(rig, 0, pelvis, 0),
    body = group(chest, 0, -pelvis, 0),
    head = group(body, 0, 1.687, -0.025);
  const trim = 0x17243b,
    cream = 0xfff2cf,
    denim = hero ? 0x263852 : pick([0x3a5467, 0x253446, 0x5a5254, 0x51403b]);
  const coat =
    jacket ??
    (hero
      ? 0xffb313
      : pick([0x8a3a35, 0x2e9383, 0x385786, 0xfcdea8, 0xfc845c, 0x886196, 0xd9dded, 0x078a96]));
  const hair = hero ? 0x211c24 : pick([0x583629, 0x222330, 0x402722]);
  const skin = hero ? 0xc8875e : pick([0xd49471, 0x9c6347, 0xc07a54, 0xefb182]);
  loft(
    body,
    [
      [0.918, 0.192, 0.129],
      [0.982, 0.197, 0.134],
      [1.02, 0.226, 0.156],
      [1.13, 0.209, 0.147],
      [1.287, 0.222, 0.156, 0, -0.011],
      [1.426, 0.246, 0.143, 0, -0.022],
      [1.49, 0.225, 0.123, 0, -0.022],
      [1.548, 0.098, 0.094, 0, -0.021],
    ],
    coat,
    16
  );
  cyl(body, 0, 1.545, -0.022, 0.079, 0.101, 0.203, skin);
  cyl(body, 0, 1.52, -0.018, 0.12, 0.16, 0.055, trim, 16);
  if (hero) {
    for (const [h, c] of [
      [0.909, trim],
      [0.93, cream],
      [0.951, trim],
      [0.973, trim],
    ])
      loft(
        body,
        [
          [h - 0.012, 0.206, 0.139],
          [h + 0.012, 0.207, 0.14],
        ],
        c,
        16
      );
    patch(body);
    box(body, 0, 1.213, -0.172, 0.022, 0.52, 0.014, trim);
    for (let i = 0; i < 6; i++) ball(body, 0, 1.01 + i * 0.083, -0.186, 0.011, 0.011, 0.007, 0xefcb7d, 7);
    for (const s of [-1, 1])
      beam(body, V(s * 0.177, 1.149, -0.088), V(s * 0.111, 1.028, -0.134), 0.013, trim);
  }
  loft(
    head,
    [
      [-0.132, 0.069, 0.083, 0, -0.032],
      [-0.099, 0.103, 0.114, 0, -0.023],
      [-0.024, 0.116, 0.133],
      [0.052, 0.125, 0.127],
      [0.108, 0.11, 0.099],
      [0.146, 0.05, 0.058],
    ],
    skin
  );
  for (const s of [-1, 1]) {
    ball(head, s * 0.117, -0.018, 0, 0.026, 0.047, 0.027, skin);
    ball(head, s * 0.047, -0.022, -0.125, 0.012, 0.01, 0.009, 0x201c2b);
    box(head, s * 0.047, 0.001, -0.125, 0.05, 0.01, 0.01, hair);
  }
  ball(head, 0, -0.047, -0.13, 0.018, 0.021, 0.023, skin);
  box(head, 0, -0.087, -0.134, 0.042, 0.006, 0.005, 0x813f30);
  ball(head, 0, 0.063, 0.017, 0.142, 0.126, 0.154, hair, 12);
  ball(head, 0, 0.007, 0.073, 0.117, 0.11, 0.082, hair, 10);
  if (hero) {
    for (let i = 0; i < 31; i++) {
      const a = rand(0, TAU),
        y = rand(0.001, 0.132);
      const r = 0.118 * (1 - y * 2);
      const lock = rock(
        head,
        r * Math.sin(a),
        y + (Math.cos(a) < 0 ? 0.037 : 0),
        0.02 + Math.cos(a) * r,
        0.05,
        0.076,
        0.07,
        pick([hair, 0x191922, 0x2b2326, 0x36282a])
      );
      lock.rotation.set(rand(-0.7, 0.7), a, rand(-1.24, 0.48));
    }
    for (let j = 0; j < 10; j++)
      rock(head, rand(-0.1, 0.1), 0.15, rand(-0.075, 0.07), 0.049, 0.074, 0.057, hair).rotation.z = -0.64;
  }
  body.remove(head);
  bake(body);
  body.add(head);
  bake(head);
  const seat = group(rig);
  loft(
    seat,
    [
      [0.798, 0.147, 0.096, 0, 0.019],
      [0.85, 0.194, 0.13, 0, 0.01],
      [0.93, 0.201, 0.131],
      [0.961, 0.166, 0.11],
    ],
    denim
  );
  bake(seat);
  const limbs = [];
  for (const s of [-1, 1]) {
    const hip = group(rig, s * 0.109, pelvis, 0),
      knee = group(hip, 0, -thighLength, 0);
    const thigh = group(hip),
      shin = group(knee);
    loft(
      thigh,
      [
        [-0.432, 0.082, 0.086, s * 0.015],
        [-0.37, 0.086, 0.096, s * 0.014, -0.01],
        [-0.326, 0.088, 0.1, s * 0.018],
        [-0.182, 0.102, 0.109, s * 0.009],
        [0.017, 0.102, 0.132],
        [0.063, 0.085, 0.114],
      ],
      denim,
      10
    );
    if (hero) {
      box(thigh, 0, -0.084, 0.117, 0.112, 0.116, 0.014, 0x334461).rotation.x = 0.132;
      beam(thigh, V(s * 0.097, -0.033, 0), V(s * 0.098, -0.36, 0), 0.005, 0x506077);
    }
    loft(
      shin,
      [
        [-0.38, 0.074, 0.08, s * 0.027],
        [-0.337, 0.091, 0.091, s * 0.028, 0.011],
        [-0.303, 0.076, 0.082, s * 0.024],
        [-0.176, 0.089, 0.1, s * 0.023, 0.014],
        [-0.049, 0.087, 0.087, s * 0.016],
        [0.027, 0.077, 0.083, s * 0.016],
      ],
      denim,
      10
    );
    ball(shin, s * 0.016, -0.008, 0, 0.082, 0.082, 0.087, denim);
    const ankle = group(knee, 0, -calfLength, 0),
      foot = group(ankle, s * 0.028, 0, 0),
      shoe = group(foot, 0, -sole, 0, s * -0.065);
    ankle.name = s === 1 ? 'ankleR' : 'ankleL';
    loft(
      shoe,
      [
        [0, 0.079, 0.145, 0, -0.039],
        [0.038, 0.086, 0.161, 0, -0.04],
        [0.058, 0.083, 0.156, 0, -0.039],
      ],
      0xf6ebd0,
      12
    );
    loft(
      shoe,
      [
        [0.052, 0.082, 0.154, 0, -0.04],
        [0.083, 0.081, 0.144, 0, -0.044],
        [0.13, 0.074, 0.091, 0, 0.007],
        [0.174, 0.075, 0.082, 0, 0.007],
      ],
      0xfff6de,
      12
    );
    box(shoe, 0, 0.101, 0.085, 0.105, 0.066, 0.019, 0xbc3f25);
    box(shoe, s * 0.075, 0.081, -0.038, 0.012, 0.055, 0.106, 0xd4412b).rotation.x = -0.21;
    const arm = group(chest, s * 0.227, 1.428 - pelvis, -0.021),
      elbow = group(arm, s * 0.075, -0.285, 0.031);
    const top = group(arm),
      hand = group(elbow);
    const outer = hero ? cream : coat;
    loft(
      top,
      [
        [-0.31, 0.078, 0.078, s * 0.073, 0.028],
        [-0.267, 0.086, 0.089, s * 0.07, 0.033],
        [-0.12, 0.09, 0.101, s * 0.035, 0.012],
        [-0.018, 0.094, 0.103, s * 0.018],
        [0.044, 0.078, 0.091],
        [0.078, 0.039, 0.064, -s * 0.012],
      ],
      outer
    );
    if (hero)
      for (let j = 0; j < 2; j++)
        loft(
          top,
          [
            [-0.17 + j * 0.044, 0.09, 0.104, s * 0.047, 0.019],
            [-0.144 + j * 0.044, 0.092, 0.105, s * 0.043, 0.015],
          ],
          j ? trim : coat
        );
    loft(
      hand,
      [
        [-0.263, 0.058, 0.061, s * 0.002, -0.065],
        [-0.229, 0.077, 0.075, s * 0.003, -0.056],
        [-0.19, 0.071, 0.074, s * 0.004, -0.033],
        [-0.123, 0.078, 0.08, s * 0.008, -0.01],
        [-0.065, 0.074, 0.078, s * 0.012, -0.004],
        [-0.014, 0.083, 0.081, 0, 0],
        [0.021, 0.069, 0.067],
      ],
      outer
    );
    cyl(hand, 0, -0.269, -0.065, 0.064, 0.053, 0.063, trim);
    if (hero) cyl(hand, 0, -0.271, -0.065, 0.063, 0.06, 0.014, coat);
    ball(hand, 0, -0.342, -0.074, 0.048, 0.086, 0.052, skin, 8);
    ball(hand, -s * 0.024, -0.33, -0.118, 0.023, 0.047, 0.025, skin, 7);
    for (const g of [thigh, shin, foot, top, hand]) bake(g);
    limbs.push({ s, hip, knee, ankle, foot, arm, elbow });
  }
  if (!hero) root.scale.setScalar(rand(0.88, 1.015));
  const shadow = group(root);
  blob(shadow, 0, 0, 1.04, 0.86, 0.84, 0.072);
  const pose = locomotion({ root, rig, chest, head, limbs });
  pose(0, 0, 0, 0);
  return { root, rig, chest, limbs, head, shadow, pose };
}

const reflection = new T.CubeTexture(
  Array.from({ length: 6 }, (_, side) => {
    return canvas(128, 128, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#4185cb');
      grad.addColorStop(0.34, '#aecced');
      grad.addColorStop(0.48, '#fff4d7');
      grad.addColorStop(0.56, '#343f48');
      grad.addColorStop(0.73, '#908e7e');
      grad.addColorStop(1, '#363940');
      c.fillStyle = side === 2 ? '#98cafa' : side === 3 ? '#232932' : grad;
      c.fillRect(0, 0, w, h);
      if (side === 2 || side === 3) return;
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 3 ? '#414353' : '#8e755c';
        const h = 11 + Math.abs(Math.sin(i * 7.2 + side)) * 26;
        c.fillRect(i * 16, 69 - h, 15, h);
        c.fillStyle = '#dad6c7aa';
        for (let j = 0; j < h / 6; j++) c.fillRect(i * 16 + 2, 67 - j * 5, 12, 1.1);
      }
    }).image;
  })
);
reflection.colorSpace = T.SRGBColorSpace;
reflection.needsUpdate = true;
const paint = new T.MeshPhongMaterial({
  color: 0xff4314,
  specular: 0xffc39b,
  shininess: 59,
  envMap: reflection,
  combine: T.AddOperation,
  reflectivity: 0.078,
});
const pane = new T.MeshPhongMaterial({
  color: 0x142635,
  specular: 0x9ad4fa,
  shininess: 78,
  envMap: reflection,
  combine: T.AddOperation,
  reflectivity: 0.225,
});
export function repaint(hex) {
  paint.color.set(hex);
}
export function finishCar(n) {
  paint.reflectivity = [0.078, 0.051, 0.015][n];
  pane.reflectivity = [0.225, 0.127, 0.036][n];
}
const carbon = 0x171d28,
  alloy = 0xc4c7c6;
export const brake = mat(0xda0e0b, { emissive: 0xff1b0a, emissiveIntensity: 0.35 });
export function coupe() {
  const root = group(),
    shell = group(root),
    wheels = [];
  const trim = 0xff6922;
  // Cross sections run rear to nose. Chamfered shoulders and sills define the wheel arches.
  function hull(rows, c) {
    const vertices = [],
      idx = [];
    for (let j = 0; j < rows.length; j++) {
      const [z, w, b, t, u, inset] = rows[j];
      const profile = [
        [-w * 0.92, b],
        [-w, b + 0.083],
        [-w, t],
        [-w + inset, u],
        [w - inset, u],
        [w, t],
        [w, b + 0.083],
        [w * 0.92, b],
      ];
      for (let i = 0; i < 8; i++) {
        vertices.push(profile[i][0], profile[i][1], z);
        const a = j * 8 + i,
          b = j * 8 + ((i + 1) % 8);
        if (j) idx.push(a - 8, b - 8, b, a - 8, b, a);
        if (i > 0 && i < 7) {
          if (j === 0) idx.push(0, i + 1, i);
          if (j === rows.length - 1) idx.push(8 * j, a, a + 1);
        }
      }
    }
    const o = surface(shell, vertices, idx, c);
    o.geometry = o.geometry.toNonIndexed();
    o.geometry.computeVertexNormals();
  }
  hull(
    [
      [2.224, 0.914, 0.289, 0.805, 0.86, 0.09],
      [2.026, 1.014, 0.193, 0.878, 0.952, 0.138],
      [1.34, 1.061, 0.181, 0.862, 0.976, 0.18],
      [0.772, 0.997, 0.183, 0.791, 0.917, 0.13],
      [-0.772, 0.972, 0.182, 0.764, 0.865, 0.104],
      [-1.39, 1.033, 0.183, 0.772, 0.839, 0.17],
      [-2.02, 0.976, 0.179, 0.623, 0.739, 0.09],
      [-2.32, 0.87, 0.23, 0.537, 0.619, 0.081],
    ],
    paint
  );
  hull(
    [
      [1.67, 0.849, 0.805, 0.9, 0.952, 0.064],
      [0.704, 0.838, 0.828, 1.3, 1.376, 0.149],
      [0.43, 0.827, 0.84, 1.341, 1.398, 0.136],
      [-0.38, 0.824, 0.81, 1.32, 1.382, 0.119],
      [-1.249, 0.892, 0.78, 0.829, 0.876, 0.097],
    ],
    pane
  );
  hull(
    [
      [0.734, 0.738, 1.297, 1.372, 1.404, 0.096],
      [0.38, 0.761, 1.334, 1.395, 1.43, 0.083],
      [-0.42, 0.746, 1.304, 1.358, 1.402, 0.072],
    ],
    paint
  );
  for (const s of [-1, 1]) {
    beam(shell, V(s * 0.859, 0.918, 1.648), V(s * 0.697, 1.362, 0.67), 0.084, paint, 0.059, 7);
    beam(shell, V(s * 0.724, 1.359, -0.416), V(s * 0.885, 0.845, -1.238), 0.045, paint, 0.056);
    beam(shell, V(s * 0.738, 1.396, 0.34), V(s * 0.864, 0.824, 0.39), 0.037, carbon);
    beam(shell, V(s * 0.838, 1.017, 1.46), V(s * 0.748, 1.335, 0.72), 0.077, paint, 0.068);
    box(shell, s * 0.916, 0.97, -0.722, 0.27, 0.075, 0.065, carbon);
    ball(shell, s * 1.038, 1.003, -0.727, 0.15, 0.071, 0.118, paint, 10);
    box(shell, s * 1.04, 0.995, -0.621, 0.205, 0.077, 0.024, 0x93afc2);
    beam(shell, V(s * 0.995, 0.647, 0.861), V(s * 0.978, 0.642, -0.85), 0.012, 0xff7944);
    box(shell, s * 0.992, 0.203, 0, 0.057, 0.114, 1.9, carbon);
    box(shell, s * 0.995, 0.309, 0, 0.028, 0.062, 1.9, trim);
    box(shell, s * 0.995, 0.746, 0.493, 0.028, 0.045, 0.25, carbon);
    for (const z of [1.36, -1.406]) {
      const a = group(root, s * 0.997, 0.378, z),
        spin = group(a);
      const part = group(spin);
      const axis = (x, r, d, c, n = 24) => {
        const o = cyl(part, x, 0, 0, r, r, d, c, n);
        o.rotation.z = PI / 2;
      };
      axis(0, 0.368, 0.253, 0x17191f, 32);
      axis(s * 0.114, 0.321, 0.044, 0x25272e, 32);
      axis(s * 0.137, 0.267, 0.021, alloy, 32);
      axis(s * 0.153, 0.244, 0.017, 0x343742);
      axis(s * 0.167, 0.114, 0.026, 0x717581);
      for (let i = 0; i < 10; i++) {
        const angle = (i * TAU) / 10;
        box(
          part,
          s * 0.179,
          0.147 * Math.cos(angle),
          0.147 * Math.sin(angle),
          0.023,
          0.21,
          0.033,
          0x9b9ea3
        ).rotation.x = angle + 0.23;
      }
      axis(s * 0.195, 0.063, 0.031, 0x101624);
      bake(part);
      wheels.push({ a, spin, z });
      for (let i = 0; i < 11; i++) {
        const angle = (i * PI) / 10;
        box(
          shell,
          s * 1.037,
          0.367 + 0.413 * Math.sin(angle),
          z + 0.417 * Math.cos(angle),
          0.11,
          0.129,
          0.057,
          paint
        ).rotation.x = -angle;
      }
    }
    box(shell, s * 0.606, 0.725, 2.232, 0.579, 0.132, 0.061, 0x360e19);
    for (let i = 0; i < 3; i++) box(shell, s * (0.4 + i * 0.194), 0.738, 2.267, 0.146, 0.063, 0.026, brake);
    box(shell, s * 0.627, 0.558, -2.309, 0.46, 0.1, 0.078, lightsCar).rotation.y = -s * 0.19;
    box(shell, s * 0.652, 0.404, -2.32, 0.35, 0.117, 0.045, carbon);
    for (let i = 0; i < 2; i++) {
      cyl(shell, s * (0.619 + i * 0.157), 0.292, 2.247, 0.074, 0.074, 0.128, alloy, 14).rotation.x = PI / 2;
      cyl(shell, s * (0.619 + i * 0.157), 0.292, 2.316, 0.048, 0.048, 0.013, 0x14131c, 14).rotation.x =
        PI / 2;
    }
    box(shell, s * 0.725, 1.025, 1.957, 0.078, 0.224, 0.188, carbon).rotation.x = -0.34;
  }
  box(shell, 0, 1.141, 2.019, 2.054, 0.061, 0.218, carbon).rotation.x = -0.09;
  box(shell, 0, 1.158, 2.113, 2.064, 0.034, 0.036, trim);
  box(shell, 0, 0.34, 2.221, 1.835, 0.189, 0.14, carbon);
  box(shell, 0, 0.535, 2.245, 0.657, 0.239, 0.065, carbon);
  box(shell, 0, 0.73, 2.241, 0.921, 0.121, 0.058, carbon);
  box(shell, 0, 0.73, 2.282, 0.141, 0.048, 0.028, alloy);
  box(shell, 0, 0.373, -2.329, 0.88, 0.202, 0.048, carbon);
  box(shell, 0, 0.209, -2.308, 1.886, 0.079, 0.155, carbon);
  panel(
    shell,
    0,
    0.538,
    2.28,
    0.56,
    0.161,
    label('NUT-1919', '#fffff4', '#111321', 3.48, { scale: 0.84, width: 512 })
  );
  for (let i = 0; i < 4; i++)
    box(shell, 0, 1.05 + i * 0.046, 1.45 - i * 0.105, 1.51 - i * 0.04, 0.012, 0.019, 0x334656);
  bake(shell);
  blob(root, 0, 0, 3.86, 7.35, 0.9, 0.073);
  blob(root, 0, 0, 3.08, 5.83, 0.9, 0.075);
  function move(dt, v, steer) {
    for (const { a, spin, z } of wheels) {
      spin.rotation.x -= (dt * v) / 0.368;
      if (z < 0) a.rotation.y = steer * 0.47;
    }
    shell.rotation.z = -steer * clamp(v / 18, -1, 1) * 0.039;
  }
  return { root, move };
}
export const lightsCar = mat(0xfffada, { emissive: 0xfff1b4, emissiveIntensity: 0.42 });
