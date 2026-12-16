import {roadMin,roadMax} from './transitPlan.js';
import { entryRise } from './approaches.js';
// Metres. The origin is the main gate. Local -Z follows the Sanmin garden axis.
// Sanmin Rd runs about 20.65° east of north. The true-north arrow is rotated accordingly.
export const northAngle = (69.35 * Math.PI) / 180;
export const bounds = { x: 18, z: -67, w: 450, d: 434 };
export const roads = { front: 17, raceFront: 13.36, back: -261, west: -191, east: 186 };
export const limits = [roadMin, roadMax, -270, 136.1];
// Stand on the gate paving, clear of Sanmin traffic. The car is at the school-side curb.
export const initial = { x: -0.87, z: 4.96, yaw: -0.06, pitch: 0.091, cx: -4.86, cz: 8.38, cyaw: Math.PI / 2 };
export const track = { x: 97.5, z: -96, r: 19, straight: 100 - 19 * Math.PI };
// Left looking into Hongye from the garden is toward decreasing Z.
export const gymLinkZ = -42.96;
export const gymWestDoor = gymLinkZ - -31.5;
export const northCourts = [
  { x: -28.1, z: -158.81, w: 19.3, d: 11.36, basket: false },
  { x: -5.85, z: -158.81, w: 23.48, d: 14.56, basket: true },
];
export const courtBoundary = { left: -46.85, right: 25.36, z: -169.36 };
export const courts = [73.5, 89.5, 105.5, 121.5];
export const goals = [
  { name: '花園廣場', x: 0, z: -64, desc: '從正門進入花園，沿鋪面往昌明樓前廣場。' },
  { name: '中科大樓', x: -35, z: -72, desc: '前往中科大樓面向花園的入口。' },
  { name: '中商大樓', x: 58.44, z: -180, desc: '繞過昌明樓與翰英樓，往中華路方向前進。' },
  { name: '田徑場', x: 97.5, z: -119, desc: '穿過翰英樓通道，抵達網球場旁的跑道。' },
  { name: '體育館', x: 67, z: -64, desc: '沿跑道外側走到體育館後方。' },
];
// Floor plans and site sources are listed in SURVEY.md.
// Name, X, Z, span X, span Z, storeys, architectural family, entrance direction, section.
export const buildings = [
  ['行政大樓', -56.575, -23.7, 30.15, 19.05, 4, 'admin', 1],
  ['資訊館', -73.75, -5.86, 63.5, 15.12, 9, 'info', 1, 'long'],
  ['資訊館西翼', -90.54, -24.02, 29.925, 21.2, 9, 'info', -1, 'return'],
  ['中科大樓', -71.5, -72, 57, 54, 9, 'zhongke', 1],
  ['昌明樓西翼', -28.5, -112, 19, 48, 5, 'chang', -1, 'wing'],
  ['昌明樓東翼', 26.5, -112, 19, 48, 5, 'chang', -1, 'wing'],
  ['昌明樓', -1, -109, 36, 17, 5, 'chang', 0, 'link'],
  ['學生活動中心', -63, -140, 31, 47, 6, 'student', 0],
  ['翰英樓', 84, -153, 138, 11.5, 4, 'han', 0],
  ['弘業樓', 43.7, -28, 11.6, 56, 9, 'hong', 3],
  ['體育館', 67, -31.5, 29, 51, 3, 'gym', 0],
  ['奇秀樓', 120.5, -44.5, 54, 13, 4, 'qi', 2],
  ['奇秀樓西翼', 87.5, -42.2, 12, 8.4, 4, 'qi', -1, 'link'],
  ['女生宿舍', 162.5, -120, 18.5, 81, 8, 'dorm', 3, 'bay'],
  ['男生宿舍', 161.25, -59, 19, 41, 8, 'dorm', 3, 'flat'],
  ['中商大樓', 67.5, -215.5, 45, 56, 12, 'library', 0],
  ['中技大樓', 212.5, -116, 26.5, 52, 7, 'tech', 3],
];
export const avenues = [
  [0, roads.front, 438, 23],
  [roads.east, -120, 10, 285],
  [0, roads.back, 395, 19],
  [roads.west, -120, 15, 285],
];
// Aim into the bend before reaching the end of the median.
export const sanminTurnZ = roads.raceFront - 3.24;
export const circuit = [
  ['三民路三段', -166, roads.raceFront],
  ['太平路', -191, -44, [-191, roads.raceFront]],
  ['中華路口', -191, -238],
  ['中華路二段', -112, -261, [-191, -261]],
  ['錦平街口', 162, -261],
  ['錦平街', 186, -181, [186, -261]],
  ['三民路口', 186, -8],
  ['三民路三段', 112, roads.raceFront, [186, sanminTurnZ]],
  ['三民路正門', 0, roads.raceFront],
].map(([name, x, z, corner]) => ({ name, x, z, corner: corner && { x: corner[0], z: corner[1] } }));
export const libraryPlan = {
  x: 67.5,
  z: -215.5,
  step: 3.98,
  floors: [
    '展示區、圖書館',
    '討論室、會議廳',
    '普通教室、會議廳',
    '會計資訊系',
    '應用統計系',
    '普通教室',
    '普通教室',
    '普通教室',
    '財政稅務系',
    '中、西、日文圖書區',
    '中文圖書與採編組',
    '圖書館・期刊與視聽區',
  ],
};
export const passageX = 42.5;

// Raised landing between the two gardens. The east approach has four
// treads. The west path rises to the same landing on a longer gradient.
export const landing = {
  half: 3.96,
  split: -1.638,
  start: -34.56,
  run: 0.41,
  rise: 0.119,
  count: 4,
  back: -38.4,
  end: -43.16,
};
export function gardenRise(x, z, treads = false) {
  if (z <= -85 || x < -30) return entryRise(x, z, treads);
  const p = landing;
  if (Math.abs(x) > p.half + 0.12 || z > -31.44 || z < p.end) return 0;
  const height = p.count * p.rise;
  if (z < p.back) return (height * (z - p.end)) / (p.back - p.end);
  const finish = p.start - p.run * p.count;
  if (z <= finish) return height;
  if (x < p.split) return (height * (z + 31.44)) / (finish + 31.44);
  const steps = (p.start - z) / p.run;
  return p.rise * (treads ? Math.max(0, Math.ceil(steps)) : Math.min(p.count, Math.max(0, steps + 0.5)));
}
