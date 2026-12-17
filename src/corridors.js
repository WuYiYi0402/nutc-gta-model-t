import { cooperative } from './groundHalls.js';
import { T, cyl, box, group, panel, flat, mat, canvas, PI, blob, ball } from './kit.js';
import { lights } from './scenery.js';

const H = PI / 2,
  sides = [-1, 1],
  ivory = 0xe9e6d9,
  graphite = 0x393d3d,
  nickel = 0x9c9e95,
  stone = 0x98978d;
const glass = mat(0x9bc3c9, { transparent: true, opacity: 0.132, depthWrite: false, side: T.DoubleSide });
const insideGlass = mat(0x8cb5ba, {
  transparent: true,
  opacity: 0.178,
  depthWrite: false,
  side: T.DoubleSide,
});
// Shared finishes keep classroom fronts on the same draw calls as the player changes floors.
function enamel(base, spacing) {
  return mat(0xffffff, {
    map: canvas(384, 192, (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 8600; k++) {
        c.fillStyle = k % 3 === 0 ? '#ffffff24' : '#382d2118';
        c.fillRect((k * 17.27) % w, (k * k * 39.719) % h, 1.35, 1.13);
      }
      if (!spacing) return;
      for (let i = 0; i < w; i += spacing) {
        c.fillStyle = '#5743353c';
        c.fillRect(i, 0, 1.3, h);
        c.fillStyle = '#ffffff5c';
        c.fillRect(i + 1.4, 0, 1, h);
      }
      for (let i = 0; i < h; i += spacing) {
        c.fillStyle = '#57433542';
        c.fillRect(0, i, w, 1.2);
        c.fillStyle = '#ffffff47';
        c.fillRect(0, i + 1.2, w, 1.2);
      }
    }),
  });
}
const ceramic = enamel('#d3c1a2', 24),
  greenTile = enamel('#a2bcb4', 32),
  terrazzo = enamel('#b5b3a8', 0),
  roseTile = enamel('#c29986', 24);
function finish(id) {
  switch (id) {
    case 'admin':
      return [terrazzo, 0x6d5843, 0xa4764d, '#604c38'];
    case 'student':
      return [ceramic, 0x7d6857, 0xc9aa80, '#233e62'];
    case 'tech':
      return [terrazzo, 0x616d74, 0x536772, '#214b64'];
    case 'qi':
      return [greenTile, 0x567a7b, 0x47646d, '#31595c'];
    case 'hong':
      return [terrazzo, 0x7b6f5c, 0x85432e, '#364e49'];
    case 'han':
      return [greenTile, 0x677d73, 0x956337, '#244f55'];
    case 'zk':
      return [ceramic, 0x867560, 0xb17342, '#614636'];
    case 'zs':
      return [terrazzo, 0x675c4f, 0x875034, '#464950'];
    case 'chang':
      return [roseTile, 0x8e6757, 0x533d39, '#733d31'];
    case 'info':
      return [greenTile, 0x516467, 0x46606a, '#254b65'];
    default:
      return [terrazzo, 0x676861, 0x985b35, '#325360'];
  }
}
const notice = mat(0xffffff, {
  map: canvas(256, 320, (c, w, h) => {
    c.fillStyle = '#f6f3e7';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#315653';
    c.fillRect(0, 0, w, 46);
    c.font = 'bold 24px sans-serif';
    c.fillStyle = 'white';
    c.textAlign = 'center';
    c.fillText('教 室 使 用 表', 128, 32);
    c.fillStyle = '#e3e9e3';
    c.fillRect(12, 62, 232, 27);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = '#647782';
      c.fillRect(12 + i * 33, 62, 1, 216);
      for (let j = 0; j < 10; j++)
        if (i < 7 && ((i + j * 5) * 7) % 11 > 6) {
          c.fillStyle = ['#bdd3cd', '#ddc695', '#c4cfde'][j % 3];
          c.fillRect(15 + i * 33, 91 + j * 19, 27, 14);
        }
    }
    for (let i = 0; i < 11; i++) {
      c.fillStyle = '#738481';
      c.fillRect(12, 88 + 19 * i, 232, 1);
    }
    c.fillStyle = '#394848';
    c.font = '15px sans-serif';
    c.fillText('示意課表', 128, 304);
  }),
});
const inset = mat(0x66462f, {
  map: canvas(128, 256, (c, w, h) => {
    c.fillStyle = '#f2dbbd';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 150; j++) {
      c.fillStyle = j % 2 ? '#7d320e13' : '#ffffff18';
      c.fillRect((j * 91.733) % 128, (j * 129.387) % 256, 1, 120);
    }
  }),
});
function rail(b, x, y, z, width, clr) {
  box(b, x, y, z, width, 0.046, 0.086, clr);
}
function wainscot(b, x, width, tile, cap) {
  const count = Math.ceil(width / 2.4);
  for (let i = 0; i < count; i++)
    panel(b, x + ((i + 0.5 - count / 2) * width) / count, 0.633, 0.083, width / count, 1.028, tile);
  box(b, x, 0.148, 0.092, width, 0.17, 0.04, 0x5a5853);
  box(b, x, 1.134, 0.097, width, 0.063, 0.055, cap);
  box(b, x, 1.179, 0.093, width, 0.016, 0.036, ivory);
}
function slidingLeaf(b, x, s, w, color) {
  box(b, x, 1.194, 0.163, w, 2.242, 0.067, color);
  if (w < 0.38) return;
  panel(b, x, 0.569, 0.198, w * 0.79, 0.812, inset);
  box(b, x, 1.643, 0.201, w * 0.71, 0.963, 0.023, graphite);
  box(b, x, 1.648, 0.217, w * 0.71 - 0.057, 0.905, 0.017, 0x849592);
  box(b, x, 1.169, 0.226, w * 0.734, 0.046, 0.059, nickel);
  const grip = x - s * (w * 0.5 - 0.081);
  box(b, grip, 1.156, 0.217, 0.081, 0.388, 0.029, graphite);
  for (const h of [1.054, 1.263]) box(b, grip, h, 0.244, 0.026, 0.023, 0.071, nickel);
  box(b, grip, 1.155, 0.284, 0.029, 0.231, 0.027, 0xd9d9cf);
}
function floatNumber(b, x, code, bg, sign) {
  const w = code.length > 4 ? 0.744 : 0.591;
  box(b, x, 2.88, 0.298, 0.057, 0.061, 0.452, graphite);
  box(b, x, 2.666, 0.202 + w * 0.5, 0.073, 0.347, w + 0.029, 0x49453f);
  for (const s of sides) sign(b, x + s * 0.04, 2.666, 0.202 + w * 0.5, w, 0.315, code, bg, '#fff9ed', s * H);
}
// Lab plans show two entrances near opposite ends of the same corridor wall.
// Resolve wall lengths from the two opening centres to keep collision and trim aligned.
function twinDoors(g, r, story, sign, collide, id) {
  const [base, cap, wood, ink] = finish(id);
  const h = 1.371 / 2,
    offset = Math.abs(r.doors[0].offset),
    mid = offset - h;
  const end = r.w * 0.5 - offset - h;
  const high = 2.637,
    low = 1.17;
  const win = Math.min(6.563, 2 * mid - 1.909);
  collide(0, 0, 2 * mid, 0.159);
  box(g, 0, low * 0.5, 0, 2 * mid, low, 0.159, ivory);
  box(g, 0, (story + high) * 0.5, 0, 2 * mid, story - high, 0.159, ivory);
  wainscot(g, 0, 2 * mid, base, cap);
  for (const s of sides) {
    const x = s * offset,
      a = s * (r.w * 0.5 - end * 0.5);
    box(g, a, story / 2, 0, end, story, 0.163, ivory);
    collide(a, 0, end, 0.163);
    const margin = mid - win * 0.5;
    box(g, s * (mid - margin / 2), (low + high) * 0.5, 0, margin, high - low, 0.157, ivory);
    for (const t of sides) box(g, x + t * h, 1.213, 0, 0.096, 2.421, 0.242, graphite);
    box(g, x, (story + 2.372) * 0.5, 0, h * 2, story - 2.372, 0.158, ivory);
    box(g, x, 2.37, 0.064, 2 * h + 0.094, 0.105, 0.183, graphite);
    box(g, x, 0.077, 0, 2 * h, 0.018, 0.159, nickel);
    const panelX = x - s * (h + 0.427);
    slidingLeaf(g, panelX, -s, 0.723, wood);
    panel(g, panelX, 1.635, 0.237, 0.319, 0.441, notice);
    const width = Math.min(1.957, 2 * end + 2 * h - 0.136);
    sign(g, x - s * 0.142, 2.636, 0.093, width, 0.341, r.code + '　' + r.label, ink, '#fff9ed');
    floatNumber(g, x - s * (h + 0.089), r.code, ink, sign);
  }
  panel(g, 0, (high + low) * 0.5, 0, win, high - low, insideGlass);
  const n = Math.max(2, Math.ceil(win / 0.929));
  for (let i = 0; i <= n; i++)
    box(g, win * (i / n - 0.5), (low + high) / 2, 0, 0.054, high - low, 0.137, graphite);
  for (const y of [low, 2.228, high]) rail(g, 0, y, 0.062, win + 0.051, graphite);
  box(g, 0, low - 0.048, 0.043, win + 0.067, 0.052, 0.256, cap);
  for (let k = 0; k < 4; k++)
    box(g, 0, 2.303 + k * 0.081, 0.029, win, 0.022, 0.093, 0xb5b5ae).rotation.x = -0.22;
}
function counsellingFront(g, r, story, sign, collide) {
  const gap = 1.618,
    wing = (r.w - gap) * 0.5;
  for (const s of sides) {
    const x = (s * (gap + wing)) / 2;
    box(g, x, story * 0.5, 0, wing, story, 0.158, 0xf5f1df);
    collide(x, 0, wing, 0.158);
    box(g, x, 0.145, 0.089, wing, 0.186, 0.039, 0x262727);
    box(g, s * 0.827, 1.199, 0.014, 0.079, 2.421, 0.229, 0xd3cbb2);
    const leaf = s * 1.287;
    box(g, leaf, 1.193, 0.144, 0.802, 2.229, 0.073, 0xd2be98);
    for (let i = 0; i < 13; i++) box(g, leaf - 0.364 + i * 0.06, 1.193, 0.187, 0.009, 2.223, 0.011, 0xbea779);
    box(g, leaf, 1.666, 0.208, 0.362, 0.926, 0.041, 0xb8a786);
    box(g, leaf, 1.666, 0.233, 0.308, 0.864, 0.012, 0xdde4dc);
    box(g, leaf - 0.298 * s, 1.082, 0.215, 0.052, 0.207, 0.073, steelDoor);
    box(g, leaf - 0.222 * s, 1.092, 0.268, 0.193, 0.033, 0.039, steelDoor);
  }
  box(g, 0, (story + 2.329) * 0.5, 0, gap, story - 2.329, 0.153, ivory);
  box(g, 0, 2.357, 0.091, 1.776, 0.079, 0.169, 0xd3cbb2);
  sign(g, 0, 2.603, 0.102, 1.912, 0.311, r.label, '#20365a', '#fbfbf0');
  const labels = r.code === '諮商組' ? ['輔導組', '學生諮商', '諮商輔導中心'] : [r.label];
  labels.forEach((title, i) => {
    // A text strip on the right jamb, generated by the level-owned sign cache.
    const x = 1.958 + i * 0.357;
    box(g, x, 1.919, 0.114, 0.283, 1.32, 0.061, i === 2 ? 0x976942 : 0x182b50);
    const width = 1.19 / title.length;
    for (const [j, letter] of [...title].entries())
      sign(
        g,
        x,
        2.504 - (j + 0.5) * width,
        0.146,
        0.215,
        0.186,
        letter,
        i === 2 ? '#976942' : '#182b50',
        '#faf6e6'
      );
  });
}
const steelDoor = 0x656566;

// The pane is a physical opening in the partition. Collisions continue across the sill.
export function teachingFront({ g: b, story, sign, collide, room: r, id }) {
  if (r.code === '5103') {
    cooperative(b, r, story, sign, collide);
    floatNumber(b, r.doors[0].offset - 0.84, r.code, '#233675', sign);
    return;
  }
  if (r.doors.length === 2 && r.code !== '3107') return twinDoors(b, r, story, sign, collide, id);
  if (
    id === 'student' &&
    ['諮商組', '諮商室', '測驗室', '紓壓室', '初談室', '諮詢室', '團體室'].includes(r.code)
  )
    return counsellingFront(b, r, story, sign, collide);
  const { w, code, label: desc } = r,
    span = w / r.doors.length;
  const [base, cap, wood, ink] = finish(id);
  const gap = Math.min(1.673, span * 0.52);
  const side = (span - gap) / 2;
  if (code === '7807') {
    const x = 4.679;
    box(b, x, 1.881, 0.179, 0.672, 2.192, 0.091, 0x202026);
    box(b, x - 0.263, 1.881, 0.233, 0.128, 2.179, 0.022, 0xbd5137);
    for (const [i, letter] of [...'創意工作坊'].entries())
      sign(b, x + 0.061, 2.602 - i * 0.357, 0.236, 0.239, 0.264, letter, '#202026', '#f7f3e6');
    box(b, 3.116, 0.508, 0.329, 2.173, 0.911, 0.509, 0xe1dbcb);
    box(b, 3.116, 0.979, 0.33, 2.225, 0.059, 0.561, 0x90613f);
    for (const a of sides) box(b, 3.116 + a * 0.536, 0.514, 0.598, 1.058, 0.84, 0.036, 0xece4d4);
    collide(3.116, 0.34, 2.223, 0.566, 1.03);
  }
  const roomTitle = code === desc ? code : code + '　' + desc;
  for (const { offset } of r.doors) {
    const face = group(b, offset, 0, 0);
    for (const s of sides) {
      const center = s * (gap + side) * 0.5;
      collide(offset + center, 0, side, 0.152);
      const leaf = Math.min(0.772, side * 0.51);
      const margin = leaf + 0.292;
      const windowWidth = side - margin - 0.293;
      const end = s * (span * 0.5 - 0.162);
      if (windowWidth > 1.054 && !['4418A', '4418B'].includes(code)) {
        const mid = s * (gap * 0.5 + margin + windowWidth * 0.5);
        box(face, center, 0.624, 0, side, 1.248, 0.152, ivory);
        box(face, center, (story + 2.652) / 2, 0, side, story - 2.652, 0.152, ivory);
        box(face, (s * (gap + margin)) / 2, 1.95, 0, margin, 1.404, 0.152, ivory);
        box(face, s * (span - 0.293) * 0.5, 1.95, 0, 0.293, 1.404, 0.152, ivory);
        panel(face, mid, 1.95, 0, windowWidth, 1.404, insideGlass);
        const n = Math.max(2, Math.round(windowWidth / 0.842));
        for (let j = 0; j <= n; j++) {
          const x = mid + (j / n - 0.5) * windowWidth;
          box(face, x, 1.95, 0.021, j % 2 ? 0.041 : 0.063, 1.434, 0.126, j % 2 ? nickel : graphite);
        }
        for (const y of [1.255, 2.24, 2.643]) rail(face, mid, y, 0.066, windowWidth + 0.072, graphite);
        box(face, mid, 1.211, 0.054, windowWidth + 0.145, 0.064, 0.289, cap);
        box(face, mid, 1.249, 0.08, windowWidth + 0.124, 0.027, 0.246, 0xd2d0c8);
        if (id === 'info' || id === 'tech') {
          for (let k = 0; k < 5; k++)
            box(face, mid, 2.301 + k * 0.071, 0.038, windowWidth, 0.024, 0.088, 0xb5b5ae).rotation.x = -0.25;
        }
      } else box(face, center, story * 0.5, 0, side, story, 0.152, ivory);
      wainscot(face, center, side, base, cap);
      box(face, end, story / 2, 0.105, 0.235, story, 0.078, ivory);
      box(face, end, 0.621, 0.156, 0.236, 1.12, 0.048, cap);
      const edge = s * (gap / 2 + 0.012);
      box(face, edge, 1.194, 0.013, 0.088, 2.39, 0.239, graphite);
      const dark = code === '4418A' || code === '4418B';
      const admin = r.type === 'office' || r.type === 'study' || code === '7807';
      const px = s * (gap * 0.5 + leaf * 0.5 + 0.044);
      if (admin || dark) {
        const slab = /^78/.test(code) ? 0xbbbfba : dark ? 0x3d4043 : id === 'admin' ? 0x8e6140 : 0xb3875d;
        box(face, px, 1.202, 0.153, leaf, 2.271, 0.071, slab);
        if (leaf > 0.416) {
          box(face, px, 1.738, 0.198, leaf * 0.452, 0.691, 0.043, 0x4f4943);
          box(face, px, 1.738, 0.226, leaf * 0.406, 0.628, 0.018, dark ? 0x23282e : 0xabbab5);
          box(face, px - s * leaf * 0.396, 1.084, 0.201, 0.063, 0.277, 0.049, nickel);
          box(face, px - s * leaf * 0.271, 1.126, 0.256, 0.182, 0.031, 0.057, graphite);
        }
      } else slidingLeaf(face, px, s, leaf, wood);
      if (s > 0 && side > 1.38) {
        const x = gap * 0.5 + leaf + 0.165;
        box(face, x, 1.504, 0.11, 0.103, 0.214, 0.047, 0xdedbd0);
        for (let k = 0; k < 3; k++) box(face, x, 1.443 + k * 0.06, 0.143, 0.064, 0.034, 0.017, 0x9c9e92);
      }
      if (!admin && !dark && s < 0 && leaf > 0.51) {
        box(face, -(gap * 0.5 + leaf * 0.61), 1.689, 0.235, 0.35, 0.454, 0.021, 0x6b665c);
        panel(face, -(gap * 0.5 + leaf * 0.61), 1.692, 0.249, 0.324, 0.422, notice);
      }
    }
    box(face, 0, (story + 2.337) / 2, 0, gap, story - 2.337, 0.152, ivory);
    box(face, 0, 2.369, 0.144, gap + Math.min(1.76, side * 1.58), 0.108, 0.173, graphite);
    const tw = Math.min(span - 0.12, Math.max(1.477, roomTitle.length * 0.196));
    box(face, 0, 2.632, 0.123, tw + 0.071, 0.396, 0.093, 0x544f46);
    sign(face, 0, 2.632, 0.173, tw, 0.342, roomTitle, ink, '#fff9e9');
    if (span > 3.6 && /^[0-9H]/.test(code)) floatNumber(face, -gap * 0.5 - 0.08, code, ink, sign);
    box(face, 0, 0.075, 0, gap, 0.018, 0.165, nickel);
    for (const z of [-0.043, 0.04]) box(face, 0, 0.086, z, gap, 0.008, 0.014, graphite);
    blob(face, 0, 0.266, gap * 1.82, 0.872, 0.43, 0.087);
  }
}

function lamp(b, x, z, a, step) {
  const l = group(b, x, step - 0.195, z, a);
  box(l, 0, 0.043, 0, 1.362, 0.114, 0.343, 0x8f928a);
  for (const t of [-1, 1]) box(l, 0, -0.032, t * 0.073, 1.264, 0.055, 0.104, lights);
}
function track(g, x, z, length, width, yaw, story, band) {
  const b = group(g, x, 0, z, yaw),
    count = Math.max(1, Math.round(length / 4.73));
  for (const s of sides) {
    flat(b, 0, 0.068, s * (width * 0.5 - 0.193), length, 0.098, band);
    flat(b, 0, 0.069, s * (width * 0.5 - 0.298), length, 0.02, 0x837761);
    box(b, 0, story - 0.154, s * (width * 0.5 - 0.22), length, 0.094, 0.074, 0xc1baa9);
  }
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * length;
    lamp(b, x, 0, 0, story);
    if (i % 2 === 1) box(b, x - (length / count) * 0.5, story - 0.247, 0, 0.252, 0.31, width, 0xd5d0c4);
  }
}
export function corridorEdge(ctx, x1, z1, x2, z2) {
  const {
    i,
    b: { id },
    story,
    g,
    block,
  } = ctx;
  if (i <= 1) return false;
  const across = z1 === z2;
  const length = across ? x2 - x1 : z2 - z1;
  const long =
    (id === 'han' && z1 > 5.3) ||
    (id === 'hong' && i >= 5 && x1 < -5.5 && !across) ||
    (id === 'qi' && i >= 3 && z1 > 6.1 && across);
  const returnWing = id === 'info' && ((z1 < -7 && z1 > -8 && across) || (!across && x1 > -3 && x1 < 0));
  const studio = id === 'chang' && !across && Math.abs(x1) === 18;
  if (!(long || returnWing || studio) || length < 2) return false;
  const x = (x1 + x2) / 2,
    z = (z1 + z2) / 2;
  const wall = group(g, x, 0, z, across ? 0 : H);
  const n = Math.max(1, Math.round(length / (id === 'han' ? 3.57 : 3.91)));
  const [base, cap] = finish(id);
  block(x, z, across ? length : 0.19, across ? 0.19 : length);
  box(wall, 0, 0.51, 0, length, 1.02, 0.188, 0xd0cabc);
  box(wall, 0, 1.017, 0, length, 0.09, 0.322, cap);
  box(wall, 0, 1.074, 0, length, 0.034, 0.287, 0xebdfca);
  box(wall, 0, story - 0.256, 0, length, 0.512, 0.217, ivory);
  const top = story - 0.477,
    h = top - 1.08;
  panel(wall, 0, 1.08 + h / 2, 0, length, h, glass);
  for (let j = 0; j < n; j++) {
    const c = ((j + 0.5) / n - 0.5) * length,
      width = length / n;
    for (const s of sides) panel(wall, c, 0.575, s * 0.097, width, 0.768, base, s < 0 ? PI : 0);
    if (j % 2 === 0) {
      box(wall, c - width / 2, story / 2, 0, 0.288, story, 0.429, 0xd6cfc0);
    }
    for (let k = 0; k < 4; k++)
      box(wall, c + width * (k / 4 - 0.5), 1.08 + h / 2, 0, k === 0 ? 0.089 : 0.048, h, 0.123, graphite);
  }
  for (const y of [1.114, top - 0.528, top - 0.03]) box(wall, 0, y, 0, length, 0.061, 0.148, graphite);
  for (const s of sides) box(wall, 0, 0.15, s * 0.102, length, 0.173, 0.045, 0x656459);
  return true;
}
function lightbox(b, x, z, a, w, sign, caption) {
  const l = group(b, x, 0, z, a);
  box(l, 0, 1.687, 0, w, 1.356, 0.101, graphite);
  box(l, 0, 1.685, 0.056, w - 0.062, 1.293, 0.022, 0xdfdacc);
  const n = Math.max(2, Math.floor((w - 0.1) / 0.65));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5 - n / 2) * (w - 0.102)) / n;
    const k = (w - 0.151) / n;
    box(l, x, 1.713, 0.076, k - 0.025, 1.143, 0.016, [0x2d6370, 0xe2ad61, 0xa25243, 0x34475a][i % 4]);
    box(l, x, 1.55, 0.09, k * 0.54, 0.58, 0.014, 0xf5dfbd, 0.0).rotation.z = 0.335 + i * 0.13;
    box(l, x, 1.601, 0.107, 0.087, 0.725, 0.012, 0x333e49).rotation.z = -0.48;
    box(l, x, 2.114, 0.09, k * 0.68, 0.042, 0.01, 0xf7f0dc);
    box(l, x, 2.023, 0.091, k * 0.33, 0.021, 0.011, 0xf7f0dc);
  }
  sign(l, 0, 2.576, 0.042, w * 0.874, 0.286, caption, '#383d3f', '#f4ede3');
}
function elevators({ g, sign, i }, x, z, angle) {
  const side = group(g, x, 0, z, angle);
  box(side, 0, 1.573, 0, 2.531, 3.146, 0.195, 0x99866f);
  box(side, 0, 1.343, 0.123, 2.062, 2.633, 0.072, graphite);
  for (const a of sides) {
    box(side, a * 0.466, 1.335, 0.167, 0.914, 2.501, 0.045, 0xbbbcb9);
    box(side, a * 0.753, 1.33, 0.193, 0.054, 2.471, 0.009, 0xcac9c4);
  }
  box(side, 0, 2.895, 0.118, 0.786, 0.278, 0.043, graphite);
  sign(side, 0, 2.899, 0.145, 0.699, 0.246, '▲  ' + i + ' F', '#16201f', '#ffba5d');
  box(side, 1.124, 1.214, 0.124, 0.154, 0.474, 0.036, graphite);
  for (const s of sides) box(side, 1.124, 1.203 + 0.096 * s, 0.151, 0.063, 0.063, 0.023, nickel);
}
// Wall-mounted equipment and finishes remain within the edge of each corridor.
// The GA handbook confirms recycling by stairs and air-conditioning
// top-up kiosks on selected storeys. Offsets and finishes are estimates.
function services({ g, b, i, sign, block, story }) {
  function rack(x, z, yaw) {
    const unit = group(g, x, 0, z, yaw);
    for (const k of [-1, 0, 1]) {
      const dx = -0.28 + k * 0.473;
      const tone = [0x506b84, 0x468776, 0x727978][k + 1];
      box(unit, dx, 0.414, 0, 0.407, 0.648, 0.401, tone);
      box(unit, dx, 0.763, 0, 0.439, 0.059, 0.436, 0xc5cbc0);
      box(unit, dx, 0.795, 0, 0.351, 0.013, 0.317, 0x333939);
      sign(unit, dx, 0.56, 0.203, 0.36, 0.139, ['紙類', '瓶罐', '一般'][k + 1], '#f5f6e9', '#24463e');
    }
    for (const a of sides) {
      for (const v of sides) box(unit, -0.28 + a * 0.703, 0.481, v * 0.226, 0.034, 0.858, 0.034, nickel);
      for (const y of [0.194, 0.876]) box(unit, -0.28, y, 0.226 * a, 1.446, 0.037, 0.04, nickel);
    }
    cyl(unit, 0.747, 0.376, 0, 0.235, 0.197, 0.586, 0x478678);
    cyl(unit, 0.747, 0.687, 0, 0.251, 0.255, 0.056, 0x2a6458);
    box(unit, 0.747, 0.743, 0, 0.172, 0.055, 0.046, graphite);
    sign(unit, 0.747, 0.492, 0.229, 0.297, 0.124, '廚餘', '#256059', '#ffffff');
    block(x, z, yaw === H || yaw === -H ? 0.53 : 2.02, yaw === H || yaw === -H ? 2.02 : 0.53, 0.92);
  }
  const id = b.id;
  if (i < 2) return;
  if (id === 'info' && [3, 4, 5, 8].includes(i)) {
    // Stair enclosure at the elbow, beyond the open corridor. Floor
    // changes continue to use the game's lift / floor selector.
    const x = -28.644,
      z = -14.027;
    box(g, x, story / 2, z - 1.655, 5.45, story, 3.303, 0xe0dccc);
    block(x, z - 1.655, 5.45, 3.303);
    for (const s of sides) {
      box(g, x + s * 0.537, 1.294, z, 1.052, 2.502, 0.091, 0x777e7b);
      box(g, x + s * 0.516, 1.268, z + 0.049, 0.975, 2.403, 0.036, 0xb2b8b3);
      box(g, x + s * 0.58, 1.768, z + 0.072, 0.366, 0.784, 0.022, 0x42565a);
      box(g, x + s * 0.59, 1.768, z + 0.088, 0.308, 0.713, 0.016, 0x8da6a7);
      box(g, x + s * 0.149, 1.035, z + 0.104, 0.068, 0.241, 0.089, 0x595f5d);
    }
    sign(g, x, 2.824, z + 0.021, 1.323, 0.367, '樓梯間　' + i + 'F', '#267560', '#ffffff');
    rack(-30.99, -10.751, H);
  } else if (id === 'han') rack(-68.18, 4.088, H);
  else if (id === 'hong') rack(i >= 5 ? -4.123 : 0, -27.131, 0);
  else if (id === 'zs') rack(-12.598, 27.196, PI);
  else if (id === 'admin') rack(-14.164, 0, H);
  else if (id === 'tech') rack(0, 25.178, PI);
  else if (id === 'chang') rack(20.59, -23.294, 0);
  else if (id === 'student') rack(0, -22.53, 0);
  else if (id === 'zk') rack(22.466, -26.01, 0);
  else if (id === 'qi') rack(-26.155, i === 2 ? 0 : 4.486, H);
}

function floorFurniture(ctx) {
  services(ctx);
  const { b, g, i, sign, story, block } = ctx;
  const id = b.id;
  if (id === 'info' && [3, 4, 5, 8].includes(i)) {
    // Four lift bays between the double-entry labs and the return wing.
    const x = -12.866,
      z = -9.19;
    box(g, x, story * 0.5, z, 11.267, story, 2.611, 0xc6c4bb);
    block(x, z, 11.267, 2.875);
    for (const a of [-1.5, -0.5, 0.5, 1.5]) elevators(ctx, x + a * 2.769, z + 1.298, 0);
    lightbox(g, x, z - 1.309, PI, 4.18, sign, '資訊館　' + i + 'F');
    for (const s of sides) box(g, x + s * 5.525, 1.654, z + 1.309, 0.112, 3.306, 0.119, 0x676f70);
  }
  if (id === 'chang' && i === 4) {
    // Digital gallery on the shared corridor outside the media labs.
    for (const x of [-9, 5]) {
      const f = group(g, x, story - 0.558, 1.98, H);
      box(f, 0, 0.244, 0, 0.045, 0.499, 0.042, steelDoor);
      box(f, 0, 0, 0, 2.334, 0.398, 0.088, 0x172832);
      for (const s of sides)
        sign(f, 0, 0, 0.047 * s, 2.24, 0.355, '數 位 通 渠　 /　 4F', '#172832', '#a1e5e9', s === 1 ? 0 : PI);
    }
    for (const s of sides)
      for (let j = 0; j < 8; j++)
        flat(g, -14.7 + j * 4.147, 0.071, 1.98 + s * 1.124, 3.971, 0.047, j % 2 ? 0x2c727a : 0xd49e63);
  }
  if (id === 'zs' && i === 3) {
    for (const side of [-1, 1]) {
      const wall = group(g, 13.503, 0, side * 6.45 - 0.6, -H);
      const span = 7.213;
      box(wall, 0, 1.799, 0.188, span, 1.319, 0.098, 0xc3b8a0);
      for (let j = 0; j < 10; j++) {
        const x = (j - 4.5) * 0.691;
        box(wall, x, 1.767, 0.25, 0.584, 0.916, 0.021, 0xf5f2de);
        box(wall, x, 2.097, 0.274, 0.479, 0.084, 0.022, [0x3b7366, 0xb16c43, 0xa0b4bf][j % 3]);
        for (let k = 0; k < 5; k++)
          box(wall, x, 1.954 - k * 0.105, 0.273, k === 4 ? 0.237 : 0.41, 0.023, 0.011, 0x899799);
      }
      sign(wall, 0, 2.628, 0.193, 2.198, 0.311, '會計資訊系　公告欄', '#2e554a', '#f0f2db');
    }
  }
  if (id === 'zs' && i === 8) {
    for (const s of sides)
      for (const t of sides) {
        const header = group(g, 11.231 * s, 0, 10.844 * t);
        box(header, 0, story - 0.466, 0, 4.268, 0.713, 0.041, insideGlass);
        for (const dy of [0.108, 0.825]) box(header, 0, story - dy, 0, 4.27, 0.027, 0.08, nickel);
        for (const a of sides)
          sign(
            header,
            0,
            story - 0.529,
            0.038 * a,
            3.943,
            0.282,
            '企 業 管 理 系    Department of Business Administration',
            '#e2e5df',
            '#296655',
            a < 0 ? PI : 0
          );
      }
    const nook = group(g, 12.846, 0, 25.093);
    box(nook, 0, 1.777, 2.454, 4.672, 3.383, 0.082, 0x544d48);
    box(nook, 0.281, 0.776, 0.828, 2.216, 0.078, 1.113, 0xca9461);
    for (const s of sides)
      for (const t of sides) {
        box(nook, 0.281 + s * 0.923, 0.415, 0.828 + t * 0.409, 0.054, 0.683, 0.061, graphite);
        const seat = group(nook, 0.281 + s * 0.55, 0, 0.828 + t * 0.928, t > 0 ? 0 : PI);
        box(seat, 0, 0.524, 0, 0.472, 0.066, 0.425, 0xd76035);
        box(seat, 0, 0.717, 0.192, 0.457, 0.377, 0.067, 0xd55732).rotation.x = 0.125;
        for (const a of sides)
          for (const v of sides) box(seat, 0.177 * a, 0.271, 0.148 * v, 0.036, 0.442, 0.036, 0xb18454);
      }
    for (let i = -1; i <= 1; i++) {
      box(nook, 0.281 + i * 0.558, story - 0.649, 0.828, 0.019, 1.21, 0.021, graphite);
      box(nook, 0.281 + i * 0.558, story - 1.271, 0.828, 0.296, 0.194, 0.297, 0x524636);
      box(nook, 0.281 + i * 0.558, story - 1.381, 0.828, 0.267, 0.032, 0.267, lights);
    }
    block(13.127, 25.921, 2.35, 2.437, 1.124);
  }
  if (id === 'zs' && i === 7) {
    // Department self-study corner in the open area at the front of the atrium.
    const x = 12.88,
      z = 25.8;
    box(g, x, 1.592, 27.67, 4.384, 3.167, 0.063, 0xe2a477);
    box(g, x, 0.758, z, 2.114, 0.067, 0.81, 0xe7ccac);
    for (const s of sides) {
      box(g, x + 0.841 * s, 0.406, z, 0.065, 0.67, 0.673, graphite);
      for (const v of sides) ctx.put('redTask', x + s * 0.544, z + v * 0.752, v === 1 ? 0 : PI);
    }
    block(x, z, 2.167, 2.104, 1.112);
    sign(g, x, 2.037, 27.606, 2.68, 0.329, '師生互動暨自學角落', '#a35d43', '#fff1d5', PI);
  }
  if ((id === 'male' || id === 'female') && i > 1) {
    track(g, 0, 0, b.d - 0.831, 3.062, H, story, 0x94816a);
    const z = -b.d * 0.5 + 0.289;
    const end = group(g, 0, 0, z);
    box(end, 0, 1.474, 0, 2.759, 2.917, 0.105, 0xb7ad99);
    for (const s of sides) box(end, s * 0.48, 1.292, 0.096, 0.935, 2.44, 0.087, 0xb9b9ae);
    sign(end, 0, 2.821, 0.091, 1.006, 0.399, i + 'F', '#a69980', '#f3e2a7');
    lightbox(g, 0, b.d * 0.5 - 0.377, PI, 2.446, sign, '宿舍　公 告 欄');
    block(0, z, 2.781, 0.344);
    return;
  }
  if (i <= 1) return;
  if (id === 'admin') {
    for (const s of sides) lightbox(g, s * 14.748, 0, -s * H, 2.116, sign, '行政大樓　' + i + 'F');
  }
  if (id === 'student') {
    lightbox(g, 0, -23.128, 0, 2.104, sign, i === 2 ? '諮商輔導組' : '社團活動資訊');
    box(g, 0, story - 0.476, -15, 0.046, 0.886, 0.042, steelDoor);
    box(g, 0, story - 0.763, -15, 2.83, 0.414, 0.088, 0x304c5a);
    for (const s of sides)
      sign(
        g,
        0,
        story - 0.763,
        -15 + s * 0.047,
        2.801,
        0.381,
        i === 2 ? '學生諮商輔導組　2F' : '學生活動中心　' + i + 'F',
        '#344f5a',
        '#f5efde',
        s === 1 ? 0 : PI
      );
  }
  if (id === 'hong' && i >= 2 && i <= 4) {
    for (const s of sides)
      lightbox(g, 0, s * 27.62, s === 1 ? PI : 0, 2.047, sign, i === 2 ? '流通管理系' : i + ' F　研究室');
  }
  if (id === 'qi' && i >= 3) {
    for (const s of sides) {
      const x = s * 24.993;
      box(g, x, 0.442, 5.946, 2.475, 0.117, 0.412, 0x9f7956);
      for (const k of [-1, 0, 1]) box(g, x + 0.972 * k, 0.249, 5.946, 0.057, 0.399, 0.36, 0x6b7372);
      block(x, 5.931, 2.48, 0.473, 0.54);
    }
  }
}

export function corridors(ctx) {
  floorFurniture(ctx);
  const {
    g,
    b: { id },
    f,
    i,
    story,
    sign,
  } = ctx;
  if (id === 'zk' && i === 1) lobby(ctx);
  if (i <= 1) return;
  const band = finish(id)[1];
  const line = (x, z, len, width, yaw = 0) => track(g, x, z, len, width, yaw, story, band);
  if (id === 'han') {
    line(0, 4.064, 137.28, 2.786);
    for (const s of sides) lightbox(g, s * 68.718, 4.07, -s * H, 2.21, sign, '翰英樓　' + i + ' F');
  } else if (id === 'hong') {
    if (i >= 5) {
      line(-4.167, 0, 55.23, 2.804, H);
      lightbox(g, -4.095, -27.694, 0, 2.24, sign, '弘業樓　' + i + ' F');
      sign(g, -4.137, 2.062, 27.751, 1.008, 0.832, i + ' F', '#524438', '#f7eee2', PI);
    } else line(0, 0, 55.1, 2.4, H);
  } else if (id === 'qi') {
    line(0, i === 2 ? 0 : 4.56, 53.5, i === 2 ? 2.4 : 3.296);
    if (i > 2) for (const s of sides) lightbox(g, 26.7 * s, 4.53, -s * H, 2.634, sign, '奇秀樓　' + i + ' F');
  } else if (id === 'tech') {
    line(0, 0, 51.46, 3.856, H);
    elevators(ctx, 0, -25.718, 0);
    lightbox(g, 0, 25.703, PI, 3.247, sign, f.desc);
  } else if (id === 'info') {
    const drawn = [3, 4, 5, 8].includes(i);
    line(0, drawn ? -5.588 : -3.799, 62.3, drawn ? 3.323 : 5.895);
    line(-24.221, -11.648, 7.47, 3.066, H);
    if (!drawn) elevators(ctx, 31.442, -3.796, -H);
    lightbox(g, -31.455, -4.46, H, 4.46, sign, '資訊館　' + i + ' F');
  } else if (id === 'chang') {
    line(0, 1.972, 35.74, 3.19);
    for (const s of sides) {
      line(20.616 * s, 0, 46.5, 5.064, H);
      if (i === 5) artDisplay(ctx, s);
      lightbox(g, 20.616 * s, -23.849, 0, 3.814, sign, '昌明樓　' + i + ' F');
      lightbox(g, 20.616 * s, 23.85, PI, 3.919, sign, i === 5 ? '創意展覽空間' : f.desc);
    }
  } else if (id === 'zk' || id === 'zs') {
    const central = id === 'zk';
    for (const s of sides) {
      const tight = central && s < 0 && i >= 5 && i < 8;
      line(
        central ? (tight ? -13.03 : 14.55 * s) : 11.254 * s,
        0,
        central ? 29.71 : 28.5,
        central ? (tight ? 1.904 : 4.848) : 4.274,
        H
      );
      line(0, s * (central ? 14.802 : 14.265), central ? 24 : 18, central ? 5.32 : 5.19);
    }
    if (central) {
      if (i === 4) {
        line(0, 0, 22.56, 3.095);
        for (const v of sides)
          for (const side of sides) {
            displayCabinet(g, v * 9.524, side * 1.369, side > 0 ? PI : 0, sign);
            ctx.block(v * 9.524, side * 1.258, 2.161, 0.615, 1.968);
          }
      }
      if (i >= 5)
        for (const v of sides) {
          const z = v * 9.67;
          box(g, 12.51, story / 2, z, 0.99, story, 2.948, 0xb5a282);
          elevators(ctx, 13.012, z, H);
          ctx.block(12.61, z, 1.221, 2.958);
        }
      if (i < 4) line(0, 2.247, 22.56, 4.638);
      for (const s of sides)
        for (const v of sides) {
          if (s < 0 && i >= 5 && i <= 7) continue;
          const x = s * 22.457;
          if (v < 0) lightbox(g, x, -26.641, 0, 4.212, sign, '中科大樓　' + i + ' F');
          else lightbox(g, x, 26.641, PI, 4.312, sign, f.desc);
        }
    } else {
      for (const s of sides) line(s * 12.81, 21.563, 11.561, 4.818, H);
      if (i === 3) {
        lightbox(g, 0, -11.451, PI, 4.643, sign, '中商大樓　' + i + ' F');
        for (const s of sides) lightbox(g, s * 9.007, 1, s * H, 3.71, sign, f.desc);
      }
    }
  } else if (id === 'admin') line(0, 0, 26.42, 2.512);
  else if (id === 'student') line(0, 0, 42, 2.4, H);
}

// Each storey has a real foreground ledge. The other floors only need their narrow
// courtyard-facing galleries while looking across the void, never the contents of the rooms.
function galleryRail(g, a, c, story, zk, remote) {
  const body = zk ? 0xd2bf9d : 0xc4b496;
  for (let face = 0; face < 4; face++) {
    const rot = face * H,
      l = face % 2 ? c : a,
      step = l * 0.5;
    const side = group(g, Math.sin(rot) * a, 0, Math.cos(rot) * c, rot);
    box(side, 0, 1.218, 0, l * 2, 0.091, 0.261, 0x726756);
    box(side, 0, 0.298, 0, l * 2, 0.56, 0.244, body);
    box(side, 0, 0.05, 0, l * 2, 0.217, 0.341, 0xaf9c81);
    if (remote) {
      box(side, 0, 0.599, 0, l * 2, 1.23, 0.184, body);
      box(side, 0, -0.103, 1.912, 2 * l + 7.9, 0.262, 4.091, 0xc6b9a0);
      box(side, 0, story * 0.49, 3.938, 2 * l + 8, story, 0.12, 0x867c6d);
    }
    for (let j = -2; j <= 2; j++) {
      const x = j * (step - 0.068);
      box(side, x, story / 2, 0, 0.358, story, 0.393, body);
      if (j === 2) continue;
      const mx = x + step * 0.5;
      if (remote) {
        box(side, mx, 1.974, 3.782, step - 0.682, 1.68, 0.057, 0x424a4f);
        for (let m = -1; m <= 1; m++)
          box(side, mx + (m * (step - 0.72)) / 3, 1.983, 3.746, 0.046, 1.684, 0.047, 0x7c8280);
        box(side, mx, 2.42, 3.671, step - 0.698, 0.037, 0.062, 0x919691);
        box(side, mx, story - 0.244, 1.751, 1.422, 0.089, 0.33, lights);
      }
      if (zk) {
        box(side, mx, 0.942, -0.308, step - 0.344, 0.382, 0.571, 0xc8b698);
        box(side, mx, 0.759, -0.361, step - 0.291, 0.053, 0.585, 0x9c8a76);
        box(side, mx, 1.128, -0.343, step - 0.422, 0.029, 0.456, 0x564c3a);
        for (let k = 0; k < 7; k++) {
          const t = k * 19 + j * 7 + face * 16,
            r = 0.19 + 0.108 * (1 + Math.sin(t));
          const x = mx + ((k - 3) * (step - 0.89)) / 7;
          ball(
            side,
            x,
            1.18 + r * 0.143,
            -0.394,
            0.493,
            r * 0.635,
            0.303,
            [0x57743b, 0x415e37, 0x657e44][k % 3],
            5
          );
          if (!remote) {
            for (let n = 0; n < 6; n++) {
              const leaf = ball(
                side,
                x + 0.302 * Math.cos(n * 1.05),
                1.226 + 0.112 * Math.sin(t + n),
                -0.443 + 0.192 * Math.sin(n * 1.05),
                0.119,
                0.034,
                0.264,
                n % 2 ? 0x638b40 : 0x46633a,
                5
              );
              leaf.rotation.y = n * 1.05;
              leaf.rotation.x = 0.652 + Math.sin(k + n) * 0.35;
            }
          }
        }
      } else {
        box(side, mx, 1.342, 0, step, 0.057, 0.067, graphite);
        for (let k = -1; k <= 1; k++)
          box(side, mx + k * step * 0.302, 1.272, 0, 0.039, 0.155, 0.038, graphite);
        box(side, mx, 0.973, -0.119, step, 0.095, 0.037, 0x867457);
      }
    }
  }
}
export function balcony({ g, b, i, story, sign }, a, c) {
  const zk = b.id === 'zk';
  galleryRail(g, a, c, story, zk, false);
  for (const s of sides) {
    const post = group(g, s * a, 0, 0, s * H);
    sign(post, 0, 2.074, 0.201, 0.333, 0.468, i + 'F', '#514738', '#fffbe6');
  }
  if (i === (zk ? 5 : 4)) {
    box(g, 0, -0.061, 0, 2 * a, 0.166, 2 * c, 0xbdafa0);
    for (const s of sides)
      for (let j = 0; j < 6; j++) {
        box(g, s * (a - 1.478), 0.31, (j - 2.5) * 3.247, 1.165, 0.535, 2.983, 0x967854);
        for (let k = -1; k <= 1; k++)
          ball(g, s * (a - 1.478), 0.658, (j - 2.5) * 3.247 + k * 0.896, 0.527, 0.449, 0.56, 0x507044, 6);
      }
  }
}
export function courtyardBackdrop(root, b) {
  const zk = b.id === 'zk',
    a = zk ? 12 : 9,
    c = zk ? 12 : 11.5,
    first = zk ? 5 : 4;
  const all = group(root, b.x, 0, b.z);
  all.name = b.name + '中庭遠側迴廊';
  const parts = [];
  for (let i = first; i <= 9; i++) {
    const ring = group(all, 0, (i - 1) * b.step, 0);
    galleryRail(ring, a, c, b.step, zk, true);
    if (i === first) box(ring, 0, -0.071, 0, a * 2, 0.171, c * 2, 0xb6a999);
    // Merge by level so an inactive gallery can be shown without loading its furniture.
    parts.push({ i, ring });
  }
  return { b, all, parts, first };
}

// Small objects in the public areas are grouped by architectural bay.
function displayCabinet(g, x, z, angle, sign) {
  const b = group(g, x, 0, z, angle);
  box(b, 0, 1.014, 0, 2.156, 1.881, 0.291, 0x785540);
  box(b, 0, 1.063, 0.148, 2.016, 1.688, 0.028, 0x4e3d31);
  for (let j = 0; j <= 5; j++) box(b, -0.99 + j * 0.396, 1.058, 0.261, 0.026, 1.69, 0.257, 0xb48963);
  for (let i = 0; i <= 6; i++) box(b, 0, 0.223 + i * 0.28, 0.26, 2.014, 0.027, 0.246, 0xc19972);
  sign(b, 0, 2.123, 0.139, 1.365, 0.221, '語言教室　鞋櫃', '#305660', '#fff9ea');
}
function artDisplay({ g, sign, block }, s) {
  const b = group(g, s * 18.145, 0, -15.224, s * H);
  box(b, 0, 1.294, 0, 5.237, 2.56, 0.197, 0xe8e3da);
  lightbox(b, 0, 0, 0.119, 3.859, sign, '創 意 展 覽 空 間');
  for (let j = -1; j <= 1; j++) {
    const x = 1.559 * j;
    box(b, x, 0.497, 0.551, 0.756, 0.898, 0.729, 0xe4ddd1);
    box(b, x, 0.914, 0.551, 0.795, 0.046, 0.767, 0x885d41);
    if (j < 0) {
      ball(b, x, 1.19, 0.551, 0.168, 0.246, 0.156, 0x466971, 12);
      box(b, x, 1.404, 0.554, 0.076, 0.137, 0.079, 0x567881);
    } else if (j === 0) {
      for (let k = 0; k < 5; k++)
        box(b, x, 1.001 + k * 0.1, 0.56, 0.543, 0.073, 0.461, k % 2 ? 0xa46337 : 0xd2a365, k * 0.282);
    } else {
      for (let k = 0; k < 8; k++)
        box(
          b,
          x + (k - 3.5) * 0.055,
          1.056 + Math.sin(k * 0.393) * 0.093,
          0.559,
          0.029,
          0.21 + Math.sin(k * 0.393) * 0.18,
          0.342,
          0xc29b65,
          k * 0.137
        );
    }
    blob(b, x, 0.551, 1.3, 1.46, 0.5, 0.076);
    block(s * 18.696, -15.224 - s * x, 0.801, 0.789, 1.775);
  }
  block(s * 18.145, -15.224, 0.21, 5.24);
}
const circleFloor = mat(0xffffff, {
  map: canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#b6b4a6';
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    for (let k = 1; k <= 28; k++) {
      const radius = k * 13;
      c.strokeStyle = '#786b5d8c';
      c.lineWidth = 1.067;
      c.beginPath();
      c.arc(0, 0, radius, 0, 2 * PI);
      c.stroke();
      const count = 6 * k;
      for (let j = 0; j < count; j++) {
        const a = ((j + 0.5 * (k % 2)) * 2 * PI) / count;
        c.beginPath();
        c.arc(0, 0, radius - 6.5, a, a + (2 * PI) / count);
        c.strokeStyle = j % 7 === 0 ? '#54483125' : j % 4 === 0 ? '#ece6d638' : '#efe6da10';
        c.lineWidth = 11.6;
        c.stroke();
        c.beginPath();
        c.moveTo((radius - 13) * Math.sin(a), (radius - 13) * Math.cos(a));
        c.lineTo(radius * Math.sin(a), radius * Math.cos(a));
        c.lineWidth = 0.955;
        c.strokeStyle = '#655c526e';
        c.stroke();
      }
    }
  }),
});
function lobby({ g, sign, story }) {
  for (const s of sides) {
    // This passage runs along X. Mirror the fittings on the other side of the court.
    const arch = group(g, s * 20.21, 0, 0, s < 0 ? PI : 0);
    for (const v of sides) {
      const start = v === s ? 1.7 : 0;
      box(arch, start, 0.59, v * 3.938, 16.402 - start * 2, 1.106, 0.064, 0x9a9a89);
      box(arch, start, 0.131, v * 3.891, 16.38 - start * 2, 0.138, 0.1, 0x595950);
      box(arch, start, 1.168, v * 3.919, 16.39 - start * 2, 0.054, 0.111, 0x686a5f);
      for (const x of [-6.127, -2.062, 2.062, 6.127]) {
        if (start && x < -5) continue;
        box(arch, x, story / 2, v * 3.916, 0.52, story, 0.16, 0xd7d2be);
        box(arch, x, 0.64, v * 3.84, 0.526, 1.217, 0.039, 0xaa9d8e);
        if (v > 0) box(arch, x, story - 0.156, 0, 0.47, 0.312, 7.896, 0xdecfb7);
      }
    }
    for (const x of [-4.051, 0, 4.051]) {
      flat(arch, x, 0.069, 0, 4.05, 4.05, circleFloor);
      for (const z of [-1.955, 1.955]) lamp(arch, x, z, 0, story);
    }
    lightbox(arch, -3.007, 3.847, PI, 3.125, sign, '中科大樓　公 告 欄');
    box(arch, -0.461, 2.569, 3.858, 1.152, 0.724, 0.149, 0x545350);
    box(arch, -0.461, 2.581, 3.772, 1.042, 0.601, 0.033, 0x252e30);
    box(arch, -0.461, 2.463, 3.881, 0.069, 2.101, 0.06, 0xa7a495);
    const cabinet = group(arch, 1.116, 0, 3.904, PI);
    box(cabinet, 0, 1.076, 0, 0.668, 1.16, 0.142, 0x984239);
    box(cabinet, 0, 1.052, 0.084, 0.559, 0.974, 0.038, 0xb54137);
    box(cabinet, 0.229, 1.147, 0.112, 0.042, 0.129, 0.049, 0xbfbcb1);
    box(cabinet, 0, 1.865, 0.041, 0.216, 0.141, 0.201, 0x9e312a);
    sign(cabinet, 0, 1.261, 0.106, 0.427, 0.143, '消防栓', '#9c392e', '#fffbf2');
    for (const m of [-1, 1]) {
      const x = m * 4.109;
      box(arch, x, 1.971, -3.934, 3.18, 1.462, 0.101, graphite);
      for (let j = -2; j <= 2; j++) box(arch, x + j * 0.618, 1.991, -3.866, 0.572, 1.314, 0.039, 0x7a9291);
      box(arch, x, 2.342, -3.84, 3.16, 0.056, 0.034, graphite);
    }
    box(arch, 0, story - 0.077, 0, 16.35, 0.143, 7.993, 0xd9d8ca);
  }
}
