import { teachingFoyer } from './zhongshang.js';
import { cutStairs } from './stairModels.js';
import { groundOffice } from './groundOffices.js';
import { groundOpening, cooperativeInside, groundHall } from './groundHalls.js';
import { fitFacility, facilityTemplate } from './facilities.js';
import { teachingFront, corridors, corridorEdge, balcony } from './corridors.js';
import { teachingModel, fitClassroom } from './classroomModels.js';
import {
  T,
  PI,
  TAU,
  box,
  cyl,
  panel,
  flat,
  group,
  tile,
  mapped,
  canvas,
  label,
  mat,
  bake,
  grain,
  beam,
  V,
  blob,
} from './kit.js';
import { specialRoom } from './specialRooms.js';
import { lights } from './scenery.js';
import { floorText } from './plans.js';
import { sportsHall, tableTennis, auditorium } from './venues.js';
const H = PI / 2;
const plaster = 0xe9e4d6,
  ash = 0xb0ab9c,
  metal = 0x666664,
  oak = 0xb98149,
  ink = 0x313942;
const tileFloor = tile('#cdc7b6', '#7c766879', 8, 8, 21),
  ceiling = tile('#efeee7', '#a69a8091', 9, 9, 11);
// Sign canvases belong to one level. Evict them with it, leaving shared materials intact.
function floorSigns(owned) {
  const signCache = new Map(),
    numbers = new Map();
  let atlas;
  // The two faces of each projecting room number share a slot in one level-owned atlas.
  const sheetWidth = 512,
    sheetHeight = 256;
  function numberPanel(g, x, y, z, w, h, text, bg, fg, angle) {
    const k = text + bg;
    if (!numbers.has(k)) {
      if (numbers.size % 16 === 0) {
        const sheet = canvas(sheetWidth, sheetHeight, () => {});
        // Canvas budgets shrink the backing store on phones. Keep the drawing grid
        // in the same logical coordinates as the UVs, even after pixel rounding.
        const pixels = sheet.image;
        pixels
          .getContext('2d')
          .setTransform(pixels.width / sheetWidth, 0, 0, pixels.height / sheetHeight, 0, 0);
        atlas = mat(0xffffff, {
          map: sheet,
          emissive: 0xffffff,
          emissiveMap: sheet,
          emissiveIntensity: 0.37,
        });
        owned.add(atlas);
      }
      const m = atlas.map,
        c = m.image.getContext('2d'),
        i = numbers.size % 16,
        u = (i % 4) * 128,
        v = Math.floor(i / 4) * 64;
      c.fillStyle = bg;
      c.fillRect(u, v, 128, 64);
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 42px Arial';
      c.fillText(text, u + 64, v + 34, 111);
      m.needsUpdate = true;
      const geo = new T.PlaneGeometry(),
        uv = geo.attributes.uv;
      for (let j = 0; j < uv.count; j++)
        uv.setXY(j, (u + 3 + uv.getX(j) * 122) / sheetWidth, 1 - (v + 61 - uv.getY(j) * 58) / sheetHeight);
      numbers.set(k, [geo, atlas]);
    }
    const ob = new T.Mesh(...numbers.get(k));
    ob.position.set(x, y, z);
    ob.rotation.y = angle;
    ob.scale.set(w, h, 1);
    g.add(ob);
  }
  return function sign(g, x, y, z, w, h, text, bg = '#21545b', fg = '#fff9db', angle = 0) {
    if (h === 0.315 && /^[0-9H][0-9A-Z]+$/.test(text))
      return numberPanel(g, x, y, z, w, h, text, bg, fg, angle);
    const k = bg + fg + text + w + h;
    if (!signCache.has(k))
      signCache.set(
        k,
        label(text, bg, fg, w / h, { width: text.length > 7 ? 512 : 256, scale: 0.67, glow: 0.43 })
      );
    owned.add(signCache.get(k));
    panel(g, x, y, z, w, h, signCache.get(k), angle);
  };
}
const chalk = mat(0xffffff, {
  map: canvas(1024, 256, (c, w, h) => {
    c.fillStyle = '#174a41';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 320; j++) {
      c.strokeStyle = 'rgba(227,237,223,' + (j % 9) * 0.004 + ')';
      c.lineWidth = 14;
      const x = (j * 713) % w,
        y = (j * 237) % h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 47, y + 21 * Math.sin(j));
      c.stroke();
    }
    grain(c, w, h, 15);
  }),
});
const pane = mat(0xeff4e4, {
  emissive: 0xb7d7ce,
  emissiveIntensity: 0.57,
  map: canvas(512, 256, (c, w, h) => {
    const t = c.createLinearGradient(0, 0, 0, h);
    t.addColorStop(0, '#91bed0');
    t.addColorStop(0.65, '#ecf3e4');
    t.addColorStop(1, '#93a986');
    c.fillStyle = t;
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 25; k++) {
      const x = k * 24,
        y = 148 + 43 * Math.sin(k * 0.57);
      c.fillStyle = k % 3 ? '#9eafb2' : '#b8c3bb';
      c.fillRect(x, y, 25, 161);
      c.fillStyle = '#657b86';
      for (let j = 0; j < 7; j++) c.fillRect(x + 2, y + 6 + 16 * j, 20, 7);
    }
    for (let j = 0; j < 95; j++) {
      c.fillStyle = ['#526b3cce', '#668249de', '#385c43d9'][j % 3];
      c.beginPath();
      c.arc((j * 177) % w, 213 + Math.sin(j) * 46, 10 + (j % 18), 0, TAU);
      c.fill();
    }
    grain(c, w, h, 13);
  }),
});
const templates = {};
function furniture(id) {
  if (templates[id]) return templates[id];
  const templateId = id;
  const pale = id === 'steelDesk' || id === 'steelBunk';
  if (pale) id = id === 'steelDesk' ? 'bedDesk' : 'bunk';
  const g = group(),
    walnut = 0x78513a,
    chrome = 0x676d68;
  function monitor() {
    box(g, 0, 0.87, -0.06, 0.065, 0.32, 0.068, ink);
    box(g, 0, 1.095, -0.06, 0.535, 0.342, 0.064, ink);
    box(g, 0, 1.094, -0.022, 0.494, 0.292, 0.01, 0x557889);
    box(g, 0, 0.812, 0.178, 0.373, 0.023, 0.124, 0x3b4243);
    box(g, 0.318, 0.829, 0.16, 0.067, 0.042, 0.102, 0x313638);
  }
  if (facilityTemplate(g, id) || teachingModel(g, id)) {
    bake(g);
    return (templates[templateId] = g.children[0]);
  }
  if (id === 'oakDesk') {
    box(g, 0, 0.771, 0, 0.606, 0.066, 0.418, 0xd5a46e);
    box(g, 0, 0.621, -0.161, 0.557, 0.211, 0.042, oak);
    box(g, 0, 0.527, 0, 0.569, 0.05, 0.371, 0xba824a);
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        box(g, s * 0.257, 0.398, t * 0.157, 0.039, 0.682, 0.05, walnut);
        box(g, s * 0.168, 0.278, 0.419 + t * 0.142, 0.038, 0.417, 0.042, walnut);
      }
      box(g, 0.168 * s, 0.705, 0.571, 0.041, 0.42, 0.048, walnut);
    }
    box(g, 0, 0.479, 0.417, 0.403, 0.046, 0.358, oak);
    for (const h of [0.746, 0.865]) box(g, 0, h, 0.573, 0.419, 0.094, 0.049, 0xc48a4e);
  } else if (['desk', 'pc', 'art', 'lang', 'office', 'study', 'read', 'bedDesk'].includes(id)) {
    const pc = ['pc', 'lang', 'office', 'study'].includes(id),
      w = id === 'art' ? 1.24 : pc || id === 'bedDesk' ? 0.958 : 0.69;
    const d = id === 'art' ? 0.744 : pc ? 0.54 : 0.475;
    box(g, 0, 0.757, 0, w, 0.067, d, pale ? 0xe1dfd8 : pc ? 0xc7b593 : 0xd7a667);
    box(g, 0, 0.582, -d * 0.391, w - 0.062, 0.28, 0.047, pale ? 0xc4c5bb : pc ? 0x777467 : oak);
    box(g, 0, 0.563, 0, w - 0.071, 0.042, d * 0.841, pale ? 0xbcbebc : 0xb6804f);
    for (const s of [-1, 1]) {
      box(g, s * (w / 2 - 0.067), 0.392, 0, 0.044, 0.703, 0.084, chrome);
      box(g, s * (w / 2 - 0.067), 0.088, 0, 0.053, 0.051, d * 0.952, chrome);
    }
    if (pc) monitor();
    if (id === 'lang') for (const s of [-1, 1]) box(g, s * w * 0.49, 1.088, 0, 0.022, 0.63, d, 0xb0b2a3);
    if (id === 'bedDesk') {
      const shelf = pale ? 0xd6d7ce : oak;
      box(g, 0, 1.56, -0.211, w, 1.44, 0.053, shelf);
      for (let k = 0; k <= 3; k++) box(g, (k - 1.5) * 0.296, 1.926, -0.082, 0.045, 0.67, 0.276, shelf);
      for (const y of [1.606, 2.251]) box(g, 0, y, -0.082, w, 0.05, 0.284, pale ? 0xf1eee4 : 0xd69a5f);
      if (pale) box(g, 0, 1.928, -0.082, w, 0.038, 0.284, 0xd6d7ce);
    }
    const z = d * 0.51 + 0.201;
    box(g, 0, 0.506, z, 0.403, 0.055, 0.388, pale ? 0x42776c : pc ? 0x3d5862 : 0xb77e4e);
    box(
      g,
      0,
      0.781,
      z + 0.198,
      0.414,
      0.261,
      0.048,
      pale ? 0x497d73 : id === 'bedDesk' ? 0x844a42 : pc ? 0x314955 : oak
    ).rotation.x = 0.098;
    for (const a of [-1, 1])
      for (const t of [-1, 1])
        box(
          g,
          a * 0.165,
          t === 1 ? 0.41 : 0.279,
          z + t * 0.16,
          0.033,
          t === 1 ? 0.732 : 0.424,
          0.035,
          chrome
        );
  } else if (['theater', 'stand', 'blueSeat', 'skySeat', 'tealSeat', 'blackSeat'].includes(id)) {
    const c =
      id === 'skySeat'
        ? 0x4c84bc
        : id === 'tealSeat'
          ? 0x38778d
          : id === 'blackSeat'
            ? 0x292627
            : id === 'stand'
              ? 0x29303c
              : id === 'blueSeat'
                ? 0x465f89
                : 0x953f3d;
    box(g, 0, 0.278, 0, 0.137, 0.48, 0.221, 0x232325);
    box(g, 0, 0.544, 0, 0.519, 0.114, 0.499, c);
    box(g, 0, 0.799, 0.217, 0.546, 0.712, 0.136, c).rotation.x = 0.14;
    for (const s of [-1, 1]) box(g, s * 0.267, 0.697, 0.012, 0.054, 0.072, 0.473, 0x443d38);
  } else if (id === 'bunk' || id === 'single') {
    for (const s of [-1, 1])
      for (const m of [-1, 1])
        box(g, s * 0.462, 1.135, m * 0.979, 0.061, 2.18, 0.066, pale ? 0xacaeaa : walnut);
    for (const y of id === 'bunk' ? [0.462, 1.794] : [0.468]) {
      box(g, 0, y, 0, 0.956, 0.137, 2.018, pale ? 0xd8d9cf : 0xa45f37);
      box(g, 0, y + 0.113, 0, 0.887, 0.105, 1.921, 0xc1cac5);
      box(g, 0, y + 0.219, -0.737, 0.62, 0.111, 0.35, 0xefe8cf);
      box(g, 0, y + 0.196, 0.568, 0.879, 0.06, 0.734, 0x527583);
      box(g, 0.45, y + 0.286, -0.24, 0.06, 0.156, 1.417, pale ? 0xbfc1bb : walnut);
    }
    if (id === 'bunk')
      for (let j = 1; j < 6; j++)
        box(g, 0.51, j * 0.307, 0.781, 0.061, 0.046, 0.394, pale ? 0xdeac37 : metal);
    else box(g, 0, 0.254, 0, 0.882, 0.313, 1.935, oak);
  } else if (id === 'shelf') {
    box(g, 0, 1.153, 0, 1.24, 2.214, 0.396, walnut);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 12; k++)
        box(
          g,
          (k - 5.5) * 0.091,
          0.321 + j * 0.408,
          0.189,
          0.083,
          0.26 + ((j + k) % 4) * 0.026,
          0.119,
          [0x52615e, 0x9a4239, 0xd8c597, 0x516f88, 0x8d877a][(j * 5 + k * 7 + j * k) % 5]
        );
  } else if (id === 'tread') {
    box(g, 0, 0.187, 0, 0.841, 0.266, 1.796, 0x363d46);
    box(g, 0, 0.322, 0, 0.611, 0.041, 1.675, 0x222427);
    for (const s of [-1, 1]) {
      box(g, s * 0.371, 0.858, -0.511, 0.075, 1.287, 0.071, chrome).rotation.x = 0.179;
      box(g, s * 0.375, 1.164, -0.211, 0.074, 0.069, 0.668, ink);
    }
    box(g, 0, 1.39, -0.591, 0.779, 0.389, 0.118, 0x484c4f).rotation.x = -0.35;
    box(g, 0, 1.411, -0.524, 0.515, 0.216, 0.046, 0x677f83).rotation.x = -0.35;
  } else if (id === 'sofa') {
    box(g, 0, 0.321, 0, 1.93, 0.51, 0.883, 0x4c7470);
    box(g, 0, 0.738, 0.383, 1.93, 0.592, 0.175, 0x385d58);
    for (const s of [-1, 1]) box(g, s * 0.924, 0.571, 0, 0.131, 0.399, 0.834, 0x416862);
  }
  bake(g);
  return (templates[templateId] = g.children[0]);
}
function move(g, x, y, z, a = 0) {
  return group(g, x, y, z, a);
}
function openWindow(g, x, z, width, yaw = 0) {
  const b = move(g, x, 0, z, yaw);
  box(b, 0, 1.99, 0, width, 2.028, 0.09, 0x696d6b);
  panel(b, 0, 1.985, 0.051, width - 0.118, 1.886, pane);
  for (let k = 1; k < 4; k++) box(b, width * (k / 4 - 0.5), 1.991, 0.082, 0.044, 1.94, 0.054, 0x777d77);
  box(b, 0, 2.519, 0.081, width, 0.062, 0.06, 0x7d807f);
  box(b, 0, 0.961, 0.074, width + 0.112, 0.092, 0.211, ash);
}
function decorateRoom(ctx, r) {
  const { g, block, put, story, sign } = ctx,
    { x, z, w, d, yaw, cos, sin, type: t, code, label: desc } = r;
  const b = move(g, x, 0, z, yaw),
    u = w / 2,
    front = -d + 0.148;
  const collide = (a, c, width, depth, height = story) =>
    block(x + a * cos + c * sin, z - a * sin + c * cos, cos ? width : depth, cos ? depth : width, height);
  const physical = (a, c, width, depth, clr = plaster) => {
    box(b, a, story / 2, c, width, story, depth, clr);
    collide(a, c, width, depth);
    box(b, a, 0.187, c, width + 0.016, 0.289, depth + 0.016, 0x898577);
  };
  physical(0, -d + 0.072, w, 0.14);
  for (const s of [-1, 1]) physical(s * (u - 0.046), -d / 2, 0.089, d);
  if (ctx.enhanced) teachingFront({ g: b, story, sign, collide, room: r, id: ctx.b.id });
  else {
    const span = w / r.doors.length;
    const gap = Math.min(1.761, span * 0.53),
      side = (span - gap) / 2;
    for (const { offset } of r.doors) {
      for (const s of [-1, 1]) {
        physical(offset + (s * (span - side)) / 2, 0, side, 0.152, 0xe7dece);
        box(b, offset + s * (gap / 2 + 0.024), 1.412, 0.01, 0.105, 2.834, 0.244, 0x635954);
        if (t === 'bed' || t === 'four') {
          const xx = offset + s * (gap / 2 + 0.558);
          box(b, xx, 1.318, 0.112, 0.947, 2.485, 0.057, ctx.b.id === 'male' ? 0xc4cbc3 : 0xba814f);
          box(b, xx - s * 0.32, 1.117, 0.164, 0.039, 0.212, 0.08, metal);
          box(b, xx, 2.173, 0.151, 0.67, 0.183, 0.022, 0xe3dfcf);
        } else if (side > 1.071) {
          const xx = offset + s * (gap / 2 + side * 0.5);
          box(b, xx, 1.942, 0.089, side * 0.757, 1.085, 0.058, 0x565957);
          box(b, xx, 1.942, 0.129, side * 0.742, 1.008, 0.036, 0x789090);
          box(b, xx, 1.943, 0.172, 0.043, 1.041, 0.05, ash);
          box(b, xx, 2.177, 0.172, side * 0.743, 0.043, 0.046, ash);
          box(b, xx, 1.394, 0.167, side * 0.773, 0.067, 0.156, 0xab9272);
        }
      }
      box(b, offset, (story + 2.616) / 2, 0, gap, story - 2.616, 0.181, plaster);
      box(b, offset, 2.629, 0, gap + 0.095, 0.103, 0.236, 0x605049);
      const text = code === desc ? code : code + '　' + desc,
        tw = Math.min(w - 0.1, Math.max(2.36, text.length * 0.258));
      box(b, offset, 2.981, 0.147, tw, 0.477, 0.119, 0x534f41);
      sign(
        b,
        offset,
        2.987,
        0.21,
        tw - 0.033,
        0.443,
        text,
        t === 'class' ? '#1c5654' : t === 'pc' ? '#2c496c' : '#6e503c'
      );
    }
  }
  // Register the chair transforms before instancing, including scaled rows and rotated labs.
  const classroom =
    ['class', 'pc', 'lab', 'art', 'lang', 'lecture', 'talk', 'studio'].includes(t) || !!r.layout;
  if (classroom) r.studySeats = [];
  const add = (id, a, c, ang = 0, dy = 0, sx = 1, sz = 1) => {
    put(id, x + a * cos + c * sin, z - a * sin + c * cos, yaw + ang, dy, sx, sz);
    if (!classroom) return;
    const pc = /(PC|Mac)$/.test(id) || ['animation', 'pc', 'lang', 'study', 'office'].includes(id);
    const single = /(Chair|Seat)$/.test(id) || ['redTask', 'bluePad', 'theater'].includes(id);
    if (!pc && !single && !['oakDesk', 'campusDesk', 'desk', 'art', 'read'].includes(id)) return;
    const offset = sz * (single ? 0 : id === 'statsPC' ? 0.532 : pc ? 0.46 : id === 'art' ? 0.58 : 0.408);
    const u = a + offset * Math.sin(ang),
      v = c + offset * Math.cos(ang);
    r.studySeats.push({
      x: ctx.b.x + x + u * cos + v * sin,
      z: ctx.b.z + z - u * sin + v * cos,
      u,
      v,
      dy,
      yaw: yaw + ang,
      pc: pc || t === 'pc',
      display: pc ? { id, sx, sz, offset } : null,
    });
  };
  if (
    fitFacility({
      b,
      w,
      u,
      d,
      story,
      sign,
      collide,
      add,
      front,
      code,
      type: t,
      id: ctx.b.id,
      level: ctx.i,
      layout: r.layout,
    })
  )
    return;
  const narrow = w < 4.6;
  const hasBoard = ['class', 'lab', 'pc', 'art', 'lang', 'lecture', 'talk', 'club', 'studio'].includes(t);
  const lampCols = Math.max(1, Math.round(w / 3.48)),
    lampRows = Math.max(1, Math.round(d / 3.065));
  for (let j = 0; j < lampRows; j++)
    for (let k = 0; k < lampCols; k++) {
      const xx = ((k + 0.5) / lampCols - 0.5) * w,
        zz = (-d * (j + 0.5)) / lampRows;
      if (r.layout?.instructor) {
        box(b, xx, story - 0.148, zz, 1.269, 0.095, 0.616, 0xb7bab8);
        box(b, xx, story - 0.201, zz, 1.185, 0.022, 0.554, lights);
        for (let h = -4; h <= 4; h++)
          box(b, xx + h * 0.128, story - 0.223, zz, 0.018, 0.038, 0.566, 0xb5bbb9);
        box(b, xx, story - 0.223, zz, 1.189, 0.039, 0.018, 0xb5bbb9);
        continue;
      }
      box(b, xx, story - 0.174, zz, 1.359, 0.102, 0.373, 0xa3a7a2);
      for (const a of [-0.087, 0.087]) box(b, xx, story - 0.243, zz + a, 1.273, 0.061, 0.092, lights);
    }
  if (t !== 'bed')
    for (let j = 0; j < Math.floor(d / 3.13); j++) {
      const zz = -1.657 - j * 3.11;
      openWindow(b, u - 0.166, zz, 2.482, -H);
      if (hasBoard)
        for (let i = 0; i < 3; i++)
          box(b, u - 0.237 - (i % 2) * 0.069, 2.026, zz + 1.242 - 0.067 * i, 0.125, 2.206, 0.086, 0x648786);
    }
  if (w > 3.7) {
    box(b, -u + 0.226, 2.937, -d * 0.461, 0.259, 0.416, 1.644, 0xdddcd1);
    box(b, -u + 0.363, 2.844, -d * 0.461, 0.022, 0.084, 1.523, 0x514f4b);
  }
  if (hasBoard && !['7203', '7204', '7208', '7209', '2205', '7212', '6702', '6902A'].includes(code)) {
    const bw = Math.min(w * 0.721, 6.62),
      bh = Math.min(1.531, bw * 0.488);
    box(b, 0, 1.858, front + 0.068, bw + 0.14, bh + 0.131, 0.139, 0x827b6e);
    panel(
      b,
      0,
      1.858,
      front + 0.145,
      bw,
      bh,
      r.whiteboard || ['3601', '1403', '3613', '7609A'].includes(code) ? 0xe7ede9 : chalk
    );
    box(b, 0, 1.818 - bh / 2, front + 0.181, bw + 0.131, 0.062, 0.129, 0xc2bdae);
    for (let j = 0; j < 3; j++)
      box(b, j * 0.161 - 0.34, 1.861 - bh / 2, front + 0.217, 0.111, 0.023, 0.028, 0xefedcb);
    if (bw > 3.43) {
      for (const a of [-1, 1]) box(b, a * bw * 0.262, 1.858, front + 0.163, 0.044, bh, 0.051, 0xc0bfb1);
      box(b, 0, 2.963, front + 0.172, bw * 0.532, 0.123, 0.144, 0xcacac2);
      const matScreen = (t === 'pc' && code !== '7609A') || (t === 'lecture' && !r.layout);
      if (matScreen) {
        box(b, 0, 2.137, front + 0.22, bw * 0.512, 1.587, 0.051, 0xefece0);
        box(b, 0, 1.345, front + 0.226, bw * 0.519, 0.051, 0.073, ink);
        sign(b, 0, 2.182, front + 0.254, bw * 0.419, 0.462, code + '  /  ' + desc, '#e8e7dd', '#253b51');
      }
      const clockX = u - 0.682;
      cyl(b, clockX, 2.049, front + 0.061, 0.236, 0.236, 0.088, metal, 22).rotation.x = H;
      cyl(b, clockX, 2.049, front + 0.112, 0.203, 0.203, 0.024, 0xfff5da, 22).rotation.x = H;
      box(b, clockX + 0.052, 2.049, front + 0.129, 0.123, 0.014, 0.008, ink);
      box(b, clockX, 1.972, front + 0.131, 0.014, 0.154, 0.008, ink);
      for (const s of [-1, 1]) box(b, s * (u - 0.576), 2.8, front + 0.154, 0.278, 0.472, 0.196, 0x35383c);
      box(b, 0, story - 0.41, -d * 0.537, 0.061, 0.651, 0.061, metal);
      box(b, 0, story - 0.686, -d * 0.537, 0.448, 0.163, 0.367, 0xd6d7ce);
      cyl(b, 0.098, story - 0.686, -d * 0.537 - 0.197, 0.052, 0.052, 0.112, 0x4b5157).rotation.x = H;
    }
  }
  if (code === '5103') return cooperativeInside({ b, u, d, add, collide });
  if (ctx.i === 1 && t === 'office' && !r.layout) return groundOffice({ b, d, u, code, add, collide });
  if (r.layout) {
    fitClassroom({ b, w, d, u, front, code, add, collide, story, sign, layout: r.layout });
    return;
  }
  if (specialRoom({ b, w, d, u, front, code, add, collide, sign })) return;
  if (t === 'bed') {
    const n = 3;
    for (let j = 0; j < n; j++) {
      const zz = -d + (j + 0.5) * 2.174 + 0.285;
      add(ctx.b.id === 'male' ? 'steelBunk' : 'bunk', u - 0.716, zz, PI);
      collide(u - 0.716, zz, 1.129, 2.065, 2.24);
    }
    for (let j = 0; j < n * 2; j++)
      add(ctx.b.id === 'male' ? 'steelDesk' : 'bedDesk', -u + 0.537, -0.835 - 1.023 * j, H);
    collide(-u + 0.783, -n * 1.023 - 0.321, 1.29, n * 2.046, 2.26);
    openWindow(b, 0, front + 0.071, Math.min(w * 0.51, 2.6));
    const lightWardrobe = ctx.b.id === 'male';
    box(b, -u + 1.12, 1.185, front + 0.481, 1.629, 2.251, 0.762, lightWardrobe ? 0xabaca6 : oak);
    for (let j = 0; j < 3; j++) {
      const x = -u + 0.585 + j * 0.531;
      box(b, x, 1.21, front + 0.88, 0.511, 2.167, 0.052, lightWardrobe ? 0xe0e1d9 : 0xae723d);
      box(b, x + 0.186, 1.124, front + 0.931, 0.028, 0.19, 0.038, ink);
    }
    collide(-u + 1.12, front + 0.481, 1.629, 0.762, 2.33);
    for (const zz of [-2, -4.865]) {
      cyl(b, 0, story - 0.47, zz, 0.139, 0.147, 0.252, 0xe5e2d4);
      for (let k = 0; k < 3; k++) {
        const a = (k * TAU) / 3;
        box(
          b,
          0.384 * Math.sin(a),
          story - 0.571,
          zz + 0.384 * Math.cos(a),
          0.135,
          0.042,
          0.647,
          0xdcdad1,
          a
        );
      }
    }
  } else if (t === 'fitness') {
    for (let j = 0; j < Math.floor(w / 3); j++) {
      const a = -u + 1 + j * 1.447;
      if (Math.abs(a) < 1) continue;
      add('tread', a, -d + 2.2);
      collide(a, -d + 2.2, 0.933, 1.848, 1.49);
    }
    for (const a of [u - 2, u - 4, u - 6]) {
      box(b, a, 0.638, -d * 0.46, 0.621, 0.174, 1.691, ink);
      for (const k of [-1, 1]) {
        box(b, a + k * 0.525, 0.796, -d * 0.53, 0.091, 1.485, 0.092, metal);
        cyl(b, a + k * 0.721, 1.463, -d * 0.53, 0.236, 0.236, 0.176, ink).rotation.z = H;
      }
      cyl(b, a, 1.463, -d * 0.53, 0.042, 0.042, 1.91, ash).rotation.z = H;
      collide(a, -d * 0.49, 1.941, 2.61, 1.74);
    }
  } else if (t === 'gear' || t === 'sport' || t === 'club' || t === 'studio') {
    for (const a of [-1, 1]) {
      for (let j = 0; j < Math.min(4, Math.floor(w / 3) - 1); j++) {
        const xx = a * (u - 1.15 - 1.35 * j);
        add('shelf', xx, -d + 0.49);
        collide(xx, -d + 0.49, 1.248, 0.543, 2.33);
      }
      if (t === 'club' || t === 'sport') {
        add('sofa', a * (u - 1.19), -d * 0.46, -a * H);
        collide(a * (u - 1.19), -d * 0.46, 1.01, 2.03, 1.12);
      }
    }
    if (t === 'studio' || t === 'club') {
      flat(b, 0, 0.077, -d * 0.521, w * 0.471, d * 0.408, 0xb99874);
      for (const s of [-1, 1]) box(b, s * (u - 0.42), 1.89, -d + 1.689, 0.712, 3.321, 0.436, 0x64454a);
    }
  } else {
    const teaching = hasBoard && t !== 'talk';
    if (teaching && w > 4.45 && d > 4.44) {
      const q = -Math.min(w * 0.307, 2.295);
      blob(b, q, front + 1.041, 2.62, 1.952, 0.544, 0.082);
      box(b, q, 0.594, front + 1.041, 1.095, 1.112, 0.584, 0x946745);
      box(b, q, 1.171, front + 1.045, 1.232, 0.096, 0.714, 0x684937);
      box(b, q, 1.325, front + 1.126, 0.47, 0.278, 0.041, ink).rotation.x = 0.36;
      sign(b, q, 0.691, front + 1.341, 0.79, 0.229, '臺中科大', '#634633');
      collide(q, front + 1.041, 1.26, 0.742, 1.47);
    }
    const id = t === 'lecture' ? 'theater' : t === 'lab' ? 'pc' : t === 'talk' ? 'office' : t;
    const pitch = id === 'theater' ? 0.668 : id === 'art' ? 1.57 : 1.205;
    const rows = Math.max(
      1,
      Math.floor((d - (teaching ? 2.68 : 1.733)) / (id === 'theater' ? 1.005 : id === 'art' ? 1.625 : 1.337))
    );
    const count = Math.min(8, Math.max(1, Math.floor((u - 0.951) / pitch)));
    if (narrow) {
      add('study', -0.59, -0.62 * d);
      collide(-0.59, -0.62 * d + 0.214, 1.059, 1.21, 1.449);
    } else
      for (let j = 0; j < rows; j++) {
        const zz = -1.612 - (rows === 1 ? 0 : (j * (d - (teaching ? 3.816 : 2.923))) / (rows - 1));
        for (const s of [-1, 1]) {
          for (let k = 0; k < count; k++) {
            const a = s * (0.683 + (k + 0.5) * pitch);
            add(id, a, zz);
            blob(b, a, zz + 0.218, pitch * 1.828, 1.983, 0.545, 0.081);
          }
          collide(
            s * (0.683 + pitch * count * 0.5),
            zz + 0.185,
            pitch * count - 0.043,
            id === 'theater' ? 0.623 : 0.952,
            1.32
          );
        }
      }
    if (!teaching && w > 4.93)
      for (const s of [-1, 1]) {
        add('shelf', s * (u - 1.144), front + 0.274);
        collide(s * (u - 1.144), front + 0.274, 1.246, 0.522, 2.264);
      }
  }
}
export function buildFloor(parent, f, obstacle) {
  const { b, i, y } = f,
    { x: X, z: Z, w, d, step: story, id } = b;
  const g = group(parent, X, y, Z);
  g.name = b.name + ' ' + floorText(i) + ' ' + f.desc;
  const owned = new Set(),
    sign = floorSigns(owned);
  function mappedFloor(texture, x, z) {
    const m = mapped(texture, x, z);
    owned.add(m);
    return m;
  }
  const blocks = [],
    instances = new Map();
  function block(x, z, w, d, h = story) {
    x += X;
    z += Z;
    blocks.push({ x, z, w, d, h, left: x - w / 2, right: x + w / 2, front: z + d / 2, back: z - d / 2 });
    if (obstacle) obstacle(x, z, w, d, h);
  }
  function put(id, x, z, a = 0, dy = 0, sx = 1, sz = 1) {
    if (!instances.has(id)) instances.set(id, []);
    const matrix = new T.Matrix4().makeRotationY(a);
    if (sx !== 1 || sz !== 1) matrix.scale(V(sx, 1, sz));
    matrix.setPosition(x, dy, z);
    instances.get(id).push(matrix);
  }
  function deck(x, z, w, d) {
    flat(g, x, 0.063, z, w, d, mappedFloor(tileFloor, w / 5.85, d / 5.85));
    box(g, x, story - 0.043, z, w, 0.086, d, plaster);
    panel(g, x, story - 0.091, z, w, d, mappedFloor(ceiling, w / 5.9, d / 5.9)).rotation.x = H;
  }
  function wall(x, z, w, d, h = story, c = plaster) {
    box(g, x, h / 2, z, w, h, d, c);
    block(x, z, w, d, h);
  }
  function edge(x1, z1, x2, z2, gap = 0, at = 0) {
    if (!gap && corridorEdge(ctx, x1, z1, x2, z2)) return;
    const vertical = x1 === x2;
    const start = vertical ? z1 : x1,
      end = vertical ? z2 : x2;
    const intervals = gap
      ? [
          [start, at - gap / 2],
          [at + gap / 2, end],
        ]
      : [[start, end]];
    for (const [a, b] of intervals) {
      if (b - a <= 0) continue;
      // The exterior has real transparent bays here. Preserve the window sill collision.
      if (i === 1 && groundOpening(id, vertical, x1, z1)) {
        block(
          vertical ? x1 : (a + b) / 2,
          vertical ? (a + b) / 2 : z1,
          vertical ? 0.23 : b - a,
          vertical ? b - a : 0.23
        );
        continue;
      }
      wall(
        vertical ? x1 : (a + b) / 2,
        vertical ? (a + b) / 2 : z1,
        vertical ? 0.189 : b - a,
        vertical ? b - a : 0.189
      );
    }
  }
  function rim(a, c, w, d, open = 0, offset = 0, back = 0, west = 0) {
    edge(a - w / 2, c - d / 2, a + w / 2, c - d / 2, back, offset);
    edge(a - w / 2, c + d / 2, a + w / 2, c + d / 2, open, offset);
    edge(a - w / 2, c - d / 2, a - w / 2, c + d / 2, west);
    edge(a + w / 2, c - d / 2, a + w / 2, c + d / 2);
  }
  const ctx = {
    g,
    b,
    f,
    i,
    story,
    block,
    put,
    deck,
    edge,
    rim,
    wall,
    sign,
    enhanced: !['female', 'male'].includes(id),
  };
  if (i === 1) groundHall(ctx);
  if (id === 'gym' && i > 0) sportsHall(ctx);
  else if ((id === 'male' || id === 'gym') && i === -1) tableTennis(ctx);
  else if (id === 'student' && i === 1) auditorium(ctx);
  else {
    const W = w / 2 - 0.131,
      D = d / 2 - 0.131;
    if (f.shape === 'original') {
      deck(
        id === 'info' ? 1.2 : 0,
        id === 'info' ? 3.21 : 0,
        id === 'info' ? 45.4 : 19.77,
        id === 'info' ? 8.508 : 16.39
      );
    } else if (id === 'zk' && i === 1) {
      deck(0, -19.5, 56.55, 15.05);
      wall(0, -26.87, 56.58, 0.18);
      for (const s of [-1, 1]) {
        wall(28.24 * s, -19.4, 0.18, 14.93);
        wall(20.3 * s, -12.03, 16.2, 0.18);
      }
      deck(0, 19.51, 41.12, 14.98);
      wall(0, 26.87, 41.28, 0.18);
    } else if (f.shape === 'L') {
      deck(0, 0, w, d);
      deck(-16.78, -18.159, 29.94, 21.2);
      edge(-W, -28.562, -W, D);
      edge(-W, D, W, D);
      edge(W, -D, W, D);
      edge(-W, -28.562, -1.99, -28.562);
      edge(-1.99, -28.562, -1.99, -D);
      edge(-1.99, -D, W, -D);
    } else if (f.shape === 'U') {
      deck(0, 3, 36, 17);
      for (const s of [-1, 1]) {
        deck(27.5 * s, 0, 19, 48);
        edge(36.84 * s, -D, 36.84 * s, D);
        edge(18 * s, -D, 18 * s, -5.42);
        edge(18 * s, 11.44, 18 * s, D);
        for (const zz of [-D, D]) edge(s * 27.5 - 9.5, zz, s * 27.5 + 9.5, zz);
      }
      for (const z of [-5.42, 11.44]) edge(-18, z, 18, z, i === 1 ? 9.6 : 0);
    } else {
      const well = f.shape === 'ring' || (f.shape === 'atrium' && i >= 4);
      if (well) {
        const a = id === 'zs' ? 9 : 12,
          c = id === 'zs' ? 11.5 : 12;
        for (const s of [-1, 1]) {
          deck((s * (w * 0.5 + a)) / 2, 0, w * 0.5 - a, d);
          deck(0, (s * (d * 0.5 + c)) / 2, a * 2, d * 0.5 - c);
          wall(0, s * c, a * 2, 0.184, 1.21, 0xbfaa93);
          wall(s * a, 0, 0.183, c * 2, 1.21, 0xbfaa93);
          for (let j = -2; j <= 2; j++)
            box(g, j * a * 0.49, story * 0.5, s * c, 0.226, story, 0.229, plaster);
        }
        balcony(ctx, a, c);
        block(0, 0, a * 2, c * 2);
      } else deck(0, 0, w, d);
      const han = i === 1 && id === 'han',
        qi = i === 1 && id === 'qi',
        west = i === 1 && ['male', 'female', 'tech'].includes(id);
      rim(0, 0, W * 2, D * 2, han ? 9.6 : 0, han ? -41.5 : 0, han ? 9.6 : qi ? 5.04 : 0, west ? 5.04 : 0);
    }
    if (id === 'zs') {
      for (const s of [-1, 1]) {
        if (i === 2 && s === -1) {
          teachingFoyer(g, block, sign, 2);
          continue;
        }
        wall(s * 18.94, 21.78, 6.488, 11.811, story, 0xc3b6a4);
        const lift = group(g, s * 15.64, 0, 21.71, -s * H);
        for (const k of [-2.05, 2.05]) {
          box(lift, k, 1.357, 0, 2.33, 2.716, 0.166, ink);
          for (const a of [-1, 1]) box(lift, k + a * 0.503, 1.307, 0.109, 0.991, 2.539, 0.058, 0xbabbbc);
          sign(lift, k, 2.983, 0.136, 1.119, 0.392, i + ' F', '#292d33', '#ffdf6c');
        }
      }
    }
    corridors(ctx);
    for (const r of f.rooms) decorateRoom(ctx, r);
    const [sx, sz, angle] = f.point;
    const p = group(g, sx, 0, sz, angle);
    box(p, story - 0.408, -0.001, 0.001, 0.001, 0.001, 0.001, 0xffffff);
    box(p, story * 0.0001, story - 0.206, -2.91, 1.72, 0.096, 0.34, lights);
    const str = b.name + '　' + floorText(i);
    for (const a of [-1, 1])
      sign(p, 0, story - 0.574, -4.92 + a * 0.053, 2.759, 0.447, str, '#315657', '#fff7dd', a < 0 ? PI : 0);
  }
  cutStairs(g, id, i, block);
  bake(g);
  for (const [id, transforms] of instances) {
    const src = furniture(id),
      mesh = new T.InstancedMesh(src.geometry, src.material, transforms.length);
    transforms.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.name = id;
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
  function dispose() {
    g.removeFromParent();
    g.traverse((node) => {
      if (!node.isMesh) return;
      if (node.isInstancedMesh) node.dispose();
      else node.geometry.dispose();
    });
    for (const m of owned) {
      m.map.dispose();
      m.dispose();
    }
    owned.clear();
  }
  return { f, g, blocks, dispose };
}
