import { gripArm, reachable } from './busGrip.js';
import { T, V, PI, clamp, group, box, ball, beam, panel, bake, canvas, font } from './kit.js';
import { readers } from './busCabin.js';
import { freeSeats, arrived, inFront, inBack } from './busWalk.js';
const ease = (a, b, t) => {
  const k = clamp((t - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const skin = 0xe4a080;
function hand(scene, wave) {
  const hand = group(scene);
  hand.visible = false;

  beam(hand, V(0, -0.101, 0.032), V(0, -0.067, 0.017), 0.043, 0x1a3448, 0.037, 16);
  beam(hand, V(0, -0.077, 0.022), V(0, -0.068, 0.017), 0.039, 0xf9eed3, 0.038, 16);
  beam(hand, V(0, -0.069, 0.018), V(0, -0.016, 0), 0.029, skin, 0.036, 14);
  ball(hand, 0, -0.019, 0, 0.045, 0.057, 0.023, skin, 14);
  if (wave) {
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 0.021;
      const end = V(x * 1.54, [0.094, 0.104, 0.098, 0.08][j], -0.012);
      beam(hand, V(x, 0.011, 0), end, 0.011, skin, 0.008);
      ball(hand, end.x, end.y, end.z, 0.008, 0.01, 0.008, skin);
    }
    beam(hand, V(-0.029, -0.042, 0.001), V(-0.074, 0.019, -0.017), 0.017, skin, 0.011);
    ball(hand, -0.074, 0.019, -0.017, 0.011, 0.012, 0.011, skin);
  } else {
    const card = group(hand, -0.019, 0.036, -0.012);
    card.rotation.z = 0.102;
    box(card, 0, 0, 0, 0.104, 0.066, 0.003, 0xeeeeda);
    const art = canvas(320, 204, (c, w, h) => {
      c.fillStyle = '#11424d';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#77efc2';
      c.fillRect(0, 0, 14, h);
      c.font = '900 48px Arial';
      c.fillText('NUTC', 32, 61);
      c.fillStyle = '#ffffff';
      c.font = 'bold 32px ' + font;
      c.fillText('校園交通卡', 32, 110);
      c.fillStyle = '#ffca55';
      c.font = 'bold 20px Arial';
      c.fillText('SANMIN   /   06', 32, 175);
      for (let j = 0; j < 4; j++) {
        c.strokeStyle = 'white';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(235, 46, 12 + j * 11, -0.63, 0.63);
        c.stroke();
      }
    });
    panel(card, 0, 0, 0.0017, 0.103, 0.065, new T.MeshBasicMaterial({ map: art }));
    for (let j = 0; j < 3; j++) {
      const x = 0.031 - j * 0.021;
      beam(hand, V(x, -0.011, -0.009), V(x, 0.043 - j * 0.009, -0.023), 0.011, skin, 0.009);
    }
    beam(hand, V(-0.029, -0.034, 0.007), V(-0.021, 0.022, 0.003), 0.017, skin, 0.012);
    ball(hand, -0.021, 0.022, 0.003, 0.012, 0.014, 0.012, skin);
  }
  bake(hand);
  hand.traverse((o) => (o.castShadow = false));
  return hand;
}
export function passengerView(scene, camera) {
  const hold = gripArm(scene);
  const wave = hand(scene, true),
    ticket = hand(scene, false);
  const local = V(),
    target = V(),
    readerPose = new T.Quaternion(),
    rot = new T.Quaternion();
  const axis = V(0, 1, 0);
  const sleeve = group(scene);
  const forearm = beam(sleeve, V(0, 0, 0), V(0, 1, 0), 0.043, 0xf2aa22, 0.069, 16);
  forearm.castShadow = false;
  const wrist = V(),
    elbow = V();
  function dress(hand) {
    sleeve.visible = true;
    wrist.set(0, -0.092, 0.028).applyQuaternion(hand.quaternion).add(hand.position);
    elbow.set(0.227, -0.435, -0.048).applyQuaternion(camera.quaternion).add(camera.position);
    forearm.position.copy(wrist).lerp(elbow, 0.5);
    forearm.scale.y = elbow.distanceTo(wrist);
    forearm.quaternion.setFromUnitVectors(axis, elbow.sub(wrist).normalize());
  }
  function clear() {
    hold.clear();
    wave.visible = ticket.visible = sleeve.visible = false;
  }
  clear();
  function showCard(body, index, dt) {
    const p = ease(-0.64, -0.035, dt) * (1 - ease(0.33, 0.82, dt));
    if (!p) return;
    ticket.visible = true;
    const [x, z, angle] = readers[index];
    // Approach along the reader's outward normal. Keep the ticket in world space during the tap.
    rot.setFromAxisAngle(axis, angle);
    target
      .set(0.025, 0, 0.119)
      .applyQuaternion(rot)
      .add(local.set(x, 1.636, z));
    body.localToWorld(target);
    ticket.position
      .set(0.206, -0.414, -0.238)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
      .lerp(target, p);
    body.getWorldQuaternion(readerPose).multiply(rot);
    ticket.quaternion.copy(camera.quaternion).slerp(readerPose, p);
    dress(ticket);
  }
  function draw(q) {
    clear();
    const { bus: v, stage, time: t, origin: p, mode, seatPos } = q;
    const s = v.dir,
      body = v.model.body;
    const wait = ['wait', 'miss'].includes(stage);
    const outside = mode === 2;
    const narrow = Math.max(0, 1.3 - camera.aspect);
    let fov = 72;

    if (wait) {
      const gap = (p.bay - v.x) * s;
      const far = ease(1, 19, gap);
      const follow = stage === 'miss' ? ease(-3, 17, -gap) : 0;
      camera.position.set(p.x - s * (0.43 * far + far * 0.88), 1.686 + Math.sin(t * 1.58) * 0.008, p.landing);
      camera.lookAt(
        p.x - s * (Math.min(69, Math.max(gap, 0)) + 0.667 - 1.21 * far - 14 * follow),
        1.504 - 0.2 * (1 - far),
        p.curb - s * (0.71 + far * 1.8)
      );
      fov = 72 + 4 * far;
    } else if (outside) {
      // The exterior camera orbits the actual moving coach. Keep the curb side clear of shopfronts.
      const orbit = 0.44 + q.look + v.slope;
      const width = clamp(1.51 - camera.aspect, 0, 0.99);
      const along = Math.cos(orbit) * (11.72 + 6.4 * width);
      const across = Math.sin(orbit) * (8.96 + width * 3.2);
      const side = Math.max(across, -(v.dir * (v.z - 17) + 10.07));
      camera.position.set(v.x - s * along, clamp(3.76 - q.tilt * 8, 1.32, 10.1), v.z - s * side);
      camera.lookAt(v.x + s * 0.6 * Math.cos(orbit), 1.468, v.z);
      fov = 57;
    } else {
      // Author the camera on the same sprung frame as the seats. +X faces the back, -Z the curb.
      let [x, z, y] = seatPos;
      const loose = q.seat ? 0.008 : 0.021 - 0.015 * q.reach;
      // Shift weight toward the reader for long reaches, keeping the player's feet still.
      if (q.tap) {
        const [tx, tz] = readers[q.tap.index];
        const distance = Math.hypot(tx - x, tz - z);
        const lean =
          Math.max(0, 1 - 0.63 / distance) * ease(0, 0.4, q.tap.t) * (1 - ease(0.64, 1.01, q.tap.t));
        x += (tx - x) * lean;
        z += (tz - z) * lean;
        y -= 0.077 * lean;
      }
      x += v.acc * loose;
      z += v.lateral * loose;
      y += q.bob * 0.026 * Math.sin(q.distance * 9.78);
      local.set(x, y, z);
      body.localToWorld(local);
      camera.position.copy(local);
      camera.rotation.set(-0.046 - v.acc * (0.012 - 0.009 * q.reach), (-s * PI) / 2 + v.slope, 0, 'YXZ');
      camera.rotation.z = v.roll * 0.54 * Math.cos(q.look) - v.acc * 0.004 * Math.sin(q.look);
    }
    if (!outside) {
      camera.rotation.y += q.look;
      camera.rotation.x += q.tilt;
    }
    camera.fov = fov + narrow * 20;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (wait && q.waveTime < 1.52) {
      const t = q.waveTime,
        k = ease(0, 0.37, t) * (1 - ease(1.05, 1.52, t));
      wave.visible = true;
      wave.position
        .set(0.154 + Math.sin(9 * t) * 0.044 * k, -0.469 + 0.493 * k, -0.43)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      wave.quaternion.copy(camera.quaternion);
      wave.rotateZ(-0.18 - 0.46 * Math.sin(t * 9));
      dress(wave);
    }
    if (q.grip) hold.draw(q);
    if (q.tap) showCard(body, q.tap.index, (q.tap.t - 0.42) * 1.42);
  }
  function pick(q, x, y) {
    if (q.mode === 2 || q.tap) return;
    const { body, bells } = q.bus.model;
    function near(point, radius, reach) {
      body.localToWorld(local.copy(point));
      if (local.distanceTo(camera.position) > reach) return false;
      local.project(camera);
      return (
        local.z > 0 &&
        local.z < 1 &&
        Math.hypot(((1 + local.x) * innerWidth) / 2 - x, ((1 - local.y) * innerHeight) / 2 - y) < radius
      );
    }
    if ((q.stage === 'board' && inFront(q)) || (arrived(q) && inBack(q) && !q.seat)) {
      const [x0, z0] = readers[Number(arrived(q))];
      if (near(V(x0, 1.65, z0), Math.max(68, innerHeight * 0.16), 1.5)) return 'reader';
    }
    if (q.stage !== 'ride') return;
    const ring = q.bus.model.rings.find(
      (p) => reachable(q, p) && near(p, Math.max(38, innerHeight * 0.088), 0.94)
    );
    if (ring) return { ring };
    if (!q.bell && bells.some((b) => near(b, 31, 2.9))) return 'bell';
    if (!q.seat)
      return freeSeats.find(
        (s) =>
          Math.abs(s.x - q.x) <= 1.12 &&
          near(V(s.x, 1.17 + (s.x > 3 ? 0.2 : 0), s.z * 0.78), Math.max(55, innerHeight * 0.124), 1.81)
      );
  }
  return { draw, clear, pick };
}
