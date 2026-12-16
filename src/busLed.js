// Rear LED strip above the Power Taichung logo. It shows the route sign while cruising and
// switches to the supplied animations for indicators, braking, standing still and alighting.
// Sheets are built by tools/bus-led.sh: 4 frames per row, 480 x 105 px each.
import { T, canvas } from './kit.js';
import alight from './bus-led/alight.webp';
import left from './bus-led/left.webp';
import right from './bus-led/right.webp';
import brake from './bus-led/brake.webp';
import caution from './bus-led/caution.webp';

const W = 640,
  H = 115;
const sheets = Object.fromEntries(
  [
    ['alight', alight, 48, 10],
    ['left', left, 12, 15],
    ['right', right, 12, 15],
    ['brake', brake, 3, 50 / 13],
    ['caution', caution, 6, 50 / 13],
  ].map(([name, url, frames, fps]) => {
    const image = typeof Image === 'function' ? new Image() : null;
    const sheet = { image, frames, fps, ready: false };
    if (image) {
      image.onload = () => (sheet.ready = true);
      image.src = url;
    }
    return [name, sheet];
  })
);
// Pick the animation from the coach state. Signal 1 lights the left (+Z) indicators.
export function ledMode(v) {
  if (v.doors > 0.05) return 'alight';
  if (v.signal === 1) return 'left';
  if (v.signal === -1) return 'right';
  if (v.speed > 0.3 && v.acc < -0.42) return 'brake';
  if (v.speed <= 0.3) return v.at ? 'caution' : 'brake';
  return 'route';
}
export function rearLed(route) {
  const map = canvas(W, H, () => {}),
    c = map.image.getContext('2d');
  c.scale(map.image.width / W, map.image.height / H);
  const material = new T.MeshBasicMaterial({ map });
  let last = '';
  function grid() {
    c.fillStyle = '#0000004a';
    for (let i = 0; i < W; i += 4) c.fillRect(i, 0, 1, H);
    for (let i = 0; i < H; i += 4) c.fillRect(0, i, W, 1);
  }
  function draw(mode, time) {
    const sheet = sheets[mode];
    if (!sheet?.ready) mode = 'route';
    const frame = mode === 'route' ? 0 : Math.floor(time * sheet.fps) % sheet.frames;
    const id = mode + frame;
    if (id === last) return;
    last = id;
    c.fillStyle = '#050607';
    c.fillRect(0, 0, W, H);
    if (mode === 'route') c.drawImage(route.map.image, 0, 0, W, H);
    else {
      const w = Math.round(H * (480 / 105));
      c.drawImage(
        sheet.image,
        (frame % 4) * 480,
        Math.floor(frame / 4) * 105,
        480,
        105,
        (W - w) / 2,
        0,
        w,
        H
      );
    }
    grid();
    map.needsUpdate = true;
  }
  draw('route', 0);
  return {
    material,
    update(v, time = performance.now() / 1000) {
      draw(ledMode(v), time);
    },
  };
}
