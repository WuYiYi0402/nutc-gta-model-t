import { V, group, ball, beam, bake } from './kit.js';

// Pick a reachable ring in the direction of the player's gaze. A passenger can
// still turn their head independently of the arm after making contact.
export function reachable(q, ring) {
  if (q.stage !== 'ride' || q.seat || q.mode === 2 || q.tap || q.x > 2.71) return false;
  if (q.grip === ring) return true;
  return Math.hypot(q.x - ring.x, q.z - ring.z) < 0.69 && Math.abs(q.x - ring.x) < 0.542;
}
export function nearestRing(q) {
  if (q.seat || q.stage !== 'ride' || q.mode === 2) return;
  let best,
    score = Infinity;
  for (const p of q.bus.model.rings) {
    if (!reachable(q, p)) continue;
    const x = p.x - q.x,
      z = p.z - q.z;
    const distance = Math.hypot(x, z);
    const ahead = (z * Math.sin(q.look) - x * Math.cos(q.look)) / distance;
    const k = distance - 0.44 * ahead;
    if (k < score) {
      best = p;
      score = k;
    }
  }
  return best;
}

export function gripArm(scene) {
  const arm = group(scene),
    palm = group(arm);
  const skin = 0xe4a080;
  ball(palm, 0, -0.042, -0.031, 0.043, 0.043, 0.023, skin, 16);
  ball(palm, -0.029, -0.04, -0.02, 0.022, 0.03, 0.026, skin, 14);
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.021;
    const height = [0.026, 0.029, 0.027, 0.021][j];
    const a = V(x, -0.004, -0.032),
      b = V(x, height, -0.012),
      c = V(x, 0.014, 0.024),
      d = V(x, -0.015, 0.024);
    beam(palm, V(x * 0.83, -0.04, -0.04), a, 0.012, skin, 0.01, 10);
    ball(palm, x, -0.004, -0.032, 0.011, 0.012, 0.011, 0xe7a180, 10);
    beam(palm, a, b, 0.0103, skin, 0.0098, 12);
    beam(palm, b, c, 0.011, skin);
    beam(palm, c, d, 0.011, skin, 0.008);
    for (const p of [b, c, d]) ball(palm, p.x, p.y, p.z, 0.01, 0.01, 0.01, skin);
  }
  beam(palm, V(-0.033, -0.047, -0.028), V(-0.046, -0.019, 0.022), 0.017, skin, 0.013);
  beam(palm, V(-0.046, -0.019, 0.022), V(-0.023, -0.011, 0.027), 0.013, skin, 0.012);
  beam(palm, V(0, -0.114, -0.058), V(0, -0.06, -0.036), 0.035, skin, 0.032, 14);
  beam(palm, V(0, -0.12, -0.059), V(0, -0.088, -0.048), 0.046, 0x15354c, 0.042, 16);
  beam(palm, V(0, -0.101, -0.054), V(0, -0.095, -0.052), 0.045, 0xfff2d9, 0.044, 16);
  bake(palm);
  const axis = V(0, 1, 0);
  const upper = beam(arm, V(), axis, 0.08, 0xe9a325, 0.065, 16);
  const lower = beam(arm, V(), axis, 0.065, 0xf2aa22, 0.045, 16);
  const joint = ball(arm, 0, 0, 0, 0.065, 0.067, 0.065, 0xf2aa22, 14);
  const shoulder = V(),
    wrist = V(),
    dir = V();
  arm.traverse((o) => (o.castShadow = false));
  function link(obj, a, b) {
    obj.position.copy(a).lerp(b, 0.5);
    obj.scale.y = a.distanceTo(b);
    obj.quaternion.setFromUnitVectors(axis, dir.subVectors(b, a).normalize());
  }
  function clear() {
    arm.visible = false;
  }
  clear();
  function draw(q) {
    const p = q.grip;
    if (!p || !reachable(q, p)) return;
    const s = Math.sign(p.z);
    arm.visible = true;
    const body = q.bus.model.body;
    body.getWorldPosition(arm.position);
    body.getWorldQuaternion(arm.quaternion);
    const k = q.reach * q.reach * (3 - 2 * q.reach);
    const x = q.seatPos[0],
      z = q.seatPos[1];
    shoulder.set(x, 1.807, z + 0.166 * s);
    palm.position.set(x + (p.x - x) * (0.56 + 0.44 * k), p.y - 0.623 * (1 - k), p.z - 0.069 * s * (1 - k));
    palm.scale.set(s, 1, s);
    wrist.copy(palm.position);
    wrist.y -= 0.111;
    wrist.z -= 0.056 * s;
    joint.position.copy(shoulder).lerp(wrist, 0.5);
    joint.position.y -= 0.151 - 0.037 * k;
    joint.position.z += 0.114 * s;
    link(upper, shoulder, joint.position);
    link(lower, joint.position, wrist);
  }
  return { draw, clear };
}
