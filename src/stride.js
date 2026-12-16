import { entryRise } from './approaches.js';
import { atStair, stairHeight } from './stairs.js';
import { gardenRise } from './layout.js';
// Local metres. Forward is -Z, flexion of the hip and toes-up are positive X.
const turn = Math.PI * 2;
export const pelvis = 0.899,
  thighLength = 0.397,
  calfLength = 0.38,
  sole = 0.111;
const reach = thighLength + calfLength - 0.003;
const mix = (a, b, t) => a + (b - a) * t;
const limit = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi));
function ease(a, b, x) {
  const k = limit((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}

// Follow the heel, flat sole and toe as distinct points of support. In stance
// the horizontal speed of the point on the floor cancels the root velocity.
function strideFoot(leg, phase, length, stance, run, sprint, moving, air, lead) {
  const distance = length * stance;
  const strike = distance * mix(0.446, 0.408, run);
  const heel = 0.235 - 0.142 * run - 0.075 * sprint;
  const push = 0.57 + 0.14 * run + 0.055 * sprint;
  const u = limit((phase - stance) / (1 - stance));
  let forward = strike - phase * length;
  let pitch = heel * (1 - ease(0, 0.32, phase / stance)) - push * ease(0.51, 1, phase / stance);
  let lift = 0;
  if (phase > stance) {
    // Match the velocity on both sides of toe-off and touchdown, then
    // accelerate the foot past the hip during the recovery.
    const rear = strike - distance;
    const back = rear - 0.044 - 0.108 * run - 0.025 * sprint;
    const front = strike + 0.04 + 0.086 * run + 0.04 * sprint;
    const travel = length - distance;
    if (u < 0.18) {
      const t = u / 0.18;
      forward = mix(rear, back, ease(0, 1, t)) - travel * 0.18 * t * (1 - t) ** 2;
    } else if (u < 0.84) {
      forward = mix(back, front, ease(0.18, 0.84, u));
    } else {
      const t = (1 - u) / 0.16;
      forward = mix(strike, front, ease(0, 1, t)) + travel * 0.16 * t * (1 - t) ** 2;
    }
    pitch =
      -push -
      (0.13 + 0.26 * run) * ease(0, 0.24, u) +
      (push + 0.13 + 0.26 * run + heel + 0.053) * ease(0.24, 0.82, u) -
      0.053 * ease(0.82, 1, u);
    const peak = 0.061 + 0.239 * run + 0.146 * sprint;
    lift = peak * ease(0, 0.36, u) * (1 - ease(0.36, 1, u));
  }
  const leading = leg.s === lead;
  pitch = mix(pitch * moving, leading ? -0.23 : -0.96, air);
  forward = mix(mix(0.025 * leg.s, forward, moving), leading ? 0.2 : -0.45, air);
  lift = mix(lift * moving, leading ? 0.31 : 0.235, air);
  const contact = pitch > 0 ? -0.105 : 0.183;
  const cos = Math.cos(pitch),
    sin = Math.sin(pitch);
  leg.support = 1 - ease(0, 0.105, lift);
  leg.planted = lift === 0;
  leg.pitch = pitch;
  leg.forward = forward + sole * sin + contact * (1 - cos);
  leg.height = lift + sole * cos - contact * sin;
}

function placeLeg(leg, y) {
  const { hip, knee, ankle, forward, height, pitch, lateral } = leg;
  const f = forward + hip.position.z;
  const d = Math.hypot(y - height, lateral);
  const bend = Math.acos(
    limit((d * d + f * f - thighLength ** 2 - calfLength ** 2) / (2 * thighLength * calfLength), -1, 1)
  );
  const flex =
    Math.atan2(f, d) + Math.atan2(calfLength * Math.sin(bend), thighLength + calfLength * Math.cos(bend));
  const roll = Math.atan2(lateral, y - height);
  hip.rotation.set(flex, 0, roll, 'ZXY');
  knee.rotation.x = -bend;
  // Cancel hip roll before rotating the sole at the ankle.
  ankle.rotation.set(bend - flex, 0, -roll, 'XYZ');
  leg.foot.rotation.x = pitch;
}

export function locomotion({ root, rig, chest, head, limbs }) {
  let cycle = 0.21,
    speed = 0,
    moving = 0,
    bank = 0,
    flight = 0,
    lead = 1,
    landing = 1;
  return function pose(dt, pace, height, time, yawRate = 0) {
    const actual = pace / root.scale.y;
    speed = mix(speed, actual, 1 - Math.exp(-dt * 13));
    moving = mix(moving, limit(actual / 0.46), 1 - Math.exp(-dt * (actual > 0.02 ? 17 : 16)));
    const run = ease(1.5, 3.45, speed),
      sprint = ease(3.55, 7.8, speed);
    const length = 0.765 + 0.41 * speed + 0.16 * run;
    const stance = Math.min(0.55, (0.69 + 0.03 * sprint) / length);
    const oldCycle = cycle;
    let step = false;
    if (height > 0) {
      if (!flight) {
        // Keep the raised knee on the side that will land next.
        lead = cycle < 0.5 ? -1 : 1;
        flight = 1;
      }
      const target = lead === 1 ? 1 : 0.5;
      cycle = Math.min(target, cycle + dt * 0.72);
    } else {
      if (flight) {
        cycle = lead === 1 ? 0 : 0.5;
        flight = 0;
        landing = 0;
        step = true;
      }
      cycle += (dt * actual) / length;
      if (moving > 0.38 && Math.floor(cycle * 2) > Math.floor(oldCycle * 2)) step = true;
      cycle %= 1;
      if (moving < 0.001) cycle = 0.21;
    }
    const air = ease(0, 0.54, height);
    const compression = ease(0, 0.066, landing) * (1 - ease(0.066, 0.26, landing));
    landing += dt;
    const drive = moving * (1 - air);
    const beat = turn * (cycle - stance * 0.5);
    const sway = Math.cos(beat);
    const pump = Math.sin(beat + 0.105);
    bank = mix(bank, limit(yawRate * speed * 0.009, -0.245, 0.245), 1 - Math.exp(-dt * 10));
    const effort = limit((actual - speed) * 0.059, -0.145, 0.14);
    const lean = (0.028 + 0.073 * run + 0.096 * sprint) * moving + effort + 0.1 * compression + 0.063 * air;
    const twist = (0.096 + 0.065 * run + 0.033 * sprint) * pump * drive - 0.12 * lead * air;
    const rest = (1 - moving) * (1 - air);
    const shift = Math.sin(time * 1.06) * rest;
    rig.position.x = 0.007 * shift + (0.026 - 0.013 * run) * sway * drive - bank * 0.18;
    chest.rotation.set(-lean + 0.014 * drive * Math.sin(2 * beat), twist, bank - 0.036 * sway * drive, 'ZXY');
    chest.position.y = pelvis + 0.004 * Math.sin(time * 2.72) * (1 - moving);
    // The gaze leads a turn and stays steadier than the shoulders.
    head.rotation.set(
      0.76 * lean + 0.015 * Math.sin(time * 2.1) * rest,
      -0.71 * twist + 0.27 * bank + 0.105 * Math.sin(time * 0.86) * rest,
      -bank * 0.53 + 0.022 * sway * drive - 0.02 * shift
    );
    // In walking the weight passes over a tall support leg. In running
    // it compresses into the stance, then rises through the flight phase.
    let y =
      mix(0.883, mix(0.85 + 0.021 * Math.cos(2 * beat), 0.829 - 0.048 * Math.cos(2 * beat), run), drive) -
      0.091 * compression;
    for (const leg of limbs) {
      const { s, hip } = leg;
      strideFoot(leg, (cycle + (s === 1 ? 0 : 0.5)) % 1, length, stance, run, sprint, moving, air, lead);
      const { x, z } = root.position;
      const k = height === 0 && root.position.y < 5 ? atStair(x, z) : null;
      if (k) {
        const a = root.rotation.y,
          side = s * 0.105,
          f = leg.forward + 0.042;
        const surface = stairHeight(
          k,
          x + side * Math.cos(a) - f * Math.sin(a),
          z - side * Math.sin(a) - f * Math.cos(a),
          true
        );
        const delta = limit(surface - stairHeight(k, x, z), -0.2, 0.248);
        leg.height += (delta * leg.support + Math.max(0, delta) * (1 - leg.support)) / root.scale.y;
      } else if (height === 0 && ((Math.abs(x) < 5 && z < -30 && z > -45) || entryRise(x, z) > 0)) {
        const a = root.rotation.y,
          side = s * 0.105,
          f = leg.forward + 0.045;
        const floor = gardenRise(
          x + side * Math.cos(a) - f * Math.sin(a),
          z - side * Math.sin(a) - f * Math.cos(a),
          true
        );
        const delta = limit(floor - gardenRise(x, z), -0.156, 0.156);
        leg.height += (delta * leg.support) / root.scale.y;
      }
      hip.position.z = s * 0.019 * pump * drive;
      leg.lateral = s * mix(0.023, -0.048 - 0.021 * run, moving) - rig.position.x;
      const f = leg.forward + hip.position.z;
      const ceiling = leg.height + Math.sqrt(Math.max(0, reach ** 2 - f * f - leg.lateral ** 2));
      // During recovery let the shoe rise to clear the ground instead of
      // tugging the whole body down when the leg nears full extension.
      const gap = y - ceiling;
      const relief = gap > 0.029 ? gap : Math.max(0, gap + 0.029) ** 2 / 0.116;
      if (leg.planted) y = Math.min(ceiling, y);
      else leg.height += relief * ease(0, 0.003, leg.height - 0.111);
    }
    rig.position.y = y - pelvis;
    for (const leg of limbs) {
      placeLeg(leg, y);
      const { s, arm, elbow } = leg;
      const swing = s * pump;
      if (leg.fingers) {
        leg.fingers.rotation.z = -s * (0.08 + 0.95 * run * drive + 0.28 * air);
        leg.palm.rotation.x = 0.138 - 0.115 * swing * drive;
        leg.palm.rotation.y = s * (0.14 + 0.26 * run * drive);
      }
      const armSwing = mix((0.3 + 0.35 * run + 0.15 * sprint) * swing * drive, -s * lead * 0.66, air);
      arm.position.y = 1.421 - pelvis + 0.009 * swing * drive + 0.002 * s * shift;
      arm.rotation.set(
        armSwing -
          0.077 * rest -
          (0.094 + 0.15 * run) * moving +
          0.02 * Math.sin(time * 2.6 + s) * rest +
          compression * 0.23,
        -s * (0.14 * run + 0.08 * sprint) * drive,
        s * (0.024 + 0.065 * run + 0.32 * air),
        'YXZ'
      );
      elbow.rotation.x =
        0.222 +
        0.059 * moving +
        (0.9 + 0.12 * sprint + 0.19 * s * Math.sin(beat - 0.24)) * run * drive +
        0.68 * air;
      elbow.rotation.z = -s * (0.068 + 0.15 * run + 0.077 * swing * drive);
    }
    return step;
  };
}
