// Run against the instrumented offline build from npm test.
import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import fs from 'node:fs';
const b = await browser();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    offline: true,
  });
  const errors = [];
  p.on('pageerror', (e) => {
    console.error(e.stack?.slice(0, 460));
    errors.push(e.message);
  });
  p.on('crash', () => errors.push('crash'));
  p.setDefaultTimeout(18000);
  await p.goto(file('.preview/test.html'), { waitUntil: 'commit' });
  await p.waitForFunction(() => window.inspectGame, null, { timeout: 100000 });
  const tap = (sel) => p.locator(sel).first().tap();
  const action = (i) => p.locator('#lifeContent .choices button').nth(i).tap();
  const key = (k) => p.keyboard.press(k);
  const info = () => p.evaluate(() => inspectGame.life.info);
  const step = (n) =>
    p.evaluate((n) => {
      for (let i = 0; i < n; i++) inspectGame.simulate(1 / 90);
    }, n);
  const activity = () => p.evaluate(() => inspectGame.life.session.type);
  const app = async (id) => {
    await tap('#phone');
    await tap('[data-pocket=' + id + ']');
  };
  const pos = (x, z) =>
    p.evaluate(([x, z]) => Object.assign(inspectGame.player, { x, z, y: 0, vx: 0, vz: 0 }), [x, z]);
  const shot = async (n) => {
    fs.mkdirSync('.preview/day', { recursive: true });
    await p.evaluate(() => new Promise(requestAnimationFrame));
    await p.screenshot({ path: '.preview/day/' + n + '.jpg', quality: 92 });
  };
  await app('near');
  assert.equal(await p.locator('#phoneScreen button').count(), 7);
  await tap('[data-pocket=event0]');
  assert.match(await p.evaluate(() => inspectGame.state.goal?.name), /正門/);
  await app('delivery');
  await action(1);
  await action(0);
  assert.equal((await info()).delivery.store, 1);
  await app('delivery');
  await action(1);
  assert.equal((await info()).delivery, null);
  assert.equal((await info()).points, 15);
  await app('delivery');
  await action(0);
  await action(0);
  await step(1140);
  await pos(-1.3, 3.35);
  await shot('courier');
  await tap('#nearby');
  assert.equal((await info()).points, 8);
  assert.equal((await info()).deliveries, 1);
  assert.equal((await info()).delivery, null);
  console.log('Nearby events, walking route, delivery, cancellation and single payment passed.');
  await app('friends');
  await tap('[data-pocket^=invite]');
  const friend = await p.evaluate(() => inspectGame.life.phone.crew.id);
  assert(friend >= 0);
  await app('friends');
  await tap('[data-pocket=leave]');
  await pos(-1, -18);
  await step(3000);
  await p.evaluate(() => new Promise(requestAnimationFrame));
  await p.evaluate((i) => {
    const { player, pedestrians } = inspectGame;
    const a = pedestrians[i].p.root.position;
    Object.assign(player, { x: a.x, z: a.z + 0.7 });
  }, friend);
  await p.waitForFunction(() => !document.querySelector('#reply').hidden);
  assert.match(await p.locator('#reply').textContent(), /嗨|哈囉|今天|一起逛/);
  await step(400);
  await p.waitForFunction(() => document.querySelector('#reply').hidden);
  console.log('Contact invitation, goodbye, automatic wave on reunion and cooldown passed.');
  await p.evaluate(() => inspectGame.reset());
  await app('timetable');
  await action(0);
  assert.equal((await info()).balance, 120);
  assert.equal((await info()).points, 7);
  await action(1);
  await action(2);
  assert.equal(await activity(), 'bus');
  assert(await p.evaluate(() => inspectGame.life.bus.trip.bus.dispatch > 15));
  await tap('#busAction');
  await step(2200);
  assert(await p.evaluate(() => inspectGame.life.bus.trip.hailed && !inspectGame.life.bus.trip.bus.dispatch));
  await p.evaluate(() => {
    const { life, simulate } = inspectGame;
    for (let i = 0; i < 3700 && life.bus.trip.bus.dwell < 2; i++) simulate(1 / 90);
  });
  await shot('passengers');
  assert.equal(
    await p.evaluate(
      () =>
        inspectGame.life.bus.trip.bus.model.body.children.filter(
          (x) => x.name === '6 路換乘乘客' && x.visible
        ).length
    ),
    2
  );
  await tap('#busCancel');
  assert.equal((await info()).balance, 120);
  await p.evaluate(() => {
    inspectGame.life.info.balance = 0;
    inspectGame.life.interact();
  });
  assert.match(await p.locator('#lifeContent').textContent(), /餘額不足/);
  await action(0);
  assert.equal((await info()).balance, 20);
  await action(3);
  console.log('Departure, timed dispatch, exchanging passengers, cancelled ride and low balance passed.');
  await p.evaluate(() => {
    const { travel, destinationFor, simulate, keys } = inspectGame;
    const { f, r } = destinationFor('3412');
    travel(f, r);
    keys.add('KeyW');
    for (let i = 0; i < 88; i++) simulate(1 / 90);
    keys.clear();
  });
  await tap('#nearby');
  await tap('[data-seat="6"]');
  assert.equal(await activity(), 'study');
  const wrists = await p.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    const { hero } = inspectGame;
    return hero.limbs.map(({ palm }) => {
      const wrist = palm.getWorldPosition(hero.root.position.clone());
      return hero.root.worldToLocal(wrist).toArray();
    });
  });
  for (const [x, y, z] of wrists) {
    assert(y > 0.8 && y < 0.88, 'Wrist must clear the desktop while seated');
    assert(Math.abs(x) < 0.22 && z < -0.18, 'Hands must reach toward the keyboard');
  }
  await tap('#dayButtons [data-key=KeyQ]');
  await tap('#dayButtons [data-key=KeyE]');
  await action(1);
  await p.locator('textarea').fill('電腦教室的筆記 abc 0123');
  await tap('#lifeContent .primary');
  await action(1);
  assert.equal(await p.locator('textarea').inputValue(), '電腦教室的筆記 abc 0123');
  await tap('#lifeContent .primary');
  await action(0);
  await action(2);
  assert.match(await p.locator('#lifeTitle').textContent(), /再試/);
  await action(0);
  await action(0);
  assert.match(await p.locator('#lifeTitle').textContent(), /繳交/);
  await action(0);
  await step(850);
  await tap('#dayButtons [data-key=KeyQ]');
  assert.equal((await info()).points, 11);
  await tap('#dayButtons [data-key=Escape]');
  await tap('#lift');
  await tap('#floors button:not(:disabled)');
  await step(100);
  assert.equal(await activity(), 'lift');
  await tap('#dayButtons [data-key=Escape]');
  assert.equal(await p.evaluate(() => inspectGame.state.level), 4);
  await key('e');
  await tap('#floors button:not(:disabled)');
  await step(301);
  await shot('elevator-mobile');
  assert.equal(await activity(), 'lift');
  await step(600);
  assert.equal(await p.evaluate(() => inspectGame.state.level), 9);
  console.log(
    'Touch seating, note persistence, quiz retry, attendance, lift cancellation and 4F to 9F passed.'
  );
  await p.evaluate(() => inspectGame.reset());
  await tap('#activities');
  await tap('[data-action=shop]');
  await key('q');
  assert.match(await p.locator('#lifeContent').textContent(), /進店選購/);
  await action(0);
  await p.evaluate(() => {
    const { keys, simulate } = inspectGame;
    keys.add('KeyW');
    for (let j = 0; j < 158; j++) simulate(1 / 90);
    keys.clear();
  });
  assert(await p.evaluate(() => inspectGame.player.z > 36.5));
  await pos(5, 36.8);
  await key('q');
  await pos(9.45, 39.73);
  await key('q');
  assert.equal(await activity(), 'queue');
  await step(130);
  await key('Escape');
  assert.equal((await info()).points, 11);
  await key('q');
  await step(500);
  await tap('#dayButtons [data-key=KeyQ]');
  assert.equal((await info()).points, 6);
  assert.equal((await info()).receipt.cost, 5);
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('nutc-v2-campus')).balance), 20);
  console.log('Walk-in store, item pickup, queue cancellation, resume, checkout and saved balance passed.');
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
