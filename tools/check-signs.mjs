import { browser, file } from './browser.mjs';
import assert from 'node:assert/strict';

const b = await browser();
try {
  for (const mobile of [true, false]) {
    const page = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 864 },
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Record actual pixel coordinates, including the mobile canvas transform.
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.fillText;
      window.lettering = new WeakMap();
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
        if (/^[0-9H][0-9A-Z-]+$/.test(text)) {
          const point = this.getTransform().transformPoint({ x, y });
          const marks = window.lettering.get(this.canvas) || [];
          marks.push({ text, u: point.x / this.canvas.width, v: 1 - point.y / this.canvas.height });
          window.lettering.set(this.canvas, marks);
        }
        return draw.call(this, text, x, y, ...args);
      };
    });
    await page.goto(file('.preview/test.html'), { waitUntil: 'commit' });
    await page.waitForFunction(() => window.inspectGame, null, { timeout: 90000 });
    const result = await page.evaluate(() => {
      const { floors, campus, travel } = inspectGame;
      const failures = [],
        counts = {};
      let faces = 0,
        levels = 0;
      for (const f of floors) {
        travel(f);
        const model = campus.storeys.get(f);
        if (!model || !f.rooms.length) continue;
        const doors = f.rooms.flatMap((r) =>
          r.doors.map(({ offset }) => ({
            code: r.code,
            x: r.x + offset * r.cos,
            z: r.z - offset * r.sin,
          }))
        );
        let hasSigns = false;
        model.g.traverse((node) => {
          const img = node.material?.map?.image;
          if (!img || node.material.emissiveIntensity !== 0.37) return;
          const marks = window.lettering.get(img) || [];
          const { position, uv } = node.geometry.attributes;
          // Merged rectangular panels still have four consecutive vertices per face.
          for (let i = 0; i < uv.count; i += 4) {
            const mid = (a, axis) => [0, 1, 2, 3].reduce((n, j) => n + a[axis](i + j) / 4, 0);
            const u = mid(uv, 'getX'),
              v = mid(uv, 'getY');
            const x = mid(position, 'getX'),
              z = mid(position, 'getZ');
            const distance = (door) => Math.hypot(door.x - x, door.z - z);
            const door = doors.reduce((a, d) => (distance(a) < distance(d) ? a : d));
            const printed = marks.find((m) => Math.abs(m.u - u) < 0.02 && Math.abs(m.v - v) < 0.02);
            if (printed?.text !== door.code || distance(door) > 1.5)
              failures.push([f.b.name, f.i, door.code, printed?.text, x, z]);
            counts[door.code] = (counts[door.code] || 0) + 1;
            faces++;
            hasSigns = true;
          }
        });
        if (hasSigns) levels++;
      }
      return { levels, faces, counts, count: failures.length, sample: failures.slice(0, 5) };
    });
    const { counts, ...stats } = result;
    console.log(mobile ? 'phone' : 'desktop', JSON.stringify(stats));
    assert.equal(result.count, 0);
    assert.equal(counts['3412'], 2);
    assert.equal(counts['6601'], 2);
    for (const code of [
      '3107',
      '2301',
      '2302',
      '2303',
      '2304',
      '2306',
      '2307',
      '2401',
      '2402',
      '2403',
      '2404',
      '2406',
      '2407',
      '2501',
      '2502',
      '2503',
      '2504',
      '2506',
      '2507',
      '2801',
      '2802',
      '2803',
      '7203',
      '7204',
      '7208',
      '7209',
      '7212',
    ])
      assert.equal(counts[code], 4);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await b.close();
}
