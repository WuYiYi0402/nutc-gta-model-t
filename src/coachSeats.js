import {
  T,
  PI,
  V,
  group,
  box,
  cyl,
  beam,
  panel,
  mat,
  mesh,
  bake,
  blob,
  withSeed,
  label,
  clamp,
  canvas,
  ball,
} from './kit.js';
import { person } from './actors.js';
import { mould } from './coachBody.js';
import { rearDoor, rearRows, floorRise } from './busLayout.js';
export { rearDoor, rearRows, floorRise };

const plastic = 0x2d3339,
  metal = 0xbcc3bf,
  black = 0x222831,
  dark = 0x26303a;
const fabric = [0xc9cdd0, 0xdd633c].map(
  (color) => new T.MeshPhongMaterial({ color, specular: 0x474e53, shininess: 18 })
);
export const rows = [-2.07, -1.28, -0.49, 0.3, 1.1, ...rearRows];
// Curb side (1) is clear between the front seats and the middle door; the street side (2)
// keeps the wheelchair bay opposite the front seats.
const fits = (x, side) => (side === 1 ? x < 0 || x > rearDoor + 0.8 : x < -1.8 || x > 0);
const crew = [
  [-4.314, 0.644, 2, 0x7cb4dc, 'drive'],
  [-1.28, -0.841, 1, 0xe7d7c2, 'phone'],
  [3.13, 0.934, 3, 0x43596d, 'read'],
  [-2.07, 0.844, 2, 0xc56c4b, 'look'],
  [1.1, 0.957, 0, 0x207d80, 'phone'],
  [4.61, -0.937, 2, 0x855682, 'rest'],
];
export function availableSeats() {
  const seats = [];
  for (const x of rows)
    for (const side of [1, 2]) {
      if (!fits(x, side)) continue;
      if (crew.some(([u, z]) => u === x && (z < 0 ? 1 : 2) === side)) continue;
      seats.push({ x, side, z: (side === 1 ? -1 : 1) * (x < 0 ? 0.84 : 0.91) });
    }
  return seats;
}
function armrest(g, x, y, z) {
  beam(g, V(x + 0.122, y + 0.04, z), V(x + 0.041, y + 0.214, z), 0.027, plastic);
  mould(g, x - 0.035, y + 0.228, z, 0.285, 0.053, 0.052, 0.025, black);
}
function chair(g, x, z, s) {
  const priority = x < -1,
    y = 1.02 + floorRise(x);
  const w = priority ? 0.451 : 0.381;
  const c = fabric[priority ? 1 : 0];
  const back = group(g, x + 0.196, y + 0.305, z);
  back.rotation.z = -0.106;
  mould(g, x, y - 0.057, z, 0.454, 0.085, w, 0.035, plastic);
  mould(g, x - 0.02, y + 0.005, z, 0.458, 0.114, w - 0.007, 0.054, c, 2);
  // Two-tone seats with a real opening in the headrest.
  mould(back, 0.027, 0, 0, 0.102, 0.617, w, 0.05, plastic, 2);
  mould(back, -0.03, 0, 0, 0.083, 0.594, w - 0.027, 0.038, c, 2);
  mould(back, 0.021, 0.413, 0, 0.092, 0.061, w - 0.046, 0.03, black, 2);
  mould(back, 0.074, 0.184, 0, 0.016, 0.077, w * 0.66, 0.008, 0xf6f7f4);
  panel(
    back,
    0.084,
    0.185,
    0,
    w * 0.64,
    0.066,
    label('請繫安全帶', '#f6f7f4', '#343c44', 4, { width: 128, scale: 0.601 }),
    PI / 2
  );
  for (const a of [-1, 1]) {
    mould(back, 0.021, 0.326, a * (w / 2 - 0.033), 0.092, 0.201, 0.052, 0.025, black, 2).rotation.x =
      -a * 0.16;
    mould(back, -0.049, 0.003, a * (w / 2 - 0.038), 0.05, 0.482, 0.049, 0.024, c);
    for (const yy of [-0.22, 0.233])
      cyl(back, 0.079, yy, a * (w * 0.5 - 0.061), 0.0065, 0.0065, 0.008, black, 6).rotation.z = PI / 2;
  }
  if (x < 0 || Math.abs(z) < 0.8) armrest(g, x, y, z - s * w * 0.5);
  if (x < 0) {
    mould(g, x, 0.756, z, 0.083, 0.398, 0.146, 0.035, metal);
    box(g, x, 0.551, z, 0.21, 0.015, 0.275, 0x626569);
  }
}
export function seating(b) {
  for (const s of [-1, 1])
    for (const x of rows) {
      if (!fits(x, s < 0 ? 1 : 2)) continue;
      const raised = floorRise(x);
      if (x < 0) chair(b, x, s * 0.85, s);
      else {
        chair(b, x, s * 0.56, s);
        chair(b, x, s * 0.963, s);
        mould(b, x, 0.759 + raised, s * 0.725, 0.078, 0.43, 0.106, 0.031, metal);
        box(b, x, 0.915 + raised, s * 0.757, 0.11, 0.074, 0.716, dark);
        box(b, x, 0.552 + raised, s * 0.725, 0.202, 0.017, 0.238, dark);
      }
      blob(b, x, s * (x < 0 ? 0.85 : 0.761), 1.082, x < 0 ? 0.809 : 1.26, 0.555, 0.547 + raised);
    }
  // Wheelchair and pushchair bay across from the front seats.
  mould(b, -0.919, 1.052, 1.113, 1.492, 0.986, 0.067, 0.033, 0xf2f1eb);
  for (const x of [-1.469, -0.401]) {
    cyl(b, x, 1.016, 0.743, 0.021, 0.021, 0.91, metal);
    beam(b, V(x, 1.472, 0.742), V(x, 1.472, 1.116), 0.021, metal);
    beam(b, V(x, 0.788, 0.742), V(x, 0.788, 1.116), 0.021, metal);
    mould(b, x, 1.463, 0.769, 0.059, 0.5, 0.249, 0.024, 0x9198a1);
  }
  panel(
    b,
    -0.926,
    1.321,
    1.074,
    0.354,
    0.105,
    label('輪椅停放區', '#22669b', '#fff', 3.3, { width: 160 }),
    PI
  );
  for (const x of [-1.242, -0.611]) {
    mould(b, x, 1.006, 1.026, 0.483, 0.42, 0.097, 0.044, 0xcfd2d4);
    box(b, x, 1.056, 0.969, 0.032, 0.31, 0.021, 0x45484a);
  }
  for (const x of [-1.568, -0.277]) box(b, x, 0.541, 0.736, 0.036, 0.005, 0.746, 0xe9b039);
  box(b, -0.92, 0.541, 0.373, 1.309, 0.005, 0.036, 0xe9b039);
  // Light dash surround and a recessed dark instrument cluster.
  mould(b, -5.47, 1.08, 0, 0.579, 0.538, 2.282, 0.094, 0xe8e9e6, 2);
  mould(b, -5.391, 1.311, -0.418, 0.766, 0.094, 1.374, 0.046, 0xccced1, 2);
  box(b, -5.23, 0.541, -0.328, 0.906, 0.004, 1.573, 0xad805c);
  // Doorway dividers and tubular rails. No rail crosses an opening.
  for (const [x, s] of [
    [rearDoor - 0.94, -1],
    [rearDoor + 0.75, -1],
    [-2.526, 1],
    [-2.526, -1],
  ]) {
    mould(b, x, 1.029, s * 0.812, 0.066, 0.828, 0.61, 0.033, 0xb8bcb6);
    mould(b, x, 1.028, s * 0.812, 0.069, 0.711, 0.55, 0.033, 0x929b9d);
    beam(b, V(x, 1.472, s * 0.506), V(x, 1.472, s * 1.108), 0.021, metal);
    cyl(b, x, 1.017, s * 0.496, 0.022, 0.022, 0.93, dark);
    for (const y of [0.647, 1.371]) box(b, x, y, s * 0.513, 0.072, 0.071, 0.077, metal);
  }
  // Front dash, adjustable driver's seat, ticket console and a glazed partition.
  mould(b, -5.073, 1.186, 0.535, 0.563, 0.334, 1.234, 0.097, black, 2);
  mould(b, -5.041, 1.37, 0.649, 0.462, 0.19, 0.889, 0.068, 0x343941);
  mould(b, -4.299, 1.026, 0.649, 0.507, 0.143, 0.531, 0.071, dark);
  mould(b, -4.076, 1.376, 0.649, 0.156, 0.796, 0.523, 0.069, black).rotation.z = -0.129;
  mould(b, -3.836, 1.165, 0.651, 0.076, 1.157, 0.897, 0.037, 0x656c71);
  mould(b, -3.836, 1.907, 0.65, 0.053, 0.356, 0.895, 0.024, 0x313740);
  const glass = mat(0x8297a0, { transparent: true, opacity: 0.24, depthWrite: false });
  box(b, -3.842, 2.26, 0.651, 0.027, 0.496, 0.863, glass).castShadow = false;
  panel(
    b,
    -4.817,
    1.395,
    0.665,
    0.485,
    0.113,
    label('◉     D      ◉', '#101820', '#7eeae3', 4.2, { width: 192 }),
    PI / 2
  );
  const cab = group(b, -4.742, 1.492, 0.644);
  cab.rotation.z = -0.298;
  for (const k of [-1, 1])
    for (let i = 0; i < 4; i++) {
      mould(
        b,
        -4.829,
        1.368,
        0.648 + k * (0.273 + i * 0.041),
        0.067,
        0.047,
        0.032,
        0.008,
        i === 1 ? 0x38696c : dark
      );
    }
  mould(b, -4.124, 0.986, 0.044, 0.353, 0.864, 0.313, 0.062, 0x49515d);
  mould(b, -4.124, 1.44, 0.044, 0.366, 0.095, 0.32, 0.032, 0x888e91);
  box(b, -4.124, 1.488, 0.034, 0.188, 0.004, 0.027, black);
  panel(
    b,
    -4.124,
    1.291,
    -0.116,
    0.262,
    0.092,
    label('投幣  FARE', '#243a48', '#fff2ac', 2.9, { width: 128 }),
    PI
  );

  cyl(cab, 0, -0.135, 0, 0.046, 0.068, 0.281, dark);
  const wheel = group(cab);
  mesh(wheel, new T.TorusGeometry(0.201, 0.016, 10, 36), black, 0, 0, 0).rotation.x = PI / 2;
  cyl(wheel, 0, 0, 0, 0.082, 0.076, 0.043, black, 16);
  // Four-spoke wheel with a round badge on the airbag cover.
  for (const a of [0.12, PI - 0.12, PI * 1.36, PI * 1.64])
    beam(wheel, V(0, 0, 0), V(0.195 * Math.cos(a), 0, 0.195 * Math.sin(a)), 0.02, black);
  mould(wheel, 0, 0.026, 0, 0.17, 0.02, 0.13, 0.008, 0x1a1d21, 2);
  cyl(wheel, 0, 0.038, 0, 0.026, 0.026, 0.006, 0x9aa3a8, 16);
  cockpit(b);
  // Keep the steering wheel pivot independent of the merged cabin.
  b.remove(cab);
  b.parent.add(cab);
  bake(wheel);
  return wheel;
}
// Driver's workplace: a curved binnacle with three displays (camera mirror, digital cluster
// and touch controls), the yellow dispatch terminal on the right console, three round
// buttons below it and the door joystick by the side window.
const binnacle = canvas(960, 200, (c, w, h) => {
  c.fillStyle = '#07090c';
  c.fillRect(0, 0, w, h);
  const screen = (x, sw, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, 22, sw, 156, 10);
    c.fill();
  };
  // Left: camera monitor showing the kerb side.
  screen(20, 250, '#3c4b57');
  c.fillStyle = '#7f909a';
  c.fillRect(20, 120, 250, 58);
  c.fillStyle = '#c9d3d8';
  c.fillRect(150, 70, 70, 108);
  c.strokeStyle = '#ffd34a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(70, 178);
  c.lineTo(140, 112);
  c.stroke();
  // Centre: speed and charge dials.
  screen(300, 330, '#0d1621');
  c.strokeStyle = '#2f9ed6';
  c.lineWidth = 6;
  for (const [x, r] of [
    [400, 62],
    [540, 50],
  ]) {
    c.beginPath();
    c.arc(x, 104, r, PI * 0.75, PI * 2.25);
    c.stroke();
  }
  c.fillStyle = '#e8f3ff';
  c.textAlign = 'center';
  c.font = 'bold 46px Arial';
  c.fillText('0', 400, 118);
  c.font = '18px Arial';
  c.fillText('km/h', 400, 146);
  c.fillStyle = '#62e08c';
  c.font = 'bold 28px Arial';
  c.fillText('86%', 540, 114);
  c.fillStyle = '#62e08c';
  c.fillText('READY', 470, 176);
  // Right: touch panel with a grid of controls.
  screen(660, 280, '#141c24');
  c.strokeStyle = '#8fa6b6';
  c.lineWidth = 2;
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.roundRect(680 + i * 43, 40 + j * 44, 32, 32, 6);
      c.stroke();
    }
});
const terminal = canvas(256, 160, (c, w, h) => {
  c.fillStyle = '#0b1420';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffd400';
  c.font = 'bold 54px Arial';
  c.fillText('0', 18, 66);
  c.font = 'bold 20px Arial';
  c.fillText('6 路  往返', 70, 34);
  c.fillStyle = '#8fe3ff';
  c.fillText('00:00:00', 70, 64);
  c.fillStyle = '#ffffff';
  c.font = '18px Arial';
  c.fillText('EAL  DISPATCH', 18, 104);
  c.fillStyle = '#41d36b';
  c.fillRect(18, 120, 98, 26);
  c.fillStyle = '#e2533d';
  c.fillRect(136, 120, 98, 26);
});
function cockpit(b) {
  const shell = 0x15181c;
  // Curved display hood across the dash, tilted back toward the driver.
  mould(b, -5.075, 1.585, 0.62, 0.12, 0.26, 1.06, 0.035, shell, 2).rotation.z = 0.25;
  const glass = panel(b, -5.012, 1.6, 0.62, 0.98, 0.205, new T.MeshBasicMaterial({ map: binnacle }), PI / 2);
  glass.rotation.order = 'YXZ';
  glass.rotation.x = -0.25;
  // Right console: light grey shelf, yellow terminal on a stalk and three buttons.
  mould(b, -4.6, 1.33, 0.13, 0.62, 0.06, 0.32, 0.028, 0xd5d8da, 2);
  cyl(b, -4.72, 1.42, 0.08, 0.014, 0.014, 0.16, shell);
  const unit = group(b, -4.72, 1.55, 0.08, 0.75);
  unit.rotation.order = 'YXZ';
  unit.rotation.x = -0.3;
  mould(unit, 0, 0, 0, 0.21, 0.15, 0.045, 0.018, 0xf2c419, 2);
  panel(unit, 0, 0.008, 0.0235, 0.162, 0.1, new T.MeshBasicMaterial({ map: terminal }));
  for (let i = 0; i < 3; i++)
    cyl(b, -4.47 + i * 0.08, 1.365, 0.22, 0.016, 0.016, 0.012, 0xdfe3e6, 14).rotation.x = PI / 2;
  mould(b, -4.39, 1.365, 0.212, 0.27, 0.07, 0.012, 0.01, shell);
  // Left: door and kneel joystick on a pod beside the window.
  mould(b, -4.62, 1.17, 1.06, 0.3, 0.08, 0.18, 0.03, 0xd5d8da, 2);
  cyl(b, -4.62, 1.25, 1.06, 0.009, 0.012, 0.1, shell);
  ball(b, -4.62, 1.31, 1.06, 0.032, 0.04, 0.032, shell, 10);
}
// Match each palm to a point on the turning rim, even when the driver's torso moves.
function followWheel(chest, limbs, wheel) {
  const palm = V(),
    bend = V(),
    forearm = V();
  const inverse = new T.Quaternion();
  const arms = limbs.map(({ s, arm, elbow }) => {
    const grip = V(-0.008 * s, -0.341, -0.055);
    const upper = elbow.position.clone();
    const a = upper.length(),
      b = grip.length();
    grip.normalize();
    upper.normalize();
    return () => {
      palm.set(0, 0.012, -s * 0.201);
      wheel.localToWorld(palm);
      chest.worldToLocal(palm).sub(arm.position);
      const d = clamp(palm.length(), 0.125, a + b - 0.001);
      const u = (a * a - b * b + d * d) / (2 * d);
      palm.normalize();
      bend.set(0.222 * s, -1, 0.043);
      bend
        .addScaledVector(palm, -bend.dot(palm))
        .setLength(Math.sqrt(Math.max(0, a * a - u * u)))
        .addScaledVector(palm, u);
      forearm.copy(palm).multiplyScalar(d).sub(bend).normalize();
      arm.quaternion.setFromUnitVectors(upper, bend.normalize());
      elbow.quaternion.setFromUnitVectors(grip, forearm).premultiply(inverse.copy(arm.quaternion).invert());
    };
  });
  return () => {
    for (const update of arms) update();
  };
}
function occupant(parent, [x, z, i, coat, action], idx, wheel) {
  const p = person(false, coat, i),
    driver = action === 'drive';
  const { root, chest, head, limbs, rig } = p;
  root.remove(p.shadow);
  parent.add(root);
  root.rotation.y = PI / 2;
  const scale = driver ? 0.987 : clamp(root.scale.y, 0.93, 0.999);
  root.scale.set(scale * 0.94, scale, scale);
  root.position.set(x, (driver ? 1.084 : 1.122) + floorRise(x) - 0.895 * scale, z);
  rig.rotation.set(0, 0, 0);
  rig.position.set(0, 0, 0);
  const handheld = action === 'phone' || action === 'read';
  for (const l of limbs) {
    l.hip.rotation.x = 1.55;
    l.knee.rotation.x = -1.58;
    l.arm.rotation.x = handheld ? 0.335 : 0.154;
    l.arm.rotation.z = -l.s * (handheld ? 0.452 : 0.172);
    l.elbow.rotation.x = handheld ? 1.666 : 1.15;
    l.elbow.rotation.z = 0;
  }
  if (handheld) {
    const book = action === 'read';
    const obj = group(chest, 0.006, 0.468, -0.445);
    obj.rotation.x = -0.64;
    if (book) {
      mould(obj, 0, 0, 0, 0.313, 0.182, 0.022, 0.009, 0xc5bc9a);
      for (const s of [-1, 1]) box(obj, s * 0.077, 0, 0.012, 0.146, 0.173, 0.003, 0xebdfc4);
      for (let i = -4; i <= 4; i++)
        for (const s of [-1, 1]) box(obj, s * 0.076, i * 0.015, 0.014, 0.115, 0.002, 0.002, 0x454541);
    } else {
      mould(obj, 0, 0, 0, 0.083, 0.157, 0.014, 0.006, 0x212232);
      box(obj, 0, 0.003, 0.008, 0.072, 0.138, 0.002, 0x97b8d2);
      for (let j = -3; j <= 3; j++)
        box(obj, j % 2 ? -0.01 : 0.01, j * 0.017, 0.009, 0.041, 0.009, 0.001, j % 2 ? 0xdaf5ff : 0x327c9b);
      box(obj, -0.026, 0.053, -0.008, 0.022, 0.031, 0.004, 0x404450);
    }
  }
  if (driver) {
    // Seat belt, shirt and a small ID tag.
    beam(chest, V(-0.16, 0.646, -0.09), V(0.137, 0.136, -0.159), 0.016, dark);
    box(chest, -0.124, 0.476, -0.139, 0.069, 0.052, 0.019, 0xf3e7d3);
  }
  // Keep articulated head and torso pivots but merge the garments and lower body.
  const neck = head.parent;
  neck.remove(head);
  rig.remove(chest);
  const neckPos = head.position.clone().add(neck.position);
  if (driver)
    for (const l of limbs) {
      chest.remove(l.arm);
      l.arm.remove(l.elbow);
      bake(l.arm);
      bake(l.elbow);
      l.arm.add(l.elbow);
    }
  bake(head);
  bake(chest);
  bake(rig);
  rig.add(chest);
  chest.add(head);
  head.position.copy(neckPos);
  if (driver) for (const l of limbs) chest.add(l.arm);
  const steer = driver && followWheel(chest, limbs, wheel);
  return (v) => {
    const t = v.age + idx * 1.812,
      turn = driver && v.at?.index != null && v.dwell < 6;
    const sway = Math.sin(t * 1.62);
    chest.rotation.set(
      v.acc * 0.024 + (handheld ? -0.103 : 0.024) + sway * 0.009,
      Math.sin(t * 0.75) * 0.014,
      v.lateral * 0.021,
      'ZXY'
    );
    chest.position.y = 0.899 + 0.005 * Math.sin(t * 2.2);
    head.rotation.x =
      (handheld ? -0.35 : action === 'rest' ? -0.12 : -0.022) + 0.033 * Math.sin(t * 1.89) - v.acc * 0.028;
    head.rotation.y = driver
      ? turn
        ? -0.724 * Math.min(1, v.dwell * 1.64, (6 - v.dwell) * 1.6)
        : v.steer * 0.98
      : action === 'look'
        ? 0.54 + 0.185 * Math.sin(t * 0.64)
        : 0.12 * Math.sin(t * 0.695);
    head.rotation.z = -0.012 + 0.026 * sway;
    if (driver) steer();
  };
}
export function passengers(body, wheel) {
  const occupants = withSeed(455, () => crew.map((row, i) => occupant(body, row, i, wheel)));
  return (v) => {
    for (const move of occupants) move(v);
  };
}
