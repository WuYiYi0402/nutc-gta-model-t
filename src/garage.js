import { vehicles } from './fleet.js';
import { plates } from './plates.js';
export function garage({ show, choose, current, relocate, paint }) {
  const content = show('garage', 'NUTC   /   MOTOR CLUB', '校園車庫');
  const list = document.createElement('div');
  list.className = 'motorList';
  for (const [index, v] of vehicles.entries()) {
    const item = document.createElement('button');
    item.className = 'motorPick';
    item.dataset.vehicle = v.id;
    item.setAttribute('aria-label', v.action + '・' + v.name);
    const currentLabel = current === v.id ? '使用中' : String(index + 1).padStart(2, '0');
    const launch = relocate(v) ? '校門出發' : '原地出發';
    item.innerHTML =
      '<div><img alt="" src="' +
      plates[v.id] +
      '"><i>' +
      currentLabel +
      '</i></div><strong>' +
      v.name +
      '</strong><span>' +
      v.tip +
      '</span><b>' +
      launch +
      '　↗</b>';
    item.onclick = () => choose(v);
    list.append(item);
  }
  content.append(list);
  const foot = document.createElement('div');
  foot.className = 'motorFoot';
  foot.innerHTML =
    '<span>W 前進　S 倒退　A D 轉向　空白鍵煞車<br>F 上下車　E 按喇叭　手機可用左側搖桿</span>';
  if (paint) {
    const b = document.createElement('button');
    b.textContent = '跑車換色';
    b.onclick = paint;
    foot.append(b);
  }
  content.append(foot);
  list.querySelector('[data-vehicle="' + current + '"]').focus({ preventScroll: true });
}
