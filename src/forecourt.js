import { eastInset } from './grove.js';
import { pavers } from './gatePaving.js';
import { campusMark } from './campusMark.js';
import {
  T,
  PI,
  TAU,
  V,
  box,
  ball,
  flat,
  beam,
  cyl,
  group,
  mesh,
  panel,
  label,
  mat,
  tile,
  canvas,
  rand,
  pick,
  grain,
  withSeed,
  mapped,
  blob,
} from './kit.js';
import { lights } from './scenery.js';
import { landing } from './layout.js';

// A tileable irregular stone pavement. Cut a Voronoi cell around each
// seed, then paint slightly inset stones over the mortar.
export function brokenStone() {
  return canvas(1024, 1024, (c, w, h) => {
    c.fillStyle = '#88837e';
    c.fillRect(0, 0, w, h);
    const n = 20,
      d = w / n;
    const seeds = Array.from({ length: n * n }, () => [rand(0.03, 0.97), rand(0.03, 0.97)]);
    function point(i, j) {
      const [x, z] = seeds[((j + n) % n) * n + ((i + n) % n)];
      return [(x + i) * d, (z + j) * d];
    }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const [x, y] = point(i, j);
        let poly = [
          [-100, -100],
          [100, -100],
          [100, 100],
          [-100, 100],
        ];
        for (let v = -2; v <= 2; v++)
          for (let u = -2; u <= 2; u++) {
            if (!u && !v) continue;
            const [a, b] = point(i + u, j + v),
              dx = a - x,
              dy = b - y;
            const t = (dx * dx + dy * dy) / 2;
            const clip = [];
            for (let k = 0; k < poly.length; k++) {
              const [px, py] = poly[k],
                [qx, qy] = poly[(k + 1) % poly.length];
              const f = px * dx + py * dy - t,
                g = qx * dx + qy * dy - t;
              if (f <= 0) clip.push([px, py]);
              if (f > 0 !== g > 0)
                clip.push([px + ((qx - px) * f) / (f - g), py + ((qy - py) * f) / (f - g)]);
            }
            poly = clip;
          }
        const stone = pick([
          '#dfdbce',
          '#ded9cb',
          '#e5dfd1',
          '#e1dccc',
          '#d1cdc0',
          '#d3d0bf',
          '#b8b9aa',
          '#d8cab9',
          '#718385',
          '#939c96',
          '#ccbea9',
          '#d4beb0',
        ]);
        for (const sx of [-w, 0, w])
          for (const sy of [-h, 0, h]) {
            if (x + sx < -90 || x + sx > w + 90 || y + sy < -90 || y + sy > h + 90) continue;
            c.beginPath();
            for (const [p, q] of poly) c.lineTo(x + sx + p * 0.965, y + sy + q * 0.965);
            c.closePath();
            c.fillStyle = stone;
            c.fill();
            c.lineWidth = 1.24;
            c.strokeStyle = '#e9e6dbbd';
            c.stroke();
          }
      }
    grain(c, w, h, 34);
  });
}
function rounded(parent, x, y, z, w, h, depth, r, color) {
  const path = new T.Shape(),
    l = -w / 2,
    b = -h / 2,
    t = h / 2,
    k = w / 2;
  path.moveTo(l + r, b);
  path.lineTo(k - r, b);
  path.quadraticCurveTo(k, b, k, b + r);
  path.lineTo(k, t - r);
  path.quadraticCurveTo(k, t, k - r, t);
  path.lineTo(l + r, t);
  path.quadraticCurveTo(l, t, l, t - r);
  path.lineTo(l, b + r);
  path.quadraticCurveTo(l, b, l + r, b);
  const geo = new T.ExtrudeGeometry(path, {
    depth,
    curveSegments: 5,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
  });
  mesh(parent, geo, color, x, y, z);
}
// The broad blue letters stand proud of the sign. Glyphs use a 10 x 16 grid.
function word(g, str, x, y, z, h, w, color) {
  const letters = {
    T: [
      [0, 0, 10, 3],
      [3, 3, 4, 13],
    ],
    I: [[2.3, 0, 5.4, 16]],
    H: [
      [0, 0, 3.46, 16],
      [6.54, 0, 3.46, 16],
      [3.46, 6, 3.08, 3.33],
    ],
    E: [
      [0, 0, 3.64, 16],
      [3.64, 0, 6.36, 3.1],
      [3.64, 6, 5.8, 3.06],
      [3.64, 12.94, 6.36, 3.06],
    ],
  };
  const space = w / str.length;
  [...str].forEach((ch, i) => {
    const b = group(g, x + space * (i - (str.length - 1) / 2), y, z);
    const c = ch === 'I' ? 0x181525 : color;
    const shape = new T.Shape();
    if (letters[ch]) {
      for (const [xx, yy, ww, hh] of letters[ch])
        box(
          b,
          (xx + ww / 2 - 5) * space * 0.087,
          ((8 - yy - hh / 2) * h) / 16,
          0,
          ww * space * 0.087,
          (hh * h) / 16,
          0.082,
          c
        );
      return;
    }
    if (ch === 'A') {
      shape.moveTo(0, 0);
      shape.lineTo(2.1, 16);
      shape.lineTo(7.9, 16);
      shape.lineTo(10, 0);
      shape.lineTo(6.36, 0);
      shape.lineTo(6.1, 3.4);
      shape.lineTo(3.9, 3.4);
      shape.lineTo(3.64, 0);
      const hole = new T.Path();
      hole.moveTo(4.03, 6.23);
      hole.lineTo(5, 13.51);
      hole.lineTo(5.97, 6.23);
      shape.holes.push(hole);
    } else if (ch === 'N') {
      box(b, 0.3 * space, 0.396 * h, 0, 0.286 * space, 0.202 * h, 0.082, 0x17141e);
      for (const [a, b] of [
        [0, 0],
        [0, 16],
        [3.35, 16],
        [6.92, 7.16],
        [6.92, 11.6],
        [10, 11.6],
        [10, 0],
        [6.8, 0],
        [3.08, 8.81],
        [3.08, 0],
      ])
        shape.lineTo(a, b);
    } else if (ch === 'U') {
      shape.moveTo(0, 16);
      shape.lineTo(0, 4);
      shape.bezierCurveTo(0, -1.64, 10, -1.64, 10, 4);
      shape.lineTo(10, 16);
      shape.lineTo(6.39, 16);
      shape.lineTo(6.39, 4);
      shape.bezierCurveTo(6.39, 2.03, 3.61, 2.03, 3.61, 4);
      shape.lineTo(3.61, 16);
    } else {
      shape.moveTo(10, 10);
      shape.lineTo(10, 12);
      shape.bezierCurveTo(10, 17.7, 0, 17.7, 0, 12);
      shape.lineTo(0, 4);
      shape.bezierCurveTo(0, -1.68, 10, -1.68, 10, 4);
      shape.lineTo(10, ch === 'G' ? 8.86 : 6);
      if (ch === 'G') {
        shape.lineTo(5.28, 8.86);
        shape.lineTo(5.28, 6.3);
        shape.lineTo(6.43, 6.3);
      } else shape.lineTo(6.43, 6);
      shape.lineTo(6.43, 4.1);
      shape.bezierCurveTo(6.43, 2.2, 3.57, 2.2, 3.57, 4.1);
      shape.lineTo(3.57, 11.92);
      shape.bezierCurveTo(3.57, 13.89, 6.43, 13.89, 6.43, 11.92);
      shape.lineTo(6.43, 10);
    }
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.082, bevelEnabled: false, curveSegments: 9 });
    geo.translate(-5, -8, -0.041);
    geo.scale(space * 0.087, h / 16, 1);
    mesh(b, geo, c);
  });
}
function schoolSign(g, obstacle) {
  const z = -33.46;
  const b = group(g, 0, 0.046, z);
  const blue = 0x1722a3,
    white = 0xfaf9f6;
  box(b, 0, 0.076, 0, 2.87, 0.152, 0.656, 0x1b3692);
  rounded(b, 0, 0.566, -0.099, 2.36, 0.833, 0.188, 0.137, white);
  rounded(b, 0, 0.416, 0.095, 2.268, 0.448, 0.035, 0.083, 0x898e9c);
  rounded(b, 0, 0.927, -0.093, 2.499, 0.594, 0.21, 0.127, white);
  rounded(b, 0, 1.298, -0.084, 1.61, 0.26, 0.184, 0.05, white);
  panel(
    b,
    0.071,
    1.303,
    0.11,
    1.394,
    0.174,
    label('國立臺中科技大學', null, '#1d2330', 8, { scale: 0.847, weight: 900 })
  );
  campusMark(b, -0.682, 1.304, 0.123, 0.101);
  word(b, 'TAICHUNG', 0, 0.921, 0.161, 0.469, 2.451, blue);
  word(b, 'TECH', 0, 0.414, 0.175, 0.337, 1.25, white);
  panel(b, 0, 0.87, -0.135, 2.2, 0.43, label('國立臺中科技大學', null, '#242d52', 5.2, { scale: 0.627 }), PI);
  blob(g, 0, z, 3.83, 1.44, 0.67, 0.08);
  obstacle(0, z, 2.89, 0.71, 1.5);
}
function displayWall(g, obstacle) {
  // A curved display with an original, non-event-specific graphic.
  const paint = canvas(2048, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#246698');
    sky.addColorStop(0.46, '#63bbce');
    sky.addColorStop(1, '#c8e0db');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = ['#97d4d1', '#6690b5', '#758abf', '#abd481', '#dfb75f'][j];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 100; i++)
        ctx.lineTo((i * w) / 100, h - 103 + 22 * j + 47 * Math.cos(i * 0.095 + j * 0.68));
      ctx.lineTo(w, h);
      ctx.fill();
    }
    ctx.strokeStyle = '#fafff2cb';
    ctx.lineWidth = 5;
    for (let k = 0; k < 4; k++) {
      const x = 1264 + k * 169;
      ctx.strokeRect(x, 119, 151, 257);
      ctx.beginPath();
      ctx.arc(x + 73, 178, 50, PI, TAU);
      ctx.stroke();
      for (let j = 0; j < 6; j++) ctx.fillRect(x + 23, 194 + j * 26, 107, 8);
    }
    ctx.fillStyle = '#fffcf4';
    ctx.font = 'bold 98px "PingFang TC",sans-serif';
    ctx.fillText('國立臺中科技大學', 111, 203);
    ctx.font = '600 35px Arial';
    ctx.fillText('NATIONAL TAICHUNG UNIVERSITY OF SCIENCE AND TECHNOLOGY', 112, 278, 1054);
    ctx.font = 'bold 42px Arial';
    ctx.fillText('TAICHUNG TECH     /     SINCE 1919', 112, 392);
    grain(ctx, w, h, 9);
  });
  const banner = mat(0xffffff, { map: paint });
  // The near end turns towards the gate. Both lighting and collision
  // footprints are sampled from the same centreline as the printed faces.
  const offset = (t) => 0.882 - 2.09 * t + 0.176 * Math.sin(t * PI);
  for (const z of [-37.56, -41.69]) {
    const at = offset((-z - 36.38) / 6.41);
    cyl(g, at, 1.88, z, 0.024, 0.033, 3.639, 0x454d52);
    box(g, at, 3.658, z, 1.624, 0.044, 0.052, 0x36414d);
    for (const side of [-1, 1]) {
      const bulb = group(g, at + side * 0.729, 3.539, z);
      bulb.rotation.z = -0.396 * side;
      cyl(bulb, 0, 0, 0, 0.062, 0.086, 0.205, 0x373942);
      cyl(bulb, 0, -0.107, 0, 0.065, 0.065, 0.012, lights);
    }
  }
  const parts = 18;
  const at = (t) => [offset(t), -36.38 - 6.41 * t];
  for (let k = 0; k < parts; k++) {
    const [x1, z1] = at(k / parts),
      [x2, z2] = at((k + 1) / parts);
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      len = Math.hypot(x2 - x1, z2 - z1);
    const face = group(g, x, 0, z, Math.atan2(z1 - z2, x2 - x1));
    box(face, 0, 1.711, 0, len + 0.008, 2.412, 0.113, 0xdde7ed);
    for (const side of [-1, 1]) {
      const geo = new T.PlaneGeometry(len + 0.0015, 2.392);
      const uv = geo.attributes.uv;
      const j = side === 1 ? k : parts - k - 1;
      for (let n = 0; n < uv.count; n++) uv.setX(n, (j + uv.getX(n)) / parts);
      mesh(face, geo, banner, 0, 1.716, side * 0.06).rotation.y = side === 1 ? 0 : PI;
    }
    box(face, 0, 0.316, 0, len + 0.005, 0.569, 0.156, 0x909a9c);
    obstacle(x, z, Math.abs(x1 - x2) + 0.165, Math.abs(z1 - z2) + 0.065, 2.93);
  }
}
function grades(g, obstacle) {
  const pebble = mapped(tile('#bbb6ab', null, 0, 0, 64), 2, 1);
  const pink = mapped(tile('#ca9786', '#67504873', 27, 6, 22), 1, 1);
  const { half, split, start, run, rise, count, back, end } = landing;
  const finish = start - run * count,
    top = rise * count;
  function slope(x, w, a, b, y1, y2) {
    const grade = Math.atan2(y2 - y1, a - b),
      len = Math.hypot(a - b, y2 - y1);
    const parent = group(g, x, 0.046 + (y1 + y2) / 2, (a + b) / 2);
    parent.rotation.x = grade;
    box(parent, 0, -0.26, 0, w, 0.52, len, pebble);
    const n = Math.ceil(len / 1.6);
    for (let j = 1; j < n; j++) box(parent, 0, 0.001, len * (j / n - 0.5), w - 0.2, 0.005, 0.012, 0x8f867b);
    for (const side of [-1, 1]) box(parent, side * (w * 0.5 - 0.109), 0.004, 0, 0.055, 0.011, len, 0x736d68);
  }
  for (let i = 0; i < count; i++) {
    const y = 0.046 + (i + 1) * rise,
      z = start - (i + 0.5) * run;
    box(g, (split + half) / 2, y - 0.365, z, half - split, 0.73, run, pebble);
    box(g, (split + half) / 2, y - 0.012, z + run / 2 - 0.021, half - split, 0.026, 0.055, 0x868279);
  }
  slope((split - half) / 2, half + split, -31.44, finish, 0, top);
  for (const side of [-1, 1]) {
    const dx = side === 1 ? split : -half;
    const run = -31.44 - finish;
    const bar = group(g, dx, 0.067 + top / 2, (-31.44 + finish) * 0.5);
    bar.rotation.x = Math.atan2(top, run);
    box(bar, 0, 0.011, 0, 0.129, 0.063, Math.hypot(top, run), 0x79736c);
  }
  slope(0, 2 * half, finish, back, top, top);
  slope(0, 2 * half, back, end, top, 0);
  for (const side of [-1, 1]) {
    const x = side * half;
    box(g, x, 0.383, -37.83, 0.266, 0.74, 9.673, pink);
    box(g, x, 0.76, -37.83, 0.293, 0.085, 9.768, 0xbab4a6);
    obstacle(x, -37.83, 0.288, 9.786, 0.832);
    for (let k = 0; k <= 10; k++) {
      const a = (k * PI) / 20,
        cx = x + side * 1.54 * (1 - Math.cos(a)),
        cz = -33 + 1.54 * Math.sin(a);
      box(g, cx, 0.529, cz, 0.334, 1.054, 0.267, pink, -side * a);
      box(g, cx, 1.078, cz, 0.359, 0.113, 0.271, 0xb4b0a9, -side * a);
      if (k % 2 === 0) obstacle(cx, cz, 0.456, 0.482, 1.14);
    }
    blob(g, side * 7.7, -31.46, 7.15, 1.98, 0.5, 0.079);
    box(g, side * 7.7, 0.535, -31.46, 4.5, 1.056, 0.34, pink);
    box(g, side * 7.7, 1.085, -31.46, 4.56, 0.107, 0.394, 0xb8b5ae);
    obstacle(side * 7.7, -31.46, 4.56, 0.406, 1.15);
  }
  // Continuous landing in front of the sign, before the first riser.
  flat(
    g,
    (split + half) * 0.5,
    0.052,
    -32.87,
    half - split,
    3.37,
    mapped(tile('#b7b2a9', null, 0, 0, 63), 1.65, 1)
  );
  flat(g, 0, 0.061, -32.86, 0.238, 3.363, mapped(tile('#b88d76', '#8f7563', 2, 15, 15), 1, 1));
  for (const side of [-1, 1]) {
    for (let k = 0; k < 12; k++)
      box(g, side * (5.65 + 0.366 * k), 1.143, -31.46, 0.012, 0.009, 0.376, 0x867a6b);
    for (let k = 0; k < 18; k++)
      box(g, side * half, 0.806, -33.19 - 0.534 * k, 0.282, 0.012, 0.012, 0x837b71);
  }
  // Globe lamp beside the entrance wall on the west side.
  const lamp = group(g, -6.29, 0, -32.29);
  cyl(lamp, 0, 2.014, 0, 0.051, 0.086, 3.94, 0x77654e, 12);
  for (const side of [-1, 1]) {
    beam(lamp, V(0, 2.761, 0), V(side * 0.496, 3.077, 0), 0.038, 0x77654e);
    cyl(lamp, side * 0.496, 3.139, 0, 0.115, 0.057, 0.142, 0x796144);
    ball(lamp, side * 0.496, 3.359, 0, 0.172, 0.189, 0.172, 0xf7e4b8, 14);
  }
  cyl(lamp, 0, 3.94, 0, 0.13, 0.094, 0.124, 0x796144);
  ball(lamp, 0, 4.166, 0, 0.204, 0.212, 0.204, 0xfbe5af, 16);
  obstacle(-6.29, -32.29, 0.23, 0.23, 4.37);
  schoolSign(g, obstacle);
  displayWall(g, obstacle);
}
// Vertical-axis rotor, panel and interpretation plate by the garden seating.
function solarLamp(g, obstacle) {
  const x = 19.89 - eastInset,
    z = -43.26,
    b = group(g, x, 0, z, -PI / 2);
  const metal = 0xa2acb5;
  box(b, 0, 0.049, 0, 1.57, 0.086, 1.35, 0x869056);
  cyl(b, 0, 2.591, 0, 0.061, 0.089, 5.01, metal, 14);
  cyl(b, 0, 0.139, 0, 0.166, 0.173, 0.097, 0x596063, 16);
  for (const u of [-1, 1])
    for (const v of [-1, 1]) cyl(b, u * 0.101, 0.23, v * 0.101, 0.018, 0.018, 0.098, 0x8b9099, 6);
  box(b, 0, 1.014, 0.157, 0.36, 0.781, 0.197, metal);
  box(b, 0.125, 1.081, 0.262, 0.036, 0.093, 0.028, 0x48494d);
  for (const dy of [-0.327, -0.243]) box(b, 0, 1.008 + dy, 0.263, 0.219, 0.019, 0.016, 0x545c60);
  const panelTop = group(b, 0, 4.249, 0.42);
  panelTop.rotation.x = -0.614;
  box(panelTop, 0, 0, 0, 1.428, 0.848, 0.062, 0xd7dde7);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 5; j++)
      box(
        panelTop,
        (i - 3.5) * 0.173,
        (j - 2) * 0.159,
        0.038,
        0.166,
        0.152,
        0.016,
        (i + j) % 3 ? 0x243e70 : 0x334c7f
      );
  for (const side of [-1, 1]) beam(b, V(0, 3.45, 0), V(0.462 * side, 3.958, 0.584), 0.029, metal);
  box(b, 0, 3.828, 0.697, 0.58, 0.094, 0.19, 0x9ca2a7);
  box(b, 0, 3.764, 0.699, 0.505, 0.036, 0.15, lights);
  for (const sign of [-1, 1]) {
    cyl(b, 0, 5.032 + sign * 0.201, 0, 0.134, 0.132, 0.377, sign > 0 ? 0x9da9b4 : 0x236498, 14);
    for (let i = 0; i < 14; i++) {
      const p = (t) =>
        V(0.452 * sign * Math.sin(t), 5.068 + 0.485 * Math.cos(t), 0.073 * sign * Math.sin(2 * t));
      beam(b, p((PI * i) / 14), p((PI * (i + 1)) / 14), 0.031, metal);
    }
  }
  const base = group(b, -0.753, 0.061, 0.361);
  box(base, 0, 0.472, 0, 0.673, 0.931, 0.41, 0x989a97);
  const plate = group(base, 0, 1.027, 0.073);
  plate.rotation.x = -0.51;
  box(plate, 0, 0, 0, 0.749, 0.531, 0.052, 0xbbc2c5);
  panel(
    plate,
    0,
    0,
    0.031,
    0.698,
    0.492,
    mat(0xffffff, {
      map: canvas(384, 270, (c, w, h) => {
        c.fillStyle = '#559bcf';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#91b647';
        c.fillRect(0, 213, w, 57);
        c.fillStyle = '#fff786';
        c.font = '900 41px sans-serif';
        c.fillText('綠能光電景觀照明', 13, 53);
        c.fillStyle = 'white';
        c.fillRect(287, 77, 6, 148);
        c.fillRect(277, 153, 26, 41);
        c.fillStyle = '#223c69';
        c.fillRect(217, 83, 100, 44);
        for (let i = 0; i < 8; i++) c.fillRect(17, 79 + i * 16, 154 + (i % 3) * 14, 4);
      }),
    })
  );
  obstacle(x - 0.25, z, 0.93, 2.354, 5.6);
}
function serviceLanes(g) {
  const brick = mapped(tile('#938b78', '#5d574c88', 18, 28, 28, true), 1.9, 16);
  const east = withSeed(2904, () => mapped(pavers(false), 3.85, 30.42));
  const drain = mat(0xffffff, {
    map: canvas(128, 1024, (c, w, h) => {
      c.fillStyle = '#777772';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 64; j++) {
        c.fillStyle = '#353535';
        c.fillRect(7, 3 + 16 * j, 114, 8);
        c.fillStyle = '#a8a59d';
        c.fillRect(9, 2 + 16 * j, 112, 2);
      }
      c.fillStyle = '#656561';
      c.fillRect(60, 0, 9, h);
      grain(c, w, h, 18);
    }),
  });
  drain.map.repeat.y = 21;
  for (const [x, w] of [
    [30.89, 9.85],
    [-33.85, 10.55],
  ]) {
    flat(g, x, 0.042, -46, w, 78, x > 0 ? east : brick);
    for (const side of [-1, 1]) {
      const xx = x + (w / 2 - 0.241) * side;
      flat(g, xx, 0.047, -46, 0.32, 78, drain);
      for (const s of [-1, 1]) box(g, xx + s * 0.199, 0.045, -46, 0.08, 0.028, 78, 0xb1a692);
    }
    for (const z of [-17.38, -45.84, -74.48]) {
      const xx = x + (x > 0 ? 1.6 : -1.6);
      cyl(g, xx, 0.044, z, 0.378, 0.378, 0.019, 0x45423d, 24);
      cyl(g, xx, 0.055, z, 0.331, 0.331, 0.017, 0x68675f, 24);
      for (let i = -4; i <= 4; i++)
        box(g, xx, 0.064, z + i * 0.061, 2 * Math.sqrt(0.088 - (i * 0.061) ** 2), 0.005, 0.009, 0x373835);
    }
  }
  const mark = mat(0xffffff, {
    map: canvas(256, 256, (c) => {
      c.strokeStyle = '#f2ecdc';
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(95, 161, 70, 0.15, 1.45 * PI);
      c.stroke();
      c.beginPath();
      c.moveTo(83, 57);
      c.lineTo(99, 136);
      c.lineTo(169, 136);
      c.lineTo(205, 202);
      c.lineTo(233, 192);
      c.moveTo(90, 96);
      c.lineTo(153, 96);
      c.stroke();
      c.fillStyle = '#f2ecdc';
      c.beginPath();
      c.arc(80, 25, 18, 0, TAU);
      c.fill();
    }),
    transparent: true,
    alphaTest: 0.35,
  });
  for (let i = 0; i < 3; i++) {
    const zz = -16.64 - i * 3.24;
    flat(g, 32.437, 0.052, zz + 1.62, 5.466, 0.091, 0xdedac8);
    if (i === 2) flat(g, 32.437, 0.052, zz - 1.62, 5.466, 0.091, 0xdedac8);
    for (const x of [29.75, 35.128]) flat(g, x, 0.052, zz, 0.094, 3.164, 0xdedac8);
    if (i < 2) flat(g, 31.288, 0.055, zz, 1.346, 1.346, mark, -PI / 2);
  }
  // Stone transition at the outer ends of the mosaic paths.
  for (const side of [-1, 1]) {
    const slab = mapped(tile('#a39b8b', null, 0, 0, 48), 1, 5);
    for (const z of [-27.5, -61.5]) flat(g, side * 25.88, 0.064, z, 0.206, 4.91, slab);
  }
}
export function forecourt(g, obstacle) {
  serviceLanes(g);
  grades(g, obstacle);
  solarLamp(g, obstacle);
}
