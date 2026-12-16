// Use the instrumented offline page from npm test. Accelerate with the same fixed steps as gameplay.
import assert from 'node:assert/strict';
import { browser, file } from './browser.mjs';
import { platform } from '../src/transitPlan.js';
const b = await browser();
try {
  for (const touch of [false, true]) {
    const p = await b.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1250, height: 760 },
      hasTouch: touch,
      isMobile: touch,
      offline: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('crash', () => errors.push('crash'));
    await p.goto(file('.preview/test.html') + '#bus', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    const use = async (id, code) =>
      touch ? p.locator('#' + id).tap({ timeout: 8000 }) : p.keyboard.press(code);
    const choose = async (n) =>
      touch ? p.locator('.choices button').nth(n).tap() : p.keyboard.press('Digit' + (n + 1));
    const advance = async (stage, time = 91) => {
      const snap = await p.evaluate(
        async ([stage, time]) => {
          const { life, simulate, player, state } = inspectGame;
          for (let j = 0; j < time * 90 && life.bus.trip?.stage !== stage; j++) simulate(1 / 90);
          await new Promise(requestAnimationFrame);
          const q = life.bus.trip;
          const ok = [...document.querySelectorAll('#busHud button')]
            .filter((el) => el.offsetWidth)
            .every((el) => {
              const r = el.getBoundingClientRect();
              return r.x >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.y >= 0;
            });
          return {
            stage: q?.stage,
            at: q?.bus.at?.index,
            x: q?.bus.x,
            door: q?.bus.doors,
            bell: q?.bell,
            dir: q?.bus.dir,
            view: q?.mode,
            ok,
            seat: q?.seat,
            pending: !!q?.bus.pending,
            hailed: q?.hailed,
            missedHail: q?.missedHail,
            speed: q?.bus.speed,
            kneel: q?.bus.kneel,
            paused: state.paused,
          };
        },
        [stage, time]
      );
      assert.equal(snap.stage, stage, JSON.stringify(snap));
      assert(snap.ok);
      if (['arrived', 'ready', 'through'].includes(stage)) assert.equal(snap.door, 1);
      return snap;
    };
    const action = () => use('busAction', 'q');
    const menu = async () => {
      await use('activities', 'j');
      await p.locator('[data-action=bus]').click();
    };
    const move = async (target, axis = 'x') => {
      // Press real keys or push the on-screen pad, then advance the same fixed-step loop.
      const pad = p.locator('#busPad');
      if (touch) {
        const r = await pad.boundingBox();
        assert(r);
        await p.mouse.move(r.x + r.width / 2, r.y + 6);
        await p.mouse.down();
      } else await p.keyboard.down('w');
      const snap = await p.evaluate(
        ([target, axis]) => {
          const { life, simulate } = inspectGame;
          for (let j = 0; j < 900; j++) {
            const q = life.bus.trip;
            if (!q || (axis === 'z' && q.z >= target) || (axis === 'x' && q.x >= target)) break;
            simulate(1 / 90);
          }
          const q = life.bus.trip;
          return q ? [q.stage, q.x, q.z, q.look, q.seat] : [];
        },
        [target, axis]
      );
      if (touch) await p.mouse.up();
      else await p.keyboard.up('w');
      return snap;
    };
    let expectedBalance = 100;
    const balance = () => p.evaluate(() => inspectGame.life.info.balance);
    const enter = async () => {
      assert.equal(await balance(), expectedBalance);
      const a = await move(-0.51, 'z');
      assert(a[0] === 'board' && a[2] >= -0.52, JSON.stringify(a));
      const still = await p.evaluate(() => {
        const { life, simulate } = inspectGame,
          q = life.bus.trip;
        const x = q.x,
          z = q.z;
        for (let i = 0; i < 360; i++) simulate(1 / 90);
        return q.stage === 'board' && q.x === x && q.z === z && q.bus.doors === 1;
      });
      assert(still, 'walking in must not start the ride without tapping a card');
      await action();
      await advance('ride', 3);
      expectedBalance -= 10;
      assert.equal(await balance(), expectedBalance);
      await use('busTurn', 'r');
      const m = await move(0.64);
      assert(m[1] > 0.62 && m[1] < 1.17, JSON.stringify(m));
    };
    const leave = async (dir, index) => {
      const at = platform(dir, index);
      await action(); // turn to the aisle without changing passenger location
      const rear = await move(2.078);
      assert(rear[1] >= 1.696 && rear[1] < 2.505, JSON.stringify(rear));
      await action();
      await advance('leave', 3);
      if (await p.locator('#busAction').isVisible()) await action();
      const out = await move(999);
      assert.equal(out.length, 0, JSON.stringify(out));
      const end = await p.evaluate(async () => {
        const { life, player, simulate, blocks, nav, keys, state } = inspectGame;
        const before = { ...player };
        const inside = blocks.some(
          (o) => Math.abs(player.x - o.x) < o.w / 2 + 0.316 && Math.abs(player.z - o.z) < o.d / 2 + 0.316
        );
        keys.add('KeyW');
        for (let j = 0; j < 25; j++) simulate(1 / 90);
        keys.clear();
        return {
          type: life.session.type,
          x: before.x,
          z: before.z,
          inside,
          moved: Math.hypot(player.x - before.x, player.z - before.z),
          visible: !document.getElementById('hud').hidden,
          points: life.info.points,
        };
      });
      assert(end.visible && !end.type && !end.inside && end.moved > 0.14, JSON.stringify(end));
      assert(Math.abs(end.x - at.x) < 10 && Math.abs(end.z - at.landing) < 0.25);
      assert.equal(end.points, 15);
      assert.equal(await balance(), expectedBalance);
    };
    const hail = async () => {
      if (await p.evaluate(() => !!inspectGame.life.bus.trip.bus.pending)) await action();
      const doors = await advance('ready', 32);
      assert(doors.hailed && doors.kneel === 1 && doors.speed === 0);
    };
    assert.equal(await p.locator('#modal').isVisible(), false);
    assert.match(await p.locator('#nearby').textContent(), /臺中公園/);
    await menu();
    // Start this case with a fresh approach even when a slow first draw left the bus in the bay.
    await p.evaluate(() => {
      const v = inspectGame.life.bus.flow.buses.find((bus) => bus.dir === 1);
      v.index = 0;
      v.at = null;
    });
    await choose(0);
    const geometry = await p.evaluate(() =>
      inspectGame.life.bus.flow.buses.map(({ model, w }) => {
        const front = model.root.getObjectByName('Front hub'),
          rear = model.root.getObjectByName('Rear hub');
        return [model.root.name, 2 * w, rear.position.x - front.position.x];
      })
    );
    assert.deepEqual(geometry, Array(2).fill(['FOXTRON Model T', 11.94, 6]));
    assert((await advance('miss', 24)).missedHail);
    await action();
    await hail();
    assert(!(await advance('miss', 16)).missedHail);
    await action();
    await hail();
    await use('busCancel', 'Escape');
    assert(await p.locator('#hud').isVisible());
    await use('nearby', 'q');
    await hail();
    await enter();
    await use('busGrip', 'g');
    const held = await p.evaluate(() => {
      const { life, simulate } = inspectGame;
      const q = life.bus.trip,
        held = q.grip,
        x = q.x,
        z = q.z;
      for (let j = 0; j < 42; j++) simulate(1 / 90);
      return (
        !!held &&
        q.bus.model.rings.includes(held) &&
        q.grip === held &&
        q.reach === 1 &&
        q.x === x &&
        q.z === z
      );
    });
    assert(held, 'grasp a real loop and stay in place');
    await use('busGrip', 'g');
    assert(await p.evaluate(() => !inspectGame.life.bus.trip.grip), 'manual release');
    await use('busGrip', 'g');
    await use('busSeat', 'e');
    assert(await p.evaluate(() => !inspectGame.life.bus.trip.grip), 'sitting releases the loop');
    const seated = await advance('ride');
    assert(seated.seat !== 0);
    const still = await p.evaluate(() => {
      const { life, simulate } = inspectGame,
        q = life.bus.trip,
        x = q.x,
        z = q.z,
        busX = q.bus.x;
      for (let k = 0; k < 181; k++) simulate(1 / 90);
      return q.x === x && q.z === z && Math.abs(q.bus.x - busX) > 1;
    });
    assert(still, 'a stationary rider must stay in the same seat on a moving bus');
    await use('busSeat', 'e');
    await p.evaluate(() => {
      for (let j = 0; j < 72; j++) inspectGame.simulate(1 / 90);
    });
    const bellPoint = await p.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      const { life, view } = inspectGame;
      const { body, bells } = life.bus.trip.bus.model;
      const button = bells.find((b) => b.x === -0.89 && b.z < 0) ?? bells[5];
      const v = body.localToWorld(button.clone()).project(view.camera);
      return { x: ((1 + v.x) * innerWidth) / 2, y: ((1 - v.y) * innerHeight) / 2 };
    });
    if (touch) await p.touchscreen.tap(bellPoint.x, bellPoint.y);
    else await p.mouse.click(bellPoint.x, bellPoint.y);
    assert((await advance('ride')).bell, '3D stop button should ring');
    await use('busView', 'c');
    await use('busFast', 'x');
    await use('busCancel', 'Escape');
    assert(await p.locator('#breakPane').isVisible());
    await p.locator('#breakPane button').click();
    const ride = await advance('ride');
    assert(ride.bell && ride.view === 1);
    const mall = await advance('arrived');
    assert.equal(mall.at, 2);
    await leave(1, 2);
    for (const [choice, dir, stop, ring] of [
      [2, -1, 1, true],
      [1, -1, 0, false],
      [3, 1, 1, true],
      [3, 1, 2, false],
    ]) {
      await menu();
      await choose(choice);
      await hail();
      await enter();
      if (ring) await action();
      if (stop === 2) await advance('through');
      const snap = await advance('arrived');
      assert.equal(snap.at, stop);
      assert.equal(snap.bell, ring);
      await leave(dir, stop);
    }
    const bridge = await p.evaluate(() => {
      const { state, reset, player, keys, simulate } = inspectGame;
      reset();
      Object.assign(player, { x: -94.4, z: 4.736 });
      const path = [];
      for (const [x, z] of [
        [-107.6, 4.736],
        [-107.6, 29.06],
        [-120.9, 29.06],
        [-107.6, 29.06],
        [-107.6, 4.736],
        [-94.4, 4.736],
      ]) {
        keys.add('KeyW');
        for (let j = 0; j < 860 && Math.hypot(player.x - x, player.z - z) > 0.07; j++) {
          state.camYaw = Math.atan2(player.x - x, player.z - z);
          simulate(1 / 90);
        }
        keys.clear();
        for (let k = 0; k < 16; k++) simulate(1 / 90);
        path.push({
          height: player.deck,
          x: player.x,
          z: player.z,
          dist: Math.hypot(player.x - x, player.z - z),
        });
      }
      return path;
    });
    assert(
      bridge.every((q, i) => q.dist < 0.38 && (i % 3 === 2 ? q.height === 0 : q.height > 5.7)),
      JSON.stringify(bridge)
    );
    // Sweep oriented vehicle rectangles through both bays and the entire modelled road.
    const contacts = await p.evaluate(() => {
      const { life, blocks } = inspectGame;
      const { flow } = life.bus;
      const hits = new Set();
      const fixed = blocks.filter((b) => b.front >= 6.8 && b.back <= 27.2 && b.h > 0.24);
      for (let i = 0; i < 166 * 30; i++) {
        flow.step(1 / 30);
        for (const v of flow.buses) {
          const u = Math.cos(v.slope),
            w = Math.sin(v.slope);
          for (const b of fixed) {
            const a = b.x - v.x,
              c = b.z - v.z;
            if (
              Math.abs(a) > v.w * u + v.d * Math.abs(w) + b.w / 2 ||
              Math.abs(c) > v.w * Math.abs(w) + v.d * u + b.d / 2
            )
              continue;
            if (
              Math.abs(a * u - c * w) > v.w + (u * b.w) / 2 + (Math.abs(w) * b.d) / 2 ||
              Math.abs(c * u + a * w) > v.d + (Math.abs(w) * b.w) / 2 + (u * b.d) / 2
            )
              continue;
            hits.add([b.x, b.z, b.d, b.h].join('/'));
          }
        }
      }
      return [...hits];
    });
    assert.deepEqual(contacts, []);
    assert.deepEqual(errors, []);
    console.log(
      touch ? 'Portrait touch' : 'Desktop keyboard',
      'passed both directions, hailing, missed bus, retry, pause, two readers, holding a strap, seating and free movement, 3D bell, through ride, alighting, bridge and curb clearance.'
    );
    await p.close();
  }
} finally {
  await b.close();
}
