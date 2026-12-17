// The garage swaps the active vehicle. All four share one physical parking space.
// Dimensions are in metres. Local forward is -Z.
import {
  T,
  PI,
  TAU,
  V,
  group,
  box,
  cyl,
  beam,
  ball,
  bake,
  blob,
  label,
  panel,
  clamp,
  withSeed,
  surface,
} from './kit.js';
import { coupe, person, brake, lightsCar } from './actors.js';
export const vehicles = [
  {
    id: 'car',
    name: '雙門跑車',
    tip: '開車兜風、接同學，或挑戰環校計時。',
    action: '開車',
    horn: '鳴笛',
    max: 24,
    boost: 33,
    turn: 0.34,
    accel: 9.6,
    radius: 1.05,
    axle: 1.34,
    halfWidth: 1.36,
    halfLength: 2.54,
  },
  {
    id: 'scooter',
    name: '薄荷小綿羊',
    tip: 'X 戴安全帽才能騎。靠邊停穩後按 X 立腳架，F 下車。',
    action: '騎車',
    horn: '叮叮',
    max: 15,
    boost: 21,
    turn: 0.54,
    accel: 7.5,
    radius: 0.43,
    axle: 0.61,
    halfWidth: 0.73,
    halfLength: 1.32,
  },
  {
    id: 'duck',
    name: '跩跩黃鴨',
    tip: '按喇叭讓鴨子拍翅，沿路吐出一串泡泡。',
    action: '騎鴨',
    horn: '嘎嘎',
    max: 11,
    boost: 16,
    turn: 0.68,
    accel: 6.8,
    radius: 0.57,
    axle: 0.63,
    halfWidth: 0.98,
    halfLength: 1.44,
  },
  {
    id: 'tea',
    name: '珍奶快遞',
    tip: '按喇叭搖一杯，珍珠會從大吸管蹦出來。',
    action: '開車',
    horn: '搖一搖',
    max: 13,
    boost: 19,
    turn: 0.55,
    accel: 8.8,
    radius: 0.58,
    axle: 0.58,
    halfWidth: 0.94,
    halfLength: 1.42,
  },
];
const dark = 0x182537,
  cream = 0xfff4da,
  metal = 0xa2bbbd,
  rubber = 0x1c212b,
  mint = 0x29b6a0,
  yellow = 0xffc02e,
  orange = 0xff672a,
  tea = 0xd49860,
  coffee = 0x492737;
function mount(parent, style) {
  const bike = style === 'scooter',
    duck = style === 'duck';
  const root = group(parent),
    lean = group(root),
    frame = group(lean),
    wheels = [],
    flaps = [];
  const accent = bike ? mint : duck ? yellow : coffee;
  blob(root, 0, 0, bike ? 1.2 : 1.64, 2.39, 0.78, 0.031);
  function wheel(x, z, r) {
    const pivot = group(root, x, r, z),
      hub = group(pivot);
    const ring = (dx, radius, w, c) => {
      const t = cyl(hub, dx, 0, 0, radius, radius, w, c, 24);
      t.rotation.z = PI / 2;
    };
    ring(0, r, 0.148, rubber);
    ring(0, r * 0.77, 0.164, metal);
    ring(0, r * 0.64, 0.174, dark);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        box(
          hub,
          s * 0.089,
          Math.sin(a) * r * 0.395,
          Math.cos(a) * r * 0.395,
          0.018,
          0.027,
          r * 0.615,
          cream
        ).rotation.x = -a;
      }
    }
    ring(0, r * 0.281, 0.205, accent);
    bake(hub);
    wheels.push({ pivot, hub, z, r });
  }
  for (const z of [-0.635, 0.626])
    for (const x of bike ? [0] : [-0.407, 0.407]) wheel(x, z, bike ? 0.253 : 0.179);
  box(frame, 0, 0.26, 0, bike ? 0.39 : 0.742, 0.128, 1.22, dark);
  for (const s of [-1, 1]) {
    box(frame, 0.187 * s, 0.213, -0.181, 0.182, 0.05, 0.455, dark);
    beam(frame, V(0.106 * s, 0.24, 0.615), V(0.111 * s, 0.407, 0.223), 0.041, metal);
    beam(frame, V(0.105 * s, 0.256, -0.635), V(0.115 * s, 0.912, -0.478), 0.027, metal);
    beam(frame, V(0.14 * s, 0.696, 0.489), V(0.14 * s, 0.792, 0.682), 0.021, metal);
    box(frame, 0.145 * s, 0.609, 0.809, 0.091, 0.055, 0.058, orange);
  }
  box(frame, 0, 0.687, 0.235, 0.378, 0.118, 0.635, 0x3b2931);
  ball(frame, 0, 0.705, 0.193, 0.19, 0.078, 0.378, 0x3b2931, 16);
  beam(frame, V(0, 1.099, -0.491), V(0, 0.568, -0.546), 0.049, dark);
  beam(frame, V(-0.367, 1.116, -0.492), V(0.367, 1.116, -0.492), 0.026, metal);
  for (const s of [-1, 1]) beam(frame, V(s * 0.224, 1.116, -0.492), V(s * 0.375, 1.116, -0.492), 0.038, dark);
  if (bike) {
    ball(frame, 0, 0.521, 0.415, 0.224, 0.194, 0.463, mint, 22);
    ball(frame, 0, 0.604, 0.411, 0.216, 0.099, 0.481, cream, 18);
    ball(frame, 0, 0.637, -0.518, 0.227, 0.392, 0.111, mint, 18).rotation.x = 0.193;
    ball(frame, 0, 0.484, -0.645, 0.132, 0.071, 0.267, mint, 16);
    ball(frame, 0, 1.092, -0.501, 0.206, 0.125, 0.102, mint, 18);
    for (const s of [-1, 1]) {
      beam(frame, V(s * 0.221, 1.12, -0.5), V(s * 0.357, 1.32, -0.548), 0.011, metal);
      ball(frame, s * 0.37, 1.319, -0.55, 0.084, 0.059, 0.031, dark);
      ball(frame, s * 0.37, 1.319, -0.526, 0.07, 0.045, 0.011, 0xa7d8e6);
      ball(frame, s * 0.168, 0.845, -0.613, 0.048, 0.023, 0.023, orange);
      box(frame, s * 0.215, 0.532, 0.41, 0.013, 0.019, 0.349, 0xffedb0);
    }
    ball(frame, 0, 1.096, -0.576, 0.119, 0.104, 0.052, metal);
    ball(frame, 0, 1.096, -0.601, 0.099, 0.085, 0.044, lightsCar);
    box(frame, 0, 0.397, 0.857, 0.185, 0.14, 0.038, cream);
    panel(frame, 0, 0.399, 0.879, 0.171, 0.11, label('NUT 125', '#faf4df', '#13242b', 1.66, { width: 128 }));
    ball(frame, 0, 0.569, 0.862, 0.107, 0.047, 0.038, brake);
  } else if (duck) {
    ball(frame, 0, 0.477, 0.031, 0.501, 0.278, 0.764, yellow, 22);
    ball(frame, 0, 0.595, 0.71, 0.197, 0.201, 0.27, yellow).rotation.x = -0.42;
    const neck = group(lean, 0, 0.757, -0.63);
    ball(neck, 0, 0.126, 0, 0.384, 0.354, 0.369, yellow, 22);
    ball(neck, 0, 0.043, -0.32, 0.242, 0.088, 0.217, orange, 16);
    ball(neck, 0, 0.017, -0.338, 0.209, 0.027, 0.199, 0xd44424, 16);
    for (const s of [-1, 1]) {
      ball(neck, s * 0.158, 0.198, -0.313, 0.046, 0.069, 0.038, dark);
      ball(neck, s * 0.16, 0.221, -0.344, 0.014, 0.017, 0.014, cream);
      ball(neck, s * 0.247, 0.091, -0.259, 0.051, 0.031, 0.033, 0xff8262);
      const joint = group(lean, s * 0.384, 0.564, 0.066);
      ball(joint, s * 0.121, -0.039, 0, 0.114, 0.122, 0.313, 0xffd554, 14);
      for (let i = 0; i < 3; i++)
        ball(joint, s * 0.166, 0.035 - i * 0.052, 0.132 - i * 0.069, 0.07, 0.055, 0.191, 0xffdb65);
      bake(joint);
      flaps.push({ joint, s });
    }
    for (let i = -1; i <= 1; i++)
      ball(neck, i * 0.072, 0.445, 0.062, 0.045, 0.088, 0.051, yellow).rotation.z = -i * 0.36;
    bake(neck);
    box(frame, 0, 0.429, 0.797, 0.191, 0.065, 0.043, brake);
  } else {
    box(frame, 0, 0.415, 0.05, 0.764, 0.214, 1.39, 0x198074);
    box(frame, 0, 0.506, 0.034, 0.803, 0.044, 1.408, cream);
    box(frame, 0, 0.544, -0.526, 0.597, 0.185, 0.219, coffee);
    for (const s of [-1, 1]) {
      ball(frame, 0.248 * s, 0.523, -0.666, 0.083, 0.073, 0.03, lightsCar);
      box(frame, 0.263 * s, 0.431, 0.757, 0.135, 0.078, 0.064, brake);
    }
    const cup = group(frame, 0, 0.57, 0.721);
    cyl(cup, 0, 0.343, 0, 0.326, 0.247, 0.686, tea, 28);
    cyl(cup, 0, 0.627, 0, 0.328, 0.318, 0.112, 0xf7d8a6, 28);
    cyl(cup, 0, 0.709, 0, 0.368, 0.358, 0.062, cream, 28);
    cyl(cup, 0, 0.753, 0, 0.317, 0.348, 0.049, cream, 28);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 13; j++) {
        const a = ((j + i * 0.48) * TAU) / 13;
        ball(
          cup,
          Math.sin(a) * (0.248 + i * 0.011),
          0.059 + i * 0.089,
          Math.cos(a) * (0.248 + i * 0.011),
          0.044,
          0.044,
          0.044,
          coffee
        );
      }
    beam(cup, V(0, 0.748, 0), V(0.202, 1.276, 0.067), 0.057, 0xe14356, 0.057, 16);
    beam(cup, V(0.202, 1.276, 0.067), V(0.203, 1.28, 0.068), 0.043, coffee, 0.043, 16);
    panel(cup, 0, 0.416, 0.309, 0.378, 0.223, label('半糖少冰', '#116e63', '#fffbe8', 1.7, { width: 256 }));
  }
  bake(frame);
  root.visible = false;
  const stand = bike ? group(root, 0, 0.272, 0.198) : null;
  if (stand) {
    for (const s of [-1, 1]) box(stand, 0.155 * s, -0.129, 0, 0.033, 0.275, 0.033, dark);
    box(stand, 0, -0.255, 0, 0.466, 0.037, 0.049, dark);
  }
  return { root, lean, wheels, flaps, stand };
}
export function createFleet(scene) {
  const car = coupe(),
    root = group(),
    builds = new Map(),
    bits = [];
  root.add(car.root);
  let type = vehicles[0],
    mounting = null,
    helmet = null,
    wearing = false,
    parked = true,
    rider = null,
    previous = 0,
    timer = 0,
    phase = 0;
  function select(id) {
    const next = vehicles.find((v) => v.id === id);
    if (!next) return;
    if (mounting) mounting.root.visible = false;
    if (rider) rider.root.visible = false;
    type = next;
    car.door(0);
    wearing = false;
    parked = true;
    car.root.visible = type === vehicles[0];
    mounting = null;
    timer = 0;
    for (const b of bits) b.visible = false;
    if (!car.root.visible) {
      if (!builds.has(id)) builds.set(id, mount(root, id));
      mounting = builds.get(id);
      mounting.root.visible = true;
      if (!rider) {
        rider = withSeed(3407, () => person());
        rider.shadow.visible = false;
        helmet = group(rider.head, 0, 0.041, 0);
        ball(helmet, 0, 0.012, 0.011, 0.119, 0.112, 0.141, cream, 28);
        ball(helmet, 0, -0.014, 0.009, 0.121, 0.061, 0.145, dark, 28);
        const visor = [],
          triangles = [];
        for (let j = 0; j <= 8; j++) {
          const t = j / 8;
          for (let i = 0; i <= 32; i++) {
            const a = (i / 32 - 0.5) * PI,
              c = Math.cos(a),
              r = 1 + 0.048 * Math.sin(t * PI);
            visor.push(0.123 * r * Math.sin(a), -0.037 - 0.044 * c + t * (0.058 + 0.018 * c), -0.145 * r * c);
            const k = j * 33 + i;
            if (i && j) triangles.push(k - 34, k - 1, k, k, k - 33, k - 34);
          }
        }
        surface(
          helmet,
          visor,
          triangles,
          new T.MeshPhongMaterial({ color: 0x243746, specular: 0x749cb8, shininess: 39, side: T.DoubleSide })
        );
        for (const s of [-1, 1]) {
          ball(helmet, s * 0.109, -0.036, 0.008, 0.014, 0.052, 0.048, cream, 16);
          ball(helmet, s * 0.122, -0.026, -0.001, 0.004, 0.013, 0.013, metal, 12);
        }
        ball(helmet, 0, 0.054, 0.141, 0.024, 0.013, 0.006, mint, 15);
        bake(helmet);
      }
      mounting.lean.add(rider.root);
    }
  }
  function horn(sfx) {
    if (!mounting) return false;
    const duck = type.id === 'duck',
      tea = type.id === 'tea';
    for (let i = 0; i < (tea ? 4 : 2); i++) {
      const pitch = tea ? [415, 523, 622, 831][i] : duck ? 520 - i * 40 : 1180 - i * 240;
      sfx(
        pitch,
        duck ? 0.267 : 0.149,
        0.143,
        duck ? 225 : tea ? pitch * 1.65 : pitch * 0.92,
        i * 0.123,
        duck ? 'sawtooth' : 'sine'
      );
    }
    if (duck || tea) timer = 1.95;
    return true;
  }
  function move(dt, v, steer, driving) {
    if (!mounting) {
      car.move(dt, v, steer);
      return;
    }
    const { wheels, flaps, lean } = mounting;
    phase += dt * (4 + Math.abs(v) * 1.11);
    const wave = Math.sin(phase),
      duck = type.id === 'duck',
      tea = type.id === 'tea';
    const jolt = clamp(timer * 2, 0, 1);
    const roll = -steer * Math.min(Math.abs(v) * 0.052, type.id === 'scooter' ? 0.435 : 0.083);
    lean.rotation.z += (roll - lean.rotation.z) * (1 - Math.exp(-8 * dt));
    lean.position.y =
      0.006 * Math.min(Math.abs(v) * 0.2, 1) * wave + (tea ? 0.037 * jolt * Math.sin(timer * 26) : 0);
    for (const { pivot, hub, z, r } of wheels) {
      hub.rotation.x -= (v * dt) / r;
      if (z < 0) pivot.rotation.y = steer * 0.394;
    }
    for (const { joint, s } of flaps)
      joint.rotation.z = s * (0.11 + Math.sin(phase * 1.59) * (0.14 + 0.82 * jolt));
    rider.root.visible = driving;
    helmet.visible = type.id === 'scooter' && wearing;
    if (mounting.stand) mounting.stand.rotation.x = parked ? 0 : -1.35;
    rider.blink(phase * 0.16);
    rider.root.position.set(0, -0.088, 0.185);
    rider.rig.position.y = 0;
    rider.chest.rotation.set(-0.171 - clamp((v - previous) * 0.09, -0.036, 0.034), 0, steer * 0.057);
    rider.head.rotation.set(0.11, steer * 0.27, 0);
    previous = v;
    for (const { s, hip, knee, ankle, arm, elbow, foot, palm, fingers } of rider.limbs) {
      hip.rotation.set(1.275, 0, s * (duck ? 0.544 : 0.347));
      knee.rotation.set(-1.468, 0, 0);
      ankle.rotation.set(0.193, 0, -s * 0.215);
      foot.rotation.x = 0;
      arm.rotation.set(1.061, 0, s * 0.133);
      elbow.rotation.set(0.654, 0, 0);
      elbow.rotateY(s * 0.49);
      palm.rotation.set(0.138, s * 0.9, -s * 0.095);
      fingers.rotation.z = -s * 1.31;
    }
    if (timer <= 0) return;
    timer = Math.max(0, timer - dt);
    if (!bits.length) {
      const pearl = new T.SphereGeometry(1, 12, 8);
      for (let i = 0; i < 18; i++) {
        const b = new T.Mesh(
          pearl,
          new T.MeshPhongMaterial({ transparent: true, shininess: 96, depthWrite: false })
        );
        scene.add(b);
        bits.push(b);
      }
    }
    for (const [i, b] of bits.entries()) {
      const t = 1.95 - timer - i * 0.057;
      b.visible = timer > 0 && t >= 0 && t < 0.93;
      if (!b.visible) continue;
      if (!b.userData.started || t <= dt) {
        b.position
          .set(tea ? 0.203 : Math.cos(i * 2.39) * 0.365, tea ? 1.845 : 0.762, tea ? 0.788 : 0.96)
          .applyAxisAngle(V(0, 1, 0), root.rotation.y)
          .add(root.position);
        b.userData.origin = b.position.clone();
        b.userData.started = true;
        b.material.color.set(tea ? coffee : [0x8edfff, 0xffd2f0, 0xfcfff2][i % 3]);
        b.material.opacity = tea ? 1 : 0.64;
      }
      const a = i * 2.399;
      b.position.copy(b.userData.origin);
      b.position.x += t * 1.54 * Math.cos(a);
      b.position.z += t * 1.54 * Math.sin(a);
      b.position.y += tea ? t * (3.92 - t * 5.65) : t * (1.15 + (i % 4) * 0.416);
      b.scale.setScalar((tea ? 0.071 : 0.062 + 0.033 * (i % 4)) * Math.min(1, (0.93 - t) * 4));
    }
  }
  return {
    root,
    move,
    select,
    door: car.door,
    get opened() {
      return car.opened;
    },
    get wearing() {
      return wearing;
    },
    get parked() {
      return parked;
    },
    wear() {
      wearing = true;
      parked = false;
    },
    park() {
      parked = true;
    },
    resetGear() {
      parked = true;
      wearing = false;
      car.door(0);
    },
    horn,
    get type() {
      return type;
    },
    get rider() {
      return rider;
    },
  };
}
