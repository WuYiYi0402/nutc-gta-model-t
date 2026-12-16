// VRPlace lists building-level rental capacities for ordinary rooms. These are modelling
// targets, not individual counts. The Applied Chinese inventory supersedes the generic listing.
const stations = {
  2402: 60,
  2403: 60,
  2404: 60,
  2506: 60,
  2603: 60,
  2701: 60,
  2702: 60,
  2703: 60,
  2704: 50,
  2705: 58,
  2902: 60,
  3306: 54,
  3411: 55,
  3412: 60,
  3413: 60,
  3414: 60,
  3415: 60,
  3416: 55,
  3806: 50,
  3811: 50,
  4212: 30,
  4403: 42,
  '4411B': 30,
  4419: 60,
  4503: 60,
  4504: 60,
  7501: 59,
  7601: 63,
  7602: 61,
  7605: 61,
  7606: 61,
  H612: 58,
  H613: 30,
};
const halls = { 2801: 70, 2803: 70, H301: 100, 3409: 53, 3812: 160, 4201: 120, 7212: 180, H201: 130 };
const tables = { 2205: 20, 3401: 35, 7203: 25, 7204: 25, 7208: 25, 7209: 25 };
const each = { 3601: 54, 3613: 63, 1403: 98 };

function rowPlan(kind, seats, cols, note) {
  const rows = Math.ceil(seats / cols);
  return { kind, seats, rows, cols, note };
}
export function layoutFor(r) {
  const { w, d, code } = r;
  // Each pod consists of two facing desk runs. Seat totals use the school's
  // venue capacities, with inferred counts for research labs without a seat list.
  const im = {
    2401: [60, 10, '木色電腦桌、藍色滑輪椅、綠板和窗邊斜撐'],
    2405: [50, 13, '系網圖說標為 2405，照片檔名為 2401-2，依同型網路教室推估'],
    2407: [60, 10, '白色雙面長桌、黑主機、藍椅及窗前斜撐'],
    2604: [60, 12, '白色雙面桌、黑椅、側面高窗'],
    2601: [10, 5, '窗邊小型專題室、牆邊工作站與藍椅'],
    2605: [16, 8, '紅棕簾、收納櫃和面對面電腦桌'],
    2606: [14, 7, '綠色牆面和天花板，沿牆工作站'],
  }[code];
  if (im) return rowPlan('information', im[0], im[1], '資管系照片，' + im[2] + '，席次與排法推估');
  if (/^250[1-47]$|^2706$/.test(code))
    return { kind: 'computing', note: '資工系研究室用途及器材表，工作站、列印和研討位置推估' };
  if (code === '6901' || code === '6903A')
    return {
      ...rowPlan(
        'towerPC',
        code === '6901' ? 64 : 60,
        code === '6901' ? 12 : 10,
        code === '6901'
          ? '流通系設備表列 65 部電腦、印表機及投影機，配置為 64 席加講桌電腦'
          : '流通系 6903 設備表列 60 部電腦與印表機，按平面圖的行銷研究室對應到 A 室，位置推估'
      ),
      instructor: code === '6901',
      printer: true,
    };
  const site = {
    '1403B': ['digitalMeeting', '資管系 1403B 照片，環形研討桌、黑色滑輪椅及白板，室序推估'],
    '1403C': ['digitalMeeting', '資管系 1403C 照片，U 形研討桌、投影幕與窗簾，室序推估'],
    1303: ['digitalMeeting', '行政大樓三樓圖，中央長桌和外圈坐席，家具樣式推估'],
    7801: ['business', '企管系個案討論教室照片，移動長桌、白色開孔椅與講台，排數推估'],
    7804: ['business', '企管系研究室照片，深灰色弧角桌、電腦及白椅，排法推估'],
    7805: ['business', '企管系照片，弧形研討桌、桌上插座與黑色滑輪椅，曲率和排數推估'],
    7806: ['business', '企管系照片，深粉色隔板、白色電腦桌和黑色辦公椅，席次推估'],
    7807: ['business', '企管系創意工作坊照片，分組討論室、紅色沙發及電視區，隔間位置推估'],
    '4418A': ['exhibit', '多媒系互動媒體展示室照片，三面螢幕、投影架與展示台'],
    '4418B': ['screening', '多媒系數位作品展示室照片，推估桌椅列數與投影距離'],
    5306: ['lounge', '保金系 5306 照片，藍色會議椅、黃牆與靠窗長桌'],
    7301: ['postgrad', '教務處三樓圖，依會資系設備照推估研究生教室'],
    7303: ['account', '會資系照片，灰色隔板和藍色辦公椅，席次及走道為推估'],
    7603: ['trading', '保金系照片，綠色電腦桌及紅椅，席次為推估'],
    7604: ['industry', '保金系照片，三面會議桌、黑椅及互動白板'],
    7707: ['certificate', '保金系照片，長桌、投影幕與白板，桌椅數為推估'],
    7708: ['research', '保金系設備表，30 張研究桌、5 部電腦、7 張討論椅與沙發'],
    7423: ['consult', '保金系照片，紅綠沙發、茶几與靠窗工作區'],
    H604: ['finance', '財金系專業教室介紹，研討桌位置依空間推估'],
    H605: ['meeting', '參照財金系會議空間照片，環形會議桌、網背椅'],
    H601: ['hall', '參照財金系階梯教室照片，藍色排椅、中央走道，席次推估'],
    8302: ['general', '樓層圖為通識專業教室，活動桌與投影配置推估'],
    8401: ['general', '樓層圖為通識專業教室，研討桌組為推估'],
    8301: ['lectureRows', '依圖面用途放置教學長桌與投影設備，室內配置推估'],
    8402: ['lectureRows', '依圖面用途放置教學長桌與投影設備，室內配置推估'],
    6705: ['flexible', '參照多功能研討室用途配置，分組與桌椅款式推估'],
  }[code];
  if (site) {
    const [kind, note] = site;
    if (code === 'H601') return rowPlan('hall', 72, 10, note);
    return { kind, note };
  }
  if (code === '4411B') return rowPlan('animation', 30, 8, '多媒系教室照片與校方租借席次，分列推估');
  if (code === '3107')
    return { kind: 'reading', seats: 400, note: '校方場地照片與席次，長桌數量與通道位置推估' };
  if (code === '7609A')
    return { kind: 'statistics', seats: 20, note: '校方場地照片與席次，電腦分組及房間位置推估' };
  if (r.type === 'class') {
    if (r.whiteboard) return rowPlan('oakDesk', 60, 8, '應中系設備清單，玻璃白板、木桌椅');
    const cols = w < 8 ? (d > 10 ? 6 : 8) : w > 10 && d < 9 ? 10 : w > 12 ? 10 : d < 7 ? 10 : 8;
    return rowPlan(
      'campusDesk',
      50,
      cols,
      code.startsWith('4')
        ? '昌明樓整棟租借規格，桌椅參考其他樓棟同類教室'
        : '該棟普通教室租借規格與共用照片，排法推估'
    );
  }
  if (code === '6702' || code === '6902A')
    return { kind: 'retail', note: '參考流通系該室照片與設備資料，擺位推估' };
  if (code === '7704' || code === '7901')
    return rowPlan(
      'partitionPC',
      code === '7704' ? 20 : 14,
      code === '7704' ? 10 : 6,
      '財稅系兩室合計34部電腦，分配及擺位推估'
    );
  if (r.type === 'art' && code.startsWith('4'))
    return { kind: 'workshop', note: '依平面圖用途推估工作桌及展示區，無逐室照片' };
  // 2026-05-15 Computer Center list specifies 64+1, distinct from venue capacities.
  if (/^230[1-467]$/.test(code)) {
    const printer = code === '2306' || code === '2307';
    return {
      ...rowPlan(
        'towerPC',
        64,
        8,
        '電算中心 2026 年 5 月清單，64 部座位電腦與 1 部講桌電腦' +
          (printer ? '，另有黑白印表機' : '') +
          '，分列及位置推估'
      ),
      instructor: true,
      printer,
    };
  }
  if (stations[code]) {
    const lang = /^341[1-6]$/.test(code);
    const kind = lang ? 'languagePC' : code === '4504' ? 'designMac' : 'towerPC';
    const seats = stations[code];
    const cols =
      code === '4411B'
        ? 8
        : code === '4403'
          ? 4
          : code === '4419'
            ? 10
            : code === '4212'
              ? 4
              : w < 7
                ? 8
                : w < 9.7
                  ? 8
                  : w >= 14
                    ? 12
                    : d <= 8.5
                      ? 12
                      : 10;
    return rowPlan(kind, seats, cols, '依場地租借頁席次與用途推估工作站排列');
  }
  if (halls[code]) {
    const cols = { 2801: 14, 2803: 14, H301: 12, 3409: 18, 3812: 24, 4201: 10, 7212: 26, H201: 20 }[code];
    return rowPlan(
      'hall',
      halls[code],
      cols,
      ['2801', '2803', 'H301'].includes(code)
        ? '場地租借頁席次，樣式及排數推估'
        : '場地租借頁照片與席次，排數及間距推估'
    );
  }
  if (tables[code])
    return { kind: 'conference', seats: tables[code], note: '場地租借頁席次，依空間推估會議桌配置' };
  if (each[code]) return { kind: 'seminar', seats: each[code], note: '場地租借頁照片與席次，分組和間距推估' };
  if (['2901', '2904'].includes(code))
    return { kind: 'rhythm', note: '場地租借頁共用照片，木地板、把杆和鏡牆' };
  if (r.type === 'pc' || r.type === 'lang') {
    const cols = 2 * Math.max(2, Math.floor((w - 1.75) / 1.94)),
      rows = Math.max(2, Math.floor((d - 2.73) / 1.317));
    return rowPlan(
      r.type === 'lang' ? 'languagePC' : 'towerPC',
      cols * rows,
      cols,
      '依教室類別推估桌椅和設備，無逐室照片'
    );
  }
  return null;
}
export const roomNames = {
  1403: 'lecture:企業電子化中心 1403A',
  2406: 'office:資訊管理系辦公室',
  2501: 'lab:數位科技與智慧生活研究室',
  2502: 'lab:前瞻智慧計算與資訊安全研究室',
  2503: 'lab:多媒體科技暨嵌入式系統研究室',
  2504: 'lab:多媒體智慧科技研究室',
  2505: 'office:資訊工程系辦公室',
  2507: 'lab:雲端智慧與無線通訊實驗室',
  2601: 'lab:資訊專題實驗室',
  2605: 'lab:資訊專題實驗室',
  2606: 'lab:資訊專題實驗室',
  2706: 'lab:系統軟體與網路多媒體研究室',
  6901: 'pc:決策與數據分析研究室',
  '6903A': 'pc:行銷零售模擬研究室',
  '6903B': 'study:研究生研究室',
  2205: 'talk:第二會議室',
  2401: 'pc:證照專業教室',
  2402: 'pc:資訊系統專業教室',
  2403: 'pc:資訊網路專業教室',
  2404: 'pc:多媒體專業教室',
  2405: 'pc:實務專題電腦教室',
  2407: 'pc:數位內容中心',
  2506: 'pc:全息投影人工智慧教室',
  2603: 'pc:互動多媒體服務電腦教室',
  2604: 'pc:多媒體專業電腦教室',
  2701: 'pc:開放源碼教學電腦教室',
  2702: 'pc:嵌入式系統教學電腦教室',
  2703: 'pc:人工智慧教學電腦教室',
  2704: 'pc:網路通訊特色教學電腦教室',
  2705: 'pc:特色教學電腦教室',
  2801: 'lecture:視聽教室・PBL研討室',
  2803: 'lecture:視聽教室・智慧創新應用教室',
  2901: 'dance:第一韻律教室',
  2904: 'dance:第二韻律教室',
  2902: 'pc:人工智慧特色教室',
  2903: 'pc:人工智慧特色教室',
  3401: 'talk:會議演練教室',
  3409: 'lecture:演講發表教室',
  3416: 'lang:語言中心自學室',
  3601: 'talk:對日中國語研修教室',
  3613: 'lecture:多目的演習教室',
  4212: 'pc:高階動畫算圖教室',
  7203: 'talk:討論室',
  7204: 'talk:討論室',
  7208: 'talk:討論室',
  7209: 'talk:討論室',
  7212: 'lecture:國際會議廳',
  7704: 'pc:財稅系碩士生研究室',
  7901: 'pc:財稅系專業研討室',
  H201: 'lecture:多媒體會議室',
  H612: 'pc:財務金融資訊系統專業教室',
  H613: 'pc:投資理財暨金融行銷專業教室',
};
