// npm test creates the instrumented offline build used by this test.
import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';

const b = await browser();
try {
  const p = await b.newPage({ offline: true, viewport: { width: 1152, height: 740 } });
  const errors = [];
  p.on('pageerror', (e) => {
    if (errors.length < 4) errors.push(String(e));
  });
  const open = async () => {
    await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 80000 });
  };
  await open();
  const key = (k) => p.keyboard.press(k);
  const click = (id) => p.locator(id).first().click({ timeout: 20000 });
  async function go(name) {
    await key('j');
    await click('[data-action="' + name + '"]');
    await p.waitForTimeout(220);
  }
  const state = () => p.evaluate(() => inspectGame.life.info);
  // The starting position faces the gate. Paint is available in or beside the car.
  await key('f');
  await key('q');
  await click('[aria-label="海洋藍"]');
  await key('Escape');
  assert.equal((await state()).carColor, 0);
  await key('q');
  await click('[aria-label="海洋藍"]');
  await click('#applyPaint');
  assert.equal((await state()).points, 5);
  await key('q');
  await click('#applyPaint');
  assert.equal((await state()).points, 5);
  await key('f');
  await go('order');
  await key('q');
  await click('.choices button');
  assert.equal((await state()).stage, 1);
  const walk = () =>
    p.evaluate(() => {
      const { player, keys, simulate, life, state } = inspectGame;
      const waypoints = state.path.slice(1).map((p) => ({ x: p.x, z: p.z }));
      if (!waypoints.some((p) => p.x === 4.38)) throw Error('Missing crossing on delivery route');
      let n = 0;
      keys.add('KeyW');
      for (const pt of waypoints) {
        while (Math.hypot(pt.x - player.x, pt.z - player.z) > 0.38) {
          if (++n > 5000)
            throw Error('Blocked at ' + JSON.stringify({ x: player.x, z: player.z, pt, waypoints }));
          state.camYaw = Math.atan2(player.x - pt.x, player.z - pt.z);
          simulate(1 / 90);
        }
      }
      keys.clear();
      for (let k = 0; k < 45; k++) simulate(1 / 90);
      life.update(0.01, 4);
      return document.querySelector('#nearby span').textContent;
    });
  assert.match(await walk(), /領取/);
  await key('q');
  await click('.choices button');
  assert.equal((await state()).stage, 2);
  assert.match(await walk(), /阿岳/);
  await key('q');
  await click('.choices button');
  assert.deepEqual([(await state()).orders, (await state()).points, (await state()).stage], [1, 30, 0]);
  await go('shop');
  await p.evaluate(() => Object.assign(inspectGame.player, { x: 5, z: 36.8 }));
  await key('q');
  await p.evaluate(() => Object.assign(inspectGame.player, { x: 9.45, z: 39.73 }));
  await key('q');
  await p.evaluate(() => {
    for (let j = 0; j < 450; j++) inspectGame.simulate(1 / 90);
  });
  await key('q');
  assert.equal((await state()).points, 25);
  assert.ok(await p.evaluate(() => inspectGame.life.speed > 7.8));
  await go('bus');
  await click('.choices button');
  assert.ok(await p.locator('#busHud').isVisible());
  await key('Escape');
  await click('#nearby');
  assert.equal(await p.evaluate(() => inspectGame.life.bus.trip.origin.dir), 1);
  await click('#busCancel');
  assert.ok(await p.locator('#hud').isVisible());
  console.log('Walking route, two handoffs, store, bus stop and saved paint passed.');
  const report = await p.evaluate(() => {
    const { life, simulate, menu, player, blocks } = inspectGame;
    const go = (id) => {
      life.hub();
      document.querySelector('[data-action=' + id + ']').click();
    };
    const play = () => document.getElementById('perform').click();
    const result = () => document.getElementById('lifeTitle').innerText;
    const mark = () => parseFloat(document.querySelector('#power i').style.left);
    const results = [];
    for (const offset of [0, -23]) {
      go('ball');
      let i = 0;
      while (life.session.type && i++ < 3600) {
        simulate(1 / 90);
        if (!life.session.type) break;
        life.session.render();
        const zone = document.getElementById('target').style;
        if (
          mark() >= parseFloat(zone.left) + parseFloat(zone.width) * 0.5 + offset &&
          !document.getElementById('perform').disabled
        )
          play();
      }
      results.push(result());
      menu();
    }
    for (const push of [false, true]) {
      go('run');
      let i = 0;
      while (life.session.type && i++ < 5100) {
        simulate(1 / 90);
        if (!life.session.type) break;
        if (i % 6 === 0) {
          life.session.render();
          if (push && Math.abs(mark() - 55) < 4) play();
          const { x, z } = player;
          if (
            blocks.some(
              (o) => x > o.left - 0.32 && x < o.right + 0.32 && z > o.back - 0.32 && z < o.front + 0.32
            )
          )
            throw Error('Track obstruction ' + x + ', ' + z);
        }
      }
      results.push(result());
      menu();
    }
    return results;
  });
  assert.match(report[0], /5 球/);
  assert.match(report[1], /0 球/);
  assert.match(report[2], /完跑/);
  assert.match(report[3], /贏了/);
  console.log('Challenge results', report);
  await go('rest');
  await key('t');
  const download = p.waitForEvent('download', { timeout: 13000 });
  await key('p');
  const photo = await download;
  assert.match(photo.suggestedFilename(), /\.jpg$/);
  assert.equal(await photo.failure(), null);
  await key('q');
  assert.equal(await p.evaluate(() => inspectGame.life.session.type), '');
  await go('notes');
  await p.waitForFunction(() => document.getElementById('locEn').textContent.includes('6601'));
  await key('q');
  await click('#writeBoard');
  const draw = async () => {
    await p.locator('#drawing').waitFor({ state: 'visible', timeout: 5000 });
    const r = await p.locator('#drawing').boundingBox();
    await p.mouse.move(r.x + r.width * 0.28, r.y + r.height * 0.2);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.72, r.y + r.height * 0.8, { steps: 9 });
    await p.mouse.up();
  };
  await draw();
  await click('#clearBoard');
  await click('#undo');
  await click('#keepBoard');
  const read = () => p.evaluate(() => localStorage.getItem('nutc-v2-board-hong-6-6601'));
  assert.ok(JSON.parse(await read())[0].length > 10);
  await p.reload();
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 80000 });
  const after = await state();
  assert.ok(
    after.carColor === 1 && after.best === 5 && after.orders === 1 && after.run < 30.5 && after.run > 20
  );
  await go('notes');
  await key('q');
  await click('#writeBoard');
  assert.equal(await p.locator('#undo').isEnabled(), true);
  await click('#clearBoard');
  await click('#keepBoard');
  assert.deepEqual(JSON.parse(await read()), []);
  await p.setViewportSize({ width: 390, height: 844 });
  await key('r');
  await click('#activities');
  assert.equal(await p.locator('#lifePane').evaluate((el) => el.scrollWidth <= el.clientWidth), true);
  await click('[data-action=ball]');
  await click('#perform');
  await click('#goBack');
  assert.equal(await p.locator('#hud').isVisible(), true);
  assert.deepEqual(errors, []);
  console.log('Garden photo, chalk, reload, mobile controls and exit passed.');
} finally {
  await b.close();
}
