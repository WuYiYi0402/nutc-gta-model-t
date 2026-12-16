import {
  T,
  withSeed,
  V,
  PI,
  TAU,
  box,
  cyl,
  rock,
  beam,
  canvas,
  mat,
  tile,
  grain,
  mapped,
  rand,
  pick,
  blob,
} from './kit.js';
import { grove, beds, recent, courtInset } from './grove.js';
import { Branches, foliage, needles, pine, palm } from './scenery.js';

// Flower clusters share a single alpha mask. Each branch carries its own colour.
const petals = mat(0xffffff, {
  map: canvas(256, 256, (c) => {
    for (let j = 0; j < 42; j++) {
      const a = rand(0, TAU),
        r = rand(0, 96),
        size = rand(6, 13);
      const x = 128 + Math.sin(a) * r,
        y = 128 + Math.cos(a) * r;
      c.fillStyle = pick(['#ffffff', '#fff2e8', '#c6c0b4', '#fdfcf7']);
      for (let i = 0; i < 5; i++) {
        const q = (i * TAU) / 5 + a;
        c.beginPath();
        c.ellipse(
          x + size * 0.61 * Math.cos(q),
          y + size * 0.61 * Math.sin(q),
          size * 0.69,
          size * 0.56,
          q,
          0,
          TAU
        );
        c.fill();
      }
      c.fillStyle = '#fbc241';
      c.fillRect(x - 2, y - 2, 4, 4);
    }
  }),
  alphaTest: 0.46,
  side: T.DoubleSide,
  vertexColors: true,
});
// A more open spray for tall trees on the entrance axis. Leave transparent
// gaps between the tips instead of clipping the foliage at quad boundaries.
const broadLeaves = withSeed(129903, () => {
  const map = canvas(512, 512, (c, w, h) => {
    const limb = (x, y, a, len, n) => {
      const u = x + len * Math.cos(a),
        v = y + len * Math.sin(a);
      c.strokeStyle = n > 1 ? '#65513b' : '#645a31';
      c.lineWidth = 0.84 + 0.67 * n;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
      if (n > 0) {
        for (const s of [-1, 1]) limb(u, v, a + s * rand(0.115, 0.96), len * rand(0.52, 0.825), n - 1);
      }
      if (n > 2) return;
      for (let j = 0; j < (n > 1 ? 22 : 13); j++) {
        const dir = a + rand(-2.6, 2.6),
          r = rand(2, 36),
          l = rand(6.7, 13.06);
        const lx = u + r * Math.cos(dir),
          ly = v + r * Math.sin(dir);
        const distance = Math.hypot(lx - 256, ly - 256);
        if (distance > rand(201, 245)) continue;
        c.fillStyle =
          distance > rand(127, 219) || ly < 127
            ? pick(['#789644', '#63843a', '#72983a', '#97ad53', '#93a958', '#526c2e'])
            : pick(['#284d24', '#506c2b', '#416029', '#3f632e', '#496628', '#69843b']);
        c.beginPath();
        c.ellipse(lx, ly, l, l * 0.41, dir, 0, TAU);
        c.fill();
      }
    };
    for (let j = 0; j < 9; j++) limb(256, 256, (TAU * j) / 9, rand(49, 76), 4);
    for (let j = 0; j < 5; j++) limb(256, 256, (TAU * j) / 5, rand(14, 36), 3);
  });
  const material = mat(0xffffff, { map, side: T.DoubleSide, vertexColors: true, alphaTest: 0.36 });
  material.shadowSide = T.FrontSide;
  return material;
});
const barkMap = canvas(256, 512, (c, w, h) => {
  c.fillStyle = '#d7d3cd';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4400; i++) {
    c.fillStyle = pick(['#33271d48', '#79665335', '#fffff83c', '#54433450']);
    const x = rand(0, w),
      y = rand(-39, h);
    c.beginPath();
    c.ellipse(x, y, rand(0.45, 2.45), rand(2, 24), rand(-0.13, 0.13), 0, TAU);
    c.fill();
  }
  grain(c, w, h, 43);
});
const bark = [0x9d9181, 0x827266, 0xb8afa1, 0x705f55].map((t) => mapped(barkMap, 1, 1, t));
const pink = [1, 0.328, 0.42],
  shell = [1, 0.719, 0.713],
  scarlet = [1, 0.072, 0.027],
  orange = [1, 0.216, 0.041];
const dark = [0.65, 0.817, 0.758],
  olive = [0.983, 0.897, 0.63],
  sage = [0.823, 0.984, 0.96];
const radial = (p, a, r, dy) => V(p.x + Math.cos(a) * r, p.y + dy, p.z + Math.sin(a) * r);

function cluster(cards, p, w, h, n, tint, tilt = 0) {
  const phase = rand(0, TAU);
  for (let i = 0; i < n; i++) {
    const a = phase + i * 2.39996;
    const r = rand(0.07, 0.49) * w;
    cards.add(
      p.x + r * Math.cos(a),
      p.y + rand(-0.31, 0.28) * h,
      p.z + r * Math.sin(a),
      w * rand(0.64, 0.94),
      h * rand(0.68, 1.03),
      a + PI / 2,
      tilt + rand(-0.95, 0.69),
      rand(0.78, 1.27),
      tint
    );
  }
}
function floret(cards, p, w, h, color) {
  const angle = rand(0, PI);
  for (const dir of [angle, angle + PI / 2]) cards.add(p.x, p.y, p.z, w, h, dir, rand(-0.9, 0.9), 1, color);
}
function trunk(g, base, fork, r, b) {
  beam(g, base, fork, r, b, r * 0.654, 9);
  for (let k = 0; k < 5; k++) {
    const a = (TAU * k) / 5 + 0.26;
    beam(
      g,
      radial(base, a, r * rand(1.38, 2.12), 0.071),
      base.clone().lerp(fork, 0.257),
      r * 0.46,
      b,
      r * 0.31,
      5
    );
  }
  blob(g, base.x, base.z, r * 8, r * 8, 0.83, 0.087);
}
// Broad trees at the margins and the cropped row beneath the Hongye windows.
function hardwood(g, leaves, flowers, base, h, name) {
  const banyan = name === '榕樹',
    clipped = banyan && base.x > 35 && base.z > -53;
  const golden = name === '阿勃勒',
    rubber = name === '橡膠樹',
    tall = name === '黑板樹';
  const tone = golden ? olive : rubber ? dark : banyan ? [0.72, 0.916, 0.725] : sage;
  const r = h * (banyan ? 0.047 : golden ? 0.022 : 0.031),
    b = bark[banyan ? 1 : tall ? 2 : 0];
  const root = radial(base, rand(0, TAU), rand(0.045, 0.252), h * (banyan ? 0.307 : 0.386));
  trunk(g, base, root, r, b);
  const start = rand(0, TAU);
  for (let i = 0; i < 8; i++) {
    const a = start + i * 2.39996;
    const extent = h * (i >= 6 ? 0.068 : rand(0.152, clipped ? 0.283 : 0.245));
    const target = radial(base, a, extent, h * (i >= 6 ? 0.848 : rand(0.592, 0.765)));
    if (clipped) {
      target.x = Math.min(target.x - 0.24, 36.48);
      target.z = base.z + (i % 2 === 0 ? 1 : -1) * (i < 4 ? 1.815 : 0.721);
      target.y = h * (i >= 6 ? 0.716 : 0.636 + 0.047 * Math.sin(a));
    }
    const elbow = root.clone().lerp(target, 0.56);
    elbow.y -= 0.164;
    beam(g, root, elbow, r * 0.423, b, r * 0.276, 6);
    for (const s of [-1, 1]) {
      const top = radial(target, a + s * 1.16, h * 0.064, rand(-0.223, 0.164));
      beam(g, elbow, top, r * 0.264, b, r * 0.047, 5);
      const size = h * rand(0.141, 0.201);
      cluster(
        leaves,
        top,
        size * (clipped ? 1.36 : 1),
        size * (clipped ? 0.994 : 0.89),
        clipped ? 7 : 5,
        tone
      );
      if (golden && i < 6 && s === 1) {
        const tip = radial(top, a, size * 0.49, -size * 0.51);
        for (let j = 0; j < 3; j++)
          floret(
            flowers,
            radial(tip, a + j * 2.09, 0.166, rand(-0.12, 0.069)),
            0.072,
            0.247,
            [1, 0.743, 0.078]
          );
      }
    }
    if (clipped && i < 6) {
      // Raised skirting leaves the sidewalk and the entrance below the arcade open.
      withSeed(228 * i + Math.floor(1301 * base.z), () => {
        const z = base.z - 2.02 + i * 0.814;
        const x = base.x - 1.22 + rand(-0.62, 0.37);
        const tip = V(x, h * 0.671 + rand(-0.41, 0.38), z);
        beam(g, root, tip, 0.082, b, 0.014, 6);
        cluster(leaves, tip, 1.53, 1.464, 6, tone);
        for (let k = 0; k < 3; k++)
          leaves.add(
            x - 0.59,
            h * 0.55 + rand(-0.28, 0.452),
            z + rand(-0.38, 0.38),
            1.161,
            1.082,
            PI / 2,
            rand(-0.33, 0.26),
            0.888,
            dark
          );
        cluster(leaves, V(x + 0.28, h * 0.728, z), 1.238, 0.928, 4, olive);
      });
    }
    if (banyan && i % 3 === 0) {
      for (let j = 0; j < 3; j++) {
        const p = elbow.clone().lerp(target, rand(0.012, 0.42));
        beam(g, p, radial(p, a, 0.054, -rand(0.36, 1.37)), 0.017, 0x584535, 0.006, 4);
      }
    }
  }
}
// Long, horizontal tiers with open air between the whorls.
function layered(g, leaves, base, h, name) {
  const fine = name === '細葉欖仁',
    cypress = name === '落羽松';
  const levels = cypress ? 8 : fine ? 4 : 3,
    radius = h * (fine ? 0.019 : 0.026);
  const axis = radial(base, rand(0, TAU), rand(0.062, 0.298) * (h > 10 ? 2.75 : 1), h * 0.967);
  const b = bark[fine ? 2 : 0];
  beam(g, base, axis, radius, b, radius * 0.128);
  for (let i = 0; i < levels; i++) {
    const t = i / levels,
      y = 0.425 + t * 0.59,
      p = base.clone().lerp(axis, y);
    const width = h * (cypress ? 0.203 : h > 10 ? 0.384 : fine ? 0.291 : 0.312) * (1 - 0.748 * t * t);
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6 + i * 2.47 + Math.sin(base.x);
      const end = radial(
        p,
        a,
        width * rand(0.62, 0.96),
        h * (cypress ? 0.063 : 0.087 + 0.047 * Math.sin(a * 3.43))
      );
      const mid = p.clone().lerp(end, 0.42);
      mid.y += 0.034 * h;
      beam(g, p, mid, radius * 0.377, b, radius * 0.171, 5);
      beam(g, mid, end, radius * 0.186, b, radius * 0.047, 4);
      const span = width * rand(0.41, 0.64) * (h > 10 ? 1.23 : 1);
      cluster(
        leaves,
        end,
        span,
        span * (fine ? 0.445 : 0.658),
        5,
        cypress ? olive : fine ? [0.982, 1, 0.665] : sage,
        0.589
      );
      leaves.add(mid.x, mid.y + 0.029, mid.z, span, 0.269 * span, a, 1.22, 0.992, olive);
    }
  }
  cluster(leaves, axis, h * 0.112, h * 0.074, 7, sage);
}
function blackPine(g, leaves, base, h) {
  const a = rand(0, TAU);
  let p = base;
  for (let i = 0; i < 7; i++) {
    const t = i / 7,
      dir = a + i * 2.39;
    const q = radial(base, dir, h * (0.069 + 0.045 * t), h * (0.229 + t * 0.821));
    const r = h * 0.032 * (1 - 0.826 * t);
    beam(g, p, q, r, bark[3], r * 0.736, 7);
    if (i > 0) {
      const end = radial(q, dir, (1 - t * 0.617) * h * 0.329, h * 0.084);
      const mid = q.clone().lerp(end, 0.53);
      mid.y -= 0.069 * h;
      beam(g, q, mid, 0.63 * r, bark[3], r * 0.431, 6);
      for (const side of [-1, 0, 1]) {
        const tip = radial(end, dir + (side * PI) / 2, side === 0 ? 0.18 : 0.44, rand(-0.092, 0.22));
        beam(g, mid, tip, r * 0.52, bark[3], r * 0.122, 5);
        cluster(leaves, tip, 0.151 * h, 0.085 * h, 9, sage);
      }
    }
    p = q;
  }
  cluster(leaves, p, h * 0.163, h * 0.094, 14, sage);
}
function topiary(g, leaves, base, h, name) {
  const conifer = name === '龍柏' || name === '圓柏',
    hanging = name === '垂榕';
  const w = conifer ? h * 0.213 : hanging ? h * 0.387 : name === '福木' ? 0.854 : 0.76;
  const a = rand(0, TAU);
  beam(g, base, radial(base, a, 0.046, h * 0.796), 0.061, bark[1], 0.024, 6);
  for (let i = 0; i < 4; i++) {
    const t = i / 4;
    const y = h * ((hanging ? 0.485 : 0.286) + t * (hanging ? 0.52 : 0.743));
    const width = w * (conifer ? 1.14 - t : 1.031 - 0.469 * t * t);
    const p = radial(base, a + t * TAU, conifer ? 0.131 : 0.034, y);
    rock(g, p.x, p.y, p.z, width * 0.779, 0.154 * h, width * 0.784, conifer ? 0x2b4937 : 0x395223);
    cluster(leaves, p, width, Math.min(h * 0.346, w), conifer ? 11 : 9, conifer ? sage : dark);
    if (hanging && i === 1)
      for (let k = 0; k < 12; k++) {
        const ang = a + (k * TAU) / 12,
          q = radial(p, ang, w * 0.735, -0.12 * h);
        leaves.add(q.x, q.y, q.z, w * 0.371, h * 0.259, ang + PI / 2, rand(-0.17, 0.17), 0.953, sage);
      }
  }
}
function smallTree(g, leaves, flowers, base, h, name) {
  const young = name === '花旗木',
    vine = name === '九重葛';
  const fork = radial(
    base,
    rand(0, TAU),
    h * (young ? 0.012 : 0.051),
    h * (young ? 0.579 : vine ? 0.17 : 0.302)
  );
  beam(g, base, fork, h * (young ? 0.01 : 0.028), bark[1], h * (young ? 0.007 : 0.017), 7);
  for (let k = 0; k < (young ? 7 : 10); k++) {
    const a = k * 2.4;
    const top = radial(base, a, h * rand(0.062, young ? 0.153 : 0.304), h * rand(0.586, 0.941));
    const elbow = fork.clone().lerp(top, 0.531);
    elbow.z += 0.068;
    beam(g, fork, elbow, h * (young ? 0.006 : 0.012), bark[1], 0.017, 5);
    beam(g, elbow, top, 0.018, bark[1], 0.006, 4);
    cluster(leaves, top, h * 0.146, h * 0.122, young ? 4 : 6, olive);
    if (!young)
      for (let j = 0; j < 7; j++) {
        const tip = radial(top, j * 2.395, h * 0.11, rand(-0.05, 0.077) * h);
        floret(
          flowers,
          tip,
          h * 0.052,
          h * 0.045,
          vine ? [0.991, 0.068, 0.466] : name === '梅樹' ? shell : pick([pink, shell])
        );
      }
  }
  if (young) {
    cyl(g, base.x, 0.056, base.z, 0.503, 0.502, 0.029, 0x715338, 18);
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3;
      beam(g, radial(base, a, 0.601, 0), radial(base, a, 0.033, h * 0.524), 0.043, 0x997858, 0.034, 6);
    }
    cyl(g, base.x, h * 0.496, base.z, 0.116, 0.116, 0.148, 0x554d3d);
  }
}
// Two squared hedge ends border the circular paving. Leaves roughen the sheared edges.
// Understorey on the two approach lawns. All decorative growth below knee
// height stays within the planting beds, without extending the collision map.
function gardenFloor(g, leaves, flowers) {
  for (const [x, d] of [...grove.細葉欖仁.filter(([x, d]) => x > 0 && d < 25), ...recent]) {
    const p = V(x, 0, -d);
    cyl(g, x, 0.064, -d, 0.751, 0.785, 0.05, 0x665842, 19);
    for (let j = 0; j < 17; j++) {
      const pos = radial(p, (TAU * j) / 17, 0.741, rand(0.167, 0.282));
      cluster(leaves, pos, 0.493, 0.338, 7, dark);
    }
    blob(g, x, -d, 2.91, 2.67, 0.5, 0.092);
  }
  // The clumps in the oblique photo have different crown heights. Group
  // flowers by branch so areas of white and pink are visible from the side.
  for (const [x, d, w] of beds.杜鵑) {
    for (let k = 0; k < 13; k++) {
      const xx = x + w * ((k + 0.46) / 13 - 0.5);
      const color =
        k % 5 === 2 || k % 7 === 3
          ? [1, 0.953, 0.867]
          : k % 3 === 1
            ? [1, 0.394, 0.524]
            : [0.783, 0.094, 0.181];
      const height = rand(0.924, 1.343);
      for (const s of [-1, 1]) {
        const core = V(xx, height, -d + s * 0.762);
        cluster(leaves, core, 0.608, 0.498, 8, sage);
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * TAU;
          const f = V(
            xx + Math.sin(a) * rand(0.214, 0.407),
            height + rand(-0.08, 0.46) + Math.cos(a) * 0.221,
            core.z + s * rand(0.343, 0.615)
          );
          floret(flowers, f, 0.182, 0.16, color);
        }
      }
    }
  }
  for (const [x, d] of grove.榕樹) {
    if (x < 35 || d > 53) continue;
    cyl(g, x, 0.084, -d, 0.625, 0.65, 0.038, 0x5c5240, 16);
    // Exposed roots and small fallen leaves at the edge of the long verge.
    for (let j = 0; j < 24; j++) {
      const xx = x + rand(-0.59, 0.52),
        z = -d + rand(-1.71, 1.71);
      box(
        g,
        xx,
        0.109,
        z,
        rand(0.026, 0.089),
        0.006,
        0.036,
        pick([0x887c42, 0xa08859, 0x969658, 0x616b34]),
        rand(0, PI)
      );
    }
  }
}
function clippedHedge(g, leaves, obstacle) {
  const map = canvas(512, 384, (c, w, h) => {
    c.fillStyle = '#4b642b';
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 13900; k++) {
      const x = rand(0, w),
        y = rand(0, h);
      c.fillStyle = pick(['#4a662f', '#566f33', '#607c35', '#354f20', '#70863a', '#435d2d', '#577539']);
      c.beginPath();
      c.ellipse(x, y, rand(3, 6.2), rand(1.6, 3.5), rand(-PI, PI), 0, TAU);
      c.fill();
    }
    const falloff = c.createLinearGradient(0, 0, 0, h);
    falloff.addColorStop(0, '#aab64e48');
    falloff.addColorStop(0.4, '#738c331c');
    falloff.addColorStop(1, '#13280760');
    c.fillStyle = falloff;
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 29);
  });
  const face = mapped(map, 2.12, 1);
  for (const s of [-1, 1]) {
    const x = s * 6.891,
      z = -19.713,
      w = 3.616,
      d = 5.945,
      h = s > 0 ? 1.938 : 2.054;
    // A slightly narrower upper course lets the foliage round off the cut.
    box(g, x, h / 2 - 0.069, z, w, h - 0.26, d, face);
    box(g, x, h - 0.213, z, w - 0.21, 0.33, d - 0.21, face);
    withSeed(s * 1481, () => {
      for (const a of [-1, 1]) {
        for (let k = 0; k < 27; k++) {
          const p = V(x + a * (w / 2 - 0.126), h - 0.136, z + d * (k / 26 - 0.5));
          cluster(leaves, p, 0.29, 0.182, 5, olive);
        }
        for (let k = 0; k < 19; k++) {
          const p = V(x + w * (k / 18 - 0.5), h - 0.136, z + a * (d / 2 - 0.126));
          cluster(leaves, p, 0.284, 0.218, 5, olive);
        }
      }
    });
    obstacle(x, z, w, d, h);
    for (const a of [-1, 1]) {
      for (let k = 0; k < 68; k++) {
        const dz = d * (k / 68 - 0.5),
          height = rand(0.12, h - 0.059);
        leaves.add(
          x + a * w * 0.501,
          height,
          z + dz,
          0.218,
          0.164,
          PI / 2,
          rand(-0.431, 0.432),
          1.084,
          olive
        );
        leaves.add(x + a * (w / 2 - 0.083), h - 0.037, z + dz, 0.217, 0.152, PI / 2, 0.974, 1.102, olive);
      }
      for (let k = 0; k < 56; k++) {
        const dx = w * (k / 56 - 0.5);
        leaves.add(
          x + dx,
          rand(0.104, h - 0.074),
          z + a * d * 0.501,
          0.219,
          0.167,
          0,
          rand(-0.43, 0.41),
          1.094,
          olive
        );
      }
    }
    blob(g, x, z, w * 1.65, d * 1.6, 0.585, 0.078);
  }
}
function flowerbeds(g, flowers, leaves, obstacle) {
  for (const [type, plots] of Object.entries(beds)) {
    const azalea = type === '杜鵑';
    for (const [x, d, w, depth] of plots) {
      const h = azalea ? 1.226 : 0.692;
      box(g, x, 0.128, -d, w, 0.246, depth, 0xa28370);
      box(g, x, 0.246, -d, w - 0.102, 0.055, depth - 0.103, 0x57462f);
      obstacle(x, -d, w, depth, h - 0.16);
      const len = Math.max(w, depth),
        width = Math.min(w, depth);
      const n = Math.ceil(len / (azalea ? 0.411 : 0.239));
      for (let i = 0; i < n; i++) {
        const along = len * ((i + 0.5) / n - 0.5);
        for (const side of [-1, 1]) {
          const y = h * rand(0.882, 1),
            z = -d + (azalea ? side * width * 0.23 : along);
          const xx = x + (azalea ? along : side * width * 0.23);
          const pos = V(xx, (y + 0.243) / 2, z);
          rock(g, xx, pos.y, z, 0.322, (y - 0.189) * 0.51, width * 0.313, 0x405328, 0);
          cluster(leaves, pos, width * 0.414, (y - 0.181) * 0.685, 8, olive);
          const shade = azalea ? pick([pink, shell, [1, 0.14, 0.252]]) : pick([orange, scarlet, scarlet]);
          for (let k = 0; k < (azalea ? 8 : 9); k++) {
            const v = V(xx + rand(-0.22, 0.22), y + rand(-0.06, 0.109), z + rand(-0.219, 0.219));
            const r = rand(0.113, azalea ? 0.203 : 0.155);
            floret(flowers, v, r, r * 0.88, shade);
          }
        }
      }
    }
  }
}
// Irregular overspill around each end of the granite benches, and low
// flower clusters at the foot of the hedge. Stay behind the kerb line.
function flowerEdges(g, flowers, leaves) {
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      const z = -45.8 + end * 8.03;
      for (let k = 0; k < 37; k++) {
        const x = s * (8.75 + k * (0.304 - courtInset(s) / 36));
        const p = V(x, rand(1.036, 1.32), z + rand(-0.84, 0.84));
        cluster(leaves, p, 0.825, 0.57, 8, sage);
        for (let j = 0; j < 8; j++) {
          const f = radial(p, rand(0, TAU), rand(0.22, 0.762), rand(0.06, 0.58));
          floret(flowers, f, 0.187, 0.153, pick([pink, shell, [1, 0.12, 0.28]]));
        }
      }
      blob(g, 14.2 * s - courtInset(s) / 2, z, 15 - courtInset(s), 4.2, 0.5, 0.079);
    }
    for (let i = 0; i < 20; i++) {
      const p = V(s * (4.85 + i * 0.212), 0.354, -16.35 + rand(-0.15, 0.15));
      cluster(leaves, p, 0.495, 0.377, 9, olive);
      for (let j = 0; j < 9; j++)
        floret(
          flowers,
          radial(p, rand(0, TAU), rand(0, 0.364), rand(0.113, 0.315)),
          0.122,
          0.1,
          pick([orange, scarlet])
        );
    }
  }
}
function memorialLawn(g, obstacle) {
  const x = -20.58,
    z = -66.61;
  cyl(g, x, 0.061, z, 1.687, 1.73, 0.034, mapped(tile('#958f83', null, 0, 0, 101)), 40);
  cyl(g, x, 0.078, z, 1.496, 1.53, 0.026, mapped(tile('#666057', null, 0, 0, 117)), 40);
  const stone = mapped(tile('#6e6c62', null, 0, 0, 87));
  for (const [dx, y, dz, w, h, d, angle] of [
    [0, 0.857, 0, 0.683, 1.198, 0.421, -0.112],
    [-0.225, 0.43, 0.03, 0.592, 0.775, 0.574, 0.183],
    [0.143, 1.541, 0, 0.464, 0.616, 0.341, -0.23],
  ]) {
    const piece = rock(g, x + dx, y, z + dz, w, h, d, stone);
    piece.rotation.set(0.086, -0.46, angle);
  }
  obstacle(x, z, 1.372, 1.12, 2.126);
}
export function planting(g, obstacle) {
  const crowns = new Branches(),
    leaves = new Branches(),
    conifers = new Branches(),
    flowers = new Branches();
  for (const [name, trees] of Object.entries({ ...grove, 花旗木: recent })) {
    for (const [x, d, h] of trees) {
      const p = V(x, 0, -d);
      if (name === '肯氏南洋杉') pine(g, x, -d, h);
      else if (name === '黑松') blackPine(g, conifers, p, h);
      else if (['龍柏', '圓柏', '垂榕', '福木', '桂花樹', '樹蘭'].includes(name))
        topiary(g, ['龍柏', '圓柏'].includes(name) ? conifers : leaves, p, h, name);
      else if (['櫻花', '梅樹', '九重葛', '花旗木'].includes(name)) smallTree(g, leaves, flowers, p, h, name);
      else if (['細葉欖仁', '欖仁樹', '落羽松'].includes(name))
        layered(g, h > 7.8 ? crowns : leaves, p, h, name);
      else hardwood(g, h > 7.8 || name === '榕樹' ? crowns : leaves, flowers, p, h, name);
      if (name === '細葉欖仁' && d < 25 && x > 0) {
        for (let j = 0; j < 3; j++) {
          const a = (j * TAU) / 3;
          beam(g, radial(p, a, 0.762, 0.052), radial(p, a, 0.064, 1.578), 0.031, 0x998165, 0.027, 5);
        }
        cyl(g, x, 1.48, -d, 0.115, 0.125, 0.126, 0x857563);
      }
      const width = h < 2.5 ? 0.961 : Math.min(0.84, Math.max(0.321, h * (name === '榕樹' ? 0.092 : 0.064)));
      obstacle(x, -d, width, width, h);
      const size = Math.min(13, h * 0.958 + 0.48);
      blob(g, x, -d, size, size * 0.966, 0.396, 0.084);
    }
  }
  withSeed(16981, () => gardenFloor(g, leaves, flowers));
  clippedHedge(g, leaves, obstacle);
  flowerbeds(g, flowers, leaves, obstacle);
  withSeed(51985, () => flowerEdges(g, flowers, leaves));
  memorialLawn(g, obstacle);
  leaves.emit(g, foliage);
  crowns.emit(g, broadLeaves);
  conifers.emit(g, needles);
  flowers.emit(g, petals);
}

// Selected species from the 111 school-year inventory. Positions are estimates, not GPS data.
export function routePlanting(g, obstacle) {
  const leaves = new Branches(),
    flowers = new Branches();
  const well = (x, z, h) => {
    const a = 1.492;
    box(g, x, 0.043, z, a, 0.045, a, 0x63523f);
    for (const side of [-1, 1]) {
      box(g, x + (side * a) / 2, 0.131, z, 0.119, 0.211, a + 0.117, 0xb8b09d);
      box(g, x, 0.131, z + (side * a) / 2, a, 0.211, 0.119, 0xb8b09d);
    }
    obstacle(x, z, 0.7, 0.7, h);
    blob(g, x, z, 5.7, 5.7, 0.42, 0.085);
  };
  for (const [i, x] of [37.12, 44.73, 51.6, 65.82, 72.73, 85.42, 91.22].entries()) {
    palm(g, x, -183.67, 9.12 + 1.58 * Math.sin(i * 1.72));
    well(x, -183.67, 10);
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 8; j++) {
      const x = s < 0 ? 39.71 : 94.28,
        z = -191.42 - j * 7.45,
        h = 7.55 + 0.91 * Math.cos(j * 1.2 + s);
      layered(g, leaves, V(x, 0, z), h, '細葉欖仁');
      well(x, z, h);
    }
  for (const [x, z] of [
    [-88, -110.93],
    [-80.97, -109.63],
    [-72.33, -109.64],
    [-54.68, -109.46],
    [-46.38, -109.56],
    [-45.87, -119.49],
    [-45.95, -130.29],
    [-45.74, -140.44],
  ]) {
    hardwood(g, leaves, flowers, V(x, 0, z), 7.987 + Math.cos(x), '榕樹');
    well(x, z, 8.84);
  }
  for (let i = 0; i < 11; i++) {
    const z = -4.87 - i * 9.48;
    const x = i < 4 ? -116.59 : -114.33;
    if (i === 5 || i === 9) continue;
    hardwood(g, leaves, flowers, V(x, 0, z), 8.24 + 1.04 * Math.sin(i), '桃花心木');
    well(x, z, 9.3);
  }
  for (const [x, z] of [
    [-128.96, -46.5],
    [-125.6, -94.33],
  ]) {
    hardwood(g, leaves, flowers, V(x, 0, z), 8.62, '桃花心木');
    well(x, z, 8.62);
  }
  leaves.emit(g, foliage);
  flowers.emit(g, petals);
}
