import { box, clamp, withSeed, PI } from './kit.js';
import { person } from './actors.js';
import { distance } from './nav.js';
import { gardenRise } from './layout.js';
import { stands } from './takeout.js';

const stops = [
  { name: '三民路正門', x: -1.3, z: 1.76 },
  { name: '花園廣場', x: -1.3, z: -38.42 },
];

export function deliveryService({
  state,
  player,
  info,
  scene,
  card,
  menu,
  toast,
  persist,
  sfx,
  route,
  boost,
}) {
  let courier;
  // Keep only the selected menu indices and remaining simulation time in the save.
  let order = info.delivery;
  if (!order || !stands[order.store] || !stops[order.stop] || !Number.isFinite(order.left) || order.left < 0)
    order = info.delivery = null;
  const cost = () => stands[order.store][4] + 1;
  const item = () => stands[order.store][3];
  const here = () =>
    state.level === 1 &&
    !state.driving &&
    !player.deck &&
    !state.rideGoal &&
    distance(player, stops[order.stop]) < 2.7;
  const status = () =>
    order
      ? stops[order.stop].name +
        ' · ' +
        (order.left ? '約 ' + Math.ceil(order.left) + ' 秒' : '已送達，等你取餐')
      : '正門或花園廣場 · 送達付款';
  function follow() {
    state.custom = { ...stops[order.stop], walk: true, delivery: true };
    menu();
    route();
  }
  function clear() {
    order = info.delivery = null;
    if (courier) courier.root.visible = false;
    if (state.custom?.delivery) {
      state.custom = null;
      route();
    }
    persist();
    menu();
  }
  function collect() {
    if (!order || order.left || !here()) return;
    if (info.points < cost()) return open();
    const name = item(),
      price = cost();
    info.points -= price;
    info.deliveries = (info.deliveries || 0) + 1;
    clear();
    boost(10 * (price - 1));
    sfx(846, 0.19, 0.14, 1125);
    toast('收到' + name + '　−' + price + ' 點　·　跑步加速');
  }
  function choose(store) {
    const s = stands[store];
    card(
      '送到哪裡？',
      s[0] + '　／　' + s[3] + '　·　' + (s[4] + 1) + ' 點',
      '含外送費 1 點。遊戲中約 12 至 20 秒送達，暫停時不計時。',
      [
        ...stops.map((point, stop) => [
          point.name,
          () => {
            if (order || info.points < s[4] + 1) return;
            order = info.delivery = { store, stop, left: 12 + stop * 8 };
            persist();
            follow();
            toast('已接單　·　' + point.name + '取餐');
          },
        ]),
        ['返回菜單', open],
      ],
      'delivery'
    );
  }
  function open() {
    if (!order)
      return card(
        '叫外送',
        '街口餐飲　／　持有 ' + info.points + ' 點',
        '以下為模擬餐點，價格已含外送費。',
        [
          ...stands.map((s, i) => [
            s[0] + '　' + s[3] + '　' + (s[4] + 1) + ' 點',
            () => choose(i),
            info.points < s[4] + 1,
          ]),
          ['先逛逛', () => menu()],
        ],
        'delivery'
      );
    const poor = info.points < cost();
    card(
      item() + '　' + cost() + ' 點',
      stands[order.store][0] + '　／　' + status(),
      poor ? '點數不足，完成活動賺點後仍能取餐。' : '送達後靠近橘色背包的外送員取餐。取餐前可免費取消。',
      [
        ...(!order.left && here() ? [['付款取餐', collect, poor]] : []),
        ['導航到' + stops[order.stop].name, follow],
        [
          '取消訂單，不扣點',
          () => {
            clear();
            toast('外送已取消');
          },
        ],
        ['繼續探索', () => menu()],
      ],
      'delivery'
    );
  }
  function step(dt) {
    if (!order?.left) return;
    const before = order.left;
    order.left = Math.max(0, before - dt);
    if (Math.floor(before / 4) !== Math.floor(order.left / 4) || !order.left) persist();
    if (!order.left) {
      sfx(725, 0.13, 0.12, 991);
      toast('外送已到' + stops[order.stop].name + '，靠近外送員取餐');
    }
  }
  function update(dt, time, playing) {
    const dest = order && stops[order.stop];
    if (!dest || order.left > 7 || playing || state.level !== 1 || distance(player, dest) > 66) {
      if (courier) courier.root.visible = false;
      return;
    }
    if (!courier) {
      courier = withSeed(2258, () => person(false, 0xff6a35, 1));
      scene.add(courier.root);
      box(courier.chest, 0, 0.315, 0.316, 0.547, 0.507, 0.425, 0xdd4d21);
      box(courier.chest, 0, 0.534, 0.316, 0.56, 0.073, 0.442, 0xff9237);
      box(courier.chest, 0, 0.313, 0.532, 0.442, 0.07, 0.014, 0xfffff1);
    }
    const { root } = courier;
    const { x } = dest,
      z = dest.z + 1.34 * order.left;
    root.visible = true;
    root.position.set(x, 0.069 + gardenRise(x, z), z);
    const target = order.left ? 0 : Math.atan2(x - player.x, z - player.z);
    root.rotation.y +=
      Math.atan2(Math.sin(target - root.rotation.y), Math.cos(target - root.rotation.y)) *
      clamp(dt * 6, 0, 1);
    courier.pose(dt, order.left ? 1.34 : 0, 0, time);
    if (!order.left) courier.limbs[1].arm.rotation.x += PI * 0.31 + 0.12 * Math.sin(time * 4);
  }
  return {
    open,
    step,
    update,
    status,
    nearby: () =>
      order && !order.left && here() ? ['領取' + item() + '　−' + cost() + ' 點', collect] : null,
  };
}
