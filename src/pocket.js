import { companions, names, defaultFriend } from './companions.js';
import { portraits, places } from './portraits.js';
import { rides, trips } from './rides.js';
import { locationAt } from './nav.js';

const icons = {
  bus: 'M4 17h16V7q0-4-4-4H8Q4 3 4 7ZM4 7h16M4 13h16M7 15h1m8 0h1M6 17v3m12-3v3',
  food: 'M3 6h18L18 3H6ZM4 6v3a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0V6M5 11v9h14v-9M9 20v-5h6v5',
  friends: 'M15 20v-2a6 6 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M16 4a4 4 0 0 1 0 7m2 2q4 1 4 7',
  car: 'M3 17v-5l3-7h12l3 7v5ZM4 17v3m16-3v3M4 11h16M6 14h2m8 0h2',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM12 17a4 4 0 1 0 0-8 4 4 0 1 0 0 8',
  wave: 'M3 12V9m5 6V5m5 14V7m5 9V4m4 8V8',
  game: 'M9 6 15 6Q21 4 22 17Q22 22 16 16H8Q2 22 2 17Q3 4 9 6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1',
};
const icon = (id) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[id] + '"/></svg>';
const profiles = [
  ['攝影社', '一起去拍照', 'album'],
  ['籃球社', '去投五球', 'ball'],
  ['設計系', '去 6601 畫畫', 'notes'],
  ['田徑隊', '去跑道比賽', 'run'],
];
// In pedestrian order. Each person has a different reason to invite the player.
const stories = [
  '我喜歡拍黃昏。在圓形地磚上往回看，整座校門都能拍進去。',
  '投籃時我都等指針進綠色再放手。來體育館試試？',
  '我想在弘業樓的黑板畫一整片星空。你來畫月亮好嗎？',
  '上次跑到最後一個彎道才被超過。陪我再跑一圈吧！',
  '今天的作業是拍校名。陪我去花園廣場找那面藍白招牌？',
  '我還差一球就能五球全進。陪我去練一下吧！',
  '我在想社團的新標誌，想借 6601 的黑板畫幾個版本。你有點子嗎？',
  '我跑步都跟著節奏踩。想知道你一圈能跑多快！',
  '我還缺一張昌明樓的合照。等一下站在樓名下面拍吧。',
  '我一緊張就會太早出手。你可以示範一球給我看嗎？',
  '我想把校門畫成一張明信片，先到 6601 打個草稿吧。',
  '今天想練習起跑，你來當我的對手吧！',
  '我在收集校園的拱廊。弘業樓那邊一起拍一張好嗎？',
  '剛好有顆球，看看五次裡你能投進幾球？',
  '聽說有人在 6601 畫了一隻貓。你會畫貓嗎？',
  '剛好熱完身了。來田徑場跑一圈再回家？',
  '校門那張合照我們試試背靠背吧，我每次拍照都只會揮手。',
  '社團今天休息，正好去體育館練投！',
  '我想畫一張放學後的校園地圖，要從哪裡開始畫好呢？',
  '跑彎道的時候也別忘了節奏。我在起點等你！',
  '我們今天來拍四張合照吧，每一站都換個姿勢。',
  '我在等人一起打球。可以先找塊空地傳球，或直接去球館練投。',
  '今天想喝七盞茶，從這裡走幾步就到了。',
  '你也剛從學校出來嗎？',
  '我在找眼鏡行，沿這排走走看。',
  '今天想逛鞋店，陪我去嗎？',
  '去一中街之前我想先買一杯茶。',
  '前面就是六巷口，我上次在那裡吃福州包。',
  '走到底就到一中街了。',
  '我剛買了滷味，等一下要回學校。',
  '你想先散步還是去逛街？',
  '穿過中商一樓就能往校門走。',
  '站在中商前面拍照很好看。',
  '我在等同學，中友的柱子都好像。',
  '剛才走過 A 棟，你有看到嗎？',
  '往臺中科大的車在百貨這一側搭。',
  '對面就是中友，過馬路記得走行穿線。',
  '回學校可以搭 6 路。',
  '公園的樹蔭底下好涼！',
  '我在等公車，你也要回學校嗎？',
  '往中友要到公園那邊搭喔。',
  '從這裡搭車可以去臺中公園。',
  '我剛從天橋走過來。',
  '往中友的站牌在這排店前。',
  '我打算去漢堡王點外帶。',
  '再往前走就到中友了。',
  '上天橋可以看到整條三民路。',
];
function button(el, label, fn, id, style = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.pocket = id;
  b.className = style;
  b.textContent = label;
  b.onclick = fn;
  el.append(b);
  return b;
}
function row(el, label, sub, symbol, fn, id) {
  const b = button(el, '', fn, id, 'appRow');
  b.innerHTML =
    '<i class="' + symbol + '">' + icon(symbol) + '</i><span><b></b><small></small></span><em>›</em>';
  b.querySelector('b').textContent = label;
  b.querySelector('small').textContent = sub;
  return b;
}
function note(el, text) {
  const p = document.createElement('p');
  p.textContent = text;
  el.append(p);
}
export function pocket(api) {
  const { $, state, player, info, menu, toast, persist, session, pedestrians } = api;
  if (!Number.isInteger(info.contact) || !names[info.contact]) info.contact = defaultFriend;
  if (!Array.isArray(info.stamps)) info.stamps = [];
  if (!Array.isArray(info.met)) info.met = [];
  if (!Number.isFinite(info.trips)) info.trips = 0;
  const crew = companions(api);
  const jobs = rides({ ...api, openRides });
  const album = portraits({
    ...api,
    page,
    button,
    row,
    note,
    crew,
    available,
    meet,
    people: pedestrians.map((t) => t.p.root),
  });
  const phone = $('handset'),
    screen = $('phoneScreen');
  const clock = () => ['15:30', '17:50', '20:15'][state.phase];
  function page(category, title, main = false) {
    menu('phone');
    $('phoneTime').textContent = clock();
    $('phoneTitle').textContent = title;
    $('phoneCategory').textContent = category;
    $('phoneBack').hidden = main;
    screen.replaceChildren();
    phone.scrollTop = 0;
    $('phoneClose').focus({ preventScroll: true });
    return screen;
  }
  function available() {
    if (state.race || state.overview || session.type) return false;
    if (state.level !== 1 || state.driving || jobs.current) {
      const text = jobs.current
        ? '完成接送後就能約同學。'
        : state.driving
          ? '先停好車，再下車約同學。'
          : '回到一樓才能和同學碰面。';
      if (!phone.hidden) {
        const el = page('CONTACTS', '約同學');
        note(el, text);
        if (jobs.current) button(el, '查看接送', openRides, 'rides');
        button(el, '回到遊戲', () => menu(), 'walk');
      } else toast(text);
      return false;
    }
    return true;
  }
  function nearbyEvents() {
    const el = page('SANMIN　/　步行導航', '附近活動');
    note(el, '依直線距離排列，點選就能在小地圖查看路線。');
    const events = [
      ['正門・球隊補給', 2.58, 3.67, 'game'],
      ['新育才門市・購物', 7.02, 31.47, 'food', 4.38],
      ['花園廣場・小歇', 6.6, -39.54, 'camera'],
      ['體育館・五球挑戰', 67, -40.95, 'game'],
      ['田徑場・跑道對決', 64, -93, 'game'],
      ['6 路・往臺中公園', -63.75, 6.03, 'bus'],
      ['6 路・往中友百貨', -78.75, 27.91, 'bus', -17.58],
    ].map(([name, x, z, symbol, crossing]) => ({
      name,
      x,
      z,
      symbol,
      crossing,
      d: Math.hypot(x - player.x, z - player.z),
    }));
    events
      .sort((a, b) => a.d - b.d)
      .forEach(({ name, x, z, symbol, crossing, d }, i) => {
        row(
          el,
          name,
          Math.round(d) + ' 公尺　·　步行導航',
          symbol,
          () => {
            state.custom = { name, x, z, crossing, walk: true };
            menu();
            api.route();
          },
          'event' + i
        );
      });
  }
  function home() {
    if (state.race) {
      toast('結束計時賽後即可使用手機');
      return;
    }
    if (session.type || state.overview) return;
    const pageEl = page('SANMIN　/　' + info.points + ' 點', '放學後', true);
    const title =
      crew.id >= 0
        ? names[crew.id] + (crew.waiting ? ' 正在等你' : ' 和你同行')
        : names[info.contact] + ' 傳來訊息';
    const text = jobs.current
      ? jobs.status()
      : crew.id >= 0
        ? '找個喜歡的角度合照，或是停下來玩傳球。'
        : '今天有空嗎？一起去花園廣場走走吧。';
    const ping = button(pageEl, '', jobs.current ? openRides : contacts, 'message', 'message');
    ping.innerHTML = '<i></i><span><b></b><small></small></span>';
    ping.querySelector('i').textContent = jobs.current
      ? '車'
      : names[crew.id >= 0 ? crew.id : info.contact].slice(-1);
    ping.querySelector('b').textContent = jobs.current ? '接送進行中' : title;
    ping.querySelector('small').textContent = text;
    row(
      pageEl,
      '約同學',
      crew.id < 0
        ? '打招呼、同行、傳球'
        : names[crew.id] + '　·　' + (crew.waiting ? '原地等候' : '正在同行'),
      'friends',
      contacts,
      'friends'
    );
    row(
      pageEl,
      '附近活動',
      state.level === 1 ? '依距離找活動、開啟導航' : '請先搭電梯回一樓',
      'game',
      nearbyEvents,
      'near'
    ).disabled = state.level !== 1 || state.driving || !!jobs.current;
    row(pageEl, '叫外送', api.delivery.status(), 'food', api.delivery.open, 'delivery').disabled =
      state.driving || !!jobs.current;
    row(
      pageEl,
      '班次與電子票證',
      '6 路 · 模擬餘額 $' + info.balance,
      'bus',
      api.timetable,
      'timetable'
    ).disabled = state.driving || !!jobs.current;
    row(pageEl, '雙人相簿', album.count() + ' / 4　·　拍照集點', 'camera', album.list, 'album');
    row(
      pageEl,
      '順路載一程',
      jobs.current ? jobs.status() : '3 張委託　·　已完成 ' + info.trips + ' 趟',
      'car',
      openRides,
      'rides'
    );
    row(
      pageEl,
      '校園活動',
      state.driving ? '下車後可參加' : info.stage ? '球隊補給進行中' : '投籃、跑步、塗鴉等',
      'game',
      api.hub,
      'events'
    ).disabled = state.driving;
    row(pageEl, '6 路公車', '往中友百貨、臺中公園', 'bus', api.startBus, 'bus').disabled =
      state.driving || !!jobs.current;
    row(pageEl, '街邊外帶', api.food.status(), 'food', api.food.list, 'food').disabled =
      state.driving || !!jobs.current;
    const footer = document.createElement('div');
    footer.className = 'phoneFoot';
    footer.textContent =
      '已認識 ' +
      info.met.length +
      ' 位同學　·　' +
      (state.driving ? '駕駛中' : state.level === 1 ? locationAt(player)[0] : state.level + ' 樓');
    pageEl.append(footer);
  }
  function meet(i) {
    info.contact = i;
    if (!info.met.includes(i)) info.met.push(i);
    persist();
  }
  function join(i) {
    if (!available()) return;
    if (crew.invite(i)) {
      meet(i);
      menu();
      toast(names[i] + ' 加入同行　·　打開手機合照或傳球');
    }
  }
  function conversation(i) {
    if (!available()) return;
    const familiar = info.met.includes(i);
    meet(i);
    const [profile, action, go] = profiles[i % 4];
    const el = page(profile + '　/　' + (familiar ? '老朋友' : '初次見面'), names[i]);
    note(el, (familiar ? '又碰面啦！' : '嗨，我是' + names[i] + '。') + stories[i]);
    button(
      el,
      '揮手打招呼',
      () => {
        menu();
        crew.greet(i);
      },
      'wave',
      'mainAction'
    );
    button(el, crew.id >= 0 ? '改和' + names[i] + '同行' : '邀請一起走', () => join(i), 'join');
    button(el, action, () => (go === 'album' ? album.list() : api.go(go)), 'oldActivity');
    button(el, '先走啦', () => menu(), 'walk');
  }
  function contacts() {
    const id = crew.id;
    const el = page('CONTACTS　/　' + info.met.length + ' 位', '約同學');
    if (state.level !== 1 || state.driving || jobs.current) {
      note(
        el,
        '同行和合照在校園一樓或街上使用。' + (jobs.current ? '完成接送後就能約人。' : '先下車或回到一樓吧。')
      );
      if (jobs.current) button(el, '查看接送', openRides, 'rides');
      return;
    }
    if (id >= 0) {
      note(el, names[id] + '　·　' + (crew.waiting ? '正在原地等你。' : '你走我就跟，跑起來也沒問題。'));
      row(el, '來回傳球', '在附近空地接住 5 球', 'game', () => api.startCatch(crew), 'catch');
      row(el, '一起拍照', '選擇取景地點', 'camera', album.list, 'album');
      button(
        el,
        crew.waiting ? '叫他跟上' : '請他在這裡等',
        () => {
          menu();
          crew.wait();
        },
        'wait'
      );
      button(
        el,
        '結束同行',
        () => {
          menu();
          crew.leave();
        },
        'leave'
      );
    } else note(el, '點選一位同學約到身邊。路上靠近同學按 Q 或點他本人，就能把他加入聯絡人。');
    for (const i of new Set([info.contact, defaultFriend, ...info.met])) {
      if (id === i || !names[i]) continue;
      row(
        el,
        names[i],
        profiles[i % 4][0] + '　·　' + (id < 0 ? '約在這裡碰面' : '改約這位同行'),
        'friends',
        () => join(i),
        'invite' + i
      );
    }
  }
  function openRides() {
    const pageEl = page('RIDES　/　完成 ' + info.trips + ' 趟', '順路載一程');
    const job = jobs.current;
    if (job) {
      const ride = trips[job.index];
      note(pageEl, ride.person + '　「' + ride.request + '」');
      note(pageEl, jobs.status() + '。進入黃圈後煞停，按 Q 或點畫面下方按鈕。');
      button(
        pageEl,
        '繼續接送',
        () => {
          jobs.track();
          menu();
        },
        'track',
        'mainAction'
      );
      button(pageEl, '取消委託', () => jobs.cancel(), 'cancelRide');
      return;
    }
    note(pageEl, '上車後沿黃線接人，停穩後按 Q 或點提示上下客。平穩駕駛加 6 點，準時再加 4 點。');
    for (const [i, t] of trips.entries()) {
      row(
        pageEl,
        t.name + '　＋' + t.pay + ' 點',
        t.person + '　·　' + t.par + ' 秒內有加分',
        'car',
        () => {
          const el = page('接送邀請　/　' + t.person, t.name);
          note(el, '「' + t.request + '」');
          note(
            el,
            '乘客在正門西側等你。接到人之後開始計時，中途下車、開選單都會暫停。' +
              (crew.id >= 0 ? '同行夥伴會先離開。' : '')
          );
          function accept(reset) {
            if (crew.id >= 0) crew.leave();
            if (reset) api.reset();
            jobs.start(i);
          }
          button(el, '從校門跑車旁出發', () => accept(true), 'acceptRide', 'mainAction');
          if (state.driving) button(el, '從目前車位接單', () => accept(false), 'acceptHere');
          button(el, '其他委託', openRides, 'rides');
        },
        'ride' + i
      );
    }
  }
  function nearby() {
    if (state.race || state.overview || session.type || state.level !== 1) return;
    if (jobs.current) return jobs.action();
    if (state.driving) return;
    const i = album.here();
    if (crew.id >= 0 && i >= 0 && crew.near(crew.id, 5.5))
      return ['合照・' + places[i].name, () => album.shoot(i)];
    if (crew.id >= 0 && crew.waiting && crew.near(crew.id))
      return ['請' + names[crew.id] + '跟上', () => crew.wait()];
  }
  function passerby() {
    if (jobs.current) return;
    const i = crew.closest();
    if (i >= 0) return ['和' + names[i] + '聊天', () => conversation(i)];
    if (crew.near(crew.id, 2.6)) return ['和' + names[crew.id] + '互動', contacts];
  }
  function tap(x, y) {
    if (
      state.paused ||
      state.overview ||
      state.driving ||
      state.race ||
      session.type ||
      state.level !== 1 ||
      jobs.current
    )
      return;
    const i = crew.pick(x, y);
    if (i >= 0) i === crew.id ? contacts() : conversation(i);
  }
  const seen = new Set();
  const prompts = [
    '回頭看！這裡拍得到整座校門。',
    '跟這面校名招牌拍一張吧！',
    '這邊拱廊的光線剛好，拍一張？',
    '到昌明樓了！要來張合照嗎？',
  ];
  function update(dt, t, playing) {
    if (session.type !== 'catch') crew.update(dt, t, playing);
    else $('reply').hidden = true;
    if (
      !playing &&
      !state.driving &&
      !state.race &&
      state.level === 1 &&
      crew.id >= 0 &&
      !crew.waiting &&
      $('reply').hidden
    ) {
      const i = album.here();
      if (i >= 0 && !seen.has(i) && !info.stamps[i] && crew.near(crew.id, 4)) {
        crew.say(crew.id, prompts[i]);
        seen.add(i);
      }
    }
    jobs.update(dt, playing);
    $('phone').classList.toggle('connected', crew.id >= 0 || !!jobs.current);
  }
  $('phone').onclick = home;
  $('phoneBack').onclick = home;
  $('tripStatus').onclick = openRides;
  return { home, contacts, conversation, nearby, passerby, crew, jobs, album, tap, update };
}
