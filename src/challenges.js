import { passingGame } from './pass.js';
import { T, PI, TAU, V, clamp, group, mesh, ball, blob } from './kit.js';
import { track } from './layout.js';
import { person } from './actors.js';

// Centre of the far hoop in sportsHall, including the support's offset from the baseline.
const hoop = V(67, 3.097, -31.5 - 16.55 + 2.124);
const spots = [
  [0, 4.6, 0.52],
  [-2.85, 4.34, 0.68],
  [3.33, 4.17, 0.39],
  [-2, 5.9, 0.61],
  [0, 6.75, 0.74],
];
const ease = (t) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};
const laneRadius = track.r + 1.7;
const circuit = 2 * track.straight + TAU * laneRadius;
const seconds = (t) => t.toFixed(2) + ' 秒';

function lane(progress, radius) {
  const h = track.straight / 2;
  let d = progress * (4 * h + TAU * radius);
  let x,
    z,
    heading = 0;
  if (d < 2 * h) {
    x = d - h;
    z = -radius;
  } else if ((d -= 2 * h) < PI * radius) {
    heading = d / radius;
    x = h + radius * Math.sin(heading);
    z = -radius * Math.cos(heading);
  } else if ((d -= PI * radius) < 2 * h) {
    heading = PI;
    x = h - d;
    z = radius;
  } else {
    heading = PI + (d - 2 * h) / radius;
    x = -h + radius * Math.sin(heading);
    z = -radius * Math.cos(heading);
  }
  return { x: x + track.x, z: z + track.z, yaw: -PI / 2 - heading };
}
export const startLine = lane(0, laneRadius);

function basketball(scene) {
  const model = group(scene);
  ball(model, 0, 0, 0, 0.12, 0.12, 0.12, 0xef6d21, 28);
  for (const [x, y] of [
    [PI / 2, 0],
    [0, PI / 2],
    [0, 0],
  ]) {
    const stripe = mesh(model, new T.TorusGeometry(0.119, 0.003, 5, 44), 0x342019);
    stripe.rotation.set(x, y, 0);
  }
  for (const s of [-1, 1]) {
    const arc = Array.from({ length: 41 }, (_, i) => {
      const a = (TAU * i) / 41,
        x = s * (0.52 + 0.21 * Math.cos(2 * a)),
        r = Math.sqrt(1 - x * x);
      return V(x, r * Math.sin(a), r * Math.cos(a)).multiplyScalar(0.12);
    });
    mesh(model, new T.TubeGeometry(new T.CatmullRomCurve3(arc, true), 56, 0.0029, 5, true), 0x342019);
  }
  const shadow = blob(scene, 0, 0, 0.45, 0.45, 0.72, 0.076);
  model.visible = shadow.visible = false;
  return { model, shadow };
}

function plantedPose(actor, y, flex) {
  actor.rig.position.set(0, y - 0.899, 0);
  for (const { hip, knee, ankle, foot } of actor.limbs) {
    hip.position.z = 0;
    hip.rotation.set(flex, 0, 0);
    knee.rotation.x = -flex * 2;
    ankle.rotation.set(flex, 0, 0);
    foot.rotation.x = 0;
  }
}
export function sit(actor, time) {
  actor.blink(time);
  plantedPose(actor, 0.67, 0);
  actor.chest.rotation.set(-0.077, 0, 0);
  actor.head.rotation.set(0.06, 0.16 * Math.sin(time * 0.75), 0);
  for (const { s, hip, knee, ankle, arm, elbow } of actor.limbs) {
    hip.rotation.x = 1.13;
    knee.rotation.x = -0.94;
    ankle.rotation.x = -0.19;
    arm.rotation.set(0.13, 0, -s * 0.11);
    elbow.rotation.set(1.04, 0, -s * 0.15);
  }
}
function shootingPose(actor, lift, release) {
  const bend = 0.54 - 0.44 * lift;
  plantedPose(actor, 0.111 + 0.777 * Math.cos(bend), bend);
  actor.chest.rotation.set(-0.12 + 0.11 * lift, 0, 0);
  actor.head.rotation.set(0.34 - 0.16 * lift, 0, 0);
  for (const { s, arm, elbow } of actor.limbs) {
    const follow = s === 1 ? 1 : 1 - 0.57 * release;
    arm.rotation.set(0.72 + 1.51 * lift * follow, 0, -s * 0.29, 'YXZ');
    elbow.rotation.set(1.48 - 1.2 * lift * follow, 0, -s * 0.24);
  }
}
const hand = V();
function inHands(actor, out) {
  actor.root.updateMatrixWorld(true);
  out.set(0, 0, 0);
  for (const { elbow } of actor.limbs) out.add(hand.set(0, -0.345, -0.056).applyMatrix4(elbow.matrixWorld));
  out.multiplyScalar(0.5);
  out.y += 0.044;
  out.x -= Math.sin(actor.root.rotation.y) * 0.05;
  out.z -= Math.cos(actor.root.rotation.y) * 0.05;
}

export function challenges({
  $,
  hero,
  player,
  state,
  scene,
  view,
  sfx,
  closeHands,
  finish,
  refresh,
  clearKeys,
  hidden,
}) {
  const { camera } = view;
  const { model, shadow } = basketball(scene);
  const rival = person(false);
  scene.add(rival.root);
  rival.root.visible = false;
  rival.root.scale.setScalar(0.995);
  const velocity = V(),
    offset = V();
  const pointer = $('power').querySelector('i');
  let type = '',
    back,
    game,
    spot,
    angle;

  function verdict(text, outcome = '') {
    $('verdict').textContent = text;
    $('meter').dataset.status = outcome;
  }
  function hud(action, title) {
    $('perform').innerHTML = '<kbd>' + (type === 'rest' ? 'Q' : 'Space') + '</kbd>' + action;
    $('gameName').textContent = title;
  }
  function move(p) {
    Object.assign(player, p, { y: 0, vy: 0, vx: 0, vz: 0 });
    hero.root.position.set(player.x, 0.067, player.z);
    hero.root.rotation.y = player.yaw;
  }
  function begin(id, seat) {
    clearKeys();
    type = id;
    back = { ...player };
    closeHands();
    hero.root.visible = true;
    $('hud').hidden = true;
    $('activityHud').hidden = false;
    $('gameTime').hidden = id !== 'rest';
    $('power').hidden = id === 'rest' || id === 'catch';
    $('perform').disabled = false;
    $('tries').textContent = '';
    game = { t: 0 };
    if (id === 'catch') {
      move({ x: seat.x, z: seat.z, yaw: seat.yaw });
      game.passing = passingGame(
        {
          $,
          hero,
          model,
          shadow,
          camera,
          sfx,
          verdict,
          inHands,
          finish: (id, n) => {
            stop();
            finish(id, n);
          },
        },
        seat
      );
    }
    if (id === 'rest') {
      spot = seat;
      angle = Math.atan2(spot.side, spot.end);
      move({ x: spot.x + Math.sin(angle) * 1.706, z: spot.z + Math.cos(angle) * 1.706, yaw: angle });
      hero.root.position.y = 0.048;
      sit(hero, 0);
      $('points').textContent = '花園廣場';
      hud('起身', '休息一下');
      verdict('拖曳旋轉視角，拍張紀念照');
      game.orbit = angle + PI + 0.44;
      game.tilt = 0.27;
      game.radius = 3.14;
    }
    if (id === 'ball') {
      game.shots = [];
      model.visible = shadow.visible = true;
      prepare();
    }
    if (id === 'run') {
      hud('踩準節奏', '田徑場　／　單圈對決');
      rival.root.visible = true;
      Object.assign(game, {
        progress: 0,
        rival: 0,
        speed: 4.75,
        last: -1,
        combo: 0,
        perfect: 0,
        value: 0,
        t: -2,
      });
      verdict('自動沿跑道前進，指針進綠區時按下');
      game.target = 0.55;
      game.span = 0.16;
      move(startLine);
      run(0);
    }
    refresh();
    render();
  }
  function prepare() {
    const i = game.shots.length,
      [x, z, target] = spots[i];
    const yaw = Math.atan2(x, z);
    move({ x: hoop.x + x, z: hoop.z + z, yaw });
    Object.assign(game, {
      t: 0,
      target,
      span: 0.128 - i * 0.009,
      elapsed: null,
      volley: false,
      scored: false,
      value: 0,
    });
    $('perform').disabled = false;
    $('points').textContent = game.shots.filter(Boolean).length + ' / 5 命中';
    $('tries').innerHTML = spots
      .map(
        (_, k) =>
          '<i class="' + (i === k ? 'next' : k < i ? (game.shots[k] ? 'good' : 'miss') : '') + '"></i>'
      )
      .join('');
    verdict(
      i === 0 ? '指針進綠區時出手' : '第 ' + (i + 1) + ' 球　距離 ' + Math.hypot(x, z).toFixed(1) + ' m'
    );
    hud('投籃', '體育館　／　五球挑戰');
    shootingPose(hero, 0, 0);
    inHands(hero, model.position);
  }
  function launch() {
    // Error from the release window alters horizontal speed, never the score directly.
    const diff = game.error;
    const miss =
      Math.sign(diff) *
      (Math.min(1, Math.abs(diff) / game.span) * 0.049 + Math.max(0, Math.abs(diff) - game.span) * 4.8);
    const p = model.position;
    const seconds = 1.08 + game.shots.length * 0.05;
    velocity.subVectors(hoop, p);
    velocity.x -= Math.sin(player.yaw) * miss;
    velocity.z -= Math.cos(player.yaw) * miss;
    velocity.multiplyScalar(1 / seconds);
    velocity.y += 9.81 * seconds * 0.5;
    game.volley = true;
    sfx(242, 0.15, 0.06, 103);
  }
  function bounce(dt) {
    const p = model.position,
      old = p.y;
    p.addScaledVector(velocity, dt);
    p.y -= 0.5 * 9.81 * dt * dt;
    velocity.y -= 9.81 * dt;
    model.rotation.x -= dt * 8;
    if (
      p.z < hoop.z - 0.172 &&
      p.z > hoop.z - 0.44 &&
      Math.abs(p.x - hoop.x) < 0.99 &&
      p.y > 2.945 &&
      p.y < 4.18 &&
      velocity.z < 0
    ) {
      p.z = hoop.z - 0.172;
      velocity.z *= -0.61;
      sfx(108, 0.16, 0.15, 58);
    }
    const r = Math.hypot(p.x - hoop.x, p.z - hoop.z);
    if (Math.abs(p.y - hoop.y) < 0.15 && r > 0.001) {
      offset.subVectors(p, hoop);
      offset.x *= 1 - 0.232 / r;
      offset.z *= 1 - 0.232 / r;
      const sep = offset.length();
      if (sep < 0.137 && sep > 0.00001) {
        offset.multiplyScalar(1 / sep);
        const v = velocity.dot(offset);
        p.addScaledVector(offset, 0.137 - sep);
        if (v < 0) {
          velocity.addScaledVector(offset, -1.62 * v);
          sfx(510, 0.12, 0.1, 208);
        }
      }
    }
    if (!game.scored && old >= hoop.y && p.y < hoop.y && r < 0.16 && velocity.y < 0) {
      game.scored = true;
      velocity.x *= 0.24;
      velocity.z *= 0.24;
      verdict(Math.abs(game.error) < 0.03 ? '空心入網！' : '進球！', 'win');
      $('points').textContent = game.shots.filter(Boolean).length + 1 + ' / 5 命中';
      $('tries').querySelector('.next').className = 'good';
      sfx(648, 0.21, 0.14, 820);
      sfx(866, 0.24, 0.11, 1024, 0.1);
    }
    if (p.y < 0.19) {
      p.y = 0.19;
      velocity.y *= -0.58;
      velocity.x *= 0.72;
      velocity.z *= 0.72;
      if (velocity.y > 0.7) sfx(127, 0.13, 0.12, 56);
      if (!game.scored) verdict(game.error < 0 ? '力道不足' : '力道太強', 'miss');
    }
  }
  function shoot(dt) {
    if (game.elapsed === null) {
      game.value = 0.5 - 0.5 * Math.cos(game.t * (2.65 + 0.195 * game.shots.length));
      shootingPose(hero, 0, 0);
      inHands(hero, model.position);
      return;
    }
    game.elapsed += dt;
    const t = game.elapsed;
    shootingPose(hero, ease(t / 0.245) * (1 - ease((t - 0.56) / 0.53)), ease((t - 0.24) / 0.23));
    if (!game.volley) {
      inHands(hero, model.position);
      if (t >= 0.245) launch();
    } else bounce(dt);
    if (t > 2.48) {
      game.shots.push(game.scored);
      if (game.shots.length === 5) {
        const made = game.shots.filter(Boolean).length;
        stop();
        finish('ball', made);
      } else prepare();
    }
  }
  function run(dt) {
    const t = Math.max(game.t, 0);
    if (t > 0) {
      game.speed = Math.max(4.75, game.speed - dt * 1.26);
      game.progress = Math.min(1, game.progress + (game.speed * dt) / circuit);
      game.rival = Math.min(1, t / 30.5);
    }
    const cycle = t / 1.23;
    const beat = Math.floor(cycle);
    game.value = cycle - beat;
    if (beat > game.last + 1) {
      game.combo = 0;
      game.last = beat - 1;
      verdict('漏了一拍，跟上下一次', 'miss');
    }
    const pos = lane(game.progress, laneRadius),
      other = lane(game.rival, laneRadius + 2.45);
    const turn = dt > 0 ? clamp((pos.yaw - player.yaw) / dt, -0.52, 0.52) : 0;
    move(pos);
    hero.root.position.y = 0.046;
    if (hero.pose(dt, t > 0 ? game.speed : 0, 0, t, turn) && t > 0) sfx(144, 0.076, 0.071, 49, 0, 'triangle');
    rival.root.position.set(other.x, 0.046, other.z);
    rival.root.rotation.y = other.yaw;
    rival.pose(dt, t > 0 && game.rival < 1 ? 7.41 : 0, 0, t, turn);
    if (game.progress === 1) {
      const result = t,
        hits = game.perfect;
      stop();
      finish('run', result, hits);
    }
  }
  function press() {
    if (type === 'rest') return stop();
    if (type === 'ball' && game.elapsed === null) {
      game.error = game.value - game.target;
      game.elapsed = 0;
      $('perform').disabled = true;
      verdict('出手！');
    }
    if (type === 'run' && game.t >= 0) {
      const beat = Math.floor(game.t / 1.23);
      if (beat === game.last) return;
      game.last = beat;
      if (Math.abs(game.value - game.target) <= game.span) {
        game.speed = Math.min(9.45, game.speed + 2.82);
        game.perfect++;
        verdict('加速！　連續 ' + ++game.combo + ' 次', 'win');
        sfx(448 + game.combo * 18, 0.124, 0.11, 688);
      } else {
        game.speed = Math.max(4.75, game.speed - 1.17);
        game.combo = 0;
        verdict(game.value < game.target ? '太早了' : '慢了一步', 'miss');
      }
    }
  }
  function stop() {
    if (!type) return;
    if (type === 'catch') game.passing.stop();
    type = '';
    rival.root.visible = model.visible = shadow.visible = false;
    $('activityHud').hidden = true;
    $('hud').hidden = hidden();
    move(back);
    hero.shadow.visible = true;
    hero.pose(0.35, 0, 0, game.t);
    clearKeys();
    refresh();
  }
  function step(dt) {
    if (!type) return;
    game.t += dt;
    if (type === 'catch') return game.passing.step(dt);
    if (type === 'ball') shoot(dt);
    if (type === 'run') run(dt);
    if (type === 'rest') sit(hero, game.t);
  }
  function render() {
    if (!type) return false;
    if (type === 'catch') {
      game.passing.render();
      return true;
    }
    if (type !== 'rest') {
      $('target').style.left = (game.target - game.span) * 100 + '%';
      $('target').style.width = 2 * game.span * 100 + '%';
      pointer.style.left = game.value * 100 + '%';
    }
    const x = player.x,
      z = player.z,
      y = player.yaw;
    let fov = 51;
    if (type === 'ball') {
      shadow.position.set(model.position.x, 0.076, model.position.z);
      const s = Math.sin(y),
        c = Math.cos(y),
        offset = clamp(camera.aspect * 1.11, 0.38, 1);
      camera.position.set(x + 3.12 * s + 1.85 * c * offset, 2.07, z + 3.12 * c - 1.85 * s * offset);
      camera.lookAt(x - 2.82 * s + 0.56 * c * offset, 2.045, z - 2.82 * c - 0.56 * s * offset);
      fov = 52;
    }
    if (type === 'run') {
      $('perform').disabled = game.t < 0;
      $('points').textContent = game.t < 0 ? '預備　' + Math.ceil(-game.t) : seconds(game.t);
      $('tries').textContent =
        Math.floor(100 * game.progress) +
        '%　' +
        (game.progress >= game.rival ? '領先' : '落後') +
        '　' +
        game.speed.toFixed(1) +
        ' m/s';
      const portrait = clamp((1.2 - camera.aspect) * 1.6, 0, 1),
        d = 4.24 + portrait * 0.96;
      const shift = portrait * 1.2;
      camera.position.set(
        x + d * Math.sin(y) - shift * Math.cos(y),
        2.11,
        z + d * Math.cos(y) + shift * Math.sin(y)
      );
      const ahead = lane((game.progress + 0.024) % 1, laneRadius);
      camera.lookAt(ahead.x - shift * Math.cos(y), 1.2, ahead.z + shift * Math.sin(y));
      fov = 60;
    }
    if (type === 'rest') {
      const a = game.orbit,
        d = game.radius * Math.cos(game.tilt);
      camera.position.set(x + Math.sin(a) * d, 1.09 + Math.sin(game.tilt) * game.radius, z + Math.cos(a) * d);
      camera.lookAt(x, 1.073, z);
      fov = 47;
    }
    camera.fov = fov + Math.max(0, 1.25 - camera.aspect) * 24;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return true;
  }
  return {
    begin,
    stop,
    step,
    render,
    press,
    lane(k) {
      if (type === 'catch') game.passing.select(k);
    },
    get type() {
      return type;
    },
    rotate(dx, dy) {
      if (type === 'rest') {
        game.orbit -= dx;
        game.tilt = clamp(game.tilt + dy, 0.03, 1.11);
      }
    },
    zoom(d) {
      if (type === 'rest') game.radius = clamp(game.radius * Math.exp(d * 0.001), 1.64, 5.1);
    },
  };
}
