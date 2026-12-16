// A small set of static vehicles for the ranks along Sanmin Road.
// The body sections are in metres, nose towards positive X.
import { T, PI, group, box, cyl, material, panel, label, blob, flat, beam, V } from './kit.js';
const black = 0x27282e,
  metal = 0xb1b1a9;
function skin(b, points, paint) {
  const pos = [],
    indices = [];
  for (const [x, y, t, d, k] of points) {
    pos.push(x, y, -d, x, t, -k, x, t, k, x, y, d);
    const i = pos.length / 3 - 4;
    if (!i) continue;
    for (let j = 0; j < 3; j++) indices.push(i - 4 + j, i - 3 + j, i + j, i + j, i - 3 + j, i + 1 + j);
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  const shell = new T.Mesh(mesh, material(paint));
  shell.castShadow = shell.receiveShadow = true;
  b.add(shell);
}
export function sedan(g, x, z, taxi, paint) {
  const b = group(g, x, 0, z);
  blob(b, 0, 0, 6.086, 3.412, 0.929, 0.11);
  box(b, 0, 0.492, 0, 4.468, 0.514, 1.771, paint);
  skin(
    b,
    [
      [-2.264, 0.452, 0.864, 0.836, 0.777],
      [-1.921, 0.527, 0.916, 0.904, 0.85],
      [-0.871, 0.56, 0.933, 0.93, 0.852],
      [1.221, 0.566, 0.922, 0.93, 0.822],
      [2.177, 0.511, 0.761, 0.843, 0.765],
      [2.254, 0.48, 0.685, 0.771, 0.676],
    ],
    paint
  );
  skin(
    b,
    [
      [-1.776, 0.899, 0.943, 0.788, 0.751],
      [-0.922, 0.893, 1.421, 0.786, 0.68],
      [-0.66, 0.893, 1.483, 0.798, 0.661],
      [0.523, 0.898, 1.461, 0.804, 0.663],
      [1.413, 0.886, 0.921, 0.79, 0.726],
    ],
    0x263a46
  );
  box(b, -0.153, 1.466, 0, 1.342, 0.063, 1.315, paint);
  for (const t of [-1, 1]) {
    beam(b, V(-1.659, 0.876, t * 0.797), V(-0.867, 1.448, t * 0.664), 0.078, paint, 0.043, 5);
    beam(b, V(1.391, 0.914, t * 0.753), V(0.515, 1.481, t * 0.643), 0.044, paint, 0.035, 5);
    beam(b, V(-0.154, 0.893, t * 0.821), V(-0.224, 1.483, t * 0.682), 0.049, black, 0.051, 5);
    box(b, -0.161, 0.89, t * 0.856, 2.982, 0.043, 0.049, metal);
    box(b, 0.97, 0.989, t * 0.911, 0.219, 0.119, 0.216, paint);
    box(b, 0, 0.261, t * 0.902, 3.947, 0.093, 0.063, black);
    for (const u of [-1, 1]) {
      const w = group(b, u * 1.426, 0.394, t * 0.896);
      cyl(w, 0, 0, 0, 0.345, 0.345, 0.131, black, 16).rotation.x = PI / 2;
      cyl(w, 0, 0, t * 0.071, 0.22, 0.22, 0.036, metal, 12).rotation.x = PI / 2;
      for (let k = 0; k < 4; k++)
        box(w, 0, 0, t * 0.092, 0.049, 0.358, 0.012, 0x4b505a).rotation.z = (k * PI) / 4;
      const c = u > 0 ? 0xfff6e0 : 0xb42925;
      box(b, u * 2.216, 0.673, t * 0.577, 0.081, 0.131, 0.446, c);
      box(b, u * 2.009, 0.684, t * 0.866, 0.392, 0.117, 0.047, c);
      box(b, u * 0.648 - 0.351, 0.783, t * 0.93, 0.179, 0.042, 0.043, metal);
    }
    box(b, t * 2.24, 0.492, 0, 0.025, 0.185, 0.921, black);
    box(b, t * 2.258, 0.487, 0, 0.037, 0.124, 0.341, 0xe6e5e0);
    if (taxi)
      panel(
        b,
        0.416,
        0.624,
        t * 0.935,
        0.738,
        0.166,
        label('計 程 車', null, '#3b352a', 4.36, { width: 192 }),
        t < 0 ? PI : 0
      );
  }
  if (taxi) {
    box(b, -0.15, 1.539, 0, 0.459, 0.054, 0.76, black);
    box(b, -0.15, 1.608, 0, 0.323, 0.123, 0.714, 0xfbf1ca);
    panel(b, -0.15, 1.611, -0.361, 0.292, 0.096, label('TAXI', null, '#302534', 3, { width: 128 }), PI);
  }
}
export function curbside(g, obstacle) {
  for (const [x, taxi, color] of [
    [12.56, true, 0xf2aa1d],
    [18.025, true, 0xffbd2a],
    [53.37, false, 0xc7c6be],
    [59.013, false, 0x39373b],
    [107.322, false, 0x344055],
    [155.871, false, 0xefeae3],
    [161.517, false, 0x49444b],
    [-124.3, false, 0xeeeeeb],
  ]) {
    sedan(g, x, 26.095, taxi, color);
    obstacle(x, 26.095, 4.517, 1.945, 1.53);
    for (const s of [-1, 1]) {
      flat(g, x + s * 2.682, 0.063, 26.062, 0.081, 2.263, 0xe7e4dd);
      flat(g, x + s * 2.185, 0.063, 24.946, 1.034, 0.078, 0xe7e4dd);
    }
  }
}
