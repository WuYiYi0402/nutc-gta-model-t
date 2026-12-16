import { marketDetail, letters } from './shopDetails.js';
import { shopWindow } from './retailDisplay.js';
// The two faces of Yucai Street. Distances follow the direction from
// Sanmin to Yizhong. Frontage props have their own depth and collision.
import {
  T,
  PI,
  V,
  box,
  flat,
  panel,
  ball,
  beam,
  group,
  mat,
  tile,
  canvas,
  font,
  mapped,
  cyl,
  pick,
  rand,
  withSeed,
  blob,
  label,
} from './kit.js';
import { scooter } from './scenery.js';
import { laneSides, yucaiX as axis, yizhongZ } from './streetPlan.js';
const H = PI / 2,
  gray = 0x777b79,
  steel = 0x4b5051,
  cream = 0xe2d9c5,
  trim = 0xa8a9a3;
const cloth = [0x333943, 0x7d8474, 0xccc2af, 0x433437, 0xad5d39, 0x595048, 0x836260];
const enamel = withSeed(342, () =>
  ['#a19482', '#a6978c', '#ada589', '#948780', '#b19677'].map((c) =>
    mapped(tile(c, '#654d423c', 26, 37, 28), 1.52, 2.04)
  )
);
const grate = withSeed(199, () => mapped(tile('#666766', '#2c3031', 17, 2, 36)));

const glass = mat(0x9ac4d2, { transparent: true, opacity: 0.175, depthWrite: false });
const glow = new T.MeshBasicMaterial({ color: 0xffefd0 });
function upper(b, w, title, i, { ac, glassSet }) {
  const n =
    title === '精緻雞爪凍' || title === '上和園滷味' ? 2 : 3 + (i % 3 === 0 ? 2 : i % 4 === 1 ? 1 : 0);
  const h = n * 3.238 + 1.24;
  const c = title === '精緻雞爪凍' || title === '上和園滷味' ? 0xd1aa5b : enamel[i % 5];
  box(b, 0, (h + 3.046) / 2, -6.38, w - 0.008, h - 3.046, 12.734, c);
  box(b, 0, h, -0.14, w, 0.231, 0.738, 0x696861);
  for (let j = 1; j < n; j++) {
    const y = 2.574 + 3.238 * j;
    panel(b, 0, y, 0.019, w - 0.493, 1.954, glassSet[(i + j) % 4]);
    box(b, 0, y - 1.047, 0.155, w - 0.216, 0.11, 0.46, trim);
    if ((j + i) % 3 === 2) ac(b, -w * 0.29, y - 0.728, 0.431);
    if (title.includes('皮 鞋') || title.includes('婷 姐') || (i % 4 === 0 && j === 2)) {
      for (let k = 0.19; k < w - 0.15; k += 0.169) box(b, k - w / 2, y, 0.541, 0.029, 2.47, 0.044, trim);
      for (const l of [-1, 0, 1]) box(b, 0, y + 1.109 * l, 0.53, w - 0.3, 0.062, 0.065, gray);
    }
  }
  const edge = w / 2 - 0.131;
  box(b, edge, (h + 3) / 2, 0.091, 0.132, h - 3, 0.33, 0x968776);
  cyl(b, edge - 0.096, (h + 3) / 2, 0.265, 0.053, 0.074, h - 3, 0x827865, 6);
}
function canopy(b, w, type, bg) {
  const striped = type === 'shoes',
    len = striped ? 1.691 : rand(0.966, 1.55),
    c =
      type === 'fruit'
        ? 0x49865d
        : type === 'cloud'
          ? 0x665248
          : striped
            ? 0x867b6e
            : pick([0x524942, 0x5a5550, 0x46433e, 0xa69e91, 0x313c54]);
  for (const s of [-1, 1])
    beam(b, V(s * (w / 2 - 0.12), 3.423, 0.04), V(s * (w / 2 - 0.12), 2.731, len), 0.02, steel, 0.02, 5);
  box(b, 0, 2.872, len * 0.5, w - 0.081, 0.083, len + 0.18, c).rotation.x = 0.205;
  box(b, 0, 2.62, len, w - 0.086, 0.195, 0.058, c);
  box(b, 0, 2.524, len, w - 0.085, 0.026, 0.065, cream);
  if (striped) {
    for (let n = 0; n < 24; n++)
      box(
        b,
        ((n - 11.5) * w) / 24,
        3.158,
        0.619,
        w / 24,
        0.183,
        1.295,
        n % 2 ? 0xbe4441 : 0xf2ead3
      ).rotation.x = 0.218;
  } else if (type === 'tea' || type === 'optic') box(b, 0, 2.639, len + 0.034, w - 0.111, 0.033, 0.029, bg);
  for (const s of [-1, 1]) box(b, s * w * 0.261, 2.771, 0.367, w * 0.377, 0.054, 0.097, glow);
}
function displayRack(b, x, z, shoes) {
  const unit = group(b, x, 0, z);
  if (shoes) {
    box(unit, 0, 0.921, -0.216, 1.63, 1.693, 0.052, 0x997e62);
    for (const s of [-1, 1]) box(unit, 0.816 * s, 0.89, 0, 0.034, 1.652, 0.461, cream);
    for (let j = 0; j < 5; j++) {
      box(unit, 0, 0.183 + j * 0.343, 0, 1.61, 0.059, 0.483, 0xe9c79a);
      box(unit, 0, 0.139 + j * 0.343, 0.204, 1.58, 0.028, 0.023, glow);
      for (let k = -2; k <= 2; k++) {
        const m = group(unit, k * 0.312, 0.265 + j * 0.343, 0.034, rand(-0.5, 0.2));
        const c = pick(cloth);
        box(m, 0, 0, 0, 0.158, 0.046, 0.292, cream);
        box(m, 0, 0.047, 0.006, 0.158, 0.073, 0.277, c);
        box(m, 0, 0.116, -0.06, 0.147, 0.092, 0.129, c).rotation.x = -0.21;
      }
    }
  } else {
    for (const s of [-1, 1]) {
      box(unit, 0.771 * s, 0.977, 0, 0.041, 1.753, 0.035, steel);
      box(unit, 0.771 * s, 0.161, 0, 0.071, 0.044, 0.653, steel);
    }
    box(unit, 0, 1.799, 0, 1.599, 0.044, 0.05, steel);
    for (let j = -5; j <= 5; j++) {
      const u = group(unit, j * 0.135, 0, 0, 0.91),
        c = pick(cloth);
      box(u, 0, 1.716, 0, 0.015, 0.166, 0.018, steel);
      box(u, 0, 1.105, 0, 0.425, rand(0.83, 1.17), 0.081, c);
      for (const s of [-1, 1]) box(u, s * 0.235, 1.424, 0, 0.126, 0.331, 0.09, c).rotation.z = s * 0.31;
    }
  }
}
const teaBoard = withSeed(157, () =>
  mapped(
    canvas(288, 400, (ctx, w, h) => {
      ctx.fillStyle = '#f3eee1';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#343d45';
      ctx.textAlign = 'center';
      ctx.font = '700 26px ' + font;
      ctx.fillText('茶 飲 目 錄', w / 2, 43);
      ctx.font = '600 18px ' + font;
      for (const [i, tea] of [
        '四季春茶',
        '茉香綠茶',
        '經典紅茶',
        '冬瓜青茶',
        '鮮奶紅茶',
        '珍珠奶茶',
        '烏龍鮮奶',
        '檸檬紅茶',
      ].entries()) {
        ctx.fillStyle = i % 2 ? '#e5dcc7' : '#f3eee1';
        ctx.fillRect(8, 60 + i * 39, w - 16, 39);
        ctx.fillStyle = '#44392f';
        ctx.fillText(tea, 85, 85 + i * 39);
        ctx.fillText('中杯   大杯', 209, 85 + i * 39);
      }
    })
  )
);
function counter(b, w, title, type, { marquee }) {
  const cart = group(b, 0, 0, 0.62);
  const width = Math.min(w - 0.443, 3.376);
  const buns = type === 'buns',
    red = title === '阿田魯味' || title === '穗';
  box(cart, 0, 0.586, 0, width, 1.003, 0.891, buns ? 0x878684 : 0x4c3c33);
  box(cart, 0, 1.097, 0, width + 0.119, 0.096, 0.955, trim);
  for (const s of [-1, 1]) {
    box(cart, s * (width * 0.5 - 0.046), 1.794, 0, 0.048, 1.449, 0.059, steel);
    box(cart, 0, 1.946 + s * 0.192, 0.03, width - 0.127, 0.039, 0.059, steel);
  }
  if (type === 'tea') {
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 0.243;
      cyl(cart, x, 1.297, 0.029, 0.076, 0.054, 0.292, j % 2 ? cream : 0xba9169, 8);
      cyl(cart, x, 1.448, 0.029, 0.083, 0.081, 0.021, cream, 8);
    }
    for (let i = -8; i <= 8; i++)
      box(cart, (i * width) / 17, 0.582, 0.455, width / 18, 0.878, 0.041, i % 2 ? 0x674f3b : 0x534034);
    const board = group(cart, 1.197, 0, 0.463, -0.146);
    box(board, 0, 1.708, 0, 0.738, 1.032, 0.058, 0x38332d);
    panel(board, 0, 1.701, 0.034, 0.679, 0.953, teaBoard);
    box(cart, 0, 1.711, 0.039, width - 0.114, 0.249, 0.094, 0xced3ca);
    for (let i = -3; i <= 3; i++) box(cart, i * 0.279, 1.71, 0.096, 0.193, 0.138, 0.022, 0x52645e);
  } else {
    for (const s of [-1, 1]) {
      cyl(cart, s * 0.62, 1.171, 0, 0.378, 0.365, 0.113, steel, 12);
      for (let j = -2; j <= 2; j++)
        for (let k = -2; k <= 2; k++)
          if (k * k + j * j < 6)
            ball(
              cart,
              s * 0.62 + j * 0.124,
              1.233,
              k * 0.124,
              0.064,
              0.043,
              0.063,
              buns ? 0xf8dfb1 : 0x99532a,
              5
            );
    }
    panel(cart, 0, 1.562, 0.421, width - 0.017, 0.826, glass);
    if (buns || red) {
      marquee(
        cart,
        0,
        2.349,
        0.031,
        width,
        0.675,
        title,
        buns ? '#ffdf24' : '#b83129',
        buns ? '#b63122' : '#ffead0'
      );
      marquee(
        cart,
        0,
        0.613,
        0.386,
        width - 0.066,
        0.594,
        title,
        buns ? '#fff169' : '#ae2724',
        buns ? '#922c18' : '#fff7dc'
      );
    }
  }
  box(cart, 0, 2.03, 0.059, width - 0.179, 0.051, 0.203, glow);
}
function frontage(g, row, i, obstacle, tools) {
  const [side, a, b, title, bg, fg, type, sign] = row;
  const { blade, marquee, showcases, special, dusk } = tools;
  const w = b - a,
    z = (a + b) / 2,
    offset = a < 47 ? 5.97 : type === 'grill' ? 5.812 : 5.446,
    x = axis + offset * side;
  const f = group(g, x, 0, z, -side * H);
  const block = (u, d, wid, depth, height) => obstacle(x - side * d, z + side * u, depth, wid, height);
  if ((side > 0 && a >= 45.61) || (side < 0 && a >= 51)) upper(f, w, title, i, tools);
  const shallow = a < 47;
  // Recess the display windows and occupy the sill with stock.
  const back = shallow ? 0 : -1.021;
  if (!shallow) box(f, 0, 1.596, back - 3.62, w - 0.008, 3.193, 7.184, 0x554f4a);
  block(0, back - 3.51, w, 7, 3.04);
  const windowArt =
    type === 'optic'
      ? special.get('glasses')
      : type === 'shoes'
        ? shopWindow('shoe', dusk)
        : type === 'bags' || type === 'juice'
          ? shopWindow('bag', dusk)
          : ['grill', 'tea', 'snack', 'stall', 'buns', 'fruit'].includes(type)
            ? shopWindow('food', dusk)
            : type === 'capsules'
              ? showcases[2]
              : shopWindow('cloth', dusk);
  panel(f, 0, 1.519, back + 0.047, w - 0.093, 2.903, windowArt);
  box(f, 0, 3.018, -0.423, w, 0.179, 1.345, cream);
  flat(f, 0, 0.079, back * 0.5 + 0.37, w - 0.014, 0.845 - back, i % 2 ? 0x989487 : 0xaca296);
  for (const s of [-1, 1]) {
    box(f, s * (w / 2 - 0.111), 1.551, 0.099, 0.206, 3.073, 0.291, i % 2 ? gray : 0xb2a896);
    block(s * (w / 2 - 0.111), 0.086, 0.211, 0.332, 3.096);
    box(f, s * w * 0.292, 1.44, back + 0.081, 0.052, 2.804, 0.075, steel);
  }
  if (title === '50 嵐') {
    const teaSign = mapped(
      canvas(768, 202, (ctx, w, h) => {
        ctx.fillStyle = '#f2d342';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#2451a0';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.5, 132, 70, 0, 0, 2 * PI);
        ctx.fill();
        ctx.fillStyle = '#fff9e5';
        ctx.textAlign = 'center';
        ctx.font = 'bold 74px ' + font;
        ctx.fillText('50嵐', 385, 129);
      })
    );
    box(f, 0, 3.748, 0.519, w - 0.103, 1.34, 0.722, cream);
    panel(f, 0, 3.748, 0.887, w - 0.188, 1.246, teaSign);
  } else if (title && !['bags', 'entry'].includes(type)) {
    const higher = type === 'salon' || title === 'OB 嚴選';
    marquee(f, 0, higher ? 5.339 : 3.881, 0.311, w - 0.092, higher ? 4.462 : 1.345, title, bg, fg);
  }
  if (title === '七盞茶' || title === '穗') {
    const sx = side * -0.79;
    box(f, sx, 2.559, 1.687, 1.692, 0.045, 0.062, steel);
    panel(
      f,
      sx,
      2.208,
      1.688,
      1.682,
      0.684,
      label(title === '七盞茶' ? '茶 飲 專 賣' : '現 烤 雞 蛋 糕', '#a52c26', '#fff0b6', 2.5, {
        scale: 0.37,
        sub: title === '七盞茶' ? '手作 • 新鮮現泡' : '每日新鮮出爐',
      })
    );
    for (const k of [-1, 1])
      beam(f, V(sx + 0.77 * k, 2.56, 1.68), V(sx + 0.77 * k, 3.12, 0.19), 0.016, steel, 0.016, 4);
  }
  if (side === 1 && a === 35) {
    const post = group(f, -1.338, 0, 1.942, -H);
    cyl(post, 0, 2.137, 0, 0.069, 0.105, 4.188, gray, 8);
    for (let i = 0; i < 6; i++) cyl(post, 0, 0.358 + i * 0.245, 0, 0.106, 0.108, 0.121, 0x28292a, 8);
    box(post, 0, 3.128, 0.147, 0.459, 1.795, 0.082, cream);
    for (let i = 0; i < 3; i++)
      panel(
        post,
        0,
        3.629 - i * 0.51,
        0.191,
        0.43,
        0.523,
        label('育才街'[i], '#167962', '#fffef1', 0.81, { width: 128, scale: 0.56 })
      );
    block(-1.338, 1.942, 0.24, 0.24, 4.2);
  }
  marketDetail(f, w, title, type, tools, block);
  if (sign) {
    const u = side * (title === '七盞茶' ? 0.355 : -0.337) * w;
    if (title === '七盞茶') {
      cyl(f, u, 5.677, 1.406, 0.678, 0.678, 0.22, 0x273454, 20).rotation.z = H;
      for (const s of [-1, 1])
        panel(f, u + s * 0.116, 5.677, 1.406, 1.063, 0.481, label(title, bg, fg, 2.22), s * H);
      box(f, u, 5.682, 0.709, 0.066, 0.099, 1.422, steel);
    } else blade(f, u, 6.781, sign, bg, fg, 1.042, 4.19);
  }
  if (sign === '全家') {
    for (const s of [-1, 1])
      box(f, 0, 3.88 + s * 0.548, 0.462, w - 0.161, 0.115, 0.054, s === 1 ? 0x29985c : 0x4184c1);
    marquee(f, 0, 3.883, 0.299, w - 0.113, 0.958, 'FamilyMart', '#f7f4ef', '#33769c');
  }
  if (!['grill', 'bags', 'salon', 'cloud', 'apparel'].includes(type)) canopy(f, w, type, bg);
  else if (type === 'apparel') box(f, 0, 3.05, 0.268, w - 0.155, 0.115, 0.67, steel);
  if (type === 'shoes' || type === 'fashion') {
    for (const s of [-1, 1]) {
      const u = s * (w * 0.5 - 1.046);
      displayRack(f, u, 0.599, type === 'shoes');
      block(u, 0.6, 1.67, 0.666, 1.79);
    }
  } else if (['buns', 'tea', 'stall', 'snack'].includes(type)) {
    counter(f, w, title, type, tools);
    block(0, 0.621, Math.min(w - 0.32, 3.507), 1.04, 2.591);
  } else if (type === 'optic' || type === 'tech' || type === 'copy') {
    for (const s of [-1, 1]) {
      const u = s * w * 0.29;
      box(f, u, 0.572, 0.354, w * 0.303, 1.071, 0.683, type === 'copy' ? gray : cream);
      panel(f, u, 0.884, 0.699, w * 0.29, 0.374, special.get(type === 'optic' ? 'glasses' : 'lens'));
      box(f, u, 1.131, 0.355, w * 0.31, 0.061, 0.69, trim);
      block(u, 0.352, w * 0.317, 0.734, 1.151);
    }
  }
  blob(f, 0, 0.203, w * 1.482, 3.731, 0.746, 0.097);
}
function parking(g, obstacle) {
  for (const side of [-1, 1]) {
    for (let j = -3; j < 71; j++) {
      const z = 39.563 + j * 1.142 + side * 0.35;
      if (
        (side < 0 && j < 0) ||
        (side < 0 && ((z > 48 && z < 57) || (z > 65 && z < 78) || (z > 104 && z < 109))) ||
        (side > 0 && ((z > 91.08 && z < 104) || z > 109)) ||
        j % 8 === 3 ||
        j % 13 === 6
      )
        continue;
      const x = axis + side * (3.416 + rand(-0.105, 0.25));
      const u = group(g, x, 0, z, (j % 5 === 0 || j < 0 ? PI : 0) - side * H * 0.699 + rand(-0.172, 0.18));
      scooter(u, 0, 0, 0, pick([0x333941, 0x303439, 0x1e2530, 0x8a333c, 0x4c5a64, 0xc4c0ba, 0xeff0e6]));
      box(u, 0, 0.636, 0.882, 0.33, 0.15, 0.038, 0xce3432);
      box(u, 0, 0.441, 0.919, 0.283, 0.169, 0.029, 0xe3e2d9).rotation.x = 0.171;
      for (const s of [-1, 1]) {
        beam(u, V(0.28 * s, 1, -0.43), V(0.399 * s, 1.235, -0.479), 0.014, steel, 0.014, 4);
        ball(u, 0.406 * s, 1.269, -0.481, 0.086, 0.062, 0.034, 0x272d33, 5);
      }
      if (j % 3 === 0) {
        ball(u, 0, 0.942, 0.35, 0.194, 0.185, 0.211, j % 2 ? 0x505657 : 0xe7e3d7, 7);
        ball(u, 0, 0.949, 0.242, 0.198, 0.106, 0.134, 0x26343c, 7);
      }
      obstacle(x, z, 1.857, 1.229, 1.256);
    }
  }
}
function crossStreet(g, tools) {
  flat(g, axis, 0.042, yizhongZ, 146, 13.248, tools.road);
  for (const z of [121.267, 137.48])
    for (let i = -3; i <= 3; i++) flat(g, axis + i * 1.46, 0.066, z, 0.716, 3.41, 0xf0ebe0);
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i++)
      flat(g, axis + side * 7.567, 0.066, yizhongZ + i * 1.49, 3.18, 0.698, cream);
    for (const dz of [-1, 1]) {
      if (dz === 1) continue;
      const b = group(g, axis + side * 23.628, 0, yizhongZ + dz * 6.679, dz === 1 ? PI : 0);
      box(b, 0, 5.56, -6.003, 24.336, 11.119, 11.96, 0xa39783);
      for (let i = -1; i <= 1; i++) {
        panel(b, i * 8, 1.554, 0.013, 7.793, 2.973, tools.showcases[i + 1]);
        for (let j = 0; j < 2; j++)
          panel(b, i * 8, 5.521 + j * 3.155, 0.039, 7.49, 2.018, tools.glassSet[i + 1]);
      }
      box(b, 0, 3.216, 0.785, 24.38, 0.12, 1.742, steel);
    }
  }
  for (let j = 0; j < 7; j++) {
    const z = 139.32 + 6.416 * j;
    tools.tree(g, axis + 7.322, z, rand(7.563, 10.39));
    if (j >= 4) tools.tree(g, axis - 7.392, z + 2.522, rand(5.917, 8.316));
  }
  // Campus trees to the left and the red-brown mall corner to the right.
  const plaza = group(g, axis - 13.231, 0, 136.451, PI);
  box(plaza, 0, 9.779, -6.506, 12.071, 19.526, 13.126, 0x975c43);
  box(plaza, 0, 8.989, 0.206, 10.422, 15.264, 0.408, 0x958e81);
  box(plaza, 0, 2.378, 0.428, 9.45, 4.63, 0.328, 0x2c2b2b);
  const poster = mapped(
    canvas(432, 606, (c, w, h) => {
      const wash = c.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#c0c9dd');
      wash.addColorStop(0.56, '#e4887d');
      wash.addColorStop(1, '#304362');
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      c.font = '900 65px ' + font;
      c.fillStyle = '#fff2ce';
      c.fillText('愛廣場', 88, 172);
      c.font = 'bold 46px Arial';
      c.fillText('I   PLAZA', 115, 243);
      for (let j = 0; j < 12; j++) {
        c.fillStyle = ['#be674d', '#304371', '#eeb652'][j % 3];
        c.fillRect(j * 38, 345 + 96 * Math.sin(j), 38, 340);
      }
    })
  );
  panel(plaza, 0, 10.095, 0.437, 7.591, 9.687, poster);
  letters(plaza, 0, 4.322, 0.602, 5.982, 1.47, '愛 廣 場');
  letters(plaza, 0, 17.845, 0.089, 6.118, 1.643, 'I  PLAZA');
  for (const t of [-1, 0, 1]) panel(plaza, t * 2.351, 1.758, 0.607, 2.266, 3.27, tools.glassSet[1]);
  const flank = group(plaza, -6.067, 0, -6.518, -H);
  box(flank, 0, 4.126, 0.559, 13.14, 0.382, 1.658, steel);
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 3.136;
    panel(flank, u, 2.006, 0.087, 3.057, 3.812, tools.showcases[i % 3]);
    for (let j = 0; j < 3; j++) panel(flank, u, 6.552 + j * 3.658, 0.072, 2.899, 2.566, tools.glassSet[1]);
    box(flank, u + 1.528, 8.144, 0.062, 0.137, 15.829, 0.178, steel);
  }
  const school = group(g, axis + 22.502, 0, 138.14, PI);
  box(school, 0, 7.62, -5.21, 21.084, 15.24, 10.63, 0xcebe94);
  for (let i = 0; i < 4; i++)
    for (let j = -2; j <= 2; j++)
      panel(school, j * 3.794, 2.417 + i * 3.529, 0.136, 3.408, 1.969, tools.glassSet[0]);
  for (let j = 0; j < 4; j++) tools.tree(g, axis + 9.106 + 5.835 * j, 136.715, 8.56 + j * 0.57);
  // A low-rise continuation beyond the walkable intersection.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const wall = group(g, axis + side * 10.32, 0, 143.9 + k * 8.92, -side * H);
      const n = 2 + (k % 3);
      box(wall, 0, n * 1.72, -4.1, 9.04, n * 3.44, 8.18, enamel[k]);
      for (let i = 0; i < n; i++)
        panel(
          wall,
          0,
          1.6 + 3.44 * i,
          0.024,
          8.3,
          i ? 2 : 2.91,
          i ? tools.glassSet[k % 4] : tools.showcases[k % 3]
        );
      box(wall, 0, 3.231, 0.45, 8.96, 0.26, 1.31, steel);
    }
    const pole = group(g, axis + 5.71 * side, 0, 139.65);
    cyl(pole, 0, 4.232, 0, 0.084, 0.172, 8.49, steel);
    beam(pole, V(0, 8.114, 0), V(-side * 2.14, 8.927, 0), 0.058, gray, 0.058, 6);
    box(pole, -side * 2.41, 8.93, 0, 0.981, 0.183, 0.511, steel);
    box(pole, -side * 2.41, 8.821, 0, 0.923, 0.035, 0.427, glow);
  }
  for (let i = -2; i <= 2; i++) {
    const wall = group(g, axis + i * 8.967, 0, 184.45, PI);
    box(wall, 0, 6, -3.21, 9, 12, 6.416, enamel[i + 2]);
    for (let k = 0; k < 3; k++)
      panel(wall, 0, 1.64 + k * 3.818, 0.018, 8.047, 2.579, k ? tools.glassSet[k] : tools.showcases[1]);
  }
  for (let k = 0; k < 7; k++) flat(g, axis, 0.058, 141 + k * 6.08, 0.126, 3.26, 0xf4bf4e);
  flat(g, axis, 0.039, 158.575, 17.516, 44.831, tools.road);
}
export function marketStreet(g, obstacle, tools) {
  withSeed(8805, () => {
    flat(g, axis, 0.043, 74.761, 11.95, 96.89, tools.road);
    for (const [s, z, d] of [
      [-1, 52.885, 4.91],
      [1, 100.99, 4.33],
    ]) {
      flat(g, axis + 14 * s, 0.046, z, 18, d, tools.road);
      box(g, axis + 21 * s, 1.575, z, 2, 3.15, d, 0x564e43);
      obstacle(axis + 6.01 * s, z, 0.23, d, 3.14);
    }
    for (const side of [-1, 1]) {
      for (const [a, b] of [
        [32.63, 53.731],
        [94.36, 120.699],
      ])
        flat(g, axis + 0.142 * side, 0.06, (a + b) / 2, 0.103, b - a, 0xf7bf50);
      for (const [a, b] of side < 0
        ? [
            [32.3, 50.34],
            [55.31, 123],
          ]
        : [
            [32.3, 98.73],
            [103.15, 123],
          ]) {
        flat(g, axis + side * 4.31, 0.061, (a + b) / 2, 0.114, b - a, 0xba4541);
        flat(g, axis + side * 4.456, 0.063, (a + b) / 2, 0.147, b - a, 0x524f48);
        for (let z = a + 1.36; z < b - 0.91; z += 4.913)
          flat(g, axis + side * 4.111, 0.069, z, 0.453, 0.893, grate);
      }
    }
    for (let z = 55.05; z < 94; z += 6.589) flat(g, axis, 0.058, z, 0.135, 2.997, 0xf4bf4e);
    flat(g, axis + 2.213, 0.059, 33.117, 4.199, 0.344, 0xf4eee0);
    for (let i = 0; i < 6; i++) flat(g, axis - 2.154, 0.064, 111.112 + i * 0.436, 3.881, 0.181, 0xe5dfcf);
    for (const z of [38.7, 58.149, 73.712, 89.591, 107.201]) {
      const x = axis + rand(-1.6, 1.65);
      cyl(g, x, 0.055, z, 0.34, 0.34, 0.019, 0x464741, 20);
      cyl(g, x, 0.067, z, 0.302, 0.302, 0.016, gray, 18);
      for (let j = -3; j <= 3; j++) box(g, x, 0.078, z + j * 0.061, 0.408, 0.007, 0.023, steel);
    }
    for (const [i, row] of laneSides.entries()) frontage(g, row, i, obstacle, tools);
    {
      const post = group(g, axis - 4.141, 0, 96.12, PI);
      cyl(post, 0, 1.679, 0, 0.038, 0.047, 3.253, gray);
      cyl(post, 0, 2.969, 0, 0.396, 0.396, 0.083, 0xc52c24, 24).rotation.x = H;
      cyl(post, 0, 2.969, 0.055, 0.315, 0.315, 0.034, 0xffffff, 24).rotation.x = H;
      panel(
        post,
        0,
        2.969,
        0.078,
        0.467,
        0.398,
        label('30', '#ffffff', '#1d2021', 1.17, { width: 128, scale: 0.752 })
      );
      obstacle(post.position.x, post.position.z, 0.154, 0.154, 3.45);
    }
    parking(g, obstacle);
    crossStreet(g, tools);
  });
}
