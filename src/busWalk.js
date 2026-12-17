// Coordinates are in the moving cabin, +X toward the back and -Z toward the doors.
// Only the player's input moves the passenger along the aisle or across a threshold.
import { clamp, PI } from './kit.js';
import { readers } from './busCabin.js';
export const seatNames = ['走道', '右窗', '左窗'];
import { availableSeats } from './coachSeats.js';
import { rearDoor, floorRise } from './busLayout.js';
export const freeSeats = availableSeats();
export const inFront = (q) => q.x <= -4.04 && q.z >= -1.08;
export const inBack = (q) => q.x >= rearDoor - 0.389 && q.x <= rearDoor + 0.418;
export const arrived = (q) => q.stage === 'arrived' || q.stage === 'through';
const walking = (q) => q.stage !== 'wait' && q.stage !== 'miss';
export function closestSeat(q) {
  if (q.seat || q.stage !== 'ride' || q.mode === 2 || q.z < -0.35) return;
  let best,
    score = 0.682;
  for (const s of freeSeats) {
    const d = Math.abs(s.x - q.x) + (0.105 * Math.sin(q.look) + q.z * 0.35) * -s.z;
    if (d < score) {
      score = d;
      best = s;
    }
  }
  return best;
}
export function sit(q, target) {
  if (q.seat) {
    q.atDoor = false;
    q.seat = 0;
    q.z = 0;
  } else {
    if (!target || !freeSeats.includes(target) || Math.abs(q.x - target.x) > 1.12 || q.stage !== 'ride')
      return;
    q.grip = null;
    q.x = target.x;
    q.z = target.z;
    q.seat = target.side;
  }
  q.mode = 0;
  // The front row is beside the wheel housing. Face the open part of the window.
  q.look = q.seat && q.x === -2.07 ? Math.sign(q.z) * 0.63 : 0;
  q.tilt = 0;
}
export function faceDoor(q) {
  if (!q || q.tap || !walking(q)) return;
  q.mode = 0;
  q.aimDoor = !inBack(q);
  q.tilt = -0.091;
  if (q.stage === 'ready') q.look = 1.79;
  else if (q.stage === 'board') q.look = 3.42;
  else if (inBack(q)) q.look = -PI / 2;
  else q.look = q.x < rearDoor ? PI : 0;
}
export function scan(q) {
  const index = Number(arrived(q));
  if (q.tap || q.seat || (!index && (!inFront(q) || q.stage !== 'board')) || (index && !inBack(q))) return;
  const [x, z] = readers[index];
  q.atDoor = q.aimDoor = false;
  q.tap = {
    index,
    t: 0,
    accepted: false,
    yaw: q.look,
    pitch: q.tilt,
    readerYaw: Math.atan2(z - q.z, q.x - x),
    readerPitch: 0.045 - Math.atan2(0.396, Math.max(0.38, Math.hypot(z - q.z, x - q.x))),
  };
  q.mode = 0;
}
function smooth(x) {
  const k = clamp(x, 0, 1);
  return k * k * (3 - 2 * k);
}
function glance(q, tap) {
  // Look down while reaching for the validator, then up towards the aisle or exit.
  // The first manual turn always takes over, without cancelling the transaction.
  const reach = smooth(tap.t / 0.35);
  const lift = smooth((tap.t - 0.685) / 0.315);
  const delta = tap.readerYaw - tap.yaw;
  const aim = tap.index ? -PI / 2 : PI;
  const turn = aim - tap.readerYaw;
  q.look =
    tap.yaw +
    Math.atan2(Math.sin(delta), Math.cos(delta)) * reach +
    Math.atan2(Math.sin(turn), Math.cos(turn)) * lift;
  q.tilt = tap.pitch + (tap.readerPitch - tap.pitch) * reach + (-0.085 - tap.readerPitch) * lift;
}
export function walkCabin(q, dt, api, occupied) {
  if (!walking(q)) return;
  const { input, stick, sfx } = api;
  const front = q.stage === 'ready' || q.stage === 'board';
  const out = q.stage === 'leave';
  const f = input('KeyW', 'ArrowUp') - input('KeyS', 'ArrowDown') + stick.y;
  const r = input('KeyD', 'ArrowRight') - input('KeyA', 'ArrowLeft') + stick.x;
  const turn = input('KeyJ') - input('KeyL');
  if (q.tap && !q.tap.freeLook) {
    if (turn || input('KeyI', 'KeyK')) q.tap.freeLook = true;
    else glance(q, q.tap);
  }
  q.look += turn * dt * 2;
  q.tilt = clamp(q.tilt + (input('KeyI') - input('KeyK')) * dt * 1.5, -1.07, 0.88);
  const len = Math.hypot(f, r);
  const x = q.x,
    z = q.z;
  if (len <= 0.09 || f < 0.1 || Math.abs(r) > 0.24 || turn) q.atDoor = false;
  if (len > 0.09 && !q.tap) {
    q.grip = null;
    if (q.seat) {
      const yaw = q.look;
      sit(q);
      q.look = yaw;
    }
    if (q.mode === 2) q.look = q.tilt = 0;
    q.mode = 0;
    const speed = (dt * (front || out ? 1.33 : 1.56)) / Math.max(1, len);
    const c = Math.cos(q.look),
      s = Math.sin(q.look);
    let dx = (-f * c - r * s) * speed,
      dz = (f * s - r * c) * speed;
    // A deliberate turn-to-door command does not move the feet. Stop at the sill
    // on the next forward press, until the player releases or steers past it.
    if (q.aimDoor && f > 0.1 && Math.abs(r) < 0.24 && (x - rearDoor) * (x + dx - rearDoor) <= 0) {
      dx = rearDoor - x;
      q.atDoor = true;
      q.aimDoor = false;
    } else if (q.atDoor) dx = 0;
    if (out && inBack(q) && dz < 0) dx = 0;
    if (!front && x < -4.06 && z < -0.211 && dx > 0 && Math.abs(dz) < 0.0002) {
      dz = dx * 0.846;
      dx *= 0.533;
    }
    if (front) {
      q.x = clamp(x + dx, -4.79, -4.218);
      q.z = clamp(z + dz, -Math.abs(q.origin.landing - q.origin.curb), -0.158);
    } else {
      // Keep the player in the open aisle. Widen only inside the two door vestibules.
      const back = inBack(q);
      const locked = z < -0.344 && (back || x < -4.06);
      q.x = clamp(
        x + dx,
        locked ? (back ? rearDoor - 0.385 : -4.79) : occupied ? -3.72 : -4.79,
        locked ? (back ? rearDoor + 0.415 : -4.06) : 5.12
      );
      const width = q.x > -2.29 && q.x < -0.164 ? 0.31 : 0.206;
      let curb = -width;
      if (inBack(q)) curb = out ? -2.61 : -0.476;
      else if (q.x < -4.06) curb = -0.895;
      // Slide around the last 20 cm of door jamb when heading into the aisle.
      let nextZ = z + dz;
      if (Math.abs(dz) < 0.0002 && Math.abs(dx) > 0.0002 && !locked) nextZ = z * Math.exp(-dt * 6);
      if (locked && Math.abs(q.x - x) < Math.abs(dx) * 0.5 && Math.abs(dx) > Math.abs(dz))
        nextZ += Math.abs(dx);
      q.z = clamp(nextZ, curb, q.x < -3.79 ? -0.052 : width);
    }
    const d = Math.hypot(q.x - x, q.z - z);
    q.distance += d;
    q.bob = Math.min(1, q.bob + d * 8);
    if (d > 0.001 && q.distance > q.nextFoot) {
      q.nextFoot = q.distance + 0.642;
      sfx(136, 0.121, 0.091, 45, 0, 'triangle');
    }
  }
  q.bob *= Math.exp(-dt * 4.8);
  const step = smooth((q.z + 1.696) / 0.68);
  const raised = floorRise(q.x, 0.3);
  const h = (q.seat ? 1.822 : 1.809 + step * 0.24) + raised;
  const k = 1 - Math.exp(-dt * (q.seat ? 7 : 19));
  const pos = q.seatPos;
  pos[0] += (q.x - pos[0]) * k;
  pos[1] += (q.z - pos[1]) * k;
  pos[2] += (h - pos[2]) * k;
}
