// The menus, point costs and preparation times are game mechanics.
export const stands = [
  ['漢堡王', 42.32, 32.27, '小漢堡', 6, '脆薯', 3],
  ['魚刺人雞蛋糕', -0.61, 31.79, '原味雞蛋糕', 3, '奶油雞蛋糕', 4],
  ['七盞茶', -8.76, 41.99, '紅茶', 2, '珍珠奶茶', 4],
  ['50 嵐', -8.76, 92.24, '四季春', 2, '鮮奶茶', 4],
  ['福州包', -8.76, 96.57, '福州包', 3, '雙份福州包', 5],
  ['精緻雞爪凍', -8.76, 114.33, '雞爪凍', 4, '滷味拼盤', 6],
];
export function streetFood({ player, state, visit, card, info, persist, sfx, toast, menu, boost }) {
  let order = null;
  const where = (i) => (stands[i][2] > 35 ? '育才街' : '三民路');
  const status = () =>
    order ? stands[order.i][0] + (order.left > 0 ? '・準備中' : '・可以取餐') : '三民路與育才街・6 間店';
  function counter(i) {
    const stand = stands[i];
    if (order) {
      const o = order;
      const there = o.i === i;
      const choices = [];
      if (there && !o.left) {
        choices.push([
          '取餐　−' + o.cost + ' 點',
          () => {
            if (order !== o || o.left || info.points < o.cost) return;
            info.points -= o.cost;
            persist();
            boost(10 * o.cost);
            order = null;
            menu();
            sfx(544, 0.16, 0.144, 915);
            toast(o.item + ' 到手！奔跑加速 ' + 10 * o.cost + ' 秒');
          },
          info.points < o.cost,
        ]);
      }
      choices.push(
        ['繼續逛街', () => menu()],
        [
          '取消訂單，不扣點',
          () => {
            order = null;
            menu();
            toast('已取消點餐');
          },
        ]
      );
      card(
        o.item,
        stands[o.i][0] + '　／　外帶單',
        !there
          ? '請先到原店取餐或取消訂單。'
          : o.left
            ? '餐點準備中，回到街上繼續等候。'
            : info.points < o.cost
              ? '點數不足，可先參加活動賺點數。'
              : '已備好，取餐時再扣點。',
        choices
      );
      return;
    }
    card(
      stand[0],
      where(i) + '　／　' + info.points + ' 點',
      '遊戲模擬菜單。點餐後約 5 秒取餐，取餐才會扣點。每點可換 10 秒奔跑加速。',
      [
        ...[3, 5].map((j) => [
          stand[j] + '　−' + stand[j + 1] + ' 點',
          () => {
            if (order || info.points < stand[j + 1]) return;
            order = { i, item: stand[j], cost: stand[j + 1], left: 5 };
            menu();
            sfx(642, 0.16, 0.082, 942);
            toast('已點 ' + stand[j] + '　·　請稍候');
          },
          info.points < stand[j + 1],
        ]),
        ['離開', () => menu()],
      ]
    );
  }
  function nearby() {
    if (state.level !== 1 || player.deck || state.driving) return;
    const i = stands.findIndex(
      ([, x, z], k) =>
        Math.abs(x - player.x) < (k === 0 ? 4.131 : k === 1 ? 2.76 : 3.345) &&
        Math.abs(z - player.z) < (k < 2 ? 2.553 : 2.105)
    );
    if (i < 0) return;
    const label = order?.i === i ? (order.left ? '準備中 ' + Math.ceil(order.left) + ' 秒' : '取餐') : '點餐';
    return [stands[i][0] + '・' + label, () => counter(i)];
  }
  function list() {
    if (state.rideGoal || state.driving || state.race) return;
    card(
      '想吃什麼？',
      '街邊外帶　／　' + info.points + ' 點',
      '選一家店前往門口。靠近後按 Q 或點畫面上的店名點餐。菜單和點數為遊戲設定。',
      stands.map(([name, x, z], i) => [
        order?.i === i ? status() : where(i) + '　·　' + name,
        () => visit([name, x, z, z > 35 ? -Math.PI / 2 : Math.PI, 0.112, 3]),
      ]),
      'takeout'
    );
  }
  function step(dt) {
    if (!order?.left) return;
    order.left = Math.max(0, order.left - dt);
    if (!order.left) {
      sfx(880, 0.131, 0.126);
      sfx(1134, 0.183, 0.147, 1134, 0.131);
      toast(stands[order.i][0] + '　·　餐點好了！');
    }
  }
  return { list, nearby, step, status };
}
