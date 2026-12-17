import { nearestRing, reachable } from './busGrip.js';
import { passengerView } from './passengerView.js';
import {
  walkCabin,
  closestSeat,
  faceDoor,
  sit,
  scan,
  inBack,
  inFront,
  arrived,
  seatNames,
} from './busWalk.js';
import { PI, clamp } from './kit.js';
import { platforms, stationNames, stationEnglish, platform, arrival } from './transitPlan.js';
import { busRider, passengerExchange } from './busRider.js';
import { traffic } from './traffic.js';
import { rearDoor } from './busLayout.js';
import { hit } from './nav.js';
export function transit(api, card) {
  const {
    $,
    state,
    player,
    hero,
    menu,
    visit,
    view,
    toast,
    route,
    clearKeys,
    sfx,
    hidden,
    blocks,
    onCar,
    day,
    sound,
    audio,
  } = api;
  const flow = traffic(api);
  const pov = passengerView(api.scene, view.camera);
  const rider = busRider(api.scene);
  const exchange = passengerExchange(flow.buses);
  const { info, persist } = api;
  const fare = 10;
  if (!Number.isSafeInteger(info.balance) || info.balance < 0) info.balance = 100;
  if (!Number.isSafeInteger(info.departure)) info.departure = 0;
  const number = (n) => String(n).padStart(2, '0');
  function timetable() {
    const relief = info.points === 0 && info.balance < fare;
    const topUp = () => {
      if (!relief && info.points < 1) return;
      if (!relief) info.points--;
      info.balance += relief ? fare : 20;
      persist();
      sfx(757, 0.16, 0.13, 1050);
      timetable();
    };
    card(
      '電子票證　$' + info.balance,
      '6 路　／　模擬班次與票價　·　持有 ' + info.points + ' 點',
      '上車扣 $' +
        fare +
        '，下車刷卡不再扣款。選方向查看接下來三班車，選定後前往站牌。' +
        (info.balance < fare ? ' 餘額不足，請先加值。' : ''),
      [
        [relief ? '領取一趟乘車補助' : '加值 $20　−1 點', topUp, !relief && !info.points],
        ...[1, -1].map((dir) => {
          const p = platform(dir, 1);
          return [(dir > 0 ? '對街' : '校側') + '　往' + p.next, () => schedule(p), info.balance < fare];
        }),
        ['返回街上', () => menu()],
      ],
      'transit'
    );
  }
  function schedule(p) {
    card(
      '往' + p.next,
      '6 路　／　國立臺中科技大學　·　模擬班表',
      '倒數是車輛從模擬起點發車的時間。發車後仍有一段車程，記得提前招手。',
      [
        ...[0, 12, 24].map((delay, i) => [
          '第 ' + number(info.departure + i + 1) + ' 班　' + (delay ? delay + ' 秒後發車' : '最近一班'),
          () => start(p, true, delay, i + 1),
        ]),
        ['返回票證', timetable],
      ],
      'transit'
    );
  }
  let trip = null;
  function put(id, value) {
    const el = $(id);
    if (el.textContent !== value) el.textContent = value;
  }
  function open() {
    if (state.driving || state.race || state.rideGoal) return toast('請先結束駕駛或接送');
    card(
      '想往哪個方向？',
      'FOXTRON MODEL T　／　6 路電動公車',
      '按 F 招手，開門後自己走上車。用 WASD 或左下搖桿移動，拖曳轉頭。F 刷卡上下車，Q 按下車鈴，V 按輪椅下車鈴，E 坐下或站起，G 抓吊環。停站後走到後門刷卡，再走下車。班次、車程與票卡為模擬。',
      [
        ['對街搭車　→　中友百貨', () => start(platform(1, 1), true)],
        ['校側搭車　→　臺中公園', () => start(platform(-1, 1), true)],
        ['從中友百貨搭回學校', () => start(platform(-1, 2), true)],
        ['從臺中公園搭回學校', () => start(platform(1, 0), true)],
      ],
      'transit'
    );
  }
  function nearby() {
    if (player.deck) return;
    const p = platforms.find((s) => Math.abs(player.x - s.x) < 9.6 && Math.abs(player.z - s.z) < 3.76);
    if (!p) return;
    if (!p.next) {
      const other = platform(-p.dir, p.index);
      return [
        '6 路・回程站牌',
        () =>
          card(
            '回程在對街',
            p.name + '　／　6 路',
            '這是遊戲路段的最後一站。沿行穿線到對街站牌，可以搭回國立臺中科技大學。',
            [
              [
                '導航到對街',
                () => {
                  state.custom = {
                    name: '6 路・往臺中科大',
                    x: other.x - other.dir * 2.15,
                    z: other.landing,
                    crossing: p.index === 2 ? 272 : -567,
                  };
                  route();
                  menu();
                },
              ],
              ['繼續散步', () => menu()],
            ]
          ),
      ];
    }
    return ['搭 6 路往' + p.next, () => start(p)];
  }
  function start(p, jump = false, delay = 0, advance = 1) {
    if (!p?.next || trip || state.driving || state.race || state.rideGoal) return;
    if (info.balance < fare) return timetable();
    info.departure += advance;
    persist();
    if (jump) visit(arrival(p));
    else menu();
    const bus = flow.demand(p, delay);
    trip = {
      bus,
      origin: p,
      charged: false,
      before: {
        x: player.x,
        z: player.z,
        yaw: player.yaw,
        view: state.view,
        pitch: state.pitch,
        camYaw: state.camYaw,
      },
      from: p,
      stage: 'wait',
      seat: 0,
      grip: null,
      reach: 0,
      x: -4.51,
      z: -Math.abs(p.landing - p.curb),
      seatPos: [-4.51, -Math.abs(p.landing - p.curb), 1.743],
      distance: 0,
      nextFoot: 0.21,
      bob: 0,
      tap: null,
      waveTime: 10,
      hailed: !bus.pending,
      soon: false,
      spoken: false,
      missedHail: false,
      time: 0,
      rate: 1,
      bell: false,
      mode: 0,
      look: 0,
      tilt: 0,
    };
    state.activity = 'bus';
    $('hud').hidden = true;
    $('busHud').hidden = false;
    hero.root.visible = false;
    Object.assign(player, { x: p.x - p.dir * 2.15, z: p.landing, deck: 0, y: 0, vy: 0, vx: 0, vz: 0 });
    put('busHeading', '往' + p.dest);
    const order = p.dir === 1 ? stationNames : [...stationNames].reverse();
    [...$('busRoute').children].forEach((el, i) => {
      el.textContent = order[i].replace('（三民路）', '');
    });
    clearKeys();
    paint();
  }
  // Recorded cues only play for a rider inside the coach.
  const aboard = (q) => ['board', 'ride', 'arrived', 'through', 'leave'].includes(q?.stage);
  let chair = null;
  function quiet() {
    chair?.stop();
    chair = null;
  }
  function cue(name) {
    if (!state.muted) return sound.clip(name);
  }
  const plain = (name) => name.replace('（三民路）', '');
  function nextStop(stop) {
    if (state.muted) return;
    sound.broadcast('nextStop', [
      ['下一站，' + plain(stop.name) + '。', 'zh'],
      ['The next stop is ' + stationEnglish[stop.index] + '.', 'en'],
    ]);
  }
  function arriving(stop) {
    if (state.muted) return;
    sound.broadcast('arrive', [
      [plain(stop.name) + '到了。下車請刷卡，請由後門下車。', 'zh'],
      ['We are arriving at ' + stationEnglish[stop.index] + '. Please tap your card when getting off.', 'en'],
    ]);
  }
  function ring(wheel = false) {
    if (!trip || state.paused || trip.stage !== 'ride') return;
    if (trip.bell && !(wheel && !trip.wheelchair)) return;
    trip.bell = true;
    if (wheel) {
      trip.wheelchair = true;
      quiet();
      chair = cue('wheelchair');
    } else cue('bell');
    paint();
  }
  function chime() {
    sfx(783, 0.22, 0.15);
    sfx(1047, 0.31, 0.119, 1047, 0.132);
  }
  function exit(p, paid) {
    const dir = p.dir;
    if (!paid) trip.bus.pending = null;
    pov.clear();
    sound.bus(null);
    quiet();
    const x = p.bay - dir * trip.x;
    let ground;
    for (const offset of [0, 0.87, -0.89, -2, 2, 3, -3, -5, -7]) {
      const u = x + dir * offset;
      if (!hit(blocks, u, p.landing, 0.36) && !onCar(u, p.landing)) {
        ground = u;
        break;
      }
    }
    const dest = paid ? ground : undefined;
    Object.assign(player, {
      x: dest ?? p.x - dir * 2.15,
      z: p.landing,
      y: 0,
      deck: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      yaw: paid ? (-dir * PI) / 2 + trip.look : dir > 0 ? -0.98 : PI - 0.98,
    });
    Object.assign(state, {
      activity: null,
      camYaw: player.yaw,
      view: 3,
      pitch: paid ? trip.tilt - 0.046 : -0.044,
    });
    if (!paid) {
      const { x, z, yaw, view, pitch, camYaw } = trip.before;
      if (!hit(blocks, x, z, 0.34) && !onCar(x, z) && !flow.collides(x, z, 0.34))
        Object.assign(player, { x, z, yaw });
      Object.assign(state, { view, pitch, camYaw });
    }
    if (trip.bus.at) trip.bus.hold = 2.35;
    trip = null;
    clearKeys();
    hero.root.visible = false;
    $('busHud').hidden = true;
    $('busHud').classList.remove('quiet');
    $('hud').hidden = hidden();
    sound.tick(0, false);
    route();
    menu();
    if (paid) {
      toast(p.name + '　·　下車刷卡成功　·　餘額 $' + info.balance);
    } else toast('已離開候車處');
  }
  function change(stage) {
    const previous = trip.stage;
    trip.stage = stage;
    trip.grip = null;
    trip.time = 0;
    if (previous === 'board' && stage === 'ready') return;
    if (
      stage === 'ready' ||
      stage === 'wait' ||
      stage === 'miss' ||
      stage === 'arrived' ||
      stage === 'through'
    )
      $('busHud').classList.remove('quiet');
    if (stage === 'ready' || stage === 'wait' || stage === 'miss') {
      trip.look = stage === 'ready' ? 1.79 : 0;
      trip.tilt = stage === 'ready' ? -0.085 : 0;
      trip.x = -4.51;
      trip.z = -Math.abs(trip.origin.landing - trip.origin.curb);
      trip.seatPos = [trip.x, trip.z, 1.809];
    }
  }
  function startRide() {
    change('ride');
    Object.assign(trip, { bell: false, wheelchair: false, spoken: false, soon: false });
    trip.bus.closing = true;
    trip.bus.delay = 0.68;
    sfx(918, 0.17, 0.126);
    sfx(918, 0.17, 0.126, 918, 0.34);
  }
  // F and the main button board, tap and alight. Ringing the bell has its own keys (Q, V).
  function press(bell = true) {
    if (!trip || state.paused) return;
    const { bus, stage } = trip;
    if (stage === 'wait' && bus.pending) {
      bus.pending = null;
      trip.hailed = true;
      trip.waveTime = 0;
    } else if (stage === 'ready') {
      faceDoor(trip);
    } else if (stage === 'board') {
      scan(trip);
    } else if (stage === 'ride') {
      if (bell) ring();
      return;
    } else if (stage === 'arrived' || stage === 'through') {
      if (trip.seat) sit(trip);
      else if (inBack(trip)) scan(trip);
      else faceDoor(trip);
    } else if (stage === 'leave') {
      faceDoor(trip);
    } else if (stage === 'miss') {
      const p = trip.origin;
      info.departure++;
      persist();
      trip.bus = flow.demand(p);
      trip.hailed = !trip.bus.pending;
      trip.missedHail = false;
      change('wait');
    }
    paint();
  }
  function cancel() {
    if (!trip || state.paused) return;
    if (['wait', 'ready', 'miss', 'board'].includes(trip.stage) && !trip.tap) exit(trip.origin, false);
    else menu('break');
  }
  function speed() {
    if (trip?.stage === 'ride') {
      trip.rate = trip.rate === 1 ? 3 : 1;
      paint();
    }
  }
  function angle() {
    if (!trip || trip.stage !== 'ride' || trip.tap) return;
    trip.mode = (trip.mode + 1) % 3;
    if (trip.mode === 2) trip.grip = null;
    trip.look = trip.mode === 1 ? (trip.seat === 2 ? 1.18 : -1.18) : 0;
    trip.tilt = 0;
    paint();
  }
  function grip(point) {
    if (!trip || state.paused || trip.stage !== 'ride') return;
    if (trip.grip) trip.grip = null;
    else {
      const ring = point ?? nearestRing(trip);
      if (!ring || !reachable(trip, ring)) return;
      trip.grip = ring;
      trip.reach = 0;
    }
    paint();
  }
  function seat() {
    if (!trip || state.paused || trip.tap) return;
    sit(trip, closestSeat(trip));
    paint();
  }
  function announce(msg) {
    if (!state.muted) sound.announce(msg);
  }
  function toggleSound() {
    audio();
    if (trip?.stage === 'ride' && !state.muted) {
      nextStop(platform(trip.bus.dir, trip.from.index + trip.bus.dir));
      trip.spoken = true;
    }
    paint();
  }
  function step(dt) {
    const q = trip;
    const doors = q?.bus.doors;
    flow.step(dt, q && q.stage !== 'miss' ? q.bus : null);
    if (rider.step(q, dt)) sfx(923, 0.155, 0.094, 988);
    if (!q) return;
    const { bus: v, stage } = q;

    q.time += dt;
    q.waveTime += dt;
    walkCabin(q, dt / q.rate, api, rider.blocksFront());
    q.reach = clamp(q.reach + ((q.grip ? 1 : -1) * dt) / (0.33 * q.rate), 0, 1);
    if (q.tap) {
      q.tap.t += dt;
      if (!q.tap.accepted && q.tap.t >= 0.42) {
        q.tap.accepted = true;
        if (q.tap.index === 0 && !q.charged) {
          info.balance -= fare;
          q.charged = true;
          persist();
        }
        if (state.muted) chime();
        else cue(q.tap.index ? 'tapOff' : 'tapOn');
      }
      if (q.tap.t >= 1.02) {
        const leaving = q.tap.index === 1;
        q.tap = null;
        if (leaving) change('leave');
        else startRide();
      }
      return;
    }
    if (!state.muted) {
      const flash = v.signal && v.age % 0.78 < 0.4;
      if (flash !== q.flash && v.signal && stage === 'ride')
        sfx(flash ? 1279 : 834, 0.048, 0.073, 318, 0, 'triangle');
      q.flash = flash;
      if ((doors === 0 && v.doors > 0) || (doors === 1 && v.doors < 1)) {
        sound.air(doors === 1);
        if (aboard(q)) cue(doors === 1 ? 'doorClose' : 'doorOpen');
        if (doors === 0) quiet();
      }
      if (doors > 0 && v.doors === 0) sfx(133, 0.29, 0.24, 48, 0, 'triangle');
    }
    if (stage === 'wait') {
      if (!q.hailed && v.bypass === q.origin && (v.x - q.origin.bay) * v.dir > 11) {
        q.missedHail = true;
        change('miss');
      } else if (v.at === q.origin && v.doors === 1 && v.dwell >= 3.38) {
        change('ready');
        announce('六路，往' + q.origin.dest);
      }
    } else if (stage === 'ready') {
      if (q.z >= -1.52) {
        change('board');
      } else if (q.time > 14) {
        v.closing = true;
        change('miss');
      }
    } else if (stage === 'board') {
      if (q.z < -1.68) change('ready');
    } else if (stage === 'leave') {
      if (q.z <= -Math.abs(v.at.landing - v.at.curb)) exit(v.at, true);
    } else if (stage === 'ride') {
      player.x = v.x;
      player.z = v.z;
      const stop = platform(v.dir, q.from.index + v.dir);
      const meters = (stop.bay - v.x) * v.dir;
      if (!q.spoken && q.time > 2.12) {
        q.spoken = true;
        nextStop(stop);
      }
      if (!q.soon && meters <= 68) {
        q.soon = true;
        if (state.muted) chime();
        arriving(stop);
      }
      if (v.at === stop && v.doors === 1) {
        q.rate = 1;
        if (q.mode === 2) q.look = q.tilt = 0;
        q.mode = 0;
        change(q.bell || !v.at.next ? 'arrived' : 'through');
      }
    } else if (stage === 'through' && q.time > 7) {
      q.from = v.at;
      startRide();
    }
  }
  function paint() {
    const { stage, bus: v, bell, from, origin, time, mode, rate, seat, hailed } = trip;
    const waiting = ['wait', 'ready', 'miss', 'board'].includes(stage);
    const stop = waiting ? origin : platform(v.dir, from.index + v.dir);
    const meters = Math.max(0, (stop.bay - v.x) * v.dir);
    const pct = waiting ? 0 : clamp(1 - meters / Math.abs(stop.bay - from.bay), 0, 1);
    const near = stage === 'arrived' || stage === 'through' || stage === 'leave';
    const title = waiting
      ? stage === 'board'
        ? '上車'
        : '候車'
      : near
        ? '抵達'
        : trip.soon
          ? '即將抵達'
          : '下一站';
    let tip = '',
      action = '';
    const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
    const move = mobile ? '推搖桿' : '按住 W';
    const hand = trip.tap;
    const chair = closestSeat(trip);
    const toBack = trip.x < rearDoor ? '往車尾' : '往車頭';
    const away = Math.abs(rearDoor - trip.x).toFixed(1);
    const deck = ['wait', 'miss'].includes(stage);
    $('busPad').hidden = deck;
    $('busHud').classList.toggle('onFoot', !deck);
    $('busTurn').hidden = deck || !!hand || stage !== 'ride';
    put('busTurn', inBack(trip) ? '看後門' : toBack);
    $('busSeat').hidden = !chair && !seat;
    $('busGrip').hidden = !trip.grip && !nearestRing(trip);
    put('busGrip', trip.grip ? '放開吊環' : '抓吊環');
    put('busSeat', seat ? '站起來' : chair?.side === 2 ? '坐左側' : '坐右側');

    if (stage === 'wait') {
      if (v.dispatch > 0) {
        tip = Math.ceil(v.dispatch) + ' 秒後發車　·　' + (hailed ? '已預約停靠' : '可提前招手');
        if (!hailed) action = '招手攔車';
      } else if (v.at === origin && v.doors === 1) tip = '乘客上下車中';
      else if (v.pending) {
        tip = '距站牌 ' + Math.ceil(meters) + ' m　·　請提早招手';
        action = '招手攔車';
      } else if (!hailed) tip = '來不及招手　·　這班車將通過';
      else if (meters < 1) tip = v.doors > 0 ? '正在開門' : '車身降低中';
      else if (v.red && v.speed < 0.4) tip = '公車停等紅燈';
      else tip = (meters < 40 ? '正在靠站' : '已招手') + '　·　距站牌 ' + Math.ceil(meters) + ' m';
    }
    if (stage === 'ready') {
      tip = move + ' 走進前門 · ' + Math.ceil(14 - time) + ' 秒';
      if (Math.sin(trip.look) < 0.56) action = '看前門';
    }
    if (stage === 'board') {
      tip = inFront(trip) ? '前門 · 左側讀卡機' : move + ' 靠近刷卡機';
      if (inFront(trip)) action = '刷卡上車';
    }
    if (stage === 'miss') {
      tip = trip.missedHail ? '未及招手　·　公車已通過' : '這班車已離站';
      action = '等下一班';
    }
    if (stage === 'ride') {
      const motion =
        v.red && v.speed < 0.4
          ? '停等紅燈'
          : v.at === from
            ? '關門中'
            : v.at
              ? '正在開門'
              : meters < 40
                ? '靠站中'
                : Math.round(v.speed * 3.6) + ' km/h';
      const location = seat ? seatNames[seat] : inBack(trip) ? '後門' : trip.x < -3.7 ? '前門' : '走道';
      tip = location + ' · ' + motion + ' · ' + Math.ceil(meters) + ' m';
      if (trip.x < -3.786 && !seat)
        tip =
          Math.cos(trip.look) < -0.91
            ? move + ' 沿走道找座位'
            : mobile
              ? '點「往車尾」再推搖桿'
              : 'R 看車尾 · WASD 移動';
      else if (chair && !seat && time < 18) tip = mobile ? '點空位坐下 · 拖曳轉頭' : 'E 坐下 · 拖曳轉頭';
      if (trip.soon && !seat && !inBack(trip)) tip = toBack + ' ' + away + ' m 到後門';
      if (inBack(trip) && trip.atDoor) tip = '後門 · 等候停穩';
      if (trip.grip) tip = (trip.reach < 1 ? '伸手中' : '已抓穩') + ' · ' + motion + ' · 移動放手';
      if (mode === 2) tip = '拖曳環繞車身 · ' + motion;
      action = bell ? '已按鈴　到站下車' : '按下車鈴';
    }
    if (arrived(trip)) {
      const count = stage === 'through' ? Math.ceil(7 - time) + ' 秒後開車 · ' : '';
      if (seat) {
        tip = count + '請起身到後門';
        action = '站起來';
      } else if (inBack(trip)) {
        tip = count + '後門已開';
        action = '刷卡下車';
      } else {
        tip = count + toBack + ' ' + away + ' m 到後門';
        action = '看後門';
      }
    }
    if (stage === 'leave') {
      tip = move + ' 走下車';
      if (-Math.sin(trip.look) < 0.94) {
        tip = '先轉向車外';
        action = '面向出口';
      }
    }
    if (hand) {
      tip = hand.accepted
        ? (hand.index === 0 ? '扣款 $' + fare : '下車成功') + ' · 餘額 $' + info.balance
        : '正在感應票卡';
      action = '';
    }
    put('busMeta', number(info.departure) + ' 班 · 餘 $' + info.balance + '（模擬）');
    put('busStop', stop.name);
    put('busPhase', title);
    put('busInfo', tip);
    put('busAction', action);
    $('busAction').hidden = !action;
    $('busAction').disabled = stage === 'ride' && bell;
    $('busAction').dataset.rung = String(bell);
    $('busAction').dataset.key = stage === 'ride' ? 'Q' : 'F';
    $('busChair').hidden = stage !== 'ride';
    $('busChair').disabled = !!trip.wheelchair;
    put('busChair', trip.wheelchair ? '輪椅鈴已按' : '輪椅下車鈴');
    put('busCancel', waiting && !hand ? '取消候車' : '暫停');
    $('busView').hidden = stage !== 'ride';
    put('busView', ['看車窗', '車外跟隨', '回車內'][mode]);
    $('busFast').hidden = stage !== 'ride';
    put('busFast', rate === 1 ? '快轉 ×3' : '正常 ×1');
    put('busSound', state.muted ? '開音效' : '靜音');
    const index = v.dir > 0 ? from.index : 2 - from.index;
    $('busRoute').style.setProperty('--travel', (index + pct) * 50 + '%');
    [...$('busRoute').children].forEach((el, i) =>
      el.classList.toggle('current', i === index + (waiting ? 0 : 1))
    );
  }
  function render() {
    if (!trip) return false;
    pov.draw(trip);
    hero.root.visible = false;
    api.beacon.visible = false;
    if (!state.muted) sound.bus(trip);
    paint();
    return true;
  }
  function control(code) {
    if (code === 'KeyF' || code === 'Space') press(false);
    if (code === 'KeyQ') press();
    if (code === 'KeyV') ring(true);
    if (code === 'Escape') cancel();
    if (code === 'KeyC') angle();
    if (code === 'KeyX') speed();
    if (code === 'KeyT') day();
    if (code === 'KeyB') toggleSound();
    if (code === 'KeyG') grip();
    if (code === 'KeyE') seat();
    if (code === 'KeyR') faceDoor(trip);
    if (code === 'KeyH' && trip?.stage === 'ride') $('busHud').classList.toggle('quiet');
  }
  $('busAction').onclick = () => press();
  $('busChair').onclick = () => ring(true);
  $('busCancel').onclick = cancel;
  $('busView').onclick = angle;
  $('busFast').onclick = speed;
  $('busSound').onclick = toggleSound;
  $('busGrip').onclick = () => grip();
  $('busSeat').onclick = seat;
  $('busTurn').onclick = () => faceDoor(trip);
  return {
    step,
    render,
    control,
    nearby,
    open,
    timetable,
    flow,
    start,
    tap(x, y) {
      if (!trip || state.paused) return;
      const item = pov.pick(trip, x, y);
      if (item === 'bell' || item === 'reader') press();
      else if (item?.ring) grip(item.ring);
      else if (item) {
        sit(trip, item);
        paint();
      }
    },
    rotate(dx, dy) {
      if (trip) {
        if (trip.tap) trip.tap.freeLook = true;
        trip.aimDoor = false;
        trip.look -= dx;
        trip.tilt = clamp(trip.tilt - dy, -1.07, 0.88);
      }
    },
    update() {
      flow.render(trip);
      exchange(trip);
      rider.draw(player);
    },
    get trip() {
      return trip;
    },
    get rate() {
      return trip?.rate ?? 1;
    },
  };
}
