// Gate-relative metres, yaw and pitch in radians. Use the same stops for
// the in-game menu, offline album and walkthrough regression test.
export const entryStops = [
  ['Gate', '三民路', '正門與門柱', 0, 26.84, 0, 0.124],
  ['Through', '門柱間', '望向花園廣場', 0, 0.4, 0, 0.026],
  ['Office', '左側', '門房轉角', -4.7, -7.3, 2.04, 0.027],
  ['Lane', '進校右側', '往弘業樓', 1.2, -11.95, -1.45, 0.024],
  ['Entry', '橫道', '圓形鋪面與綠籬', 0, -11.22, 0, -0.104],
  ['Across', '第一道橫徑', '往行政大樓', 1.1, -26.72, 1.534, 0.045],
  ['Forecourt', '花園廣場', '校名字牌與階梯', 0.08, -29.43, 0.013, -0.076],
  ['ArcWalk', '廣場東側', '弧形座椅與杜鵑', 11.38, -45.83, 0.594, -0.088],
  ['Green', '花園步道', '南洋杉與昌明樓', -0.67, -64.3, 0, 0.157],
  ['Marquee', '昌明樓', '門廊與穿堂', -1.23, -85.3, -0.012, 0.127],
  ['Return', '回望正門', '從花園往三民路', -1.3, -24.53, Math.PI + 0.05, 0.08],
];
export const entryArrival = ([, area, name, ...coords]) => ['正門　' + area + '・' + name, ...coords, 3];
