import { deliveryService } from './delivery.js';
import { campusDay } from './day.js';
import { passingSpace } from './pass.js';
import { pocket } from './pocket.js';
import { T, PI, group, cyl, ring, box, mesh, bake } from './kit.js';
import { person, repaint } from './actors.js';
import { distance, hit } from './nav.js';
import { challenges, startLine } from './challenges.js';
import { chalkboard } from './chalk.js';
import { floors } from './plans.js';
import { streetFood } from './takeout.js';
import { transit } from './transit.js';

const gate = { x: 2.58, z: 3.67, name: '正門・小澄' };
const shop = { x: 7.01, z: 33.25, name: '新育才門市' };
const team = { x: 64.15, z: -23.72, name: '體育館・阿岳' };
const court = { x: 67, z: -40.95, name: '體育館五球挑戰' };
const seats = [];
for (const s of [-1, 1])
  for (const side of [-1, 1])
    for (const end of [-1, 1]) seats.push({ x: 14.2 * s + side * 7.6, z: -45.8 + end * 6.26, side, end });
const icons = {
  order: 'M5 8h14l2 13H3L5 8ZM8 9V6a4 4 0 0 1 8 0v3m-7 5 2 2 4-4',
  shop: 'M5 7h14l-2 14H7L5 7Zm-1 0h16m-9 0 2-5h4M7 15l3-1 4 1 3-1',
  ball: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14M5 19 19 5M2 11a10 10 0 0 0 11 11M11 2a10 10 0 0 0 11 11',
  run: 'M10 6a8 8 0 1 0 4 0M12 10v5l4 2M9 2h6m-3 0v4M19 8l2-2',
  rest: 'M4 5h16v7H4zM2 15h20m-17 0v5m14-5v5M7 12v3m10-3v3M4 8.5h16',
  notes: 'M3 4h18v13H3zM8 17l-2 4m10-4 2 4M7 13l4-4 2 2 4-4',
  bus: 'M5 18h14V5q0-3-7-3T5 5v13ZM5 6h14M5 13h14M8 16h.5M16 16h.5M7 18v3m10-3v3',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
};
const options = [
  ['order', '球隊補給', '找小澄接任務', '#ffc852'],
  ['shop', '街口補給站', '到新育才門市逛超商', '#68dac2'],
  ['ball', '五球挑戰', '體育館・抓準投籃時機', '#ff9562'],
  ['run', '跑道對決', '田徑場・踩節奏加速', '#7dcbff'],
  ['rest', '花園小歇', '坐下、看夕陽、拍照', '#9add89'],
  ['notes', '教室塗鴉', '弘業樓・6601 教室', '#e7bdff'],
  ['bus', '搭市區公車', 'Model T 電動公車・6 路', '#a8c7ff'],
  ['camera', '拍一張照片', '儲存當前的遊戲畫面', '#ffb6c6'],
];
function drinks(hero) {
  const bag = group(hero.root);
  box(bag, 0, -0.146, 0, 0.294, 0.164, 0.177, 0xd09a58);
  for (const s of [-1, 1]) {
    cyl(bag, 0.071 * s, -0.065, 0, 0.062, 0.049, 0.194, s === 1 ? 0x7ea090 : 0xffe3a9, 14);
    cyl(bag, 0.071 * s, 0.036, 0, 0.063, 0.064, 0.014, 0xeff5db, 14);
    cyl(bag, 0.071 * s, 0.082, 0, 0.006, 0.006, 0.092, 0xfadd99, 8);
    box(bag, 0, 0.038, 0.081 * s, 0.018, 0.214, 0.014, 0xae844c).rotation.x = -s * 0.65;
  }
  bake(bag);
  bag.visible = false;
  return bag;
}
export function campusLife(api) {
  const {
    $,
    hero,
    player,
    scene,
    state,
    view,
    car,
    load,
    save,
    menu,
    toast,
    sfx,
    visit,
    route,
    travel,
    day,
    clearKeys,
    blocks,
    room,
    beacon,
    pedestrians,
  } = api;
  const info = {
    points: 15,
    stage: 0,
    orders: 0,
    best: 0,
    run: 0,
    carColor: 0,
    owned: [0],
    ...load('campus', {}),
  };
  const colors = [
    ['橘紅', '#ff4314'],
    ['海洋藍', '#2984ff'],
    ['薄荷綠', '#23c896'],
    ['珍珠白', '#f1f3ec'],
    ['午夜紫', '#9b5bf0'],
    ['向日黃', '#ffc127'],
  ];
  let painting = false;
  repaint(colors[info.carColor]?.[1] || colors[0][1]);
  function closePreview() {
    if (!painting) return;
    painting = false;
    repaint(colors[info.carColor][1]);
    $('modal').classList.remove('showCar');
    $('hud').hidden = api.hidden();
    hero.root.visible = !state.driving;
  }
  function customize() {
    const el = show('paint', 'GARAGE　／　' + info.points + ' 點', '跑車換色');
    painting = true;
    $('modal').classList.add('showCar');
    $('hud').hidden = true;
    hero.root.visible = false;
    const palette = document.createElement('div'),
      accept = document.createElement('button');
    palette.className = 'palette';
    accept.className = 'primary';
    accept.id = 'applyPaint';
    el.append(palette, accept);
    let index = info.carColor;
    function preview(i) {
      index = i;
      repaint(colors[i][1]);
      const { x, z, yaw } = car,
        d = 6.63;
      let long = yaw + 2.23;
      // Widen the lens on tall screens without sending the camera through the gate wall.
      for (const turn of [2.23, -2.23, 0.94, -0.94, PI, 0]) {
        const a = yaw + turn;
        let free = true;
        for (let r = 1.2; r < d + 0.3; r += 0.35) {
          if (hit(blocks, x + Math.sin(a) * r, z + Math.cos(a) * r, 0.21, 0.8 + r * 0.31)) {
            free = false;
            break;
          }
        }
        if (free) {
          long = a;
          break;
        }
      }
      const c = view.camera;
      c.fov = (2 * Math.atan(Math.tan((22 * PI) / 180) * Math.max(1, 1.18 / c.aspect)) * 180) / PI;
      c.updateProjectionMatrix();
      c.position.set(x + d * Math.sin(long), 2.99, z + d * Math.cos(long));
      c.lookAt(x, 0.45 - d * 0.101, z);
      view.draw(api.time(), x, z);
      Array.from(palette.children).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      const paid = info.owned.includes(i);
      accept.disabled = !paid && info.points < 10;
      accept.textContent =
        (paid ? '套用' : accept.disabled ? '點數不足　' : '解鎖並套用') +
        colors[i][0] +
        (paid ? '' : '　−10 點');
    }
    colors.forEach(([name, color], i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', name);
      b.style.backgroundColor = color;
      b.title = name;
      b.onclick = () => preview(i);
      palette.append(b);
    });
    accept.onclick = () => {
      if (!info.owned.includes(index)) {
        if (info.points < 10) return;
        info.points -= 10;
        info.owned.push(index);
      }
      info.carColor = index;
      persist();
      menu();
      toast('車色已換成' + colors[index][0]);
      sfx(540, 0.2, 0.12, 920);
    };
    preview(index);
  }
  const chalk = chalkboard(api);
  const bag = drinks(hero);
  const clerk = { x: 9.34, z: 35.742 };
  const npcs = [gate, team, clerk].map((spot, k) => {
    const a = person(false, [0xe56639, 0x176291, 0x126e57][k], spot === clerk ? 2 : k + 1);
    a.root.position.set(spot.x, 0.051, spot.z);
    a.root.rotation.y = PI;
    if (spot === clerk) {
      for (const [y, color] of [
        [0.535, 0xe86429],
        [0.515, 0xfff8d8],
      ]) {
        for (let j = -5; j <= 5; j++) {
          const angle = j * 0.196;
          box(
            a.chest,
            0.223 * Math.sin(angle),
            y,
            -0.02 - 0.129 * Math.cos(angle),
            0.046,
            0.02,
            0.01,
            color,
            -angle
          );
        }
      }
      box(a.chest, -0.106, 0.464, -0.156, 0.107, 0.065, 0.018, 0xf1f3e8);
      box(a.chest, -0.105, 0.471, -0.166, 0.074, 0.018, 0.006, 0xea7b42);
    }
    scene.add(a.root);
    const halo = group(scene, spot.x, 0.107, spot.z);
    const c = new T.MeshBasicMaterial({ color: k ? 0x65d9c4 : 0xffcd42 });
    ring(halo, 0, 0, 0, 0.58, 0.043, c);
    const icon = mesh(halo, new T.OctahedronGeometry(0.145), c, 0, 2.32, 0);
    return { spot, a, halo, icon };
  });
  let bonus = 0,
    current = null,
    snapPending = false;
  const daily = campusDay({
    ...api,
    card,
    show,
    info,
    persist,
    boost: (seconds) => {
      bonus += seconds;
    },
  });
  const bus = transit({ ...api, info, persist }, card);
  const games = challenges({
    ...api,
    finish,
    closeHands: () => (bag.visible = false),
    refresh: () => {
      state.activity = session.type;
      if (!session.type) route();
    },
  });
  const session = {
    ...games,
    get type() {
      return bus.trip ? 'bus' : daily.type || games.type;
    },
    render: () => bus.render() || daily.render() || games.render(),
    rotate: (x, y) => (bus.trip ? bus.rotate(x, y) : daily.type ? daily.rotate(x, y) : games.rotate(x, y)),
  };
  const food = streetFood({
    ...api,
    info,
    card,
    persist,
    boost(seconds) {
      bonus += seconds;
    },
  });
  const delivery = deliveryService({
    ...api,
    info,
    persist,
    card,
    boost: (seconds) => {
      bonus += seconds;
    },
  });
  const phone = pocket({
    delivery,
    timetable: bus.timetable,
    food,
    startBus: bus.open,
    ...api,
    info,
    persist,
    hub,
    go,
    card,
    session,
    bag,
    markers: [beacon, ...npcs.flatMap((n) => [n.halo, n.a.root])],
    startCatch: beginCatch,
  });
  function persist() {
    return save('campus', info);
  }
  function show(kind, label, title) {
    menu('life');
    const pane = $('lifePane');
    pane.dataset.kind = kind;
    $('category').textContent = label;
    $('lifeTitle').textContent = title;
    const content = $('lifeContent');
    content.replaceChildren();
    pane.scrollTop = 0;
    return content;
  }
  function card(title, who, text, actions, kind = 'dialogue') {
    const el = show(kind, who, title);
    const copy = document.createElement('p');
    copy.textContent = text;
    el.append(copy);
    const list = document.createElement('div');
    list.className = 'choices';
    for (const [label, fn, disabled] of actions) {
      const b = document.createElement('button');
      b.textContent = label;
      if (!list.children.length) b.className = 'primary';
      b.disabled = !!disabled;
      b.onclick = fn;
      list.append(b);
    }
    el.append(list);
    list.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  }
  function hub() {
    if (state.race || state.driving) {
      toast('請先停車，再按 F 下車參加活動');
      return;
    }
    const el = show('list', 'SANMIN　/　AFTER CLASS', '校園活動');
    const results = [
      info.orders + ' 趟配送',
      '投籃 ' + info.best + ' / 5',
      info.run ? '單圈 ' + info.run.toFixed(2) + ' 秒' : '單圈尚未計時',
    ];
    const top = document.createElement('div');
    top.className = 'wallet';
    top.innerHTML = '<span>' + results.join('　 ·　 ') + '</span><b>◈　' + info.points + ' 點</b>';
    el.append(top);
    const list = document.createElement('div');
    list.className = 'activitiesGrid';
    for (const [id, title, desc, color] of options) {
      const b = document.createElement('button');
      b.style.setProperty('--accent', color);
      b.dataset.action = id;
      let note = desc;
      if (id === 'order' && info.stage)
        note = info.stage === 1 ? '取兩杯飲料・新育才門市' : '送到體育館・找阿岳';
      b.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        icons[id] +
        '"/></svg><div><b>' +
        title +
        '</b><span>' +
        note +
        '</span></div><i>›</i>';
      b.onclick = () => go(id);
      list.append(b);
    }
    el.append(list);
    const tip = document.createElement('p');
    tip.className = 'lifeFooter';
    const link = document.createElement('button');
    link.textContent = '開啟手機　·　約同學、傳球、雙人合照、接送委託　›';
    link.id = 'pocketLink';
    link.onclick = phone.home;
    tip.append(link);
    el.append(tip);
  }
  function next() {
    return [gate, shop, team][info.stage];
  }
  function trackOrder() {
    // Stop in front of the counter or teammate, with space for the two characters.
    state.custom = { ...next(), z: info.stage === 1 ? 31.79 : -21.69, errand: info.stage };
    route();
  }
  function go(id) {
    if (id === 'bus') return bus.open();
    if (id === 'camera') {
      menu();
      photo();
      return;
    }
    if (id === 'order') {
      if (info.stage) trackOrder();
      if (info.stage === 1) id = 'shop';
      else if (info.stage === 2) id = 'team';
    }
    if (id === 'notes') {
      const f = floors.find((f) => f.b.id === 'hong' && f.i === 6);
      const r = f.rooms.find((r) => r.code === '6601');
      travel(f, r);
      // Anchor the chalk activity inside the room even when the corridor approach changes.
      player.x = f.b.x + r.x - 0.72 * r.sin;
      player.z = f.b.z + r.z - 0.72 * r.cos;
      state.pitch = -0.043;
      route();
      return;
    }
    const destinations = {
      order: ['正門・小澄', 2.51, 5.83, 0, -0.12, 3],
      shop: ['新育才門市', 7.02, 31.47, PI, -0.105, 3],
      team: ['體育館・阿岳', 64.06, -21.44, 0, -0.11, 3],
      ball: ['體育館五球挑戰', 67, -40.95, 0, 0.095],
      run: ['田徑場起點', startLine.x, startLine.z, startLine.yaw, -0.08],
      rest: ['花園廣場', 8.32, -41.27, 0.8, -0.08],
    };
    visit(destinations[id]);
    if (id === 'ball' || id === 'run') session.begin(id);
    if (id === 'rest')
      session.begin(
        'rest',
        seats.find((s) => s.x > 6 && s.x < 7 && s.end > 0)
      );
  }
  function close() {
    menu();
  }
  function order() {
    if (info.stage) {
      card(
        '球隊的飲料',
        '小澄　／　正門',
        info.stage === 1
          ? '拿這張領取券到對街的便利商店，幫我領兩杯飲料。'
          : '阿岳在體育館一樓球場旁等你，兩杯都給他就好。',
        [
          [
            '繼續導航',
            () => {
              trackOrder();
              menu();
            },
          ],
          ['直接前往', () => go('order')],
          ['取消這趟配送', cancel],
        ]
      );
      return;
    }
    card(
      '幫忙送個飲料？',
      '小澄　／　籃球社',
      '球隊在體育館練習，我得留下來等新社員。可以去校門對面領兩杯飲料，再幫我送給阿岳嗎？我已經先付了。',
      [
        [
          '接下任務　＋25 點',
          () => {
            info.stage = 1;
            persist();
            trackOrder();
            menu();
            toast('已接單，去新育才門市按 Q 取飲料');
            sfx(560, 0.21, 0.11, 820);
          },
        ],
        [
          '問怎麼走',
          () =>
            card(
              '從校門往外看',
              '小澄　／　籃球社',
              '走行穿線到對面，門市就在眼鏡行和美術社中間。從花園廣場走進弘業樓，左轉往電梯，再從旁邊的門右轉進體育館。',
              [
                ['回到對話', order],
                ['先逛逛', close],
              ]
            ),
        ],
        ['先逛逛', close],
      ]
    );
  }
  function cancel() {
    info.stage = 0;
    if (state.custom?.errand) state.custom = null;
    persist();
    route();
    menu();
    toast('已取消配送');
  }
  function shopMenu() {
    const choices = [];
    if (info.stage === 1)
      choices.push([
        '領取球隊的兩杯飲料',
        () => {
          info.stage = 2;
          persist();
          trackOrder();
          menu();
          toast('取餐完成，送到體育館給阿岳');
          sfx(620, 0.15, 0.13, 910);
        },
      ]);
    choices.push(
      [
        '進店選購',
        () => {
          menu();
          state.camYaw = PI;
          state.view = 3;
          state.pitch = -0.08;
          toast('往前走進自動門，靠近貨架拿商品');
        },
      ],
      ['離開', close]
    );
    card(
      '街口補給站',
      '新育才門市　／　' + info.points + ' 點',
      info.stage === 1
        ? '小澄訂的兩杯都裝好了！要現在拿走嗎？'
        : '走進自動門，靠近冷藏櫃、麵包架或走道端架拿商品。到收銀台前的綠色地貼排隊，輪到你再付款。',
      choices
    );
  }
  function captain() {
    if (info.stage === 2) {
      card(
        '拿到飲料了！',
        '阿岳　／　體育館',
        '兩杯剛剛好，謝謝你跑這一趟！要不要一起練投？五個位置各投一球，看看能進幾顆。',
        [
          [
            '交付兩杯飲料　＋25 點',
            () => {
              if (info.stage !== 2) return;
              info.stage = 0;
              info.points += 25;
              info.orders++;
              if (state.custom?.errand) state.custom = null;
              persist();
              route();
              menu();
              toast('配送完成！　＋25 點');
              sfx(710, 0.31, 0.17, 1310);
            },
          ],
          ['等一下', close],
        ]
      );
      return;
    }
    card(
      '一起投五球？',
      '阿岳　／　體育館',
      '指針進入綠區時按空白鍵，或點畫面下方的投籃。每球都會換位置，進一球可以拿 3 點。',
      [
        ['開始投籃', () => go('ball')],
        ['待會再來', close],
      ]
    );
  }
  function beginCatch(crew) {
    if (!crew.model || !crew.near(crew.id, 5.5) || crew.waiting) {
      card('夥伴還沒到', '來回傳球', '等他走到你身邊，或是叫他跟上。', [
        [
          '叫他跟上',
          () => {
            menu();
            crew.invite(crew.id);
          },
        ],
        ['離開', close],
      ]);
      return;
    }
    const spot = passingSpace(api);
    if (!spot || api.room()) {
      card('換個空地吧', '來回傳球', '附近有車或障礙物。到校門內的圓形鋪面，會有更多空間接球。', [
        [
          '到圓形鋪面開始',
          () => {
            visit(['圓形鋪面', 0, -19.8, 0, -0.1]);
            const fresh = passingSpace(api);
            if (fresh && crew.invite(crew.id)) session.begin('catch', { ...fresh, crew });
          },
        ],
        ['自己找空地', close],
      ]);
      return;
    }
    menu();
    session.begin('catch', { ...spot, crew });
  }
  function finish(id, n, hits) {
    if (id === 'catch') {
      const earned = n * 3 + (n === 5 ? 5 : 0);
      info.points += earned;
      info.catchBest = Math.max(info.catchBest || 0, n);
      const saved = persist();
      card(
        '接住 ' + n + ' / 5 球',
        '來回傳球　／　＋' + earned + ' 點',
        '最佳紀錄 ' +
          info.catchBest +
          ' 球。' +
          (n === 5 ? '完美接球！額外獲得 5 點。' : '球一離手就可以移動。') +
          (saved ? '' : '本次未存檔。'),
        [
          ['再來一局', () => beginCatch(phone.crew)],
          ['一起逛逛', close],
          ['打開手機', phone.home],
        ],
        'results'
      );
      return;
    }
    const ball = id === 'ball',
      record = ball ? n > info.best : !info.run || n < info.run;
    const earned = ball ? n * 3 : n < 30.5 ? 20 : 8;
    if (record) {
      if (ball) info.best = n;
      else info.run = n;
    }
    info.points += earned;
    const saved = persist();
    const title = ball
      ? '五球投進 ' + n + ' 球'
      : (n < 30.5 ? '贏了！　' : '完跑！　') + n.toFixed(2) + ' 秒';
    const detail = ball
      ? '個人最佳 ' + info.best + ' / 5'
      : '踩準 ' + hits + ' 次，同學跑了 30.50 秒。個人最佳 ' + info.run.toFixed(2) + ' 秒';
    card(
      title,
      record ? '刷新個人紀錄' : '本次成績',
      detail + '　・　獲得 ' + earned + ' 點' + (saved ? '' : '（本次未存檔）'),
      [
        ['再玩一次', () => go(id)],
        ['回到場地', close],
        ['其他活動', hub],
      ],
      'results'
    );
    sfx(556, 0.16, 0.12, 830);
    sfx(846, 0.24, 0.15, 1020, 0.16);
  }

  function nearby() {
    if (state.overview || session.type || state.race) return null;
    const steps = api.stair.action();
    if (steps) return steps;
    const priority = delivery.nearby() || phone.nearby();
    if (priority) return priority;
    if (state.driving)
      return !state.rideGoal && Math.abs(car.v) < 0.5
        ? api.auto.type.id === 'car'
          ? ['更換車色', customize]
          : ['切換載具', api.openGarage]
        : null;
    const study = daily.study.nearby(current ? chalk.edit : null);
    if (study) return study;
    if (current) return ['在 ' + current.code + (current.whiteboard ? ' 白板寫字' : ' 黑板寫字'), chalk.edit];
    if (state.level !== 1) return null;
    const { x, z } = player;
    if (distance(player, gate) < 3.4) return [info.stage ? '查看補給任務' : '和小澄說話', order];
    const shopping = daily.market.nearby();
    if (shopping) return shopping;
    if (x > 3 && x < 11.24 && z > 30.08 && z < 34.66)
      return [info.stage === 1 ? '領取球隊飲料' : '街口補給站', shopMenu];
    if (distance(player, team) < 3.86) return [info.stage === 2 ? '交給阿岳' : '和阿岳說話', captain];
    if (x > 55 && x < 79 && z < -10 && z > -53) return ['五球挑戰', () => session.begin('ball')];
    if (x > 51 && x < 144 && z < -66 && z > -125) return ['跑道對決', () => session.begin('run')];
    if (z < -35 && z > -56) {
      const seat = seats.find((s) => distance(player, s) < 3.83);
      if (seat) return ['坐下休息', () => session.begin('rest', seat)];
    }
    const stop = bus.nearby();
    if (stop) return stop;
    const stall = food.nearby();
    if (stall) return stall;
    if (distance(player, car) < 3.35)
      return api.auto.type.id === 'car' ? ['更換車色', customize] : ['切換載具', api.openGarage];
    return phone.passerby();
  }
  function interact() {
    const item = nearby();
    if (state.driving && !item) {
      toast('請先完成比賽或停車後再互動');
      return;
    }
    if (item) item[1]();
    else toast('走近人物或物件就能互動');
  }
  function step(dt) {
    bus.step(dt);
    delivery.step(dt);
    if (bus.trip) return;
    if (daily.type) return daily.step(dt);
    phone.jobs.step(dt);
    if (session.type) {
      session.step(dt);
      return;
    }
    food.step(dt);
    if (!state.race && !state.driving && bonus > 0) bonus = Math.max(0, bonus - dt);
  }
  function update(dt, time) {
    bus.update();
    daily.market.update(dt, time);
    const playing = !!session.type;
    delivery.update(dt, time, playing);
    phone.update(dt, time, playing);
    const home = state.level === 1 && !state.overview;
    const here = room();
    current = !playing && !state.overview && here?.r?.type === 'class' ? here.r : null;
    chalk.locate(here?.f, current);
    if (home && !state.driving) {
      for (const { a, spot, halo, icon } of npcs) {
        const d = distance(player, spot);
        const reach = Math.max(0, 1 - d / 0.92);
        a.root.position.x = spot.x + reach * (spot === team ? -1 : 1);
        if (spot === clerk) a.root.position.x = spot.x - reach * 0.76;
        a.root.visible = d < 67 && (!playing || spot === team || (spot === clerk && daily.type === 'queue'));
        halo.visible = a.root.visible && !playing && d < 22 && spot !== clerk;
        if (!a.root.visible) continue;
        const ang = d < 8 ? Math.atan2(spot.x - player.x, spot.z - player.z) : PI;
        a.root.rotation.y +=
          Math.atan2(Math.sin(ang - a.root.rotation.y), Math.cos(ang - a.root.rotation.y)) *
          Math.min(1, dt * 6.4);
        a.pose(dt, 0, 0, time);
        if (spot === clerk && daily.type === 'queue') {
          const scan = daily.market.scanning();
          a.limbs[0].arm.rotation.x = 0.35 + 0.66 * scan;
          a.limbs[0].elbow.rotation.x = 0.58 - 0.22 * scan;
          a.limbs[1].arm.rotation.x = 0.28 + 0.17 * scan;
          a.limbs[1].elbow.rotation.x = 0.64;
          a.head.rotation.x = -0.094 - 0.181 * scan;
        }
        if (halo.visible) {
          const lift = 0.35 + 0.23 * Math.sin(time * 3);
          icon.position.y = 2.12 + 0.069 * Math.sin(time * 3);
          icon.rotation.y = time;
          if (d < 6 && d > 2.3) {
            a.limbs[1].arm.rotation.z = 1.35;
            a.limbs[1].elbow.rotation.z = 0.98 + lift;
          }
        }
      }
    } else for (const { a, halo } of npcs) a.root.visible = halo.visible = false;
    bag.visible = !!(info.stage === 2 && !playing && !state.driving && state.view !== 3);
    if (bag.visible) {
      const right = hero.limbs[1];
      right.arm.rotation.x *= 0.26;
      right.arm.rotation.z = 0.21;
      right.elbow.rotation.x = 0.31;
      hero.root.updateMatrixWorld(true);
      right.fingers.rotation.z = -1.09;
      bag.position.set(-0.018, -0.359, -0.058).applyMatrix4(right.elbow.matrixWorld);
      hero.root.worldToLocal(bag.position);
      bag.position.y -= 0.16;
    }
    const item = nearby();
    $('nearby').hidden = !item;
    if (item && $('nearby').lastElementChild.textContent !== item[0])
      $('nearby').lastElementChild.textContent = item[0];
    $('errand').hidden = !!state.rideGoal || !info.stage || state.race || state.level !== 1 || playing;
    if (!$('errand').hidden && $('errand').dataset.stage !== String(info.stage)) {
      $('errand').dataset.stage = String(info.stage);
      $('errand').textContent = info.stage === 1 ? '◇　去門市取飲料　›' : '◇　送到體育館　›';
    }
    $('boost').hidden = bonus <= 0 || state.driving || playing;
    if (!$('boost').hidden && $('boost').dataset.time !== String(Math.ceil(bonus))) {
      $('boost').dataset.time = String(Math.ceil(bonus));
      $('boost').textContent = '加速　' + Math.ceil(bonus) + ' s';
    }
    if (playing) beacon.visible = false;
  }
  function photo() {
    if (snapPending) return;
    snapPending = true;
    const markers = [beacon, ...npcs.map((n) => n.halo)];
    const visible = markers.map((g) => g.visible);
    for (const marker of markers) marker.visible = false;
    view.draw(api.time(), player.x, player.z);
    view.renderer.domElement.toBlob(
      (blob) => {
        snapPending = false;
        if (!blob) {
          toast('瀏覽器未能儲存照片');
          return;
        }
        const url = URL.createObjectURL(blob),
          a = document.createElement('a');
        a.download = '三民校區-' + Date.now() + '.jpg';
        a.href = url;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      },
      'image/jpeg',
      0.96
    );
    markers.forEach((g, i) => (g.visible = visible[i]));
    $('flash').animate([{ opacity: 0.62 }, { opacity: 0 }], { duration: 265 });
    sfx(940, 0.079, 0.08, 145);
  }
  $('activities').onclick = hub;
  $('nearby').onclick = interact;
  $('snap').onclick = $('gamePhoto').onclick = photo;
  $('errand').onclick = order;
  $('gameTime').onclick = day;
  $('goBack').onclick = session.stop;
  $('perform').onclick = session.press;
  // Keep saved deliveries available via the errand button, without taking over navigation on load.
  if (info.stage !== 1 && info.stage !== 2) info.stage = 0;
  return {
    phone,
    daily,
    openMarket: () => go('shop'),
    bus,
    show,
    customize,
    session,
    step,
    update,
    photo,
    hub,
    interact,
    info,
    closePreview,
    get speed() {
      return bonus > 0 ? 9.35 : 7.8;
    },
    control(code) {
      if (bus.trip) return bus.control(code);
      if (daily.type) return daily.control(code);
      if (code === 'Escape' || code === 'KeyR') session.stop();
      else if (session.type === 'catch') {
        const k = { KeyA: -1, KeyS: 0, KeyD: 1, ArrowLeft: -1, ArrowDown: 0, ArrowRight: 1 }[code];
        if (k !== undefined) session.lane(k);
      } else if (code === 'Space' || code === 'KeyQ') session.press();
      else if (code === 'KeyT' && session.type === 'rest') day();
      else if (code === 'KeyP') photo();
    },
  };
}
