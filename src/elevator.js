import { T, group, box, panel, label, bake, PI, clamp } from './kit.js';
import { floorText } from './plans.js';
const smooth = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));

// The cab moves relative to stationary shaft rails and landings. Build once, off the playable grid.
export function elevator({ scene, view, state, sfx, status, buttons, start, stop }) {
  let model;
  function build() {
    const shaft = group(scene, 1200, 0, 0),
      cab = group(shaft),
      trim = group(cab);
    const bright = new T.MeshBasicMaterial({ color: 0xfff4d9 });
    const steel = 0x879392,
      frame = 0x354049;
    box(trim, 0, 0, 0, 3.04, 0.12, 3.12, 0x696964);
    box(trim, 0, 2.84, 0, 3.04, 0.12, 3.12, frame);
    box(trim, 0, 2.75, 0, 2.15, 0.065, 2.5, bright);
    box(trim, 0, 1.41, 1.52, 3.04, 2.83, 0.09, steel);
    for (const s of [-1, 1]) {
      box(trim, s * 1.5, 1.41, 0, 0.08, 2.82, 3.09, steel);
      for (let j = -1; j <= 1; j++) box(trim, s * 1.453, 1.45, j * 0.94, 0.02, 2.61, 0.92, 0xb2b9b6);
      box(trim, s * 1.357, 0.94, 0, 0.065, 0.073, 2.78, frame);
      box(trim, s * 1.092, 1.41, -1.48, 0.745, 2.82, 0.14, steel);
      box(trim, s * 0.746, 1.23, -1.396, 0.058, 2.42, 0.07, frame);
      box(trim, s * 1.109, 1.372, -1.386, 0.302, 0.86, 0.08, frame);
      for (let j = 0; j < 5; j++)
        for (const k of [-1, 1])
          box(
            trim,
            s * 1.109 + k * 0.062,
            1.09 + j * 0.109,
            -1.333,
            0.08,
            0.078,
            0.018,
            j === 3 && k === 1 ? bright : 0xbbc5c5
          );
      box(trim, s * 1.111, 1.701, -1.332, 0.22, 0.076, 0.013, 0x69eccf);
    }
    box(trim, 0, 2.575, -1.48, 1.5, 0.409, 0.14, steel);
    box(trim, 0, 2.355, -1.397, 1.537, 0.055, 0.06, frame);
    const doors = [-1, 1].map((s) => {
      const leaf = group(cab);
      box(leaf, 0, 1.2, -1.537, 0.73, 2.3, 0.062, 0x9fa9ad);
      for (const k of [-1, 1]) box(leaf, k * 0.359, 1.2, -1.5, 0.015, 2.3, 0.014, 0x444b4b);
      box(leaf, 0, 0.215, -1.5, 0.703, 0.252, 0.018, 0x687579);
      box(leaf, 0, 1.1, -1.5, 0.713, 0.038, 0.009, 0xddb775);
      return leaf;
    });
    const wall = group(shaft);
    for (let f = -3; f < 16; f++) {
      const y = f * 3.8;
      box(wall, 0, y, -4.05, 5.6, 0.11, 5, 0x878986);
      box(wall, 0, y + 1.7, -5.55, 5.6, 3.66, 0.1, 0xd8d6c8);
      box(wall, 0, y + 1, -5.455, 5.6, 0.114, 0.042, 0x237872);
      for (const s of [-1, 1]) {
        box(wall, s * 2, y + 1.83, -3.45, 0.1, 3.66, 4.31, 0xc9c7bf);
        box(wall, s * 1.42, y + 1.26, -3.96, 0.3, 2.46, 0.3, 0x8d9592);
      }
      box(wall, 0, y + 2.66, -4.06, 2.85, 0.05, 0.31, bright);
    }
    const digits = document.createElement('canvas');
    digits.width = 384;
    digits.height = 128;
    const tex = new T.CanvasTexture(digits);
    tex.colorSpace = T.SRGBColorSpace;
    const display = new T.MeshBasicMaterial({ map: tex });
    panel(cab, 0, 2.557, -1.387, 0.843, 0.281, display);
    const lobby = panel(shaft, 0, 1.87, -5.45, 1.94, 0.647, display);
    bake(trim);
    bake(wall);
    shaft.visible = false;
    return {
      shaft,
      cab,
      doors,
      lobby,
      display(value) {
        const c = digits.getContext('2d');
        c.fillStyle = '#0c1d24';
        c.fillRect(0, 0, 384, 128);
        c.fillStyle = '#ffe99e';
        c.font = '800 90px system-ui';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(value, 192, 59);
        tex.needsUpdate = true;
      },
    };
  }
  return function ride(to, name, land) {
    model ??= build();
    const { shaft, cab, doors, lobby, display } = model,
      camera = view.camera;
    const from = state.level,
      index = (f) => (f < 0 ? f : f - 1),
      a = index(from),
      b = index(to),
      travel = 1.25 + Math.abs(b - a) * 0.32;
    let time = 0,
      last = '',
      yaw = 0,
      arrived = false;
    const finish = () => stop(land);
    start({
      type: 'lift',
      enter() {
        shaft.visible = true;
        buttons([
          ['KeyQ', '略過搭乘', finish],
          ['Escape', '返回原樓層', () => stop()],
        ]);
        sfx(716, 0.22, 0.12, 742);
      },
      step(dt) {
        time += dt;
        if (time > travel + 2.4 && !arrived) {
          arrived = true;
          sfx(871, 0.35, 0.16, 872);
          sfx(642, 0.48, 0.15, 643, 0.22);
        }
        if (time >= travel + 4.73) finish();
      },
      rotate(x) {
        yaw = clamp(yaw - x, -0.69, 0.69);
      },
      render() {
        const progress = smooth((time - 2.32) / travel),
          floor = a + (b - a) * progress;
        const open =
          smooth(time / 0.72) - smooth((time - 1.53) / 0.72) + smooth((time - travel - 2.61) / 0.78);
        const y = 3.8 * floor;
        cab.position.y = y;
        doors.forEach((leaf, i) => (leaf.position.x = (i ? 1 : -1) * (0.365 + open * 0.735)));
        const n = Math.round(floor);
        const text =
          (progress > 0 && progress < 1 ? (a < b ? '↑ ' : '↓ ') : '') + floorText(n < 0 ? n : n + 1);
        if (last !== text) {
          last = text;
          display(text);
        }
        lobby.position.y = 3.8 * n + 1.87;
        const moving = time > 2.32 && !arrived;
        status(
          name + '　' + text,
          floorText(from) +
            ' → ' +
            floorText(to) +
            '　·　' +
            (time < 1.53
              ? '開門'
              : time < 2.32
                ? '關門中'
                : moving
                  ? '行駛中'
                  : open < 0.97
                    ? '抵達，開門中'
                    : '請出電梯')
        );
        camera.position.set(1200, y + 1.61, 1.07 - 3.1 * smooth((time - travel - 3.69) / 1.04));
        camera.rotation.set(0.042, yaw, 0, 'YXZ');
        camera.fov = 68 + Math.max(0, 1 - camera.aspect) * 33;
        camera.updateProjectionMatrix();
      },
      dispose() {
        shaft.visible = false;
      },
    });
  };
}
