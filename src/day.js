import { elevator } from './elevator.js';
import { studyRoom } from './study.js';
import { marketLife } from './marketLife.js';

// Short playable sequences share the main render loop, camera, keyboard and pause state.
export function campusDay(api) {
  const { $, hero, player, state, menu, clearKeys, view, hidden, route, beacon } = api;
  const hud = $('dayHud'),
    bar = $('dayButtons');
  let current = null,
    bindings = {},
    saved;
  function status(title, detail) {
    if ($('dayTitle').textContent !== title) $('dayTitle').textContent = title;
    if ($('dayDetail').textContent !== detail) $('dayDetail').textContent = detail;
  }
  function buttons(actions) {
    bar.replaceChildren();
    bindings = {};
    for (const [key, title, act] of actions) {
      const b = document.createElement('button');
      const k = document.createElement('kbd');
      k.textContent = key === 'Escape' ? 'Esc' : key.slice(-1);
      b.append(k, title);
      b.dataset.key = key;
      bindings[key] = b.onclick = () => {
        if (!state.paused && current) act();
      };
      bar.append(b);
    }
  }
  function start(mode) {
    if (current) return;
    menu();
    saved = {
      x: player.x,
      z: player.z,
      yaw: player.yaw,
      view: state.view,
      camYaw: state.camYaw,
      pitch: state.pitch,
    };
    current = mode;
    state.activity = mode.type;
    Object.assign(player, { vx: 0, vz: 0, vy: 0, y: 0 });
    $('hud').hidden = true;
    hud.hidden = false;
    hero.root.visible = false;
    mode.enter();
  }
  function stop(land) {
    if (!current) return;
    current.dispose?.();
    current = null;
    state.activity = null;
    hud.hidden = true;
    bindings = {};
    hero.root.visible = true;
    hero.shadow.visible = true;
    Object.assign(player, { x: saved.x, z: saved.z, yaw: saved.yaw, vx: 0, vz: 0, vy: 0, y: 0 });
    Object.assign(state, { view: saved.view, camYaw: saved.camYaw, pitch: saved.pitch });
    hero.pose(0.016, 0, 0, api.time());
    hero.root.position.set(player.x, api.floorY() + 0.047, player.z);
    hero.root.rotation.y = player.yaw;
    menu();
    clearKeys();
    $('hud').hidden = hidden();
    land?.();
    route();
  }
  const context = { ...api, start, stop, buttons, status };
  const lift = elevator(context),
    study = studyRoom(context),
    market = marketLife(context);
  return {
    lift,
    study,
    market,
    get type() {
      return current?.type;
    },
    step(dt) {
      current?.step(dt);
    },
    render() {
      if (!current) return false;
      beacon.visible = false;
      current.render();
      view.camera.updateMatrixWorld();
      return true;
    },
    rotate(x, y) {
      current?.rotate?.(x, y);
    },
    control(code) {
      bindings[code]?.();
    },
  };
}
