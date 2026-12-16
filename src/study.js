import { person } from './actors.js';
import { sit } from './challenges.js';
import { T, group, box, panel, clamp, PI, withSeed } from './kit.js';

const quiz = [
  [
    '人機互動設計',
    '送出表單後，怎麼讓使用者知道成功了？',
    ['把畫面清空', '顯示已送出和時間', '停用所有操作'],
    1,
    '操作後要能看見系統狀態。',
  ],
  [
    '互動與復原',
    '誤刪一筆筆記時，什麼功能最有幫助？',
    ['復原上一個動作', '重新開機', '登出'],
    0,
    '提供復原路徑能讓人安心探索。',
  ],
  [
    '介面可讀性',
    '怎麼讓更多人看懂錯誤提示？',
    ['只換成紅色', '只播放音效', '圖示搭配文字說明'],
    2,
    '用多種線索表達狀態，避免只靠顏色。',
  ],
];

export function studyRoom(api) {
  const {
    scene,
    hero,
    player,
    room,
    view,
    start,
    stop,
    buttons,
    status,
    show,
    menu,
    info,
    persist,
    load,
    save,
    sfx,
    card,
  } = api;
  info.courses ??= {};
  let teacher, laptop, screen, texture;
  function updateDisplay(seat, lesson, record, title) {
    const canvas = texture.image,
      c = canvas.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 640, 360);
    grad.addColorStop(0, '#122344');
    grad.addColorStop(1, '#146b77');
    c.fillStyle = grad;
    c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#92f6d1';
    c.font = '700 23px system-ui';
    c.fillText('NUTC   /   CAMPUS', 34, 46);
    c.fillStyle = '#eaf1fb';
    c.font = 'bold 22px system-ui';
    c.textAlign = 'right';
    c.fillText(title, 606, 46, 310);
    c.textAlign = 'left';
    c.fillStyle = '#ffffff';
    c.font = 'bold 54px system-ui';
    c.fillText(lesson[0], 34, 149);
    c.font = 'bold 27px system-ui';
    c.fillStyle = '#c5f6e5';
    c.fillText(
      (record.passed ? '練習已繳交' : '練習待完成') +
        '    /    ' +
        (record.attended ? '已出席' : '上課與自習'),
      36,
      211
    );
    c.fillStyle = '#0d283d';
    c.fillRect(34, 263, 570, 63);
    c.fillStyle = '#ffd673';
    c.fillText('課堂練習       課堂筆記       我的出席', 58, 305, 516);
    texture.needsUpdate = true;
    const d = seat.display;
    if (d) {
      const stats = d.id === 'statsPC',
        common = ['pc', 'lang', 'study', 'office'].includes(d.id);
      screen.position.set(
        stats || common ? 0 : -0.039 * d.sx,
        stats ? 1.083 : common ? 1.094 : 1.129,
        -d.offset - d.sz * (stats ? 0.069 : common ? 0.015 : 0.081)
      );
      screen.scale.set((stats ? 0.476 : 0.494) * d.sx, 0.28, 1);
    } else {
      screen.position.set(0, 0.965, -0.493);
      screen.scale.set(0.392, 0.239, 1);
    }
  }
  function nearby(chalk) {
    const here = room(),
      r = here?.r;
    if (!r?.studySeats?.length || player.y > 0.1) return;
    return [r.code + ' ・ 選座位上課' + (chalk ? '／寫板書' : ''), () => select(here.f, r, chalk)];
  }
  function select(f, r, chalk) {
    const el = show('seats', f.b.name + '　/　' + r.studySeats.length + ' 席', r.code + '　選座位');
    const top = document.createElement('div');
    top.className = 'frontDesk';
    top.textContent = '講台與黑板';
    const grid = document.createElement('div');
    grid.className = 'seatGrid';
    const rows = [];
    const chairs = [...r.studySeats].sort((a, b) => a.v - b.v);
    for (const seat of chairs) {
      let row = rows.at(-1);
      if (!row || seat.v - row[0].v > 0.42) {
        row = [];
        rows.push(row);
      }
      row.push(seat);
    }
    let next = 1;
    for (const row of rows) {
      const line = document.createElement('div');
      for (const seat of row.sort((a, b) => a.u - b.u)) {
        const number = next++;
        const b = document.createElement('button');
        b.textContent = number;
        b.className = seat.pc ? 'pc' : '';
        b.dataset.seat = number;
        b.title = number + ' 號' + (seat.pc ? '電腦座位' : '座位');
        b.setAttribute('aria-label', b.title);
        b.onclick = () => sitAt(f, r, seat, number);
        line.append(b);
      }
      grid.append(line);
    }
    const text = document.createElement('p');
    text.textContent = '綠色為電腦座位，普通座位可以使用借用筆電。課程與出席紀錄為遊戲模擬。';
    if (chalk) {
      const b = document.createElement('button');
      b.textContent = '在' + (r.whiteboard ? '白板' : '黑板') + '寫字';
      b.id = 'writeBoard';
      b.onclick = chalk;
      el.append(b);
    }
    el.append(text, top, grid);
  }
  function sitAt(f, r, seat, number) {
    const { camera } = view,
      key = f.b.id + '-' + f.i + '-' + r.code;
    const lesson = quiz[[...r.code].reduce((n, c) => n + c.charCodeAt(0), 0) % quiz.length];
    const record = (info.courses[key] ??= {});
    const title = r.code + '　' + number + ' 號座位';
    const y = f.y + seat.dy + 0.052;
    let elapsed = 0,
      phase = 'ready',
      third = false,
      yaw = 0,
      tilt = -0.181,
      clock = 0;
    if (!teacher) {
      teacher = withSeed(431, () => person(false, 0x27476c, 4));
      scene.add(teacher.root);
      laptop = group(scene);
      box(laptop, 0, 0.81, -0.401, 0.426, 0.014, 0.24, 0x797d86);
      box(laptop, 0, 0.822, -0.415, 0.373, 0.008, 0.116, 0x191f29);
      box(laptop, 0, 0.964, -0.503, 0.424, 0.279, 0.016, 0x172136);
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      texture = new T.CanvasTexture(canvas);
      texture.colorSpace = T.SRGBColorSpace;
      screen = panel(laptop, 0, 0, 0, 1, 1, new T.MeshBasicMaterial({ map: texture }));
    }
    function ring() {
      sfx(664, 0.3, 0.1, 671);
      sfx(893, 0.44, 0.1, 896, 0.26);
    }
    function end() {
      if (phase !== 'class') return;
      phase = 'done';
      teacher.root.visible = false;
      if (!record.attended) {
        record.attended = true;
        info.points += 3;
      }
      persist();
      updateDisplay(seat, lesson, record, title);
      ring();
      controls();
    }
    function controls() {
      const list = [];
      if (phase === 'ready')
        list.push([
          'KeyQ',
          '開始上課',
          () => {
            phase = 'class';
            teacher.root.visible = true;
            ring();
            controls();
          },
        ]);
      else if (phase === 'class' && elapsed >= 8) list.push(['KeyQ', '下課', end]);
      list.push(
        ['KeyE', seat.pc ? '使用電腦' : '使用筆電', desktop],
        [
          'KeyC',
          third ? '第一人稱' : '看座位',
          () => {
            third = !third;
            controls();
          },
        ],
        ['Escape', phase === 'class' ? '提早離席' : '起身', () => stop()]
      );
      buttons(list);
    }
    function desktop() {
      card(
        lesson[0],
        'NUTC OS　／　' + title,
        '本機課堂工作區　·　' +
          (record.attended ? '已出席' : '尚未下課') +
          '　·　' +
          (record.passed ? '練習已繳交' : '練習待完成'),
        [
          ['課堂練習' + (record.passed ? '　✓' : '　＋2 點'), exercise],
          ['開啟筆記', notes],
          ['關閉電腦', () => menu()],
        ],
        'desktop'
      );
    }
    function notes() {
      const el = show('desktop', 'NUTC OS　／　' + title, '課堂筆記');
      const editor = document.createElement('textarea');
      editor.maxLength = 1600;
      editor.placeholder = '輸入筆記，只儲存在本機';
      editor.value = load('memo-' + key, '');
      editor.setAttribute('aria-label', '課堂筆記');
      const b = document.createElement('button');
      b.textContent = '儲存並回到桌面';
      b.className = 'primary';
      b.onclick = () => {
        if (save('memo-' + key, editor.value)) desktop();
        else b.textContent = '儲存失敗，請重試';
      };
      el.append(editor, b);
      editor.focus();
    }
    function exercise() {
      card(
        '課堂練習',
        lesson[0],
        lesson[1],
        lesson[2].map((answer, i) => [
          answer,
          () => {
            if (i !== lesson[3])
              return card(
                '再試一次',
                lesson[0],
                lesson[4],
                [
                  ['重新作答', exercise],
                  ['回到桌面', desktop],
                ],
                'desktop'
              );
            const fresh = !record.passed;
            if (fresh) {
              info.points += 2;
              record.passed = true;
              persist();
              updateDisplay(seat, lesson, record, title);
            }
            card(
              '繳交成功' + (fresh ? '　＋2 點' : ''),
              lesson[0],
              lesson[4],
              [
                ['回到座位', () => menu()],
                ['回到桌面', desktop],
              ],
              'desktop'
            );
          },
        ]),
        'desktop'
      );
    }
    start({
      type: 'study',
      enter() {
        Object.assign(player, { x: seat.x, z: seat.z, yaw: seat.yaw });
        hero.root.position.set(seat.x, y, seat.z);
        hero.root.rotation.y = seat.yaw;
        hero.shadow.visible = false;
        teacher.root.visible = false;
        teacher.root.position.set(
          f.b.x + r.x + (-r.d + 1.41) * r.sin,
          f.y + 0.055,
          f.b.z + r.z + (-r.d + 1.41) * r.cos
        );
        teacher.root.rotation.y = r.yaw + PI;
        laptop.position.set(seat.x, y, seat.z);
        laptop.rotation.y = seat.yaw;
        laptop.visible = true;
        for (const obj of laptop.children)
          obj.visible = obj === screen ? !!seat.display || !seat.pc : !seat.pc;
        updateDisplay(seat, lesson, record, title);
        controls();
      },
      step(dt) {
        clock += dt;
        if (phase === 'class') {
          const prev = elapsed;
          elapsed += dt;
          if (prev < 8 && elapsed >= 8) controls();
          if (elapsed >= 24) end();
          teacher.pose(dt, 0, 0, clock);
          teacher.limbs[1].arm.rotation.x += 0.69 + 0.29 * Math.sin(clock * 3);
        }
      },
      render() {
        status(
          title,
          phase === 'class'
            ? lesson[0] +
                '　' +
                Math.ceil(24 - elapsed) +
                ' 秒下課 · ' +
                (elapsed < 8 ? '用電腦完成練習' : lesson[4])
            : phase === 'done'
              ? '已下課 · 出席已記錄 · ' + info.points + ' 點'
              : record.attended
                ? '已出席　·　可再次聽課或自習'
                : '選擇上課或自習　·　首次出席 ＋3 點'
        );
        sit(hero, clock);
        hero.rig.position.y = -0.343;
        // Rest both forearms above the desk. Lab keyboards are closer to the
        // chair than the laptop on an ordinary desk.
        const reach = seat.pc ? -0.126 : 0.044;
        for (const { s, arm, elbow, palm, fingers } of hero.limbs) {
          arm.rotation.x = reach;
          elbow.rotation.set((seat.pc ? 1.602 : 1.776) - reach, 0, -s * 0.405);
          palm.rotation.x = -0.125;
          palm.rotation.y = s * 1.34;
          fingers.rotation.z = -s * 0.041;
        }
        hero.root.visible = third;
        const a = seat.yaw + yaw,
          back = third ? 0.87 : 0.055;
        camera.position.set(
          seat.x + Math.sin(a) * back,
          y + (third ? 1.85 : 1.315),
          seat.z + Math.cos(a) * back
        );
        camera.rotation.set(tilt - (third ? 0.435 : 0), a, 0, 'YXZ');
        camera.fov = camera.aspect < 1 ? 83 : 70;
        camera.updateProjectionMatrix();
      },
      rotate(x, y) {
        yaw -= x;
        tilt = clamp(tilt - y * 0.73, -0.85, 0.55);
      },
      dispose() {
        teacher.root.visible = laptop.visible = false;
      },
    });
  }
  return { nearby };
}
