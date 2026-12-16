import { PI } from './kit.js';
import { wave, names, defaultFriend } from './companions.js';
import { distance } from './nav.js';

export const places = [
  { name: '三民路正門', x: 0, z: -19.8, yaw: PI, tilt: 0.046 },
  { name: '花園廣場', x: -1.48, z: -29.35, yaw: 0, tilt: -0.073 },
  { name: '弘業樓拱廊', x: 20, z: -27.46, yaw: -PI / 2, tilt: 0.079 },
  { name: '昌明樓', x: -1.23, z: -85.3, yaw: 0, tilt: 0.072 },
];
const labels = ['一起揮手', '背靠背', '看鏡頭'];

// Temporarily frame a two-person portrait in the existing WebGL canvas.
// Crop the backing buffer, then restore all gameplay transforms before the next frame.
function exposure(api, spot, pose) {
  const { view, hero, crew, markers, people, bag } = api;
  const { camera, renderer } = view;
  const canvas = renderer.domElement;
  const ratio = 1.5,
    w = Math.min(canvas.width, Math.floor(canvas.height * ratio)),
    h = Math.floor(w / ratio);
  const restore = [];
  for (const obj of [camera, hero.root, crew.model.root]) {
    obj.traverse((n) => {
      const p = n.position.clone(),
        q = n.rotation.clone();
      restore.push(() => {
        n.position.copy(p);
        n.rotation.copy(q);
      });
    });
  }
  const old = camera.fov;
  const { x, z, yaw, tilt } = spot;
  const sn = Math.sin(yaw),
    cs = Math.cos(yaw);
  const output = document.createElement('canvas');
  output.width = 720;
  output.height = 480;
  try {
    for (const obj of [...markers, ...people, bag, hero.root, crew.model.root]) {
      const vis = obj.visible;
      restore.push(() => {
        obj.visible = vis;
      });
      obj.visible = false;
    }
    for (const [j, model] of [hero, crew.model].entries()) {
      const side = j === 0 ? -1 : 1;
      const offset = (pose === 1 ? 0.24 : 0.396) * side - (spot === places[1] ? 0.69 : 0.32);
      model.root.visible = true;
      model.root.position.set(x + cs * offset, 0.058, z - sn * offset);
      model.root.rotation.set(0, yaw + PI + side * (pose === 1 ? 1.23 : -0.13), 0);
      model.pose(0.56, 0, 0, 0);
      if (!pose) wave(model, 1.11 + j * 0.24, 1, j === 0 ? 1 : 0);
      if (pose === 1) {
        model.head.rotation.y = -0.69 * side;
        model.limbs[1].elbow.rotation.x = 1.5;
        model.limbs[0].elbow.rotation.x = 1.24;
      }
    }
    camera.position.set(x + sn * 3.68, 1.21, z + cs * 3.68);
    camera.rotation.set(tilt, yaw, 0, 'YXZ');
    camera.fov = (360 / PI) * Math.atan((Math.tan((24 * PI) / 180) * canvas.height) / h);
    camera.updateProjectionMatrix();
    view.draw(api.time(), x, z);
    const ctx = output.getContext('2d');
    ctx.drawImage(canvas, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h, 0, 0, 720, 480);
    return output.toDataURL('image/jpeg', 0.87);
  } finally {
    for (const undo of restore.reverse()) undo();
    camera.fov = old;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}

export function portraits(api) {
  const { state, player, info, crew, toast, sfx, save, load, menu, route, persist } = api;
  const album = places.map((_, i) => {
    const photo = load('pair-' + i, null);
    return typeof photo === 'string' && photo.startsWith('data:image/jpeg;base64,') ? photo : null;
  });
  const here = () => places.findIndex((s) => distance(player, s) < 4.32);
  const name = (i) => places[i].name;
  const count = () => info.stamps.filter(Boolean).length;
  function pin(i) {
    state.custom = { ...places[i], portrait: i + 1 };
    route();
    menu();
    toast('已標記合照位置，抵達後按 Q 或點提示');
  }
  function prepare(i) {
    if (!api.available()) return;
    if (crew.id < 0) {
      const id = info.contact ?? defaultFriend;
      if (!crew.invite(id)) return;
      api.meet(id);
    }
    if (crew.waiting) crew.wait();
    if (crew.near(crew.id, 5.5) && here() === i) shoot(i);
    else pin(i);
  }
  function download(url, i) {
    const a = document.createElement('a');
    a.download = '放學後－' + name(i) + '.jpg';
    a.href = url;
    a.click();
  }
  function shoot(i, pose = 0) {
    if (!api.available() || i < 0 || here() !== i || !crew.near(crew.id, 5.5)) {
      toast('到取景點後，等夥伴靠近再合照');
      return;
    }
    const page = api.page('合照', '換個姿勢');
    const img = document.createElement('img');
    img.className = 'pairPhoto';
    img.alt = name(i) + '合照';
    page.append(img);
    const caption = document.createElement('p');
    page.append(caption);
    const options = document.createElement('div');
    options.className = 'poses';
    page.append(options);
    function preview(n) {
      pose = n;
      img.src = exposure(api, places[i], pose);
      caption.textContent = name(i) + '　·　我和' + names[crew.id] + '　·　' + labels[n];
      [...options.children].forEach((b, j) => b.setAttribute('aria-pressed', j === n ? 'true' : 'false'));
    }
    labels.forEach((label, k) => api.button(options, label, () => preview(k), 'pose' + k));
    preview(pose);
    api.button(
      page,
      info.stamps[i] ? '取代相簿裡的照片' : '拍下合照　＋8 點',
      () => {
        const first = !info.stamps[i];
        const done = first && count() === places.length - 1;
        const bonus = (first ? 8 : 0) + (done ? 18 : 0);
        info.stamps[i] = true;
        info.points += bonus;
        album[i] = img.src;
        const stored = save('pair-' + i, img.src);
        const recorded = persist();
        if (state.custom?.portrait === i + 1) {
          state.custom = null;
          route();
        }
        sfx(855, 0.1, 0.14, 170);
        api.$('flash').animate([{ opacity: 0.82 }, { opacity: 0 }], { duration: 300 });
        showPhoto(
          i,
          (!stored || !recorded ? '空間不足，請下載照片留存。' : '') +
            (done ? '四張集齊！含額外 18 點，共 ＋26 點' : first ? '第一次合照　＋8 點' : '相簿已更新')
        );
      },
      'shutter',
      'mainAction'
    );
    api.button(page, '繼續走', () => menu(), 'walk');
  }
  function showPhoto(i, feedback = '') {
    const page = api.page('相簿　/　' + count() + ' 張', name(i));
    const img = new Image();
    img.src = album[i];
    img.className = 'pairPhoto';
    img.alt = name(i);
    page.append(img);
    if (feedback) api.note(page, feedback);
    api.button(page, '儲存 JPG 到裝置', () => download(album[i], i), 'download', 'mainAction');
    api.button(page, here() === i ? '重新合照' : '帶我去重拍', () => prepare(i), 'revisit');
    api.button(page, '查看其他地點', list, 'album');
    api.button(page, '回到校園', () => menu(), 'walk');
  }
  function list() {
    const page = api.page('拍照任務　/　' + count() + ' / 4', '放學後的四張合照');
    api.note(page, '選一站作為目的地。帶夥伴到現場按 Q 或點合照，每站首次合照得 8 點，集滿再得 18 點。');
    for (const [i, place] of places.entries()) {
      const row = api.row(
        page,
        place.name,
        album[i]
          ? '已拍攝　·　點開照片'
          : here() === i
            ? '在附近　·　一起合照'
            : '導航　·　' + Math.round(distance(player, place)) + ' m',
        'camera',
        () => (album[i] ? showPhoto(i) : prepare(i)),
        'spot' + i
      );
      if (album[i]) {
        const thumb = new Image();
        thumb.src = album[i];
        thumb.alt = '';
        row.firstElementChild.replaceWith(thumb);
      }
    }
    api.note(page, '相簿只保留每站最新一張，存放在這台裝置的瀏覽器中。');
  }
  return { list, prepare, shoot, here, count, album };
}
