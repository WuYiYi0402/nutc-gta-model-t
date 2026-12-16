import { box, beam, V, clamp, cyl, PI, panel, label } from './kit.js';
// The deck is a second walkable surface, above the road. Enter only at a stair foot.
const cx = -107.6,
  top = 5.873,
  run = 10.56,
  half = 1.24;
const ends = [
  [1, 4.736],
  [-1, 29.06],
];
function level(x, z) {
  const u = x - cx;
  if (Math.abs(u) <= 0.93 && z >= ends[0][1] - 0.8 && z <= ends[1][1] + 0.8) return top;
  for (const [s, v] of ends)
    if (Math.abs(z - v) <= 0.8 && u * s >= 0.93 && u * s < half + run)
      return top * clamp((half + run - s * u) / run, 0, 1);
  return 0;
}
export function bridgeStep(p, x, z) {
  const next = level(x, z),
    old = p.deck || 0;
  if (old > 0) return Math.abs(next - old) < 0.17 ? next : null;
  if (next && next < 0.14) return next;
  for (const [s, v] of ends)
    if (Math.abs(z - v) < 1.35 && (x - cx) * s >= -half && (x - cx) * s < half + run - 0.18) return null;
  return 0;
}
export function bridge(g, obstacle) {
  const blue = 0x194e9c,
    metal = 0x939fa9;
  box(g, cx, top - 0.14, 16.898, 2 * half, 0.292, 26.55, 0x949a9d);
  for (const s of [-1, 1]) {
    box(g, cx + s * 1.074, top - 0.419, 16.898, 0.292, 0.798, 26.55, blue);
    box(g, cx + s * 1.074, top - 0.764, 16.898, 0.406, 0.091, 26.55, blue);
    for (let j = 0; j < 3; j++)
      box(g, cx + s * 1.174, top + 0.123 + j * 0.479, 16.898, 0.049, 0.061, 21.884, metal);
    for (let i = 0; i < 91; i++)
      box(g, cx + s * 1.174, top + 0.568, 5.99 + i * 0.2424, 0.032, 1.121, 0.037, metal);
    const at = cx + s * 1.251;
    cyl(g, at, top - 0.394, 17, 0.389, 0.389, 0.039, 0xdadbcf, 28).rotation.z = PI / 2;
    panel(
      g,
      at + s * 0.027,
      top - 0.393,
      17,
      0.635,
      0.357,
      label('4.6 m', null, '#252c3a', 1.81, { width: 128, scale: 0.62 }),
      (s * PI) / 2
    );
  }
  for (const [s, z] of ends) {
    const a = cx + s * half,
      b = a + s * run;
    cyl(g, cx, top / 2 - 0.2, z, 0.417, 0.464, top - 0.32, blue, 12);
    obstacle(cx, z, 0.894, 0.894, 5.5);
    for (let j = 0; j < 32; j++) {
      const y = (top * (32 - j)) / 32;
      box(g, a + (s * (j + 0.5) * run) / 32, y - 0.098, z, run / 32 + 0.012, 0.214, 2.158, 0x959b9d);
    }
    for (const k of [-1, 1]) {
      const v = z + k * 1.081;
      for (const dy of [-0.295, 0.51, 1.067])
        beam(g, V(a, top + dy, v), V(b, dy, v), dy < 0 ? 0.258 : 0.035, dy < 0 ? blue : metal);
      for (let j = 0; j <= 44; j++)
        box(g, a + (s * j * run) / 44, top * (1 - j / 44) + 0.46, v, 0.045, 1.241, 0.045, metal);
    }
    box(g, cx, top + 0.55, z - s * 1.112, 2.385, 0.079, 0.061, metal);
    box(g, cx - s * 1.153, top + 0.55, z, 0.061, 0.079, 2.221, metal);
    for (let j = 0; j <= 10; j++) {
      box(g, cx - 1.154 + j * 0.231, top + 0.55, z - s * 1.112, 0.038, 1.123, 0.042, metal);
      box(g, cx - s * 1.153, top + 0.55, z - 1.1 + j * 0.22, 0.038, 1.123, 0.042, metal);
    }
    box(g, cx, top + 1.1, z - s * 1.112, 2.385, 0.079, 0.061, metal);
    box(g, cx - s * 1.153, top + 1.1, z, 0.061, 0.079, 2.221, metal);
    for (let j = 0; j < 3; j++) {
      const x = cx + s * (1.916 + 1.43 * j);
      box(g, x, 0.774, z, 1.39, 1.457, 1.167, 0x858e93);
      box(g, x, 0.178, z, 1.422, 0.299, 1.286, 0xe9b72d);
      for (let k = 0; k < 5; k++)
        box(g, x - 0.56 + k * 0.28, 0.178, z + s * 0.652, 0.137, 0.314, 0.029, 0x28282c).rotation.z = -0.47;
      obstacle(x, z, 1.401, 1.237, 1.493);
    }
  }
}
