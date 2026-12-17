// Run after npm test. Exercise the same walk, input and collision paths as the game.
import { browser, file } from './browser.mjs';
import { approaches } from '../src/approaches.js';
import assert from 'node:assert/strict';
const b = await browser();
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      offline: true,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1170, height: 720 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('crash', () => errors.push('crash'));
    await p.goto(file('.preview/test.html') + '#stairs-han');
    const act = () => (mobile ? p.locator('#nearby').tap() : p.keyboard.press('q'));
    await p.waitForFunction(() => document.querySelector('#nearby').innerText.includes('上 2F'));
    for (const floor of [2, 1]) {
      await act();
      const reached = await p.evaluate(() => {
        const { simulate, stair, state } = inspectGame;
        if (!stair.active) return 0;
        for (let i = 0; stair.active && i < 1200; i++) simulate(1 / 90);
        return state.level;
      });
      assert.equal(reached, floor);
      await p.waitForFunction(
        (text) => document.querySelector('#nearby').innerText.includes(text),
        floor === 2 ? '下 1F' : '上 2F'
      );
    }
    const stats = await p.evaluate((approaches) => {
      const { stairways, stair, state, player, hero, travel, simulate, keys, schools } = inspectGame;
      const failures = [];
      let stairs = 0,
        approachCount = 0;
      const up = () => hero.root.position.y;
      function check(ok, label) {
        if (!ok) failures.push(label);
      }
      let direction;
      function step(label) {
        const y = up();
        simulate(1 / 90);
        if (Math.abs(up() - y) > 0.09 || (up() - y) * direction < -0.004) {
          if (!failures.includes(label + ' height')) failures.push(label + ' height');
        }
      }
      function walkTo(q, label) {
        keys.add('KeyW');
        let n = 0;
        while (Math.hypot(player.x - q.x, player.z - q.z) > 0.11 && ++n < 550) {
          state.camYaw = Math.atan2(player.x - q.x, player.z - q.z);
          step(label);
        }
        keys.clear();
        for (let j = 0; j < 14; j++) step(label);
        check(n < 550, label + ' blocked');
      }
      for (const k of stairways) {
        for (const guided of [true, false])
          for (const level of [1, 2]) {
            const label = k.key + ' ' + (guided ? 'guided' : 'manual') + ' from ' + level;
            direction = level === 1 ? 1 : -1;
            travel(k.b.levels[level]);
            const u = (-direction * k.width) / 4,
              turn = k.run + k.pad / 2;
            Object.assign(player, k.point(u, -1.48), { yaw: k.yaw });
            state.camYaw = k.yaw;
            simulate(1 / 90);
            const origin = up();
            if (guided) {
              const action = stair.action();
              check(action, label + ' prompt');
              action?.[1]();
              for (let n = 0; stair.active && n < 1100; n++) step(label);
              check(!stair.active, label + ' timeout');
              stair.stop();
            } else {
              walkTo(k.point(u, turn), label + ' first flight');
              check(Math.abs(up() - origin - (direction * k.h) / 2) < 0.01, label + ' landing');
              walkTo(k.point(-u, turn), label + ' turn');
              walkTo(k.point(-u, -0.82), label + ' last flight');
            }
            check(
              state.level === 3 - level &&
                !stair.current() &&
                Math.abs(up() - origin - direction * k.h) < 0.01,
              label + ' exit'
            );
            stairs++;
          }
      }
      for (const a of approaches)
        for (const ramp of [true, false])
          for (direction of [1, -1]) {
            const label = a.id + ' ' + a.side + (ramp ? ' ramp ' : ' step ') + direction;
            travel(schools[a.id].levels[1]);
            const offset = ramp ? (a.split - a.width / 2) / 2 : 0;
            const point = (v) =>
              a.axis === 'z'
                ? { x: a.x + offset, z: a.z + a.side * v }
                : { x: a.x + a.side * v, z: a.z + offset };
            const outside = point((ramp ? a.ramp : a.length) + 0.32),
              inside = point(-0.39);
            Object.assign(player, direction > 0 ? outside : inside);
            simulate(1 / 90);
            const start = up();
            walkTo(direction > 0 ? inside : outside, label);
            check(Math.abs(up() - start - direction * a.h) < 0.018, label + ' rise');
            approachCount++;
          }
      return { stairs, approachCount, failures };
    }, approaches);
    console.log(mobile ? 'Portrait' : 'Desktop', JSON.stringify(stats));
    assert.equal(stats.stairs, 64);
    assert.equal(stats.approachCount, 24);
    assert.deepEqual(stats.failures, []);
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
