import { T, group, box, cyl, label, bake, mat, panel, PI } from './kit.js';
import { circuit, roads } from './layout.js';
export function splitTime(seconds) {
  const t = Math.max(0, Math.floor(seconds * 100)),
    part = (v) => String(v).padStart(2, '0');
  return part(Math.floor(t / 6000)) + ':' + part(Math.floor(t / 100) % 60) + '.' + part(t % 100);
}
export function checkpoint(scene) {
  const start = group(scene),
    warning = group(scene);
  const orange = new T.MeshBasicMaterial({ color: 0xffbe22 });
  const dark = 0x202837;
  for (const s of [-1, 1]) {
    box(start, s * 5, 2.67, 0, 0.35, 5.34, 0.44, dark);
    box(start, s * 4.79, 2.6, 0, 0.09, 5.2, 0.3, orange);
    for (let i = 0; i < 5; i++) box(start, s * 5, 0.3 + i * 0.48, 0.22, 0.35, 0.21, 0.04, orange);
    box(start, s * 5, 0.21, 0, 0.68, 0.42, 0.82, dark);
  }
  box(start, 0, 5.7, 0, 10.41, 1.04, 0.44, dark);
  box(start, 0, 5.154, 0.19, 10, 0.08, 0.08, orange);
  for (let i = 0; i < 20; i++) {
    const x = -4.75 + i * 0.5;
    for (let j = 0; j < 2; j++) {
      box(start, x, 0.082, j * 0.5, 0.5, 0.03, 0.5, (i + j) % 2 ? 0xfffbeb : dark);
      if (Math.abs(x) > 2.65)
        box(start, x, 5.45 + j * 0.5, 0.23, 0.5, 0.5, 0.05, (i + j) % 2 ? 0xfffbeb : dark);
    }
  }
  panel(
    start,
    0,
    5.7,
    0.246,
    5.23,
    1,
    label('NUTC  /  DRIVE', '#12202e', '#ffd23d', 5.23, { scale: 0.56, glow: 0.6 })
  );
  for (let i = -1; i <= 1; i++)
    for (const s of [-1, 1]) {
      box(warning, i * 1.71, 0.094, 3.5 + s * 0.39, 1.11, 0.04, 0.252, orange, -s * 0.78);
    }
  bake(start);
  bake(warning);
  start.visible = warning.visible = false;
  return (stage) => {
    start.visible = warning.visible = stage != null;
    if (stage == null) return;
    const point = circuit[stage],
      before = point.corner ?? circuit[stage - 1] ?? { x: 0, z: roads.raceFront };
    start.position.set(point.x, 0, point.z);
    start.rotation.y = Math.atan2(before.x - point.x, before.z - point.z);
    warning.visible = !!circuit[stage + 1]?.corner;
    warning.position.copy(start.position);
    warning.rotation.y = start.rotation.y;
  };
}
