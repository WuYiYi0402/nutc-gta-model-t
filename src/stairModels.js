import { approaches, bases, deckOffset } from './approaches.js';
import {
  T,
  group,
  box,
  panel,
  flat,
  beam,
  V,
  PI,
  bake,
  label,
  withSeed,
  tile as makeTile,
  mapped,
} from './kit.js';
import { stairways, stairBlocks } from './stairs.js';
const axes = ['x', 'y', 'z'];
// Cut axis-aligned slabs BEFORE batching. Keep the original grain, tile size
// and texture origin on both sides of the hole.
function difference(l, r, b, f, x0, x1, z0, z1, part) {
  const a = Math.max(x0, l),
    c = Math.min(x1, r),
    m = Math.max(z0, b),
    n = Math.min(z1, f);
  if (c - a < 0.0001 || n - m < 0.0001) return false;
  for (const [x, y, z, w] of [
    [l, a, b, f],
    [c, r, b, f],
    [a, c, b, m],
    [a, c, n, f],
  ]) {
    if (y - x > 0.0001 && w - z > 0.0001) part(x, y, z, w);
  }
  return true;
}
// Only the opaque, previously unmodelled ground-floor cores have to
// relinquish floor space. Do not change the collision of any classroom.
export function recessBlocks(blocks) {
  for (const k of stairways.filter((q) => q.carve)) {
    const { left, right, back, front } = k.bounds;
    for (let i = blocks.length - 1; i >= 0; i--) {
      const ob = blocks[i];
      if (
        difference(
          ob.left,
          ob.right,
          ob.back,
          ob.front,
          left - 0.055,
          right + 0.055,
          back - 0.055,
          front + 0.055,
          (l, r, b, f) => {
            blocks.push({
              x: (l + r) / 2,
              z: (b + f) / 2,
              w: r - l,
              d: f - b,
              h: ob.h,
              left: l,
              right: r,
              back: b,
              front: f,
            });
          }
        )
      )
        blocks.splice(i, 1);
    }
  }
  for (const k of stairways)
    stairBlocks(k, 1, (x, z, w, d, h) =>
      blocks.push({ x, z, w, d, h, left: x - w / 2, right: x + w / 2, back: z - d / 2, front: z + d / 2 })
    );
}
export function cutStairs(g, id, level, block) {
  if (level !== 1 && level !== 2) return;
  const selected = stairways.filter((k) => k.b.id === id);
  if (!selected.length) return;
  g.updateWorldMatrix(true, true);
  for (const k of selected) {
    const { left, right, back, front } = k.bounds;
    if (level === 2) stairBlocks(k, 2, (x, z, w, d, h) => block(x - k.b.x, z - k.b.z, w, d, h));
    const pieces = [];
    g.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh) return;
      const plane = o.geometry.type === 'PlaneGeometry';
      if (!plane && o.geometry.type !== 'BoxGeometry') return;
      const a = o.matrixWorld.elements;
      const idx = [0, 1, 2].map((j) =>
        [0, 1, 2].find((i) => Math.abs(a[i * 4 + j]) > 1e-5 && (!plane || i < 2))
      );
      if (idx[0] === undefined || idx[2] === undefined || new Set(idx).size !== 3) return;
      const w = Math.abs(a[idx[0] * 4]),
        d = Math.abs(a[idx[2] * 4 + 2]);
      const h = plane ? 0 : Math.abs(a[idx[1] * 4 + 1]);
      const x = a[12],
        y = a[13],
        z = a[14];
      if (x + w / 2 < left || x - w / 2 > right || z + d / 2 < back || z - d / 2 > front) return;
      if (y - h / 2 > k.h + 0.27 || y + h / 2 < k.h - 0.74) return;
      if (y - h / 2 < k.h - 1.03 && !k.carve) return;
      pieces.push({ o, x, z, w, d, idx, plane });
    });
    for (const { o, x, z, w, d, idx, plane } of pieces) {
      const a = o.matrixWorld.elements;
      if (
        difference(
          x - w / 2,
          x + w / 2,
          z - d / 2,
          z + d / 2,
          left + 0.018,
          right - 0.018,
          back + 0.018,
          front - 0.018,
          (l, r, b, f) => {
            const part = o.clone();
            const center = V((l + r) / 2, a[13], (b + f) / 2);
            part.position.copy(o.parent.worldToLocal(center));
            part.scale[axes[idx[0]]] *= (r - l) / w;
            part.scale[axes[idx[2]]] *= (f - b) / d;
            if (plane && o.material.map) {
              const uv = (part.geometry = o.geometry.clone()).attributes.uv;
              const horizontal = idx[0] === 0;
              for (let i = 0; i < uv.count; i++) {
                const px =
                  (l + r) / 2 -
                  x +
                  (r - l) * ((horizontal ? uv.getX(i) : uv.getY(i)) - 0.5) * Math.sign(a[idx[0] * 4]);
                const pz =
                  (b + f) / 2 -
                  z +
                  (f - b) * ((horizontal ? uv.getY(i) : uv.getX(i)) - 0.5) * Math.sign(a[idx[2] * 4 + 2]);
                const U = px / a[idx[0] * 4] + 0.5,
                  V = pz / a[idx[2] * 4 + 2] + 0.5;
                uv.setXY(i, horizontal ? U : V, horizontal ? V : U);
              }
            }
            o.parent.add(part);
            part.updateWorldMatrix(true, false);
          }
        )
      )
        o.removeFromParent();
    }
  }
}
const finishes = withSeed(9254, () => ({
  tread: mapped(makeTile('#c4c2b8', null, 0, 0, 46), 2, 0.43),
  landing: mapped(makeTile('#bdbab2', '#5d564365', 6, 3, 35), 1, 1),
  tile: mapped(makeTile('#d4d0c6', '#867e776b', 12, 3, 16), 1, 1),
  plaster: mapped(makeTile('#e6e1d7', null, 0, 0, 14), 2, 2),
  brick: mapped(makeTile('#ae7664', '#efe1cda9', 12, 16, 36, true), 1, 1),
  granite: mapped(makeTile('#aeada6', '#52555860', 8, 1, 46), 1, 1),
}));
const ivory = 0xe8e6de,
  rail = 0xb2bebe,
  shadow = 0x736e65;
const light = new T.MeshBasicMaterial({ color: 0xfff6d8 });
function build(root, k) {
  const { width: w, run: r, depth: d, h, color, n, pad } = k;
  const g = group(root, k.X, deckOffset[k.b.id] || 0, k.Z, k.yaw);
  g.name = k.b.name + '・' + k.label + ' 1F－2F 樓梯';
  const floor = 0.066,
    half = h / 2,
    step = half / n,
    tread = r / n;
  const line = (x, y, z, u, v, a, rad = 0.032, tone = rail) =>
    beam(g, V(x, y, -z), V(u, v, -a), rad, tone, rad, 8);
  const tile = (x, y, v, width, height, depth, c) => box(g, x, y, -v, width, height, depth, c);
  function sign(x, y, v, width, height, text, background = '#274748', tone = '#fffbe7') {
    tile(x, y, v, width + 0.049, height + 0.048, 0.043, 0x6e706b);
    panel(g, x, y, -v + 0.025, width, height, label(text, background, tone, width / height, { width: 512 }));
  }
  // The stairs sit behind a pair of flanking piers. Face the back of the half landing
  // with translucent-looking wired glass or a tile panel, depending on the stairwell.
  const back = d - 0.129,
    trim = 0x908b80;
  const tint = '#' + color.toString(16).padStart(6, '0');
  const open = ['han', 'tech', 'chang', 'zs', 'gym'].includes(k.b.id);
  const wood = ['hong', 'student', 'admin'].includes(k.b.id);
  const hand = wood ? 0x83513a : open ? 0x596868 : 0x46565e;
  const post = ['chang', 'hong', 'student'].includes(k.b.id) ? finishes.brick : finishes.tile;
  tile(0, h - 0.049, d / 2, w, 0.166, d + 0.04, ivory).visible = false;
  tile(0, 2 * h - 0.128, d / 2, w, 0.126, d, ivory);
  tile(0, h, back + 0.066, w, 2 * h, 0.135, ivory);
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.056);
    const cut = s < 0 && ['han', 'tech', 'zs', 'gym', 'student'].includes(k.b.id);
    if (cut) {
      tile(x, h * 1.5, d / 2, 0.119, h, d, finishes.plaster);
      tile(x, h / 2, (r + d) / 2, 0.119, h, pad, finishes.plaster);
      tile(x, h - 0.29, r / 2, 0.122, 0.58, r, ivory);
      for (let j = 0; j < n; j++) {
        const m = (j + 0.5) * tread;
        tile(x, floor + ((j + 1) * step) / 2, m, 0.136, (j + 1) * step, tread + 0.012, 0xb8b2a6);
        line(
          -w / 2 + 0.212,
          floor + j * step + 0.02,
          m,
          -w / 2 + 0.212,
          floor + (j + 0.5) * step + 0.945,
          m,
          0.019,
          0x606963
        );
      }
    } else tile(x, h, d / 2, 0.119, 2 * h, d, finishes.plaster);
    tile(x, h, 0, 0.172, 2 * h, 0.166, trim);
    tile(x, h * 0.49, -0.078, 0.143, h * 0.97, 0.028, color);
    for (const y of [floor, floor + h]) {
      if (cut && y === floor) continue;
      tile(x - s * 0.065, y + 0.456, d / 2, 0.028, 0.91, d - 0.04, finishes.tile);
      tile(x - s * 0.079, y + 0.938, d / 2, 0.041, 0.081, d - 0.035, color);
      tile(x - s * 0.067, y + 0.101, d / 2, 0.047, 0.153, d - 0.051, trim);
    }
    const u = s * (w / 2 - 0.212);
    const y = s < 0 ? floor : floor + h;
    for (const v of [0, 0.5, 1]) {
      const m = r * v;
      line(u, y + step * 0.55 - s * half * v, m, u, y + 0.94 - s * half * v, m, 0.023);
    }
    line(u, y + 0.95, -0.186, u, y + 0.95, 0, 0.038);
    line(u, y + 0.95, 0, u, floor + half + 0.95, r, 0.038);
    line(u, floor + half + 0.95, r, u, floor + half + 0.95, d - 0.331, 0.038);
  }
  // Each type of entrance has its own treatment under the returning flight.
  const mid = w / 4,
    span = w / 2 - 0.114;
  if (open) {
    const diag = tile(mid, floor + h * 0.75 - 0.21, r / 2, span, 0.171, Math.hypot(r, half), 0xa09d93);
    diag.rotation.x = -Math.atan2(half, r);
    tile(mid, floor + half * 0.46, r - 0.03, span, half - 0.1, 0.123, finishes.tile);
    for (const x of [0.073, w / 2 - 0.141]) line(x, 0.048, 0.049, x, 1.038, 0.049, 0.033, hand);
    for (const y of [0.284, 0.535, 0.79, 1.031])
      line(0.073, y, 0.049, w / 2 - 0.141, y, 0.049, y > 1 ? 0.041 : 0.019, hand);
    if (k.b.id === 'han' || k.b.id === 'zs') {
      tile(mid, 0.522, 0.177, span - 0.103, 0.95, 0.076, finishes.tile);
      tile(mid, 1.032, 0.15, span - 0.071, 0.04, 0.19, trim);
    }
    sign(mid, 0.65, -0.023, Math.min(span - 0.14, 1.27), 0.396, k.b.name, tint);
  } else if (wood) {
    tile(mid, h / 2, 0.105, span, h, 0.142, finishes.tile);
    for (let j = -7; j <= 7; j++)
      tile(mid + (j * (span - 0.117)) / 15, h * 0.483, 0.001, 0.053, h * 0.958, 0.084, 0x885b45);
    tile(mid, 1.46, -0.067, span * 0.74, 1.424, 0.068, 0xf1e8d7);
    sign(mid, 1.616, -0.116, span * 0.712, 0.83, '1F', tint);
    sign(mid, 1.002, -0.116, span * 0.712, 0.284, k.b.name, '#eee7d4', '#5e493a');
  } else {
    tile(mid, h / 2, 0.041, span, h, 0.123, finishes.plaster);
    tile(mid, 1.43, -0.04, span * 0.84, 2.49, 0.095, 0x7a8486);
    for (let j = 0; j < 23; j++) tile(mid, 0.269 + j * 0.065, -0.112, span * 0.752, 0.032, 0.081, 0xa9afac);
    sign(mid, 2.133, -0.119, span * 0.772, 0.572, '1F', tint);
  }
  for (const s of [-1, 1]) tile(s * (w / 2 - 0.053), h * 0.45, -0.125, 0.15, h * 0.9, 0.042, post);
  const header = Math.min(h - 0.67, k.b.id === 'gym' ? 3.36 : 2.55);
  tile(0, (h + header) / 2, 0, w, h - header, 0.165, ivory);
  tile(0, header, 0, w, 0.07, 0.181, color);
  sign(-w * 0.183, header + 0.31, -0.098, Math.min(w * 0.546, 1.84), 0.427, '樓梯　↗  2F');
  tile(-w / 4, h + 0.122, 0, w / 2, 0.176, 0.135, trim);
  line(-w / 2 + 0.107, h + 1.121, 0, -0.025, h + 1.121, 0, 0.043);
  for (let j = 0; j <= 7; j++) {
    const u = -0.1 - (j * (w / 2 - 0.262)) / 7;
    line(u, h + 0.191, 0, u, h + 1.11, 0, 0.019);
  }
  sign(-w / 4, h + 0.731, -0.023, w * 0.365, 0.344, '↘  1F');
  // A single continuous turn at the half landing. Treads have a projecting
  // terrazzo nosing, two anti-slip inserts and alternating aggregate shades.
  tile(0, floor + half - 0.105, r + pad / 2, w - 0.185, 0.21, pad + 0.042, finishes.landing);
  tile(0, floor + half - 0.184, r + 0.027, w - 0.2, 0.062, 0.134, shadow);
  for (let j = -2; j <= 2; j++)
    flat(g, j * w * 0.172, floor + half + 0.003, -(r + pad / 2), 0.008, pad - 0.01, trim);
  for (const s of [-1, 1]) {
    const x = s * (w / 4 + 0.006),
      width = w / 2 - 0.147;
    const y = s < 0 ? floor : floor + h;
    for (let j = 0; j < n; j++) {
      const top = floor + half + (s < 0 ? j + 1 - n : n - j - 1) * step;
      const v = (j + 0.5) * tread,
        front = v + s * (tread / 2 - 0.022);
      tile(x, top - step / 2 - 0.061, v, width, step + 0.104, tread + 0.001, 0xa19f98);
      tile(x, top - 0.023, v + s * 0.008, width + 0.008, 0.046, tread + 0.014, finishes.tread);
      for (const q of [0, 0.034])
        flat(
          g,
          x,
          top + 0.0015,
          -(front - s * q),
          width - 0.108,
          0.017,
          j === 0 || j === n - 1 ? 0xb89036 : 0x535951
        );
    }
    const u = s * 0.085;
    for (let j = 0; j < n; j++) {
      const v = (j + 0.5) * tread;
      const top = y - s * half * (v / r);
      line(u, top - 0.061, v, u, top + 0.992, v, 0.018, rail);
    }
    line(u, y + 0.998, -0.012, u, floor + half + 0.998, r, 0.043, hand);
    line(u, y + 0.435, 0, u, floor + half + 0.435, r, 0.017);
    line(u, y + 0.985, 0, u, y - 0.033, 0, 0.042);
    line(u, floor + half + 0.99, r, u, floor + half - 0.05, r, 0.037);
    // Flush high-contrast studded strips just before the first and last steps.
    for (let j = -2; j <= 2; j++) {
      const xx = x + j * width * 0.169;
      tile(xx, y + 0.019, -0.301, width * 0.166, 0.019, 0.322, 0xd1a757);
      for (let t = -1; t <= 1; t++)
        tile(xx, y + 0.031, -0.301 + t * 0.086, width * 0.115, 0.01, 0.032, 0xf3cf79);
    }
  }
  line(-0.086, floor + half + 0.996, r, 0.086, floor + half + 0.996, r, 0.042);
  tile(0, floor + half + 0.508, back - 0.014, w - 0.118, 1.016, 0.055, 0xc3c0b6);
  tile(0, floor + half + 1.043, back - 0.032, w - 0.129, 0.092, 0.064, color);
  line(-w / 2 + 0.21, floor + half + 0.95, d - 0.336, w / 2 - 0.21, floor + half + 0.95, d - 0.336, 0.039);
  for (const s of [-1, 1])
    line(s * w * 0.34, floor + half + 0.95, d - 0.335, s * w * 0.34, floor + half + 0.95, back, 0.021);
  const glazed = ['info', 'admin', 'han', 'hong', 'qi'].includes(k.b.id);
  if (glazed) {
    tile(0, half + 2.474, back - 0.015, w - 0.542, 2.106, 0.079, 0x637578);
    for (let j = -1; j <= 1; j++)
      for (const s of [-1, 1]) {
        tile(
          (j * (w - 0.586)) / 3,
          half + 2.49 + s * 0.51,
          back - 0.069,
          (w - 0.709) / 3,
          0.957,
          0.04,
          s > 0 ? 0xc4d8da : 0x9aafb0
        );
      }
    tile(0, half + 1.443, back - 0.085, w - 0.417, 0.09, 0.19, trim);
  } else {
    tile(0, half + 2.42, back - 0.017, w - 0.48, 2.113, 0.064, color);
    for (let j = -4; j <= 4; j++)
      tile((j * (w - 0.573)) / 9, half + 2.42, back - 0.061, 0.024, 2.103, 0.018, 0xaaa598);
  }
  const hue = tint;
  sign(0, half + 2.261, back - 0.147, Math.min(w - 0.732, 2.459), 0.52, k.b.name + '　1–2F', hue);
  for (const v of [0.69, d - 1.03]) {
    tile(0, 2 * h - 0.229, v, 1.276, 0.09, 0.236, 0x86877f);
    tile(0, 2 * h - 0.285, v, 1.186, 0.032, 0.163, light);
  }
  tile(0, h + 1.98, back - 0.108, 1.068, 0.104, 0.141, light);
  // Side signs stay readable when the player turns on the half landing.
  for (const s of [-1, 1]) {
    const plate = group(g, s * (w / 2 - 0.138), half + 1.56, -(r + pad * 0.48), (-s * PI) / 2);
    box(plate, 0, 0, 0, 0.86, 0.479, 0.05, color);
    panel(
      plate,
      0,
      0,
      0.028,
      0.828,
      0.429,
      label(s < 0 ? '←  1F' : '2F  →', tint, '#f8f7ec', 1.94, { width: 192 })
    );
  }
  bake(g);
  return g;
}
export function stairModels(root) {
  return stairways.map((k) => ({ k, g: build(root, k) }));
}

// Use the same sections for walking heights, handrails and the visible ramps.
export function entranceSteps(g, obstacle) {
  for (const [id, x, z, w, d] of bases) {
    const h = deckOffset[id];
    box(g, x, h * 0.5, z, w, h + 0.071, d, 0x958f83);
    box(g, x, h + 0.025, z, w + 0.026, 0.03, d + 0.027, 0x706a63);
  }
  for (const p of approaches) {
    const { id, x, z, axis, side, width, split, count, ramp, h, length } = p;
    const sx = axis === 'z' ? 1 : 0;
    const front = group(g, x, 0, z, sx ? (side > 0 ? 0 : PI) : (side * PI) / 2);
    const mirror = sx ? side : -side;
    const center = (split + width / 2) * 0.5 * mirror;
    const span = width / 2 - split;
    const run = length / count,
      rise = h / count;
    const tone = id === 'chang' ? 0xb29883 : id === 'admin' ? 0xbcb1a2 : 0x979795;
    for (let j = 0; j < count; j++) {
      const height = h + 0.057 - j * rise;
      box(front, center, height / 2, run * (j + 0.5), span, height, run, tone);
      box(front, center, height - 0.017, run * (j + 0.5) + 0.012, span, 0.034, run + 0.029, finishes.granite);
      for (const d of [0.027, 0.067])
        flat(front, center, height + 0.002, (j + 1) * run - d, span - 0.11, 0.019, 0x555454);
      for (let m = 1; m < 6; m++)
        flat(front, center + ((m - 3) * span) / 6, height + 0.001, run * (j + 0.5), 0.009, run, 0x817b70);
    }
    const rc = (split - width / 2) * mirror * 0.5,
      rw = width / 2 + split;
    const slope = group(front, rc, 0.047 + h / 2, ramp / 2);
    slope.rotation.x = Math.atan2(h + 0.022, ramp);
    const len = Math.hypot(ramp, h + 0.022);
    box(slope, 0, -0.028, 0, rw, 0.055, len, 0xaca99f);
    for (let m = 0; m < 18; m++) flat(slope, 0, 0.001, (m * len) / 18 - len / 2, rw - 0.072, 0.014, 0x777774);
    for (const u of [-width / 2 + 0.081, split, width / 2 - 0.089]) {
      const alongRamp = u <= split,
        limit = alongRamp ? ramp : length;
      // The crossing along the front of Hanying stays clear of all uprights.
      const extent = id === 'han' && side === 1 ? Math.min(0.984, limit) : limit;
      const bar = (v, y) => V(u * mirror, 0.062 + h * (1 - v / limit) + y, v);
      for (const v of [0.025, extent * 0.96]) {
        beam(front, bar(v, -0.044), bar(v, 0.953), 0.039, 0x767f82);
        beam(front, bar(v, -0.03), bar(v, 0.061), 0.084, 0x565958);
      }
      for (const y of [0.647, 0.941]) {
        beam(front, bar(0.025, y), bar(extent * 0.96, y), 0.036, 0xb2bdc4);
        beam(front, bar(0.025, y), V(u * mirror, h + y + 0.061, -0.26), 0.036, 0xb2bdc4);
      }
      const dx = sx ? u : side * extent * 0.5,
        dz = sx ? side * extent * 0.5 : u;
      obstacle(x + dx, z + dz, sx ? 0.112 : extent, sx ? extent : 0.112, 1.45);
    }
    for (let m = 0; m < 10; m++)
      box(
        front,
        center + span * ((m + 0.5) / 10 - 0.5),
        h + 0.077,
        -0.243,
        span * 0.097,
        0.024,
        0.234,
        0xc6a760
      );
  }
}
