// Coach-local -X is forward and -Z is the boarding side.
import {
  T,
  PI,
  V,
  mat,
  panel,
  group,
  box,
  cyl,
  label,
  ball,
  beam,
  bake,
  canvas,
  font,
  flat,
  clamp,
} from './kit.js';
import { cabinAd } from './busAds.js';
import { stationNames, directions, platform } from './transitPlan.js';
import { mould, plateOf } from './coachBody.js';
import { rearDoor, rearRows, floorRise, stepStart, poles } from './busLayout.js';

const black = 0x19242e,
  steel = 0x97a7b3,
  yellow = 0xf2b92b,
  white = 0xf5f1dd;
const basic = (map) => new T.MeshBasicMaterial({ map });
const stopEnglish = [
  'Taichung Park',
  'National Taichung Univ. of Science and Technology',
  'Chungyo Dept. Store',
];
function display(root) {
  const board = group(root, -3.38, 2.433, 0, PI / 2);
  box(board, 0, 0, 0, 1.935, 0.418, 0.117, black);
  for (const s of [-1, 1]) {
    box(board, s * 0.68, 0.255, 0, 0.042, 0.18, 0.058, steel);
    box(board, s * 0.936, 0, 0.058, 0.027, 0.336, 0.009, steel);
  }
  // Redraw only when the next stop, door state or call light changes.
  const map = canvas(960, 174, () => {}),
    c = map.image.getContext('2d');
  panel(board, 0, 0, 0.062, 1.831, 0.354, basic(map));
  c.scale(map.image.width / 960, map.image.height / 174);
  let last = '';
  return (index, here, bell, soon) => {
    const id = [index, here, bell, soon].join('/');
    if (last === id) return;
    last = id;
    c.fillStyle = '#0b1318';
    c.fillRect(0, 0, 960, 174);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const text = (val, x, y, size, limit, color) => {
      c.font = 'bold ' + size + 'px ' + font;
      c.fillStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 3;
      c.fillText(val, x, y, limit);
    };
    const green = '#7cf6db',
      amber = '#e6faff';
    text(here ? '本站' : soon ? '即將到站' : '下一站', 90, 62, 47, 155, green);
    text(here ? 'NOW' : soon ? 'ARRIVING' : 'NEXT', 90, 116, 30, 153, green);
    text(stationNames[index].replace('（三民路）', ''), 472, 64, 90, 550, amber);
    text(stopEnglish[index], 472, 138, 35, 548, '#94d4ff');
    c.shadowBlur = 0;
    c.fillStyle = bell ? '#b22323' : '#1e3035';
    c.fillRect(776, 16, 165, 142);
    text(bell ? '已按鈴' : '6', 858, 71, bell ? 46 : 82, 154, bell ? '#fff6ea' : amber);
    text(bell ? 'STOP' : 'MODEL T', 858, 126, 29, 150, bell ? '#ffffff' : amber);
    c.shadowBlur = 0;
    c.fillStyle = '#0002';
    for (let i = 0; i < 174; i += 5) c.fillRect(0, i, 960, 1);
    map.needsUpdate = true;
  };
}
// BAORUH validator as fitted to Taichung city buses: yellow shell, blue bezel, live
// station screen, orange tap zone with four amber LEDs and a QR window underneath.
const blue = '#1f78d1';
const faceArt = canvas(460, 700, (c, w, h) => {
  const round = (x, y, rw, rh, r, fill) => {
    c.beginPath();
    c.roundRect(x, y, rw, rh, r);
    c.fillStyle = fill;
    c.fill();
  };
  c.fillStyle = '#f3c20f';
  c.fillRect(0, 0, w, h);
  // Blue bezel and screen recess.
  round(14, 14, 432, 262, 26, blue);
  round(26, 52, 408, 212, 6, '#0b1a2c');
  c.fillStyle = '#d7e8f8';
  c.font = '600 27px Arial';
  c.textAlign = 'center';
  c.fillText('BAORUH', w / 2, 42);
  // Pale lower fascia with a blue pinstripe.
  round(14, 288, 432, 268, 10, '#e9eef0');
  c.fillStyle = blue;
  c.fillRect(14, 300, 432, 5);
  c.fillRect(14, 313, 432, 2);
  // Tap zone.
  round(108, 362, 244, 172, 26, '#f26a1b');
  c.fillStyle = '#fff';
  c.font = 'bold 30px ' + font;
  c.fillText('刷卡區', w / 2, 400);
  c.beginPath();
  for (const [x, y] of [
    [132, 438],
    [168, 438],
    [168, 426],
    [196, 452],
    [168, 478],
    [168, 466],
    [132, 466],
  ])
    c.lineTo(x, y);
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(214, 424, 92, 58, 8);
  c.stroke();
  c.fillRect(226, 440, 40, 7);
  c.beginPath();
  c.moveTo(262, 500);
  c.quadraticCurveTo(300, 470, 330, 488);
  c.moveTo(280, 510);
  c.quadraticCurveTo(312, 492, 334, 506);
  c.stroke();
  c.font = 'italic bold 24px Arial';
  c.fillText('tap here', w / 2, 522);
  // Transit QR code label on the yellow chin.
  c.fillStyle = '#c81e1e';
  c.font = 'bold 40px ' + font;
  c.fillText('乘車碼', w / 2, 618);
  c.font = 'italic 18px Arial';
  c.fillText('transit QR code', w / 2, 642);
  for (const x of [92, 368]) {
    c.beginPath();
    for (const [dx, y] of [
      [-9, 588],
      [9, 588],
      [9, 606],
      [18, 606],
      [0, 628],
      [-18, 606],
      [-9, 606],
    ])
      c.lineTo(x + dx, y);
    c.fill();
  }
});
const faceMat = basic(faceArt);
const SW = 480,
  SH = 230;
const short = (name) => name?.replace('（三民路）', '');
// 本站 is the stop the coach stands at or left last; 下站 is the next one on the route.
function stops(v, dir) {
  const here = v.at ? v.at.index : v.index - dir;
  const next = v.at ? v.at.index + dir : v.index;
  return [
    short(stationNames[here]) ?? directions[-dir],
    short(stationNames[next]) ?? directions[dir] + '（終點）',
  ];
}
const pad = (n) => String(n).padStart(2, '0');
function screen(g, plate) {
  const map = canvas(SW, SH, () => {}),
    c = map.image.getContext('2d');
  c.scale(map.image.width / SW, map.image.height / SH);
  panel(g, 0, 0.083, 0.0465, 0.2, 0.096, basic(map));
  let last = '';
  return (here, next, state) => {
    const now = new Date();
    const date = now.getFullYear() + '/' + pad(now.getMonth() + 1) + '/' + pad(now.getDate());
    const time = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const id = [here, next, state, date, time].join('|');
    if (id === last) return;
    last = id;
    c.fillStyle = '#10213a';
    c.fillRect(0, 0, SW, SH);
    c.textBaseline = 'middle';
    const text = (val, x, y, size, color, align = 'left', limit = 440) => {
      c.textAlign = align;
      c.font = 'bold ' + size + 'px ' + font;
      c.fillStyle = color;
      c.fillText(val, x, y, limit);
    };
    text('本站：' + here, 14, 32, 30, '#ffe600', 'left', 330);
    c.fillStyle = state ? '#22e06b' : '#39ff3c';
    c.fillRect(352, 10, 116, 44);
    text(state ? '成功' : '驗卡中', 410, 33, 28, '#08140a', 'center', 108);
    text('下站：' + next, 14, 78, 30, '#ffffff', 'left', 450);
    if (state === 1) text('上車成功　扣款 $10', SW / 2, 134, 38, '#5dff7a', 'center');
    else if (state === 2) text('下車成功　謝謝搭乘', SW / 2, 134, 38, '#5dff7a', 'center');
    else text('上下車請刷卡', SW / 2, 134, 46, '#35d4ff', 'center');
    text(date, 14, 196, 26, '#ffffff');
    text(plate, SW / 2 + 12, 196, 26, '#ffffff', 'center', 150);
    text(time, SW - 14, 196, 26, '#ffffff', 'right');
    c.fillStyle = '#ffffff10';
    c.fillRect(0, 220, SW, 10);
    map.needsUpdate = true;
  };
}
// Both validators stand just past the reach of the open door leaves, facing the doorway.
export const readers = [
  [-3.62, -0.53, -PI * 0.47],
  [rearDoor - 0.78, -0.5, PI * 0.42],
];
const shell = mat(0xf2c01a);
function validator(root, [x, z, angle], i, plate) {
  const g = group(root, x, 1.652, z, angle);
  cyl(g, 0, -0.588, -0.012, 0.032, 0.032, 1.165, yellow);
  // Mounting cradle, rounded shell and white top light bar.
  box(g, 0, 0, -0.034, 0.21, 0.33, 0.04, 0x2b2f35);
  mould(g, 0, 0, 0.004, 0.25, 0.37, 0.08, 0.026, shell, 3);
  mould(
    g,
    0,
    0.181,
    0.002,
    0.17,
    0.018,
    0.06,
    0.008,
    mat(0xf4f6f6, { emissive: 0xffffff, emissiveIntensity: 0.25 }),
    2
  );
  panel(g, 0, 0, 0.0445, 0.23, 0.35, faceMat);
  // QR scanner window protruding from the chin.
  mould(g, 0, -0.17, 0.034, 0.1, 0.05, 0.05, 0.012, 0xd9dcdc, 2);
  box(
    g,
    0,
    -0.178,
    0.0595,
    0.062,
    0.026,
    0.003,
    mat(0x2c3a44, { emissive: 0x9fd8ff, emissiveIntensity: 0.25 })
  );
  const amber = mat(0xffa21f, { emissive: 0xff8a00, emissiveIntensity: 0.9 });
  for (const [lx, ly] of [
    [-0.063, -0.022],
    [0.063, -0.022],
    [-0.063, -0.098],
    [0.063, -0.098],
  ])
    cyl(g, lx, ly, 0.046, 0.007, 0.007, 0.004, amber, 10).rotation.x = PI / 2;
  const draw = screen(g, plate);
  const ok = mat(0x72ffb2, { emissive: 0x43ff8a });
  const status = box(g, 0, 0.181, 0.03, 0.15, 0.012, 0.012, ok);
  status.visible = false;
  return (here, next, paid, busy) => {
    draw(here, next, paid ? 1 + i : 0);
    status.visible = paid;
    amber.emissiveIntensity = busy ? 2.4 : 0.9;
  };
}
function fixtures(g) {
  // Speckled vinyl, contrasting stair nosings and textured anti-slip treads.
  const floor = mat(0xffffff, {
    map: canvas(256, 128, (c, w, h) => {
      c.fillStyle = '#68717b';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 1580; j++) {
        c.fillStyle = j % 2 ? '#363d4655' : '#fff1ca55';
        c.fillRect((j * j * 73.03) % w, (j * 41.731) % h, 1.4, 1.5);
      }
    }),
  });
  floor.map.repeat.set(9, 4);
  flat(g, 0, 0.538, 0, 11.451, 2.284, floor);
  for (const x of [-4.515, rearDoor]) {
    box(g, x, 0.486, -1.176, 1.274, 0.11, 0.169, yellow);
    for (let i = 0; i < 10; i++) box(g, x, 0.541, -1.129 + i * 0.045, 1.244, 0.004, 0.023, 0x475357);
    box(g, x, 0.548, -0.698, 1.249, 0.006, 0.036, yellow);
    box(g, x, 2.716, -1.148, 1.369, 0.137, 0.161, black);
    panel(
      g,
      x,
      2.714,
      -1.062,
      0.646,
      0.108,
      label('小心車門   CAUTION', '#ffe168', '#142a34', 6, { width: 256 })
    );
  }
  for (const s of [-1, 1]) {
    for (let m = 0; m < 5; m++) {
      const x = -4.14 + m * 2.07;
      box(g, x, 2.718, s * 0.97, 1.993, 0.136, 0.282, 0xd6dadd);
      for (let k = -2; k <= 2; k++) box(g, x, 2.645, s * 0.97 + k * 0.03, 1.685, 0.01, 0.016, 0x424e58);
      if (s > 0 || (m !== 0 && m !== 3)) box(g, x, 1.38, s * 1.111, 1.964, 0.034, 0.035, steel);
    }
    for (const x of [-2.68, 3.32]) {
      box(g, x, 0.922, s * 0.887, 0.998, 0.263, 0.523, 0xc1c6c9);
      beam(g, V(x - 0.557, 1.05, s * 0.58), V(x + 0.557, 1.05, s * 0.58), 0.029, steel);
    }
    if (s > 0)
      for (const x of [-2.35, 0.745, 3.22]) {
        box(g, x, 2.78, 0, 0.039, 0.027, 2.201, steel);
        cyl(g, x, 2.753, 0, 0.092, 0.092, 0.021, black, 16);
        cyl(g, x, 2.738, 0, 0.068, 0.068, 0.012, steel, 16);
      }
  }
  // Stepped rear deck: one riser per row from the second rear row, dark treads with
  // bright aluminium nosings as on the Model T.
  for (let i = 1; i < rearRows.length; i++) {
    const a = stepStart(i),
      d = 5.66,
      top = 0.541 + floorRise(a);
    box(g, (a + d) / 2, (0.541 + top) / 2, 0, d - a, top - 0.541, 2.281, 0x3a4048);
    flat(g, (a + d) / 2, top + 0.002, 0, d - a, 2.281, floor);
    box(g, a + 0.02, top - 0.003, 0, 0.045, 0.012, 2.25, 0xc9ced2);
  }
  const poster = label('提前按鈴　下車刷卡', '#fcf6e5', '#9e382e', 4.34, {
    sub: 'PRESS STOP  /  TAP OUT',
    scale: 0.47,
    width: 384,
  });
  panel(g, -3.784, 1.86, 0.65, 0.804, 0.234, poster, PI / 2);

  box(g, -3.827, 1.569, 0.187, 0.055, 1.483, 0.046, steel);
  cabinAd(g);
  // Dash, console and rear-view mirror.
  box(g, -4.319, 0.803, 0.635, 0.691, 0.519, 0.757, 0x3b4752);
  box(g, -5.051, 0.863, 0.342, 0.563, 0.665, 0.973, black);
  for (let j = 0; j < 6; j++)
    box(g, -4.767, 1.233, 0.284 + 0.1 * j, 0.024, 0.051, 0.058, j % 2 ? steel : yellow);
  const screen = group(g, -4.916, 1.459, 0.121, PI * 0.41);
  box(screen, 0, 0, 0, 0.295, 0.25, 0.046, black);
  panel(
    screen,
    0,
    0,
    0.026,
    0.27,
    0.212,
    label('6 路', '#122230', '#9cf4ce', 1.37, { width: 128, scale: 0.44, glow: 1 })
  );
  box(g, -5.216, 2.322, 0.293, 0.085, 0.19, 0.397, black);
  box(g, -5.169, 2.322, 0.293, 0.011, 0.152, 0.361, 0xa4bac1);
  box(g, -4.976, 1.57, -0.144, 0.071, 0.381, 0.142, 0x2f3946);
  box(g, -4.94, 1.66, -0.144, 0.016, 0.081, 0.102, 0x61b5d2);
}
export function cabin(root, b, dir) {
  fixtures(b);

  const reader = readers.map((r, i) => validator(root, r, i, plateOf(dir)));
  const setDisplay = display(root);
  const grips = group(root, 0, 2.55, 0);
  const rings = [];
  const bells = [],
    lamp = mat(0xcc2020, { emissive: 0xf41f12, emissiveIntensity: 0.25 });
  const turn = [-1, 1].map((s) => {
    const light = mat(0x794320, { emissive: 0xff9c20 });
    for (const x of [-5.212, 4.769]) box(b, x, 1.236, s * 1.242, 0.114, 0.043, 0.02, light);
    return light;
  });
  const brake = mat(0xa62926, { emissive: 0xff2211 });
  for (const s of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const x = -2.844 + j * 0.679;
      // No hand straps over the raised rear rows.
      if (j === 0 || x > rearDoor + 0.8) continue;
      const z = 0.438 * s;
      rings.push({ x, z, point: V(x, 2.258, z) });
      // Rounded triangular handholds. The centre of the lower bar is also
      // the point used by the player's articulated hand.
      const strap = 0x505663;
      box(grips, x, -0.058, z, 0.024, 0.116, 0.025, strap);
      cyl(grips, x, -0.112, z, 0.023, 0.023, 0.041, steel).rotation.x = PI / 2;
      const loop = group(grips, x, 0, z);
      loop.rotation.y = 0.238 * Math.sin(j * 1.88);
      const pts = [
        [-0.022, -0.136],
        [0.022, -0.136],
        [0.089, -0.243],
        [0.091, -0.273],
        [0.069, -0.292],
        [-0.069, -0.292],
        [-0.091, -0.273],
        [-0.089, -0.243],
      ].map(([x, y]) => V(x, y, 0));
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          d = pts[(i + 1) % pts.length];
        beam(loop, a, d, 0.014, strap, 0.014, 8);
        ball(loop, a.x, a.y, a.z, 0.014, 0.014, 0.014, strap, 6);
      }
    }
    for (const x of poles) {
      const z = s * 0.391,
        y = 1.797 + floorRise(x);
      const bell = V(x + 0.06, y, z);
      bells.push(bell);
      box(b, x + 0.041, y, z, 0.015, 0.132, 0.08, yellow);
      cyl(b, bell.x, bell.y, bell.z, 0.035, 0.035, 0.025, lamp, 18).rotation.z = PI / 2;
      panel(
        b,
        x + 0.053,
        y - 0.049,
        z,
        0.068,
        0.024,
        label('STOP', '#ffca3b', '#20202b', 3, { width: 64 }),
        PI / 2
      );
    }
  }
  // Swing about each hanger's own pivot instead of swinging the entire row.
  bake(grips);
  const handles = grips.children[0];
  const attr = handles.geometry.attributes.position,
    rest = attr.array.slice();
  let old = NaN,
    oldSide = NaN;
  function swing(slope, side) {
    if (Math.abs(slope - old) < 0.002 && Math.abs(side - oldSide) < 0.002) return;
    // Expose the exact deformed underside of each loop for hands and hit testing.
    for (const { point, x, z } of rings)
      point.set(x + 0.292 * slope, 2.258 + 0.146 * (slope * slope + side * side), z + 0.292 * side);
    oldSide = side;
    old = slope;
    for (let j = 0; j < rest.length; j += 3) {
      attr.array[j] = rest[j] - rest[j + 1] * slope;
      attr.array[j + 1] = rest[j + 1] * (1 - (slope * slope + side * side) * 0.5);
      attr.array[j + 2] = rest[j + 2] - rest[j + 1] * side;
    }
    attr.needsUpdate = true;
  }
  return {
    rings: rings.map((r) => r.point),
    bells,
    turn,
    brake,
    animate(v, trip) {
      const here = !!v.at && !v.closing;
      const target = platform(dir, v.index);
      const called = !!trip?.bell && trip.stage === 'ride';
      const soon = target && !here && Math.abs(target.bay - v.x) < 68;
      const next = trip?.stage === 'ride' ? trip.from.index + dir : v.index;
      setDisplay(clamp(next, 0, 2), here, called, soon || (trip?.stage === 'ride' && trip.soon));
      const [now, after] = stops(v, dir);
      const mine = trip?.bus === v;
      for (let i = 0; i < 2; i++) {
        const tap = mine && trip.tap?.index === i ? trip.tap : null;
        reader[i](now, after, !!tap?.accepted, !!tap);
      }
      lamp.emissiveIntensity = called ? 2.95 : 0.21;
      brake.emissiveIntensity = v.acc < -0.42 || v.at ? 1.74 : 0.08;
      for (let i = 0; i < 2; i++)
        turn[i].emissiveIntensity = v.signal === (i ? 1 : -1) && v.age % 0.78 < 0.4 ? 2.05 : 0.025;
      swing(v.swing, v.lateral * 0.084);
    },
  };
}
