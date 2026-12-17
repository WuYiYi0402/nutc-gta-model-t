// The playable character and the bus's first-person hands share these swatches.
import { T, PI, TAU, ball, surface, clamp, rand } from './kit.js';

export const playerLook = {
  skin: 0xcd907d,
  hair: 0x1c1a23,
  shirt: 0x202029,
  trousers: 0x1c1d26,
};

// Head coordinates are in millimetres. The cut wraps from a short straight
// fringe to clipped temples and a lower, tapered neckline.
export function cropHair(g, hair, sweep) {
  function outline(a, t, lift = 0) {
    const front = Math.cos(a),
      back = Math.max(-front, 0);
    const side = Math.abs(Math.sin(a));
    const edge =
      31.6 +
      1.8 * Math.sin(3 * a + 0.4) +
      1.16 * Math.cos(11 * a) +
      0.82 * Math.sin(23 * a) -
      6 * side ** 4 -
      12 * back -
      3.8 * Math.max(0, front) * Math.exp(-((Math.sin(a - 0.25) / 0.12) ** 2));
    const angle = t * 1.57;
    const radius = Math.sin(angle);
    const volume = Math.sin(t * PI);
    const bend = a + 0.25 * (1 - t) ** 2 + 0.065 * volume * Math.cos(3 * a);
    const c = Math.cos(bend);
    const x = Math.sin(bend) * radius * (83.5 + lift + 4.2 * volume) + 6 * (1 - radius);
    const y = edge + (133 - edge) * Math.cos(angle) + lift * (1 - t) + 2.2 * volume * Math.cos(3 * a);
    const z =
      4 +
      14 * (1 - radius) -
      Math.sign(c) * Math.abs(c) ** (c > 0 ? 0.69 : 1) * radius * (105 + lift + 4.4 * volume - 5 * back);
    return [x, y, z];
  }
  const count = 160;
  function shell(rings, point, color = hair) {
    const pos = [],
      indices = [],
      colors = [];
    for (let j = 0; j <= rings; j++) {
      for (let k = 0; k < count; k++) {
        const a = (k * TAU) / count,
          t = j / rings;
        const [p, value] = point(a, t);
        pos.push(...p);
        if (Array.isArray(value)) colors.push(...value);
        else colors.push(value, value, value * 1.035);
        const i = j * count + k,
          l = j * count + ((k + 1) % count);
        if (j) indices.push(i - count, l, i, l, i - count, l - count);
      }
    }
    surface(g, pos, indices, color, null, colors);
  }
  // The darker roots tuck underneath the longer hair. Blend into the
  // temples above the ears, leaving the spectacle arms visible.
  shell(
    14,
    (a, t) => {
      const f = Math.cos(a),
        side = Math.abs(Math.sin(a)),
        back = Math.max(0, -f);
      const x = Math.sin(a),
        top = outline(a, 0.85);
      const end =
        46 * clamp(f * 1.28, 0, 1) - 8 - 54 * back ** 0.69 - 15 * Math.exp(-(((f - 0.28) / 0.105) ** 2));
      const y = top[1] + (end - top[1]) * t;
      const taper = 1 - t ** 7 * 0.127;
      const z = 2 - f * (f < 0 ? 98 - 0.014 * Math.min(y, 0) ** 2 : 96);
      const p = [x * (79.4 + 1.3 * side - 8 * back * t ** 2) * taper, y, z * taper];
      const fade = t ** 2.7 * (0.76 + 0.19 * Math.sin(a * 87 + t * 5) + 0.13 * Math.cos(a * 56 - t * 2));
      return [p, [0.012 + 0.115 * fade, 0.011 + 0.072 * fade, 0.018 + 0.059 * fade]];
    },
    0xffffff
  );
  shell(30, (a, t) => {
    const curl = 0.58 * Math.sin(59 * a + t * 7) + 0.43 * Math.cos(34 * a - 3 * t);
    const p = outline(a, t, curl * Math.sin(PI * t) - 1.6 * t ** 8);
    return [p, 1.06 + 0.25 * curl - 0.25 * t * t];
  });
  // Taper the ends back into the forehead instead of leaving an open rim.
  shell(4, (a, t) => {
    const p = outline(a, 1, -1.6 - 21 * t);
    p[1] += t * 6 - 2.8 * Math.sin(PI * t);
    return [p, 0.81 - 0.36 * t];
  });
  for (let k = 0; k < 116; k++) {
    const a = (TAU * (k + rand(-0.18, 0.18))) / 116;
    const fall = rand(0.99, 1.033),
      width = rand(1.35, 3.17);
    const curl = rand(-0.09, 0.087),
      lift = rand(0.56, 2.03);
    const path = [];
    for (const [t, r] of [
      [0.05, 0.16],
      [0.28, 0.72],
      [0.56, 1],
      [0.79, 1],
      [0.936, 0.72],
      [fall, 0.04],
    ]) {
      const p = outline(a + curl * Math.sin(t * 5), t, lift * Math.sin(PI * t) - 3 * t ** 16);
      path.push([...p, r * width]);
    }
    sweep(g, path, new T.Color(hair).multiplyScalar(rand(0.76, 1.56)), 13, 5, 0.66);
    const glint = path.map(([x, y, z, r]) => [x * 1.018, y + 1.48, z * 1.018, 0.05 + r * 0.083]);
    sweep(g, glint, new T.Color(hair).multiplyScalar(rand(1.23, 2.81)), 11, 4);
  }
  // Fine flyaways soften the silhouette without an alpha texture.
  for (let i = 0; i < 83; i++) {
    const a = rand(0, TAU),
      offset = rand(-0.1, 0.1),
      t = rand(0.31, 0.99);
    const p = [...outline(a, t - 0.28, 0), 0.28];
    const q = [...outline(a + offset, t - 0.14, rand(3.6, 6.1)), 0.23];
    const r = [...outline(a + offset * 0.6, t + 0.024, 1.8), 0.09];
    sweep(g, [p, q, r], 0x2c2630, 6, 3);
  }
}

const acetate = new T.MeshPhongMaterial({ color: 0x302a2d, specular: 0xc9d1d8, shininess: 42 });
const metal = new T.MeshPhongMaterial({ color: 0xc9a57f, specular: 0xffefe1, shininess: 30 });
const lens = new T.MeshPhongMaterial({
  color: 0xadcada,
  specular: 0x9db6c9,
  shininess: 54,
  transparent: true,
  opacity: 0.074,
  depthWrite: false,
  side: T.DoubleSide,
});

export function wireGlasses(g, sweep) {
  const round = (v) => Math.sign(v) * Math.abs(v) ** 0.83;
  for (const s of [-1, 1]) {
    const path = [],
      vertices = [s * 35, -15, -100.6],
      indices = [];
    for (let i = 0; i <= 40; i++) {
      const a = (TAU * i) / 40,
        x = round(Math.cos(a)),
        y = round(Math.sin(a));
      const p = [
        s * (35.6 + 27.7 * x * (1 + 0.062 * y)),
        -15.3 + 22.85 * y + 1.56 * x,
        -97 + 4.2 * x - 1.2 * y,
      ];
      path.push([...p, 1.03]);
      vertices.push(...p);
      if (i) indices.push(0, i, i + 1);
    }
    surface(g, vertices, indices, lens).castShadow = false;
    sweep(g, path, acetate, 48, 8);
    // A narrow polished edge catches the light along the lower rim.
    const edge = path.slice(21, 39).map(([x, y, z]) => [x, y - 0.27, z - 0.85, 0.36]);
    sweep(g, edge, metal, 18, 5);
    ball(g, s * 63, -6.5, -92.6, 2.3, 2.25, 1.8, metal, 10);
    sweep(
      g,
      [
        [s * 62, -6.5, -92.4, 1.1],
        [s * 69, -6, -89, 1.5],
        [s * 78, -4, -55, 1.18],
        [s * 82, 0, -24, 1.14],
      ],
      metal,
      15,
      7
    );
    sweep(
      g,
      [
        [s * 81, -0.45, -32, 1.45],
        [s * 83, 1, -7, 1.95],
        [s * 81, -1, 8, 1.98],
        [s * 77, -17, 13, 1.44],
      ],
      acetate,
      11,
      6
    );
    sweep(
      g,
      [
        [s * 8.3, -12, -101, 0.66],
        [s * 11, -18, -99, 0.75],
        [s * 10, -21, -94, 0.72],
      ],
      metal,
      7,
      5
    );
    ball(g, s * 10, -20, -94.6, 1.9, 4.6, 2.1, metal, 9).rotation.z = s * 0.34;
  }
  sweep(
    g,
    [
      [-9.1, -6, -101.8, 1.02],
      [-5, -4.9, -104, 1.22],
      [0, -4.4, -105.4, 1.25],
      [5, -4.9, -104, 1.22],
      [9.1, -6, -101.8, 1.02],
    ],
    metal,
    14,
    8
  );
}
