// Street-facing elevations opposite the Sanmin gate. Local +Z points towards campus.
// Dimensions are photo estimates. All shop art is newly lettered for the model.
import { PI, TAU, box, canvas, cyl, font, grain, group, label, mat, panel, tile, withSeed } from './kit.js';
const trim = 0xc3bbaa,
  steel = 0x464746,
  black = 0x2e3237;
const enamel = withSeed(116, () => mat(0xf7f5ee, { map: tile('#c5bcae', '#5d544666', 38, 6, 30) }));

// A light streak, grime at the seal and a soft reflection of the roofline.
// Share one overlay across the tinted panes instead of adding per-store lights.
const sheen = withSeed(614, () =>
  mat(0xffffff, {
    transparent: true,
    depthWrite: false,
    map: canvas(512, 192, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#141e22ad');
      sky.addColorStop(0.19, '#b2d5da55');
      sky.addColorStop(0.62, '#8ca7a741');
      sky.addColorStop(1, '#241e1b27');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2b302e53';
      for (let j = 0; j < 9; j++) c.fillRect(j * 61, 92 + Math.sin(j * 1.92) * 24, 61, 139);
      for (let j = 0; j < 64; j++) {
        c.fillStyle = j % 2 ? '#dccdaf24' : '#41535238';
        c.fillRect(6 * j + 31, 158 - 6 * Math.sin(j), 2, 46);
      }
      for (const x of [82, 181, 381]) {
        c.fillStyle = '#faf9e954';
        c.fillRect(x, 64, 24, 3);
      }
      grain(c, w, h, 12);
    }),
  })
);
function windows(b, w, y, h, n, shade, depth = 0.14) {
  box(b, 0, y, depth - 0.09, w, h, 0.12, 0x252727);
  for (let i = 0; i < n; i++) {
    const x = ((i - (n - 1) / 2) * w) / n;
    box(b, x, y, depth, w / n - 0.047, h - 0.12, 0.088, shade[i % shade.length]);
    box(b, x - w / (2 * n), y, depth + 0.061, 0.042, h, 0.099, steel);
    box(b, x, y + h * 0.299, depth + 0.051, w / n, 0.04, 0.046, 0x72736f);
  }
  panel(b, 0, y, depth + 0.046, w - 0.017, h - 0.07, sheen);
  for (const s of [-1, 1])
    box(b, 0, y + s * h * 0.5, depth + 0.058, w + 0.075, 0.09, 0.355, s === 1 ? steel : trim);
}

// Narrow strip of reflective glazing above the cut corner of No.112.
export function cornerTower(corners, { marquee, blade }) {
  const [[front, fw], [corner, cw], [side, sw]] = corners;
  // Seams close at the two 45-degree mitres.
  for (const [wall, w, edge] of [
    [front, fw, -1],
    [corner, cw, 0],
    [side, sw, 1],
  ]) {
    const span = edge ? Math.min(6.5, w * 0.448) : w + 0.55;
    const c = group(wall, edge * (w - span) * 0.5, 0, 0.4);
    box(c, 0, 7.763, 0, span, 6.74, 0.31, black);
    const n = edge ? 10 : 8;
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < n; k++) {
        const x = ((k + 0.5) / n - 0.5) * span;
        box(
          c,
          x,
          5.537 + 2.216 * j,
          0.162,
          span / n - 0.011,
          2.191,
          0.089,
          [0x242329, 0x757779, 0x414047, 0x909294, 0x303034][(k + j) % 5]
        );
      }
    }
    box(c, 0, 4.391, 0.142, span, 0.081, 0.467, 0x232327);
    if (edge) box(c, edge * (span / 2 - 0.224), 25.57, 0.123, 0.537, 28.99, 0.277, enamel);
  }
  for (const s of [-1, 1]) {
    box(corner, s * (cw * 0.5 - 0.211), 25.63, 0.281, 0.788, 29.03, 0.599, enamel);
    box(corner, s * (cw * 0.5 - 0.59), 25.63, 0.592, 0.061, 29.08, 0.09, 0x655b52);
  }
  const glass = [0x293744, 0x303d4e, 0x2b3745, 0x384355];
  for (let j = 0; j < 9; j++) {
    windows(corner, cw - 1.135, 12.715 + j * 3.236, 3.213, 5, j % 2 ? glass : glass.slice().reverse(), 0.19);
  }
  marquee(
    corner,
    0,
    12.702,
    0.706,
    cw + 0.462,
    2.184,
    '聯成電腦',
    '#efd693',
    '#253243',
    '台中三民分校    5F'
  );
  marquee(front, -fw * 0.5 + 1.269, 12.702, 0.733, 2.55, 2.184, '聯成', '#f3e1ac', '#284247', '電腦教育');
  blade(side, sw / 2 - 0.912, 12.42, '聯成電腦', '#ce7134', '#fff4ce', 1.077, 4.12);
  marquee(corner, 0, 7.332, 0.697, 3.78, 1.537, 'OB 嚴選', '#282a30', '#f2e8da', 'O B   D E S I G N');
  marquee(corner, 0, 3.735, 0.39, cw + 0.046, 1.302, '穗　雞 蛋 糕', '#37353a', '#fff0d5');

  for (let j = 0; j < 5; j++) panel(front, -fw * 0.5 + 0.759 + j * 1.099, 8.823, 0.674, 1.042, 1.679, sheen);
  box(front, fw * 0.5 - 3.388, 7.46, 0.51, 6.517, 6.941, 0.616, 0xd5d4d1);
  box(front, fw * 0.5 - 3.388, 8.672, 0.836, 5.37, 3.641, 0.073, 0xbf2929);
  panel(front, fw * 0.5 - 3.371, 8.65, 0.888, 4.247, 1.91, label('new balance', '#bd2c2d', '#fff4ed', 2.217));
  windows(group(front, fw * 0.5 - 3.388, 0, 0.808), 5.139, 5.604, 1.606, 4, [0x27282c, 0x43474a]);
}

// No.114 turns into Yucai on a bevel. The turquoise panel follows the fold
// above a white window ribbon. The stall sits behind the walking line.
export function snackCorner(b, w, { marquee, dusk, glassSet }) {
  const edge = w * 0.5,
    cut = 3.991,
    depth = 16.914;
  box(b, -cut / 2, 9.584, -depth / 2, w - cut, 12.842, depth, 0x9b9382);
  box(b, edge - cut / 2, 9.584, -(depth + cut) / 2, cut, 12.842, depth - cut, 0xb4a595);
  const turquoise = dusk(
    canvas(880, 388, (c, width, height) => {
      c.fillStyle = '#5896a4';
      c.fillRect(0, 0, width, height);
      for (let k = 0; k < width; k += 8) {
        c.fillStyle = k % 16 ? '#27485236' : '#e3efeb19';
        c.fillRect(k, 0, 3, height);
      }
      c.fillStyle = '#de704f';
      c.beginPath();
      c.ellipse(327, 363, 268, 316, -0.413, 0, TAU);
      c.fill();
      c.fillStyle = '#1e3033';
      c.font = 'bold 46px Arial';
      c.fillText('MY NAME IS', 531, 191);
      c.font = 'bold 60px Arial';
      c.fillText('HUHU', 576, 254);
      c.font = 'bold 83px Arial';

      for (let j = 0; j < 2; j++) {
        c.beginPath();
        c.ellipse(387 + j * 32, 251, 0.71 * 12, 14, -0.24, 0, TAU);
        c.fill();
      }
      grain(c, width, height, 14);
    })
  );
  const faces = [
    [group(b, -cut / 2, 0, 0), w - cut],
    [group(b, edge - cut / 2, 0, -cut / 2, PI / 4), cut * Math.SQRT2],
    [group(b, edge, 0, -cut / 2 - 5.109, PI / 2), 10.218 - cut],
  ];
  for (const [i, [f, width]] of faces.entries()) {
    box(f, 0, 9.553, -0.074, width + 0.036, 12.816, 0.169, 0xb7af9d);
    for (let j = 0; j < 2; j++) panel(f, 0, 14.84 - j * 2.91, 0.025, width - 0.271, 1.748, glassSet[j]);
    windows(f, width - 0.116, 5.078, 1.509, 4, [0x7f8681, 0x596369, 0x775857, 0x696b6a]);
    marquee(
      f,
      0,
      3.728,
      0.212,
      width + 0.125,
      1.183,
      ['魚刺人雞蛋糕', '魚 刺 人', '台中科大店'][i],
      '#f2efea',
      '#353134',
      i === 0 ? 'EGG CAKE' : ''
    );
    box(f, 0, 6.698, 0.185, width + 0.163, 1.662, 0.403, i === 0 ? 0xe68163 : 0xeae6de);
    panel(
      f,
      0,
      6.683,
      0.397,
      width - 0.371,
      1.125,
      label(
        i === 0 ? 'HUN 混    2F' : 'HUN',
        i === 0 ? '#e68163' : '#eae6de',
        i === 0 ? '#2c373a' : '#be643b',
        width / 1.14
      )
    );
    box(f, 0, 10.154, 0.121, width + 0.137, 5.31, 0.238, 0x496c72);
    panel(
      f,
      0,
      10.154,
      0.248,
      width + 0.132,
      5.302,
      i === 1
        ? turquoise
        : label(i === 0 ? 'HUN' : '混', '#5896a4', '#25383f', width / 5.31, { scale: 0.243 })
    );
    for (const s of [-1, 1]) {
      box(f, s * width * 0.289, 7.584, 0.597, 0.044, 0.056, 1.031, steel);
      box(f, s * width * 0.289, 7.669, 1.136, 0.561, 0.088, 0.32, black).rotation.x = 0.429;
    }
  }
  const wing = group(b, edge, 0, -13.51, PI / 2);
  for (let j = 0; j < 3; j++) {
    const y = 6.27 + j * 3.42;
    panel(wing, 0, y, 0.036, 5.916, 1.949, glassSet[j]);
    box(wing, 0, y - 0.994, 0.24, 6.412, 0.112, 0.539, steel);
    box(wing, 2.163, y - 0.626, 0.366, 0.903, 0.714, 0.481, 0xb5b2a2);
    cyl(wing, 2.059, y - 0.61, 0.606, 0.264, 0.264, 0.035, steel, 16).rotation.x = PI / 2;
  }
  for (const i of [0, 1]) {
    const y = 2.618 - i * 0.793;
    box(b, -2.436, y, 0.052, 0.962, 0.696, 0.526, 0xc2bcae);
    cyl(b, -2.557, y, 0.328, 0.268, 0.268, 0.041, steel, 16).rotation.x = PI / 2;
    for (let k = -2; k <= 2; k++) box(b, -2.557 + 0.074 * k, y, 0.358, 0.016, 0.45, 0.013, 0xb8b6a9);
  }
  const stall = group(b, 0.641, 0, -3.582);
  box(stall, 0, 0.535, 0, 3.931, 0.962, 0.758, 0x77604c);
  box(stall, 0, 1.019, 0, 4, 0.099, 0.804, 0xa6a9a1);
  for (let j = -2; j <= 2; j++) {
    box(stall, j * 0.664, 1.138, 0.024, 0.584, 0.161, 0.482, j % 2 ? black : 0x786052);
    for (let k = 0; k < 3; k++)
      cyl(stall, j * 0.664 + (k - 1) * 0.173, 1.238, 0.052, 0.076, 0.071, 0.063, 0xe4b367, 7);
  }
  for (const s of [-1, 1]) box(stall, s * 1.896, 1.884, 0.161, 0.047, 1.748, 0.058, steel);
  box(stall, 0, 2.609, 0.239, 4.227, 0.091, 1.382, 0x3b3633).rotation.x = 0.136;
  marquee(stall, 0, 2.293, 0.458, 3.854, 0.503, '魚刺人　雞蛋糕', '#2b2624', '#fff4ce');
}

export function upperShops(b, w, h, pitch, levels, index, { ac, marquee, blade, dusk, glassSet }) {
  const clinic = index === 17,
    corner = index === 20,
    billboard = index === 18;
  // The clinic has continuous recessed green windows and broad tiled spandrels.
  const dark = [0x70827f, 0x708690, 0x8d9289, 0x849999];
  for (let j = 1; j < levels; j++) {
    const y = 2.673 + j * pitch;
    if (clinic || corner) {
      const width = w - (corner ? 1.812 : 0.838);
      const ribbon = group(b, corner ? 0.49 : 0, 0, 0);
      windows(
        ribbon,
        width,
        y,
        corner ? 2.358 : 1.945,
        corner ? 6 : 9,
        corner ? [0x2d3637, 0x42433c, 0x54504b] : dark
      );
      box(
        b,
        0,
        y + pitch * 0.5,
        0.177,
        w - 0.394,
        pitch - (corner ? 2.24 : 1.855),
        0.61,
        corner ? 0x8b8071 : enamel
      );
      box(b, 0, y + 1.023, 0.446, w - 0.389, 0.08, 0.235, 0x847d74);
      if (corner) {
        ac(b, -w * 0.5 + 0.836, y - 0.53, 0.416);
        for (let k = -1; k <= 1; k++)
          box(b, -w * 0.5 + 0.902 + k * 0.271, y + 0.381, 0.326, 0.14, 1.024, 0.168, steel);
        if (j === 2 || j === 3)
          box(b, 0.55, y + 0.845, 0.69, width, 0.072, 1.035, 0x325555).rotation.x = 0.25;
      } else {
        box(b, 0, y - 0.943, 0.437, width + 0.25, 0.081, 0.175, trim);
        for (let k = -1; k <= 1; k++)
          box(b, k * width * 0.301, y - 1.607, 0.5, 0.063, 0.948, 0.038, 0x9f9786);
      }
    } else {
      const frame = w - (billboard ? 1.17 : 0.61);
      const x = billboard ? 0.276 : 0;
      panel(b, x, y, 0.092, frame, 2.181, glassSet[(j + index) % 4]);
      box(b, x, y + 1.145, 0.268, frame + 0.126, 0.155, 0.777, 0xa59c89);
      box(b, x, y - 1.11, 0.343, frame + 0.166, 0.149, 0.889, trim);
      if (j === 2 || billboard) {
        box(b, x, y + 0.961, 0.698, frame, 0.113, 1.375, billboard ? 0x255552 : 0x64635f).rotation.x = 0.297;
        for (let k = 0; k < frame - 0.04; k += 0.227)
          box(b, x - frame / 2 + k, y - 0.73, 0.78, 0.02, 0.762, 0.022, trim);
        box(b, x, y - 0.36, 0.78, frame, 0.048, 0.06, trim);
      }
      if (j > 1 || !billboard) ac(b, -w * 0.5 + 0.895, y - 0.755, 0.487);
      if (j === 3 && billboard) ac(b, 1.63, y - 0.755, 0.498);
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (w * 0.5 - 0.277);
    box(b, x, (h + 3.26) / 2, 0.231, 0.359, h - 3.26, 0.536, clinic ? enamel : 0x918979);
    cyl(b, x + s * 0.078, (h + 3.48) / 2, 0.545, 0.046, 0.062, h - 3.48, 0x65655e, 6);
  }
  box(b, 0, h, 0.271, w, 0.196, 0.883, trim);
  box(b, 0, h + 0.77, -4.38, w * 0.712, 1.538, 5.94, 0x928b7d);
  for (let k = 0; k < 2; k++) box(b, 0, h + 0.18 + k * 0.428, -0.014, w, 0.049, 0.065, steel);
  for (let k = 0; k < w; k += 1.05) box(b, k - w / 2 + 0.1, h + 0.34, -0.014, 0.037, 0.72, 0.037, steel);
  if (corner || billboard) {
    for (let j = 0; j < 2; j++) {
      cyl(
        b,
        -w * 0.5 + 0.558 + j * 0.059,
        (h + 4.62) * 0.5,
        0.539,
        0.018,
        0.021,
        h - 4.62,
        j ? 0x362f28 : 0x817973,
        5
      );
    }
    for (let j = 0; j < 3; j++)
      box(b, -w * 0.5 + 0.593, 7.99 + 3.11 * j, 0.536, 0.366, 0.066, 0.07, 0x7a7770);
  }
  if (clinic) {
    for (const t of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        cyl(b, t * (w * 0.5 - 0.456), 5.765 + 3.043 * j, 0.635, 0.264, 0.264, 0.089, steel, 14).rotation.x =
          PI / 2;
    }
    ac(b, 2.882, 5.149, 0.634);
    box(b, 0, 4.896, 0.74, 4.232, 0.589, 0.273, 0x1d2021);
    for (let j = 0; j < 15; j++) box(b, (j - 7) * 0.254, 4.91, 0.889, 0.159, 0.036, 0.02, 0x4c9365);
    for (let j = 0; j < 2; j++) {
      const y = 9.115 + j * 3.162;
      for (let k = 0; k < 4; k++) box(b, 2.823 + k * 0.155, y, 0.323, 0.044, 1.852, 0.073, 0xb5b3a4);
    }
    marquee(
      b,
      0,
      6.977,
      0.778,
      w - 0.433,
      1.948,
      '弘達牙醫診所',
      '#1a4580',
      '#fffef2',
      'HONG DA     DENTAL CLINIC',
      true
    );
    blade(b, -w * 0.431, 8.385, '弘達牙醫', '#1a4580', '#f6f3ed', 1.215, 4.122);
    for (let i = 0; i < 3; i++) box(b, 0, 4.769 + i * 0.095, 0.65, w - 0.317, 0.032, 0.054, black);
  } else if (billboard) {
    box(b, 0, 5.781, 1.294, w - 0.078, 4.782, 0.25, 0xe6e6e3);
    panel(
      b,
      w * 0.105,
      5.551,
      1.425,
      w * 0.59,
      1.24,
      label('H A R P E R', null, '#3e3937', 3.29, {
        scale: 0.42,
        sub: 'A good day begins with you',
        glow: 0.12,
      })
    );
    blade(b, -w * 0.449, 6.18, 'HARPER', '#eeeae4', '#454446', 1.006, 4.395);
    for (let j = 0; j < 3; j++) ac(b, -w * 0.36 + 1.128 * j, 10.254, 0.639);
  }
}

export function market(b, w, { dusk, marquee }) {
  const badge = dusk(
    canvas(256, 256, (c, w, h) => {
      c.fillStyle = '#106550';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fcf9e8';
      c.fillRect(15, 15, w - 30, h - 30);
      c.fillStyle = '#d84b2f';
      c.font = 'italic 1000 228px Arial';
      c.fillText('7', 51, 213);
      c.fillStyle = '#e68735';
      c.fillRect(55, 44, 125, 25);
      c.fillStyle = '#fcf9e8';
      c.fillRect(19, 107, 218, 42);
      c.fillStyle = '#166a4a';
      c.font = '900 36px Arial';
      c.textAlign = 'center';
      c.fillText('ELEVEN', 128, 141);
    })
  );
  const x = -w * 0.413;
  for (const s of [-1, 1]) {
    box(b, x, 5.034 + s * 0.398, 1.02, 0.071, 0.08, 1.025, black);
    panel(b, x + 0.124 * s, 5.034, 1.59, 1.328, 1.328, badge, (s * PI) / 2);
  }
  box(b, x, 5.034, 1.59, 0.241, 1.35, 1.35, 0x186044);
  panel(b, 0.355, 3.736, 0.668, 1.193, 1.193, badge);
  const edge = w * 0.5 - 0.487;
  box(b, edge, 1.55, 0.055, 0.933, 2.98, 0.264, 0x483b31);
  for (let k = 0; k < 28; k++) box(b, edge, 0.171 + k * 0.104, 0.222, 0.964, 0.068, 0.112, 0xb88a55);
  for (let i = 0; i < 11; i++) box(b, 0, 2.955, -0.478 - i * 0.303, w - 0.582, 0.028, 0.034, 0x918e82);
  marquee(b, -w * 0.285, 2.721, 0.279, w * 0.39, 0.479, 'CITY   CAFE', '#20629b', '#fff4cd');
  for (let i = 0; i < 2; i++) {
    const bnr = group(b, -2.855 + i * 5.779, 0, -3.857);
    box(bnr, 0, 1.831, 0, 1.21, 1.372, 0.057, 0xf3edd1);
    panel(
      bnr,
      0,
      2.178,
      0.037,
      1.151,
      0.547,
      label(i ? '鮮 食' : '現 磨', '#a53420', '#fff8da', 2, { width: 256 })
    );
    for (let j = 0; j < 3; j++) {
      box(
        bnr,
        (j - 1) * 0.35,
        1.519,
        0.044,
        0.238,
        0.441,
        0.034,
        [0xa47350, 0x396764, 0xd0a772][(j + i) % 3]
      );
      box(bnr, (j - 1) * 0.35, 1.753, 0.058, 0.266, 0.047, 0.05, 0xffffff);
    }
  }
  // Roadside yellow crossing sign beside the slatted end column.
  const sign = mat(0xffffff, {
    alphaTest: 0.5,
    map: canvas(256, 220, (c, w, h) => {
      c.strokeStyle = '#a3332d';
      c.fillStyle = '#fade36';
      c.lineJoin = 'round';
      c.lineWidth = 18;
      c.beginPath();
      c.moveTo(128, 12);
      c.lineTo(244, 207);
      c.lineTo(12, 207);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = c.fillStyle = '#2c2e2f';
      c.beginPath();
      c.arc(134, 87, 13, 0, TAU);
      c.fill();
      c.lineWidth = 12;
      c.lineCap = 'round';
      for (const [x, y, a, b] of [
        [129, 108, 117, 141],
        [117, 141, 91, 176],
        [117, 141, 151, 175],
        [128, 111, 99, 125],
        [128, 111, 154, 132],
      ]) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      }
    }),
  });
  const post = group(b, w * 0.5 - 0.305, 0, 1.293, -0.15);
  cyl(post, 0, 1.581, 0, 0.031, 0.046, 3.054, 0x8f9290, 8);
  for (const s of [-1, 1]) panel(post, 0, 2.931, s * 0.047, 0.893, 0.769, sign, s === 1 ? 0 : PI);
  marquee(post, 0, 2.391, 0, 0.958, 0.234, '當 心 行 人', '#fffde8', '#232526');
}
