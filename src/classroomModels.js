import { box, cyl, flat, group, PI, blob, mat, tile, canvas, grain, panel } from './kit.js';
const steel = 0x62676a,
  black = 0x22272e,
  cream = 0xe0daca,
  snow = 0xecebe6;
const sides = [-1, 1];
const granite = mat(0xffffff, {
  map: canvas(384, 384, (c, w, h) => {
    c.fillStyle = '#bbb7ae';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8400; j++) {
      c.fillStyle = ['#645b518e', '#efeadeaf', '#90898197'][j % 3];
      c.fillRect((j * 177.191) % w, (j * j * 131.9) % h, 1 + (j % 3), 1.6);
    }
    grain(c, w, h, 17);
  }),
});
granite.map.repeat.set(3, 3);
const tiles = mat(0xffffff, { map: tile('#dededb', '#3e484766', 13, 13, 7) });
const timber = mat(0xffffff, { map: tile('#b2875b', '#513a254d', 8, 48, 10, true) });
const carpet = mat(0xffffff, { map: tile('#838689', '#272b311e', 8, 8, 27) });
const curtain = mat(0xffffff, {
  map: canvas(256, 128, (c, w, h) => {
    for (let j = 0; j < w; j++) {
      const t = 0.84 + 0.12 * Math.cos((j * PI) / 8) + 0.04 * Math.sin((j * PI) / 4);
      c.fillStyle = 'rgb(' + [232, 179, 102].map((k) => Math.round(k * t)).join(',') + ')';
      c.fillRect(j, 0, 1, h);
    }
  }),
});
function rollingChair(g, z, light = false, red = false, blue = false) {
  const tone = blue ? 0x5583a5 : red ? 0x743333 : light ? 0xdedbd0 : 0x32353a;
  box(g, 0, 0.481, z, 0.433, 0.071, 0.405, tone);
  box(g, 0, 0.715, z + 0.192, 0.429, 0.36, 0.059, tone).rotation.x = 0.12;
  box(g, 0, 0.278, z, 0.077, 0.34, 0.077, black);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5;
    box(g, 0.114 * Math.sin(a), 0.151, z + 0.114 * Math.cos(a), 0.038, 0.04, 0.23, steel, a);
    box(g, 0.22 * Math.sin(a), 0.114, z + 0.22 * Math.cos(a), 0.045, 0.068, 0.062, black, a);
  }
}
// One baked template per furnishing. All copies on a level use hardware instancing.
export function teachingModel(g, id) {
  if (id === 'readingChair') {
    const oak = 0x995d36;
    box(g, 0, 0.505, 0, 0.421, 0.044, 0.421, 0xaf7144);
    for (const s of sides) {
      box(g, s * 0.182, 0.281, -0.17, 0.038, 0.425, 0.038, oak);
      box(g, s * 0.182, 0.548, 0.183, 0.038, 0.949, 0.038, oak);
    }
    for (const y of [0.662, 0.832, 0.976]) box(g, 0, y, 0.184, 0.357, 0.068, 0.033, oak);
  } else if (id === 'statsPC') {
    // The monitors rest on horizontal desktop cases, with the keyboards in front.
    box(g, 0, 0.854, -0.078, 0.438, 0.106, 0.314, black);
    box(g, 0.079, 0.868, 0.081, 0.167, 0.014, 0.007, steel);
    box(g, 0, 1.081, -0.109, 0.512, 0.338, 0.062, 0x202328);
    box(g, 0, 1.083, -0.075, 0.478, 0.289, 0.009, 0x26313a);
    box(g, -0.057, 0.814, 0.183, 0.419, 0.026, 0.161, black);
    box(g, 0.228, 0.813, 0.198, 0.071, 0.032, 0.11, steel);
    rollingChair(g, 0.532);
  } else if (id === 'campusDesk') {
    box(g, 0, 0.764, 0, 0.635, 0.039, 0.407, 0x585858);
    box(g, 0, 0.794, 0, 0.634, 0.028, 0.406, 0xe2d8bf);
    box(g, 0, 0.608, -0.166, 0.556, 0.236, 0.029, 0xa5a499);
    box(g, 0, 0.541, 0.006, 0.555, 0.023, 0.33, 0x878987);
    for (const s of sides) {
      const x = s * 0.266;
      box(g, x, 0.41, -0.033, 0.031, 0.685, 0.052, steel);
      box(g, x, 0.11, 0, 0.043, 0.041, 0.403, steel);
      for (const k of sides) {
        box(g, x, 0.101, k * 0.186, 0.05, 0.065, 0.051, black);
        box(g, s * 0.172, 0.278, 0.406 + k * 0.152, 0.026, 0.408, 0.025, steel);
      }
    }
    box(g, 0, 0.493, 0.403, 0.405, 0.043, 0.359, 0x6d7070);
    const back = group(g, 0, 0.76, 0.578);
    back.rotation.x = 0.099;
    box(back, 0, -0.034, 0, 0.411, 0.255, 0.036, 0x858886);
    for (const s of sides) box(back, s * 0.147, 0.117, 0, 0.115, 0.071, 0.038, 0x858886);
    box(back, 0, 0.166, 0, 0.39, 0.04, 0.036, 0x858886);
    for (const s of sides) box(g, s * 0.169, 0.611, 0.558, 0.023, 0.225, 0.03, steel);
    for (let i = -2; i <= 2; i++) box(back, i * 0.064, -0.032, 0.02, 0.013, 0.113, 0.004, 0x575b5c);
  } else if (
    [
      'towerPC',
      'birchPC',
      'plainPC',
      'cloudPC',
      'languagePC',
      'designMac',
      'partitionPC',
      'animation',
      'financePC',
    ].includes(id)
  ) {
    const animation = id === 'animation',
      mac = id === 'designMac',
      lab = id === 'languagePC' || id === 'partitionPC';
    box(
      g,
      0,
      0.764,
      0,
      0.883,
      0.051,
      0.574,
      animation ? 0x43494d : mac ? 0xa29787 : id === 'birchPC' ? 0xcf975f : snow
    );
    box(g, 0, 0.49, -0.246, 0.855, 0.471, 0.036, animation ? 0x383940 : 0xa4a5a1);
    for (const s of sides) box(g, s * 0.409, 0.411, 0, 0.045, 0.683, 0.52, animation ? 0x44464a : cream);
    box(g, 0, 0.684, 0.147, 0.744, 0.034, 0.314, steel);
    // Keep the keyboard on the work surface, directly under the seated hands.
    box(g, -0.026, 0.8, 0.164, 0.408, 0.021, 0.142, black);
    box(g, 0.247, 0.815, 0.175, 0.068, 0.033, 0.098, black);
    box(g, -0.039, 0.799, -0.103, 0.253, 0.02, 0.167, steel);
    box(g, -0.039, 0.954, -0.139, 0.065, 0.305, 0.052, mac ? 0xbabfc0 : steel);
    box(g, -0.039, 1.116, -0.116, 0.536, 0.338, 0.043, animation ? 0xece9db : mac ? 0xb4b9ba : black);
    box(g, -0.039, 1.129, -0.092, 0.502, 0.284, 0.008, 0x283d4b);
    box(g, -0.039, 1.169, -0.086, 0.474, 0.167, 0.003, 0x39576a);
    box(g, -0.039, 0.997, -0.085, 0.5, 0.011, 0.003, 0x849199);
    if (!mac) {
      box(g, 0.319, 1.009, -0.064, 0.126, 0.426, 0.336, black);
      box(g, 0.316, 1.149, 0.108, 0.099, 0.024, 0.006, 0x4c5152);
      box(g, 0.34, 1.058, 0.109, 0.014, 0.014, 0.006, 0x70bec5);
    }
    if (id === 'partitionPC') {
      box(g, 0, 1.006, -0.288, 0.871, 0.519, 0.026, 0xb79867);
      box(g, 0.433, 1.015, 0, 0.028, 0.521, 0.558, 0xaba39b);
    } else if (lab) {
      box(g, 0.433, 1.04, 0, 0.022, 0.577, 0.559, 0x91a8b1);
      for (const s of sides) box(g, -0.317 + 0.063 * s, 0.86, 0.184, 0.034, 0.077, 0.063, black);
      box(g, -0.317, 0.906, 0.184, 0.14, 0.016, 0.03, black);
    }
    if (animation) {
      for (const a of sides)
        for (const k of sides) box(g, a * 0.181, 0.262, 0.474 + k * 0.157, 0.025, 0.392, 0.027, steel);
      box(g, 0, 0.47, 0.479, 0.443, 0.062, 0.394, 0x548ac1);
      box(g, 0, 0.734, 0.659, 0.43, 0.519, 0.066, 0x5085bf).rotation.x = 0.124;
    } else {
      rollingChair(g, 0.455, false, false, id === 'birchPC' || id === 'cloudPC');
      if (['birchPC', 'plainPC', 'cloudPC'].includes(id)) {
        box(g, 0.311, 1.226, -0.067, 0.067, 0.006, 0.103, snow);
        box(g, 0.337, 0.818, 0.199, 0.096, 0.035, 0.128, black);
        box(g, -0.041, 0.815, 0.206, 0.396, 0.026, 0.131, black);
        for (let i = -1; i <= 1; i++) box(g, -0.042, 0.831, 0.206 + i * 0.031, 0.362, 0.005, 0.014, 0x414349);
      }
    }
  } else if (id === 'shopChair') rollingChair(g, 0, false, false, true);
  else if (id === 'taskChair' || id === 'whiteChair' || id === 'redTask')
    rollingChair(g, 0, id === 'whiteChair', id === 'redTask');
  else if (id === 'seminarMic') {
    box(g, 0, 0.847, 0, 0.091, 0.036, 0.138, black);
    cyl(g, 0, 0.97, 0.026, 0.009, 0.009, 0.245, black, 6).rotation.x = 0.32;
    box(g, 0, 1.093, 0.074, 0.023, 0.033, 0.049, black);
  } else if (id === 'bluePad') {
    box(g, 0, 0.514, 0, 0.487, 0.069, 0.436, 0x305a80);
    box(g, 0, 0.799, 0.195, 0.471, 0.496, 0.068, 0x3b709b).rotation.x = 0.11;
    box(g, 0, 0.301, 0, 0.102, 0.443, 0.135, black);
    box(g, 0.264, 0.659, 0, 0.043, 0.435, 0.045, steel);
    box(g, 0.167, 0.846, -0.218, 0.277, 0.034, 0.257, cream);
  } else return false;
  return true;
}
function floorFinish(b, w, d, m) {
  flat(b, 0, 0.076, -d / 2, w - 0.212, d - 0.247, m);
}
function consoleDesk(b, x, z, collide) {
  const f = group(b, x, 0, z);
  box(f, 0, 0.603, 0, 0.888, 1.072, 0.581, 0xe0dfda);
  box(f, 0, 0.584, 0.299, 0.425, 0.942, 0.026, 0x66393a);
  box(f, 0, 1.14, 0, 0.946, 0.078, 0.626, snow);
  box(f, 0, 1.269, 0.051, 0.928, 0.068, 0.539, snow).rotation.x = 0.44;
  box(f, 0, 1.319, 0.054, 0.423, 0.024, 0.318, 0x384956).rotation.x = 0.44;
  for (let i = 0; i < 3; i++) box(f, 0.334, 0.81 - 0.045 * i, 0.299, 0.141, 0.017, 0.018, 0x888888);
  for (const s of sides) box(f, s * 0.364, 0.099, 0, 0.121, 0.102, 0.551, steel);
  collide(x, z, 1, 0.67, 1.46);
}
function furnitureRows(ctx) {
  const { b, w, d, front: F, code, add, collide, layout: p } = ctx;
  const { seats, kind, cols, rows } = p;
  const normal = kind === 'campusDesk' || kind === 'oakDesk',
    oak = kind === 'oakDesk';
  const compact = d < 6.5;
  floorFinish(b, w, d, normal ? granite : tiles);
  const teacher = F + (compact ? 0.743 : 1.054);
  if (p.instructor) {
    const x = -w * 0.31;
    const t = group(b, x, 0, teacher, PI);
    box(t, 0, 0.768, 0, 1.493, 0.058, 0.736, snow);
    box(t, 0, 0.435, -0.308, 1.431, 0.644, 0.045, cream);
    for (const s of sides) box(t, s * 0.698, 0.424, 0, 0.05, 0.675, 0.665, cream);
    box(t, 0.395, 1.014, -0.071, 0.169, 0.439, 0.382, black);
    box(t, -0.097, 0.816, -0.085, 0.301, 0.026, 0.206, steel);
    box(t, -0.097, 0.912, -0.094, 0.052, 0.184, 0.061, black);
    box(t, -0.097, 1.126, -0.063, 0.565, 0.353, 0.058, black);
    box(t, -0.097, 1.128, -0.031, 0.538, 0.321, 0.008, 0x354659);
    box(t, -0.128, 0.826, 0.205, 0.438, 0.031, 0.164, black);
    box(t, 0.205, 0.828, 0.206, 0.067, 0.032, 0.113, black);
    collide(x, teacher, 1.501, 0.743, 1.312);
    if (p.printer) {
      const x = w * 0.37;
      box(b, x, 0.443, teacher, 0.849, 0.726, 0.668, 0xbcbdb6);
      box(b, x, 0.831, teacher, 0.894, 0.053, 0.69, snow);
      box(b, x, 1.045, teacher, 0.606, 0.392, 0.483, 0xe7e4d8);
      box(b, x, 1.135, teacher + 0.174, 0.531, 0.116, 0.162, black);
      box(b, x, 1.089, teacher + 0.255, 0.344, 0.023, 0.235, snow);
      box(b, x, 1.254, teacher, 0.642, 0.076, 0.515, steel);
      collide(x, teacher, 0.916, 0.749, 1.31);
    }
  } else {
    consoleDesk(b, -Math.min(w * 0.324, 3.28), teacher, collide);
    if (p.printer) {
      const x = w * 0.337;
      box(b, x, 0.447, teacher, 0.831, 0.727, 0.64, cream);
      box(b, x, 0.958, teacher, 0.676, 0.299, 0.481, steel);
      box(b, x, 0.946, teacher + 0.242, 0.494, 0.093, 0.041, black);
      box(b, x, 0.908, teacher + 0.362, 0.321, 0.021, 0.235, snow);
      collide(x, teacher, 0.882, 0.768, 1.17);
    }
  }
  if (normal) {
    // Narrow movable timber podium and a separate two-tone digital lectern.
    const x = 0.026;
    // Felt eraser, marker tray and the pull cord of the rolled screen.
    const span = Math.min(w * 0.721, 6.62);
    const bottom = 1.858 - Math.min(1.531, span * 0.488) / 2;
    box(b, span * 0.219, bottom + 0.021, F + 0.188, 0.191, 0.042, 0.091, 0x373536);
    box(b, span * 0.219, bottom + 0.057, F + 0.186, 0.197, 0.036, 0.094, 0xb89054);
    if (span > 3.43) {
      box(b, 0, 2.897, F + 0.196, span * 0.518, 0.022, 0.044, black);
      box(b, 0, 2.724, F + 0.21, 0.009, 0.344, 0.011, steel);
      box(b, 0, 2.533, F + 0.21, 0.017, 0.055, 0.023, black);
    }
    box(b, x, 0.629, teacher, 0.681, 1.062, 0.414, 0x94512f);
    box(b, x, 0.662, teacher + 0.21, 0.573, 0.851, 0.023, 0xa7613c);
    for (const y of [0.132, 1.172]) box(b, x, y, teacher, 0.759, 0.072, 0.491, 0x754125);
    box(b, x, 1.264, teacher - 0.021, 0.706, 0.037, 0.453, 0xa45d38).rotation.x = -0.17;
    collide(x, teacher, 0.76, 0.51, 1.32);
    for (const s of sides) {
      const a = s * (w / 2 - 0.57);
      box(b, a, 1.43, F + 0.051, 0.028, 2.488, 0.049, 0xe1e0d8);
      box(b, a, 1.155, F + 0.096, 0.119, 0.19, 0.055, snow);
      box(b, a, 1.155, F + 0.129, 0.061, 0.107, 0.013, 0xbdbcb7);
    }
  } else {
    // Square ventilation cassettes between fluorescent light panels.
    for (const s of sides)
      for (const k of [0.27, 0.77]) {
        const x = s * w * 0.229,
          z = -d * k;
        box(b, x, ctx.story - 0.17, z, 0.674, 0.166, 0.667, 0xc5c5b9);
        for (let j = -3; j <= 3; j++)
          box(b, x, ctx.story - 0.26, z + j * 0.069, 0.481, 0.016, 0.04, 0x555759);
      }
  }
  if (code === '4411B') {
    box(b, 0, 1.972, F + 0.254, w - 0.66, 1.804, 0.046, 0xf3f2ec);
    for (const s of sides) box(b, s * (w * 0.5 - 0.259), 2.09, -d * 0.5, 0.122, 1.978, d - 0.64, 0x3c4247);
  }
  const gap = oak ? 1.22 : w < 7 ? 1.03 : 1.223;
  const extra = normal && w > 9.75 ? 0.72 : 0;
  const cell = oak ? 0.651 : Math.min(normal ? 0.695 : 0.993, (w - gap - 0.57 - extra * 2) / cols);
  const seatWidth = normal ? 0.65 : 0.899;
  const sx = Math.min(1, cell / seatWidth);
  const near = /^2[3458]0[1-467]$/.test(code) ? 1.88 : compact ? 0.868 : 1.19;
  const far = d - (compact ? 1.856 : 2.216);
  const step = Math.min(normal ? 1.18 : 1.39, (far - near) / Math.max(1, rows - 1));
  const sz = Math.min(1, step / (normal ? 0.867 : 1.067));
  const start = far - step * (rows - 1);
  for (let j = 0; j < rows; j++) {
    const z = -start - j * step;
    const n = Math.floor(seats / rows) + (j >= rows - (seats % rows) ? 1 : 0);
    for (const s of sides) {
      const side = Math.floor(n / 2) + (n % 2 && s === (j % 2 ? 1 : -1) ? 1 : 0);
      const split = Math.ceil(cols / 4);
      for (let k = 0; k < side; k++) {
        const x = s * (gap / 2 + cell * (k + 0.5) + (k >= split ? extra : 0));
        add(kind, x, z, 0, 0, sx, sz);
      }
      for (const [from, to] of extra
        ? [
            [0, Math.min(side, split)],
            [split, side],
          ]
        : [[0, side]]) {
        if (to <= from) continue;
        const x = s * (gap / 2 + cell * (from + to) * 0.5 + (from ? extra : 0));
        const width = (to - from) * cell;
        collide(x, z + sz * 0.187, width - 0.03, sz * (normal ? 0.811 : 0.986), normal ? 0.959 : 1.31);
        blob(b, x, z + 0.194, width + 0.74, 1.53 * sz, 0.58, 0.085);
      }
    }
  }
  if (code === '3416' || code === '7704' || code === '7901') {
    for (const s of sides)
      for (let j = 0; j < 2; j++) {
        const x = s * (w / 2 - 0.97 - j * 1.32);
        add('shelf', x, -0.409, PI);
        collide(x, -0.409, 1.265, 0.468, 2.28);
      }
  }
}

function wallPanels(b, w, front, h) {
  box(b, 0, h / 2, front + 0.073, w - 0.23, h - 0.184, 0.117, 0x976b4c);
  for (let i = 0; i < Math.floor(w / 0.79); i++) {
    box(b, (i + 0.5) * 0.79 - w * 0.5, h / 2, front + 0.14, 0.019, h - 0.18, 0.017, 0x775137);
  }
}
function blinds({ b, w, d, code }) {
  for (let i = 0; i < Math.floor(d / 3.13); i++) {
    const z = -1.657 - i * 3.11;
    if (code === '3409' || code === '3401') {
      panel(b, w / 2 - 0.379, 2.032, z, 2.671, 2.102, curtain, -PI / 2);
      box(b, w / 2 - 0.378, 3.129, z, 0.115, 0.091, 2.747, steel);
    } else {
      box(b, w / 2 - 0.345, 2.194, z, 0.027, 1.701, 2.573, 0xe9e6d9);
      box(b, w / 2 - 0.348, 1.34, z, 0.061, 0.04, 2.573, 0xaeaea8);
    }
  }
}
function seminarTable(b, x, z, w, d, color) {
  box(b, x, 0.785, z, w, 0.067, d, color);
  box(b, x, 0.433, z, w - 0.055, 0.625, 0.067, 0x504641);
  for (const s of sides) box(b, x + s * (w / 2 - 0.095), 0.414, z, 0.057, 0.704, d - 0.038, steel);
}
function conference(ctx) {
  const { b, w, d, front: F, code, layout, add, collide } = ctx;
  const dark = code === '3401',
    red = code === '2205';
  floorFinish(b, w, d, red ? tiles : carpet);
  blinds(ctx);
  if (!dark) wallPanels(b, w, F, ctx.story);
  const x = Math.min(w * 0.5 - 1.29, 3.54),
    end = dark ? 1.6 : 1.85;
  const len = Math.min(8.56, d - end - 1.99),
    z = -d + end + len / 2;
  const n = red ? 6 : dark ? 14 : 9,
    top = dark ? 0x553e35 : red ? 0xe0c499 : 0xc89f78;
  for (const s of sides) {
    box(b, x * s, 0.782, z, 0.713, 0.068, len, top);
    box(b, x * s, 0.455, z, 0.095, 0.655, len, 0x624532);
    for (let j = 0; j < n; j++) {
      const zz = z + len * ((j + 0.5) / n - 0.5);
      add(red ? 'redTask' : 'taskChair', (x + 0.611) * s, zz, (s * PI) / 2);
      if (!dark && !red) add('seminarMic', x * s, zz, (s * PI) / 2);
    }
    collide(s * (x + 0.27), z, 1.288, len, 1);
  }
  for (const s of red ? sides : [-1]) {
    const zz = z + s * (len / 2 + 0.342);
    seminarTable(b, 0, zz, x * 2 + 0.712, 0.684, top);
    const m = (layout.seats - 2 * n) / (red ? 2 : 1);
    for (let j = 0; j < m; j++) {
      const xx = ((j + 0.5 - m / 2) * (x * 2 + 0.57)) / m;
      add(red ? 'redTask' : 'taskChair', xx, zz + 0.567 * s, s === 1 ? 0 : PI);
      if (!dark && !red) add('seminarMic', xx, zz, s === 1 ? 0 : PI);
    }
    collide(0, zz + 0.27 * s, x * 2 + 0.71, 1.224, 1);
  }
  if (dark) {
    seminarTable(b, 0, z, 2.014, 0.75, top);
    collide(0, z, 2.06, 0.75, 0.84);
    box(b, 0, 1.888, F + 0.22, 3.383, 1.568, 0.079, 0xeae8dc);
  }
}
function seminar(ctx) {
  const { b, w, d, code, front: F, add, collide } = ctx;
  floorFinish(b, w, d, code === '3601' ? tiles : timber);
  blinds(ctx);
  consoleDesk(b, -w * 0.346, F + 1, collide);
  if (code === '3601') {
    // Opposed chairs around white work tables and spare seats by the wall.
    for (const s of sides) {
      const x = s * 1.53;
      for (let j = 0; j < 4; j++) {
        const z = -1.55 - j * 2.124;
        seminarTable(b, x, z, 1.763, 0.899, snow);
        for (const a of sides)
          for (let k = -1; k <= 1; k++) add('whiteChair', x + k * 0.54, z + a * 0.716, a === 1 ? 0 : PI);
        collide(x, z, 1.799, 1.916, 1.04);
      }
      for (let j = 0; j < 3; j++) add('taskChair', s * 2.879, -2.35 - j * 0.637, (s * PI) / 2);
      collide(s * 2.879, -2.986, 0.55, 1.936, 0.95);
    }
  } else if (code === '3613') {
    for (let j = 0; j < 7; j++) {
      const z = -1.013 - j * 0.953;
      for (const s of sides) {
        const n = s > 0 ? 5 : 4,
          x = s * (0.571 + n * 0.428);
        seminarTable(b, x, z, n * 0.856, 0.491, 0x5b3e30);
        for (let k = 0; k < n; k++) add('whiteChair', s * (0.571 + (k + 0.5) * 0.856), z + 0.437);
        collide(x, z + 0.211, n * 0.856, 0.94, 1);
      }
    }
  } else {
    for (let j = 0; j < 7; j++)
      for (const s of sides) {
        const z = -0.873 - j * 0.769;
        for (let k = 0; k < 7; k++) add('bluePad', s * (0.872 + k * 0.657), z);
        collide(s * 2.843, z, 4.593, 0.715, 1.1);
      }
  }
}
function hall(ctx) {
  const { b, w, d, front: F, layout: p, code, add, collide } = ctx;
  const large = code === '7212',
    wood = code === '3812',
    blue = code === '4201',
    red = code === '3409';
  floorFinish(b, w, d, wood || blue ? timber : carpet);
  blinds(ctx);
  if (large) {
    wallPanels(b, w, F, ctx.story);
    for (const s of sides) {
      for (let j = 0; j < 14; j++)
        cyl(b, s * (4.44 + j * 0.127), 1.87, F + 0.39 + (j % 2) * 0.1, 0.098, 0.098, 3.697, 0x792330, 7);
      for (let j = 0; j < 9; j++)
        box(b, s * (w / 2 - 0.392), 1.79, F + 1.55 + j * 2.17, 0.164, 3.247, 1.947, 0xb88b62);
    }
    box(b, 0, 1.945, F + 0.247, 8.925, 3.656, 0.09, 0x701e29);
    box(b, 0, 2.096, F + 0.33, 5.37, 2.395, 0.078, 0xe9e7dc);
    box(b, 0, 0.155, F + 1.31, 12.75, 0.182, 2.597, 0x724632);
    collide(0, F + 1.31, 12.75, 2.597, 0.25);
  }
  const seat = red ? 'theater' : blue ? 'skySeat' : large ? 'tealSeat' : wood ? 'blackSeat' : 'blueSeat';
  const rowSpace = Math.min(large ? 2.283 : 1.29, (d - (large ? 6.55 : 3.296)) / (p.rows - 1));
  const step = Math.min(wood ? 1.101 : red ? 0.818 : 0.758, (w - 1.698) / p.cols);
  const desk = large || wood;
  for (let j = 0; j < p.rows; j++) {
    const total = Math.floor(p.seats / p.rows) + (j < p.seats % p.rows ? 1 : 0);
    const z = F + (large ? 4.47 : 2.337) + j * rowSpace;
    for (const s of sides) {
      const n = Math.floor(total / 2) + (s > 0 ? total % 2 : 0);
      const cx = s * (0.526 + (n * step) / 2);
      for (let k = 0; k < n; k++) {
        const sweep = large ? Math.max(0, k - 7) * 0.172 : 0;
        const x = s * (0.526 + (k + 0.5) * step);
        add(seat, x, z - sweep, large && k >= 8 ? 0.244 * s : 0, 0, Math.min(1, step / 0.605));
        if (desk) {
          seminarTable(b, x, z - 0.422 - sweep, step - 0.008, 0.422, wood ? 0xd5b076 : 0x99563b);
          if (large) add('seminarMic', x, z - 0.385 - sweep);
        }
      }
      if (large) {
        for (let k = 0; k < n; k++)
          collide(s * (0.526 + (k + 0.5) * step), z - 0.184 - Math.max(0, k - 7) * 0.172, step, 1.04, 1.242);
      } else collide(cx, z - (desk ? 0.179 : 0), n * step, desk ? 1.019 : 0.641, 1.189);
    }
  }
  if (blue || red || wood || code === 'H601') consoleDesk(b, -w * 0.325, F + 0.939, collide);
}
function rhythm({ b, w, d, add, collide }) {
  floorFinish(b, w, d, timber);
  for (let j = 0; j < Math.floor(d / 1.224); j++) {
    box(b, -w / 2 + 0.141, 1.547, -0.76 - j * 1.224, 0.067, 2.825, 1.206, 0x9db1b5);
  }
  for (const h of [0.88, 1.17]) box(b, -w / 2 + 0.519, h, -d / 2, 0.06, 0.06, d - 0.66, 0x654333);
  for (let i = 0; i < 5; i++) box(b, -w / 2 + 0.514, 0.598, -0.971 - i * 1.4, 0.037, 1.16, 0.039, steel);
  collide(-w / 2 + 0.38, -d / 2, 0.47, d - 0.4, 1.23);
  for (let j = 0; j < 13; j++) box(b, w / 2 - 0.338, 0.516, -0.793 - j * 0.498, 0.448, 0.831, 0.49, 0x936a48);
  collide(w / 2 - 0.338, -d / 2, 0.49, d - 0.8, 0.98);
}
export function fitClassroom(ctx) {
  const kind = ctx.layout.kind;
  if (kind === 'reading') readingHall(ctx);
  else if (kind === 'statistics') statisticsLab(ctx);
  else if (kind === 'workshop') workshop(ctx);
  else if (kind === 'retail') retailLab(ctx);
  else if (kind === 'hall') hall(ctx);
  else if (kind === 'conference') conference(ctx);
  else if (kind === 'seminar') seminar(ctx);
  else if (kind === 'rhythm') rhythm(ctx);
  else furnitureRows(ctx);
}

function readingHall({ b, w, d, add, collide, story, front: F }) {
  floorFinish(b, w, d, granite);
  // Two banks of long wooden tables with a central cross aisle, 10 seats on each side.
  for (const s of sides) {
    for (let k = 0; k < 5; k++) {
      const x = s * [2.52, 6.36, 11.86, 15.1, 18.35][k];
      for (const z of [-3.79, -10.31]) {
        box(b, x, 0.774, z, 1.128, 0.063, 5.518, 0xd2b281);
        box(b, x, 0.438, z, 0.054, 0.629, 5.464, 0xae7b48);
        for (const a of [-2.696, 0, 2.696]) box(b, x, 0.41, z + a, 1.117, 0.687, 0.059, 0xb98b58);
        for (const side of sides)
          for (let j = 0; j < 10; j++) {
            add('readingChair', x + side * 0.809, z + (j - 4.5) * 0.55, (side * PI) / 2);
          }
        collide(x, z, 2.046, 5.52, 1.024);
        blob(b, x, z, 2.786, 6.05, 0.43, 0.086);
      }
    }
    for (const at of [4.44, 13.48]) {
      box(b, s * at, story / 2, -d / 2, 0.709, story, 0.709, 0x765545);
      box(b, s * at, 0.148, -d / 2, 0.739, 0.168, 0.739, 0x433a33);
      collide(s * at, -d / 2, 0.736, 0.736);
    }
    for (let i = 0; i < 6; i++) {
      const x = s * (1.75 + i * 3.211);
      box(b, x, 1.945, F + 0.028, 2.938, 1.932, 0.051, 0x687b7d);
      for (let j = 0; j < 3; j++) box(b, x + (j - 1) * 0.954, 1.94, F + 0.062, 0.904, 1.787, 0.016, 0xb5c4bc);
      box(b, x, 2.637, F + 0.13, 2.957, 0.513, 0.122, 0xeee8da);
      box(b, x, 2.375, F + 0.136, 2.986, 0.039, 0.136, 0xb9a681);
    }
  }
}
function statisticsLab({ b, w, d, add, collide, front: F }) {
  floorFinish(b, w, d, tiles);
  consoleDesk(b, -2.89, F + 0.985, collide);
  for (const side of sides) {
    const x = side * 2.592,
      z = -4.27;
    box(b, x, 0.774, z, 1.188, 0.053, 4.387, snow);
    for (const off of [-2.136, 0, 2.136]) box(b, x, 0.421, z + off, 1.119, 0.681, 0.058, 0xc0c1bb);
    for (const s of sides)
      for (let j = 0; j < 5; j++) add('statsPC', x + s * 0.294, z + 0.869 * (j - 2), (s * PI) / 2);
    collide(x, z, 2.151, 4.397, 1.255);
    blob(b, x, z, 3.11, 5.35, 0.515, 0.086);
  }
}

function retailLab(ctx) {
  const { b, w, d, front: F, code, add, collide, sign } = ctx;
  const shop = code === '6702';
  floorFinish(b, w, d, tiles);
  if (!shop) blinds(ctx);
  box(b, 0, 1.72, F + 0.075, w - 0.31, 3.278, 0.112, shop ? 0xe6c5ae : 0xe2e0db);
  if (shop) {
    sign(b, 0.14, 2.867, F + 0.162, 1.703, 0.437, '智能結帳', '#b34928', '#ffd787');
    for (const s of sides) {
      sign(
        b,
        3.07 * s,
        2.838,
        F + 0.162,
        1.35,
        0.38,
        s === 1 ? '智能貨架' : '智能櫥窗',
        '#af4f31',
        '#ffd584'
      );
      const rack = group(b, s * 3.012, 0, F + 0.167);
      box(rack, 0, 1.731, 0, 4.08, 1.866, 0.051, 0x644432);
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 24; i++) {
          const h = 0.26 + ((i + j * 12) % 3) * 0.045;
          box(
            rack,
            (i - 11.5) * 0.164,
            1.012 + j * 0.412,
            0.059,
            0.135,
            h,
            0.032,
            [0x79b5bf, 0xe6c171, 0x80a4d6, 0xc56961, 0x99ae78][(j + Math.floor(i / 5)) % 5]
          );
        }
      }
    }
    box(b, -0.66, 0.6, F + 0.459, 8.647, 1.086, 0.627, 0xb69c8a);
    box(b, -0.66, 1.139, F + 0.459, 8.709, 0.054, 0.661, 0x563b32);
    collide(-0.66, F + 0.459, 8.709, 0.669, 1.28);
    for (const x of [-1.46, 1.134, 1.887, 2.64]) {
      box(b, x, 1.435, F + 0.535, 0.053, 0.569, 0.057, black);
      box(b, x, 1.64, F + 0.533, 0.729, 0.442, 0.045, black);
      box(b, x, 1.64, F + 0.562, 0.693, 0.403, 0.009, 0x313e44);
    }
    box(b, 3.381, 1.529, F + 0.482, 0.431, 0.724, 0.326, snow);
    box(b, 3.381, 1.646, F + 0.65, 0.352, 0.269, 0.028, black);
  } else {
    sign(b, 0, 2.883, F + 0.156, 6.051, 0.52, '智 慧 流 通 與 運 輸 研 究 室', '#ddddd8', '#192235');
    sign(
      b,
      0,
      2.442,
      F + 0.157,
      5.69,
      0.241,
      'Intelligent Distribution and Transportation Research Room',
      '#ddddd8',
      '#1c3551'
    );
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.055;
      box(b, x, 1.673, F + 0.136, 1.04, 1.1, 0.044, 0x6a777f);
      for (let k = 0; k < 4; k++)
        box(
          b,
          x - 0.358 + (k % 2) * 0.46,
          1.42 + 0.47 * Math.floor(k / 2),
          F + 0.166,
          0.41,
          0.365,
          0.035,
          k % 3 === 0 ? 0x9a7e5e : 0xbda887
        );
    }
    for (const s of sides) {
      const fan = group(b, s * 2.93, 3.116, -4.09);
      cyl(fan, 0, 0.247, 0, 0.025, 0.025, 0.651, steel);
      cyl(fan, 0, 0, 0, 0.172, 0.172, 0.134, 0x73523a);
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2 + 0.34;
        box(fan, Math.sin(a) * 0.472, 0, Math.cos(a) * 0.472, 0.164, 0.037, 0.664, 0x73523a, a);
      }
    }
    for (let j = 0; j < 6; j++) add('towerPC', -4.935, -1.245 - j * 0.98, PI / 2);
    collide(-4.743, -3.692, 1.187, 5.986, 1.42);
    box(b, -3.89, 1.007, -3.731, 0.055, 0.497, 5.546, 0xd58445);
  }
  for (let j = 0; j < 4; j++) {
    const z = -1.387 - 1.32 * j;
    for (const s of sides) {
      const cols = s < 0 && !shop ? 3 : 4,
        x = s * (0.754 + cols * 0.448);
      box(b, x, 0.781, z, 0.896 * cols, 0.064, 0.596, 0xb78b52);
      box(b, x, 0.827, z, 0.895 * cols, 0.026, 0.6, 0xa7b3b0);
      box(b, x, 0.548, z - 0.226, 0.889 * cols, 0.431, 0.04, 0xa3a8a9);
      for (const a of sides) box(b, x + a * (cols * 0.448 - 0.061), 0.433, z, 0.061, 0.675, 0.508, steel);
      for (let i = 0; i < cols; i++) {
        const xx = s * (1.202 + i * 0.896);
        for (let k = 0; k < 4; k++)
          box(b, xx + (k % 2 ? 0.12 : -0.12), 0.397 + 0.09 * k, z - 0.201, 0.178, 0.013, 0.015, steel);
        add(shop ? 'shopChair' : 'taskChair', xx, z + 0.528);
      }
      collide(x, z + 0.196, 0.896 * cols, 1.14, 1.033);
    }
  }
}
function workshop(ctx) {
  const { b, w, d, front: F, code, add, collide } = ctx;
  const display = code === '4418' || code === '4511';
  floorFinish(b, w, d, display ? timber : tiles);
  const tableCount = Math.max(1, Math.floor((d - 2.3) / 1.87));
  for (const s of sides) {
    const x = s * w * 0.261;
    for (let j = 0; j < tableCount; j++) {
      const z = -1.528 - j * 1.804,
        width = Math.min(3.157, w * 0.5 - 1.16);
      if (display) {
        box(b, x, 0.535, z, width * 0.627, 0.964, 0.712, 0xf8f5ed);
        for (const a of sides)
          box(b, x + a * 0.191, 1.207, z, 0.263, 0.387, 0.311, a < 0 ? 0x96704f : 0xddd1be, 0.13 * a);
        collide(x, z, width * 0.627, 0.736, 1.58);
      } else {
        seminarTable(b, x, z, width, 0.93, 0xd6ba91);
        for (const a of width > 2 ? sides : [0]) {
          const xx = x + a * width * 0.245;
          add('taskChair', xx, z + 0.657);
          box(b, xx, 0.83, z, 0.68, 0.023, 0.501, 0x486f62);
          box(b, xx, 0.845, z, 0.419, 0.007, 0.277, 0xefeee6, 0.124);
          box(b, xx - 0.253, 0.851, z, 0.034, 0.012, 0.393, 0xcdc7a7, -0.137);
          box(b, xx + 0.254, 0.852, z, 0.015, 0.014, 0.175, black, 0.313);
        }
        collide(x, z + 0.212, width, 1.377, 1);
      }
    }
    if (!display) {
      for (let k = 0; k < 4; k++) {
        box(
          b,
          s * (w / 2 - 0.19),
          1.913,
          -1.553 - k * 0.881,
          0.042,
          0.742,
          0.526,
          [0xad6953, 0x456572, 0xd29c4d, 0x58725b][k]
        );
        box(b, s * (w / 2 - 0.159), 1.749, -1.553 - k * 0.881, 0.023, 0.232, 0.417, 0xeee2cb);
      }
    }
  }
}
