import {
  T,
  PI,
  box,
  group,
  cyl,
  ball,
  panel,
  flat,
  canvas,
  mat,
  label,
  blob,
  font,
  withSeed,
  grain,
  bake,
} from './kit.js';
import { goods, pack, price } from './marketStock.js';

const frame = 0x394446,
  steel = 0xadb7b7,
  cream = 0xf1eee6,
  ink = 0x222c32;
const led = new T.MeshBasicMaterial({ color: 0xfffefa });
const coldLight = new T.MeshBasicMaterial({ color: 0xdeffff });
const amber = new T.MeshBasicMaterial({ color: 0xffcc78 });
const lit = (map) => mat(0xcccccc, { map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.59 });
const paint = (s, bg, fg, aspect, options = {}) => {
  const m = label(s, bg, fg, aspect, { width: 384, scale: 0.56, ...options });
  m.emissiveMap = m.map;
  m.emissive.setHex(0xffffff);
  m.emissiveIntensity = 0.54;
  m.color.setHex(0xbdbdbd);
  return m;
};
const reflection = mat(0xdaf6ff, {
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  map: canvas(192, 384, (c, w, h) => {
    const p = c.createLinearGradient(0, 0, w, h * 0.45);
    for (const [n, r] of [
      [0, 0.22],
      [0.22, 0.07],
      [0.235, 0.26],
      [0.28, 0.24],
      [0.29, 0.04],
      [0.41, 0.045],
      [0.42, 0.13],
      [0.48, 0.1],
      [0.49, 0.02],
      [0.89, 0.08],
      [1, 0.22],
    ])
      p.addColorStop(n, 'rgba(213,245,255,' + r + ')');
    c.fillStyle = p;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff3';
    for (const y of [25, 67, 111]) c.fillRect(32, y, 128, 4);
  }),
});
const wood = withSeed(521, () =>
  lit(
    canvas(512, 256, (c, w, h) => {
      c.fillStyle = '#bd8752';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) {
        c.fillStyle = i % 3 ? '#ffde9c24' : '#6f401322';
        c.fillRect(i * 4.69, 0, 1 + (i % 5), h);
      }
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#46291682';
        c.fillRect(j * 64, 0, 2, h);
        c.fillStyle = '#ffe2a860';
        c.fillRect(j * 64 + 2, 0, 2, h);
      }
      grain(c, w, h, 15);
    })
  )
);
function poster(name, sub, tone, cup = true) {
  return lit(
    canvas(396, 524, (c, w, h) => {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, tone);
      bg.addColorStop(1, cup ? '#351c12' : '#153634');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      const disc = (x, y, a, b, r, col) => {
        c.beginPath();
        c.fillStyle = col;
        c.ellipse(x, y, a, b, r, 0, 2 * PI);
        c.fill();
      };
      const title = (s, y, size, color) => {
        c.fillStyle = color;
        c.font = '900 ' + size + 'px ' + font;
        c.textAlign = 'center';
        c.fillText(s, 198, y, 358);
      };
      c.fillStyle = '#ffc567';
      c.fillRect(26, 29, 38, 5);
      c.fillRect(331, 29, 38, 5);
      title(cup ? 'CITY  CAFE' : 'FRESH   •   DAILY', 40, 25, '#ffe3bd');
      title(name, 119, 68, '#fffdf4');
      title(sub, 166, 27, '#ffdc9f');
      disc(200, 343, 158, 150, -0.6, '#ffdc9d28');
      disc(198, 453, 139, 18, 0.03, '#18100e77');
      if (cup) {
        for (const [x, y, r, t] of [
          [264, 323, 0.18, '#167868'],
          [142, 327, -0.16, '#f8f0da'],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(r);
          c.fillStyle = t;
          c.beginPath();
          c.moveTo(-77, -79);
          c.lineTo(75, -79);
          c.lineTo(53, 107);
          c.lineTo(-51, 107);
          c.closePath();
          c.fill();
          disc(0, 107, 52, 9, 0, t);
          c.fillStyle = '#322016';
          c.fillRect(-83, -93, 166, 25);
          disc(0, -94, 83, 14, 0, '#6c4735');
          c.fillStyle = t === '#167868' ? '#fff8de' : '#215746';
          c.font = '900 26px Arial';
          c.fillText('CITY', 0, 4);
          c.fillText('CAFE', 0, 31);
          c.restore();
        }
        for (let i = 0; i < 5; i++) disc(90 + i * 60, 433 + Math.sin(i * 2.45) * 16, 15, 9, i, '#8b5232');
      } else {
        for (const [x, y, r] of [
          [258, 322, 0.17],
          [140, 350, -0.11],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(r);
          c.fillStyle = '#182222';
          c.beginPath();
          c.moveTo(0, -98);
          c.lineTo(104, 84);
          c.lineTo(-104, 84);
          c.closePath();
          c.fill();
          c.strokeStyle = '#f9edca';
          c.lineWidth = 8;
          c.stroke();
          c.fillStyle = '#f7ebc8';
          c.fillRect(-46, -3, 92, 78);
          c.fillStyle = '#be3931';
          c.fillRect(-9, -76, 18, 65);
          c.fillStyle = '#253e38';
          c.font = '900 32px ' + font;
          c.fillText(x > 200 ? '鮭魚' : '鮪魚', 0, 46);
          c.restore();
        }
      }
      title(cup ? '香醇拿鐵    |    經典美式' : '每日配送    |    嚴選好米', 501, 24, '#fffce6');
    })
  );
}
function shell(g, block) {
  const base = lit(
    canvas(560, 600, (c, w, h) => {
      c.fillStyle = '#ada99e';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 15; j++) {
          c.fillStyle = ['#e6e2d9', '#ece9df', '#efede5', '#eae7df'][(j * 2 + i * j + i) % 4];
          c.fillRect(40 * i + 1, 40 * j + 1, 39, 39);
          c.fillStyle = '#ffffff9e';
          c.fillRect(40 * i + 1, 40 * j + 1, 39, 1);
        }
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 5; j++) {
          const x = 68 + i * 141,
            y = 60 + j * 120;
          const p = c.createRadialGradient(x, y, 5, x, y, 85);
          p.addColorStop(0, '#ffffff8c');
          p.addColorStop(1, '#ffffff00');
          c.fillStyle = p;
          c.fillRect(x - 85, y - 85, 170, 170);
          c.fillStyle = '#ffffff46';
          c.fillRect(x - 6, y - 35, 12, 70);
        }
      grain(c, w, h, 9);
    })
  );
  flat(g, 7.105, 0.087, 39, 8.27, 8.85, new T.MeshBasicMaterial({ map: base.map, color: 0xe1e0de }));
  const ceiling = lit(
    canvas(256, 256, (c, w, h) => {
      c.fillStyle = '#969d9d';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e1e2de';
      c.fillRect(2, 2, w - 3, h - 3);
      grain(c, w, h, 10);
    })
  );
  ceiling.map.repeat.set(14, 15);
  flat(
    g,
    7.105,
    3.003,
    39,
    8.31,
    8.86,
    new T.MeshBasicMaterial({ map: ceiling.map, color: 0xeaeae5 })
  ).rotation.x = PI / 2;
  box(g, 7.1, 3.103, 38.99, 8.3, 0.19, 8.83, cream);
  const wall = (x, z, w, d) => {
    box(g, x, 1.55, z, w, 3.1, d, cream);
    block(x, z, w, d, 3.11);
  };
  wall(7.105, 43.24, 8.27, 0.19);
  for (const s of [-1, 1]) wall(7.105 + s * 4.05, 38.9, 0.16, 8.74);
  for (const x of [4.42, 6.18, 8.02, 9.79])
    for (const z of [35.79, 37.57, 39.35, 41.13, 42.59]) {
      box(g, x, 2.979, z, 0.373, 0.046, 1.17, steel);
      for (const t of [-1, 1]) box(g, x + t * 0.081, 2.946, z, 0.148, 0.029, 1.12, led);
    }
  for (const x of [5.3, 8.9])
    for (const z of [37, 40.53]) {
      box(g, x, 2.966, z, 0.78, 0.073, 0.78, cream);
      box(g, x, 2.927, z, 0.673, 0.025, 0.667, frame);
      box(g, x, 2.916, z, 0.585, 0.028, 0.59, 0xe2e3dc);
      for (let j = 0; j < 9; j++) box(g, x, 2.899, z + (j - 4) * 0.053, 0.449, 0.006, 0.015, steel);
    }
  for (const z of [36.17, 41.94]) {
    cyl(g, 7.1, 2.939, z, 0.135, 0.14, 0.113, cream);
    ball(g, 7.1, 2.885, z, 0.09, 0.076, 0.09, 0x1b272e);
  }
  // Continuous front glazing, with the centre left free for both sliding leaves.
  const door = group(g, 7.105, 0, 34.67, PI);
  for (const s of [-1, 1]) {
    const x = s * 2.64;
    block(7.105 + x, 34.67, 2.93, 0.072, 3.05);
    panel(door, x, 1.507, 0, 2.88, 2.65, reflection);
    for (const u of [1.178, 2.611, 3.958]) box(door, u * s, 1.52, 0, 0.061, 2.9, 0.089, frame);
    for (const y of [0.165, 2.536, 2.91]) box(door, x, y, 0, 2.921, 0.103, 0.103, frame);
    for (const [k, col] of [0xef7122, 0x138864, 0xd72d25].entries())
      box(door, x, 1.26 - k * 0.073, 0, 2.91, 0.059, 0.047, col);
    box(door, x, 0.364, 0, 2.85, 0.315, 0.055, 0xadb6ae);
  }
  const cafe = poster('濃厚時光', '現磨咖啡・第二杯優惠', '#97452a');
  const food = poster('御飯糰', '新鮮好米・早餐好搭檔', '#238271', false);
  for (const [i, x] of [-3.32, -1.908, 1.91, 3.27].entries()) {
    const w = i === 1 || i === 2 ? 0.686 : 0.963;
    const y = i === 1 || i === 2 ? 1.914 : 1.739;
    box(door, x, y, 0.069, w + 0.041, 0.032 + w * 1.32, 0.02, 0xf8f5dc);
    panel(door, x, y, 0.083, w, w * 1.32, i % 2 ? food : cafe);
    panel(door, x, y, -0.024, w, w * 1.32, i % 2 ? food : cafe, PI);
  }
  box(door, 0, 2.723, 0, 2.37, 0.455, 0.194, frame);
  const name = paint('新育才門市       24H   OPEN', '#145848', '#fff9e6', 8.72, { width: 640 });
  panel(door, 0, 2.754, 0.101, 2.235, 0.256, name);
  panel(door, 0, 2.754, -0.101, 2.235, 0.256, name, PI);
  box(door, 0, 2.499, 0.106, 0.275, 0.075, 0.114, ink);
  box(door, 0, 2.493, 0.168, 0.04, 0.017, 0.01, 0x56bd95);
  flat(door, 0, 0.093, -0.718, 2.21, 1.13, paint('WELCOME', '#354643', '#abbab5', 2.1, { scale: 0.197 }));
  flat(door, 0, 0.091, 0.728, 2.21, 0.828, paint('歡迎光臨', '#236758', '#dcdac7', 2.68, { scale: 0.286 }));
  for (const d of [-0.1, -0.051, 0.012, 0.07]) box(door, 0, 0.104, d, 2.45, 0.035, 0.024, steel);
}

export function entranceLeaf(leaf, s) {
  panel(leaf, 0, 1.27, 0, 1.16, 2.37, reflection);
  for (const t of [-1, 1]) box(leaf, t * 0.568, 1.272, 0, 0.03, 2.365, 0.039, 0x698083);
  for (const y of [0.139, 2.418]) box(leaf, 0, y, 0, 1.16, 0.084, 0.053, frame);
  for (const [i, col] of [0xec7429, 0x078054, 0xd93734].entries())
    box(leaf, 0, 1.23 - i * 0.073, 0, 1.16, 0.061, 0.032, col);
  const text = paint(s === 1 ? '◀   自動門' : '自動門   ▶', '#075b46', '#f6f5e9', 4.33);
  panel(leaf, 0, 1.173, -0.024, 0.635, 0.146, text, PI);
  panel(leaf, 0, 1.173, 0.024, 0.635, 0.146, text);
  panel(leaf, s * 0.382, 1.56, -0.017, 0.186, 0.237, paint('24H', '#fff9dd', '#005c4d', 0.8), PI);
  bake(leaf);
}

// +Z points out of the unit. Shelf rails, player pickup points and display stock
// share their deck heights, so a picked pack leaves a gap at the right location.
const header = (g, text, x, y, z, w, bg = '#1b5646', fg = '#ffffff') => {
  box(g, x, y, z, w, 0.283, 0.069, frame);
  panel(g, x, y, z + 0.037, w - 0.025, 0.259, paint(text, bg, fg, w / 0.26, { width: 512, scale: 0.515 }));
};
function shelves(g, width, kind, levelCount, first, step, count, active = false) {
  const gap = width / count;
  for (let row = 0; row < levelCount; row++) {
    const y = first + row * step;
    // Recessed stock in the second row and an occasional forward-facing gap.
    for (let col = 0; col < count; col++) {
      const x = (col - (count - 1) / 2) * gap;
      if ((col + 3 * row) % 13 === 0) continue;
      const d = kind === 5 || kind === 4 || kind === 7 ? 0.124 : kind === 1 ? 0.224 : 0.189;
      const shade =
        kind === 4
          ? 0x28332f
          : [0x693923, 0x857452, 0x6b4633, 0x496e59, 0x526c70][(row + Math.floor(col / 2)) % 5];
      box(g, x, y + d / 2, -0.186, gap * 0.79, d, 0.113, shade);
    }
    box(g, 0, y - 0.027, -0.087, width, 0.053, 0.388, 0xd9d8d2);
    box(g, 0, y - 0.042, 0.108, width, 0.064, 0.023, kind === 5 ? 0x996539 : 0x444443);
    box(g, 0, y - 0.01, 0.096, width, 0.018, 0.028, cream);
    for (let k = 0; k < count; k++) {
      const offset = (k - (count - 1) / 2) * gap;
      const variant = (Math.floor(k / 2) + row * 3 + kind) % 8;
      if (
        !(active && Math.abs(y - 1.3) < 0.005 && Math.abs(offset) < 0.005) &&
        (k * 7 + row * 3 + kind) % 25 !== 0
      ) {
        const p = pack(g, kind, variant, offset, y, -0.016);
        p.rotation.y = 0.028 * Math.sin(k * 4 + row * 2);
        if (kind !== 4) p.scale.y = 0.91 + 0.085 * Math.cos(k + row * 2);
      }
      if (k % 2 === 0 || k === (count - 1) / 2) price(g, offset, y - 0.044, 0.121, kind);
      if ((row + k) % 11 === 0) box(g, offset + 0.052, y - 0.075, 0.126, 0.055, 0.073, 0.007, 0xfac63b);
    }
  }
}
function chilled(g, block) {
  for (let i = 0; i < 3; i++) {
    const { x, z } = goods[i],
      kind = [0, 1, 4][i],
      unit = group(g, x + 0.016, 0, z, PI / 2);
    block(3.575, z, 0.898, 2.29, 2.54);
    box(unit, 0, 1.279, -0.474, 2.296, 2.393, 0.356, 0x233035);
    box(unit, 0, 0.202, -0.229, 2.29, 0.25, 0.82, 0x364146);
    box(unit, 0, 2.238, -0.21, 2.295, 0.224, 0.83, 0x384448);
    for (let j = 0; j < 7; j++) box(unit, 0, 2.156 + j * 0.023, 0.211, 2.2, 0.01, 0.012, steel);
    for (const t of [-1, 1]) {
      box(unit, t * 1.126, 1.22, -0.211, 0.046, 2.268, 0.819, steel);
      box(unit, t * 1.095, 1.237, 0.189, 0.022, 1.793, 0.026, coldLight);
    }
    for (const y of [0.32, 2.113]) box(unit, 0, y, 0.167, 2.2, 0.026, 0.044, coldLight);
    const per = [15, 15, 13][i],
      step = kind === 4 ? 0.229 : 0.334;
    shelves(unit, 2.194, kind, kind === 4 ? 8 : 5, 1.3 - step * (kind === 4 ? 4 : 3), step, per, true);
    header(
      unit,
      ['冷藏飲料   BEVERAGES', '鮮乳 • 乳品   DAIRY', '御飯糰   ONIGIRI'][i],
      0,
      2.484,
      0.152,
      2.291,
      i === 2 ? '#9e4c24' : '#154453'
    );
    if (i === 2) continue;
    for (const t of [-1, 1]) {
      panel(unit, t * 0.747, 1.223, 0.194, 0.738, 1.799, reflection);
      box(unit, t * 0.378, 1.22, 0.198, 0.031, 1.827, 0.044, frame);
      box(unit, t * 0.46, 1.276, 0.23, 0.037, 0.49, 0.061, steel);
    }
  }
  blob(g, 3.65, 39.1, 1.73, 9.4, 0.74, 0.091);
}
export function coldLeaf(parent, z) {
  const leaf = group(parent, 3.981, 0, z, PI / 2);
  panel(leaf, 0, 1.226, 0, 0.739, 1.793, reflection);
  for (const s of [-1, 1]) {
    box(leaf, s * 0.357, 1.217, 0, 0.033, 1.823, 0.03, 0x414c50);
    box(leaf, 0, 1.219 + s * 0.891, 0, 0.73, 0.036, 0.027, frame);
    box(leaf, -0.293, 1.276 + s * 0.217, 0.031, 0.027, 0.041, 0.076, steel);
  }
  box(leaf, -0.293, 1.276, 0.067, 0.037, 0.478, 0.036, frame);
  bake(leaf);
  return leaf;
}
function rearWall(g, block) {
  const unit = group(g, 7.05, 0, 42.656, PI);
  box(unit, 0, 1.429, -0.411, 7.99, 2.7, 0.127, wood);
  box(unit, 0, 2.784, -0.156, 8.01, 0.132, 0.598, frame);
  box(unit, 0, 2.696, 0.131, 8.01, 0.032, 0.043, amber);
  const strip = paint('BAKERY     /     每日烘焙', '#773b21', '#fff7da', 8, { width: 512 });
  const right = paint('餅乾 • 茶點', '#38533d', '#fff7e0', 6.8);
  for (let i = -1; i <= 1; i++) {
    const x = i * 2.273,
      b = group(unit, x);
    const t = i < 0 ? 6 : i === 0 ? 5 : 7;
    box(b, 0, 1.176, -0.317, 2.245, 2.133, 0.082, 0x443830);
    box(b, 0, 0.24, -0.047, 2.245, 0.31, 0.576, wood);
    for (const s of [-1, 1]) box(b, s * 1.117, 1.34, -0.031, 0.039, 2.51, 0.555, wood);
    shelves(b, 2.178, t, 6, 0.427, 0.291, t === 7 ? 8 : t === 5 ? 9 : 15, i === 0);
    box(b, 0, 2.153, -0.015, 2.242, 0.101, 0.607, wood);
    box(b, 0, 2.092, 0.136, 2.176, 0.025, 0.026, amber);
    panel(
      b,
      0,
      2.438,
      -0.134,
      2.103,
      0.329,
      i < 0 ? right : i === 0 ? strip : paint('便當 • 餐盒', '#963925', '#fffdeb', 6.8)
    );
    blob(g, 7.05 - x, 42.734, 3.37, 1.535, 0.658, 0.092);
  }
  block(7.105, 42.858, 7.94, 0.831, 2.775);
  const side = group(g, 10.75, 0, 39.87, -PI / 2);
  box(side, 0, 1.27, -0.259, 4.84, 2.35, 0.116, 0x726557);
  for (const s of [-1, 1]) {
    const part = group(side, s * 1.21);
    shelves(part, 2.378, 6, 6, 0.374, 0.289, 16);
    header(part, s > 0 ? '生活用品   ESSENTIALS' : '餅乾糖果   SNACKS', 0, 2.205, 0.102, 2.394);
    for (const k of [-1, 1]) box(part, k * 1.18, 1.228, -0.046, 0.032, 2.27, 0.454, steel);
  }
  block(10.837, 39.87, 0.57, 4.9, 2.4);
  blob(g, 10.802, 39.87, 1.239, 6.632, 0.67, 0.092);
}
function aisle(g, block, index) {
  const { x, z, kind } = goods[index],
    length = index === 4 ? 3.19 : 2.23;
  const a = group(g, x, 0, z + length / 2 - 0.11);
  box(a, 0, 0.218, 0, 0.763, 0.266, length, frame);
  box(a, 0, 0.908, 0.05, 0.108, 1.273, length - 0.573, 0x92795f);
  box(a, 0, 1.56, 0.05, 0.833, 0.074, length - 0.524, wood);
  for (const s of [-1, 1]) {
    const side = group(a, s * 0.273, 0, 0.051, (s * PI) / 2);
    const n = length - 0.596;
    shelves(
      side,
      n,
      index === 4 ? (s === 1 ? 2 : 3) : s === 1 ? 6 : 3,
      4,
      0.337,
      0.306,
      Math.floor(n / 0.191)
    );
    const end = group(a, 0, 0, s * (length / 2 - 0.139), s === 1 ? 0 : PI);
    box(end, 0, 0.948, -0.207, 0.841, 1.229, 0.064, wood);
    for (let j = 0; j < 4; j++) {
      const y = 0.335 + 0.305 * j;
      box(end, 0, y - 0.019, -0.077, 0.839, 0.037, 0.406, cream);
      box(end, 0, y - 0.029, 0.122, 0.851, 0.065, 0.021, 0x485456);
      for (let k = -2; k <= 2; k++) {
        if (j !== 3 || k || s > 0)
          pack(end, kind, (Math.abs(k) + j * 2) % 8, k * 0.158, y, -0.029).scale.x = 0.877;
        price(end, k * 0.158, y - 0.031, 0.137, kind);
      }
    }
    const promo = paint(
      index === 4 ? '人氣零嘴' : '熱銷杯麵',
      index === 4 ? '#b23824' : '#174973',
      '#fff5cd',
      4.53
    );
    panel(end, 0, 1.65, 0.015, 0.81, 0.18, promo);
    for (const t of [-1, 1]) box(end, 0.402 * t, 0.966, -0.052, 0.024, 1.344, 0.379, steel);
  }
  block(x, z + length / 2 - 0.11, 0.863, length, 1.69);
  blob(g, x, z + length / 2 - 0.11, 1.715, length + 1.411, 0.756, 0.093);
}

function kiosk(g, block) {
  const k = group(g, 4.65, 0, 35.116, 0.16);
  box(k, 0, 0.928, 0, 0.774, 1.681, 0.571, 0xdddbd1);
  box(k, 0, 1.378, 0.307, 0.705, 0.647, 0.127, 0x334942);
  panel(
    k,
    0,
    1.41,
    0.373,
    0.572,
    0.389,
    lit(
      canvas(320, 205, (c, w, h) => {
        c.fillStyle = '#fcfcef';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1e7163';
        c.fillRect(0, 0, w, 46);
        c.fillStyle = '#fff';
        c.font = 'bold 27px ' + font;
        c.fillText('ibon   便利生活站', 16, 33);
        ['繳費', '票券', '寄件', '列印', '查詢', '服務'].forEach((s, j) => {
          const x = 10 + (j % 3) * 103,
            y = 57 + Math.floor(j / 3) * 73;
          c.fillStyle = ['#2b8278', '#b3651c', '#a83b29'][j % 3];
          c.fillRect(x, y, 93, 63);
          c.fillStyle = '#fff';
          c.font = 'bold 22px ' + font;
          c.fillText(s, x + 23, y + 41);
        });
      })
    )
  );
  box(k, 0, 0.956, 0.394, 0.805, 0.119, 0.441, 0x2b6d56);
  box(k, 0, 0.755, 0.292, 0.41, 0.101, 0.016, ink);
  box(k, 0, 0.743, 0.315, 0.246, 0.044, 0.104, cream);
  box(k, 0, 1.925, 0, 0.803, 0.318, 0.452, cream);
  panel(k, 0, 1.931, 0.228, 0.76, 0.297, paint('ibon', '#fdfdf7', '#13794d', 2.7, { scale: 0.82 }));
  block(4.65, 35.156, 0.939, 0.98, 2.073);
  blob(g, 4.65, 35.157, 1.842, 1.63, 0.74, 0.091);
  // Nest of hand baskets.
  for (let i = 0; i < 7; i++) {
    box(g, 5.482, 0.236 + 0.067 * i, 35.08, 0.47, 0.211, 0.37, 0x1e6958);
    box(g, 5.482, 0.344 + 0.067 * i, 35.08, 0.506, 0.035, 0.393, 0x1d3938);
  }
  box(g, 5.482, 0.755, 35.08, 0.421, 0.008, 0.31, ink);
  block(5.482, 35.08, 0.53, 0.425, 0.762);
}
function till(g, block) {
  const counter = group(g, 9.55, 0, 36.414);
  box(counter, 0, 0.542, 0, 2.838, 0.912, 0.71, wood);
  box(counter, 0, 0.168, 0.341, 2.856, 0.152, 0.079, ink);
  box(counter, 0, 1.027, 0, 2.938, 0.071, 0.857, 0xf1ead7);
  box(counter, 0, 0.96, 0.404, 2.891, 0.062, 0.045, frame);
  box(counter, 0, 0.922, 0.39, 2.831, 0.015, 0.023, amber);
  panel(
    counter,
    0,
    0.565,
    0.363,
    1.524,
    0.387,
    paint('7-ELEVEN', '#12684f', '#fef9e9', 3.94, { scale: 0.7 })
  );
  block(9.55, 36.417, 2.94, 0.853, 1.53);
  blob(g, 9.55, 36.61, 4.09, 1.919, 0.78, 0.091);
  // Till, customer display, scanner, card reader and a tray for impulse purchases.
  box(counter, 0.297, 1.102, -0.104, 0.546, 0.085, 0.314, ink);
  box(counter, 0.297, 1.289, -0.108, 0.091, 0.336, 0.072, frame);
  box(counter, 0.297, 1.426, -0.089, 0.546, 0.329, 0.068, ink).rotation.x = -0.151;
  box(counter, 0.28, 1.39, 0.064, 0.457, 0.235, 0.101, frame);
  box(counter, 0.772, 1.22, -0.107, 0.231, 0.309, 0.249, ink);
  box(counter, 0.773, 1.29, 0.027, 0.17, 0.102, 0.011, 0x433738);
  box(counter, 0.773, 1.293, 0.035, 0.146, 0.009, 0.005, 0xd34023);
  box(counter, 0.771, 1.111, 0.259, 0.194, 0.081, 0.223, frame).rotation.x = 0.231;
  panel(
    counter,
    0.771,
    1.162,
    0.285,
    0.147,
    0.147,
    paint('iCASH', '#1e6861', '#fffdc9', 1, { scale: 0.221 })
  ).rotation.x = -1.32;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) {
      const snack = pack(counter, 6, j * 2 + i, 1.012 + i * 0.15, 1.059 + j * 0.021, 0.316 - j * 0.145);
      snack.scale.set(0.92, 0.728, 1);
    }
  const hot = group(counter, -1.036, 0, 0.031);
  box(hot, 0, 1.134, 0, 0.642, 0.144, 0.523, 0x7a8582);
  box(hot, 0, 1.58, 0, 0.647, 0.11, 0.529, 0x8b3428);
  panel(hot, 0, 1.582, 0.268, 0.624, 0.096, paint('熱狗    HOT DOG', '#a13124', '#fff9d8', 6.4));
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(hot, s * 0.298, 1.36, 0.23 * t, 0.024, 0.393, 0.026, steel);
  panel(hot, 0, 1.36, 0.244, 0.592, 0.331, reflection);
  box(hot, 0, 1.505, 0, 0.551, 0.031, 0.248, amber);
  for (let j = 0; j < 7; j++)
    cyl(hot, 0, 1.224, -0.189 + j * 0.062, 0.028, 0.028, 0.575, steel).rotation.z = PI / 2;
  for (let j = 0; j < 4; j++)
    for (const s of [-1, 1]) {
      cyl(hot, s * 0.147, 1.269, -0.15 + j * 0.088, 0.028, 0.028, 0.227, 0xb54624).rotation.z = PI / 2;
      for (const t of [-1, 1])
        ball(hot, s * 0.147 + t * 0.113, 1.269, -0.15 + j * 0.088, 0.025, 0.028, 0.028, 0xc1572e, 6);
    }
  // A back counter, bean hoppers, twin spouts, warm cups and microwave ovens.
  const rear = group(g, 9.627, 0, 34.968);
  box(rear, 0, 0.572, 0, 2.86, 0.975, 0.393, wood);
  box(rear, 0, 1.065, 0, 2.894, 0.068, 0.427, steel);
  for (let i = 0; i < 2; i++) {
    const x = -1.07 + i * 0.467;
    box(rear, x, 1.413, 0, 0.428, 0.63, 0.358, 0x282425);
    box(rear, x, 1.54, 0.199, 0.411, 0.318, 0.085, 0x484646);
    panel(
      rear,
      x,
      1.566,
      0.244,
      0.291,
      0.162,
      paint('CITY CAFE', '#35261f', '#fce8cb', 1.8, { scale: 0.264 })
    );
    for (const s of [-1, 1]) {
      cyl(rear, x + s * 0.041, 1.35, 0.212, 0.023, 0.022, 0.072, steel);
      cyl(rear, x + s * 0.082, 1.814, 0, 0.083, 0.061, 0.175, 0x46281e);
    }
    box(rear, x, 1.909, 0, 0.352, 0.04, 0.191, ink);
    cyl(rear, x, 1.172, 0.18, 0.056, 0.041, 0.147, cream);
    box(rear, 0.973, 1.296 + i * 0.386, 0.01, 0.672, 0.371, 0.443, 0xd7dcd6);
    box(rear, 0.921, 1.296 + i * 0.386, 0.236, 0.499, 0.265, 0.02, ink);
    box(rear, 1.132, 1.296 + i * 0.386, 0.26, 0.031, 0.233, 0.046, steel);
    for (let n = 0; n < 6; n++)
      box(rear, 1.227, 1.18 + i * 0.386 + n * 0.041, 0.236, 0.062, 0.027, 0.018, n ? frame : 0x36b768);
  }
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 7; k++) {
      const x = 0.183 + j * 0.134,
        y = 1.187 + k * 0.053;
      cyl(rear, x, y, 0.087, 0.059, 0.045, 0.134, j === 1 ? 0x255c49 : cream);
      cyl(rear, x, y + 0.061, 0.087, 0.063, 0.063, 0.014, 0xe8d6b1);
    }
  block(9.627, 34.975, 2.865, 0.443, 1.96);
  box(rear, 0, 2.436, 0.063, 2.85, 0.716, 0.159, 0x342a25);
  const menu = lit(
    canvas(960, 238, (c, w, h) => {
      c.fillStyle = '#39281f';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f8e7bd';
      c.font = '900 55px Arial';
      c.fillText('CITY', 33, 102);
      c.fillText('CAFE', 33, 157);
      for (const [i, s] of [
        '美式咖啡',
        '拿鐵咖啡',
        '精品咖啡',
        '燕麥拿鐵',
        '珍珠奶茶',
        '經典可可',
      ].entries()) {
        const x = 215 + (i % 2) * 367,
          y = 62 + Math.floor(i / 2) * 66;
        c.fillStyle = '#fff4dc';
        c.font = 'bold 34px ' + font;
        c.fillText(s, x, y);
        c.fillStyle = '#f1c88f';
        c.fillText(i % 2 ? '冰 / 熱' : '中  大', x + 199, y);
        c.fillRect(x, y + 16, 302, 2);
      }
    })
  );
  panel(rear, 0, 2.43, 0.146, 2.773, 0.653, menu);
  const queueMark = paint('排隊  ↑', '#1b7865', '#fbf9db', 2.95);
  for (const z of [37.55, 38.64, 39.73]) flat(g, 9.45, 0.098, z, 0.961, 0.327, queueMark);
  for (const x of [8.655, 10.362]) box(g, x, 2.695, 36.263, 0.024, 0.61, 0.025, ink);
  header(g, '結帳   CHECKOUT', 9.502, 2.408, 36.267, 1.926, '#215746');
}
export function groceryInterior(g, block) {
  withSeed(116546, () => {
    shell(g, block);
    chilled(g, block);
    rearWall(g, block);
    aisle(g, block, 4);
    aisle(g, block, 5);
    for (const [x, z, text] of [
      [5.92, 38.52, '01    零嘴・糖果'],
      [8.21, 39.45, '02    泡麵・點心'],
    ]) {
      const a = group(g, x, 0, z, PI);
      for (const s of [-1, 1]) box(a, s * 0.494, 2.76, 0, 0.009, 0.526, 0.009, frame);
      header(a, text, 0, 2.46, 0, 1.314, '#225547');
      panel(a, 0, 2.46, -0.037, 1.298, 0.255, paint('收銀台   CHECKOUT  →', '#225547', '#fff', 5.12), PI);
      box(a, 0, 2.316, 0, 1.314, 0.018, 0.076, 0xd37e2a);
    }
    kiosk(g, block);
    till(g, block);
  });
}
