import { schools, floors, floorText } from './plans.js';
const $ = (id) => document.getElementById(id);
const entries = floors.flatMap((f) => [{ f }, ...f.rooms.map((r) => ({ f, r }))]);
const featured = ['2407', '2606', '2301', '4418A', '7603', '6601', '3412', 'H501', '3612', '8303'];
const pinned = [
  'gym',
  'han',
  'info',
  'student',
  'hong',
  'chang',
  'zk',
  'zs',
  'tech',
  'qi',
  'admin',
  'female',
  'male',
];
export function directory(open, travel) {
  const pane = $('directory'),
    results = $('places'),
    find = $('find'),
    filter = $('area');
  const choice = document.createElement('label'),
    fromHall = document.createElement('input');
  choice.className = 'fromHall';
  fromHall.type = 'checkbox';
  fromHall.checked = true;
  choice.append(fromHall, ' 從走廊看教室門口');
  pane.querySelector('.lookup').after(choice);
  const picks = document.createElement('div');
  picks.className = 'featuredRooms';
  results.before(picks);
  for (const code of featured) {
    const { f, r } = entries.find((e) => e.r?.code === code);
    const b = document.createElement('button');
    b.textContent =
      code +
      ' ' +
      {
        2407: '數位內容',
        2606: '專題實驗室',
        2301: '電腦教室',
        '4418A': '互動媒體',
        5306: '師生交流',
        7603: '保金實務',
        7708: '研究室',
        6601: '普通教室',
        3412: '語言教室',
        3612: '清心亭',
        H501: '客房',
        H502: '餐飲',
        H503: '烹調',
        3903: '白板教室',
        3917: '書畫',
        4510: '攝影棚',
        8303: '韻律',
      }[code];
    b.onclick = () => travel(f, r, !!r && fromHall.checked);
    picks.append(b);
  }
  for (const id of pinned) filter.add(new Option(schools[id].name, id));
  function render() {
    results.replaceChildren();
    const needle = find.value.normalize('NFKC').toUpperCase().trim(),
      id = filter.value;
    picks.hidden = !!id || !!needle;
    const show = entries
      .filter(({ f, r }) => {
        if (id && f.b.id !== id) return false;
        if (!needle) return !r;
        const value = [
          f.b.name,
          floorText(f.i),
          r ? r.code + ' ' + r.label + (r.whiteboard ? ' 白板' : '') : f.desc,
        ]
          .join(' ')
          .toUpperCase();
        return value.includes(needle) || (!r && value.replace('F', '樓').includes(needle));
      })
      .sort((a, b) => pinned.indexOf(a.f.b.id) - pinned.indexOf(b.f.b.id) || a.f.i - b.f.i);
    if (!show.length) {
      results.textContent = '沒有相符的門牌，試試輸入 6602 或電腦教室。';
      return;
    }
    for (const { f, r } of show) {
      const doors = r?.doors || [];
      const split = doors.length > 1;
      for (let entry = 0; entry < (split ? doors.length : 1); entry++) {
        const side = split ? (doors[entry].offset < 0 ? '　左門' : '　右門') : '';
        const button = document.createElement('button'),
          title = document.createElement('b'),
          desc = document.createElement('span');
        title.textContent = r ? r.code + '　' + r.label + side : f.b.name + '　' + floorText(f.i);
        desc.textContent = r
          ? f.b.name +
            '　' +
            floorText(f.i) +
            (r.layout?.instructor
              ? '　64＋1 部電腦'
              : r.layout?.seats
                ? '　模型 ' + r.layout.seats + ' 席'
                : '')
          : f.desc;
        button.append(title, desc);
        button.onclick = () => travel(f, r, !!r && fromHall.checked, entry);
        results.append(button);
      }
    }
    results.scrollTop = 0;
  }
  find.oninput = render;
  filter.onchange = render;
  find.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      results.querySelector('button')?.click();
    }
  };
  $('rooms').onclick = () => open('directory');
  return (visible) => {
    pane.hidden = !visible;
    if (!visible) return;
    find.value = '';
    filter.value = '';
    render();
    if (!matchMedia('(pointer:coarse)').matches) find.focus();
  };
}
