import { T, PI, box, mesh, group, cyl, ball, mat, font, compact } from './kit.js';

// The stock shares a single print sheet. Even the curved packages use the same
// material, so static shelves can be drawn in one batch.
const collections = [
  ['原萃紅茶', '冷泡綠茶', '金萱', '檸檬茶', '烏龍茶', '水', '蜜香紅', '氣泡水'],
  ['牧場鮮乳', '低脂鮮乳', '草莓牛乳', '高鈣', '木瓜牛乳', '豆乳', '咖啡牛乳', '燕麥奶'],
  ['海鹽薯片', '香辣脆片', '起司', '爆米花', '玉米棒', '海苔脆', '蝦味', '洋芋片'],
  ['紅燒牛肉', '海鮮麵', '香菇雞', '豚骨拉麵', '麻辣湯麵', '蔬菜麵', '味噌', '泡菜麵'],
  ['海苔飯糰', '鮪魚', '肉鬆', '明太子', '鮭魚', '燒肉', '昆布', '雙蔬'],
  ['奶油麵包', '菠蘿', '巧克力', '紅豆麵包', '可頌', '牛奶棒', '小餐包', '芋泥'],
  ['抽取面紙', '蘇打餅', '薄荷糖', '巧克力', '奶油餅乾', '堅果', '茶包', '夾心餅'],
];
const english = ['TEA', 'DAIRY', 'CHIPS', 'NOODLES', 'ONIGIRI', 'BAKERY', 'SELECT'];
const palette = [
  '#ab3920',
  '#027454',
  '#edb234',
  '#ee6938',
  '#4b2a2a',
  '#167aa9',
  '#ba2143',
  '#165283',
  '#21579c',
  '#358c6a',
  '#df5266',
  '#3c99c9',
  '#e5702b',
  '#9b974c',
  '#715348',
  '#958476',
  '#1b6da4',
  '#cb231e',
  '#ef8824',
  '#923c55',
  '#ddb62a',
  '#1b8955',
  '#ef412b',
  '#a6b735',
];
const tint = (i) => palette[i % palette.length];
const geom = new Map();
let print;
function sheet() {
  const c = document.createElement('canvas');
  c.width = c.height = compact ? 768 : 1024;
  const ctx = c.getContext('2d');
  ctx.scale(c.width / 1024, c.height / 1024);
  for (let id = 0; id < 64; id++) {
    ctx.save();
    ctx.translate((id % 8) * 128, (id >> 3) * 128);
    ctx.beginPath();
    ctx.rect(0, 0, 128, 128);
    ctx.clip();
    const k = id >> 3,
      v = id % 8,
      ink = tint(id),
      white = '#fffdf3';
    const rect = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };
    const disc = (x, y, w, h, r, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, r, 0, PI * 2);
      ctx.fill();
    };
    const txt = (x, y, str, size, col, w = 116) => {
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.font = '900 ' + size + 'px ' + font;
      ctx.fillText(str, x, y, w);
    };
    if (k === 7) {
      rect(0, 0, 128, 128, '#fffdf4');
      rect(0, 0, 128, 24, ink);
      txt(65, 20, 'OPEN  •  SELECT', 16, white);
      txt(49, 91, String(goods.find((g) => g.kind === v)?.price ?? (v === 6 ? 6 : 8)), 79, '#221e1b', 70);
      txt(95, 83, '點', 36, '#241e19');
      for (let j = 0; j < 29; j++) rect(8 + j * 4, 100, j % 3 === 2 ? 1 : 3, 20, '#181c1d');
    } else {
      const dairy = k === 1,
        wrapped = k === 4 || k === 5;
      rect(0, 0, 128, 128, dairy || wrapped ? '#fff6df' : ink);
      rect(0, 4, 128, 6, dairy ? ink : '#ffffff88');
      rect(0, 13, 128, 2, dairy ? ink : '#fff9');
      if (dairy || wrapped) {
        rect(0, 0, 128, 34, ink);
        rect(0, 108, 128, 20, ink);
      }
      if (k === 2 || k === 3) {
        for (let i = 0; i < 5; i++) {
          disc(29 + i * 15, 88 + 8 * Math.sin(i * 1.7), 24, 12, 0.26 * (i - 2), '#8c4b12');
          disc(
            29 + i * 15,
            85 + 8 * Math.sin(i * 1.7),
            23,
            11,
            0.26 * (i - 2),
            i % 2 ? '#ffd572' : '#f0ae44'
          );
        }
        disc(90, 100, 16, 4, -0.32, '#267838');
      } else if (k === 0) {
        disc(64, 66, 42, 43, 0.24, '#fff9dc');
        disc(91, 98, 19, 7, -0.48, '#7fa846');
        disc(66, 102, 13, 5, 0.31, '#3f8342');
      } else if (dairy) {
        disc(53, 122, 78, 30, -0.11, '#80ae52');
        disc(88, 128, 58, 29, 0.26, '#359865');
        disc(64, 89, 23, 11, 0, '#fff');
        disc(59, 85, 7, 7, 0.1, '#242425');
        disc(82, 83, 8, 8, 0, '#393237');
      } else if (wrapped) {
        rect(8, 86, 112, 2, ink);
        txt(64, 101, '新鮮製作', 12, ink);
      } else {
        disc(64, 64, 51, 26, 0.04, '#f6dd9d');
        rect(6, 103, 116, 3, white);
      }
      txt(64, 27, english[k], 13, white, 101);
      txt(
        64,
        k === 2 || k === 3 ? 61 : 74,
        collections[k][v],
        k === 0 ? 34 : 32,
        dairy || wrapped || !k || k === 6 ? '#222b28' : white,
        k === 0 ? 80 : 111
      );
      txt(64, 121, 'SANMIN   ·   ' + (v + 1) + '  /  ' + (k + 1), 9, white);
      const gloss = ctx.createLinearGradient(0, 0, 128, 0);
      for (const [x, a] of [
        [0, 0.26],
        [0.12, 0.03],
        [0.24, 0.18],
        [0.45, 0],
        [0.82, 0.03],
        [1, 0.29],
      ])
        gloss.addColorStop(x, (x === 0.24 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + a + ')');
      rect(0, 0, 128, 128, gloss);
    }
    ctx.restore();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return mat(0xf3f3f3, { map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.42 });
}
function decal(g, id, x, y, z, w, h, curve = 0) {
  print ??= sheet();
  const key = id + 64 * curve;
  if (!geom.has(key)) {
    const shape = curve
      ? new T.CylinderGeometry(1, curve === 2 ? 0.74 : 1, 1, 8, 1, true, -1.48, 2.96)
      : new T.PlaneGeometry();
    const uv = shape.attributes.uv;
    for (let j = 0; j < uv.count; j++)
      uv.setXY(
        j,
        ((id % 8) + 0.024 + uv.getX(j) * 0.952) / 8,
        (7 - (id >> 3) + 0.023 + uv.getY(j) * 0.954) / 8
      );
    geom.set(key, shape);
  }
  const o = mesh(g, geom.get(key), print, x, y, z, w, h, curve ? w : 1);
  o.castShadow = false;
}
export function price(g, x, y, z, kind) {
  decal(g, 56 + kind, x, y, z, 0.091, 0.051);
}
function foodShape(type) {
  if (geom.has(type)) return geom.get(type);
  const shape = new T.Shape();
  if (type === 'rice') {
    shape.moveTo(-0.067, 0);
    shape.lineTo(0.067, 0);
    shape.quadraticCurveTo(0.081, 0, 0.071, 0.02);
    shape.lineTo(0.012, 0.142);
    shape.quadraticCurveTo(0, 0.164, -0.012, 0.142);
    shape.lineTo(-0.071, 0.02);
    shape.quadraticCurveTo(-0.081, 0, -0.067, 0);
  } else {
    shape.moveTo(-0.076, 0);
    shape.lineTo(0.076, 0);
    shape.lineTo(0.066, 0.053);
    shape.lineTo(0.084, 0.224);
    shape.lineTo(0.065, 0.25);
    shape.lineTo(-0.083, 0.25);
    shape.lineTo(-0.065, 0.16);
    shape.closePath();
  }
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: type === 'rice' ? 0.052 : 0.083,
    bevelEnabled: false,
    curveSegments: 3,
  });
  geom.set(type, geometry);
  return geometry;
}
export function pack(parent, kind, v, x, y, z) {
  const g = group(parent, x, y, z),
    id = kind * 8 + v,
    color = tint(id);
  if (kind === 0) {
    const liquid = [0x9c4115, 0x93a444, 0xd99522, 0xe19916, 0x6b3216, 0xacdeef, 0xb34512, 0x4e9bc5][v];
    cyl(g, 0, 0.099, 0, 0.054, 0.052, 0.196, liquid, 8);
    cyl(g, 0, 0.208, 0, 0.023, 0.054, 0.038, liquid, 8);
    cyl(g, 0, 0.237, 0, 0.023, 0.023, 0.024, v % 2 ? 0xf3eee7 : 0x268866, 8);
    decal(g, id, 0, 0.102, 0, 0.055, 0.148, 1);
    cyl(g, 0, 0.023, 0, 0.053, 0.055, 0.009, 0x82532d, 8);
  } else if (kind === 1) {
    box(g, 0, 0.102, 0, 0.125, 0.204, 0.101, 0xf4f3ef);
    for (const t of [-1, 1]) box(g, 0, 0.225, t * 0.028, 0.125, 0.068, 0.006, color).rotation.x = -t * 0.84;
    box(g, 0, 0.254, 0, 0.125, 0.018, 0.006, 0xf6f2e9);
    decal(g, id, 0, 0.101, 0.051, 0.125, 0.203);
  } else if (kind === 2) {
    mesh(g, foodShape('chips'), color, 0, 0, -0.047);
    decal(g, id, 0, 0.119, 0.037, 0.132, 0.224);
    for (const a of [0.012, 0.237]) box(g, 0, a, 0.002, 0.157, 0.02, 0.086, color);
  } else if (kind === 3) {
    cyl(g, 0, 0.08, 0, 0.086, 0.064, 0.159, color, 10);
    cyl(g, 0, 0.156, 0, 0.089, 0.089, 0.014, 0xffebbe, 10);
    decal(g, id, 0, 0.079, 0, 0.087, 0.142, 2);
  } else if (kind === 7) {
    box(g, 0, 0.026, 0, 0.234, 0.049, 0.168, 0x2d3030);
    box(g, 0, 0.056, 0, 0.241, 0.018, 0.174, 0xe5e4d5);
    box(g, -0.046, 0.068, 0, 0.115, 0.022, 0.145, 0xf9e8c4);
    for (let i = 0; i < 4; i++)
      ball(
        g,
        0.045 + 0.024 * (i % 2),
        0.083,
        -0.05 + i * 0.034,
        0.041,
        0.023,
        0.023,
        [0x74a135, 0xb0531d, 0xda8038, 0x775438][i],
        6
      );
    box(g, -0.031, 0.073, 0, 0.072, 0.055, 0.181, tint(v));
    decal(g, 32 + v, -0.03, 0.057, 0.092, 0.063, 0.084);
  } else if (kind === 4) {
    mesh(g, foodShape('rice'), 0x1b2822, 0, 0, -0.026);
    box(g, 0, 0.081, 0.027, 0.011, 0.15, 0.002, 0xc62725);
    decal(g, id, 0, 0.052, 0.03, 0.079, 0.073);
  } else if (kind === 5) {
    box(g, 0, 0.019, 0, 0.202, 0.034, 0.138, 0xc28343);
    const crust = [0xdb872f, 0xeab04d, 0x7d421e, 0xbe6024, 0xe39439, 0xdb984f, 0xe39e44, 0xb28a64][v];
    ball(g, 0, 0.067, 0, 0.098, 0.061, 0.068, crust, 8);
    box(g, 0, 0.081, 0, 0.062, 0.103, 0.146, 0xffefc6);
    decal(g, id, 0, 0.083, 0.074, 0.076, 0.093);
  } else {
    box(g, 0, 0.091, 0, 0.126, 0.182, 0.103, color);
    decal(g, id, 0, 0.091, 0.052, 0.125, 0.18);
  }
  return g;
}

export const goods = [
  { name: '冰紅茶', price: 5, kind: 0, x: 3.78, y: 1.3, z: 36.8, yaw: PI / 2 },
  { name: '鮮乳', price: 4, kind: 1, x: 3.78, y: 1.3, z: 39.1, yaw: PI / 2 },
  { name: '海苔飯糰', price: 3, kind: 4, x: 3.78, y: 1.3, z: 41.4, yaw: PI / 2 },
  { name: '奶油麵包', price: 2, kind: 5, x: 7.05, y: 1.3, z: 42.64, yaw: PI },
  { name: '海鹽薯片', price: 3, kind: 2, x: 5.94, y: 1.25, z: 37.96, yaw: PI },
  { name: '紅燒牛肉麵', price: 4, kind: 3, x: 8.21, y: 1.25, z: 38.92, yaw: PI },
];
