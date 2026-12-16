import assert from 'node:assert/strict';
import { grove, beds, recent } from '../src/grove.js';

// NUTC, 111 年三民校區校園樹木統計表, p. 2, 大門口暨花園廣場.
const counts = {
  橡膠樹: 6,
  福木: 22,
  阿勃勒: 11,
  欖仁樹: 10,
  肯氏南洋杉: 2,
  龍柏: 14,
  梅樹: 1,
  圓柏: 4,
  榕樹: 25,
  黑松: 8,
  細葉欖仁: 23,
  櫻花: 7,
  九重葛: 1,
  垂榕: 12,
  黑板樹: 5,
  落羽松: 1,
  茄苳樹: 30,
  桂花樹: 25,
  樹蘭: 1,
};
const quantities = (list) => Object.fromEntries(Object.entries(list).map(([k, v]) => [k, v.length]));
assert.deepEqual(quantities(grove), counts);
assert.deepEqual(quantities(beds), { 泰國仙丹花: 2, 杜鵑: 4 });
const surveyed = Object.values(grove).flat();
assert.equal(surveyed.length, 208);
assert.equal(recent.length, 3);
const placed = new Set();
for (const [x, d, height] of [...surveyed, ...recent]) {
  assert.ok([x, d, height].every(Number.isFinite) && height > 0);
  const key = [x, d].join('/');
  assert.ok(!placed.has(key), 'Duplicate planting ' + key);
  placed.add(key);
  assert.ok(Math.abs(x) > 4.3, 'Trunk on central walk ' + key);
  assert.ok(Math.abs(d - 27.5) > 2.45, 'Trunk at crossing ' + key);
  assert.ok(x < 29.7 || x > 35.14 || d < 14.99 || d > 24.75, 'Trunk in parking bay ' + key);
}
console.log(
  'Garden inventory verified. 208 trees, six beds and three later plantings. Entrance crossing clear.'
);
