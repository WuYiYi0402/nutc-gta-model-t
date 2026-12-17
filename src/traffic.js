import { modelT } from './coachBody.js';
import { PI, group, bake, withSeed, clamp, mat } from './kit.js';
import { sedan } from './curbside.js';
import { cityBus } from './cityBus.js';
import { platform, platforms, roadMin, roadMax } from './transitPlan.js';
export const signals = [0xde4031, 0xffb72f, 0x28dc90].map((hex) => mat(hex, { emissive: hex }));
export const walker = mat(0x63dc8b, { emissive: 0x63dc8b });
function switchLight(index) {
  for (const [i, m] of signals.entries()) {
    m.color.setHex(i === index ? [0xf33b27, 0xf9b530, 0x13ce7d][i] : [0x502825, 0x51412a, 0x183632][i]);
    m.emissiveIntensity = index === i ? 0.91 : 0;
  }
  walker.emissiveIntensity = index === 0 ? 0.92 : 0;
  walker.color.setHex(index === 0 ? 0x41c581 : 0x1c392f);
}
const ease = (k) => k * k * (3 - 2 * k);
const nextStop = (v) => platform(v.dir, v.index);
const origin = (dir) => (dir > 0 ? roadMin - 44 : roadMax + 44);
function respawn(v, x = origin(v.dir), index = v.dir > 0 ? 0 : 2) {
  Object.assign(v, {
    x,
    z: 17 + v.dir * 5.955,
    speed: 9.4,
    steer: 0,
    drive: 0,
    pitch: 0,
    pitchRate: 0,
    acc: 0,
    lateral: 0,
    swing: 0,
    angularSpeed: 0,
    roll: 0,
    dip: 0,
    kneel: 0,
    signal: 0,
    bypass: null,
    pending: null,
    dispatch: 0,
    aisle: 1,
    age: 0,
    dwell: 0,
    delay: 0,
    index,
    at: null,
    doors: 0,
    hold: 0,
    slope: 0,
    closing: false,
    red: false,
  });
}
export function traffic({ scene, player, car, state, auto }) {
  const buses = [1, -1].map((dir) => {
    const v = { dir, model: cityBus(scene, dir), w: modelT.length / 2, d: modelT.width / 2 + 0.04 };
    respawn(v, dir > 0 ? -170 : 88, 1);
    return v;
  });
  // One inner lane in each direction, including taxis from the curbside ranks.
  const cars = withSeed(827, () =>
    Array.from({ length: 16 }, (_, i) => {
      const dir = i % 2 ? 1 : -1,
        b = group(scene, 0, 0, 0, dir > 0 ? 0 : PI);
      sedan(b, 0, 0, i % 5 === 1, [0xd8dada, 0xf1a927, 0x404355, 0x8b3130, 0x678187][i % 5]);
      bake(b);
      return {
        dir,
        x: -648 + Math.floor(i / 2) * 138 + (dir > 0 ? 27 : -32),
        z: 17 + dir * 3.034,
        speed: 10,
        w: 2.26,
        d: 0.935,
        root: b,
      };
    })
  );
  let light = -1,
    t = 0;
  const all = [...cars, ...buses];
  function demand(stop, delay = 0) {
    const v = buses.find((b) => b.dir === stop.dir);
    const to = (stop.bay - v.x) * v.dir;
    if (delay || v.dispatch > 0) {
      respawn(v, stop.bay - 94 * v.dir, stop.index);
      v.pending = stop;
      v.dispatch = delay;
    } else if (v.at === stop && !v.closing) v.hold = 10;
    else {
      // A hail has to come before the driver chooses the bay, not at the door.
      if (v.index !== stop.index || to < 0 || to > 118 || v.closing)
        respawn(v, stop.bay - 94 * v.dir, stop.index);
      // Keep a bus that's already pulling over in view when a pedestrian joins the queue.
      v.pending = (stop.bay - v.x) * v.dir >= 73 ? stop : null;
    }
    return v;
  }
  function collides(x, z, r) {
    if (z < 5 || z > 29 || state.race) return false;
    return all.some((v) => !v.dispatch && Math.abs(v.x - x) < v.w + r && Math.abs(v.z - z) < v.d + r + 0.07);
  }
  function clearance(v, max) {
    const dir = v.dir;
    v.red = false;
    if (light !== 2) {
      const distance = ((dir > 0 ? -21.85 : 8.62) - v.x) * dir - v.w;
      if (distance > -0.1 && distance < max && (light === 0 || distance > v.speed * 0.97)) {
        v.red = true;
        max = distance;
      }
    }
    if (!state.race && state.activity !== 'bus' && state.level === 1 && !player.deck) {
      const p = state.driving ? car : player;
      const d = (p.x - v.x) * dir;
      const margin = state.driving ? 2.54 : 0.63;
      if (d >= v.w + margin && Math.abs(v.z - p.z) < v.d + margin + 0.38)
        max = Math.min(max, d - v.w - margin - 1.59);
    }
    if (!v.model) {
      for (const c of cars) {
        const d = (c.x - v.x) * dir;
        if (dir === c.dir && d > 0 && d < max + 8) max = Math.min(max, d - 7.1);
      }
    }
    return Math.max(0, max);
  }
  function advance(v, dt, gap, speed) {
    if (v.model) {
      // Reserve room to build brake pressure. Ease off again for the last metre.
      const target = Math.min(speed, Math.sqrt(3.04 * gap));
      const desired = clamp((target - v.speed) * 3.25, -2.1, 1.62 - 0.041 * v.speed);
      v.drive += clamp(desired - v.drive, -2.28 * dt, 1.79 * dt);
      v.speed = clamp(v.speed + v.drive * dt, 0, Math.min(Math.sqrt(4.45 * gap), gap / dt));
      if (v.speed === 0) v.drive = 0;
    } else {
      const target = Math.min(speed, Math.sqrt(5.82 * gap));
      v.speed = clamp(v.speed + clamp(target - v.speed, -3.31 * dt, 2.532 * dt), 0, gap / dt);
    }
    v.x += v.dir * v.speed * dt;
  }
  function run(v, dt, rider) {
    const { dir } = v;
    if (v.at) {
      v.dwell += dt;
      v.signal = v.closing ? 1 : 0;
      if (v.delay > 0) {
        v.delay -= dt;
        return;
      }
      if (v.closing) {
        v.doors = Math.max(0, v.doors - dt * 0.94);
        if (v.doors === 0) {
          v.at = null;
          v.index += dir;
          v.aisle = 0;
          v.closing = false;
        }
      } else {
        v.doors = Math.min(1, v.doors + dt * 0.99);
        if (v.doors === 1 && rider !== v && (v.hold -= dt) <= 0) v.closing = true;
      }
      return;
    }
    v.aisle = Math.min(1, v.aisle + dt / 4.8);
    if (v.pending && (v.pending.bay - v.x) * dir < 41) {
      v.bypass = v.pending;
      v.pending = null;
      v.index += dir;
    }
    const stop = nextStop(v);
    const gap = stop ? (stop.bay - v.x) * dir : 1000;
    advance(v, dt, clearance(v, gap), 10.92);
    let nearest = 100;
    for (const p of platforms)
      if (p !== v.bypass && p.dir === dir && Math.abs(p.bay - v.x) < Math.abs(nearest))
        nearest = (p.bay - v.x) * dir;
    const k = clamp((40 - Math.abs(nearest)) / 32, 0, 1);
    v.signal = nearest > 0 && nearest < 53 ? -1 : nearest <= 0 && nearest > -40 ? 1 : 0;
    v.z = 17 + dir * (5.955 + 2.625 * ease(k));
    // Heading is tangent to the lateral easing curve in either direction.
    v.slope = -Math.sign(nearest) * Math.atan((6 * 2.625 * k * (1 - k)) / 32);
    if (stop && (stop.bay - v.x) * dir <= 0.022) {
      v.x = stop.bay;
      v.speed = 0;
      v.at = stop;
      v.signal = 0;
      v.drive = 0;
      v.delay = 0.54;
      v.dwell = 0;
      v.hold = 5.5;
      v.red = false;
    } else if ((v.x - origin(-dir)) * dir > 0) respawn(v);
  }
  function step(dt, rider) {
    if (dt <= 0) return;
    t = (t + dt) % 25;
    const phase = t < 16 ? 2 : t < 18 ? 1 : 0;
    if (phase !== light) {
      switchLight(phase);
      light = phase;
    }
    for (const v of buses) {
      if (v.dispatch > 0) {
        v.dispatch = Math.max(0, v.dispatch - dt);
        continue;
      }
      const last = v.speed,
        heading = v.slope;
      run(v, dt, rider);
      v.age += dt;
      const smooth = 1 - Math.exp(-dt * 6);
      v.steer +=
        (clamp(((v.slope - heading) * modelT.wheelbase) / (Math.max(v.speed, 1) * dt), -0.36, 0.36) -
          v.steer) *
        smooth;
      v.acc += (clamp((v.speed - last) / dt, -3, 2) - v.acc) * smooth;
      v.lateral += (clamp((v.speed * (heading - v.slope)) / dt, -2, 2) - v.lateral) * smooth;
      // Damped pendulum for ceiling grips. All motion uses simulation time, including fast forward.
      v.angularSpeed += (-v.acc / 0.3 - 35 * v.swing - 3.35 * v.angularSpeed) * dt;
      v.swing += dt * v.angularSpeed;
      v.kneel = clamp(v.kneel + (v.at && (!v.closing || v.doors > 0.36) ? 1 : -1) * dt * 2.1, 0, 1);
      // Negative X is the nose. Negative Z is the kerb and lowers as passengers board.
      v.pitchRate += ((-v.acc * 0.0064 - v.pitch) * 94 - 12.8 * v.pitchRate) * dt;
      v.pitch += v.pitchRate * dt;
      const lowered = ease(v.kneel);
      v.roll = v.lateral * 0.012 + lowered * 0.026;
      v.dip =
        -lowered * 0.078 +
        Math.min(1, v.speed * 0.45) * (0.004 * Math.sin(v.x * 1.34) + 0.003 * Math.sin(v.x * 2.13));
    }
    for (const v of cars) {
      advance(v, dt, clearance(v, 125), 12.71);
      // Keep the inner lane clear of the player's parked vehicle at the gate.
      const offset = Math.abs(v.x - car.x);
      const near = !state.driving && Math.abs(car.z - (17 + v.dir * 3.034)) < auto.type.halfWidth + 1.016;
      v.z = 17 + v.dir * (3.034 + (near ? 0.988 * ease(clamp((offset - 12) / -8, 0, 1)) : 0));
      if ((v.x - origin(-v.dir)) * v.dir > 0) v.x = origin(v.dir);
    }
  }
  function render(trip) {
    const who = state.driving ? car : player;
    for (const v of all) {
      const root = v.model?.root ?? v.root;
      root.visible =
        !v.dispatch && !state.race && state.level === 1 && Math.abs(who.x - v.x) < 215 && who.z > -125;
      if (!root.visible) continue;
      if (v.model) v.model.move(v, v === trip?.bus ? trip : null);
      else root.position.set(v.x, 0, v.z);
    }
  }
  return {
    step,
    render,
    demand,
    collides,
    buses,
    get red() {
      return light === 0;
    },
  };
}
