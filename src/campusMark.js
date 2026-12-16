import { T, canvas, mesh, mat, cyl, PI, TAU } from './kit.js';

// The white interlocking strokes occur on both the gate and the garden sign.
const print = canvas(256, 256, (c) => {
  c.fillStyle = '#17276e';
  c.fillRect(0, 0, 256, 256);
  c.translate(128, 128);
  c.strokeStyle = '#ffffff';
  c.lineWidth = 11;
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.moveTo(-102, 1);
    c.lineTo(-12, -89);
    c.lineTo(-12, -35);
    c.lineTo(29, -35);
    c.lineTo(29, -14);
    c.stroke();
    c.rotate(PI / 2);
  }
  c.beginPath();
  c.arc(0, 0, 122, 0, TAU);
  c.lineWidth = 3;
  c.stroke();
});
const face = mat(0xffffff, { map: print });
export function campusMark(g, x, y, z, r) {
  cyl(g, x, y, z, r, r, r * 0.148, 0x444454, 48).rotation.x = PI / 2;
  mesh(g, new T.CircleGeometry(0.99 * r, 48), face, x, y, z + 0.08 * r);
}
