import { box, cyl, beam, V, group, flat, PI, mapped, tile, ball } from './kit.js';
import { scooter } from './scenery.js';

// General Affairs' four Sanmin parking photos show different surfacing, parking
// and boundaries. Spacing, counts and the unphotographed connections are estimates.
const gold = 0xf0b637,
  metal = 0xb4bfbe;
function row(g, block, x, z, count, side, covered = false) {
  const length = count * 1.04;
  flat(g, x, 0.046, z, 2.48, length, 0x898b86);
  for (let i = 0; i <= count; i++) {
    const at = z + i * 1.04 - length / 2;
    flat(g, x, 0.054, at, 2.28, 0.042, 0xeee8ce);
    if (i === count || i % 9 === 6) continue;
    const a = (PI / 2) * side + ((i % 3) - 1) * 0.087;
    const y = at + 0.52;
    scooter(g, x, y, a);
    const f = group(g, x, 0, y, a);
    box(f, 0, 0.61, 0.907, 0.32, 0.088, 0.044, 0xb22f28);
    box(f, 0, 0.475, 0.909, 0.255, 0.131, 0.03, 0xe7e0ca);
    for (const s of [-1, 1]) {
      beam(f, V(s * 0.28, 1, -0.42), V(s * 0.38, 1.224, -0.49), 0.014, 0x343739);
      ball(f, s * 0.38, 1.226, -0.49, 0.08, 0.052, 0.034, 0x45494b, 6);
    }
    block(x, y, 1.86, 0.81, 1.18);
  }
  if (!covered) return;
  box(g, x, 2.74, z, 3.48, 0.08, length + 0.12, 0x828c8f).rotation.z = -0.06;
  for (let i = 0; i < count * 3; i++)
    box(g, x, 2.797, z - length / 2 + (i * 1.04) / 3, 3.49, 0.064, 0.066, 0xa6b3b1).rotation.z = -0.06;
  for (const s of [-1, 1]) {
    box(g, x + 1.68 * s, 2.68 - 0.104 * s, z, 0.133, 0.186, length + 0.14, 0xe4e2d6);
    for (let j = -1; j <= 1; j++) {
      const px = x + s * 1.45,
        pz = z + j * (length / 2 - 0.23);
      cyl(g, px, 1.36, pz, 0.065, 0.065, 2.72 - 0.18 * s, 0x687574);
      cyl(g, px, 0.61, pz, 0.081, 0.081, 1.22, gold);
      for (const h of [0.7, 1.04]) cyl(g, px, h, pz, 0.085, 0.085, 0.11, 0x343839);
      beam(g, V(px, 2.04, pz), V(x + 0.8 * s, 2.639 - 0.055 * s, pz), 0.04, metal);
      block(px, pz, 0.18, 0.18, 2.85);
    }
  }
}
function fence(g, block, x, z, d, brick) {
  box(g, x, 0.61, z, 0.227, 1.22, d, mapped(brick, d / 3, 1));
  box(g, x, 1.25, z, 0.291, 0.088, d, 0xafa597);
  block(x, z, 0.28, d, 1.35);
}
function rail(g, block, x, z) {
  for (const s of [-1, 1]) {
    cyl(g, x, 0.47, z + 0.66 * s, 0.046, 0.046, 0.86, metal);
    ball(g, x, 0.91, z + 0.66 * s, 0.054, 0.056, 0.052, metal, 8);
    cyl(g, x, 0.102, z + 0.66 * s, 0.09, 0.09, 0.163, 0x737a78);
  }
  beam(g, V(x, 0.91, z - 0.66), V(x, 0.91, z + 0.66), 0.046, metal);
  block(x, z, 0.13, 1.4, 0.96);
}
export function roadDetails(g, block) {
  const brick = tile('#aa725c', '#ebe0c19e', 14, 14, 21, true);
  // Sanmin side entrance, parked scooters inside the tree line.
  fence(g, block, -120.51, -22.5, 34.82, brick);
  for (const z of [-11, -22, -33]) row(g, block, -118.49, z, 9, 1);
  const mirror = group(g, -115.76, 0, -10.3, 0.56);
  cyl(mirror, 0, 1.42, 0, 0.058, 0.063, 2.84, 0xe78637);
  for (const y of [0.52, 0.94, 1.36]) cyl(mirror, 0, y, 0, 0.067, 0.067, 0.22, 0x30322c);
  cyl(mirror, 0, 2.81, 0, 0.5, 0.5, 0.104, 0xe56c34, 24).rotation.x = PI / 2;
  ball(mirror, 0, 2.81, 0.045, 0.449, 0.449, 0.09, 0xb9d0d6, 16);
  block(-115.76, -10.3, 0.17, 0.17, 3);
  // A break in the canopy leaves the cross aisle unobstructed.
  for (const z of [-61.5, -79.21]) row(g, block, -117.98, z, 11, -1, true);
  for (let j = 0; j < 10; j++) flat(g, -122, 0.055, -55.5 - 3.28 * j, 0.103, 1.58, gold);
  for (const x of [-123.66, -120.34])
    for (const z of [-61.5, -79.21]) flat(g, x, 0.056, z, 0.12, 12.03, 0xeeeadd);
  // Zhongshang's paved drive and bollards.
  for (const z of [-225.4, -213, -200.6]) row(g, block, 33.72, z, 11, -1);
  flat(g, 29.72, 0.054, -214.2, 0.099, 47.28, gold);
  for (const s of [-1, 1]) {
    const x = 29.72 + s * 2.248;
    for (const z of [-243, -236.5, -229, -218, -207, -196, -187.9]) {
      cyl(g, x, 0.541, z, 0.062, 0.071, 1.01, gold);
      for (const h of [0.68, 0.891]) cyl(g, x, h, z, 0.075, 0.075, 0.084, 0x363635);
      cyl(g, x, 0.123, z, 0.138, 0.138, 0.17, 0x77756e);
      block(x, z, 0.23, 0.23, 1.1);
    }
  }
  for (const z of [-238.28, -231.2, -211.7, -191.92]) {
    box(g, 27.84, 0.083, z, 0.389, 0.066, 0.389, 0x393b38);
    cyl(g, 27.84, 0.449, z, 0.046, 0.176, 0.687, 0xdc622f);
    cyl(g, 27.84, 0.544, z, 0.087, 0.106, 0.109, 0xf8f2da);
    block(27.84, z, 0.34, 0.34, 0.81);
  }
  // Jinping Street pedestrian boundary, staggered rails and planted brick sections.
  for (const z of [-40, -57, -74, -91, -106]) {
    fence(g, block, 175.49, z, 11.3, brick);
    for (let j = -3; j <= 3; j++)
      ball(g, 175.39, 1.28, z + 1.55 * j, 0.59, 0.34 + (j % 3) * 0.063, 1.25, j % 2 ? 0x527343 : 0x637d49, 7);
    for (const offset of [-4, 0, 4]) rail(g, block, 179.94, z + offset);
  }
  for (const z of [-31.14, -26])
    for (const x of [162, 165, 168, 171, 174]) {
      const bar = group(g, x, 0, z, PI / 2);
      rail(bar, () => block(x, z, 1.41, 0.13, 0.96), 0, 0);
    }
}
