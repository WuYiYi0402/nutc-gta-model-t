import { PI, clamp, withSeed } from './kit.js';
import { person } from './actors.js';
import { rearDoor } from './busLayout.js';
import { platform } from './transitPlan.js';

// A rider waiting at the university gives a through bus a reason to stop.
// Keep them on the pavement until a clear front doorway is available.
export function busRider(scene) {
  const passenger = withSeed(8864, () => person(false, 0x336481, 3));
  const { root } = passenger;
  scene.add(root);
  root.visible = false;
  let vehicle,
    elapsed = 0,
    prev = 0;
  function step(q, dt) {
    if (!q || q.origin.index === 1 || q.stage === 'miss' || q.stage === 'wait') {
      if (!q && vehicle && elapsed > 0 && Math.abs(vehicle.x - platform(vehicle.dir, 1).bay) < 24) {
        elapsed += dt;
        return;
      }
      vehicle = null;
      elapsed = prev = 0;
      return;
    }
    const v = q.bus;
    vehicle = v;
    if (elapsed > 0) elapsed += dt;
    else if (v.at?.index === 1 && v.doors === 1 && q.x > -3.22 && (q.stage !== 'through' || q.time < 4.3))
      elapsed = dt;
    if (elapsed > 0 && elapsed - dt < 2.14 && elapsed >= 2.14) return true;
  }
  function draw(player) {
    const v = vehicle;
    if (!v) {
      root.visible = false;
      return;
    }
    const station = platform(v.dir, 1);
    const stop = station.bay;
    const dt = clamp(elapsed - prev, 0, 0.08);
    prev = elapsed;
    const inBus = elapsed > 0;
    root.visible = Math.abs((inBus ? v.x : stop) - player.x) < 90;
    if (!root.visible) return;
    const reach = clamp((elapsed - 0.21) / 1.71, 0, 1);
    const streetZ = Math.abs(station.curb - station.landing);
    const z = streetZ - (streetZ - 0.391) * reach;
    root.position.set(-4.475, 0.156 + 0.384 * clamp((1.63 - z) / 0.685, 0, 1), -z);
    if (inBus) {
      v.model.body.localToWorld(root.position);
      root.rotation.y = v.model.root.rotation.y + PI + 1.12 * clamp((elapsed - 1.69) / 0.5, 0, 1);
    } else {
      root.position.set(stop + v.dir * 4.475, 0.09, station.landing);
      root.rotation.y = v.dir > 0 ? 0.31 : PI + 0.31;
    }
    passenger.shadow.visible = !inBus;
    passenger.pose(dt, reach > 0 && reach < 1 ? 1.14 : 0, 0, v.age);
    const tap = Math.max(0, 1 - Math.abs(elapsed - 2.14) * 2.9);
    passenger.limbs[1].arm.rotation.x += 1.14 * tap;
    passenger.limbs[1].elbow.rotation.x += 0.78 * tap;
  }
  return { step, draw, blocksFront: () => elapsed > 0.16 };
}

// Walk the actual doorways in vehicle coordinates. Alternate riders at successive stops.
export function passengerExchange(buses) {
  const pairs = buses.map((v) =>
    withSeed(840 + v.dir, () =>
      [person(false, 0x955035, 1), person(false, 0x338475, 4)].map((a) => {
        v.model.body.add(a.root);
        a.root.visible = false;
        a.root.name = '6 路換乘乘客';
        return a;
      })
    )
  );
  return (trip) =>
    buses.forEach((v, i) => {
      const stop = v.at;
      const secondBoarder = trip?.bus === v && trip.origin.index !== 1 && stop?.index === 1;
      for (const [j, a] of pairs[i].entries()) {
        const m = a.root;
        const off = (v.index & 1) === j;
        const t = stop ? v.dwell - 1.38 : -1;
        // After pulling out, only keep the passenger who will alight at the next stop.
        m.visible =
          v.model.root.visible && (off ? !stop || t < 4.7 : !!stop && !!stop.next && !secondBoarder);
        if (!m.visible) continue;
        let x,
          z,
          yaw,
          speed = 0;
        if (off) {
          const walk = clamp(t / 1.55, 0, 1),
            turn = clamp((t - 1.55) / 3.2, 0, 1);
          x = rearDoor + turn * 4.3 - 5.115 * (1 - v.aisle);
          z = -0.35 - walk * 2.05;
          yaw = (-PI / 2) * clamp((t - 1.38) / 0.41, 0, 1);
          if (v.aisle < 1) {
            yaw = (-PI / 2) * clamp((1 - v.aisle) * 9, 0, 1);
            speed = 1.08;
            z = -0.31;
          }
          if (t > 0 && stop) speed = 1.34;
        } else {
          const walk = clamp(t / 1.45, 0, 1),
            turn = clamp((t - 1.64) / 1.16, 0, 1);
          x = -4.47 + turn * 1.44;
          z = -2.46 + walk * 2.08;
          yaw = PI + (PI / 2) * clamp((t - 1.27) / 0.47, 0, 1);
          speed = t > 0 && t < 2.8 ? 1.31 : 0;
        }
        m.position.set(x, 0.165 + 0.375 * clamp((z + 1.62) / 0.72, 0, 1), z);
        m.rotation.y = yaw;
        a.shadow.visible = z < -1.52;
        a.pose(clamp(v.age - (a.lastAge ?? 0), 0, 0.08), speed, 0, v.age);
        a.lastAge = v.age;
        if (!off) a.limbs[1].arm.rotation.x += Math.max(0, 1 - Math.abs(t - 1.48) * 3) * 1.2;
      }
    });
}
