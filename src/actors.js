import { playerLook } from './playerLook.js';
import { shirt, sleeves, waist, trousers, sneakers, finishCloth, bindGarment } from './tailoring.js';
import { makeHead } from './faces.js';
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

export function person(hero = true, jacket, variant) {
  const root = group(),
    rig = group(root),
    chest = group(rig, 0, pelvis, 0),
    body = group(chest, 0, -pelvis, 0);
  const denim = hero ? playerLook.trousers : pick([0x3a5467, 0x253446, 0x5a5254, 0x51403b]);
  const coat =
    jacket ??
    (hero
      ? playerLook.shirt
      : pick([0x8a3a35, 0x2e9383, 0x385786, 0xfcdea8, 0xfc845c, 0x886196, 0xd9dded, 0x078a96]));
  const hair = hero ? playerLook.hair : pick([0x492f22, 0x211d24, 0x392726]);
  const skin = hero ? playerLook.skin : pick([0xe3ad8c, 0xb57958, 0xd79b78, 0xeebb95]);

  const style = hero ? 0 : (variant ?? Math.floor(rand(0, 4))) % 4;
  const outfit = { hero, skin, denim, coat, style };
  shirt(body, outfit);
  bake(body);
  const head = group(body, 0, hero ? 1.656 : 1.687, -0.039);
  if (hero) head.scale.set(1.1, 1.043, 1.078);
  else head.scale.setScalar(1.035);
  const blink = makeHead(head, skin, hair, style, hero, hero ? 9244 : 7317 + style * 591 + (coat % 3231));
  const seat = group(rig);
  waist(seat, outfit);
  bake(seat);
  if (hero) finishCloth([body, seat]);
  const limbs = [];
  for (const s of [-1, 1]) {
    const hip = new T.Bone(),
      knee = new T.Bone();
    rig.add(hip);
    hip.position.set(s * 0.093, pelvis, 0);
    hip.add(knee);
    knee.position.y = -thighLength;
    const thigh = group(hip),
      shin = group(knee);
    trousers(thigh, shin, s, outfit);
    const ankle = group(knee, 0, -calfLength, 0),
      foot = group(ankle, s * 0.028, 0, 0),
      shoe = group(foot, 0, -sole, 0, s * -0.065);
    ankle.name = s === 1 ? 'ankleR' : 'ankleL';
    sneakers(shoe, outfit);
    const arm = new T.Bone(),
      elbow = new T.Bone();
    chest.add(arm);
    arm.position.set(s * 0.203, 1.421 - pelvis, -0.016);
    arm.add(elbow);
    elbow.position.set(s * 0.053, -0.292, 0.023);
    const top = group(arm),
      hand = group(elbow);
    const grip = sleeves(top, hand, s, outfit);
    bake(foot);
    if (hero) {
      bindGarment(arm, elbow, top, hand);
      bindGarment(hip, knee, thigh, shin);
      finishCloth([foot]);
      elbow.add(grip.palm);
    } else {
      bake(thigh);
      bake(shin);
      bake(top);
      bake(hand);
    }
    limbs.push({ s, hip, knee, ankle, foot, arm, elbow, fingers: grip?.fingers, palm: grip?.palm });
  }
  if (!hero) {
    const height = rand(0.89, 1.015);
    root.scale.set(height * (style % 2 ? 0.91 : 1.012), height, height * (style % 2 ? 0.961 : 1));
  }
  const shadow = group(root);
  blob(shadow, 0, 0, 1.04, 0.86, 0.84, 0.072);
  const stride = locomotion({ root, rig, chest, head, limbs });
  function pose(dt, pace, height, time, yawRate) {
    blink(time);
    return stride(dt, pace, height, time, yawRate);
  }
  pose(0, 0, 0, 0);
  return { root, rig, chest, limbs, head, shadow, pose, blink };
}

export const reflection = new T.CubeTexture(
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
  const leaves = [-1, 1].map((s) => {
    const pivot = group(root, 0.947 * s, 0, -0.772);
    const skin = group(pivot, -0.947 * s, 0, 0.772);
    return { pivot, skin, s };
  });
  function hull(rows, c, cuts = []) {
    const vertices = [],
      doorFaces = [[], []],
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
        if (j) {
          const split = cuts.includes(j) && (i === 1 || i === 2 || i === 4 || i === 5);
          (split ? doorFaces[i < 3 ? 0 : 1] : idx).push(a - 8, b - 8, b, a - 8, b, a);
        }
        if (i > 0 && i < 7) {
          if (j === 0) idx.push(0, i + 1, i);
          if (j === rows.length - 1) idx.push(8 * j, a, a + 1);
        }
      }
    }
    doorFaces.forEach((faces, k) => {
      if (!faces.length) return;
      const part = surface(leaves[k].skin, vertices, faces, c);
      part.geometry = part.geometry.toNonIndexed();
      part.geometry.computeVertexNormals();
    });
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
    paint,
    [4]
  );
  hull(
    [
      [1.67, 0.849, 0.805, 0.9, 0.952, 0.064],
      [0.704, 0.838, 0.828, 1.3, 1.376, 0.149],
      [0.43, 0.827, 0.84, 1.341, 1.398, 0.136],
      [-0.38, 0.824, 0.81, 1.32, 1.382, 0.119],
      [-1.249, 0.892, 0.78, 0.829, 0.876, 0.097],
    ],
    pane,
    [2, 3]
  );
  hull(
    [
      [0.734, 0.738, 1.297, 1.372, 1.404, 0.096],
      [0.38, 0.761, 1.334, 1.395, 1.43, 0.083],
      [-0.42, 0.746, 1.304, 1.358, 1.402, 0.072],
    ],
    paint
  );
  for (const { s, skin } of leaves) {
    box(skin, s * 0.935, 0.537, 0, 0.043, 0.546, 1.497, carbon);
    box(skin, s * 0.883, 0.605, 0.023, 0.106, 0.112, 0.731, 0x464950);
    box(skin, s * 0.884, 0.717, 0.353, 0.089, 0.042, 0.247, alloy);
    beam(skin, V(s * 0.845, 0.853, 0.696), V(s * 0.831, 1.298, 0.696), 0.031, carbon);
    box(root, s * 0.421, 0.468, 0.219, 0.633, 0.176, 0.714, carbon);
    box(root, s * 0.421, 0.793, 0.518, 0.631, 0.675, 0.16, carbon).rotation.x = 0.135;
    box(root, s * 0.421, 1.145, 0.557, 0.391, 0.201, 0.147, carbon);
    box(root, s * 0.428, 0.722, -0.668, 0.856, 0.245, 0.33, carbon);
    beam(shell, V(s * 0.859, 0.918, 1.648), V(s * 0.697, 1.362, 0.67), 0.084, paint, 0.059, 7);
    beam(shell, V(s * 0.724, 1.359, -0.416), V(s * 0.885, 0.845, -1.238), 0.045, paint, 0.056);
    beam(skin, V(s * 0.738, 1.396, 0.34), V(s * 0.864, 0.824, 0.39), 0.037, carbon);
    beam(skin, V(s * 0.838, 1.017, 1.46), V(s * 0.748, 1.335, 0.72), 0.077, paint, 0.068);
    box(skin, s * 0.916, 0.97, -0.722, 0.27, 0.075, 0.065, carbon);
    ball(skin, s * 1.038, 1.003, -0.727, 0.15, 0.071, 0.118, paint, 10);
    box(skin, s * 1.04, 0.995, -0.621, 0.205, 0.077, 0.024, 0x93afc2);
    beam(skin, V(s * 0.995, 0.647, 0.861), V(s * 0.978, 0.642, -0.85), 0.012, 0xff7944);
    box(shell, s * 0.992, 0.203, 0, 0.057, 0.114, 1.9, carbon);
    box(shell, s * 0.995, 0.309, 0, 0.028, 0.062, 1.9, trim);
    box(skin, s * 0.995, 0.746, 0.493, 0.028, 0.045, 0.25, carbon);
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
  let opened = 0,
    angle = 0,
    hold = 0;
  function door(side, seconds = 0) {
    if (side === null) {
      opened = hold = 0;
      return;
    }
    if (!side) {
      opened = angle = hold = 0;
      for (const d of leaves) d.pivot.rotation.y = 0;
      return;
    }
    opened = side;
    hold = seconds;
  }
  function move(dt, v, steer) {
    if (Math.abs(v) > 0.05 || (hold > 0 && (hold -= dt) <= 0)) opened = 0;
    angle += clamp(opened - angle, -dt * 2.64, dt * 2.64);
    for (const { pivot, s } of leaves) pivot.rotation.y = s * 1.08 * Math.max(0, s * angle);

    for (const { a, spin, z } of wheels) {
      spin.rotation.x -= (dt * v) / 0.368;
      if (z < 0) a.rotation.y = steer * 0.47;
    }
    shell.rotation.z = -steer * clamp(v / 18, -1, 1) * 0.039;
  }
  return {
    root,
    move,
    door,
    get opened() {
      return opened;
    },
  };
}
export const lightsCar = mat(0xfffada, { emissive: 0xfff1b4, emissiveIntensity: 0.42 });
