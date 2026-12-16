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
import { stationNames, platform } from './transitPlan.js';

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
const readerMats = ['上車感應', '下車感應', '刷卡成功'].map((name, i) =>
  basic(
    canvas(256, 316, (c, w, h) => {
      c.fillStyle = '#0d1d2d';
      c.fillRect(0, 0, w, h);
      const ink = i === 2 ? '#76ffbb' : '#ffe272';
      c.fillStyle = ink;
      c.fillRect(0, 0, w, 43);
      c.font = 'bold 25px ' + font;
      c.fillStyle = '#17233a';
      c.fillText('06   臺中市公車', 20, 31);
      c.textAlign = 'center';
      c.fillStyle = ink;
      c.font = 'bold 46px ' + font;
      c.fillText(name, 128, 111);
      c.strokeStyle = ink;
      c.lineCap = 'round';
      c.lineWidth = 10;
      if (i === 2) {
        c.beginPath();
        c.moveTo(75, 196);
        c.lineTo(114, 227);
        c.lineTo(179, 153);
        c.stroke();
      } else
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.arc(65, 194, 34 + 24 * j, -0.64, 0.64);
          c.stroke();
        }
      c.fillStyle = '#eef7ff';
      c.font = 'bold 26px ' + font;
      c.fillText(i === 2 ? '模擬票證   $0' : '請靠卡   TAP', 128, 294);
    })
  )
);
export const readers = [
  [-3.8, -0.816, -PI * 0.44],
  [1.39, -0.816, PI * 0.35],
];
function validator(root, [x, z, angle], i) {
  const g = group(root, x, 1.652, z, angle);
  cyl(g, 0, -0.588, 0, 0.032, 0.032, 1.165, yellow);
  box(g, 0, 0, 0, 0.278, 0.41, 0.119, black);
  box(g, 0, 0.02, 0.06, 0.253, 0.341, 0.014, steel);
  box(g, 0, -0.168, 0.065, 0.227, 0.03, 0.012, 0x303844);
  for (let j = 0; j < 6; j++) box(g, (j - 2.5) * 0.033, -0.168, 0.074, 0.012, 0.008, 0.005, black);
  const face = panel(g, 0, 0.02, 0.07, 0.231, 0.315, readerMats[i]);
  const ok = mat(0x72ffb2, { emissive: 0x43ff8a });
  const status = box(g, 0, 0.207, 0.018, 0.194, 0.013, 0.028, ok);
  return (paid) => {
    face.material = readerMats[paid ? 2 : i];
    status.visible = paid;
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
  for (const x of [-4.515, 2.085]) {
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
  box(g, 4.046, 0.636, 0, 2.471, 0.205, 2.281, 0x6d7681);
  box(g, 2.843, 0.742, 0, 0.054, 0.01, 2.11, yellow);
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

  const reader = readers.map((r, i) => validator(root, r, i));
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
      if (j === 0) continue;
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
    for (const x of [-3.69, -0.95, 2.795, 4.345]) {
      const z = s * 0.391;
      const bell = V(x + 0.06, 1.797, z);
      bells.push(bell);
      box(b, x + 0.041, 1.797, z, 0.015, 0.132, 0.08, yellow);
      cyl(b, bell.x, bell.y, bell.z, 0.035, 0.035, 0.025, lamp, 18).rotation.z = PI / 2;
      panel(
        b,
        x + 0.053,
        1.748,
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
      reader[0](trip?.tap?.index === 0 && trip.tap.accepted);
      reader[1](trip?.tap?.index === 1 && trip.tap.accepted);
      lamp.emissiveIntensity = called ? 2.95 : 0.21;
      brake.emissiveIntensity = v.acc < -0.42 || v.at ? 1.74 : 0.08;
      for (let i = 0; i < 2; i++)
        turn[i].emissiveIntensity = v.signal === (i ? 1 : -1) && v.age % 0.78 < 0.4 ? 2.05 : 0.025;
      swing(v.swing, v.lateral * 0.084);
    },
  };
}
