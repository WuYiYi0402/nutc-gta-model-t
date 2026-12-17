// Public first-floor rooms, measured in the same local frame as their doors.
// Equipment silhouettes follow the school photographs. Their grouping and
// positions are estimates, not a survey of an individual room.
import { PI, box, cyl, group, panel, flat, blob } from './kit.js';
const H = PI / 2,
  sides = [-1, 1],
  offWhite = 0xede9db,
  steel = 0xb0b7b5,
  charcoal = 0x384546;
const wood = 0xaa7047,
  blue = 0x446573,
  teal = 0x559e98;

function casework({ b, collide }, x, z, yaw = 0) {
  const cc = group(b, x, 0, z, yaw);
  box(cc, 0, 1.07, 0, 1.23, 2.02, 0.465, 0xb5b4a6);
  for (const side of sides) {
    box(cc, 0.304 * side, 1.08, 0.24, 0.595, 1.958, 0.033, 0xd8d7cb);
    box(cc, 0.055 * side, 1.031, 0.263, 0.028, 0.173, 0.038, charcoal);
    box(cc, 0.294 * side, 1.782, 0.261, 0.16, 0.074, 0.017, steel);
  }
  collide(x, z, yaw ? 0.55 : 1.24, yaw ? 1.24 : 0.55, 2.08);
}
function counter({ b, collide }, x, z, width, color) {
  const c = group(b, x, 0, z);
  box(c, 0, 0.51, 0, width - 0.07, 0.9, 0.617, 0xbaa688);
  box(c, 0, 0.55, 0.317, width - 0.118, 0.64, 0.042, color);
  box(c, 0, 0.947, 0, width, 0.082, 0.775, offWhite);
  for (const k of sides) box(c, k * width * 0.27, 0.55, 0.338, 0.028, 0.634, 0.025, 0xd7ccb9);
  // Paper in a desk stand, form trays, and the back of a visitor-facing workstation.
  box(c, -width * 0.29, 1.12, 0.187, 0.215, 0.269, 0.032, 0xeeeadd).rotation.x = -0.16;
  for (let i = 0; i < 3; i++)
    box(c, width * 0.3, 1.018 + i * 0.052, 0, 0.301, 0.05, 0.37, i === 1 ? 0xe9e0cb : blue);
  box(c, 0, 1.14, -0.108, 0.071, 0.291, 0.072, charcoal);
  box(c, 0, 1.272, -0.148, 0.526, 0.321, 0.06, charcoal);
  blob(b, x, z, width * 1.4, 1.74, 0.6, 0.083);
  collide(x, z, width, 0.78, 1.46);
}

function office(ctx) {
  const { b, d, u, code, collide, add } = ctx;
  const fileRoom = code === '2102' || code === '文書組檔案間';
  const service = [
    '1101',
    '1104',
    '1105',
    '1106',
    '1108',
    '2101',
    '2107',
    '3104A',
    '3104B',
    '3105',
    '4101',
    '4103',
    '4107',
    '4112',
    '4113A',
    '4116',
    '4117',
    '4119',
  ].includes(code);
  const theme = code[0] === '4' ? 0x876354 : code[0] === '1' ? 0x8e7351 : code[0] === '3' ? 0x44736e : blue;
  // File banks have their own aisle. Keep a clear path along the door axis.
  if (fileRoom) {
    for (const side of sides)
      for (let j = 0; j < Math.floor((d - 1.26) / 1.28); j++) {
        casework(ctx, side * (u - 0.622), -d + 1.044 + 1.28 * j, -side * H);
      }
    for (const side of sides)
      if (u > 3.5)
        for (let j = 0; j < 5; j++) {
          const x = side * 1.5,
            z = -d + 1.137 + 1.625 * j;
          add('shelf', x, z, -side * H);
          collide(x, z, 0.601, 1.28, 2.34);
        }
    return;
  }
  if (d < 3) {
    add('office', -1.103, -1.51, H);
    collide(-0.888, -1.51, 1.021, 1.03, 1.35);
    casework(ctx, 1.169, -d + 0.506);
    return;
  }
  const publicSide = parseInt(code, 10) % 2 ? 1 : -1;
  if (service) {
    const width = Math.min(3.422, u - 1.052);
    const x = publicSide * (0.743 + width / 2);
    counter(ctx, x, -2.151, width, theme);
    if (u > 3.14) {
      add('sofa', -publicSide * (u - 0.885), -1.827, publicSide * H);
      collide(-publicSide * (u - 0.885), -1.827, 0.971, 2.057, 1.057);
    }
  }
  for (const side of sides) {
    const fixedX = side * (u - 0.937);
    casework(ctx, fixedX, -d + 0.501);
    if (u > 3.4 && side === publicSide) casework(ctx, fixedX - side * 1.279, -d + 0.501);
    const front = service ? 3.67 : 1.763;
    const count = Math.max(1, Math.floor((d - front - 1.269) / 1.439) + 1);
    const x = side * Math.min(u - 1.236, 2.71);
    const width = 1.296;
    for (let i = 0; i < count; i++) {
      const z = -Math.min(d - 1.682, front + i * 1.439);
      // Desks face a shared low partition, unlike the rows in teaching rooms.
      const direction = -side * H;
      add('office', x, z, direction, 0, 1.301, 1);
      const p = group(b, x, 0, z, direction);
      box(p, 0, 0.715, -0.318, width, 1.285, 0.05, theme);
      box(p, 0, 1.366, -0.318, width + 0.02, 0.028, 0.059, steel);
      box(p, 0.618, 0.721, 0, 0.033, 1.292, 0.646, steel);
      box(p, -0.475, 0.835, 0, 0.179, 0.086, 0.31, i % 2 ? 0xd9c49d : offWhite);
      blob(b, x - side * 0.184, z, 2.12, 1.968, 0.42, 0.081);
      collide(x - side * 0.187, z, 1.11, width, 1.38);
    }
  }
}

function trolley({ b, collide }, x, z) {
  const t = group(b, x, 0, z);
  for (const k of sides)
    for (const s of sides) {
      cyl(t, 0.356 * s, 0.602, 0.227 * k, 0.018, 0.018, 0.9, steel);
      cyl(t, 0.356 * s, 0.133, 0.227 * k, 0.066, 0.066, 0.044, charcoal).rotation.z = H;
    }
  for (const y of [0.253, 0.56, 0.95]) {
    box(t, 0, y, 0, 0.76, 0.059, 0.498, steel);
    for (const k of sides) box(t, k * 0.356, y + 0.059, 0, 0.041, 0.099, 0.46, 0xd2d2c7);
  }
  for (const k of [-1, 0, 1]) {
    const i = k + 1;
    box(t, k * 0.205, 0.677, 0, 0.184, 0.177, 0.276, [teal, offWhite, blue][i]);
    cyl(t, k * 0.193, 1.096, 0, 0.065, 0.068, 0.231, offWhite);
    cyl(t, k * 0.193, 1.225, 0, 0.041, 0.041, 0.037, [blue, teal, 0xb95445][i]);
  }
  collide(x, z, 0.783, 0.495, 1.24);
}

function healthCenter(ctx) {
  const { b, d, u, code, collide, add } = ctx;
  flat(b, 0, 0.075, -d / 2, u * 2 - 0.215, d - 0.24, 0xe3e1d8);
  for (const s of sides) {
    box(b, s * (u - 0.126), 0.509, -d / 2, 0.043, 0.887, d - 0.284, 0xc29873);
    box(b, s * (u - 0.132), 0.973, -d / 2, 0.067, 0.057, d - 0.284, wood);
  }
  if (code === '4111') {
    // Wood headboards, folded turquoise quilts, folding curtains and bed tables.
    for (let j = 0; j < 3; j++) {
      const z = -3.262 - j * 3.34,
        x = 0.992;
      const bed = group(b, x, 0, z);
      blob(b, x, z, 3.732, 2.196, 0.65, 0.083);
      for (const s of sides) {
        box(bed, 0.994 * s, 0.501, 0, 0.092, 0.887, 1.026, wood);
        box(bed, 0.994 * s, 0.956, 0, 0.102, 0.078, 0.935, 0x815337);
      }
      box(bed, 0, 0.465, 0, 2, 0.181, 1.028, wood);
      box(bed, 0, 0.639, 0, 1.907, 0.178, 0.993, 0xf9f8e8);
      box(bed, 0.682, 0.784, 0, 0.414, 0.138, 0.695, offWhite);
      box(bed, -0.615, 0.784, 0, 0.544, 0.109, 0.964, teal);
      box(bed, -0.619, 0.882, 0, 0.528, 0.09, 0.921, 0x65b8ae);
      cyl(bed, -0.374, 0.851, 0, 0.073, 0.073, 0.93, teal).rotation.x = H;
      box(bed, 0.032, 1.039, 0, 0.435, 0.054, 1.112, 0xbf925e);
      box(bed, 0.034, 0.583, 0.535, 0.069, 0.942, 0.041, charcoal);
      collide(x, z, 2.12, 1.138, 1.1);
      const rail = z + 1.492;
      box(b, 0.886, 3.156, rail, 2.965, 0.053, 0.056, steel);
      for (const k of [-0.405, 2.106]) cyl(b, k, 3.4, rail, 0.018, 0.018, 0.498, steel);
      const length = j === 1 ? 1.644 : 0.586;
      for (let i = 0; i < 8; i++) {
        box(
          b,
          2.231 - (length * (i + 0.5)) / 8,
          1.748,
          rail + 0.055 * (i % 2),
          length / 8 + 0.003,
          2.76,
          0.086,
          i % 2 ? 0xe4d6bd : 0xf5edd7
        );
      }
      collide(2.231 - length / 2, rail, length, 0.14, 3.156);
    }
    trolley(ctx, -1.771, -2.68);
    casework(ctx, -1.246, -d + 0.535);
    add('sofa', -1.824, -7.563, H);
    collide(-1.824, -7.563, 0.936, 2.108, 1.131);
  } else {
    counter(ctx, -1.5, -3.508, 1.565, 0x608a82);
    // Dial scale with a red platform and a separate eye chart.
    const x = -1.655;
    box(b, x, 0.146, -1.45, 0.65, 0.108, 0.723, 0x6c706b);
    box(b, x, 0.211, -1.45, 0.611, 0.04, 0.684, 0xb33839);
    cyl(b, x, 0.821, -1.749, 0.034, 0.034, 1.372, steel);
    for (const [z, r, c] of [
      [-1.716, 0.267, charcoal],
      [-1.688, 0.249, offWhite],
    ])
      cyl(b, x, 1.541, z, r, r, 0.032, c, 28).rotation.x = H;
    for (let j = 0; j < 20; j++) {
      const a = (j * PI) / 10;
      box(
        b,
        x + 0.209 * Math.sin(a),
        1.541 + 0.209 * Math.cos(a),
        -1.662,
        0.011,
        0.039,
        0.009,
        charcoal
      ).rotation.z = -a;
    }
    box(b, x, 1.62, -1.649, 0.012, 0.176, 0.009, 0xc63638);
    collide(x, -1.45, 0.652, 0.732, 1.836);
    const chart = group(b, -u + 0.183, 0, -5.296, H);
    box(chart, 0, 1.659, 0, 0.799, 1.202, 0.073, charcoal);
    panel(chart, 0, 1.657, 0.041, 0.669, 1.069, offWhite);
    for (let j = 0; j < 6; j++)
      for (let k = -1; k <= 1; k++) {
        const l = 0.096 - j * 0.01;
        const e = group(chart, k * 0.178, 2.061 - j * 0.153, 0.053);
        e.rotation.z = (j + 2 * k) * H;
        box(e, -l * 0.4, 0, 0, l * 0.2, l, 0.009, charcoal);
        for (const n of [-1, 0, 1]) box(e, 0, l * 0.4 * n, 0, l, l * 0.2, 0.009, charcoal);
      }
    add('sofa', u - 0.791, -2.11, -H);
    collide(u - 0.791, -2.11, 0.953, 2.086, 1.165);
    trolley(ctx, 1.627, -5.262);
    for (const s of sides) {
      add('office', s * 1.396, -9.126, PI);
      collide(s * 1.396, -9.316, 1.013, 1.167, 1.312);
      casework(ctx, s * 1.495, -d + 0.536);
    }
  }
}

export function groundOffice(ctx) {
  if (ctx.code === '4110' || ctx.code === '4111') healthCenter(ctx);
  else office(ctx);
}
