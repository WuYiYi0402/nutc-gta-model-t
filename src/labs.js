// Taichung Tech IM room photos, CS and DDM inventories. All placements are in
// room-local coordinates. Capacities without a seating plan are layout targets.
import { box, cyl, flat, group, mat, tile, PI, blob } from './kit.js';
import { lights } from './scenery.js';
const H = PI / 2,
  sides = [-1, 1],
  paper = 0xe8e6dd,
  steel = 0x656c6d,
  ink = 0x262a30;
const floor = mat(0xffffff, { map: tile('#deded8', '#767d8086', 15, 16, 7) });
const carpet = mat(0xffffff, { map: tile('#777475', '#36353573', 7, 9, 29) });
function windowBay(b, x, z, yaw, w, blind, braced = false) {
  const frame = group(b, x, 0, z, yaw);
  box(frame, 0, 1.935, 0, w, 2.118, 0.06, steel);
  box(frame, 0, 1.936, 0.043, w - 0.079, 2.015, 0.028, 0xa3c2cd);
  for (const k of [-1, 0, 1]) box(frame, k * w * 0.25, 1.938, 0.071, 0.039, 2.056, 0.052, steel);
  box(frame, 0, 1.268, 0.075, w, 0.035, 0.059, steel);
  box(frame, 0, 0.878, 0.092, w + 0.064, 0.076, 0.217, paper);
  if (blind === 0x98583a) {
    for (let i = 0; i < 19; i++)
      box(
        frame,
        ((i - 9) * w) / 19,
        1.963,
        0.118 + (i % 2) * 0.031,
        w / 19 + 0.01,
        2.12,
        0.063,
        i % 2 ? 0x905039 : 0x995d44
      );
  } else {
    const h = blind ? 1.457 : 0.395;
    box(frame, 0, 3.015 - h / 2, 0.149, w - 0.024, h, 0.041, blind || 0xc9c4b5);
    box(frame, 0, 3.018 - h, 0.157, w - 0.024, 0.031, 0.063, 0x7f807d);
  }
  if (!braced) return;
  const height = 2.79,
    run = (w - 0.577) / 2,
    angle = Math.atan2(run, height);
  for (const s of sides) {
    const t = group(frame, s * (w / 2 - run / 2), 1.658, 0.294);
    t.rotation.z = s * angle;
    box(t, 0, 0, 0, 0.364, Math.hypot(height, run), 0.337, 0xebece6);
    box(t, 0, 1.115, 0.18, 0.378, 0.478, 0.051, 0xbebfb9);
    for (let j = -1; j <= 1; j++)
      for (let k = 0; k < 4; k++) box(t, j * 0.1, 0.941 + k * 0.115, 0.221, 0.038, 0.038, 0.035, 0x939695);
  }
}
function cooling({ b, w, d, story }) {
  for (const s of sides)
    for (const k of [0.315, 0.722]) {
      const x = s * w * 0.251,
        z = -d * k;
      box(b, x, story - 0.163, z, 0.815, 0.138, 0.829, 0xbeac81);
      cyl(b, x, story - 0.271, z, 0.364, 0.31, 0.111, 0xa7976e, 16);
      cyl(b, x, story - 0.326, z, 0.272, 0.258, 0.025, 0x856f4b, 16);
      cyl(b, x, story - 0.351, z, 0.112, 0.113, 0.032, 0xb9a576, 12);
      for (let j = 0; j < 12; j++) {
        const a = (2 * PI * j) / 12;
        box(
          b,
          x + 0.268 * Math.sin(a),
          story - 0.313,
          z + 0.268 * Math.cos(a),
          0.028,
          0.083,
          0.186,
          0xd5c7a5,
          a
        );
      }
    }
}
function printer(ctx, x, z) {
  const { b, collide } = ctx;
  box(b, x, 0.471, z, 0.875, 0.775, 0.652, 0xc9cac6);
  box(b, x, 0.962, z, 0.623, 0.243, 0.442, ink);
  box(b, x, 1.111, z, 0.617, 0.064, 0.465, steel);
  box(b, x, 0.966, z + 0.221, 0.514, 0.097, 0.046, 0x111719);
  box(b, x, 0.934, z + 0.327, 0.339, 0.017, 0.25, paper);
  collide(x, z, 0.911, 0.693, 1.134);
}
function sideStation(ctx, x, z, count, angle, spacing, kind) {
  const { b, add, collide } = ctx;
  const dx = Math.cos(angle),
    dz = -Math.sin(angle);
  const size = count * spacing;
  for (let j = 0; j < count; j++) {
    const t = spacing * (j + 0.5 - count * 0.5);
    add(kind, x + dx * t, z + dz * t, angle, 0, spacing / 0.884, 1);
  }
  const a = x + 0.192 * Math.sin(angle),
    c = z + 0.192 * Math.cos(angle);
  if (Math.abs(dx) > 0.5) collide(a, c, size, 0.982, 1.347);
  else collide(a, c, 0.982, size, 1.347);
  blob(
    b,
    a,
    c,
    Math.abs(dx) > 0.5 ? size + 0.236 : 1.38,
    Math.abs(dx) > 0.5 ? 1.38 : size + 0.236,
    0.48,
    0.081
  );
}
function projectRoom(ctx) {
  const { b, w, u, d, front: F, story, code, collide, add } = ctx;
  if (code === '2606') {
    box(b, 0, story - 0.14, -d / 2, w - 0.199, 0.082, d - 0.215, 0x188458);
    for (const s of sides)
      box(b, s * (u - 0.132), story * 0.487, -d / 2, 0.065, story - 0.182, d - 0.226, 0x199364);
    box(b, 0, story * 0.487, F + 0.05, w - 0.223, story - 0.182, 0.074, 0x137c50);
    windowBay(b, 0, F + 0.175, 0, w * 0.498, 0xe7d9bd);
    for (const s of sides)
      sideStation(ctx, s * (u - 0.733), -d * 0.5, 7, -s * H, 1.144, s < 0 ? 'birchPC' : 'cloudPC');
    // The photo covers a compact work bay. Keep its central floor free.
    for (const s of sides) {
      const x = s * (u - 1.577);
      box(b, x, 1.283, F + 0.603, 2.392, 2.389, 0.797, 0xe3e3dc);
      for (const k of [-1, 0, 1]) box(b, x + 0.761 * k, 1.291, F + 1.017, 0.734, 2.195, 0.056, 0xd4dbd5);
      collide(x, F + 0.606, 2.427, 0.976, 2.54);
    }
  } else if (code === '2601') {
    windowBay(b, -u + 0.201, -d / 2, H, 3.218, 0);
    for (const s of sides) sideStation(ctx, s * (u - 0.751), -d * 0.516, 5, -s * H, 1.008, 'birchPC');
    box(b, 0, 1.905, F + 0.101, 3.952, 1.571, 0.098, 0xd6e2df);
    box(b, 0, 1.108, F + 0.17, 3.962, 0.046, 0.203, steel);
    printer(ctx, 1.362, F + 0.623);
  } else {
    windowBay(b, 0, F + 0.11, 0, w - 0.794, 0x98583a);
    windowBay(b, u - 0.18, -d * 0.686, -H, 3.499, 0x98583a);
    for (const s of sides)
      for (const t of sides) {
        sideStation(ctx, s * 2.975, -3.859 + t * 0.312, 4, t > 0 ? 0 : PI, 1.037, 'cloudPC');
      }
    for (const s of sides) {
      const x = s * (u - 0.471);
      box(b, x, 1.238, -1.473, 0.679, 2.337, 2.334, 0xc5c8c4);
      for (let j = 0; j < 3; j++) {
        const z = -0.736 - j * 0.731;
        box(b, x - s * 0.344, 1.312, z, 0.039, 2.124, 0.701, paper);
        box(b, x - s * 0.375, 1.81, z, 0.033, 0.879, 0.585, 0x70878b);
      }
      collide(x, -1.473, 0.758, 2.378, 2.41);
    }
    printer(ctx, 2.175, F + 0.727);
  }
}
function networkLab(ctx) {
  const { w, u, d, b, code, front: F, layout } = ctx;
  cooling(ctx);
  const pale = code === '2407' || code === '2604';
  const kind = code === '2604' ? 'plainPC' : pale ? 'cloudPC' : 'birchPC';
  const brace = code === '2407' || code === '2401';
  const n = brace ? 3 : 2;
  for (let j = 0; j < n; j++)
    windowBay(b, (w - 0.59) * ((j + 0.5) / n - 0.5), F + 0.104, 0, (w - 0.61) / n, 0xcdbba8, brace);
  if (code === '2405') {
    // Two two-sided runs, opening onto an aisle down the length of the narrow room.
    for (const s of sides)
      for (const t of sides) {
        const count = t === s ? 13 : 12;
        sideStation(ctx, s * 1.528 + t * 0.308, -d * 0.501, count, t * H, 0.704, kind);
      }
  } else if (code === '2604') {
    for (const s of sides) {
      for (const center of [-2.066, -4.596])
        for (const t of sides)
          sideStation(ctx, s * 2.974, center + t * 0.312, 6, t === 1 ? 0 : PI, 0.785, kind);
      sideStation(ctx, s * 2.974, F + 0.674, 6, 0, 0.785, kind);
    }
    box(b, -u + 0.166, 2.649, -d / 2, 0.091, 0.792, d - 0.772, ink);
    for (let i = 0; i < 5; i++)
      box(b, -u + 0.221, 2.656, -d / 2 + ((i - 2) * (d - 0.8)) / 5, 0.027, 0.709, (d - 0.94) / 5, 0x737f7e);
  } else if (code === '2401') {
    // Six rows of ten stations, grouped in pairs with a continuous cross aisle.
    for (const z of [-2.43, -5.419, -8.42])
      for (const t of sides)
        for (const s of sides) sideStation(ctx, s * 2.256, z + t * 0.315, 5, t > 0 ? 0 : PI, 0.718, kind);
    box(b, -u + 0.203, 1.852, -d * 0.439, 0.114, 1.227, 2.398, 0x314f43);
  } else {
    for (const z of [-2.518, -5.995, -9.472])
      for (const t of sides)
        for (const s of sides) sideStation(ctx, s * 2.469, z + t * 0.316, 5, t > 0 ? 0 : PI, 0.788, kind);
    printer(ctx, 0, F + 1.235);
  }
  const ac = group(b, u - 0.207, 0, -d * 0.363, -H);
  box(ac, 0, 2.821, 0, 1.626, 0.492, 0.278, paper);
  box(ac, 0, 2.692, 0.152, 1.532, 0.068, 0.044, steel);
}
function computingLab(ctx, desk, monitor) {
  const { b, u, w, d, front: F, code, add, collide } = ctx;
  const image = code === '2504' || code === '2501',
    embedded = code === '2503' || code === '2706';
  const runs = d > 11 ? 3 : 2;
  for (const s of sides) {
    windowBay(b, s * w * 0.237, F + 0.165, 0, w * 0.403, 0xc4bdaa);
    for (let j = 0; j < runs; j++)
      sideStation(
        ctx,
        s * (u - 0.792),
        -2.538 - 3.126 * j,
        3,
        -s * H,
        0.962,
        embedded ? 'plainPC' : 'cloudPC'
      );
  }
  const shade = embedded ? 0x7c9188 : 0xc6a175;
  const x = 0,
    z = -d * 0.579,
    len = Math.max(2.138, d * 0.378);
  desk(b, x, z, 1.346, len, shade);
  for (const s of sides)
    for (const k of sides) {
      add('taskChair', s * 1.063, z + k * len * 0.269, s * H);
      if (embedded) {
        const unit = group(b, s * 0.236, 0, z + k * len * 0.269, s * H);
        monitor(unit, 0, -0.083);
        box(unit, 0.222, 0.82, 0.091, 0.152, 0.062, 0.186, 0x315141);
      }
    }
  collide(x, z, 2.657, len + 0.074, 1.353);
  printer(ctx, u - 1.342, F + 0.656);
  if (image) {
    const unit = group(b, -u + 1.4, 0, F + 0.706);
    box(unit, 0, 1.469, 0, 0.036, 1.105, 0.036, steel);
    box(unit, 0, 2.02, 0, 0.391, 0.251, 0.181, ink);
    cyl(unit, 0.069, 2.04, 0.157, 0.08, 0.071, 0.158, steel, 10).rotation.x = H;
    for (let i = 0; i < 3; i++)
      box(group(unit, 0, 0, 0, (i * PI * 2) / 3), 0, 0.538, 0.159, 0.039, 0.953, 0.039, steel).rotation.x =
        -0.31;
    collide(-u + 1.4, F + 0.706, 0.657, 0.722, 2.22);
  } else {
    const x = -u + 1.261;
    box(b, x, 1.135, F + 0.742, 0.819, 2.161, 0.762, 0x42484c);
    for (let k = 0; k < 9; k++) box(b, x, 0.364 + k * 0.207, F + 1.138, 0.707, 0.16, 0.035, ink);
    collide(x, F + 0.742, 0.852, 0.812, 2.23);
  }
}
export function fitLab(ctx, fixtures) {
  const { b, w, d, code, front: F, add, collide } = ctx;
  const { desk, monitor, ceiling, board, projector } = fixtures;
  const meeting = ctx.layout.kind === 'digitalMeeting';
  ceiling(ctx);
  flat(b, 0, 0.077, -d / 2, w - 0.23, d - 0.239, meeting ? carpet : floor);
  if (meeting) {
    board(ctx, 0xeaf2f0, 0, Math.min(w - 0.823, 4.67));
    projector(ctx);
    const uTable = code === '1403C',
      large = code === '1303';
    for (const s of sides) {
      const x = s * (uTable ? 1.793 : 1.164),
        z = -d * 0.468,
        len = large ? 4.287 : 3.827;
      desk(b, x, z, 0.791, len, 0xe1bd8b);
      for (let k = -2; k <= 2; k++) {
        const mid = z + (k * (len - 0.771)) / 4;
        add('taskChair', x + s * 0.738, mid, s * H);
        box(b, x - s * 0.222, 0.808, mid, 0.108, 0.024, 0.313, steel);
      }
      collide(x + s * 0.317, z, 1.538, len + 0.02, 1.151);
      if (!uTable || s === 1) {
        const end = z + (s * (len + 0.738)) / 2;
        desk(b, 0, end, uTable ? 4.376 : 3.118, 0.731, 0xe1bd8b);
        collide(0, end, uTable ? 4.376 : 3.118, 0.749, 0.804);
      }
      if (large)
        for (let j = -2; j <= 2; j++) {
          add('taskChair', s * (w / 2 - 0.612), z + j * 0.957, s * H);
        }
      for (let j = 0; j < 3; j++)
        box(b, s * (w / 2 - 0.171), 1.974, -1.59 - j * 2.109, 0.074, 1.839, 2.031, 0xd4d2ce);
    }
    if (uTable) {
      box(b, 0, 2.106, F + 0.199, 3.528, 1.989, 0.052, paper);
      box(b, 0, 1.114, F + 0.213, 3.528, 0.051, 0.066, ink);
    }
  } else if (ctx.layout.kind === 'computing') computingLab(ctx, desk, monitor);
  else if (/^26(01|05|06)$/.test(code)) projectRoom(ctx);
  else networkLab(ctx);
}
