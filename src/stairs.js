// Local coordinates: u is across the two flights, v points towards the landing.
// Positions are fitted to the game floor plans. The tread counts are estimates.
import { schools } from './plans.js';
const H = Math.PI / 2;
function core(key, id, label, x, z, yaw, width, run, pad, color, carve = false) {
  const b = schools[id],
    c = Math.round(Math.cos(yaw)),
    s = Math.round(Math.sin(yaw));
  const X = b.x + x,
    Z = b.z + z,
    h = b.step,
    depth = run + pad;
  const point = (u, v) => ({ x: X + u * c - v * s, z: Z - u * s - v * c });
  const center = point(0, depth / 2);
  const w = c ? width : depth,
    d = c ? depth : width;
  const bounds = {
    left: center.x - w / 2,
    right: center.x + w / 2,
    back: center.z - d / 2,
    front: center.z + d / 2,
  };
  return {
    key,
    b,
    label,
    X,
    Z,
    s,
    c,
    yaw,
    width,
    run,
    pad,
    h,
    depth,
    color,
    point,
    bounds,
    carve,
    n: Math.round(h / 0.347),
  };
}
export const stairways = [
  core('han', 'han', '合作社對面', -44.45, 2.34, 0, 3.42, 3.07, 1.76, 0x397272),
  core('chang', 'chang', '西翼穿堂', -19.5, 4.71, Math.PI, 3.01, 3.05, 1.85, 0xa0543b),
  core('changE', 'chang', '東翼穿堂', 19.5, 4.71, Math.PI, 3.01, 3.05, 1.85, 0xa0543b),
  core('hong', 'hong', '穿堂南端', 0, 20.63, Math.PI, 3.64, 3.36, 1.92, 0x986245, true),
  core('admin', 'admin', '花園側門廳', 12.49, -3.15, 0, 4.24, 3.36, 1.94, 0x744c35, true),
  core('adminW', 'admin', '西側門廳', -12.49, -3.15, 0, 4.24, 3.36, 1.94, 0x744c35, true),
  core('info', 'info', '東側門廳', 27.45, -2.67, 0, 3.82, 2.89, 1.57, 0x376579, true),
  core('zk', 'zk', '中庭東側', 13.68, 3.8, Math.PI, 3.12, 3.12, 1.73, 0x547459, true),
  core('zkW', 'zk', '中庭西側', -13.68, 3.8, Math.PI, 3.12, 3.12, 1.73, 0x547459, true),
  core('zs', 'zs', '教學區穿堂', -16.09, 25.996, H, 3.02, 3.48, 1.94, 0x405878),
  core('qi', 'qi', '器材室旁', -22.28, -4.58, H, 3.03, 2.78, 1.48, 0x287381),
  core('tech', 'tech', '一樓交流區', -2.25, -3.98, H, 3.41, 3.13, 1.75, 0x587487),
  core('gym', 'gym', '入口右側看台', 5.22, 21.75, -H, 3.42, 3.67, 1.77, 0x386497),
  core('student', 'student', '音樂廳外', 4.48, 20.01, -H, 3.92, 3.05, 1.76, 0x824834),
  core('female', 'female', '交誼區旁', -2.03, -7.39, H, 3.12, 3.02, 1.67, 0x945c50),
  core('male', 'male', '信件區北側', -2.03, -7.39, H, 3.12, 3.02, 1.67, 0x376c75),
];
export function projectStair(k, x, z) {
  const dx = x - k.X,
    dz = z - k.Z;
  return { u: dx * k.c - dz * k.s, v: -dx * k.s - dz * k.c };
}
export function atStair(x, z, level = 1, reach = 0) {
  if (level !== 1 && level !== 2) return;
  for (const k of stairways) {
    if (Math.abs(x - k.X) > 7 || Math.abs(z - k.Z) > 7) continue;
    const { u, v } = projectStair(k, x, z);
    if (v >= -reach && v < k.depth && Math.abs(u) < k.width / 2) return k;
  }
}
// Continuously interpolate body and camera, but plant each foot on a real tread.
export function stairHeight(k, x, z, treads = false) {
  const { u, v } = projectStair(k, x, z);
  const steps = Math.min(k.n, Math.max(0, (v * k.n) / k.run));
  const h = ((k.h / 2) * (treads ? Math.ceil(steps) : steps)) / k.n;
  return u < 0 ? h : k.h - h;
}
export function stairStop(k, level = 1) {
  const start = k.point(((level === 1 ? -1 : 1) * k.width) / 4, -1.48);
  return ['樓梯　' + k.b.name + '・' + k.label, start.x, start.z, k.yaw, level === 1 ? 0.025 : -0.443, 3];
}
// Reserve the stairwell on both floors. Only the flight meeting the current
// landing is accessible from the corridor. The gap at the far end permits turning.
export function stairBlocks(k, level, add) {
  const { width: w, depth: d, run: r, point, c } = k;
  function wall(u, v, a, b) {
    const { x, z } = point(u, v);
    add(x, z, c ? a : b, c ? b : a, 5);
  }
  for (const s of [-1, 1]) wall(s * (w / 2 - 0.052), d / 2, 0.118, d);
  wall(0, d - 0.052, w, 0.128);
  wall(0, (r - 0.08) / 2, 0.168, r + 0.08);
  wall(((level === 1 ? 1 : -1) * w) / 4, 0, w / 2, 0.127);
}
