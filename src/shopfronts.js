import {
  T,
  PI,
  TAU,
  group,
  box,
  panel,
  flat,
  cyl,
  canvas,
  mat,
  tile,
  mapped,
  label,
  blob,
  grain,
  pick,
  rand,
  font,
} from './kit.js';
import { lights } from './scenery.js';
import { frontage, shopsDepth } from './streetPlan.js';

// Projected street elevations. A storefront's positive local Z faces the main gate.
// The optional sign column is restricted to addresses with public references.
const silver = 0xa9a8a0,
  white = 0xdddcd6,
  steel = 0x505359;
const wallTones = ['#cac7b6', '#ada59b', '#c9b7a1', '#908886', '#cebcaa', '#a57256'];
const awnings = ['#345357', '#763934', '#525465', '#304763', '#9b5147', '#364448'];
const zinc = mat(0xffffff, { map: tile('#97999a', '#3c4442aa', 2, 36, 36) });
const granite = mat(0xffffff, { map: tile('#999389', '#59483574', 7, 12, 26) });
const glassSet = [];
const bands = [];
function dusk(tex) {
  const m = mat(0xffffff, { map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.219 });
  bands.push(m);
  return m;
}
export function shopLighting(phase) {
  for (const m of bands) m.emissiveIntensity = [0.219, 0.518, 0.852][phase];
}
function showroom(variant) {
  const map = canvas(768, 384, (c, w, h) => {
    const light = c.createLinearGradient(0, 0, 0, h);
    light.addColorStop(0, '#2b3033');
    light.addColorStop(0.185, variant === 0 ? '#f2edcc' : '#ad9875');
    light.addColorStop(0.425, '#726653');
    light.addColorStop(0.811, '#3f4443');
    light.addColorStop(1, '#a09686');
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#fffbe4';
      c.fillRect(29 + i * 151, 32, 106, 8);
      c.fillStyle = '#eae9d0';
      c.fillRect(93 + i * 128, 69, 68, 5);
    }
    for (const x of [0, 131, 508, 639]) {
      c.fillStyle = '#403e36';
      c.fillRect(x, 106, 126, 191);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#ccc2ab';
        c.fillRect(x, 136 + 35 * i, 126, 5);
        for (let k = 0; k < 12; k++) {
          const ht = rand(10, 25);
          c.fillStyle = pick([
            '#efc18a',
            '#d6d8be',
            '#a94a32',
            '#f9f2ce',
            '#477c72',
            '#6d854f',
            '#314354',
            '#e5a454',
          ]);
          c.fillRect(x + 1 + k * 10.4, 136 + i * 35 - ht, 8, ht);
        }
      }
    }
    c.fillStyle = '#373f40';
    c.fillRect(287, 103, 194, 135);
    c.fillStyle = '#b8a793';
    c.fillRect(283, 234, 197, 19);
    c.fillRect(292, 254, 182, 58);
    for (const x of [0, 125, 506, 635]) {
      c.fillStyle = '#0f222c47';
      c.fillRect(x, 0, 126, h);
      c.fillStyle = '#ffffff26';
      c.beginPath();
      c.moveTo(x + 47, 0);
      c.lineTo(x + 95, 0);
      c.lineTo(x + 16, 327);
      c.lineTo(x, 327);
      c.fill();
    }
    for (const x of [124, 254, 377, 501, 632]) {
      c.fillStyle = '#2c3437';
      c.fillRect(x, 0, 8, h);
      c.fillStyle = '#aeb1a7';
      c.fillRect(x + 6, 0, 2, h);
    }
    for (const x of [363, 399]) {
      c.fillStyle = '#c1bca9';
      c.fillRect(x, 179, 5, 58);
    }
    c.fillStyle = ['#276251', '#a1603f', '#3d4d5a'][variant];
    c.fillRect(0, 193, w, 9);
    grain(c, w, h, 21);
  });
  return dusk(map);
}
// Different shop displays are legible from under the arcade. They face the street only.
function display(kind) {
  return dusk(
    canvas(768, 384, (c, w, h) => {
      const gradient = c.createLinearGradient(0, 0, 0, h);
      const optical = kind === 'lens' || kind === 'glasses',
        food = kind === 'food';
      gradient.addColorStop(0, '#252929');
      gradient.addColorStop(0.29, optical ? '#e8e4d5' : '#746350');
      gradient.addColorStop(0.88, kind === 'sport' ? '#383a40' : '#867567');
      gradient.addColorStop(1, '#cdbfae');
      c.fillStyle = gradient;
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 5; k++) {
        c.fillStyle = '#fff9de';
        c.fillRect(37 + k * 153, 30, optical ? 91 : 36, 7);
        c.fillRect(104 + k * 128, 69, 42, 4);
      }
      for (const x of [13, 502]) {
        c.fillStyle = optical ? '#908f83' : '#322f2e';
        c.fillRect(x, 87, 248, 204);
        for (let j = 0; j < 4; j++) {
          const y = 97 + j * 47;
          c.fillStyle = optical ? '#fffbee' : '#615853';
          c.fillRect(x + 7, y, 234, 39);
          if (kind === 'glasses') {
            c.lineWidth = 3;
            for (let k = 0; k < 3; k++) {
              const u = x + 46 + k * 79;
              c.strokeStyle = pick(['#292728', '#272d43', '#704836']);
              for (const side of [-1, 1]) {
                c.beginPath();
                c.ellipse(u + side * 14, y + 24, 11, 8, 0, 0, TAU);
                c.stroke();
              }
              c.fillStyle = '#26252c';
              c.fillRect(u - 4, y + 21, 8, 2);
            }
          } else if (kind === 'sport') {
            for (let k = 0; k < 3; k++) {
              const u = x + 19 + k * 76;
              c.fillStyle = pick(['#cac4ad', '#242c3a', '#962e26', '#d7dddf']);
              c.beginPath();
              c.moveTo(u, y + 31);
              c.lineTo(u + 4, y + 12);
              c.lineTo(u + 18, y + 16);
              c.lineTo(u + 30, y + 8);
              c.lineTo(u + 40, y + 19);
              c.lineTo(u + 57, y + 26);
              c.lineTo(u + 62, y + 34);
              c.lineTo(u, y + 34);
              c.fill();
              c.fillStyle = '#e4e1d9';
              c.fillRect(u, y + 33, 62, 5);
            }
          } else if (food) {
            c.fillStyle = '#312c27';
            c.fillRect(x + 6, 88, 237, 208);
            for (let k = 0; k < 3; k++) {
              const u = x + 45 + k * 81;
              c.fillStyle = '#e3a054';
              c.beginPath();
              c.ellipse(u, 142, 31, 16, 0, 0, TAU);
              c.fill();
              c.fillStyle = '#6a8737';
              c.fillRect(u - 33, 149, 66, 8);
              c.fillStyle = '#c99b5b';
              c.fillRect(u - 29, 161, 58, 7);
              c.fillStyle = '#e9dfc6';
              c.fillRect(u - 20, 184, 40, 4);
            }
            c.fillStyle = '#977357';
            c.fillRect(x, 231, 247, 57);
          } else
            for (let k = 0; k < 13; k++) {
              c.fillStyle =
                kind === 'lens'
                  ? pick(['#95c3c7', '#d8e6f0', '#e5ce9c', '#e0b6bb'])
                  : pick(['#e1b54c', '#b04636', '#58898a', '#ece4d6']);
              c.fillRect(x + 12 + k * 17, y + 6, 14, 31);
              c.fillStyle = '#fff7df';
              c.fillRect(x + 14 + k * 17, y + 13, 11, 5);
            }
        }
      }
      c.fillStyle = '#324246';
      c.fillRect(302, 103, 164, 151);
      c.fillStyle = '#195653';
      c.fillRect(281, 223, 206, 54);
      c.fillStyle = '#d9d2be';
      c.fillRect(273, 215, 219, 8);
      c.fillStyle = '#24507130';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e3f3fd25';
      c.beginPath();
      c.moveTo(98, 0);
      c.lineTo(246, 0);
      c.lineTo(85, h);
      c.lineTo(0, h);
      c.fill();
      for (const x of [9, 255, 380, 505, 756]) {
        c.fillStyle = '#4f5454';
        c.fillRect(x, 0, 8, h);
        c.fillStyle = '#cdcbc6';
        c.fillRect(x, 0, 2, h);
      }
      c.fillStyle = '#decbae';
      for (const x of [361, 403]) c.fillRect(x, 165, 4, 59);
      grain(c, w, h, 14);
    })
  );
}

function yucaiStreet(g) {
  // Carry the view through the junction. Beyond the first block this is a scenic backdrop.
  const road = mapped(tile('#555558', null, 0, 0, 53), 1.12, 6.12);
  flat(g, -10.15, 0.023, 84.92, 11.95, 73.48, road);
  box(g,-10,7.691,124.8,46,15.382,10,0xa99c8e);
  for(let i=-3;i<=3;i++)
    for(let k=0;k<4;k++)panel(g,-10+i*5.6,2.15+k*3.42,119.77,4.943,1.978,glassSet[(i+4+k)%4],PI);
  for (const s of [-1, 1]) {
    flat(g, -10.15 + 5.16 * s, 0.044, 79.7, 0.126, 69.45, 0xbc5141);
    const bend = group(g, -10.15 + s * 5.91, 0, 46.55, (-s * PI) / 2);
    for (let i = 0; i < 9; i++) {
      const x = s * (4.353 + i * 7.561);
      const b = group(bend, x, 0, 0);
      const h = 10.96 + rand(0, 6.614);
      box(b, 0, h * 0.5, -7, 7.516, h, 13.94, pick([0xbba992, 0xab9583, 0xb6b7ab]));
      panel(b, 0, 1.509, 0.076, 7.284, 2.939, showcases[i % 3]);
      for (let j = 5.091; j < h - 1; j += 3.126) {
        panel(b, 0, j, 0.126, 6.9, 1.861, glassSet[(i + 1) % 4]);
        box(b, 0, j - 1.042, 0.176, 7.38, 0.192, 0.478, silver);
      }
      box(b, 0, 3.43, 0.917, 7.48, 0.16, 1.883, 0x887863);
      if (s === 1 && i === 1) blade(b, 2.343, 6.45, '年青人眼鏡', '#2c6443');
      if (s === 1 && i === 2) blade(b, -1.731, 6.437, '育才影印', '#3c4960');
      if (s === 1 && i === 4) blade(b, 1.872, 6.02, '倍斯眼鏡', '#489844');
      if (i % 2 === 0) box(b, 0, 3.763, 1.878, 7.477, 0.922, 0.19, awnings[(i + (s > 0 ? 2 : 3)) % 6]);
      else blade(b, -2.8, 4.345, '◉', '#673f39', '#e8ca83', 0.97, 1.197);
    }
  }
}

function upperWindows(n) {
  const tex = canvas(512, 288, (c, w, h) => {
    c.fillStyle = ['#41443f', '#686b69', '#4e4a47', '#86867e'][n];
    c.fillRect(0, 0, w, h);
    const m = n === 2 ? 3 : 4;
    for (let i = 0; i < m; i++) {
      const x = (i * w) / m,
        ww = w / m;
      const a = c.createLinearGradient(0, 0, 7, h);
      a.addColorStop(0, '#233137');
      a.addColorStop(0.35, pick(['#536470', '#655f5b', '#435966']));
      a.addColorStop(0.98, '#273338');
      c.fillStyle = a;
      c.fillRect(x + 4, 5, ww - 9, h - 11);
      if (rand(0, 1) < 0.48) {
        c.fillStyle = '#d7cbb681';
        const height = rand(95, 266);
        c.fillRect(x + 6, 9, ww - 13, height);
        c.fillStyle = '#45373440';
        for (let j = 12; j < height; j += 7) c.fillRect(x + 6, j, ww - 13, 2);
      }
      c.fillStyle = '#b6b4a961';
      c.fillRect(x + 1, 1, 2, h);
      c.fillStyle = '#24262864';
      c.fillRect(x + 5, 3, 7, h);
    }
    c.fillStyle = '#4a4e4d';
    c.fillRect(0, 67, w, 9);
    if (n === 3)
      for (let j = 0; j < w; j += 19) {
        c.fillStyle = '#acaca4';
        c.fillRect(j, 0, 3, h);
      }
    grain(c, w, h, 17);
  });
  return mat(0xffffff, { map: tex });
}
const fan = mat(0xffffff, {
  map: canvas(128, 84, (c, w, h) => {
    c.fillStyle = '#c5c5b6';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      c.strokeStyle = '#434745';
      c.beginPath();
      c.arc(43, 42, 2 + i * 2, 0, TAU);
      c.stroke();
    }
    c.fillStyle = '#676860';
    for (let i = 0; i < 8; i++) c.fillRect(88, 22 + i * 6, 32, 2);
    c.fillStyle = '#354675';
    c.fillRect(89, 9, 24, 7);
  }),
});
function ac(b, x, y, z) {
  box(b, x, y, z, 0.97, 0.641, 0.434, 0xbcbdb3);
  panel(b, x, y, z + 0.222, 0.958, 0.637, fan);
  box(b, x, y - 0.356, z, 1.021, 0.055, 0.495, steel);
}
function marquee(b, x, y, z, w, h, title, bg, fg = '#fffbeb', sub = '', spaced = false) {
  box(b, x, y, z, w, h, 0.262, 0x4e4b45);
  const art = label(title, bg, fg, w / h, {
    width: 768,
    scale: sub ? 0.571 : 0.701,
    sub,
    spaced,
    glow: 0.219,
  });
  bands.push(art);
  panel(b, x, y, z + 0.135, w - 0.067, h - 0.067, art);
  for (const s of [-1, 1]) box(b, x, y + (s * h) / 2, z, 0.014 + w, 0.046, 0.296, s === 1 ? white : steel);
}
function blade(b, x, y, text, bg, fg = '#fff6db', w = 1.15, h = 4.28) {
  for (const s of [-1, 1]) box(b, x, y + h * 0.347 * s, 0.695, 0.071, 0.1, 1.629, steel);
  box(b, x, y, 1.37, 0.26, h, w, steel);
  const tex = canvas(160, 608, (c, ww, hh) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, ww, hh);
    c.strokeStyle = fg;
    c.lineWidth = 3;
    c.strokeRect(6, 6, ww - 12, hh - 12);
    c.fillStyle = fg;
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = '900 ' + Math.min(123, Math.floor(530 / text.length)) + 'px ' + font;
    Array.from(text).forEach((v, j) => c.fillText(v, 80, 34 + ((j + 0.5) * 546) / text.length, 130));
  });
  const design = dusk(tex);
  for (const s of [-1, 1]) panel(b, x + s * 0.134, y, 1.37, w - 0.022, h - 0.03, design, (s * PI) / 2);
}
function fascia(b, x, w, title, v) {
  if (title === '新育才店') {
    box(b, x, 3.722, 0.404, w, 1.221, 0.447, 0xe7e3d3);
    for (const [i, c] of [0xfd893b, 0x18755b, 0xd54935].entries())
      box(b, x, 4.161 - i * 0.394, 0.633, w - 0.018, 0.289, 0.019, c);
    marquee(b, x + 0.521, 3.73, 0.544, 2.238, 1.28, '7-ELEVEN', '#fffef2', '#b94a2a', '新育才店');
    for (let k = 0; k < 9; k++)
      box(b, x - w / 2 + 0.15 + k * 0.075, 1.587, -0.109, 0.045, 3.035, 0.571, 0x846444);
    for (let k = 0; k < 3; k++)
      box(b, x, 1.325 + k * 0.106, -3.913, w - 0.367, 0.083, 0.02, [0xd4592e, 0x177456, 0xc03637][k]);
    return;
  }
  if (title === '仁愛眼鏡館') {
    marquee(b, x, 3.689, 0.311, w, 1.346, title, '#187863', '#fff9db', 'REN AI OPTICAL', true);
    marquee(b, x, 6.743, 0.37, w, 1.013, '仁 愛 眼 鏡', '#197462');
    blade(b, x + w * 0.411, 6.521, '仁愛眼鏡', '#16755c');
    return;
  }
  if (title === '得暉美術社') {
    marquee(
      b,
      x,
      4.01,
      0.378,
      w,
      1.839,
      title,
      '#365b81',
      '#f2f4eb',
      '美術材料    ·    設計用品    ·    繪畫用具',
      true
    );
    blade(b, x - w * 0.379, 6.784, '美術社', '#2f5375');
    for (let k = 0; k < 24; k++)
      box(
        b,
        x - w / 2 + ((k + 0.5) * w) / 24,
        2.962,
        0.624,
        w / 24,
        0.097,
        1.23,
        k % 2 ? 0x314c72 : 0x748499
      ).rotation.x = 0.152;
    return;
  }
  if (title === '晶碩光學') {
    marquee(b, x, 3.966, 0.36, w, 1.534, 'PEGAVISION', '#f0f2ee', '#32595b', '晶 碩 光 學');
    blade(b, x + w * 0.356, 5.613, '晶碩光學', '#e6e6df', '#38555b', 0.897, 3.731);
    return;
  }
  if (title === '漢堡王') {
    marquee(b, x, 3.962, 0.37, w, 1.564, 'BURGER KING', '#422d25', '#f4ebd5', '漢  堡  王');
    blade(b, x + w * 0.346, 6.956, '漢堡王', '#a23722', '#ffe5aa', 1.341, 3.689);
    for (let i = 0; i < 3; i++)
      box(b, x, 4.883 + 0.154 * i, 0.449, w, 0.145, 0.29, [0xb23625, 0xf09939, 0xc28952][i]);
    return;
  }
  if (title === 'New Balance') {
    marquee(b, x, 3.791, 0.312, w, 1.513, 'new balance', '#24272b', '#f1f2ed');
    return;
  }
  // Opaque sign backs and fabric awnings for tenants with no photographic confirmation.
  const color = awnings[v % awnings.length];
  box(b, x, 3.71, 0.29, w, 1.312, 0.35, color);
  box(b, x, 3.084, 0.344, w, 0.107, 0.659, 0xa7a79d);
  if (v % 3 !== 0) {
    box(b, x, 3.032, 0.706, w, 0.115, 1.53, color).rotation.x = 0.197;
    box(b, x, 2.775, 1.42, w, 0.272, 0.066, color);
    for (let k = 0; k < w; k += 0.702)
      box(b, x - 0.5 * w + k + 0.061, 3.106, 0.706, 0.107, 0.041, 1.522, 0xd4c4a6).rotation.x = 0.197;
  }
}
function tower(b, w) {
  // Chamfered corner of the 112 frontage next to Yucai Street.
  const wall = mapped(tile('#cebdac', '#8f807460', 28, 28, 29), 3.42, 7.43);
  const outer = w / 2,
    cut = 3.35,
    base = 3.155,
    height = 11 * 3.236 + 1.434;
  const level = base + height / 2;
  box(b, cut / 2, level, -9, w - cut, height, 18, wall);
  box(b, -outer + cut / 2, level, -9 - cut / 2, cut, height, 18 - cut, wall);
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.lineTo(cut, 0);
  s.lineTo(cut, -cut);
  s.closePath();
  const wedge = new T.Mesh(new T.ExtrudeGeometry(s, { depth: height, bevelEnabled: false }), wall);
  wedge.rotation.x = -PI / 2;
  wedge.position.set(-outer + 0.002, base, -cut + 0.003);
  wedge.castShadow = wedge.receiveShadow = true;
  b.add(wedge);
  const corners = [
    [group(b, cut / 2, 0, 0), w - cut, 5],
    [group(b, -outer + cut / 2, 0, -cut / 2, -PI / 4), Math.SQRT2 * cut, 1],
    [group(b, -outer, 0, -9 - cut / 2, -PI / 2), 18 - cut, 4],
  ];
  for (const [wall, span, n] of corners) {
    const pitch = span / n;
    for (let j = 0; j < 11; j++) {
      const y = 5.699 + j * 3.236;
      box(wall, 0, y, 0.031, span, 2.109, 0.073, 0x3e494a);
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * pitch;
        panel(wall, x, y, 0.082, pitch - 0.141, 1.951, glassSet[(j * 3 + k) % 4]);
        box(wall, x + pitch * 0.469, y, 0.187, 0.196, 2.289, 0.303, 0xaaa396);
        if (j > 1 && (k + 3 * j) % 5 === 0) ac(wall, x + 0.663, y - 0.68, 0.426);
      }
      box(wall, 0, y - 1.164, 0.136, span, 0.258, 0.419, 0xb3a592);
      box(wall, 0, y + 1.158, 0.168, span, 0.19, 0.421, 0xe4dacb);
    }
    for (const t of [-1, 1])
      box(wall, t * (span * 0.5 - 0.191), level, 0.244, 0.451, height, 0.604, 0xb19d89);
    box(wall, 0, base + height, 0.167, span + 0.22, 0.332, 0.669, 0x8d847c);
  }
  marquee(
    corners[0][0],
    0,
    15.26,
    0.57,
    w - cut - 0.575,
    3.093,
    '聯 成 電 腦',
    '#da742d',
    '#fffcdb',
    '台中三民分校   /   5F'
  );
  blade(corners[1][0], 0.59, 14.44, '聯成電腦', '#d9682b', '#fff6de', 1.83, 7.676);
  marquee(corners[2][0], 0, 15.02, 0.588, 12.64, 2.57, '聯 成 電 腦', '#db712f');
  marquee(corners[1][0], 0, 3.775, 0.39, cut * 1.423, 1.329, '仁愛眼鏡', '#1e7762');
  box(b, 0.6, base + height + 1.775, -9, 8.629, 3.623, 9.312, 0x9d998c);
}
function shophouse(b, w, n, style, idx) {
  const pitch = [3.162, 3.33, 3.45, 3.24, 3.22, 3.78][style],
    h = n * pitch + 1.216 + (idx % 3) * 0.32;
  const wall = mapped(tile(wallTones[style], '#42332452', 27, 32, 21), w / 5.518, (h - 3.16) / 5.978);
  box(b, 0, (h + 3.18) / 2, -8.457, w - 0.011, h - 3.18, 16.914, wall);
  for (const s of [-1, 1]) {
    box(b, s * (w * 0.5 - 0.137), (h + 3.221) / 2, 0.177, 0.269, h - 3.226, 0.433, 0xaaa397);
    cyl(b, s * (w * 0.5 - 0.327), h * 0.5, 0.272, 0.044, 0.044, h, 0x81827c, 6);
  }
  const bays = Math.max(1, Math.round(w / 3.45)),
    bw = (w - 0.78) / bays;
  for (let j = 1; j < n; j++) {
    const y = 2.669 + j * pitch;
    const porch = (style === 0 || style === 3) && j % 2 === 0;
    for (let i = 0; i < bays; i++) {
      const xx = (i - (bays - 1) / 2) * bw;
      box(b, xx, y, 0.018, bw - 0.124, 2.248, 0.054, steel);
      panel(b, xx, y, 0.063, bw - 0.24, 2.06, glassSet[style === 5 ? 0 : (j + i + idx) % 4]);
      box(b, xx, y - 1.106, 0.141, bw - 0.103, 0.108, 0.386, silver);
      if (style !== 5 && (j * 2 + i + idx) % 4 === 2) ac(b, xx + bw * 0.19, y - 0.755, 0.389);
    }
    box(b, 0, y + 1.296, 0.146, w - 0.48, 0.137, 0.51, style === 3 ? steel : white);
    if (porch) {
      box(b, 0, y - 1.314, 0.515, w - 0.318, 0.204, 1.154, 0xa09b8f);
      for (const dy of [-0.306, -0.913]) box(b, 0, y + dy, 1.029, w - 0.38, 0.057, 0.067, silver);
      for (let k = 0.291; k < w - 0.236; k += 0.237)
        box(b, k - w / 2, y - 0.75, 1.027, 0.029, 0.942, 0.037, 0xa8aaa7);
    }
  }
  box(b, 0, h, 0.056, w + 0.078, 0.132, 0.552, steel);
  box(b, 0, h + 0.87, -6.44, w * 0.567, 1.787, 5.259, 0x9c968b);
  if (idx % 3 !== 0) {
    cyl(b, -w * 0.26, h + 0.907, -2.12, 0.731, 0.749, 1.79, 0xb4b7b4, 12);
    for (let k = 0; k < 5; k++)
      cyl(b, -w * 0.26, h + 0.196 + k * 0.374, -2.12, 0.772, 0.772, 0.064, 0x858e90, 12);
  }
}
function arcade(g, b, obstacle, x, w, title, idx) {
  // A clear 3.4 metre colonnade separates the facade from the glazed shopfront.
  const back = shopsDepth - 30.51;
  const count = title === '上品大廈' ? 3 : title ? 1 : Math.max(1, Math.round(w / 8.4));
  const dw = w / count;
  const isTower = title === '上品大廈';
  box(b, 0, 1.636, -back - 6.42, w, 3.273, 12.84, 0x665f56);
  obstacle(x, shopsDepth + 6.42, w, 12.84, 3.26);
  flat(
    b,
    0,
    0.075,
    -back * 0.5,
    w,
    back + 0.189,
    mapped(tile('#bcb19e', '#6b5c5275', 12, 9, 22), w / 5.6, 1)
  );
  box(b, 0, 3.091, -back * 0.5, w, 0.182, back + 0.124, 0xb5afa1);
  for (let j = 0; j <= count; j++) {
    const u = (j - count * 0.5) * dw;
    const offset = isTower && j === 0 ? 3.34 : 0;
    const px = u + (j === 0 ? 0.214 : j === count ? -0.214 : 0);
    box(b, px, 1.56, -0.352 - offset, 0.423, 3.109, 0.565, granite);
    box(b, px, 0.305, -0.352 - offset, 0.466, 0.529, 0.592, 0x534f49);
    obstacle(x - px, 30.862 + offset, 0.466, 0.606, 3.234);
    if (j === count) continue;
    const xx = u + dw * 0.5;
    const tenant = isTower ? ['仁愛眼鏡館', '上品大廈', 'New Balance'][j] : title;
    if (tenant === '上品大廈') {
      box(b, xx, 1.412, -back + 0.072, dw, 2.793, 0.157, steel);
      for (const a of [-1, 1]) {
        panel(b, xx + a * 1.053, 1.47, -back + 0.155, 1.957, 2.587, glassSet[1]);
        box(b, xx + a * 2.378, 1.52, -back + 0.204, 0.526, 2.98, 0.441, granite);
      }
      marquee(b, xx, 3.58, 0.451, dw, 1.117, '上品大廈', '#3d4749', '#f5cd79', '112');
    } else {
      panel(
        b,
        xx,
        1.511,
        -back + 0.013,
        dw - 0.218,
        2.906,
        special.get(tenant) ?? (!tenant && idx % 5 === 3 ? zinc : showcases[idx % 3])
      );
      const cut = isTower && j === 0 ? 3.301 : 0;
      fascia(b, xx + cut * 0.5, dw - cut - 0.027, tenant, idx);
    }
    for (const shift of [-1, 1]) box(b, xx + shift * 1.37, 2.979, -2.28, 0.14, 0.058, 1.769, lights);
    box(b, xx, 0.128, -back + 0.129, dw - 0.053, 0.109, 0.441, 0x8b8279);
    blob(g, x - xx, 34.196, dw * 1.415, 1.716, 0.774, 0.093);
  }
}
const showcases = [];
const special = new Map();
export function shopfronts(g, obstacle) {
  if (!glassSet.length) {
    for (let i = 0; i < 4; i++) glassSet.push(upperWindows(i));
    for (let i = 0; i < 3; i++) showcases.push(showroom(i));
    for (const [name, type] of [
      ['仁愛眼鏡館', 'glasses'],
      ['晶碩光學', 'lens'],
      ['New Balance', 'sport'],
      ['漢堡王', 'food'],
      ['得暉美術社', 'paint'],
    ])
      special.set(name, display(type));
  }
  for (const [i, [left, right, floors, style, title]] of frontage.entries()) {
    const width = right - left,
      x = (left + right) / 2;
    const b = group(g, x, 0, 30.51, PI);
    if (title === '上品大廈') tower(b, width);
    else shophouse(b, width, floors, style, i);
    arcade(g, b, obstacle, x, width, title, i);
    if (title === '新育才店') {
      for (const side of [-1, 1]) {
        const f = group(b, side * 2.276, 0, -3.801);
        box(f, 0, 0.487, 0, 1.113, 0.844, 0.429, 0x716d61);
        box(f, 0, 1.015, 0, 1.076, 0.221, 0.42, 0xe9e5dc);
        for (let j = 0; j < 5; j++)
          box(f, -0.408 + j * 0.205, 1.23, 0, 0.163, 0.234, 0.206, j % 2 ? 0xb55336 : 0xdac290);
        obstacle(x - side * 2.276, 34.311, 1.12, 0.438, 1.193);
      }
    }
    if (i % 4 === 1) {
      for (const dir of [-1, 1]) {
        const color = dir === 1 ? 0x6f6c61 : 0x727064;
        cyl(b, dir * (width * 0.5 - 0.721), 1.732, -3.63, 0.067, 0.069, 3.451, color, 6);
      }
    }
  }
  yucaiStreet(g);
  // Short returns extend the row of shop windows into Yucai Street.
  for (const [x, s] of [
    [-16.13, 1],
    [-4.18, -1],
  ]) {
    const b = group(g, x, 0, 40.06, (s * PI) / 2);
    for (let j = -1; j <= 1; j++) {
      panel(b, 3.569 * j, 1.52, 0.021, 3.526, 2.851, showcases[j + 1]);
      box(b, 3.569 * j + 1.733, 1.572, 0.141, 0.219, 3.121, 0.301, granite);
      box(b, 3.569 * j, 3.231, 0.371, 3.582, 0.117, 1.01, 0x716e66);
      if (s < 0) {
        for (let k = 0; k < 3; k++) panel(b, 3.569 * j, 6.022 + 3.321 * k, 0.079, 3.178, 2.03, glassSet[k]);
      }
    }
  }
}
