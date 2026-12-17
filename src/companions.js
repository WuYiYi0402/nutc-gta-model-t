import { V, PI, clamp } from './kit.js';
import { hit, distance } from './nav.js';
import { gardenRise } from './layout.js';

// These names and personalities belong only to the fictional people in the game.
export const names = [
  '小光',
  '安妮',
  '阿泰',
  '小柏',
  '阿凱',
  '小琦',
  '曼曼',
  '采恩',
  '沐沐',
  '大可',
  '小樂',
  '阿誠',
  '晴天',
  '小林',
  '阿南',
  '品妤',
  '小棠',
  '阿廷',
  '小麥',
  '佑佑',
  '安安',
  '阿栗',
  '小宇',
  '芊芊',
  '哲宇',
  '可可',
  '阿傑',
  '小璇',
  '庭安',
  '小艾',
  '阿吉',
  '安琪',
  '小維',
  '小旭',
  '寧寧',
  '阿涵',
  '奕丞',
  '曉安',
  '小佑',
  '小海',
  '阿岑',
  '阿成',
  '嘉嘉',
  '小葉',
  '小芯',
  '松松',
  '小帆',
];
export const defaultFriend = 21;
const face = (a, b) => Math.atan2(a.x - b.x, a.z - b.z);
function turn(model, yaw, dt) {
  const r = model.root.rotation;
  r.y += Math.atan2(Math.sin(yaw - r.y), Math.cos(yaw - r.y)) * (1 - Math.exp(-dt * 11));
}
export function wave(model, time, amount = 1, side = 1) {
  const { arm, elbow } = model.limbs[side];
  const sign = side ? 1 : -1;
  arm.rotation.x = 0.22 * amount;
  arm.rotation.z = sign * 1.22 * amount;
  elbow.rotation.x = 0.17 * amount;
  elbow.rotation.z = sign * (1.46 + 0.48 * Math.sin(time * 10)) * amount;
}

export function companions(api) {
  const { pedestrians, player, blocks, state, hero, car, view, $, onCar, toast } = api;
  const bubble = $('reply');
  const target = V();
  let friend = -1,
    hold = false,
    needsEntry = false,
    greeting = -1,
    waveUntil = 0,
    motion = 0;
  let line = null,
    nextHello = 0;
  const recent = new Map(),
    inRange = new Set();
  const trail = [];
  const actor = (i) => pedestrians[i].p;
  const at = (i) => actor(i).root.position;
  const solid = (x, z) => hit(blocks, x, z, 0.287) || onCar(x, z);
  function clear(a, b, blocked = solid) {
    const n = Math.max(1, Math.ceil(distance(a, b) / 0.24));
    for (let j = 1; j <= n; j++)
      if (blocked(a.x + ((b.x - a.x) * j) / n, a.z + ((b.z - a.z) * j) / n)) return false;
    return true;
  }
  function say(i, text, seconds = 3.1) {
    line = { i, until: api.time() + seconds };
    bubble.textContent = (i < 0 ? '乘客' : names[i]) + '　' + text;
    bubble.hidden = false;
  }
  function near(i, d = 4.3) {
    return i >= 0 && actor(i).root.visible && distance(player, at(i)) < d && clear(player, at(i));
  }
  function closest() {
    let best = -1,
      d = 3.1;
    for (let i = 0; i < pedestrians.length; i++) {
      if (i === friend || !near(i, d)) continue;
      best = i;
      d = distance(player, at(i));
    }
    return best;
  }
  // Screen-space picking ignores background pedestrians and checks the walkable sight line.
  function pick(x, y) {
    const camera = view.camera;
    let best = -1,
      error = Infinity;
    for (let i = 0; i < pedestrians.length; i++) {
      if (!near(i, 6.2)) continue;
      const p = at(i);
      target.set(p.x, p.y + 0.93, p.z).project(camera);
      if (target.z < 0 || target.z > 1) continue;
      const dx = x - ((target.x + 1) * innerWidth) / 2,
        dy = y - ((1 - target.y) * innerHeight) / 2;
      const scale = innerHeight / (Math.tan((camera.fov * PI) / 360) * camera.position.distanceTo(p) * 2);
      const err = (dx / Math.max(22, scale * 0.39)) ** 2 + (dy / Math.max(29, scale)) ** 2;
      if (err <= 1 && err < error) {
        error = err;
        best = i;
      }
    }
    return best;
  }
  let fromCar = false;
  function horn() {
    // Only a pedestrian in front with a clear sight line responds.
    let other = -1,
      range = 18;
    for (let i = 0; i < pedestrians.length; i++) {
      if (i === friend || !actor(i).root.visible) continue;
      const q = at(i),
        d = distance(car, q);
      const ahead = (car.x - q.x) * Math.sin(car.yaw) + (car.z - q.z) * Math.cos(car.yaw);
      if (d >= range || ahead < 0.24 * d || !clear(car, q, (x, z) => hit(blocks, x, z, 0.1))) continue;
      range = d;
      other = i;
    }
    if (other < 0) return;
    greet(other);
    say(
      other,
      Math.abs(car.v) > 8
        ? '慢一點啦！'
        : api.info.met.includes(other)
          ? '是你喔！路上小心。'
          : '嗨！你也剛下課嗎？',
      2.25
    );
  }
  function greet(i) {
    fromCar = state.driving;
    greeting = i;
    recent.set(i, api.time() + 30);
    inRange.add(i);
    nextHello = api.time() + 6;
    waveUntil = api.time() + 2.04;
    say(i, ['嗨！等一下去哪？', '哈囉，好久不見！', '今天也來走走？', '欸，一起逛逛吧！'][i % 4]);
  }
  function place(i) {
    // Search beside the player after a fast travel, floor change or car exit.
    const p = at(i);
    for (const r of [1.45, 1.05, 0.78])
      for (const angle of [1.02, -1.02, 1.63, -1.63, 0, 2.46, -2.46, PI]) {
        const yaw = state.camYaw + angle;
        const x = player.x - r * Math.sin(yaw),
          z = player.z - r * Math.cos(yaw);
        if (!clear(player, { x, z })) continue;
        p.set(x, 0.05 + gardenRise(x, z), z);
        actor(i).root.rotation.y = face(p, player);
        actor(i).root.visible = true;
        return true;
      }
    return false;
  }
  // After a goodbye let the pedestrian stroll away from where we parted.
  function release(i) {
    const p = at(i);
    const yaw = face(player, p);
    for (const d of [10, 6, 3, 1.6, 0.5])
      for (const angle of [0, 0.8, -0.8, 1.57, -1.57, PI]) {
        const u = p.x - d * Math.sin(yaw + angle),
          v = p.z - d * Math.cos(yaw + angle);
        if (!clear(p, { x: u, z: v })) continue;
        Object.assign(pedestrians[i], { x: p.x, z: p.z, u, v, d, offset: 0, still: api.time() });
        return;
      }
  }
  function invite(i) {
    if (!pedestrians[i]) return false;
    if (!near(i, 4.3) && !place(i)) {
      api.menu();
      toast('這裡站不下兩個人，往空曠處走幾步再約吧');
      return false;
    }
    if (friend >= 0 && friend !== i) release(friend);
    friend = i;
    hold = false;
    needsEntry = false;
    motion = 0;
    trail.length = 0;
    greet(i);
    say(i, '走吧！我跟著你。');
    return true;
  }
  function wait() {
    hold = !hold;
    trail.length = 0;
    needsEntry = !hold && (distance(at(friend), player) > 4 || !clear(at(friend), player));
    say(friend, hold ? '好，我在這裡等你。' : '來了！');
  }
  function leave() {
    if (friend < 0) return;
    release(friend);
    if (state.custom?.portrait) {
      state.custom = null;
      api.route();
    }
    greet(friend);
    say(friend, '下次見！');
    friend = -1;
    hold = false;
    trail.length = 0;
    motion = 0;
  }
  function follow(dt) {
    const a = actor(friend),
      p = at(friend);
    if (needsEntry || distance(player, p) > 12 || (trail.length && distance(player, trail.at(-1)) > 4)) {
      trail.length = 0;
      motion = 0;
      needsEntry = !place(friend);
      if (needsEntry) {
        a.root.visible = false;
        return;
      }
    }
    // Follow actual footsteps through corners, taking a parallel line only if the footprint is free.
    if (!trail.length || distance(player, trail.at(-1)) > 0.25) trail.push({ x: player.x, z: player.z });
    while (trail.length > 65) trail.shift();
    const speed = Math.hypot(player.vx, player.vz);
    let goal = trail[0];
    const yaw = player.yaw;
    const beside = state.view === 3 ? 0.79 : 1.13;
    const lead = state.view === 3 ? 1.95 : -0.43,
      angle = state.view === 3 ? state.camYaw : yaw;
    const side = {
      x: player.x - beside * Math.cos(angle) - lead * Math.sin(angle),
      z: player.z + beside * Math.sin(angle) - lead * Math.cos(angle),
    };
    if (distance(p, player) < 5 && clear(player, side) && clear(p, side)) {
      goal = side;
      trail.splice(0, trail.length - 1);
    } else {
      while (trail.length > 1 && (distance(p, goal) < 0.27 || clear(p, trail[1]))) {
        trail.shift();
        goal = trail[0];
      }
      if (!clear(p, goal)) {
        needsEntry = true;
        return;
      }
    }
    const d = distance(p, goal),
      gap = goal === side ? 0.06 : Math.max(0, 1.17 - distance(player, goal));
    const desired = Math.min(10.8, Math.max(0, d - gap) * (speed > 1 ? 5.6 : 4.3));
    motion += clamp(desired - motion, -20 * dt, 15 * dt);
    const step = Math.min(Math.max(0, d - gap), motion * dt);
    if (step > 0.0001) {
      const x = p.x + ((goal.x - p.x) * step) / d,
        z = p.z + ((goal.z - p.z) * step) / d;
      if (!solid(x, z)) {
        p.x = x;
        p.z = z;
      }
    }
    if (d < gap + 0.024) motion = 0;
    p.y = 0.05 + gardenRise(p.x, p.z);
    a.root.visible = true;
    turn(a, motion > 0.36 ? face(p, goal) : speed > 0.5 ? yaw : face(p, player), dt);
    a.pose(dt, motion, 0, api.time());
  }
  function controls(i) {
    return (
      i === friend ||
      (i === greeting &&
        api.time() < waveUntil &&
        state.level === 1 &&
        fromCar === state.driving &&
        !state.overview)
    );
  }
  function update(dt, time, playing) {
    const unavailable =
      playing || api.stair.current() || state.race || state.overview || state.level !== 1 || state.driving;
    if (friend >= 0) {
      const a = actor(friend);
      if (unavailable) {
        a.root.visible = false;
        if (!hold) needsEntry = true;
      } else if (hold) {
        a.root.visible = distance(at(friend), player) < 65;
        if (a.root.visible) {
          a.pose(dt, 0, 0, time);
          if (distance(at(friend), player) < 6) turn(a, face(at(friend), player), dt);
        }
      } else follow(dt);
    }
    if ((unavailable && !(state.driving && fromCar && !state.race)) || (fromCar && !state.driving)) {
      fromCar = false;
      greeting = -1;
      line = null;
      bubble.hidden = true;
      return;
    }
    if (!unavailable && !state.paused) {
      for (const i of api.info.met) {
        if (!Number.isInteger(i) || !pedestrians[i]) continue;
        if (distance(player, at(i)) > 8) inRange.delete(i);
        if (
          i === friend ||
          inRange.has(i) ||
          greeting >= 0 ||
          line ||
          time < nextHello ||
          time < recent.get(i)
        )
          continue;
        if (near(i, 4.65)) {
          greet(i);
          break;
        }
      }
    }
    if (greeting >= 0 && time < waveUntil) {
      const a = actor(greeting);
      if (friend !== greeting) a.pose(dt, 0, 0, time);
      turn(a, face(at(greeting), fromCar ? car : player), dt);
      const u = Math.min(1, (waveUntil - time) * 4, (2.04 + time - waveUntil) * 4);
      wave(a, time, u);
      if (!fromCar) wave(hero, time + 0.28, u, 0);
    } else greeting = -1;
    if (line && line.until <= time) line = null;
    bubble.hidden = !line;
  }
  function project() {
    if (!line || line.i < 0 || state.paused) return;
    const pos = at(line.i);
    target.set(pos.x, pos.y + 2.09, pos.z).project(view.camera);
    const inView = target.z < 1 && target.z > 0 && Math.abs(target.x) < 1 && Math.abs(target.y) < 1;
    const w = Math.min(120, innerWidth * 0.4);
    bubble.style.left =
      (inView ? clamp(((target.x + 1) * innerWidth) / 2, w, innerWidth - w) : innerWidth / 2) + 'px';
    bubble.style.top =
      (inView
        ? clamp(((1 - target.y) * innerHeight) / 2, innerHeight * 0.28, innerHeight * 0.665)
        : innerHeight * 0.38) + 'px';
  }
  return {
    horn,
    controls,
    update,
    project,
    invite,
    wait,
    leave,
    greet,
    near,
    closest,
    pick,
    say,
    get id() {
      return friend;
    },
    get waiting() {
      return hold;
    },
    get model() {
      return friend < 0 ? null : actor(friend);
    },
  };
}
