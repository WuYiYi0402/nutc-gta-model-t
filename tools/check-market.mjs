// Run after npm test. Walk from the arcade, through both aisles, then out again.
import { browser, file } from './browser.mjs';
import assert from 'node:assert/strict';
const b = await browser();
try {
  const p = await b.newPage({ offline: true, viewport: { width: 1180, height: 740 } });
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 220));
  });
  p.on('crash', () => errors.push('renderer crashed'));
  await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 110000 });
  await p.keyboard.press('j');
  await p.locator('[data-action=shop]').click();
  const result = await p.evaluate(() => {
    const { life, player, keys, state, simulate } = inspectGame;
    const step = (n) => {
      for (let j = 0; j < n; j++) simulate(1 / 90);
    };
    const walk = (x, z) => {
      let n = 0;
      keys.add('KeyW');
      while (Math.hypot(x - player.x, z - player.z) > 0.236) {
        if (++n > 275) throw new Error('Blocked at ' + [player.x, player.z] + ' going to ' + [x, z]);
        state.camYaw = Math.atan2(player.x - x, player.z - z);
        step(1);
      }
      keys.clear();
      step(18);
      if (Math.hypot(x - player.x, z - player.z) > 0.155) throw new Error('Missed waypoint ' + [x, z]);
    };
    const picks = [];
    function take(x, z, name) {
      walk(x, z);
      const [label, run] = life.daily.market.nearby();
      if (!label.includes('拿取' + name)) throw new Error(name + ' not reachable, got ' + label);
      run();
      if (!life.daily.market.nearby()?.[0].includes('放回' + name)) throw new Error('Cannot return ' + name);
      picks.push(name);
    }
    walk(7.04, 36.65);
    take(5.94, 37.11, '海鹽薯片');
    take(4.83, 36.8, '冰紅茶');
    take(4.83, 39.1, '鮮乳');
    take(4.83, 41.4, '海苔飯糰');
    walk(4.83, 41.78);
    take(7.05, 41.78, '奶油麵包');
    walk(7.05, 37.96);
    take(8.21, 37.94, '紅燒牛肉麵');
    walk(9.45, 37.94);
    walk(9.45, 39.73);
    const [text, review] = life.daily.market.nearby();
    if (!text.includes('點數不足')) throw new Error(text);
    review();
    for (const name of ['冰紅茶', '鮮乳']) {
      const target = [...document.querySelectorAll('#lifeContent button')].find(
        (e) => e.textContent === '放回' + name
      );
      target.click();
      if (name === '冰紅茶') life.daily.market.review();
    }
    life.interact();
    if (life.session.type !== 'queue') throw new Error('Cannot queue');
    step(78);
    life.control('KeyQ');
    life.control('Escape');
    if (life.info.points !== 15 || life.session.type) throw new Error('Early payment or cancellation failed');
    life.interact();
    step(460);
    life.control('KeyQ');
    if (life.info.receipt.cost !== 12 || life.info.points !== 3 || life.info.purchases !== 1)
      throw new Error('Incorrect payment');
    walk(9.45, 37.5);
    walk(7.03, 37.5);
    walk(7.03, 31.47);
    return [picks.length, life.info.receipt.cost, life.info.points, life.daily.market.inside()];
  });
  assert.deepEqual(result, [6, 12, 3, false]);
  assert.deepEqual(errors, []);
  console.log(
    'Arcade to store and back, six items, both ends of the aisles, insufficient points, returns, cancellation and one checkout passed.'
  );
} finally {
  await b.close();
}
