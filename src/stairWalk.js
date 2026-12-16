import { atStair, projectStair, stairHeight } from './stairs.js';
import { hit, distance } from './nav.js';
import { clamp } from './kit.js';

// Both manual and guided climbs feed the regular walking controller.
// No player coordinates are assigned by the guide.
export function stairWalk({ player: p, state, walls, changeLevel, clearKeys, toast }) {
  let guide = null;
  const current = () => !state.driving && atStair(p.x, p.z, state.level);
  const stop = () => {
    guide = null;
  };
  function begin(k) {
    const { u, v } = projectStair(k, p.x, p.z);
    const from = state.level === 1 ? -1 : 1;
    const x = (from * k.width) / 4,
      turn = k.run + k.pad * 0.51;
    const path = [];
    if (v < -0.18) {
      if (Math.abs(u - x) > 0.31) path.push(k.point(x, Math.min(-0.65, v)));
      path.push(k.point(x, 0));
    }
    if (v < turn - 0.1) path.push(k.point(x, turn));
    path.push(k.point(-x, turn), k.point(-x, -0.83));
    guide = { path, k, from, age: 0 };
    clearKeys();
  }
  function action() {
    if (state.driving || state.race || state.overview) return;
    if (guide) return ['停止帶路', stop];
    const k = atStair(p.x, p.z, state.level, 2.65);
    if (!k) return;
    const { u, v } = projectStair(k, p.x, p.z);
    // Check a clear line from the player to the correct side of the newel.
    if (v < 0) {
      const x = ((state.level === 1 ? -1 : 1) * k.width) / 4;
      if (v > -0.39 && Math.abs(x - u) > 0.48) return;
      for (let j = 1; j <= 6; j++) {
        const q = k.point(u + ((x - u) * j) / 6, Math.min(-0.65, v));
        if (hit(walls(), q.x, q.z, 0.323)) return;
      }
    }
    return [state.level === 1 ? '走樓梯上 2F' : '走樓梯下 1F', () => begin(k)];
  }
  function steer(dt, forward, side) {
    if (!guide) return;
    if (Math.abs(forward) + Math.abs(side) > 0.12) {
      stop();
      return;
    }
    const { path, k, from } = guide;
    let target = path[0];
    const dist = distance(p, target);
    if (dist < 0.078) {
      path.shift();
      guide.age = 0;
      if (!path.length) {
        stop();
        p.vx = p.vz = 0;
        state.pitch = -0.088;
        toast(k.b.name + '　' + state.level + 'F　' + (state.level === 1 ? '一樓門廳' : '二樓走廊'));
        return { forward: 0, side: 0 };
      }
      target = path[0];
    }
    guide.age += dt;
    if (guide.age > 6.1) {
      stop();
      toast('可自行移動，或再按一次帶路');
      return;
    }
    const yaw = Math.atan2(p.x - target.x, p.z - target.z);
    const delta = Math.atan2(Math.sin(yaw - state.camYaw), Math.cos(yaw - state.camYaw));
    state.camYaw += clamp(delta, -3.7 * dt, 3.7 * dt);
    const tilt =
      path.length === 2 ? -0.15 : path.length === 1 && dist < 1.35 ? -0.1 : from < 0 ? 0.063 : -0.54;
    state.pitch += (tilt - state.pitch) * (1 - Math.exp(-dt * 5));
    const speed = Math.abs(delta) > 0.32 ? 0 : clamp(dist * 4.4, 0, 1.95) / 3.8;
    const diff = yaw - state.camYaw;
    return { forward: speed * Math.cos(diff), side: -speed * Math.sin(diff) };
  }
  function update() {
    const k = current();
    if (!k) return;
    const { u, v } = projectStair(k, p.x, p.z);
    if (v > k.run) {
      const next = u > 0 ? 2 : 1;
      if (next !== state.level) changeLevel(k, next);
    }
  }
  function height() {
    const k = current();
    return k ? stairHeight(k, p.x, p.z) - (state.level - 1) * k.h : 0;
  }
  return {
    current,
    action,
    steer,
    update,
    stop,
    height,
    get active() {
      return !!guide;
    },
  };
}
