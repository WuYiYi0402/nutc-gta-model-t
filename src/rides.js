import { PI, clamp, withSeed } from './kit.js';
import { distance } from './nav.js';
import { person } from './actors.js';
import { wave } from './companions.js';

// Stops are fictional. Keep driving waypoints in the tested outer road lanes.
const pickup = { name: '正門西側', x: -32, z: 13.36 };
const corner = { x: -191, z: 13.36 };
export const trips = [
  {
    name: '三民側門',
    x: -111,
    z: 13.36,
    person: '小禾',
    request: '社課要開始了，能載我去側門嗎？',
    pay: 12,
    par: 18,
  },
  {
    name: '太平路口',
    x: -173,
    z: 13.36,
    person: '小悠',
    request: '我約了人拿展覽海報，放我在路口下車就好。',
    pay: 18,
    par: 24,
  },
  {
    name: '太平路校舍旁',
    x: -191,
    z: -62,
    person: '阿哲',
    request: '器材要送到太平路那一側，路口右轉後再往前開。',
    pay: 26,
    par: 36,
    corner,
  },
];
export function rides(api) {
  const { state, car, scene, menu, route, sfx, toast, info, persist, $, card, time } = api;
  const rider = withSeed(522, () => person(false, 0x64b8c0, 2));
  scene.add(rider.root);
  const root = rider.root;
  root.visible = false;
  const meter = $('tripStatus');
  let job = null,
    exit = null;
  const target = () => (job?.onboard ? trips[job.index] : pickup);
  const near = () => job && distance(car, target()) < 5.4;
  function status() {
    if (!job) return '';
    if (!state.driving) return '回到跑車繼續接送';
    if (job.boarding) return '乘客上車中';
    if (near()) return Math.abs(car.v) > 0.65 ? '請先煞停' : job.onboard ? '讓乘客下車' : '接乘客上車';
    return job.onboard ? '送往' + target().name : '接人・' + pickup.name;
  }
  function track() {
    if (!job) return;
    state.rideGoal = { ...target(), fare: true, step: job.onboard ? 2 : 1 };
    route();
  }
  function start(i) {
    if (!trips[i] || state.race || job) return;
    api.useCar();
    exit = null;
    job = { index: i, onboard: false, boarding: 0, elapsed: 0, bumps: 0, lastHit: -2, late: false };
    track();
    menu();
    toast(state.driving ? '沿黃線前往上車點，停穩後接人' : '先上車，再沿黃線去接人');
    sfx(530, 0.2, 0.13, 870);
  }
  function cancel(quiet = false) {
    if (!job) return;
    job = null;
    state.rideGoal = null;
    root.visible = false;
    meter.hidden = true;
    if (!quiet) {
      route();
      menu();
      toast('已結束接送，沒有扣點');
    }
  }
  function impact() {
    if (!job?.onboard || job.elapsed - job.lastHit < 1.5) return;
    job.bumps++;
    job.lastHit = job.elapsed;
    toast(trips[job.index].person + '　慢慢開，我們不趕時間！');
  }
  function interact() {
    if (!near() || !state.driving) return false;
    if (job.boarding) return true;
    if (Math.abs(car.v) > 0.65) {
      toast('按住煞車，停穩才能上下車');
      return true;
    }
    const t = trips[job.index];
    car.v = 0;
    if (!job.onboard) {
      job.boarding = 0.01;
      job.start = { x: root.position.x, z: root.position.z };
      api.clearKeys();
      toast(t.person + '　謝啦！我坐旁邊。');
    } else {
      const smooth = job.bumps === 0,
        quick = job.elapsed <= t.par;
      const pay = t.pay + (smooth ? 6 : 0) + (quick ? 4 : 0);
      const report =
        job.elapsed.toFixed(1) +
        ' 秒　·　' +
        (smooth ? '平穩駕駛 ＋6' : '碰撞 ' + job.bumps + ' 次') +
        '　·　' +
        (quick ? '準時 ＋4' : '超過目標時間');
      info.trips++;
      info.points += pay;
      const saved = persist();
      exit = { x: car.x, z: car.z, west: !!t.corner, age: 0 };
      cancel(true);
      route();
      card(
        '抵達' + t.name,
        t.person + '　／　接送完成',
        report + '。車資共 ' + pay + ' 點。' + (saved ? '' : '這次未能寫入本機。'),
        [
          ['回到車上', () => menu()],
          ['再看其他委託', api.openRides],
        ],
        'results'
      );
      sfx(630, 0.24, 0.14, 1120);
    }
    return true;
  }
  function step(dt) {
    if (!job || !state.driving) return;
    const t = trips[job.index];
    if (job.boarding) {
      job.boarding += dt;
      if (job.boarding >= 1.38) {
        job.boarding = 0;
        job.onboard = true;
        track();
        toast(t.person + '　去' + t.name + '，麻煩你了！');
        sfx(160, 0.12, 0.22, 48);
      }
    } else if (job.onboard) {
      job.elapsed += dt;
      if (!job.late && job.elapsed > t.par) {
        job.late = true;
        toast('準時加分結束，送到目的地仍可領車資');
      }
    }
  }
  function horn() {
    if (job && !job.onboard && distance(car, pickup) < 27) {
      toast(trips[job.index].person + '　看到你了！在這邊停就好。');
      return true;
    }
    return false;
  }
  function update(dt, playing) {
    const show = state.level === 1 && !playing && !state.overview && !state.race;
    meter.hidden = !job || !show;
    root.visible = false;
    if (exit) {
      exit.age += dt;
      if (exit.age > 4.8) {
        exit = null;
        return;
      }
      const d = 1.72 + 1.11 * exit.age;
      root.position.set(exit.x + (exit.west ? d : 0), 0.06, exit.z - (exit.west ? 0 : d));
      root.rotation.y = exit.west ? -PI / 2 : 0;
      root.visible = show;
      rider.pose(dt, 1.11, 0, time());
      return;
    }
    if (!job || !show) return;
    const t = trips[job.index];
    const text = job.onboard
      ? t.person +
        '　' +
        job.elapsed.toFixed(1) +
        ' s　' +
        (job.bumps ? '碰撞 ' + job.bumps + ' 次' : '行車平穩')
      : t.person + '　·　' + status();
    if (meter.textContent !== text) meter.textContent = text;
    if (job.onboard) return;
    const d = distance(car, pickup);
    root.visible = d < 85;
    if (job.boarding) {
      const u = clamp(job.boarding / 1.38, 0, 1);
      const side =
        Math.sin(car.yaw) * (car.z - job.start.z) + Math.cos(car.yaw) * (job.start.x - car.x) > 0 ? 1 : -1;
      const dx = car.x + 1.22 * side * Math.cos(car.yaw) - job.start.x,
        dz = car.z - 1.22 * side * Math.sin(car.yaw) - job.start.z;
      root.position.set(job.start.x + dx * u, 0.05, job.start.z + dz * u);
      root.rotation.y = Math.atan2(-dx, -dz);
      rider.pose(dt, Math.hypot(dx, dz) / 1.38, 0, time());
    } else {
      root.position.set(pickup.x, 0.055, 7.85);
      root.rotation.y = state.driving ? Math.atan2(root.position.x - car.x, root.position.z - car.z) : PI;
      rider.pose(dt, 0, 0, time());
      if (d < 32) wave(rider, time());
    }
  }
  function action() {
    if (!job || !state.driving) return null;
    if (near()) return [status(), interact];
    return null;
  }
  return {
    start,
    cancel,
    step,
    update,
    action,
    impact,
    horn,
    track,
    status,
    get current() {
      return job;
    },
    get locked() {
      return !!job?.boarding;
    },
  };
}
