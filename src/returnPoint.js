import { laneAt } from './lanes.js';
import { floors, currentCode } from './plans.js';
import { hit } from './nav.js';

// One local, reusable location. Keep the previous boot's point available until the player chooses it.
// Only save after a successful draw, never in a car, timed activity, jump or between walls.
export function returnPoint({
  player,
  state,
  blocks,
  placeAt,
  roomAt,
  life,
  load,
  save,
  button,
  visit,
  travel,
}) {
  const key = 'walkpoint-v1';
  const prior = load(key, null);
  let elapsed = 0,
    last = prior;
  function resolve(p) {
    if (!p || typeof p !== 'object') return;
    if (p.code) {
      const f = floors.find((f) => f.b.id === p.building && f.i === p.floor);
      const r = f?.rooms.find((r) => r.code === currentCode(p.code));
      if (r) return { name: f.b.name + ' ' + r.code, go: () => travel(f, r) };
    } else if ([p.x, p.z, p.yaw].every(Number.isFinite) && !hit(blocks, p.x, p.z, 0.34)) {
      const lane = laneAt(p.x, p.z);
      if (lane) return { name: lane.name, go: () => visit([lane.name, p.x, p.z, p.yaw, -0.068, 3]) };
    }
  }
  const target = resolve(prior);
  if (target) {
    button.textContent = '回到上次位置　' + target.name;
    button.hidden = false;
    button.onclick = () => {
      if (!state.race) target.go();
    };
  }
  return function update(dt) {
    if (state.race || state.driving || life.session.type || state.paused || state.overview || player.y > 0.01)
      return;
    elapsed += dt;
    if (elapsed < 1.35) return;
    elapsed = 0;
    const f = placeAt(player)?.levels[state.level];
    const r = roomAt(f, player);
    let p;
    if (r) {
      if (last?.code === r.code && last?.building === f.b.id && last?.floor === f.i) return;
      p = { building: f.b.id, floor: f.i, code: r.code };
    } else if (state.level === 1) {
      const { x, z } = player;
      if (last && !last.code && Math.hypot(last.x - x, last.z - z) < 1.4) return;
      if (!laneAt(x, z) || hit(blocks, x, z, 0.34)) return;
      p = { x, z, yaw: state.camYaw };
    }
    if (p && save(key, p)) last = p;
  };
}
