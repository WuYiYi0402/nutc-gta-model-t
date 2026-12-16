import { entryViews } from './approaches.js';
import { stairways, stairStop } from './stairs.js';
import { stairWalk } from './stairWalk.js';
import { entryStops, entryArrival } from './entryWalk.js';
import { groundArrival, groundStops } from './groundStops.js';
import { courtyardBackdrop } from './corridors.js';
import { returnPoint } from './returnPoint.js';
import { stopsOnFoot } from './lanes.js';
import { crossings } from './streetPlan.js';
import { campusLife } from './life.js';
import { schools, floors, floorText, destinationFor } from './plans.js';
import { directory } from './directory.js';
import { T, PI, TAU, V, clamp, bake, group, box, mat, ring, cyl } from './kit.js';
import { makeWorld } from './world.js';
import { makeScene } from './scene.js';
import { createFleet, vehicles } from './fleet.js';
import { garage } from './garage.js';
import { person, brake } from './actors.js';
import { checkpoint, splitTime } from './lap.js';
import { gardenRise, libraryPlan, buildings, initial, goals, circuit, bounds, roads } from './layout.js';
import { navigator as createNav, distance, hit, maps, locationAt } from './nav.js';
import { audioEngine } from './audio.js';

const $ = (id) => document.getElementById(id),
  world = $('world');
const mixAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const approach = (a, b, d) => a + clamp(b - a, -d, d);
const save = (k, v) => {
  try {
    localStorage.setItem('nutc-v2-' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('nutc-v2-' + k)) ?? d;
  } catch {
    return d;
  }
};
let toastUntil = 0;
function toast(message, roomArrival = false) {
  $('toast').classList.toggle('roomArrival', roomArrival);
  $('toast').textContent = message;
  $('toast').classList.add('show');
  toastUntil = performance.now() + 2350;
}
function boot() {
  const view = makeScene(world),
    { scene, camera } = view;
  const campus = makeWorld(3),
    { blocks } = campus,
    nav = createNav(blocks, () => (state.driving ? null : car));
  scene.add(campus.root);
  const galleries = [schools.zk, schools.zs].map((b) => courtyardBackdrop(campus.root, b));
  for (const { parts } of galleries) for (const { ring } of parts) bake(ring);
  const raceGate = checkpoint(scene);
  const hero = person(),
    auto = createFleet(scene);
  scene.add(hero.root, auto.root);
  camera.rotation.order = 'YXZ';
  const player = {},
    car = {},
    keys = new Set(),
    sound = audioEngine();
  const map = maps($('compass'), $('mapView'));
  const state = {
    level: 1,
    index: clamp(load('tour', 0), 0, 5),
    custom: null,
    path: [],
    camYaw: 0,
    pitch: 0.017,
    driving: false,
    view: 0,
    phase: 0,
    paused: false,
    muted: true,
  };
  const schoolList = Object.values(schools);
  const landscaping = [
    '花園廣場',
    '校園行道樹、圍牆與機車棚',
    '校內鋪面、側門與場館步道',
    '中商廣場與校內道路植栽',
  ]
    .map((name) => campus.root.getObjectByName(name))
    .filter(Boolean);
  const exteriors = buildings.map(([name]) => campus.root.getObjectByName(name)).filter(Boolean);
  let upper = null,
    life;
  const directoryView = directory(menu, travel);
  function placeAt(p) {
    if (upper) return upper.f.b;
    if (state.level !== 1) return schools.zs;
    if (state.driving) return;
    return schoolList.find((b) => {
      const dx = p.x - b.x,
        dz = p.z - b.z;
      if (b.id === 'chang' && Math.abs(dx) < 18 && (dz < -5.5 || dz > 11.5)) return false;
      if (b.id === 'info' && dx >= -31.75 && dx <= -1.82 && dz >= -28.76 && dz < 0) return true;
      return Math.abs(dx) < b.w / 2 && Math.abs(dz) < b.d / 2;
    });
  }
  function roomAt(f, p) {
    if (!f) return;
    return f.rooms.find((r) => {
      const dx = p.x - f.b.x - r.centerX,
        dz = p.z - f.b.z - r.centerZ;
      return Math.abs(dx) < (r.cos ? r.w : r.d) * 0.5 && Math.abs(dz) < (r.cos ? r.d : r.w) * 0.5;
    });
  }
  const stair = stairWalk({
    player,
    state,
    clearKeys,
    toast,
    walls: () => walls(),
    changeLevel(k, next) {
      leaveUpper();
      if (next === 2) {
        const model = campus.obtain(k.b.levels[2]);
        if (k.b.id !== 'zs') upper = model;
        model.g.visible = true;
      }
      state.level = next;
      lastRoute = null;
      miniTimer = 0;
      if (!stair.active) toast(k.b.name + '　往 ' + next + 'F');
      if (next === 1) route();
    },
  });
  function leaveUpper() {
    if (upper) {
      upper.g.visible = false;
      upper = null;
    }
    campus.root.visible = true;
    hero.root.visible = true;
  }
  function hallwayView(f, r, door) {
    const { sin, cos } = r;
    const normal = (door.x - r.x) * sin + (door.z - r.z) * cos;
    const clear = (x, z) =>
      !hit(walls(), x + f.b.x, z + f.b.z, 0.354) && !roomAt(f, { x: x + f.b.x, z: z + f.b.z });
    // Aim through the doorway and check the entire approach, including the frame.
    const outward = door.x * cos - door.z * sin < 0 ? -1 : 1;
    // Start far enough back to frame the sign and surrounding passage.
    // A narrow first-floor lobby still needs the closer fallback.
    for (const depth of f.i === 1 ? [2.016, 1.55, normal] : [normal])
      for (const factor of [1.51, 1.16, 0.87, 0.52, 0.26])
        for (const side of [outward, -outward]) {
          const offset = side * factor * depth;
          const dx = door.x + cos * offset + (depth - normal) * sin,
            dz = door.z - sin * offset + (depth - normal) * cos;
          let ok = true;
          for (let j = 0; j <= 24; j++) {
            const t = j / 24;
            if (
              !clear(
                dx - (cos * offset + sin * (depth - 0.02)) * t,
                dz - (-sin * offset + cos * (depth - 0.02)) * t
              )
            ) {
              ok = false;
              break;
            }
          }
          if (ok) return [dx, dz, r.yaw + Math.atan2(offset, depth + 0.03)];
        }
    return [door.x, door.z, r.yaw];
  }
  function travel(f, r, fromHall = false, entry = 0) {
    if (state.race) return;
    leaveUpper();
    if (state.driving) {
      state.driving = false;
      car.v = 0;
      updateHelp();
    }
    if (f.b.id === 'zs' && f.i >= 2 && f.i <= 9) campus.obtain(f);
    state.level = f.i;
    const b = f.b;
    if (f.i !== 1 && b.id !== 'zs') {
      upper = campus.obtain(f);
      upper.g.visible = true;
      if (f.i < 0) {
        scene.add(upper.g);
        campus.root.visible = false;
      }
    }
    const door = r?.doors[entry];
    const [x, z, yaw] = r
      ? fromHall
        ? hallwayView(f, r, door)
        : [door.x, door.z, r.yaw]
      : b.id === 'zs' && f.i >= 10
        ? [0, 16.65, -PI / 2]
        : f.point;
    Object.assign(player, { x: b.x + x, z: b.z + z, yaw, vx: 0, vz: 0, vy: 0, y: 0 });
    Object.assign(state, {
      camYaw: yaw,
      pitch: r
        ? fromHall
          ? f.i === 1
            ? 0.069
            : (door.x - r.x) * r.sin + (door.z - r.z) * r.cos < 1.36
              ? 0.179
              : 0.038
          : f.i <= 1
            ? -0.043
            : (door.x - r.x) * r.sin + (door.z - r.z) * r.cos < 1.36
              ? 0.212
              : 0.101
        : b.id === 'gym' && f.i === 1
          ? 0.114
          : -0.045,
      view: 3,
    });
    focusTimer = 0;
    zoom = 1;
    miniTimer = 0;
    lastRoute = null;
    menu();
    route();
    sfx(730, 0.15, 0.12, 890);
    toast(b.name + '　' + floorText(f.i) + '　' + (r ? r.code : f.desc), !!r && f.i !== 1);
  }
  let time = 0,
    steer = 0,
    focusTimer = 0,
    zoom = 1,
    hidden = false,
    lastRoute = null,
    miniTimer = 0,
    low = false;
  const stick = { x: 0, y: 0 };
  const active = () => (state.driving ? car : player);
  const canEnter = () => state.level === 1 && distance(player, car) < 5.6;
  const sfx = (...args) => {
    if (!state.muted) sound.tone(...args);
  };
  const pedestrians = [
    [-7.6, 1, -7.6, -11],
    [-2.16, 32.44, 24.66, 32.44],
    [-52.41, 32.52, -17.39, 32.52],
    [-42.66, 5.04, -22.48, 5.04],
    [4.19, 27.2, 4.19, 4.53],
    [-17.53, 6.68, -17.53, 26.78],
    [10.54, 28.63, 21, 28.63],
    [7.2, -12, 7.2, 1],
    [1.91, -16, 1.91, -59],
    [-2.33, -75, -2.33, -39],
    [-31, -54, -31, -12],
    [29, -11, 29, -48],
    [-33, -72, 27, -72],
    [53, -64, 134, -64],
    [35, -7, 35, -50],
    [-41, -133, -41, -68],
    [42, -145, 84, -145],
    [139, -113, 139, -80],
    [-96, -107, -46, -107],
    [36, -175, 80, -175],
    [-22, -27.3, 25, -27.3],
    [-2.88, 3.4, -2.88, -13.9],
  ].map(([x, z, u, v], i) => {
    const p = person(false);
    scene.add(p.root);
    return {
      p,
      x,
      z,
      u,
      v,
      d: Math.hypot(u - x, v - z),
      speed: 0.87 + (i % 4) * 0.17,
      offset: (i * 0.367 + 0.15) % 1,
    };
  });
  function updatePeople(dt) {
    for (const [i, person] of pedestrians.entries()) {
      if (life?.phone.crew.controls(i)) {
        person.still = (person.still || 0) + dt;
        continue;
      }
      const { p, x, z, u, v, d, speed, offset } = person;
      const t = (((time - (person.still || 0)) * speed) / d + offset) % 2,
        k = t > 1 ? 2 - t : t;
      p.root.position.set(x + (u - x) * k, 0.05, z + (v - z) * k);
      const dist = distance(p.root.position, active());
      if (dist < 1.58) {
        const shift = (1 - Math.max(0.001, dist) / 1.58) * (state.driving ? 1.94 : 1.075);
        p.root.position.x += (shift * (v - z)) / d;
        p.root.position.z -= (shift * (u - x)) / d;
      }
      p.root.visible = dist < 86 && !(dist < 7 && life?.session.type === 'catch');
      if (!p.root.visible) continue;
      p.root.rotation.y = Math.atan2(x - u, z - v) + (t > 1 ? PI : 0);
      p.root.position.y += gardenRise(p.root.position.x, p.root.position.z);
      p.pose(dt, speed, 0, time);
    }
  }
  const beacon = group(scene);
  const objective = new T.MeshBasicMaterial({
    color: 0xffcf27,
    transparent: true,
    opacity: 0.88,
    side: T.DoubleSide,
    depthWrite: false,
  });
  ring(beacon, 0, 0.124, 0, 3.3, 0.16, objective, 64);
  ring(beacon, 0, 0.126, 0, 2.98, 0.046, objective, 64);
  const lightCurtain = new T.MeshBasicMaterial({
    color: 0xffc627,
    transparent: true,
    opacity: 0.118,
    side: T.DoubleSide,
    depthWrite: false,
  });
  beacon.add(new T.Mesh(new T.CylinderGeometry(3.3, 3.3, 0.31, 60, 1, true), lightCurtain));
  beacon.children[2].position.y = 0.2;
  const lamp = new T.SpotLight(0xffedbd, 95, 33, 0.47, 0.55, 1.45);
  lamp.position.set(0, 0.76, -2.22);
  lamp.target.position.set(0, 0.05, -14);
  auto.root.add(lamp, lamp.target);
  lamp.visible = false;
  const indoorLight = new T.PointLight(0xfff7dc, 0, 18, 1.3);
  scene.add(indoorLight);
  const groundGlow = new T.PointLight(0xffc972, 56, 16, 1.65);
  groundGlow.position.set(0, 5.5, 2.6);
  scene.add(groundGlow);
  groundGlow.visible = false;

  const glowTex = document.createElement('canvas');
  glowTex.width = glowTex.height = 128;
  const brush = glowTex.getContext('2d'),
    gradient = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [offset, color] of [
    [0, '#fff4c6ee'],
    [0.15, '#ffd48688'],
    [0.42, '#ffb96539'],
    [1, '#ffb65b00'],
  ])
    gradient.addColorStop(offset, color);
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 128, 128);
  const glowMat = new T.SpriteMaterial({
    map: new T.CanvasTexture(glowTex),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const night = group(scene);
  night.visible = false;
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const light = new T.PointLight(0xffc673, 21, 12, 1.55);
      light.position.set(s * 25.6 - 5, 5.54, -25 - i * 30);
      const glow = new T.Sprite(glowMat);
      glow.scale.set(5.3, 4.2, 1);
      glow.position.copy(light.position);
      night.add(glow, light);
    }
  const streetLamp = new T.PointLight(0xffcd90, 58, 24, 1.47);
  streetLamp.position.set(-3, 7.5, 16);
  night.add(streetLamp);
  function updateHelp() {
    const hints = state.driving
      ? [
          ['W A S D', '駕駛'],
          ['Space', '手煞車'],
          ['E', auto.type.horn],
          ['F', '下車'],
          ['C', '視角'],
          ['M', '地圖'],
        ]
      : [
          ['W A S D', '移動'],
          ['Shift', '奔跑'],
          ['Space', '跳躍'],
          ['F', '上車'],
          ['K', '車庫'],
          ['G', '室內導覽'],
          ['M', '地圖'],
        ];
    $('keys').innerHTML = hints
      .map(
        ([a, b]) =>
          (a === 'F' ? '<div class="rideHint">' : '<div>') +
          a
            .split(' ')
            .map((c) => '<kbd>' + c + '</kbd>')
            .join('') +
          b +
          '</div>'
      )
      .join('');
    $('speed').hidden = !state.driving;
    $('horn').hidden = !state.driving;
    $('horn').textContent = auto.type.horn;
    $('ride').innerHTML = '<kbd>F</kbd>' + auto.type.action;
    $('garage').hidden = !!state.race;
    $('enter').textContent = state.driving ? '下車' : auto.type.id === 'car' ? '上車' : auto.type.action;
    $('jump').textContent = state.driving ? '煞車' : '跳';
    $('fast').textContent = state.driving ? '加速' : '跑';
  }
  function reset() {
    stair.stop();
    leaveUpper();
    state.level = 1;
    const wasRacing = !!state.race;
    state.race = null;
    raceGate(null);
    $('chrono').hidden = true;
    Object.assign(player, { x: initial.x, z: initial.z, y: 0, vy: 0, yaw: 0, vx: 0, vz: 0 });
    Object.assign(car, { x: initial.cx, z: initial.cz, yaw: initial.cyaw, v: 0 });
    Object.assign(state, { driving: false, camYaw: -0.068, pitch: 0.017, view: 0 });
    focusTimer = 0;
    steer = 0;
    zoom = 1;
    lastRoute = null;
    hero.root.visible = true;
    updateHelp();
    if (wasRacing || state.rideGoal) route();
  }
  reset();
  function raceStart() {
    life?.phone.jobs.cancel(true);
    auto.select('car');
    reset();
    state.custom = null;
    Object.assign(car, { x: 0, z: roads.raceFront, yaw: PI / 2, v: 0 });
    Object.assign(state, { driving: true, camYaw: PI / 2, pitch: -0.186, race: { stage: 0, elapsed: -3 } });
    hero.root.visible = false;
    updateHelp();
    $('chrono').hidden = false;
    menu();
    route();
    toast('跟著黃線，依序通過 9 道拱門');
  }
  function route() {
    if (state.race) {
      const { stage } = state.race;
      state.goal = circuit[stage];
      raceGate(stage);
      beacon.visible = false;
      $('questName').textContent = '環校計時賽';
      $('count').textContent = stage + ' / ' + circuit.length;
      $('dest').textContent = state.goal.name;
      lastRoute = null;
      updatePath();
      return;
    }
    state.goal = state.rideGoal
      ? state.driving
        ? state.rideGoal
        : { x: car.x, z: car.z, name: '跑車', fare: true, step: state.rideGoal.step }
      : (state.custom ?? goals[state.index]);
    const t = state.goal;
    $('questName').textContent = state.custom?.errand ? '球隊補給' : state.custom ? '自訂導航' : '校園巡禮';
    $('count').textContent = state.custom?.errand
      ? state.custom.errand === 1
        ? '1 / 2'
        : '2 / 2'
      : state.index + ' / ' + goals.length;
    if (t?.fare || t?.portrait) {
      $('questName').textContent = t.fare ? '順路載一程' : '雙人合照';
      $('count').textContent = t.fare ? t.step + ' / 2' : (life?.phone?.album.count() ?? 0) + ' / 4';
    }
    $('dest').textContent = t ? '前往' + t.name : '全站完成';
    $('metres').textContent = t ? '' : '再挑戰';
    beacon.visible = !!t;
    beacon.scale.setScalar(t?.fare ? 1.49 : t?.portrait ? 0.68 : t?.errand ? 0.42 : 1);
    if (t) beacon.position.set(t.x, 0, t.z);
    lastRoute = null;
    updatePath();
  }
  function updatePath() {
    const p = active();
    if (!lastRoute || distance(lastRoute, p) > 1.7) {
      if (state.race) {
        const t = state.goal;
        state.path = [p];
        if (t.corner && distance(t, p) > distance(t, t.corner) + 1) state.path.push(t.corner);
        state.path.push(t);
      } else if (state.goal?.fare && state.driving) {
        const t = state.goal;
        state.path = [p];
        if (t.corner && p.x > t.corner.x + 4 && p.z > 4) state.path.push(t.corner);
        else if (!t.corner && p.x < -178 && p.z < 4) state.path.push({ x: roads.west, z: roads.raceFront });
        state.path.push(t);
      } else if (state.goal?.errand && !state.driving) {
        // Keep the walking directions on the crossing opposite the shop.
        const out = state.goal.z > 27;
        const guides = (out ? [6.96, 27.78] : [27.78, 6.96])
          .filter((z) => (out ? z > p.z + 0.3 : z < p.z - 0.3))
          .map((z) => ({ x: crossings[2], z }));
        state.path = [p];
        for (const end of [...guides, state.goal]) {
          const segment = nav.path(state.path.at(-1), end);
          state.path.push(...segment.slice(1));
        }
      } else state.path = nav.path(p, state.goal);
      lastRoute = { x: p.x, z: p.z };
    }
  }
  function advance() {
    if (state.race) {
      if (++state.race.stage < circuit.length) {
        sfx(640, 0.21, 0.13, 920);
        route();
        return;
      }
      const elapsed = state.race.elapsed,
        record = elapsed < load('best', Infinity);
      if (record) save('best', elapsed);
      state.race = null;
      raceGate(null);
      $('chrono').hidden = true;
      car.v = 0;
      toast((record ? '刷新紀錄！' : '完賽！') + '  ' + splitTime(elapsed));
      if (!state.muted) sound.win();
      route();
      return;
    }
    if (state.goal?.fare || state.custom?.portrait || state.custom?.errand) return;
    if (state.custom) {
      toast('已抵達自訂標記');
      state.custom = null;
    } else {
      state.index++;
      save('tour', state.index);
      toast(state.index === 5 ? '校園巡禮完成！  5 / 5' : state.goal.name + '  ✓  ' + state.index + ' / 5');
    }
    if (!state.muted) sound.win();
    route();
  }
  route();
  function carLocal(x, z) {
    const a = x - car.x,
      b = z - car.z,
      c = Math.cos(car.yaw),
      s = Math.sin(car.yaw);
    return [a * c - b * s, a * s + b * c];
  }
  function onCar(x, z) {
    const [a, b] = carLocal(x, z);
    return Math.abs(a) < auto.type.halfWidth && Math.abs(b) < auto.type.halfLength;
  }
  function deploy(v) {
    const gate = needsGate(v);
    menu();
    if (gate) reset();
    if (state.driving) state.driving = false;
    auto.select(v.id);
    car.v = 0;
    steer = 0;
    player.y = player.vy = 0;
    stair.stop();
    interact();
    route();
    toast(v.name + '　' + (gate ? '三民路正門　' : '') + 'E ' + v.horn + '　F 下車');
  }
  function needsGate(v) {
    return (!state.driving && !canEnter()) || carHits(car.x, car.z, car.yaw, v);
  }
  function openGarage() {
    if (state.race || state.rideGoal || life.phone.jobs.locked) return toast('請先完成或取消比賽、接送');
    if (Math.abs(car.v) > 0.5) return toast('停穩後就能換車');
    if (state.overview || life.session.type) return;
    garage({
      show: life.show,
      choose: deploy,
      current: auto.type.id,
      relocate: needsGate,
      paint: auto.type.id === 'car' && (state.driving || canEnter()) ? life.customize : null,
    });
  }
  function interact() {
    if (life.phone.jobs.locked) return;
    if (state.race) {
      toast('按 M 選擇結束計時賽，再下車');
      return;
    }
    if (state.driving) {
      if (Math.abs(car.v) > 1.4) {
        toast('請先煞車再下車');
        return;
      }
      const c = Math.cos(car.yaw),
        s = Math.sin(car.yaw);
      for (const [a, b] of [
        ...(auto.type.id === 'car'
          ? []
          : [
              [-1.08, 0],
              [1.08, 0],
            ]),
        [-1.79, 0],
        [1.79, 0],
        [-1.82, 1.5],
        [1.82, 1.5],
        [0, 3.14],
        [0, -3.14],
      ]) {
        const x = car.x + a * c + b * s,
          z = car.z - a * s + b * c;
        if (hit(blocks, x, z, 0.34)) continue;
        Object.assign(player, { x, z, y: 0, vy: 0, vx: 0, vz: 0, yaw: car.yaw });
        car.v = 0;
        state.driving = false;
        lastRoute = null;
        hero.root.visible = true;
        state.pitch = -0.085;
        state.view = 0;
        zoom = 1;
        updateHelp();
        if (state.rideGoal) route();
        sfx(148, 0.13, 0.24, 57);
        return;
      }
      toast('車旁空間不足，請移到空曠處');
      return;
    }
    if (!canEnter()) {
      toast('靠近' + auto.type.name + '按 F，或按 K 選車');
      return;
    }
    state.view = Math.min(2, state.view);
    state.driving = true;
    lastRoute = null;
    state.camYaw = car.yaw;
    state.pitch = -0.186;
    state.view = 0;
    zoom = 1;
    focusTimer = 0;
    hero.root.visible = false;
    updateHelp();
    if (state.rideGoal) route();
    sfx(76, 0.42, 0.18, 141);
  }
  function jump() {
    if (!state.driving && !stair.current() && !stair.active && player.y <= 0.001) {
      player.vy = 5.63;
      sfx(178, 0.11, 0.097, 330);
    }
  }
  function day() {
    state.phase = (state.phase + 1) % 3;
    night.visible = state.phase === 2;
    view.lighting(state.phase);
    lamp.visible = state.phase !== 0;
    groundGlow.visible = state.phase !== 0;
    $('clock').querySelector('b').textContent = ['15:30', '17:50', '20:15'][state.phase];
    $('clock')
      .querySelector('use')
      .setAttribute('href', state.phase === 2 ? '#moon' : '#sun');
    toast(['午後', '黃昏', '夜晚'][state.phase]);
  }
  function audio() {
    state.muted = !state.muted;
    sound.on(!state.muted);
    $('audio')
      .querySelector('use')
      .setAttribute('href', state.muted ? '#mute' : '#sound');
    $('audio').title = state.muted ? '開啟音效 (B)' : '關閉音效 (B)';
    $('audio').setAttribute('aria-label', $('audio').title);
    toast(state.muted ? '音效已關閉' : '音效已開啟');
  }
  function changeCamera() {
    state.view = (state.view + 1) % (state.driving ? 3 : 4);
    zoom = 1;
    state.pitch = (state.driving ? [-0.186, -0.31, -0.038] : [0.017, -0.223, -0.047, 0])[state.view];
    state.camYaw = active().yaw;
    focusTimer = 0;
    $('camOpt').textContent = '視角・' + ['跟隨', '高位', '近距', '第一人稱'][state.view];
    toast($('camOpt').textContent);
  }
  function clearKeys() {
    keys.clear();
    stick.x = stick.y = 0;
    drag = null;
    $('pad').firstElementChild.style.transform = '';
  }
  function snap() {
    return { ...state, p: active(), car };
  }
  const viewpoints = [
    ['三民路正門', -1.25, 18.4, -0.068, 0.017],
    ['正門望向育才街', 0, 2.13, PI, 0.214, 3],
    ['育才街口望向正門', 0.4, 28.54, -0.062, 0.137, 3],
    ['三民路候車亭', -56.05, 10.43, 1.127, 0.057, 3],
    ['三民路騎樓', 21.68, 32.51, 1.442, 0.06, 3],
    ['步道左側・資訊館與行政大樓', 0.65, -26.94, 1.428, 0.302, 3],
    ['步道右側・弘業樓與花台', -2.39, -27.32, -1.572, 0.308, 3],
    ['資訊館一樓', -40, -7.88, PI / 2, 0],
    ['行政大樓一樓', -40, -23.7, PI / 2, 0],
    ['花園廣場', -2.75, -25.89, -0.237, -0.025],
    ['中科大樓', -33.8, -72, PI / 2, 0.16],
    ['昌明樓', -1, -60.8, 0, 0.218],
    ['學生活動中心', -63, -106, 0, 0.148],
    ['翰英樓', 42.5, -139, 0, 0.142],
    ['中商大樓入口', 58.44, -181, 0, 0.07],
    ['中商大樓電梯', 54.94, -193.7, PI / 2, -0.06],
    ['圖書館電梯', 69.5, -198.79, 0, -0.06],
    ['弘業樓穿堂', 30.1, -28, -PI / 2, 0.045],
    ['田徑場', 53, -107, -1.22, 0.038],
    ['弘業樓', -4.7, -27.8, -PI / 2, 0.269],
    ['體育館', 67, -0.45, 0, 0.094],
    ['奇秀樓', 120.5, -63, PI, 0.091],
    ['宿舍前', 128, -116, -1.846, 0.113],
    ['女生宿舍', 149, -120, -PI / 2, 0.05],
    ['男生宿舍', 144, -59, -PI / 2, 0.05],
    ['中技大樓', 184, -116, -PI / 2, 0.258],
    ...stopsOnFoot,
    ...entryStops.map(entryArrival),
    ...groundStops.map((spot) => groundArrival(schools, spot)),
    ...entryViews.map(([, ...spot]) => spot),
    ...stairways.map((k) => stairStop(k)),
  ];
  for (const [name] of viewpoints) $('visit').add(new Option(name, name));
  $('visit').onchange = () => {
    visit(viewpoints[$('visit').selectedIndex - 1]);
    $('visit').selectedIndex = 0;
  };
  function visit(spot) {
    if (state.race || !spot) return;
    const [name, x, z, yaw, pitch, view = 0] = spot;
    reset();
    Object.assign(player, { x, z, yaw });
    Object.assign(state, { camYaw: yaw, pitch, view });
    menu();
    route();
    miniTimer = 0;
    toast(name);
  }
  function mapPanel() {
    map.big(snap());
    $('stops').replaceChildren();
    const racing = !!state.race;
    $('visit').hidden = racing;
    $('rooms').hidden = racing;
    $('tourHeading').textContent = racing ? '環校計時賽' : '校園巡禮';
    $('race').textContent = racing ? '結束計時賽' : '開始環校計時賽';
    $('restart').hidden = racing;
    $('mapTip').textContent =
      state.level !== 1 ? '按 E 選樓或 G 前往其他空間' : racing ? '依序穿越檢查點' : '點選地圖設定標記';
    $('mapView').style.cursor = racing ? 'default' : 'crosshair';
    const record = load('best', 0);
    $('record').textContent = record ? '最佳紀錄　' + splitTime(record) : '駕駛跑車穿越 9 道拱門';
    if (racing) {
      circuit.forEach((t, i) => {
        const step = document.createElement('div');
        step.textContent = '0' + (i + 1) + '　' + t.name;
        step.className = 'step ' + (i === state.race.stage ? 'active' : i < state.race.stage ? 'done' : '');
        $('stops').append(step);
      });
      $('routeHint').textContent = '沿外圍道路繞行一圈，回到正門。';
      $('returnRoute').hidden = true;
      return;
    }
    goals.forEach((t, i) => {
      const btn = document.createElement('button');
      btn.innerHTML = '<i>' + (i < state.index ? '✓' : '0' + (i + 1)) + '</i>' + t.name;
      btn.className = i === state.index ? 'active' : i < state.index ? 'done' : '';
      btn.onclick = () => {
        state.custom = i === state.index ? null : { ...t };
        route();
        menu();
        toast('導航至' + t.name);
      };
      $('stops').append(btn);
    });
    $('routeHint').textContent = state.rideGoal
      ? '接送中 ・ ' + state.goal.name
      : state.custom
        ? '導航中 ・ ' + state.custom.name
        : (state.goal?.desc ?? '五站皆已完成，可自由探索或重新挑戰。');
    $('returnRoute').hidden = !state.custom;
  }
  const floorY = () => (upper ? upper.f.y : (state.level - 1) * libraryPlan.step);
  const walls = () => (upper ? upper.blocks : state.level === 1 ? blocks : campus.levels[state.level].blocks);
  function inLibrary(p) {
    return Math.abs(p.x - libraryPlan.x) < 22.55 && Math.abs(p.z - libraryPlan.z) < 28.03;
  }

  function liftBank() {
    if (state.driving) return '';
    const here = placeAt(player);
    if (here && here.id !== 'zs') return 'building';
    if (!inLibrary(player)) return '';
    const x = player.x - libraryPlan.x,
      z = player.z - libraryPlan.z,
      level = state.level;
    if ((level === 1 || level >= 10) && Math.abs(x - (level === 1 ? 2 : 0)) <= 4.35 && z >= 13.3 && z <= 19.7)
      return 'library';
    if (level === 1 && x < -9 && Math.abs(z) > 15.5) return z < 0 ? 'north' : 'west';
    if (level >= 10) return 'library';
    if (level > 1 && level < 10) return x > 0 ? 'east' : 'west';
    return '';
  }
  const nearLift = () => !!liftBank();
  function chooseFloor(i) {
    const bank = liftBank(),
      isLib = bank === 'library',
      s = bank === 'east' && i !== 1 ? 1 : -1;
    if (!bank || (i !== 1 && i >= 10 !== isLib)) return;
    if (i >= 2 && i <= 9) campus.obtain(schools.zs.levels[i]);
    state.level = i;
    Object.assign(player, {
      x: libraryPlan.x + (isLib ? (i === 1 ? 2 : 0) : s * 12.56),
      z: libraryPlan.z + (isLib ? 16.65 : 21.8),
      vx: 0,
      vz: 0,
      vy: 0,
      y: 0,
      yaw: isLib ? (i === 1 ? PI / 2 : -PI / 2) : -s * 1.13,
    });
    Object.assign(state, { camYaw: player.yaw, pitch: -0.066, view: state.view === 3 ? 3 : 0 });
    menu();
    miniTimer = 0;
    lastRoute = null;
    sfx(730, 0.147, 0.17, 890);
    toast(i + 'F　' + libraryPlan.floors[i - 1]);
  }
  function liftMenu() {
    if (!nearLift()) return;
    $('floors').replaceChildren();
    const bank = liftBank();
    if (bank === 'building') {
      const b = placeAt(player);
      $('liftHeading').textContent = 'SANMIN　/　FLOORS';
      $('liftTitle').textContent = b.name;
      $('liftTip').textContent = '樓層可直接切換。按 G 可搜尋教室門牌。室內尺寸與家具為推估。';
      for (const f of Object.values(b.levels).sort((x, y) => y.i - x.i)) {
        const btn = document.createElement('button');
        btn.innerHTML = '<b>' + floorText(f.i) + '</b><span>' + f.desc + '</span>';
        btn.disabled = f.i === state.level;
        btn.onclick = () => travel(f);
        $('floors').append(btn);
      }
      menu('lift');
      return;
    }
    $('liftHeading').textContent = 'ZHONGSHANG　/　ELEVATOR';
    const isLib = bank === 'library';
    $('liftTitle').textContent = isLib ? '圖書館專用電梯' : '中商大樓教學區';
    $('liftTip').textContent = isLib
      ? '前往教學區請回一樓，出館後至穿堂搭乘教學區電梯。'
      : '前往圖書館高樓層請回一樓，進館後轉乘專用電梯。';
    for (const i of isLib ? [12, 11, 10, 1] : [9, 8, 7, 6, 5, 4, 3, 2, 1]) {
      const btn = document.createElement('button');
      btn.innerHTML = '<b>' + i + 'F</b><span>' + libraryPlan.floors[i - 1] + '</span>';
      btn.disabled = state.level === i;
      btn.onclick = () => chooseFloor(i);
      $('floors').append(btn);
    }
    menu('lift');
  }
  $('lift').onclick = liftMenu;
  function menu(which = '') {
    if (which) stair.stop();
    life?.closePreview();
    clearKeys();
    state.paused = !!which;
    $('modal').hidden = !which;
    $('handset').hidden = which !== 'phone';
    if (which === 'phone') $('hud').hidden = true;
    else if (!state.overview && !life?.session.type) $('hud').hidden = hidden;
    $('lifePane').hidden = which !== 'life';
    $('chalkPane').hidden = which !== 'chalk';
    $('liftPane').hidden = which !== 'lift';
    $('pausePane').hidden = which !== 'pause';
    $('returnPoint').disabled = !!state.race;
    $('breakPane').hidden = which !== 'break';
    $('mapPane').hidden = which !== 'map';
    directoryView(which === 'directory');
    $('camOpt').textContent = '視角・' + ['跟隨', '高位', '近距', '第一人稱'][state.view];
    if (which === 'map') mapPanel();
    if (!state.muted) sound.pause(!!which);
    if (!which) world.focus({ preventScroll: true });
  }
  const openMap = () => menu('map');
  const orbit = { yaw: 0.38, tilt: 0.897, zoom: 1, x: 14, z: -91 };
  const base = box(scene, bounds.x, -3.28, bounds.z, bounds.w, 6.5, bounds.d, 0x6c8585);
  base.visible = false;
  function overview(on) {
    menu();
    state.overview = on;
    if (upper) {
      upper.g.visible = !on;
      campus.root.visible = on || state.level > 0;
      if (upper.f.i < 0) hero.root.visible = !on && state.view !== 3;
    }
    clearKeys();
    $('orbit').hidden = !on;
    $('vantage').selectedIndex = 0;
    $('orbit').classList.remove('local');
    $('hud').hidden = on || hidden;
    campus.ground.visible = campus.city.visible = !on;
    if (!state.muted) sound.pause(on);
    base.visible = on;
    indoorLight.intensity = 0;
    view.planMode(on);
    view.lighting(on ? 0 : state.phase);
    if (on) life?.update(0, time);
    if (on) scene.fog.density = 0.00069;
    night.visible = !on && state.phase === 2;
    groundGlow.visible = lamp.visible = !on && state.phase !== 0;
    beacon.visible = !on && !state.race && !!state.goal;
    raceGate(on ? null : state.race?.stage);
    if (on) {
      for (const { all } of galleries) all.visible = false;
      for (const ob of [...exteriors, ...landscaping]) ob.visible = true;
      for (const [f, model] of campus.storeys) model.g.visible = f.i === 1 || f.b.id === 'zs';
      for (let i = 2; i <= 11; i++) if (campus.levels[i]) campus.levels[i].g.visible = true;
      Object.assign(orbit, { local: false, yaw: 0.38, tilt: 0.897, zoom: 1, x: 14, z: -91 });
      updatePeople(0);
    }
  }
  // Camera stations along the axes used in the public campus photo guide.
  function vantage(index) {
    if (!index) return overview(true);
    const [x, z, y, yaw, tilt, fov, focus] = [
      [-39.8, -33.36, 29.75, -PI / 2, 0.427, 39, 2],
      [8.54, -38.4, 23.2, 0.143, 0.215, 43, 10],
      [117.7, -145.6, 43, 0.626, 0.225, 48, 23],
      [51.6, -100.5, 14.55, -1.56, 0.114, 47, 8.6],
      [0, 19, 76, 0, PI / 2, 60, 0],
    ][index - 1];
    const d = (y - focus) / Math.sin(tilt);
    Object.assign(orbit, {
      local: true,
      focus,
      yaw,
      tilt,
      zoom: d / 540,
      x: x - Math.sin(yaw) * d * Math.cos(tilt),
      z: z - Math.cos(yaw) * d * Math.cos(tilt),
      fov,
    });
    $('vantage').selectedIndex = index;
    $('orbit').classList.add('local');
    view.planMode(false);
    campus.ground.visible = campus.city.visible = true;
    base.visible = false;
    scene.fog.density = 0.00388;
  }
  $('vantage').onchange = () => {
    vantage($('vantage').selectedIndex);
    world.focus({ preventScroll: true });
  };
  function orbitView(dt) {
    const c = Math.cos(orbit.yaw),
      s = Math.sin(orbit.yaw);
    const speed = dt * orbit.zoom * (orbit.local ? 124 : 67);
    const F = (input('KeyW', 'ArrowUp') - input('KeyS', 'ArrowDown')) * speed;
    const R = (input('KeyD', 'ArrowRight') - input('KeyA', 'ArrowLeft')) * speed;
    orbit.x = clamp(orbit.x + c * R - s * F, -190, 220);
    orbit.z = clamp(orbit.z - s * R - c * F, -263, 25);
    const d = 540 * orbit.zoom * Math.max(1, 1.31 / camera.aspect);
    const flat = d * Math.cos(orbit.tilt);
    camera.position.set(
      orbit.x + s * flat,
      (orbit.local ? orbit.focus : 9) + d * Math.sin(orbit.tilt),
      orbit.z + c * flat
    );
    camera.fov = orbit.local ? orbit.fov : 49;
    camera.near = orbit.local ? 0.19 : d * 0.04;
    camera.far = Math.max(1350, d + 480);
    camera.updateProjectionMatrix();
    camera.lookAt(orbit.x, orbit.local ? orbit.focus : 2, orbit.z);
    view.draw(time, orbit.local ? orbit.x : 18, orbit.local ? orbit.z : -90);
  }
  $('birds').onclick = $('fromMap').onclick = () => overview(true);
  $('back').onclick = () => overview(false);
  $('near').onclick = () =>
    (orbit.zoom = clamp(orbit.zoom * 0.76, orbit.local ? 0.031 : 0.17, orbit.local ? 0.54 : 1.68));
  $('away').onclick = () =>
    (orbit.zoom = clamp(orbit.zoom * 1.25, orbit.local ? 0.031 : 0.17, orbit.local ? 0.54 : 1.68));

  $('mapView').onclick = (e) => {
    if (state.race) return;
    const rect = e.target.getBoundingClientRect();
    const p = nav.snap(map.coords((e.clientX - rect.x) / rect.width, (e.clientY - rect.y) / rect.height));
    state.custom = { ...p, name: '自訂標記' };
    route();
    mapPanel();
  };
  $('returnRoute').onclick = () => {
    state.custom = null;
    route();
    mapPanel();
  };
  $('race').onclick = () => {
    if (state.race) {
      reset();
      menu();
      toast('已結束計時賽');
    } else raceStart();
  };
  $('restart').onclick = () => {
    state.index = 0;
    save('tour', 0);
    state.custom = null;
    reset();
    route();
    menu();
    toast('校園巡禮重新開始');
  };
  $('menu').onclick = () => menu('pause');
  $('mini').onclick = $('atlas').onclick = $('quest').onclick = openMap;
  document.querySelectorAll('.close').forEach((el) => (el.onclick = () => menu()));
  $('modal').onclick = (e) => {
    if (e.target === $('modal')) menu();
  };
  $('clock').onclick = day;
  $('audio').onclick = audio;
  $('ride').onclick = interact;
  function quality(reduced) {
    low = reduced;
    view.setScale(low ? 0.72 : 1);
    $('quality').textContent = low ? '畫質・流暢' : '畫質・高';
  }
  if (load('reduced', false)) quality(true);
  $('quality').onclick = () => {
    quality(!low);
    save('reduced', low);
  };
  $('reset').onclick = () => {
    reset();
    menu();
    toast('已回到三民路正門');
  };
  $('camOpt').onclick = () => {
    changeCamera();
    menu();
  };
  const actions = {
    KeyN: () => life.phone.home(),
    KeyQ: () => life.interact(),
    KeyJ: () => life.hub(),
    KeyP: () => life.photo(),
    KeyF: interact,
    KeyK: openGarage,
    KeyE: () => {
      if (nearLift()) return liftMenu();
      if (state.driving) {
        if (state.muted) audio();
        if (!life.phone.jobs.horn() && !state.race) life.phone.crew.horn();
        if (auto.horn(sfx)) return;
        sfx(332, 0.45, 0.2, 332, 0, 'triangle');
        sfx(415, 0.42, 0.18, 415, 0, 'triangle');
      }
    },
    Space: jump,
    KeyT: day,
    KeyC: changeCamera,
    KeyB: audio,
    KeyR: () => {
      reset();
      toast('已回到三民路正門');
    },
    KeyH: () => {
      hidden = !hidden;
      $('hud').hidden = hidden;
    },
    KeyV: () => overview(true),
    KeyM: openMap,
    KeyG: () => {
      if (!state.race) menu('directory');
    },
    Escape: () => menu('pause'),
  };
  $('horn').onclick = actions.KeyE;
  $('garage').onclick = openGarage;
  window.addEventListener('keydown', (e) => {
    if (suspended || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target === $('find') && e.code !== 'Escape') return;
    if (e.target === $('vantage') && e.code.startsWith('Arrow')) return;
    // Leave native checkbox, select and button controls available in the room directory.
    if (state.paused && !$('lifePane').hidden && $('lifePane').dataset.kind === 'garage') {
      if (e.code === 'Space') return;
      if (e.code === 'KeyK' && !e.repeat) {
        menu();
        return;
      }
      if (/^Digit[1-4]$/.test(e.code) && !e.repeat) {
        deploy(vehicles[Number(e.code.at(-1)) - 1]);
        return;
      }
    }
    if (state.paused && !$('directory').hidden && (e.code === 'Space' || e.code.startsWith('Arrow'))) return;
    // The directory focuses a search input during this same keydown. Do not insert the shortcut.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Escape', 'KeyG'].includes(e.code))
      e.preventDefault();
    if (state.paused) {
      if (!e.repeat && e.code === 'KeyN' && !$('handset').hidden) {
        menu();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !$('lifePane').hidden) {
        menu();
        return;
      }
      if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyM')) menu();
      return;
    }

    if (life?.session.type) {
      if (!e.repeat) life.control(e.code);
      return;
    }
    keys.add(e.code);
    if (state.overview) {
      if (!e.repeat && /^Digit[0-5]$/.test(e.code)) vantage(Number(e.code.slice(-1)));
      if (!e.repeat && e.code === 'KeyH') $('orbit').hidden = !$('orbit').hidden;
      if (!e.repeat && ['Escape', 'KeyV', 'KeyM'].includes(e.code)) overview(false);
      return;
    }
    if (!e.repeat) actions[e.code]?.();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', clearKeys);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !state.paused && !state.overview) {
      if (life?.session.type) menu('break');
      else menu('pause');
    }
  });
  let drag = null,
    tap = false;
  world.addEventListener('pointerdown', (e) => {
    tap = false;
    world.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 };
  });
  world.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId || state.paused) return;
    drag.travel += Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    const factor = e.pointerType === 'touch' ? 0.0065 : 0.0045;
    if (life?.session.type) {
      life.session.rotate((e.clientX - drag.x) * factor, (e.clientY - drag.y) * factor);
      drag.x = e.clientX;
      drag.y = e.clientY;
      return;
    }
    if (state.overview) {
      orbit.yaw -= (e.clientX - drag.x) * factor;
      orbit.tilt = clamp(orbit.tilt + (e.clientY - drag.y) * factor, orbit.local ? 0.07 : 0.18, 1.53);
      drag.x = e.clientX;
      drag.y = e.clientY;
      return;
    }
    state.camYaw -= (e.clientX - drag.x) * factor;
    state.pitch = clamp(
      state.pitch - (e.clientY - drag.y) * factor * 0.72,
      -0.94,
      state.view === 3 ? 0.96 : 0.31
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
    focusTimer = 2.27;
  });
  // Open the phone on click, after the native touch click is targeted.
  // Opening on pointerup lets that same tap immediately choose a dialogue response.
  world.addEventListener('pointerup', (e) => {
    tap = e.button === 0 && drag?.id === e.pointerId && drag.travel < 7;
  });
  world.addEventListener('click', (e) => {
    if (tap && !hidden) life.phone.tap(e.clientX, e.clientY);
    tap = false;
  });
  world.onlostpointercapture = () => (drag = null);
  world.oncontextmenu = (e) => e.preventDefault();
  world.onwheel = (e) => {
    if (life?.session.type) return life.session.zoom(e.deltaY);
    if (state.overview)
      orbit.zoom = clamp(
        orbit.zoom * Math.exp(e.deltaY * 0.0016),
        orbit.local ? 0.031 : 0.17,
        orbit.local ? 0.54 : 1.68
      );
    else if (!state.paused) zoom = clamp(zoom + e.deltaY * 0.0011, 0.65, 1.8);
  };
  const pad = $('pad');
  function dragPad(e) {
    const r = pad.getBoundingClientRect(),
      dx = e.clientX - r.x - r.width / 2,
      dy = e.clientY - r.y - r.height / 2;
    const d = Math.max(38, Math.hypot(dx, dy));
    stick.x = dx / d;
    stick.y = -dy / d;
    pad.firstElementChild.style.transform = 'translate(' + stick.x * 37 + 'px,' + -stick.y * 37 + 'px)';
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    dragPad(e);
  };
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) dragPad(e);
  };
  pad.onlostpointercapture = () => {
    stick.x = stick.y = 0;
    pad.firstElementChild.style.transform = '';
  };
  for (const [id, code] of [
    ['fast', 'ShiftLeft'],
    ['jump', 'Space'],
  ]) {
    $(id).onpointerdown = (e) => {
      $(id).setPointerCapture(e.pointerId);
      keys.add(code);
      if (code === 'Space') jump();
    };
    $(id).onlostpointercapture = () => keys.delete(code);
  }
  $('enter').onclick = interact;
  function input(...a) {
    return Number(a.some((k) => keys.has(k)));
  }
  function walk(dt, F, R, fast) {
    const p = player,
      c = Math.cos(state.camYaw),
      s = Math.sin(state.camYaw),
      speed = !stair.active && stair.current() ? (fast ? 3.1 : 2.09) : fast ? life.speed : 3.8;
    const m = speed / Math.max(1, Math.hypot(F, R));
    const ax = (-s * F + c * R) * m,
      az = (-c * F - s * R) * m;
    const accel = dt * (p.y > 0 ? 14 : 31);
    p.vx = approach(p.vx, ax, accel);
    p.vz = approach(p.vz, az, accel);
    p.vy -= dt * 14.9;
    p.y = Math.max(0, p.y + dt * p.vy);
    if (!p.y) p.vy = 0;
    const allowed = (x, z) =>
      !hit(walls(), x, z, 0.316, Math.min(p.y, 0.94)) && (state.level > 1 || !onCar(x, z));
    if (allowed(p.x + p.vx * dt, p.z)) p.x += p.vx * dt;
    else p.vx = 0;
    if (allowed(p.x, p.z + p.vz * dt)) p.z += p.vz * dt;
    else p.vz = 0;
    if (p.y < 0.94 && hit(walls(), p.x, p.z, 0.316, p.y)) {
      p.y = 0.941;
      p.vy = 0;
    }
    const v = Math.hypot(p.vx, p.vz);
    // Face the path the feet actually follow, including slides along walls.
    const lastYaw = p.yaw;
    const reverse = ax * p.vx + az * p.vz < -0.9 * v * Math.hypot(ax, az);
    if (v > 0.05 || reverse) {
      const heading = reverse ? Math.atan2(-ax, -az) : Math.atan2(-p.vx, -p.vz);
      p.yaw = mixAngle(p.yaw, heading, 1 - Math.exp(-dt * (reverse ? 9 : 21)));
    }
    stair.update();
    hero.root.position.set(p.x, floorY() + stair.height() + 0.047 + gardenRise(p.x, p.z) + p.y, p.z);
    hero.root.rotation.y = p.yaw;
    const step = hero.pose(dt, v, p.y, time, (p.yaw - lastYaw) / Math.max(dt, 0.0001));
    hero.shadow.position.y = -p.y;
    sound.tick(v, false, step);
  }
  function carHits(x, z, yaw, vehicle = auto.type) {
    const { radius, axle } = vehicle;
    for (const [, cx, cz, w, d] of buildings)
      if (Math.abs(cx - x) < w / 2 + radius + 0.11 && Math.abs(cz - z) < d / 2 + radius + 0.11) return true;
    for (const k of [-axle, 0, axle])
      if (hit(blocks, x + k * Math.sin(yaw), z + k * Math.cos(yaw), radius)) return true;
    return false;
  }
  function drive(dt, F, R, fast) {
    const hand = keys.has('Space'),
      c = car;
    const v = auto.type;
    if (fast && F >= 0) F = 1;
    if (hand) c.v = approach(c.v, 0, dt * 25);
    else if (F)
      c.v = clamp(
        c.v + F * dt * (c.v * F < 0 ? 19 : fast ? v.accel + 4.4 : v.accel),
        -Math.min(9, v.max * 0.38),
        fast ? v.boost : v.max
      );
    else c.v = approach(c.v, 0, dt * (2.96 + Math.abs(c.v) * 0.067));
    steer = approach(steer, -R, dt * 5.77);
    const angle =
      c.yaw + dt * steer * clamp(c.v * v.turn, -2.04, 2.04) * (hand ? 1.49 : 1) * (1 - Math.abs(c.v) * 0.012);
    const x = c.x - dt * c.v * Math.sin(angle),
      z = c.z - dt * c.v * Math.cos(angle);
    if (carHits(x, z, angle)) {
      if (Math.abs(c.v) > 3) life.phone.jobs.impact();
      if (Math.abs(c.v) > 3) sfx(97, 0.26, 0.31, 36, 0, 'triangle');
      c.v *= -0.11;
    } else Object.assign(c, { x, z, yaw: angle });
    brake.emissiveIntensity = hand || F < 0 ? 2.4 : 0.35;

    $('km').textContent = Math.round(Math.abs(c.v) * 3.6);
    $('gear').textContent = c.v < -0.01 ? 'R' : 'D';
    $('speed').querySelector('i').style.width = Math.min(99, (Math.abs(c.v) * 99) / v.boost) + 0.8 + '%';
    if (!drag && focusTimer <= 0) {
      state.camYaw = mixAngle(state.camYaw, c.yaw, 1 - Math.exp(-dt * 5.6));
      state.pitch += ([-0.186, -0.31, -0.038][state.view] - state.pitch) * (1 - Math.exp(-dt * 2.4));
    }
    sound.tick(Math.abs(c.v), true);
  }
  function simulate(dt) {
    time += dt;
    focusTimer -= dt;
    const inActivity = life.session.type;
    life.step(dt);
    if (inActivity) return;
    const F = clamp(input('KeyW', 'ArrowUp') - input('KeyS', 'ArrowDown') + stick.y, -1, 1);
    const R = clamp(input('KeyD', 'ArrowRight') - input('KeyA', 'ArrowLeft') + stick.x, -1, 1);
    const fast = input('ShiftLeft', 'ShiftRight');
    if (state.race) {
      state.race.elapsed += dt;
      const elapsed = state.race.elapsed;
      $('chrono').textContent = elapsed < 0 ? String(Math.ceil(-elapsed)) : splitTime(elapsed);
      if (elapsed > 0 && elapsed <= dt) {
        toast('出發！');
        sfx(740, 0.22, 0.19, 1180);
      }
      if (elapsed < 0 && Math.floor(elapsed) !== Math.floor(elapsed - dt)) sfx(430, 0.16, 0.15);
    }
    if (state.driving) {
      if (life.phone.jobs.locked) drive(dt, 0, 0, 0);
      else if (!state.race || state.race.elapsed >= 0) drive(dt, F, R, fast);
      else drive(dt, 0, 0, 0);
    } else {
      const guided = stair.steer(dt, F, R);
      walk(dt, guided?.forward ?? F, guided?.side ?? R, fast && !guided);
    }
    auto.root.position.set(car.x, 0.05 + gardenRise(car.x, car.z), car.z);
    auto.root.rotation.y = car.yaw;
    auto.move(dt, car.v, state.driving ? steer : 0, state.driving);
    if (state.race) {
      const goal = state.goal;
      const dx = Math.abs(car.x - goal.x),
        dz = Math.abs(car.z - goal.z);
      const alongX = goal.z === roads.raceFront || goal.z === roads.back;
      if ((alongX ? dx : dz) < 1.2 && (alongX ? dz : dx) < 5.15) advance();
    } else if (state.level === 1 && state.goal && distance(active(), state.goal) < 3.91) advance();
  }
  function positionCamera() {
    const p = active(),
      drive = state.driving,
      idx = state.view;
    let d = (drive ? [7.79, 12.43, 5.49] : [4.83, 8.4, 3.39])[idx] * zoom;
    if (drive && auto.type.id !== 'car') d *= [0.713, 0.82, 0.656][idx];
    let pitch = state.pitch;
    const aspect = camera.aspect;
    const corridor =
      !drive && idx === 3 && state.level > 1 && !['gym', 'male', 'female'].includes(upper?.f.b.id);
    const inLobby = !drive && idx === 3 && state.level === 1 && placeAt(player);
    const climbing = stair.current() || stair.active;
    const fov = climbing
      ? 74 + Math.max(0, 1.25 - aspect) * 28
      : inLobby
        ? 71 + Math.max(0, 1.25 - aspect) * 27
        : corridor
          ? 75 + Math.max(0, 1.25 - aspect) * 32
          : 59 + Math.max(0, 1.35 - aspect) * 19 + (drive ? Math.abs(car.v) * 0.261 : 0);
    if (aspect < 1.1) d *= 1 + (1.1 - aspect) * 0.68;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if ((idx === 3 || climbing) && !drive) {
      camera.position.set(
        player.x,
        floorY() + stair.height() + gardenRise(player.x, player.z) + 1.67 + player.y,
        player.z
      );
      camera.rotation.set(pitch, state.camYaw, 0, 'YXZ');
      camera.updateMatrixWorld();
      hero.root.visible = false;
      auto.root.visible = true;
      return;
    }
    const sn = Math.sin(state.camYaw),
      cs = Math.cos(state.camYaw);
    const targetY = gardenRise(p.x, p.z) + (drive ? 1.46 : 1.81 + player.y * 0.69);
    const yOffset = (drive ? 0.28 : 0.29) - Math.sin(pitch) * d;
    const dx = sn * d * Math.cos(pitch) + (drive ? 0 : 0.259 * cs),
      dz = cs * d * Math.cos(pitch) - (drive ? 0 : 0.259 * sn);
    let end = 1;
    for (const b of walls()) {
      if (b.h < 0.9) continue;
      const u = (b.left - p.x - 0.2) / (dx || 1e-7),
        v = (b.right - p.x + 0.2) / (dx || 1e-7);
      const q = (b.back - p.z - 0.2) / (dz || 1e-7),
        r = (b.front - p.z + 0.2) / (dz || 1e-7);
      const near = Math.max(0, Math.min(u, v), Math.min(q, r)),
        far = Math.min(end, Math.max(u, v), Math.max(q, r));
      if (near <= far && targetY + yOffset * near < b.h + 0.38) end = Math.max(0.06, near - 0.023);
    }
    const underRoof = buildings.some(
      ([, x, z, w, d]) =>
        Math.abs(p.x + end * dx - x) < w / 2 + 1.6 && Math.abs(p.z + end * dz - z) < d / 2 + 1.6
    );
    const high = underRoof ? 3.21 : 11;
    if (yOffset > 0 && underRoof) end = Math.min(end, Math.max(0.06, (high - targetY) / yOffset));
    camera.position.set(
      p.x + dx * end,
      floorY() + clamp(targetY + yOffset * end, 0.47, high),
      p.z + dz * end
    );
    camera.rotation.set(pitch, state.camYaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    hero.root.visible = !drive && end * d > 0.78;
    auto.root.visible = !drive || end * d > 2.54;
  }
  const project = V();
  function tag(el, x, y, z, allowed) {
    if (!allowed) {
      el.hidden = true;
      return;
    }
    project.set(x, y, z).project(camera);
    el.hidden = project.z > 1 || project.z < 0 || Math.abs(project.x) > 0.93 || Math.abs(project.y) > 0.91;
    if (!el.hidden) {
      el.style.left = (project.x + 1) * 50 + '%';
      el.style.top = (1 - project.y) * 50 + '%';
    }
  }
  function updateHud(dt) {
    if (hidden) return;
    life.phone.crew.project();
    const p = active(),
      t = state.goal;
    $('lift').hidden = !nearLift() || !!stair.current() || stair.active;
    if (!$('lift').hidden) {
      const bankName =
        liftBank() === 'building'
          ? placeAt(player).name + '・選樓'
          : liftBank() === 'library'
            ? '圖書館電梯'
            : '教學區電梯';
      if ($('liftLabel').textContent !== bankName) $('liftLabel').textContent = bankName;
    }
    const upstairs = state.level !== 1;
    $('quest').hidden = upstairs;
    tag($('ride'), car.x, 1.965, car.z, !state.driving && canEnter());
    if (t && !upstairs) {
      const dist = distance(t, p);
      $('metres').textContent = Math.round(dist) + ' m';
      tag(
        $('marker'),
        t.x,
        (state.race ? 7.66 : Math.min(6.5, 2.4 + dist * 0.07)) + 0.144 * Math.sin(time * 2.1),
        t.z,
        true
      );
    } else $('marker').hidden = true;
    if (performance.now() > toastUntil) $('toast').classList.remove('show');
    miniTimer -= dt;
    if (miniTimer <= 0) {
      const building = placeAt(p),
        f = building?.levels[state.level],
        room = roomAt(f, p);
      const [loc, en] = f
        ? [building.name + ' ' + floorText(f.i), room ? room.code + ' ' + room.label : f.desc]
        : locationAt(p);
      $('location').textContent = loc;
      $('locEn').textContent = en;
      if (!upstairs) updatePath();
      map.mini({ ...snap(), levelWalls: walls(), floorPlan: f });
      miniTimer = 0.047;
    }
  }
  life = campusLife({
    stair,
    auto,
    openGarage,
    useCar() {
      if (auto.type.id === 'car') return;
      if (carHits(car.x, car.z, car.yaw, vehicles[0])) reset();
      auto.select('car');
      car.v = 0;
      steer = 0;
      updateHelp();
    },
    $,
    hero,
    player,
    state,
    view,
    scene,
    blocks,
    pedestrians,
    onCar,
    reset,
    beacon,
    car,
    hidden: () => hidden,
    toast,
    sfx,
    menu,
    visit,
    route,
    travel,
    day,
    clearKeys,
    load,
    save,
    time: () => time,
    room: () => {
      const f = placeAt(player)?.levels[state.level];
      return f ? { f, r: roomAt(f, player) } : null;
    },
  });
  // The offline comparison opens at a fixed street viewpoint. The player can walk from there.
  const streetViews = new Map([
    ['#street-yucai', ['育才街口', -9.42, 5.1, PI, 0.267, 3]],
    ['#street-cross', ['對街商家', 5, 15.4, -2.947, 0.219, 3]],
    ['#street-gatefront', ['回望正門', 9.73, 29.2, 0.287, 0.124, 3]],
    ['#street-avenue', ['公車停靠區', 61.5, 21.55, 1.943, 0.128, 3]],
    ['#street-arcade', ['三民路騎樓', 27.9, 32.4, 1.682, 0.032, 3]],
  ]);
  if (location.hash === '#street-plan') {
    overview(true);
    vantage(5);
  } else if (streetViews.has(location.hash)) visit(streetViews.get(location.hash));
  // A context reset must not advance the race, teleport the player or continue a pressed key.
  let suspended = false,
    previous = performance.now(),
    warning;
  const recovery = $('recovery');
  world.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    suspended = true;
    // If the browser kills this tab during a reset, the next boot should use fewer resources.
    save('reduced', true);
    clearKeys();
    sound.pause(true);
    recovery.hidden = false;
    recovery.querySelector('span').textContent = '繪圖暫時中斷，正在復原。角色會留在原地。';
    recovery.querySelector('button').hidden = true;
    clearTimeout(warning);
    warning = setTimeout(() => {
      if (!suspended) return;
      recovery.querySelector('span').textContent = '繪圖尚未恢復。可繼續等待，或以流暢畫質從校門重新開始。';
      recovery.querySelector('button').hidden = false;
    }, 8000);
  });
  recovery.querySelector('button').onclick = () => {
    save('reduced', true);
    location.replace(location.href.split('#')[0] + '#gate');
    location.reload();
  };
  world.addEventListener('webglcontextrestored', () => {
    clearTimeout(warning);
    clearKeys();
    quality(true);
    previous = performance.now();
    suspended = false;
    recovery.hidden = true;
    if (!state.muted && !state.paused && !state.overview) sound.pause(false);
    toast('畫面已復原，暫時切換為流暢畫質。');
  });

  const checkpointAfterDraw = returnPoint({
    player,
    state,
    blocks,
    placeAt,
    roomAt,
    life,
    load,
    save,
    button: $('returnPoint'),
    visit,
    travel,
  });
  function frame(now) {
    if (suspended) {
      requestAnimationFrame(frame);
      return;
    }
    let dt = clamp((now - previous) / 1000, 0, 0.085);
    previous = now;
    if (state.overview) {
      for (const { g } of campus.stairs) g.visible = true;
      orbitView(dt);
    } else if (!state.paused) {
      let remaining = dt;
      do {
        const step = Math.min(1 / 90, remaining);
        simulate(step);
        remaining -= step;
      } while (remaining > 0 && !state.paused);
      // Only the galleries with outward-facing windows need the adjacent open grounds.
      const outlook = upper && ['hong', 'han', 'info', 'chang', 'qi'].includes(upper.f.b.id);
      for (const ob of landscaping)
        ob.visible =
          state.level === 1 ||
          (outlook &&
            (ob.name === '校內鋪面、側門與場館步道' ||
              (upper.f.i >= 3 && ob.name !== '校園行道樹、圍牆與機車棚')));
      for (const ob of exteriors)
        ob.visible = !upper || upper.f.b.id === 'gym' || !ob.name.startsWith(upper.f.b.name);
      const here = placeAt(active());
      for (const { b, parts, first, all } of galleries) {
        all.visible = here === b && state.level >= first && state.level <= 9;
        if (all.visible) for (const { i, ring } of parts) ring.visible = i !== state.level;
      }
      const indoors = !!here,
        insideGym = here?.id === 'gym' && state.level > 0;
      const inStair = stair.current();
      const overlooksLobby =
        state.level === 2 &&
        campus.stairs.some(({ k }) => k.b === here && Math.hypot(k.X - player.x, k.Z - player.z) < 7);
      for (const { k, g } of campus.stairs)
        g.visible =
          (state.level === 1 || (state.level === 2 && here === k.b)) &&
          distance(active(), { x: k.X, z: k.Z }) < 65;
      for (const [f, model] of campus.storeys) {
        if (f.i === 1)
          model.g.visible =
            (state.level === 1 || insideGym || inStair?.b === f.b || (overlooksLobby && here === f.b)) &&
            distance(active(), f.b) < Math.max(f.b.d, f.b.w) * 0.55 + 46;
        else if (f.b.id !== 'zs') model.g.visible = upper === model;
      }
      for (let i = 2; i <= 11; i++)
        if (campus.levels[i])
          campus.levels[i].g.visible =
            here === schools.zs &&
            (i === state.level || (i >= 10 && (Math.abs(state.level - i) <= 1 || i === 11)));
      beacon.visible = state.level === 1 && !state.race && !!state.goal;
      if (indoors) {
        const light = state.phase === 2 ? 1.24 : 0.72;
        indoorLight.position.set(
          active().x,
          floorY() +
            stair.height() +
            gardenRise(active().x, active().z) +
            (insideGym && !inStair ? 6.12 : 3.24),
          active().z
        );
        indoorLight.intensity = light * (insideGym ? 48 : 14);
      } else indoorLight.intensity = 0;
      updatePeople(dt);
      life.update(dt, time);
      if (!life.session.render()) {
        positionCamera();
        updateHud(dt);
      }
      view.draw(time, active().x, active().z);
      if (!suspended) checkpointAfterDraw(dt);
    }
    requestAnimationFrame(frame);
  }
  frame(previous);
  if (location.hash === '#activities') life.hub();
  if (location.hash === '#phone') life.phone.home();
  const destination = location.hash.slice(1);
  if (destination === 'garage') openGarage();
  else if (destination.startsWith('ride-')) {
    const v = vehicles.find((v) => v.id === destination.slice(5));
    if (v) deploy(v);
  } else if (destination.startsWith('approach-')) {
    const stop = entryViews.find(([key]) => key === destination.slice(9));
    if (stop) visit(stop.slice(1));
  } else if (destination.startsWith('stairs-')) {
    const k = stairways.find((k) => k.key === destination.slice(7));
    if (k) visit(stairStop(k));
  } else if (destination.startsWith('entry-')) {
    const stop = entryStops.find(([key]) => key === destination.slice(6));
    if (stop) visit(entryArrival(stop));
  } else if (destination.startsWith('ground-')) {
    const start = groundStops.find(([, code]) => code === destination.slice(7));
    if (start) visit(groundArrival(schools, start));
  } else if (/^(room|hall)-/.test(destination)) {
    const code = destination.slice(5).toUpperCase();
    const target = destinationFor(code);
    if (target) travel(target.f, target.r, destination.startsWith('hall-'));
  } else if (/^walk-\d+$/.test(destination)) visit(stopsOnFoot[+destination.slice(5) - 1]);
  $('boot').remove();
  if (__TEST__)
    window.inspectGame = {
      Raycaster: T.Raycaster,
      destinationFor,
      state,
      life,
      campus,
      stair,
      stairways,
      schools,
      floors,
      travel,
      walls,
      placeAt,
      roomAt,
      player,
      car,
      hero,
      nav,
      blocks,
      view,
      menu,
      interact,
      reset,
      simulate,
      updatePeople,
      pedestrians,
      raceStart,
      keys,
      snap,
      route,
      carHits,
      auto,
    };
}
try {
  boot();
} catch (error) {
  console.error(error);
  $('boot').querySelector('span').textContent = '無法啟動 3D 場景。請確認瀏覽器已開啟 WebGL 2 與硬體加速。';
}
