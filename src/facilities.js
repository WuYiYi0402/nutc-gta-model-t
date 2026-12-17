import { fitLab } from './labs.js';
// Fixtures indexed by published room name or department inventory. Dimensions in metres.
import { box, cyl, panel, flat, mat, tile, PI, group, blob, canvas } from './kit.js';
import { lights } from './scenery.js';
const sides = [-1, 1],
  H = PI / 2;
const ink = 0x292e31,
  steel = 0x686b6f,
  paper = 0xeeeae0,
  birch = 0xe0bc89;
const timber = mat(0xffffff, { map: tile('#c99e72', '#91745a91', 7, 40, 10, true) });
const gray = mat(0xffffff, { map: tile('#c8c8c2', '#6c767954', 12, 10, 6) });
const wallPaper = mat(0xffffff, {
  map: canvas(384, 256, (c, w, h) => {
    c.fillStyle = '#eadcd1';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 10; k++) {
        c.save();
        c.translate(k * 38.4 + (j % 2) * 14 + 7, j * 32 + 13);
        c.rotate(j * 1.25 + k * 0.8);
        for (let a = 0; a < 5; a++) {
          c.rotate(PI * 0.4);
          c.fillStyle = '#b4898069';
          c.fillRect(0, 1, 2, 4);
        }
        c.restore();
      }
  }),
});
wallPaper.map.repeat.set(2, 1);
function desk(g, x, z, w, d, c, h = 0.77) {
  box(g, x, h, z, w, 0.052, d, c);
  for (const a of sides)
    for (const b of sides)
      box(g, x + a * (w / 2 - 0.09), h * 0.5, z + b * (d / 2 - 0.086), 0.044, h - 0.04, 0.047, steel);
}
function monitor(g, x, z, trim = ink) {
  box(g, x, 0.812, z, 0.27, 0.026, 0.18, steel);
  box(g, x, 0.96, z - 0.034, 0.055, 0.305, 0.067, trim);
  box(g, x, 1.135, z, 0.557, 0.346, 0.052, trim);
  box(g, x, 1.14, z + 0.028, 0.525, 0.312, 0.007, 0x20282c);
  box(g, x - 0.023, 0.809, z + 0.258, 0.391, 0.022, 0.128, ink);
  box(g, x + 0.254, 0.812, z + 0.274, 0.055, 0.032, 0.078, steel);
}
function chair(g, x, z, a, tone) {
  const u = group(g, x, 0, z, a);
  box(u, 0, 0.48, 0, 0.422, 0.055, 0.403, tone);
  box(u, 0, 0.728, 0.206, 0.43, 0.37, 0.038, tone).rotation.x = 0.1;
  for (const s of sides) for (const t of sides) box(u, s * 0.175, 0.266, t * 0.156, 0.024, 0.4, 0.026, steel);
}
function sofa(g, x, z, a, tone, width = 2) {
  const u = group(g, x, 0, z, a);
  box(u, 0, 0.29, 0, width, 0.31, 0.834, tone);
  box(u, 0, 0.663, 0.35, width, 0.563, 0.21, tone).rotation.x = 0.109;
  for (const s of sides) {
    box(u, s * (width * 0.5 - 0.086), 0.49, 0, 0.174, 0.365, 0.838, tone);
    box(u, s * (width - 0.36) * 0.25, 0.498, -0.069, (width - 0.401) * 0.5, 0.145, 0.586, tone);
    for (const t of sides) box(u, s * (width * 0.5 - 0.12), 0.111, t * 0.31, 0.08, 0.12, 0.086, steel);
  }
}
function highWindow({ b, w, front: F }, width, trim = 0x727879) {
  const d = Math.min(w - 0.8, width);
  box(b, 0, 1.93, F + 0.033, d, 1.88, 0.094, trim);
  box(b, 0, 1.93, F + 0.084, d - 0.08, 1.78, 0.032, 0xb5d3df);
  for (let i = 0; i <= 6; i++) box(b, d * (i / 6 - 0.5), 1.934, F + 0.113, 0.048, 1.812, 0.045, trim);
  box(b, 0, 2.164, F + 0.122, d, 0.048, 0.06, trim);
  box(b, 0, 0.96, F + 0.187, d + 0.19, 0.075, 0.378, paper);
}
function ceiling({ b, w, d, story }, dark = false) {
  const nx = Math.max(2, Math.round(w / 3.45)),
    nz = Math.max(2, Math.round(d / 3.07));
  if (dark) box(b, 0, story - 0.183, -d / 2, w - 0.19, 0.118, d - 0.19, 0x393939);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = w * ((i + 0.5) / nx - 0.5),
        z = (-(j + 0.5) * d) / nz;
      box(b, x, story - 0.23, z, dark ? 1.15 : 0.67, 0.055, dark ? 0.37 : 0.67, dark ? ink : 0xe5e2d7);
      if (dark) for (const k of sides) box(b, x, story - 0.27, z + k * 0.087, 0.991, 0.035, 0.082, lights);
      else {
        box(b, x, story - 0.265, z, 0.605, 0.018, 0.605, lights);
        for (let h = -2; h <= 2; h++) box(b, x + h * 0.114, story - 0.278, z, 0.01, 0.016, 0.593, 0xbec1be);
      }
    }
}
function projector({ b, d, story }, offset = 0) {
  const z = -0.47 * d;
  box(b, offset, story - 0.47, z, 0.057, 0.65, 0.057, steel);
  box(b, offset, story - 0.804, z, 0.49, 0.155, 0.405, ink);
  cyl(b, offset + 0.132, story - 0.8, z - 0.21, 0.069, 0.069, 0.084, 0x9dbac7, 10).rotation.x = H;
}
function board({ b, w, front: F }, color = 0xf1f0e6, x = 0, width = 5.8) {
  const span = Math.min(w - 0.7, width);
  box(b, x, 1.806, F + 0.061, span, 1.67, 0.11, steel);
  box(b, x, 1.806, F + 0.123, span - 0.073, 1.59, 0.029, color);
  box(b, x, 0.961, F + 0.166, span + 0.02, 0.046, 0.196, steel);
}
function mediaRoom(ctx, screening) {
  const { b, w, u, d, front: F, story, collide, add } = ctx;
  flat(b, 0, 0.076, -d / 2, w - 0.2, d - 0.22, timber);
  box(b, 0, story * 0.5, F + 0.043, w - 0.2, story, 0.061, 0x808183);
  for (const s of sides) {
    box(b, s * (u - 0.126), story * 0.5, -d / 2, 0.058, story, d - 0.15, 0x616265);
    box(b, s * (u - 0.224), 2.795, F + 1.057, 0.226, 0.408, 0.679, 0xded9c4);
    for (let j = 0; j < 6; j++)
      box(b, s * (u - 0.34), 2.652 + j * 0.034, F + 1.057, 0.017, 0.017, 0.535, steel);
  }
  ceiling(ctx, true);
  projector(ctx);
  for (const z of [-1.09, -d / 2, F + 0.944]) {
    box(b, 0, story - 0.424, z, w - 0.24, 0.397, 0.232, 0x393a3c);
    if (!screening)
      for (const s of sides) {
        const x = s * (u - 0.649);
        box(b, x, story - 0.779, z, 0.047, 0.414, 0.062, steel);
        cyl(b, x, story - 0.987, z, 0.127, 0.084, 0.251, ink, 12);
        cyl(b, x, story - 1.122, z, 0.088, 0.088, 0.02, lights, 12);
      }
  }
  if (screening) {
    box(b, 0, 2.109, F + 0.133, 3.88, 2.341, 0.059, 0x292827);
    box(b, 0, 2.125, F + 0.179, 3.759, 2.21, 0.028, 0xf3f3ef);
    box(b, 0, 3.36, F + 0.228, 4.07, 0.14, 0.13, paper);
    box(b, 0, 0.22, F + 0.621, 4.892, 0.312, 1.151, 0x7c5935);
    collide(0, F + 0.621, 4.892, 1.151, 0.38);
    for (let j = 0; j < 3; j++)
      for (const s of sides) {
        const z = -1.645 - j * 1.335,
          x = s * 1.411;
        desk(b, x, z, 1.922, 0.501, 0xc7bda5);
        for (let i = -1; i < 2; i++) add('bluePad', x + i * 0.589, z + 0.525);
        collide(x, z + 0.238, 1.93, 1.064, 1.021);
      }
  } else {
    for (const s of [-1, 0, 1]) {
      const x = 1.654 * s;
      box(b, x, 1.605, F + 0.162, 1.238, 0.773, 0.133, 0x111418);
      box(b, x, 1.612, F + 0.233, 1.173, 0.675, 0.021, 0x202327);
      box(b, x, 1.812, F + 0.093, 0.049, 3.21, 0.081, ink);
      desk(b, x, F + 0.399, 0.741, 0.552, 0x202223, 0.879);
      collide(x, F + 0.39, 0.81, 0.615, 0.9);
    }
    for (const s of sides)
      for (const z of [-2.368, -4.586]) {
        const x = s * (u - 0.683);
        cyl(b, x, 0.541, z, 0.346, 0.462, 0.936, 0x6a2630, 16);
        for (let j = 0; j < 16; j++)
          cyl(
            b,
            x + 0.389 * Math.cos((j * PI) / 8),
            0.533,
            z + 0.389 * Math.sin((j * PI) / 8),
            0.026,
            0.051,
            0.892,
            0x7b3038,
            5
          );
        box(b, x, 1.012, z, 0.707, 0.049, 0.693, 0x50222d);
        collide(x, z, 0.938, 0.938, 1.09);
      }
    for (const s of sides) {
      const x = s * (u - 0.224);
      box(b, x, 3.014, -d / 2, 0.084, 0.106, d - 0.35, 0x353536);
      for (const z of [-2, -4.34]) box(b, x - s * 0.091, 1.763, z, 0.085, 0.801, 1.413, 0x151a1f);
    }
  }
}
// Instanced pieces use a single vertex-coloured material. Repeated furniture never adds a texture per seat.
export function facilityTemplate(g, id) {
  if (id === 'caseChair') {
    box(g, 0, 0.48, 0, 0.452, 0.048, 0.416, paper);
    for (const s of sides)
      for (const h of sides) box(g, s * 0.193, 0.281, h * 0.177, 0.029, 0.409, 0.033, paper);
    const back = group(g, 0, 0.746, 0.198);
    back.rotation.x = 0.133;
    for (const s of sides) box(back, s * 0.208, 0, 0, 0.043, 0.509, 0.047, paper);
    for (let j = -2; j <= 2; j++) box(back, j * 0.067, 0, 0, 0.025, 0.453, 0.039, paper);
    for (let i = -3; i <= 3; i++) box(back, 0, i * 0.079, 0, 0.419, 0.033, 0.042, paper);
    return true;
  }
  if (id === 'loft') {
    const pine = 0xb77740,
      dark = 0x8d522f;
    box(g, 0, 1.967, 0, 1.118, 0.166, 2.393, pine);
    box(g, 0, 2.067, 0, 1.014, 0.104, 2.209, 0xe6d8c2);
    for (const x of [-0.509, 0.509]) {
      for (const z of [-1.149, 1.149]) box(g, x, 1.225, z, 0.084, 2.33, 0.083, pine);
      for (const y of [2.13, 2.364]) box(g, x, y, 0, 0.068, 0.092, 2.387, pine);
    }
    box(g, -0.44, 1.361, 0, 0.11, 1.214, 2.191, pine);
    box(g, -0.113, 0.775, 0.311, 0.815, 0.072, 1.425, pine);
    box(g, -0.086, 0.693, 0.303, 0.798, 0.035, 0.663, dark);
    for (const y of [1.171, 1.548]) box(g, -0.302, y, 0.303, 0.34, 0.063, 1.463, pine);
    box(g, -0.161, 1.083, 0.497, 0.034, 0.131, 0.201, paper);
    box(g, -0.16, 1.5, 0.33, 0.069, 0.042, 0.857, 0xffefc7);
    box(g, -0.019, 0.972, -0.785, 0.921, 1.849, 0.652, pine);
    for (let j = 0; j < 5; j++) box(g, 0.451, 0.234 + 0.354 * j, -0.785, 0.043, 0.335, 0.6, 0xad6635);
    for (let j = 0; j < 7; j++) box(g, 0.578, 0.278 + 0.293 * j, -0.865, 0.039, 0.035, 0.399, 0x705d4f);
    for (const z of [-1.079, -0.642]) box(g, 0.573, 1.222, z, 0.088, 2.325, 0.066, pine);
    chair(g, 0.555, 0.287, H, 0xcd6031);
    return true;
  }
  if (id === 'gradStudy') {
    desk(g, 0, 0, 1.021, 0.593, 0xdddaca);
    box(g, 0, 0.709, -0.307, 1.018, 1.286, 0.037, 0xbec4bb);
    box(g, 0, 1.219, -0.282, 1.016, 0.175, 0.018, 0x85a16e);
    box(g, 0.496, 0.714, 0, 0.023, 1.288, 0.611, paper);
    chair(g, 0, 0.527, 0, ink);
    return true;
  }
  return false;
}
function loft(ctx) {
  const { b, u, w, d, front: F, add, collide } = ctx;
  flat(b, 0, 0.078, -d * 0.5, w - 0.2, d - 0.2, gray);
  highWindow(ctx, 2.57);
  for (const s of sides) {
    const x = s * (u - 0.733);
    for (const z of [-1.59, -4.091]) {
      add('loft', x, z, s === 1 ? PI : 0);
      collide(x - s * 0.286, z, 1.687, 2.374, 2.41);
    }
    const a = s * (u - 0.836);
    box(b, a, 1.322, F + 0.485, 1.352, 2.519, 0.879, 0x975a2f);
    for (let i = -6; i <= 6; i++) box(b, a, 1.407 + i * 0.125, F + 0.938, 1.27, 0.103, 0.033, 0xba7946);
    if (s < 0) box(b, a, 1.479, F + 0.972, 0.496, 1.535, 0.012, 0xc6d1ce);
    collide(a, F + 0.49, 1.355, 0.96, 2.55);
  }
}
function roomDetails(ctx) {
  const { b, u, w, front: F, id, code, story, sign } = ctx;
  if (id === 'admin' && code === '1403') {
    desk(b, 0, F + 0.86, 3.827, 0.633, paper);
    for (const x of [-1.383, 0, 1.383]) box(b, x, 0.81, F + 0.86, 0.55, 0.023, 0.29, ink);
    ctx.collide(0, F + 0.86, 3.851, 0.648, 1);
  }
  if (ctx.type === 'bed') {
    for (let j = 0; j < 6; j++) {
      const z = -0.835 - 1.023 * j;
      box(b, -u + 0.447, 1.558, z, 0.31, 0.053, 0.782, paper);
      box(b, -u + 0.472, 1.511, z, 0.094, 0.024, 0.714, lights);
      box(b, -u + 0.446, 1.135, z, 0.047, 0.11, 0.159, 0xeae7d6);
      box(b, u - 0.644, 0.272, -0.853 - j * 1.042, 1.065, 0.322, 0.954, 0xa9987c);
      for (const h of [0.203, 0.352]) box(b, u - 1.185, h, -0.853 - j * 1.042, 0.027, 0.118, 0.879, 0xdbd3be);
    }
    box(b, -u + 2.109, 1.493, F + 0.23, 0.436, 1.445, 0.081, 0xc0cfc9);
  }
}

function tradingRoom(ctx, kind) {
  const { b, w, d, front: F, collide, add, u } = ctx;
  const account = kind === 'account',
    trading = kind === 'trading',
    computer = account || trading,
    post = kind === 'postgrad';
  const blocks = account ? 4 : post ? 2 : w > 20 ? 4 : trading ? 3 : 2;
  const span = (w - 1.47 - 1.178 * (blocks - 1)) / blocks;
  const rows = d > 9.9 ? 5 : 4;
  const each = Math.max(2, Math.floor(span / (computer ? 0.974 : 0.795)));
  const top = trading ? 0xbcd865 : account ? 0xd4d6ce : post ? 0x94573c : 0xdab789;
  flat(b, 0, 0.077, -d / 2, w - 0.2, d - 0.244, post ? timber : gray);
  ceiling(ctx);
  projector(ctx);
  board(ctx, trading ? 0x26493d : 0xf1f4ec, 0, Math.min(7.15, w * 0.75));
  if (account || kind === 'certificate') {
    box(b, 0, 2.094, F + 0.207, 3.713, 1.998, 0.073, 0xebeae0);
    box(b, 0, 1.081, F + 0.202, 3.804, 0.063, 0.086, steel);
  }
  if (account) {
    for (const s of sides) {
      const x = s * w * 0.319;
      board(ctx, paper, x, 5.26);
      projector(ctx, x);
      for (let i = -1; i <= 1; i++) {
        const k = x + i * 2.109;
        box(b, k, 2.73, -0.145, 2.06, 0.626, 0.044, 0x354a46);
        box(b, k, 2.73, -0.179, 1.992, 0.553, 0.031, 0x9ab6b5);
      }
    }
  }
  for (let col = 0; col < blocks; col++) {
    const x = (col - (blocks - 1) * 0.5) * (span + 1.178);
    for (let j = 0; j < rows; j++) {
      const z = F + 2.27 + (j * (d - 3.84)) / (rows - 1);
      desk(b, x, z, span, 0.601, top);
      box(b, x, 0.49, z - 0.259, span - 0.103, 0.488, 0.039, account ? 0x9ea5a6 : post ? 0x6c4432 : 0xbfc3b5);
      for (let k = 0; k < each; k++) {
        const a = x + span * ((k + 0.5) / each - 0.5);
        if (computer || post) monitor(b, a, z - 0.127);
        if (account) {
          box(b, a, 1.085, z - 0.302, span / each, 0.625, 0.022, 0xc5c9c6);
          box(b, a + (span / each) * 0.5, 1.074, z, 0.021, 0.581, 0.595, 0xc7cac9);
        }
        add(trading ? 'redTask' : account ? 'shopChair' : post ? 'taskChair' : 'whiteChair', a, z + 0.535);
      }
      collide(x, z + 0.228, span, 1.092, 1.39);
      blob(b, x, z + 0.21, span + 0.5, 1.629, 0.51, 0.087);
    }
  }
  for (const s of sides) {
    const a = s * (u - 0.198);
    for (let k = 0; k < 3; k++) {
      const z = F + 1.62 + k * 2.327;
      box(b, a, 1.988, z, 0.091, 1.813, 2.178, 0x787b79);
      box(b, a - s * 0.054, 1.989, z, 0.04, 1.762, 2.135, 0xd7d1c1);
      box(b, a - s * 0.08, 1.191, z, 0.034, 0.069, 2.174, 0x7d7c72);
    }
  }
  desk(b, -w * 0.302, F + 0.92, 1.336, 0.632, top);
  monitor(b, -w * 0.302, F + 0.84);
  collide(-w * 0.302, F + 0.92, 1.399, 0.65, 1.34);
}
function meeting(ctx, kind) {
  const { b, w, d, front: F, add, collide, u } = ctx;
  const lounge = kind === 'lounge',
    industry = kind === 'industry',
    loop = kind === 'meeting' || kind === 'finance';
  flat(b, 0, 0.077, -d * 0.5, w - 0.2, d - 0.2, lounge ? 0xe2dfce : gray);
  ceiling(ctx);
  if (lounge) {
    highWindow(ctx, w * 0.595);
    for (const s of sides) {
      box(b, s * (u - 0.193), 1.772, -d / 2, 0.083, 3.397, d - 0.244, 0xe6ce6c);
      for (let i = 0; i < 9; i++)
        box(
          b,
          s * (u - 0.428 - i * 0.098),
          1.997,
          F + 0.275,
          0.106,
          1.97,
          0.084,
          i % 2 ? 0x367e87 : 0x61a5a3
        );
      box(b, s * (u - 0.294), 2.69, -d * 0.582, 0.217, 0.479, 1.71, paper);
    }
    desk(b, 0, F + 0.584, w * 0.648, 0.66, birch);
    for (let i = -4; i <= 4; i++) chair(b, i * 0.847, F + 1.111, 0, 0x76b254);
    collide(0, F + 0.811, w * 0.652, 1.19, 1.032);
    for (const s of sides) {
      const x = s * w * 0.239;
      desk(b, x, -3.642, 1.421, 3.168, 0x4d4338);
      for (const a of sides)
        for (const j of [-1, 0, 1]) add('shopChair', x + a * 1.06, -3.615 + j * 0.958, a * H);
      collide(x, -3.642, 2.698, 3.236, 1.1);
    }
    return;
  }
  board(ctx, industry ? 0xd7e1d7 : paper);
  projector(ctx);
  if (industry || loop) {
    const wide = industry ? Math.min(w - 3.44, 10.224) : w - 2.598;
    const z = -d * 0.485,
      len = d - 4.79,
      top = industry ? 0xe0c3a4 : 0xe6d3b6;
    for (const s of sides) {
      const x = (s * (wide - 0.687)) / 2;
      desk(b, x, z, 0.68, len, top);
      const seats = Math.floor(len / 0.727);
      for (let j = 0; j < seats; j++)
        add('taskChair', x + s * 0.579, z + len * ((j + 0.5) / seats - 0.5), s * H);
      collide(x + s * 0.236, z, 1.233, len, 1.034);
    }
    for (const s of loop ? sides : [1]) {
      const mid = z + s * (len * 0.5 + 0.344);
      desk(b, 0, mid, wide, 0.674, top);
      const n = Math.max(3, Math.floor(wide / 0.813));
      for (let i = 0; i < n; i++)
        add('taskChair', wide * ((i + 0.5) / n - 0.5), mid + s * 0.574, s === 1 ? 0 : PI);
      collide(0, mid + s * 0.245, wide, 1.243, 1.03);
    }
    if (industry) {
      for (const s of sides) {
        box(b, s * (u - 0.25), 2.033, -d * 0.5, 0.073, 1.986, d * 0.82, 0xcac6bd);
        box(b, s * (u - 0.26), 1.074, -d * 0.5, 0.117, 0.06, d * 0.82, steel);
      }
      desk(b, 0, F + 1.23, 1.94, 0.718, birch);
      collide(0, F + 1.23, 1.94, 0.718, 1.1);
    }
    return;
  }
  const nx = w > 21 ? 4 : w > 9.8 ? 2 : 1,
    nz = d > 9.6 ? 3 : 2;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = ((i + 0.5 - nx / 2) * w) / nx,
        z = F + 1.145 + ((j + 0.5) * (d - 1.93)) / nz;
      const span = Math.min(3.22, w / nx - 1.75);
      desk(b, x, z, span, 1.242, 0xe9e3d3);
      for (const s of sides)
        for (let k = -1; k <= 1; k++) add('taskChair', x + k * 0.757, z + s * 0.948, s === 1 ? 0 : PI);
      collide(x, z, span, 2.431, 1.028);
    }
}
function research(ctx) {
  const { b, w, d, u, front: F, add, collide } = ctx;
  flat(b, 0, 0.077, -d / 2, w - 0.21, d - 0.22, gray);
  ceiling(ctx);
  board(ctx);
  projector(ctx);
  // Department inventory: 30 individual desks, five computers and seven discussion chairs.
  for (const s of sides)
    for (let row = 0; row < 3; row++) {
      const x = s * 2.553,
        z = F + 1.016 + row * 1.547;
      for (let col = -2; col <= 2; col++) add('gradStudy', x + col * 1.022, z);
      collide(x, z + 0.215, 5.11, 1.127, 1.34);
    }
  for (let i = 0; i < 5; i++) {
    const z = -0.869 - i * 1.009;
    const station = group(b, -u + 0.486, 0, z, H);
    desk(station, 0, 0, 0.992, 0.661, birch);
    monitor(station, 0, -0.121);
    add('taskChair', -u + 1.038, z, H);
  }
  collide(-u + 0.71, -2.896, 1.29, 5.076, 1.349);
  desk(b, -2.549, -2.947, 1.013, 2.757, birch);
  for (const s of sides)
    for (const i of [-1, 0, 1]) add('taskChair', -2.549 + s * 0.814, -2.947 + i * 0.841, s * H);
  add('taskChair', -2.549, -1.16);
  collide(-2.549, -2.78, 2.267, 3.722, 1.047);
  sofa(b, 3.981, -2.459, H, 0x827c3c, 2.59);
  sofa(b, 2.302, -4.258, PI, 0x92894b, 1.95);
  desk(b, 2.322, -2.493, 1.119, 0.635, 0x654735, 0.453);
  collide(2.764, -2.84, 3.533, 3.756, 1.021);
  desk(b, 1.19, -0.481, 1.09, 0.57, birch);
  box(b, 1.19, 0.961, -0.481, 0.481, 0.327, 0.431, 0x545455);
  box(b, 1.19, 1.155, -0.481, 0.53, 0.087, 0.449, paper);
  collide(1.19, -0.481, 1.09, 0.57, 1.23);
}

function counselling(ctx) {
  const { b, w, u, front: F, d, code, add, collide } = ctx;
  const office = code === '諮商組',
    open = code === '團體室';
  flat(b, 0, 0.078, -d / 2, w - 0.215, d - 0.207, office ? gray : timber);
  ceiling(ctx);
  if (office) {
    highWindow(ctx, w - 0.993);
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        const x = s * 2.846,
          z = -3.298 - 3.142 * i;
        for (const face of sides)
          for (const k of [-1, 0, 1]) {
            add('gradStudy', x + 1.025 * k, z + face * 0.336, face === 1 ? 0 : PI);
            monitor(group(b, x + 1.025 * k, 0, z + face * 0.336, face === 1 ? 0 : PI), 0, -0.117);
          }
        collide(x, z, 3.152, 2.268, 1.4);
      }
    desk(b, 0, -1.588, 2.984, 0.58, paper);
    box(b, 0, 0.468, -1.392, 2.888, 0.721, 0.111, 0xa59c85);
    collide(0, -1.588, 2.968, 0.621, 1.04);
  } else if (open) {
    for (let i = -2; i <= 2; i++) box(b, i * 1.705, 1.785, F + 0.078, 1.34, 0.713, 0.105, 0x28292c);
    for (const s of sides)
      for (let j = 0; j < 5; j++) {
        const x = s * (u - 0.733),
          z = F + 1.28 + 2.245 * j;
        desk(b, x, z, 0.732, 2.061, paper);
        collide(x, z, 0.795, 2.08, 0.836);
      }
    projector(ctx);
  } else {
    const color = code === '測驗室' || code === '諮商室' ? 0x55595a : 0x8f8d46;
    if (code === '初談室' || code === '諮詢室' || code === '測驗室')
      panel(b, 0, 1.79, F + 0.012, w - 0.205, 3.388, wallPaper);
    else highWindow(ctx, 4.532);
    // Side partitions create an intimate seating area and a separate writing area.
    if (code === '諮商室' || code === '紓壓室') {
      const blind = group(b, 0, 0, F + 0.3);
      for (const s of sides) {
        box(blind, s * 1.138, 2.355, 0, 2.247, 1.007, 0.044, 0xd7cfb2);
        box(blind, s * 1.138, 1.906, 0.021, 2.247, 0.099, 0.018, 0x649789);
      }
    }
    for (const s of sides) {
      const x = s * 1.683;
      sofa(b, x, -d * 0.691, s * H, color, 2.212);
      for (const k of sides)
        box(
          b,
          x - s * 0.124,
          0.789,
          -d * 0.691 + k * 0.51,
          0.216,
          0.465,
          0.435,
          k > 0 ? 0xd4a032 : 0xc1b383
        ).rotation.z = s * 0.134;
      collide(x, -d * 0.691, 0.932, 2.267, 1.011);
    }
    desk(b, 0, -d * 0.691, 1.302, 0.897, 0x4e4033, 0.462);
    box(b, 0.172, 0.585, -d * 0.691, 0.268, 0.172, 0.146, 0xd4b747);
    box(b, 0.168, 0.694, -d * 0.691, 0.123, 0.071, 0.041, paper);
    collide(0, -d * 0.691, 1.316, 0.924, 0.65);
    for (const s of sides) {
      const x = s * 3.211;
      const wallH = ctx.story - 0.11;
      box(b, x, wallH / 2, -d * 0.701, 0.136, wallH, d * 0.579, paper);
      panel(b, x - s * 0.071, wallH / 2, -d * 0.701, d * 0.574, wallH - 0.08, wallPaper, -s * H);
      box(b, x, 0.137, -d * 0.701, 0.177, 0.145, d * 0.579, steel);
      collide(x, -d * 0.701, 0.177, d * 0.579, wallH);
      box(b, x, 1.318, -d * 0.408, 3.237, 2.534, 0.113, 0xf4f2eb);
      box(b, x, 0.141, -d * 0.403, 3.235, 0.151, 0.051, ink);
      collide(x, -d * 0.408, 3.25, 0.136, 2.586);
      box(b, x, 1.626, -d * 0.408 + 0.082, 1.458, 0.872, 0.062, 0x8e9d92);
      for (let k = -1; k <= 1; k++) {
        box(b, x + k * 0.43, 1.637, -d * 0.408 + 0.121, 0.375, 0.548, 0.025, paper);
        box(b, x + k * 0.43, 1.785, -d * 0.408 + 0.143, 0.278, 0.111, 0.022, k === 0 ? 0xb18865 : 0x668896);
      }
      add('shelf', s * (u - 0.4), -3.861, -s * H);
      collide(s * (u - 0.4), -3.861, 0.497, 1.253, 2.28);
      desk(b, x, -2.244, 2.775, 0.669, paper);
      for (let j = -1; j <= 1; j++) add('whiteChair', x + j * 0.779, -1.625);
      collide(x, -1.97, 2.809, 1.34, 1.034);
    }
    if (code === '諮商室' || code === '紓壓室') {
      desk(b, 0, F + 1.043, 2.146, 0.722, paper);
      monitor(b, 0, F + 0.921);
      add('taskChair', 0, F + 1.662);
      collide(0, F + 1.21, 2.154, 1.483, 1.31);
    }
  }
}
function studyLounge(ctx, study) {
  const { b, w, u, d, front: F, collide, add } = ctx;
  ceiling(ctx);
  flat(b, 0, 0.076, -d / 2, w - 0.215, d - 0.237, study ? gray : timber);
  const groups = Math.max(1, Math.floor(w / 5.41));
  for (let j = 0; j < groups; j++) {
    const x = ((j + 0.5 - groups / 2) * w) / groups;
    if (study) {
      for (let i = 0; i < 2; i++) {
        const z = F + 1.951 + i * 3.327;
        for (const s of sides)
          for (let k = -1; k <= 1; k++) {
            const a = x + k * 1.012;
            desk(b, a, z + s * 0.376, 0.999, 0.741, birch);
            box(b, a, 1.001, z, 0.998, 0.711, 0.077, 0xbc965f);
            box(b, a + 0.485, 1.039, z + s * 0.345, 0.041, 0.577, 0.752, birch);
            add('whiteChair', a, z + s * 1.017, s === 1 ? 0 : PI);
          }
        collide(x, z, 3.031, 2.582, 1.402);
      }
    } else {
      box(b, x, 1.814, F + 0.154, 2.246, 1.286, 0.147, ink);
      box(b, x, 1.813, F + 0.238, 2.169, 1.21, 0.029, 0x222527);
      desk(b, x, F + 0.368, 2.376, 0.561, birch, 0.567);
      collide(x, F + 0.37, 2.388, 0.567, 0.683);
      for (const s of sides) {
        sofa(b, x + s * 1.671, -4.701, s * H, 0x968674, 3.371);
        collide(x + s * 1.671, -4.701, 0.887, 3.39, 1.034);
      }
      desk(b, x, -4.672, 1.024, 1.629, 0x9b7653, 0.473);
      collide(x, -4.672, 1.064, 1.653, 0.51);
    }
  }
}
function consultations(ctx) {
  const { b, d, front: F, u, collide, add } = ctx;
  flat(b, 0, 0.078, -d / 2, ctx.w - 0.25, d - 0.24, gray);
  ceiling(ctx);
  highWindow(ctx, 4.7);
  for (const s of sides) {
    const x = s * (u - 1.34);
    sofa(b, x, -d * 0.521, s * H, s < 0 ? 0xad4240 : 0x318e85, 3.823);
    collide(x, -d * 0.521, 0.91, 3.853, 1.01);
    cyl(b, x * 0.598, 0.541, -d * 0.518, 0.56, 0.56, 0.044, 0x91b3b7, 22);
    cyl(b, x * 0.598, 0.283, -d * 0.518, 0.051, 0.083, 0.491, steel, 8);
    collide(x * 0.598, -d * 0.518, 1.11, 1.11, 0.556);
  }
  desk(b, 0, F + 0.575, 1.932, 0.766, birch);
  monitor(b, 0, F + 0.483);
  add('taskChair', 0, F + 1.22);
  collide(0, F + 0.831, 1.959, 1.479, 1.11);
}
// BA publishes multiple views per room. Seating counts and all offsets are inferred.
const palePlanks = mat(0xffffff, { map: tile('#c9b292', '#a08b735e', 6, 42, 12, true) });
const charcoalPlanks = mat(0xffffff, { map: tile('#897568', '#66544378', 8, 42, 16, true) });
function baConsole(ctx, x, z, red) {
  const { b, collide } = ctx;
  box(b, x, 0.589, z, 0.868, 1.04, 0.592, ink);
  box(b, x, 0.591, z + 0.305, 0.804, 0.925, 0.028, 0xd4d2c2);
  for (const s of sides) box(b, x + s * 0.437, 1.089, z, 0.043, 0.428, 0.648, 0x814029);
  box(b, x, 1.179, z, 0.821, 0.053, 0.657, paper).rotation.x = -0.24;
  box(b, x, 1.214, z, 0.622, 0.025, 0.392, 0x2b3841).rotation.x = -0.24;
  box(b, x, 0.899, z - 0.42, 0.839, 0.059, 0.409, ink);
  const a = x + 0.817;
  cyl(b, a, 0.136, z, 0.262, 0.271, 0.053, steel, 12);
  cyl(b, a, 0.358, z, 0.037, 0.037, 0.456, steel, 8);
  cyl(b, a, 0.626, z, 0.251, 0.232, 0.116, red ? 0xc6464e : ink, 16);
  box(b, a, 0.748, z - 0.216, 0.432, 0.302, 0.09, paper);
  collide(x + 0.336, z - 0.125, 1.603, 1.011, 1.393);
}
function businessSchool(ctx) {
  const { b, code, w, d, front: F, u, story, add, collide } = ctx;
  flat(b, 0, 0.078, -d * 0.5, w - 0.211, d - 0.216, code === '7807' ? charcoalPlanks : palePlanks);
  ceiling(ctx);
  for (const s of sides) {
    box(b, s * w * 0.288, story - 0.187, -d * 0.5, 0.784, 0.122, 0.784, 0xa69979);
    cyl(b, s * w * 0.288, story - 0.281, -d * 0.5, 0.279, 0.224, 0.079, 0x786339, 16);
    cyl(b, s * w * 0.288, story - 0.328, -d * 0.5, 0.127, 0.127, 0.051, 0xcbb17b, 12);
  }
  if (code === '7807') {
    // Two glass meeting bays facing the main worktable and TV area.
    highWindow(ctx, 3.26);
    for (const s of sides) {
      const x = s * 2.559,
        z = -7.647;
      desk(b, x, z, 2.216, 0.996, 0xad814d);
      for (const h of sides)
        for (const i of [-1, 0, 1])
          chair(b, x + i * 0.685, z + h * 0.771, h === 1 ? 0 : PI, s < 0 ? ink : 0xd75c33);
      collide(x, z, 2.237, 2.124, 1.02);
      const groupWidth = 3.546,
        panelX = s * 3.273;
      const wall = group(b, panelX, 0, -5.258);
      box(wall, 0, 1.33, 0, groupWidth, 0.046, 0.099, 0x998578);
      box(wall, 0, 2.91, 0, groupWidth, 0.173, 0.152, 0xb2997c);
      for (const k of [-1, 0, 1])
        box(wall, k * (groupWidth - 0.096) * 0.5, 1.512, 0, 0.092, 2.88, 0.114, 0xb69d89);
      box(wall, 0, 0.626, 0, groupWidth, 1.137, 0.091, 0xd4c7b6);
      for (let i = 0; i < 9; i++) box(wall, 0, 1.404 + i * 0.115, 0, groupWidth, 0.024, 0.055, 0xc3bdbc);
      collide(panelX, -5.258, groupWidth, 0.152, 3.08);
      box(b, s * (u - 0.179), 1.858, z, 0.108, 1.877, 2.621, steel);
      box(b, s * (u - 0.241), 1.858, z, 0.033, 1.791, 2.539, paper);
    }
    box(b, 0, 1.518, -7.706, 0.133, 2.896, 4.931, 0xcdbfa8);
    collide(0, -7.706, 0.162, 4.947, 2.996);
    desk(b, -2.792, -2.753, 2.894, 1.114, 0xc39769);
    for (const s of sides)
      for (let k = -1; k <= 1; k++)
        chair(b, -2.792 + k * 0.794, -2.753 + s * 0.85, s > 0 ? 0 : PI, k === 0 ? paper : 0xb63837);
    collide(-2.792, -2.753, 2.932, 2.291, 1.063);
    sofa(b, 1.513, -2.841, -H, 0x882737, 2.146);
    sofa(b, 3.139, -4.288, PI, 0x963943, 2.122);
    desk(b, 3.136, -2.669, 1.379, 0.728, 0x9b6837, 0.497);
    box(b, u - 0.25, 1.507, -2.75, 0.125, 1.308, 2.293, ink);
    box(b, u - 0.323, 1.507, -2.75, 0.036, 1.214, 2.21, 0x39444b);
    collide(2.69, -3.012, 3.284, 3.264, 1.103);
    add('shelf', -u + 0.357, -1.02, H);
    collide(-u + 0.357, -1.02, 0.469, 1.326, 2.31);
    return;
  }
  if (code === '7806') {
    highWindow(ctx, 6.109);
    box(b, -u + 0.197, 1.856, -d / 2, 0.119, 1.683, 7.549, paper);
    for (const s of sides)
      for (const row of [0, 1]) {
        const x = s * 2.767,
          z = -2.953 - 4.383 * row;
        for (const t of sides)
          for (const k of [-1, 0, 1]) {
            const bay = group(b, x + k * 1.165, 0, z + t * 0.393, t > 0 ? 0 : PI);
            desk(bay, 0, 0, 1.157, 0.758, paper);
            box(bay, 0, 0.766, -0.381, 1.153, 1.392, 0.041, 0xb75a74);
            box(bay, 0, 1.474, -0.381, 1.165, 0.066, 0.063, paper);
            box(bay, 0.369, 0.419, 0, 0.371, 0.662, 0.626, 0xd6d2c3);
            for (let k = 0; k < 3; k++) box(bay, 0.369, 0.231 + k * 0.217, 0.32, 0.333, 0.202, 0.023, paper);
            monitor(bay, 0, -0.139);
            add('taskChair', x + k * 1.165, z + t * 1.012, t > 0 ? 0 : PI);
          }
        collide(x, z, 3.53, 2.661, 1.521);
      }
    return;
  }
  projector(ctx);
  board(ctx, paper, 0, Math.min(w - 0.914, 6.677));
  baConsole(ctx, -w * 0.271, F + 1.037, code === '7801');
  if (code === '7801') {
    box(b, -u + 0.18, 1.836, -d * 0.499, 0.131, 1.626, d - 0.97, 0xe0e6db);
    box(b, 0, 2.093, F + 0.19, 3.341, 2.009, 0.046, 0xf5f5f4);
    box(b, 0, 1.095, F + 0.194, 3.373, 0.054, 0.071, ink);
    for (const s of sides)
      for (let i = 0; i < 4; i++) {
        const x = s * 1.823,
          z = -1.42 - 1.342 * i;
        const table = group(b, x, 0, z);
        desk(table, 0, 0, 2.223, 0.521, 0xd2a875);
        box(table, 0, 0.481, -0.211, 2.097, 0.415, 0.032, 0x838687);
        for (const t of sides) {
          for (const k of sides)
            cyl(table, t * 1.021, 0.113, k * 0.214, 0.059, 0.059, 0.064, ink, 8).rotation.z = H;
        }
        for (const k of [-1, 0, 1]) add('caseChair', x + k * 0.72, z + 0.574);
        collide(x, z + 0.227, 2.284, 1.128, 1.07);
      }
    return;
  }
  if (code === '7804') {
    for (const s of sides)
      for (let j = 0; j < 3; j++) {
        const x = s * 3.744,
          z = -1.725 - 1.78 * j;
        desk(b, x, z, 5.214, 0.859, 0x67666b);
        box(b, x, 0.481, z - 0.337, 5.151, 0.524, 0.05, 0xe1dfd6);
        cyl(b, x + s * 2.604, 0.769, z, 0.432, 0.432, 0.057, 0x67666b, 16);
        for (let k = -2; k <= 2; k++) {
          const a = x + k * 1.005;
          if (j === 0) monitor(b, a, z - 0.154);
          add('whiteChair', a, z + 0.681);
          box(b, a, 0.697, z + 0.866, 0.356, 0.119, 0.042, 0xc67636);
        }
        collide(x + s * 0.175, z + 0.226, 5.712, 1.411, 1.38);
      }
    for (let j = -2; j <= 2; j++) {
      box(b, -u + 0.216, 1.793, -4.165 + j * 1.295, 0.051, 0.817, 0.628, paper);
      box(b, -u + 0.257, 2.063, -4.165 + j * 1.295, 0.035, 0.13, 0.499, j % 2 ? 0x45636d : 0x837352);
    }
    return;
  }
  // 7805 has curved rows with integrated power outlets and a clear central aisle.
  for (const s of sides)
    for (let row = 0; row < 3; row++) {
      const back = -1.726 - 1.706 * row;
      for (let j = 0; j < 7; j++) {
        const bend = Math.max(0, j - 3);
        const x = s * (1.231 + 0.851 * j - 0.047 * bend * bend);
        const z = back - bend * bend * 0.094;
        const angle = s * bend * 0.247;
        const bay = group(b, x, 0, z, angle);
        box(bay, 0, 0.773, 0, 0.949, 0.062, 0.673, 0x897568);
        box(bay, 0, 0.658, -0.302, 0.963, 1.13, 0.068, 0xd8bd96);
        box(bay, 0, 1.218, -0.301, 0.955, 0.033, 0.079, 0xecd2b2);
        box(bay, 0, 1.022, -0.259, 0.173, 0.092, 0.023, 0x504f4c);
        for (const h of sides) box(bay, h * 0.045, 1.021, -0.242, 0.039, 0.059, 0.019, 0x898a87);
        add('taskChair', x + 0.598 * Math.sin(angle), z + 0.598 * Math.cos(angle), angle);
        collide(x + 0.128 * s, z + 0.172, 1.047, 1.223, 1.24);
      }
    }
}

// Return true only if the whole room replaces the standard furnishing pass.
export function fitFacility(ctx) {
  const { id, level, code, type } = ctx,
    kind = ctx.layout?.kind;
  roomDetails(ctx);
  if (['information', 'computing', 'digitalMeeting'].includes(kind))
    fitLab(ctx, { ceiling, desk, monitor, board, projector });
  else if (kind === 'business') businessSchool(ctx);
  else if (kind === 'exhibit' || kind === 'screening') mediaRoom(ctx, kind === 'screening');
  else if (kind === 'research') research(ctx);
  else if (kind === 'consult') consultations(ctx);
  else if (['account', 'trading', 'postgrad', 'certificate', 'lectureRows'].includes(kind))
    tradingRoom(ctx, kind);
  else if (['industry', 'finance', 'meeting', 'general', 'lounge', 'flexible'].includes(kind))
    meeting(ctx, kind);
  else if (type === 'four') loft(ctx);
  else if ((id === 'female' || id === 'male') && level === 1 && ['自修區', '交誼區'].includes(code))
    studyLounge(ctx, code === '自修區');
  else if (id === 'student' && level === 2 && code !== '資源教室') counselling(ctx);
  else if (
    type === 'talk' &&
    !kind &&
    ['admin', 'student', 'info', 'tech', 'hong', 'han', 'zs', 'chang', 'zk'].includes(id) &&
    ctx.w > 4.61 &&
    ctx.d >= 6.5 &&
    !['3501', '3502', '3512', '3514', '3907', '3908', 'H401', 'H402', 'H417', '3712', '3612'].includes(code)
  )
    meeting(ctx, ctx.w < 6.52 ? 'meeting' : 'flexible');
  else return false;
  return true;
}
