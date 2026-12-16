import { deckOffset } from './approaches.js';
import { T, panel } from './kit.js';

// Keep drawings with their own room, independently of whether that floor is currently loaded.
export function chalkboard({ scene, $, save, load, menu, toast, sfx }) {
  const sheet = $('drawing'),
    ctx = sheet.getContext('2d');
  const copy = document.createElement('canvas');
  const tex = new T.CanvasTexture(copy);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const screen = panel(scene, 0, 0, 0, 1, 1, new T.MeshBasicMaterial({ map: tex }));
  screen.visible = false;
  const cache = new Map();
  const green = '#174c43';
  let room = null,
    key,
    marks = [],
    strokes = [],
    pencil,
    writing = null,
    width,
    height;
  const chalks = ['#fffef2', '#ffe474', '#ffabb0', '#94e2ff', green];
  const markers = ['#152742', '#14725b', '#ab2737', '#1753a7', '#edf1ef'];
  let colors = chalks;
  const tools = [...$('tools').querySelectorAll('button[aria-label]'), $('eraser')];
  function choose(i) {
    pencil = i;
    tools.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  }
  tools.forEach((b, n) => (b.onclick = () => choose(n)));
  function stroke(c, points, from = 1) {
    if (points[0] === -1) {
      c.fillStyle = colors[4];
      c.fillRect(0, 0, width, height);
      return;
    }
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = points[0] === 4 ? 31 : 5;
    c.strokeStyle = colors[points[0]];
    c.beginPath();
    c.moveTo(points[from], points[from + 1]);
    if (points.length === 3) c.lineTo(points[1] + 0.01, points[2] + 0.01);
    for (let i = from + 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  function render(c, paths) {
    stroke(c, [-1]);
    for (const p of paths) stroke(c, p);
    $('undo').disabled = strokes.length === 0;
  }
  function project() {
    screen.visible = marks.length > 0;
    if (!screen.visible) return;
    copy.width = width;
    copy.height = height;
    render(copy.getContext('2d'), marks);
    tex.needsUpdate = true;
  }
  function locate(f, r) {
    if (room === r) return;
    screen.visible = false;
    room = r;
    if (!r) return;
    colors = r.whiteboard ? markers : chalks;
    key = 'board-' + f.b.id + '-' + f.i + '-' + r.code;
    if (!cache.has(key)) {
      const stored = load(key, []);
      cache.set(
        key,
        Array.isArray(stored)
          ? stored.filter((a) => Array.isArray(a) && a.length >= 3 && a[0] >= 0 && a[0] < 5)
          : []
      );
    }
    marks = cache.get(key);
    const w = Math.min(6.62, r.w * 0.721),
      h = Math.min(1.531, w * 0.488);
    // All ordinary rooms now keep the projection screen rolled above the board.
    const bw = w * (w > 3.43 ? 0.493 : 0.97),
      bh = h * 0.94;
    const depth = -r.d + 0.315;
    screen.position.set(
      f.b.x + r.x + r.sin * depth,
      f.y + (deckOffset[f.b.id] || 0) + 1.858,
      f.b.z + r.z + r.cos * depth
    );
    screen.rotation.y = r.yaw;
    screen.scale.set(bw, bh, 1);
    width = 960;
    height = Math.round((width * bh) / bw);
    project();
  }
  function edit() {
    if (!room) return;
    menu('chalk');
    const board = room.whiteboard ? '白板' : '黑板';
    $('boardRoom').textContent = room.code + '　教室' + board;
    $('keepBoard').textContent = '寫到' + board + '上';
    sheet.setAttribute('aria-label', '用滑鼠或手指在' + board + '上書寫');
    tools.slice(0, 4).forEach((el, j) => {
      el.style.setProperty('--chalk', colors[j]);
      el.setAttribute(
        'aria-label',
        room.whiteboard
          ? ['黑色', '綠色', '紅色', '藍色'][j] + '白板筆'
          : ['白色', '黃色', '粉紅', '藍色'][j] + '粉筆'
      );
    });
    sheet.width = width;
    sheet.height = height;
    strokes = marks.slice();
    writing = null;
    choose(0);
    render(ctx, strokes);
  }
  function xy(e) {
    const b = sheet.getBoundingClientRect();
    return [
      Math.round((width * (e.clientX - b.left)) / b.width),
      Math.round((height * (e.clientY - b.top)) / b.height),
    ];
  }
  sheet.onpointerdown = (e) => {
    if (writing || e.button !== 0) return;
    sheet.setPointerCapture(e.pointerId);
    writing = [pencil, ...xy(e)];
    strokes.push(writing);
    stroke(ctx, writing);
    $('undo').disabled = false;
  };
  sheet.onpointermove = (e) => {
    if (!writing || !sheet.hasPointerCapture(e.pointerId)) return;
    const [x, y] = xy(e),
      n = writing.length;
    if (Math.hypot(x - writing[n - 2], y - writing[n - 1]) < 1.6) return;
    writing.push(x, y);
    stroke(ctx, writing, n - 2);
  };
  sheet.onlostpointercapture = () => (writing = null);
  $('clearBoard').onclick = () => {
    strokes.push([-1]);
    render(ctx, strokes);
  };
  $('undo').onclick = () => {
    strokes.pop();
    render(ctx, strokes);
  };
  $('keepBoard').onclick = () => {
    marks = strokes.slice(strokes.findLastIndex((a) => a[0] === -1) + 1);
    cache.set(key, marks);
    project();
    const ok = save(key, marks);
    menu();
    sfx(530, 0.12, 0.12, 780);
    toast(
      ok
        ? room.code + (marks.length ? '　已留下板書' : '　已擦乾淨')
        : '空間不足或儲存受限，板書只保留到關閉遊戲'
    );
  };
  return { locate, edit };
}
