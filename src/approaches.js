// Entrance thresholds and deck offsets in metres. These heights, ramp lengths
// and nosing counts are model estimates, not measured accessibility data.
export const deckOffset = { han: 0.286, chang: 0.39, admin: 0.26 };
export const bases = [
  ['han', 84, -153, 138, 11.5],
  ['chang', -1, -109, 36, 17],
  ['chang', -28.5, -112, 19, 48],
  ['chang', 26.5, -112, 19, 48],
  ['admin', -56.575, -23.7, 30.15, 19.05],
];
function threshold(id, x, z, axis, side, width, split, count, ramp) {
  const h = deckOffset[id],
    length = count * 0.356;
  return { id, x, z, axis, side, width, split, count, ramp, h, length };
}
export const approaches = [
  threshold('han', 42.5, -147.25, 'z', 1, 9.48, -1.61, 2, 3.12),
  threshold('han', 42.5, -158.75, 'z', -1, 9.48, -1.61, 2, 3.12),
  threshold('chang', -1, -100.5, 'z', 1, 9.48, -1.91, 3, 4.36),
  threshold('chang', -1, -117.5, 'z', -1, 9.48, -1.91, 3, 4.36),
  threshold('admin', -41.5, -23.7, 'x', 1, 6.43, -1.04, 2, 2.66),
  threshold('admin', -71.65, -23.7, 'x', -1, 6.43, -1.04, 2, 2.66),
];
export function entryRise(x, z, foot = false) {
  if (z < -162 || z > -14) return 0;
  for (const [id, a, b, w, d] of bases)
    if (Math.abs(x - a) <= w * 0.5 && Math.abs(z - b) <= d * 0.5) return deckOffset[id];
  for (const p of approaches) {
    const u = p.axis === 'z' ? x - p.x : z - p.z;
    if (Math.abs(u) > p.width / 2) continue;
    const v = (p.axis === 'z' ? z - p.z : x - p.x) * p.side;
    if (v < 0 || v > p.ramp) continue;
    if (u < p.split) return p.h * (1 - v / p.ramp);
    const n = Math.max(0, ((p.length - v) * p.count) / p.length);
    return (p.h * (foot ? Math.ceil(n) : n)) / p.count;
  }
  return 0;
}

// Outside starts use the same camera height and walking controls as the main game.
export const entryViews = [
  ['han', '翰英樓・穿堂前坡道', 38.77, -142.54, 0, -0.078, 3],
  ['chang', '昌明樓・花園側短階', -0.39, -94.37, 0.092, -0.126, 3],
  ['admin', '行政大樓・花園側短階', -35.95, -23.86, Math.PI / 2, -0.114, 3],
];
