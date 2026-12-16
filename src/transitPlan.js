// 6 路沿三民路的三站節選。站位為站前街廓的遊戲座標，非 GPS 或即時班表。
export const stationNames = ['臺中公園（三民路）', '國立臺中科技大學', '中友百貨'];
// English names as read by the on-board announcer and shown on the cabin sign.
export const stationEnglish = [
  'Taichung Park',
  'National Taichung University of Science and Technology',
  'Chungyo Department Store',
];
export const directions = { 1: '忠義里', '-1': '干城站' };
export const platforms = [
  [-548, -65.9, 254],
  [-526, -76.6, 292],
].flatMap((xs, row) =>
  xs.map((x, index) => {
    const dir = row ? 1 : -1;
    return {
      dir,
      index,
      x,
      z: row ? 28.44 : 4.99,
      name: stationNames[index],
      dest: directions[dir],
      next: stationNames[index + dir],
      bay: x - dir * 4.5,
      curb: 17 + dir * 8.58,
      landing: row ? 27.91 : 6.03,
    };
  })
);
export const platform = (dir, index) => platforms.find((p) => p.dir === dir && p.index === index);
export const extraCrossings = [-627, -567, -502, -477, -374, -262, -216, 211, 272, 340];
export const roadMin = -697,
  roadMax = 393;
export function arrival(p) {
  return [
    p.name + '　·　往' + p.dest,
    p.x - p.dir * 2.15,
    p.landing,
    p.dir > 0 ? 0.88 : Math.PI + 0.88,
    -0.055,
    3,
  ];
}
