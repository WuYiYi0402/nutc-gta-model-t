import { T, group, panel, PI, clamp, bake, withSeed, font } from './kit.js';
import { person } from './actors.js';
import { coldLeaf, entranceLeaf } from './marketFixtures.js';
import { goods, pack } from './marketStock.js';
export function marketLife(api) {
  const {
    scene,
    hero,
    player,
    state,
    info,
    persist,
    boost,
    menu,
    card,
    toast,
    sfx,
    start,
    stop,
    buttons,
    status,
    view,
    $,
  } = api;
  const moving = group(scene);
  const interior = scene.getObjectByName('新育才門市');
  const shutters = [-1, 1].map((s) => {
    const leaf = group(moving);
    entranceLeaf(leaf, s);
    return leaf;
  });
  const cooler = goods.slice(0, 2).map((it) => coldLeaf(moving, it.z));
  const basket = goods.map(() => 0);
  const pieces = goods.map((g) => {
    const obj = group(moving, g.x, g.y, g.z, g.yaw);
    pack(obj, g.kind, 0, 0, 0, 0);
    return bake(obj);
  });
  const counterStock = goods.map((g, i) => {
    const obj = group(moving, 9.05 + (i % 3) * 0.226, 1.064, 36.545 - 0.21 * Math.floor(i / 3), 0.13);
    pack(obj, g.kind, 0, 0, 0, 0);
    obj.visible = false;
    return bake(obj);
  });
  const screen = document.createElement('canvas');
  screen.width = 384;
  screen.height = 192;
  const map = new T.CanvasTexture(screen);
  map.colorSpace = T.SRGBColorSpace;
  panel(moving, 9.83, 1.39, 36.531, 0.43, 0.21, new T.MeshBasicMaterial({ map }));
  function updateTotal(count = 0) {
    const amount = goods.reduce((n, g, i) => n + (i < count ? g.price * basket[i] : 0), 0);
    const ctx = screen.getContext('2d');
    ctx.fillStyle = '#081e23';
    ctx.fillRect(0, 0, 384, 192);
    ctx.font = '700 35px ' + font;
    ctx.fillStyle = '#e3e4d5';
    ctx.fillText('7-ELEVEN  •  新育才', 16, 54, 346);
    ctx.font = '800 66px ' + font;
    ctx.fillStyle = '#92ffbd';
    ctx.fillText(amount ? '合計  ' + amount + ' 點' : '歡迎光臨', 16, 148, 350);
    map.needsUpdate = true;
  }
  updateTotal();
  const total = () => goods.reduce((n, g, i) => n + g.price * basket[i], 0);
  let open = 0,
    inLine = false,
    customers = [],
    scan = 0;
  const button = $('basket');
  const inside = () =>
    state.level === 1 &&
    !state.driving &&
    player.x > 3 &&
    player.x < 11.2 &&
    player.z > 34.55 &&
    player.z < 43.3;
  const list = () =>
    goods
      .filter((g, i) => basket[i])
      .map((g) => g.name)
      .join('、');
  function item(i) {
    basket[i] = 1 - basket[i];
    pieces[i].visible = !basket[i];
    sfx(676, 0.11, 0.12, 981);
    toast(
      (basket[i] ? '拿了' : '放回') + goods[i].name + '　·　' + (total() ? '往結帳線排隊' : '購物籃已清空')
    );
  }
  function review() {
    const options = goods.flatMap((g, i) =>
      basket[i]
        ? [
            [
              '放回' + g.name,
              () => {
                item(i);
                menu();
              },
            ],
          ]
        : []
    );
    card(
      '購物籃　' + total() + ' 點',
      '新育才門市　／　持有 ' + info.points + ' 點',
      total()
        ? list() + '。到收銀台前的綠色地貼排隊，結帳後可獲得跑步加速。'
        : '冷藏櫃有冰紅茶、鮮乳和飯糰，中央走道端架有薯片和杯麵，後面是麵包架。',
      [['繼續選購', () => menu()], ...options],
      'basket'
    );
  }
  button.onclick = review;
  function queue() {
    if (!total()) return review();
    if (total() > info.points) return review();
    if (!customers.length)
      customers = withSeed(266, () =>
        [0x3a6683, 0xb6634b].map((color, i) => {
          const a = person(false, color, i + 2);
          scene.add(a.root);
          return a;
        })
      );
    let scanned = 0;
    let time = 0,
      paid = false;
    const delay = 4.8;
    const draw = (model, x, z, yaw, speed) => {
      model.root.position.set(x, 0.086, z);
      model.root.rotation.y = yaw;
      model.pose(0.016, speed, 0, time);
    };
    function pay() {
      if (paid || time < delay || !total() || info.points < total()) return;
      paid = true;
      const cost = total();
      info.points -= cost;
      info.purchases = (info.purchases || 0) + 1;
      info.receipt = { items: list(), cost };
      persist();
      boost(12 * cost);
      basket.fill(0);
      pieces.forEach((p) => (p.visible = true));
      sfx(867, 0.17, 0.13, 1130);
      stop();
      toast('結帳成功　−' + cost + ' 點　·　餘 ' + info.points + ' 點');
    }
    const cancel = () => stop();
    start({
      type: 'queue',
      enter() {
        inLine = true;
        hero.root.visible = true;
        buttons([['Escape', '退出排隊', cancel]]);
      },
      step(dt) {
        const before = time;
        time += dt;
        scan = Math.max(0, scan - dt * 3);
        while (scanned < goods.length && time > 3.98 + scanned * 0.127) {
          if (basket[scanned]) {
            counterStock[scanned].visible = true;
            updateTotal(scanned + 1);
            scan = 1;
            sfx(1200, 0.068, 0.077, 1200);
          }
          scanned++;
        }
        if (before < delay && time >= delay) {
          buttons([
            ['KeyQ', '付款 ' + total() + ' 點', pay],
            ['Escape', '退出排隊', cancel],
          ]);
          sfx(745, 0.2, 0.13, 985);
        }
        const z = 39.73 - 1.09 * (clamp((time - 1.45) / 0.86, 0, 1) + clamp((time - 3.78) / 0.92, 0, 1));
        Object.assign(player, { x: 9.45, z, yaw: 0 });
        hero.root.position.set(9.45, 0.086, z);
        hero.root.rotation.y = 0;
        hero.pose(dt, (time > 1.45 && time < 2.31) || (time > 3.78 && time < 4.7) ? 1.2 : 0, 0, time);
      },
      render() {
        const now = Math.min(2, Math.floor((time + 0.15) / 2.33));
        status(
          '新育才門市　·　' + total() + ' 點',
          time < delay
            ? '前方 ' + Math.max(1, 2 - now) + ' 位顧客　·　請稍候'
            : list() + '　·　持有 ' + info.points + ' 點'
        );
        customers.forEach((m, i) => {
          const t = time - 1.31 - 2.33 * i;
          m.root.visible = t < 4;
          const x = 9.45 - clamp(t * 1.62, 0, 2.44);
          const z =
            37.55 +
            (i ? 1.09 * (1 - clamp((time - 1.45) / 0.86, 0, 1)) : 0) -
            clamp((t - 1.51) * 1.72, 0, 4.3);
          draw(m, x, z, t > 0 && t < 1.51 ? PI / 2 : 0, t > 0 || (i && z > 37.56 && z < 38.63) ? 1.6 : 0);
        });
        const c = view.camera;
        c.fov = c.aspect < 1 ? 89 : 65;
        const settle = clamp((time - 3.42) / 1.36, 0, 1);
        const portraitRoom = clamp((1 - c.aspect) * 1.22, 0, 0.84);
        c.position.set(
          8.94 + 0.42 * settle,
          2.214 - 0.423 * settle,
          player.z + 1.82 - (1.745 - portraitRoom) * settle
        );
        c.lookAt(9.41, 1.387, 36.29);
        hero.root.visible = settle < 0.78;
        c.updateProjectionMatrix();
      },
      dispose() {
        inLine = false;
        scan = 0;
        updateTotal();
        counterStock.forEach((m) => (m.visible = false));
        customers.forEach((m) => (m.root.visible = false));
      },
    });
  }
  function nearby() {
    if (!inside()) return;
    let i = -1,
      best = 1.78;
    for (const [index, g] of goods.entries()) {
      const dx = player.x - g.x,
        dz = player.z - g.z;
      const d = Math.hypot(dx, dz);
      const front = dx * Math.sin(g.yaw) + dz * Math.cos(g.yaw);
      if (front < 0.12 || d >= best) continue;
      if (index < 3 && player.x > 5.51) continue;
      if (index === 3 && (player.x < 6.27 || player.x > 7.82)) continue;
      if (index >= 4 && (d > 1.31 || Math.abs(dx) > 0.87)) continue;
      best = d;
      i = index;
    }
    if (i >= 0)
      return [(basket[i] ? '放回' : '拿取') + goods[i].name + '　' + goods[i].price + ' 點', () => item(i)];
    if (player.x > 8 && player.z > 36.65 && player.z < 40.65)
      return [
        total() > info.points
          ? '點數不足・調整購物籃'
          : total()
            ? '排隊結帳　' + total() + ' 點'
            : '查看購物籃',
        queue,
      ];
    return ['查看購物籃', review];
  }
  function update(dt) {
    const here = inside();
    const closeEnough = state.level === 1 && Math.hypot(player.x - 7.1, player.z - 38) < 86;
    moving.visible = closeEnough;
    if (interior) interior.visible = closeEnough;
    cooler.forEach((door, i) => {
      const near = here && player.x < 5.31 && Math.abs(player.z - goods[i].z) < 0.84;
      door.position.z = clamp(door.position.z + (near ? -1 : 1) * dt * 1.52, goods[i].z - 0.722, goods[i].z);
    });
    const close =
      state.level === 1 &&
      ((Math.abs(player.x - 7.1) < 2.3 && Math.abs(player.z - 34.64) < 2.08) ||
        (inLine && customers.some((m) => m.root.visible && m.root.position.z < 36.52)));
    const slide = clamp(open + (close ? 1 : -1) * dt * 2.8, 0, 1);
    if (slide !== open || shutters[0].position.z === 0) {
      if (!open && close) {
        sfx(824, 0.2, 0.08, 827);
        sfx(587, 0.27, 0.09, 587, 0.22);
      }
      open = slide;
      shutters.forEach((d, i) => d.position.set(7.105 + (i ? 1 : -1) * (0.58 + 1.15 * open), 0.006, 34.558));
    }
    button.hidden = !here || inLine;
    if (here) {
      const text = '購物籃　' + total() + ' 點　／　餘 ' + info.points;
      if (button.textContent !== text) button.textContent = text;
    } else if (!inLine && total() && (!close || player.z < 34.43)) {
      basket.fill(0);
      pieces.forEach((p) => (p.visible = true));
      toast('已離店，未付款的商品已放回');
    }
  }
  return { nearby, update, review, inside, scanning: () => scan };
}
