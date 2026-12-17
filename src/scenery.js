import {
  T,
  withSeed,
  V,
  group,
  box,
  flat,
  panel,
  ball,
  beam,
  cyl,
  rock,
  mesh,
  surface,
  mat,
  canvas,
  mapped,
  tile,
  grain,
  rand,
  pick,
  random,
  PI,
  TAU,
  label,
  blob,
} from './kit.js';

const greens = [0x387444, 0x75a837, 0x507e2e, 0x639936, 0x3e893b, 0x7fa642, 0x497c35];
// Alpha-clipped branch cards let daylight and views through a canopy at eye level.
const bark = [0x615646, 0x504339, 0x665447, 0x544b3e];
function spray(evergreen) {
  const t = canvas(512, 512, (c, w, h) => {
    function limb(x, z, a, r, d) {
      const u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r;
      c.strokeStyle = d > 2 ? '#615f48' : '#77754d';
      c.lineWidth = d * 0.68 + 0.34;
      c.beginPath();
      c.moveTo(x, z);
      c.lineTo(u, v);
      c.stroke();
      if (d > 0) {
        for (const s of [-1, 1]) limb(u, v, a + s * rand(0.26, 0.98), r * rand(0.51, 0.905), d - 1);
        if (d > 2) limb(u, v, a + rand(-0.38, 0.38), r * 0.889, d - 1);
      }
      if (d < 2)
        for (let k = 0; k < 13; k++) {
          const ang = a + rand(-2.8, 2.8);
          const xx = u + Math.cos(ang) * rand(2, 23),
            yy = v + Math.sin(ang) * rand(2, 26);
          const size = rand(6, 15);
          c.fillStyle = pick(
            evergreen
              ? ['#365137', '#264b35', '#506a46', '#44643d']
              : ['#3c5c25', '#355629', '#69853c', '#5a752f', '#4b7332', '#849350', '#46642e']
          );
          c.beginPath();
          c.ellipse(xx, yy, size, evergreen ? 2.1 : size * 0.409, ang, 0, TAU);
          c.fill();
        }
    }
    for (let j = 0; j < 9; j++) limb(256, 266, (TAU * j) / 9, 67, 4);
    if (evergreen)
      withSeed(8791, () => {
        for (let j = 0; j < 8; j++) limb(256, 256, (TAU * j) / 8, rand(19, 45), 4);
      });
  });
  const m = mat(0xffffff, { map: t, alphaTest: 0.44, side: T.DoubleSide, vertexColors: true });
  m.shadowSide = T.FrontSide;
  return m;
}
export const foliage = spray(false),
  needles = spray(true);
export class Branches {
  pos = [];
  uv = [];
  tints = [];
  idx = [];
  normals = [];
  add(x, y, z, w, h, a, tilt, tone, tint) {
    const at = this.pos.length / 3,
      cos = Math.cos(a),
      sin = Math.sin(a);
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      this.pos.push(
        x + cos * w * i - sin * j * h * Math.sin(tilt),
        y + j * h * Math.cos(tilt),
        z + sin * i * w + cos * j * h * Math.sin(tilt)
      );
      this.uv.push((i + 1) / 2, (j + 1) / 2);
      const t = tone * (1 + j * 0.16);
      if (tint) this.tints.push(t * tint[0], t * tint[1], t * tint[2]);
      else this.tints.push(t * 0.9, t, t * 0.928);
      const n = V(-sin * 0.55 + i * cos * 0.46, 0.815 + j * 0.088, cos * 0.55 + i * sin * 0.46).normalize();
      this.normals.push(n.x, n.y, n.z);
    }
    this.idx.push(at, at + 1, at + 2, at + 2, at + 3, at);
  }
  emit(g, m) {
    const geo = new T.BufferGeometry();
    for (const [k, a, d] of [
      ['position', this.pos, 3],
      ['normal', this.normals, 3],
      ['color', this.tints, 3],
      ['uv', this.uv, 2],
    ])
      geo.setAttribute(k, new T.Float32BufferAttribute(a, d));
    geo.setIndex(this.idx);
    mesh(g, geo, m);
  }
}
export function tree(g, x, z, h = 8) {
  const leaves = new Branches(),
    b = pick(bark),
    k = h / 8;
  const base = V(x, 0, z),
    joint = V(x + rand(-0.36, 0.36), h * 0.336, z + rand(-0.4, 0.4));
  beam(g, base, joint, 0.316 * k, b, 0.181 * k, 9);
  for (let j = 0; j < 4; j++)
    beam(
      g,
      V(x + 0.444 * k * Math.cos(j * 1.57), 0.015, z + 0.453 * k * Math.sin(j * 1.57)),
      V(x, h * 0.141, z),
      0.149 * k,
      b,
      0.091 * k,
      5
    );
  const q = rand(0, TAU),
    tone = rand(0.89, 1.41);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.407 + q,
      r = (i < 6 ? rand(0.179, 0.309) : 0.087) * h;
    const top = V(x + Math.sin(a) * r, h * (i < 6 ? rand(0.553, 0.757) : 0.872), z + Math.cos(a) * r);
    const fork = joint.clone().lerp(top, 0.593);
    fork.y -= rand(0.17, 0.55);
    beam(g, joint, fork, k * 0.111, b, k * 0.069, 6);
    const scale = rand(0.163, 0.212) * h;
    for (let j = 0; j < 3; j++) {
      const angle = a + j * 2.095;
      const t = top
        .clone()
        .add(V(scale * 0.54 * Math.sin(angle), rand(-0.239, 0.291) * scale, scale * 0.54 * Math.cos(angle)));
      beam(g, fork, t, 0.077 * k, b, 0.022 * k, 5);
      for (let m = 0; m < 4; m++) {
        const w = scale * rand(0.69, 1.08);
        leaves.add(
          t.x + rand(-0.27, 0.27) * scale,
          t.y + rand(-0.39, 0.448) * scale,
          t.z + rand(-0.27, 0.27) * scale,
          w,
          w * 0.773,
          angle + 1.523 * m,
          rand(-1.42, 0.88),
          tone * (i < 6 ? 0.92 : 1.124)
        );
      }
    }
  }
  leaves.emit(g, foliage);
  blob(g, x, z, h * 0.969, h * 0.909, 0.39, 0.083);
}
export function bush(g, x, y, z, w, h, d) {
  const leaves = new Branches();
  const base = rock(g, x, y, z, w * 0.787, h * 0.877, d * 0.803, pick([0x2d4c22, 0x405729, 0x344919]), 1);
  for (let j = 0; j < 9; j++) {
    const a = j * 2.404;
    leaves.add(
      x + w * 0.51 * Math.cos(a),
      y + rand(-0.18, 0.37) * h,
      z + d * 0.53 * Math.sin(a),
      0.69 * Math.max(w, d),
      h * 0.86,
      a + PI * 0.5,
      rand(-1.3, 0.44),
      rand(0.87, 1.42)
    );
  }
  leaves.emit(g, foliage);
}
export function pine(g, x, z, h) {
  const leaves = new Branches();
  cyl(g, x, h * 0.5, z, 0.09, 0.344, h, 0x524338, 10);
  for (let j = 0; j < 15; j++) {
    const y = 2.8 + ((h - 3.1) * j) / 14,
      r = 3.53 * (1 - Math.pow(j / 15, 2.4)) + 0.205;
    for (let i = 0; i < 8; i++) {
      const a = j * 0.85 + (i * TAU) / 8,
        len = rand(0.654, 1.24) * r;
      const dx = len * Math.sin(a),
        dz = len * Math.cos(a);
      beam(g, V(x, y, z), V(x + dx, y + 0.48, z + dz), 0.062, 0x574435, 0.023, 5);
      for (let k = 1; k <= 3; k++) {
        leaves.add(
          x + (dx * k) / 3,
          y + 0.65 * (k / 3) ** 2,
          z + (dz * k) / 3,
          r * 0.347 + 0.112,
          0.576,
          -a,
          rand(-1.1, 0.2),
          rand(0.62, 1.16)
        );
      }
    }
  }
  leaves.emit(g, needles);
  blob(g, x, z, 7.1, 6.8, 0.52, 0.082);
}
const leafMat = mat(0xffffff, { side: T.DoubleSide, vertexColors: true });
export function palm(g, x, z, h) {
  const pt = V(x + rand(-0.58, 0.58), h, z + rand(-0.58, 0.58));
  beam(g, V(x, 0, z), pt, 0.225, 0x957354, 0.14, 9);
  for (let i = 1; i < 24; i++) {
    const a = V(x, 0, z).lerp(pt, i / 24);
    cyl(g, a.x, a.y, a.z, 0.23 - i * 0.003, 0.24 - i * 0.0035, 0.084, 0x75523d, 9);
  }
  const verts = [],
    idx = [],
    colors = [];
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4,
      u = Math.cos(a),
      v = Math.sin(a),
      length = rand(3.1, 4.4) * (j >= 11 ? 0.68 : 1);
    const co = new T.Color(pick(greens)).multiplyScalar(0.65 + j * 0.049);
    const point = (t, side, sag) => [
      pt.x + t * length * u + v * side,
      pt.y + length * (t * (1.18 + j * 0.093) - 1.8 * t * t) - sag,
      pt.z + t * length * v - u * side,
    ];
    for (const s of [-1, 1])
      for (let i = 0; i < 16; i++) {
        const t = i / 16,
          w = (0.15 + 0.37 * Math.sin(PI * t)) * (1 - t * 0.42) * rand(0.81, 1.16);
        const at = verts.length / 3;
        verts.push(
          ...point(t, 0, 0),
          ...point(t + 0.06, 0, 0),
          ...point(t + 0.139, w * s, w * 0.76),
          ...point(t + 0.097, w * s, w * 0.64)
        );
        idx.push(at, at + 1, at + 2, at + 2, at + 3, at);
        for (const k of [1.13, 1, 0.64, 0.7]) colors.push(co.r * k, co.g * k, co.b * k);
      }
  }
  surface(g, verts, idx, leafMat, null, colors);
  blob(g, x, z, 3, 3, 0.52);
}
export function bed(g, x, z, w, d) {
  box(g, x, 0.19, z, w, 0.38, d, 0xe3ceb0);
  box(g, x, 0.4, z, w - 0.22, 0.12, d - 0.22, 0x595238);
  const n = Math.ceil(w * d * 0.78);
  for (let j = 0; j < n; j++) {
    const a = x + rand(0.6 - w / 2, w / 2 - 0.6),
      b = z + rand(0.6 - d / 2, d / 2 - 0.6);
    const h = rand(0.5, 0.97);
    bush(g, a, 0.738, b, 0.86, h * 0.79, 0.79);
    if (random() > 0.55)
      for (let k = 0; k < 4; k++)
        rock(
          g,
          a + rand(-0.4, 0.4),
          0.66 + h * 0.71,
          b + rand(-0.3, 0.3),
          0.14,
          0.095,
          0.14,
          pick([0xff9170, 0xff5f7d, 0xf15782, 0xffefc9])
        );
  }
}
export const lights = mat(0xfff5d4, { emissive: 0xffcc75, emissiveIntensity: 0.12 });
export const litGlass = mat(0x406077, { emissive: 0xffca75, emissiveIntensity: 0 });
export function lamp(g, x, z, dir = 1) {
  cyl(g, x, 2.8, z, 0.062, 0.115, 5.6, 0x304151, 8);
  cyl(g, x, 0.41, z, 0.152, 0.19, 0.82, 0x37424c, 8);
  beam(g, V(x, 5.29, z), V(x + dir * 1.3, 5.91, z), 0.057, 0x344557);
  box(g, x + dir * 1.4, 5.91, z, 1, 0.15, 0.38, 0x303e51);
  box(g, x + dir * 1.4, 5.83, z, 0.89, 0.06, 0.32, lights);
}
export function bench(g, x, z, yaw = 0) {
  const b = group(g, x, 0.02, z, yaw);
  for (let i = 0; i < 4; i++) box(b, 0, 0.49, -0.255 + i * 0.165, 2.45, 0.073, 0.145, 0xac693e);
  for (let i = 0; i < 3; i++) box(b, 0, 0.67 + i * 0.15, -0.28, 2.45, 0.125, 0.083, 0xb9744b);
  for (const d of [-0.94, 0.94]) {
    box(b, d, 0.6, -0.28, 0.09, 0.94, 0.09, 0x283646);
    box(b, d, 0.225, 0.18, 0.13, 0.45, 0.13, 0x344651);
    box(b, d, 0.41, 0, 0.13, 0.09, 0.65, 0x344651);
  }
  blob(b, 0, 0, 4, 1.5);
}
const metal = 0x303847;
export function scooter(g, x, z, yaw, paint) {
  const b = group(g, x, 0, z, yaw);
  for (const s of [-0.63, 0.63]) {
    cyl(b, 0, 0.24, s, 0.23, 0.23, 0.15, 0x202335, 12).rotation.z = PI / 2;
    cyl(b, 0, 0.24, s, 0.119, 0.119, 0.17, 0x9e9c95, 12).rotation.z = PI / 2;
  }
  const color = paint ?? pick([0xd04843, 0xe2dfd0, 0x275979, 0x95b3a9, 0xe5ac48, 0x545d7c]);
  box(b, 0, 0.265, 0, 0.43, 0.11, 0.91, metal);
  ball(b, 0, 0.54, 0.39, 0.305, 0.29, 0.55, color, 8);
  ball(b, 0, 0.76, 0.318, 0.292, 0.085, 0.53, 0x24212c, 8);
  box(b, 0, 0.598, -0.48, 0.49, 0.71, 0.23, color).rotation.x = -0.35;
  beam(b, V(0, 0.32, -0.63), V(0, 1, -0.414), 0.057, metal);
  box(b, 0, 1, -0.42, 0.83, 0.06, 0.08, metal);
  ball(b, 0, 1.02, -0.48, 0.24, 0.125, 0.18, color, 8);
  box(b, 0, 1.02, -0.64, 0.22, 0.11, 0.04, 0xf5f4c4);
  blob(b, 0, 0, 1.4, 2.7);
}
export function roadSigns(g, x, z) {
  cyl(g, x, 2.95, z, 0.082, 0.11, 5.9, 0x526265);
  box(g, x - 1.64, 5.71, z, 3.5, 0.105, 0.1, 0x485866);
  box(g, x - 1.57, 5.32, z, 3.34, 0.89, 0.14, 0xf8f3d6);
  panel(
    g,
    x - 1.57,
    5.32,
    z + 0.075,
    3.23,
    0.8,
    label('三民路三段', '#007b61', '#fffdeb', 4, { scale: 0.56, sub: 'Sec. 3, Sanmin Rd.' })
  );
  box(g, x - 1.57, 4.49, z, 1.56, 0.6, 0.47, 0x27303a);
  for (let i = 0; i < 3; i++) {
    cyl(
      g,
      x - 2.04 + i * 0.47,
      4.5,
      z + 0.25,
      0.185,
      0.185,
      0.1,
      [0x793339, 0x946432, 0x4ff2b0][i],
      16
    ).rotation.x = PI / 2;
  }
}
