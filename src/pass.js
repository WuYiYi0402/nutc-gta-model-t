import { PI, V, clamp } from './kit.js';
import { hit } from './nav.js';
import { gardenRise } from './layout.js';
import { names } from './companions.js';

// Reject a playing lane unless the two receiving positions, ball flight,
// sidesteps and the camera behind the player are all in clear space.
export function passingSpace({ player, state, blocks, onCar }) {
  const { x, z } = player;
  if (gardenRise(x, z) > 0.01 || player.y > 0.01) return;
  for (const a of [0, 0.52, -0.52, 1.08, -1.08, PI / 2, -PI / 2, PI]) {
    const yaw = state.camYaw + a,
      s = Math.sin(yaw),
      c = Math.cos(yaw);
    let free = true;
    for (let d = -3.5; d <= 5.6 && free; d += 0.24) {
      for (const k of [-1.16, -0.58, 0, 0.58, 1.16]) {
        const u = x + c * k - s * d,
          v = z - s * k - c * d;
        if (hit(blocks, u, v, 0.42) || onCar(u, v) || gardenRise(u, v) > 0.01) {
          free = false;
          break;
        }
      }
    }
    if (free) return { x, z, yaw };
  }
}

export function passingGame({ $, hero, model, shadow, camera, sfx, verdict, inHands, finish }, spot) {
  const { x, z, yaw, crew } = spot,
    partner = crew.model;
  const saved = partner.root.position.clone(),
    heading = partner.root.rotation.y;
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  partner.root.position.set(x - 5.2 * s, 0.05, z - 5.2 * c);
  partner.root.rotation.y = yaw + PI;
  partner.root.visible = true;
  const bar = $('catchKeys'),
    keys = Array.from(bar.children);
  const from = V(),
    to = V(),
    miss = V();
  const signs = ['左', '中', '右'];
  let t = 0,
    round = 0,
    aim = 0,
    previous = 0,
    selection = 0,
    speed = 0,
    offset = 0,
    last = 0,
    result = null,
    score = 0,
    flight = 1.28;
  function next() {
    round++;
    t = 0;
    result = null;
    aim = round === 1 ? 1 : [-1, 0, 1].filter((n) => n !== previous)[Math.floor(Math.random() * 2)];
    previous = aim;
    flight = 1.28 - 0.097 * (round - 1);
    $('points').textContent = score + ' 次接住';
    $('tries').textContent = '第 ' + round + ' 球　／　共 5 球';
    verdict('看球的方向，移到左、中或右邊');
  }
  function select(k) {
    if (result !== null || k < -1 || k > 1) return;
    selection = k;
    for (const key of keys)
      key.setAttribute('aria-pressed', Number(key.dataset.lane) === selection ? 'true' : 'false');
  }
  function stance(a, lift, turn = 0) {
    a.rig.position.set(0, -0.014, 0);
    a.chest.rotation.set(0.07, turn, 0);
    for (const { arm, elbow, s } of a.limbs) {
      arm.rotation.set(0.64 + 0.93 * lift, 0, -s * 0.326);
      elbow.rotation.set(1.4 - 1.24 * lift, 0, -s * 0.16);
    }
  }
  function step(dt) {
    t += dt;
    const delay = round === 1 ? 1.64 : 0.85;
    const u = clamp((t - delay) / flight, 0, 1);
    const after = t - delay - flight;
    speed = clamp(13 * (selection * 1.18 - offset), -4.9, 4.9);
    offset += dt * speed;
    hero.root.position.set(x + c * offset, 0.052, z - s * offset);
    hero.pose(dt, Math.abs(speed) * 0.64, 0, t);
    partner.pose(dt, 0, 0, t);
    stance(partner, clamp((t - delay + 0.21) * 5.7, 0, 1) * (1 - u), -aim * 0.14);
    stance(hero, result ? clamp(after * 4, 0, 1) : 0.35 * u, speed * 0.036);
    inHands(partner, from);
    inHands(hero, to);
    const p = model.position;
    if (t < delay) {
      p.copy(from);
    } else if (after < 0) {
      // Freeze the target lane before release. The receiver can change lanes while the ball is airborne.
      if (last < delay) {
        verdict(aim === 0 ? '接住中間這球！' : '往' + signs[aim + 1] + '邊接！');
        sfx(215, 0.099, 0.13, 80);
      }
      to.x += (aim * 1.18 - offset) * c;
      to.z -= (aim * 1.18 - offset) * s;
      p.lerpVectors(from, to, u);
      p.y += 4.905 * flight * flight * u * (1 - u);
    } else {
      if (result === null) {
        result = Math.abs(offset - aim * 1.18) < 0.47;
        if (result) {
          score++;
          sfx(566, 0.16, 0.19, 884);
          verdict('接到了！　傳回去', 'win');
        } else {
          miss.copy(to);
          miss.x += (aim * 1.18 - offset) * c;
          miss.z -= (aim * 1.18 - offset) * s;
          sfx(161, 0.14, 0.13, 53);
          verdict('擦身而過　下一球再試', 'miss');
        }
        $('points').textContent = score + ' 次接住';
      }
      if (result) {
        const v = clamp((after - 0.23) / 0.89, 0, 1);
        p.lerpVectors(to, from, v);
        p.y += 4.905 * 0.89 * 0.89 * v * (1 - v);
      } else {
        const v = clamp(after - 0.23, 0, 0.57);
        p.copy(miss);
        p.x += s * after * 1.85;
        p.z += c * after * 1.85;
        p.y =
          0.188 + Math.max(0, miss.y - 0.188 - 4.4 * after - 4.905 * after * after) + 4.905 * v * (0.57 - v);
      }
      if (after >= 1.13) {
        if (round >= 5) {
          finish('catch', score);
          return;
        }
        next();
      }
    }
    last = t;
    model.rotation.x += dt * 6.37;
    shadow.position.set(p.x, 0.082, p.z);
  }
  function render() {
    const shoulder = clamp(camera.aspect * 0.82, 0.31, 1.08) + 0.08 * offset;
    camera.position.set(x + s * 3.35 + c * shoulder, 2.39, z + c * 3.35 - s * shoulder);
    camera.lookAt(x - s * 1.49 + c * shoulder * 0.4, 1.036, z - c * 1.49 - s * shoulder * 0.4);
    camera.fov = Math.max(52, (360 / PI) * Math.atan(0.583 / camera.aspect));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function stop() {
    partner.root.position.copy(saved);
    partner.root.rotation.y = heading;
    for (const key of keys) key.onclick = null;
    bar.hidden = true;
    $('perform').hidden = false;
    model.rotation.set(0, 0, 0);
  }
  model.visible = shadow.visible = true;
  bar.hidden = false;
  $('perform').hidden = true;
  $('gameName').textContent = '和' + names[crew.id] + '傳球';
  for (const key of keys) key.onclick = () => select(Number(key.dataset.lane));
  next();
  select(0);
  step(0);
  return { select, render, step, stop };
}
