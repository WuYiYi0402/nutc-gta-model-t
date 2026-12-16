import { browser, file } from './browser.mjs';
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
const shots = process.argv.includes('--shots');
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1360, height: 850 },
      offline: true,
      isMobile: mobile,
      hasTouch: mobile,
      acceptDownloads: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('crash', () => errors.push('crash'));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const label = mobile ? 'phone' : 'desktop';
    p.setDefaultTimeout(9000);
    const open = async () => {
      await p.goto(file('.preview/test.html'));
      await p.waitForFunction(() => window.inspectGame, null, { timeout: 60000 });
    };
    const click = (s) => (mobile ? p.locator(s).tap() : p.locator(s).click());
    const choose = (id) => click('[data-pocket="' + id + '"]');
    const key = (k) => p.keyboard.press(k);
    const home = () => (mobile ? click('#phone') : key('n'));
    const shot = async (name) => {
      if (!shots) return;
      await p.waitForTimeout(180);
      await p.screenshot({ path: '.preview/' + label + '-' + name + '.jpg', quality: 94 });
    };
    const world = async (x, z, yaw = 0) => {
      await p.evaluate(
        ([x, z, yaw]) => {
          const { state, player } = inspectGame;
          Object.assign(player, { x, z, yaw, vx: 0, vz: 0 });
          Object.assign(state, { view: 0, camYaw: yaw, pitch: -0.04 });
        },
        [x, z, yaw]
      );
      await p.waitForTimeout(280);
    };
    const info = () => p.evaluate(() => inspectGame.life.info);
    await open();
    await home();
    await shot('pocket');
    assert(
      await p.evaluate(
        () =>
          document.querySelector('#handset').scrollWidth <= document.querySelector('#handset').clientWidth + 1
      )
    );
    await choose('friends');
    await choose('invite21');
    await p.waitForFunction(() => inspectGame.life.phone.crew.id === 21);
    const walk = await p.evaluate(() => {
      const { player, state, simulate, keys, life, blocks } = inspectGame;
      const crew = life.phone.crew;
      const errors = [];
      // All positions, turns and stairs are exercised by the regular game controller.
      for (const [x, z] of [
        [-1.25, 6],
        [-1.25, -12],
        [0, -19.8],
        [0, -27],
        [2.53, -32],
        [2.53, -42],
        [2.53, -49],
        [0, -61],
        [0, -74],
        [-1, -85],
      ]) {
        keys.add('KeyW');
        keys.add('ShiftLeft');
        let n = 0;
        while (Math.hypot(x - player.x, z - player.z) > 0.15 && n++ < 610) {
          state.camYaw = Math.atan2(player.x - x, player.z - z);
          simulate(1 / 90);
          if (n % 3 === 0) {
            life.update(1 / 30, n / 90);
            const q = crew.model.root.position;
            if (
              !crew.model.root.visible ||
              !Number.isFinite(q.x + q.z) ||
              Math.hypot(q.x - player.x, q.z - player.z) > 6
            )
              errors.push('missing partner at ' + x + ' ' + z);
            if (
              blocks.some(
                (o) =>
                  o.h > 0.24 &&
                  q.x > o.left - 0.2 &&
                  q.x < o.right + 0.2 &&
                  q.z > o.back - 0.2 &&
                  q.z < o.front + 0.2
              )
            )
              errors.push('overlap at ' + q.x + ',' + q.z);
          }
        }
        if (n >= 610) errors.push('stuck ' + x + ' ' + z);
      }
      keys.clear();
      for (let j = 0; j < 70; j++) {
        simulate(1 / 90);
        life.update(1 / 90, j / 90);
      }
      return [...new Set(errors)].slice(0, 6);
    });
    assert.deepEqual(walk, []);
    console.log(label, 'walked from street through gate and stairs to Changming with companion');
    await home();
    await choose('friends');
    await choose('wait');
    assert(await p.evaluate(() => inspectGame.life.phone.crew.waiting));
    await home();
    await choose('friends');
    await choose('wait');
    for (const [i, x, z] of [
      [0, 0, -19.8],
      [1, -1.48, -29.35],
      [2, 20, -27.46],
      [3, -1.23, -85.3],
      [0, 0, -19.8],
    ]) {
      await world(x, z);
      await p.waitForFunction(() => document.querySelector('#nearby span').textContent.includes('合照'));
      if (mobile) await click('#nearby');
      else await key('q');
      await choose('pose1');
      await choose('pose0');
      if (!i) await shot('pair');
      await choose('shutter');
      if (shots)
        fs.writeFileSync(
          '.preview/' + label + '-photo' + i + '.jpg',
          Buffer.from((await p.locator('.pairPhoto').getAttribute('src')).split(',')[1], 'base64')
        );
      await choose('walk');
    }
    assert.equal((await info()).points, 65, '4 stamps and completion paid once');
    console.log(label, 'four portraits and retake');
    await home();
    await choose('friends');
    await choose('catch');
    await p.waitForFunction(() => inspectGame.life.session.type === 'catch');
    await shot('catch');
    if (mobile) await click('[data-lane="-1"]');
    else await key('a');
    assert.equal(await p.locator('[data-lane="-1"]').getAttribute('aria-pressed'), 'true');
    await click('#goBack');
    const results = await p.evaluate(() => {
      const { life, simulate, menu, keys } = inspectGame;
      const el = (id) => document.querySelector('[data-pocket="' + id + '"]');
      const out = [];
      for (const miss of [false, true]) {
        life.phone.contacts();
        el('catch').click();
        let n = 0;
        while (life.session.type === 'catch' && n++ < 3000) {
          simulate(1 / 90);
          const text = document.getElementById('verdict').innerText;
          if (text.startsWith('往') || text.startsWith('接住中間')) {
            const lane = text.startsWith('往') ? '左中右'.indexOf(text[1]) - 1 : 0;
            life.session.lane(miss ? (lane === 0 ? 1 : 0) : lane);
          }
        }
        out.push(document.querySelector('#lifeTitle').innerText);
        menu();
        keys.clear();
      }
      return out;
    });
    assert.match(results[0], /5 \/ 5/);
    assert.match(results[1], /0 \/ 5/);
    assert.equal((await info()).points, 85);
    await home();
    await choose('friends');
    await choose('leave');
    await open();
    assert.equal((await info()).points, 85);
    await home();
    await choose('album');
    assert.equal(await p.locator('.appRow img').count(), 4);
    await choose('spot0');
    const downloaded = p.waitForEvent('download');
    await choose('download');
    assert.equal(await (await downloaded).failure(), null);
    await choose('walk');
    console.log(label, 'catch', results, 'photo persistence and JPEG download passed');
    for (const k of mobile ? [0] : [0, 1, 2]) {
      await home();
      await choose('rides');
      await choose('ride' + k);
      await choose('acceptRide');
      await key('f');
      await p.waitForFunction(() => inspectGame.state.driving);
      const travel = () =>
        p.evaluate(() => {
          const { state, car, simulate, keys } = inspectGame;
          const dest = state.goal;
          for (const a of [dest.corner, dest].filter(Boolean)) {
            let n = 0;
            while (Math.hypot(car.x - a.x, car.z - a.z) > (a === dest ? 1.8 : 4.3) && n++ < 3200) {
              const dx = car.x - a.x,
                dz = car.z - a.z,
                d = Math.hypot(dx, dz);
              const angle = Math.atan2(
                Math.sin(Math.atan2(dx, dz) - car.yaw),
                Math.cos(Math.atan2(dx, dz) - car.yaw)
              );
              keys.clear();
              if (Math.abs(car.v) < Math.min(d * 1.4 + 1, 12)) keys.add('KeyW');
              if (Math.abs(car.v) > Math.min(d * 1.4 + 2, 13)) keys.add('Space');
              if (angle > 0.09) keys.add('KeyA');
              if (angle < -0.09) keys.add('KeyD');
              simulate(1 / 90);
            }
            if (n >= 3200) return { car, a };
          }
          keys.clear();
          keys.add('Space');
          for (let i = 0; i < 72; i++) simulate(1 / 90);
          keys.clear();
          return null;
        });
      assert.equal(await travel(), null);
      await p.waitForFunction(() => document.querySelector('#nearby span').textContent.includes('上車'));
      if (k === 0) {
        await shot('pickup');
        if (mobile) await click('#horn');
        else await key('e');
        assert.match(await p.locator('#toast').innerText(), /看到你了/);
      }
      await click('#nearby');
      await p.waitForFunction(() => inspectGame.life.phone.jobs.current?.onboard);
      if (k === 1) {
        await key('f');
        const t = await p.evaluate(() => inspectGame.life.phone.jobs.current.elapsed);
        await p.waitForTimeout(180);
        assert.equal(await p.evaluate(() => inspectGame.life.phone.jobs.current.elapsed), t);
        await key('f');
      }
      assert.equal(await travel(), null);
      await p.waitForFunction(() => document.querySelector('#nearby span').textContent.includes('下車'));
      await click('#nearby');
      await p.waitForSelector('#lifePane:not([hidden])');
      if (k === 0) await shot('reward');
      assert.equal((await info()).trips, k + 1);
      await click('.choices button:first-child');
    }
    await home();
    await choose('rides');
    await choose('ride0');
    await choose('acceptRide');
    await home();
    await choose('rides');
    await choose('cancelRide');
    assert(await p.evaluate(() => !inspectGame.life.phone.jobs.current && !inspectGame.state.rideGoal));
    console.log(label, 'pickup, drop-off, cancellation and scoring passed');
    // Aim at a real walking character. Dispatch the same events used to turn the camera.
    const approach = async (i) => {
      const { x, z } = await p.evaluate((i) => {
        const pos = inspectGame.pedestrians[i].p.root.position;
        return { x: pos.x, z: pos.z };
      }, i);
      await world(x, z + 2.36);
      const target = await p.evaluate((i) => {
        const { pedestrians, view, life } = inspectGame;
        const q = pedestrians[i].p.root.position.clone();
        q.y += 1;
        q.project(view.camera);
        const x = ((q.x + 1) * innerWidth) / 2,
          y = ((1 - q.y) * innerHeight) / 2;
        return { x, y, id: life.phone.crew.pick(x, y), el: document.elementFromPoint(x, y)?.tagName };
      }, i);
      assert.equal(target.id, i, JSON.stringify(target));
      if (mobile) await p.touchscreen.tap(target.x, target.y);
      else await p.mouse.click(target.x, target.y);
      await p.waitForSelector('[data-pocket="wave"]');
    };
    await approach(0);
    await choose('wave');
    await p.waitForSelector('#reply:not([hidden])');
    assert.match(await p.locator('#reply').textContent(), /小光/);
    await approach(0);
    await choose('join');
    assert.equal(await p.evaluate(() => inspectGame.life.phone.crew.id), 0);
    await home();
    await choose('friends');
    await choose('invite21');
    assert.equal(await p.evaluate(() => inspectGame.life.phone.crew.id), 21);
    await home();
    await choose('friends');
    await choose('leave');
    assert.equal(await p.evaluate(() => inspectGame.life.phone.crew.id), -1);
    assert.deepEqual(errors, []);
    console.log(label, 'tap, wave, invite, switch and goodbye passed');
    await p.close();
  }
} finally {
  await b.close();
}
