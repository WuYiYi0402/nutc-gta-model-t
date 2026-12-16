import { PI, V, group, box, beam, cyl, mat, blob, bake } from './kit.js';
import { coachBody, mould } from './coachBody.js';
import { cabin } from './busCabin.js';
import { seating, passengers } from './coachSeats.js';

const light = mat(0xfaf7f1, { emissive: 0xfffbe8, emissiveIntensity: 0.66 });
const dark = 0x9da4ab,
  metal = 0xd7dcde;
function lining(b) {
  for (const s of [-1, 1]) {
    const z = s * 1.003;
    beam(b, V(-3.679, 2.551, 0.438 * s), V(4.33, 2.551, 0.438 * s), 0.018, metal);
    for (const x of [-3.69, -0.95, 2.795, 4.345]) {
      cyl(b, x, 1.651, s * 0.391, 0.022, 0.022, 2.234, dark, 12);
      for (const y of [0.586, 1.436, 2.374, 2.639]) {
        cyl(b, x, y, s * 0.391, 0.0245, 0.0245, 0.092, metal, 12);
      }
      cyl(b, x, 0.555, s * 0.391, 0.046, 0.057, 0.036, metal, 12);
      box(b, x, 1.785, s * 0.392, 0.087, 0.168, 0.079, 0xe8b91d);
      beam(b, V(x, 2.551, s * 0.39), V(x, 2.551, 0.489 * s), 0.026, metal);
    }
    for (const x of [-4, -2, 0, 2, 4]) {
      mould(b, x, 2.651, z, 1.98, 0.279, 0.281, 0.035, 0xe6e9ed).rotation.x = -s * 0.38;
      for (const k of [-1, 1]) {
        const a = x + k * 0.801;
        cyl(b, a, 2.554, s * 0.816, 0.057, 0.057, 0.031, 0x878e94).rotation.x = -s * 0.942;
        cyl(b, a, 2.54, s * 0.797, 0.044, 0.044, 0.022, dark).rotation.x = -s * 0.942;
      }
      for (const t of [-0.777, 0, 0.777]) box(b, x + t, 2.679, s * 0.807, 0.028, 0.154, 0.025, 0xaaaeb1);
    }
    for (const x of [-3.253, -0.825, 1.61, 4.019]) {
      mould(b, x, 2.741, s * 0.599, 1.883, 0.054, 0.168, 0.022, 0xc1c6ca);
      mould(b, x, 2.709, s * 0.599, 1.832, 0.029, 0.134, 0.012, light);
      for (const d of [-0.886, 0.886]) box(b, x + d, 2.696, s * 0.599, 0.04, 0.014, 0.14, metal);
    }
    // Warm indirect light at the outer edges, white light above the aisle.
    const glow = mat(0xffeac3, { emissive: 0xffd28a, emissiveIntensity: 0.8 });
    box(b, 0, 2.493, s * 0.99, 10.22, 0.024, 0.11, glow);
    box(b, 0, 2.528, s * 0.981, 10.22, 0.046, 0.152, 0xe4e7ea);
    for (const x of [-4.11, -2.061, 0.003, 2.064, 4.108]) {
      mould(b, x, 2.622, s * 0.817, 0.265, 0.046, 0.021, 0.009, 0xb6bbbf).rotation.x = -s * 0.38;
      box(b, x, 2.622, s * 0.804, 0.199, 0.019, 0.008, 0x858d95);
    }
    // Electronic wing mirror housings on the windscreen pillars.
    const display = group(b, -5.574, 2.155, s * 1.045, PI / 2 + s * 0.279);
    mould(display, 0, 0, 0, 0.225, 0.516, 0.055, 0.027, 0x1c2028, 2);
    for (const j of [-1, 1]) {
      box(display, 0, j * 0.119, 0.03, 0.183, 0.226, 0.009, 0x404f5c);
      box(display, 0, j * 0.119 + 0.076, 0.036, 0.178, 0.061, 0.004, 0x899eac);
      box(display, -s * 0.064, j * 0.119, 0.038, 0.04, 0.226, 0.007, 0x98a6af);
      for (let k = 0; k < 3; k++)
        box(
          display,
          s * (0.019 + k * 0.024),
          j * 0.119 - 0.014 - k * 0.038,
          0.04,
          0.003,
          0.03,
          0.003,
          0xe9e0b8
        ).rotation.z = s * 0.46;
    }
  }
  // Rear wheelhouse, inspection hatch and AC return duct.
  box(b, 4.882, 1.172, 0, 0.666, 0.864, 2.267, 0xd0d4d7);
  mould(b, 5.175, 1.863, 0, 0.244, 0.624, 2.273, 0.055, 0xcccecb);
  for (let i = 0; i < 9; i++) box(b, 5.045, 1.68 + i * 0.04, 0, 0.022, 0.015, 1.502, 0x868e95);
  for (const x of [-1.279, 2.012]) {
    box(b, x, 2.745, 0, 1.128, 0.086, 0.611, 0xaaaeb1);
    for (let j = 0; j < 14; j++) box(b, x - 0.451 + j * 0.069, 2.693, 0, 0.038, 0.021, 0.541, dark);
  }
}
export function cityBus(parent, dir) {
  const root = group(parent, 0, 0, 0, dir === 1 ? PI : 0),
    body = group(root),
    b = group(body);
  const details = cabin(body, b, dir);
  const animateBody = coachBody(root, body, b, dir, details.turn, details.brake);
  const wheel = seating(b);
  lining(b);
  const animatePeople = passengers(body, wheel);
  blob(root, 0, 0, 14.15, 4.31, 0.97, 0.094);
  bake(b);
  return {
    root,
    body,
    rings: details.rings,
    bells: details.bells,
    move(v, trip) {
      root.position.set(v.x, 0, v.z);
      root.rotation.y = (dir === 1 ? PI : 0) + v.slope;
      body.position.y = v.dip;
      body.rotation.set(-v.roll, 0, v.pitch);
      wheel.rotation.y = v.steer * 3.35;
      animatePeople(v);
      animateBody(v);
      details.animate(v, trip);
    },
  };
}
