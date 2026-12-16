import { T, V, blob, clamp } from './kit.js';
import { cityBus } from './cityBus.js';
import { busArtworkReady } from './busAds.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import street from './bus-ad/street.jpg';
import curb from './bus-ad/curb.jpg';
import rear from './bus-ad/rear.jpg';

const $ = (id) => document.getElementById(id);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(30, 1, 0.032, 120);
const host = $('scene'),
  art = $('art'),
  flat = $('flat'),
  doors = $('doors');
const buttons = document.querySelectorAll('nav button');
const views = {
  all: [
    [0, 1.67, 0],
    [12.04, 3.2, 2.66],
    [0.95, 0.155, 1],
  ],
  entrance: [
    [0, 1.67, 0],
    [12.04, 3.2, 2.88],
    [-0.44, 0.132, -1],
  ],
  rear: [
    [5.96, 1.986, 0],
    [0.04, 2.03, 2.45],
    [1, 0.012, 0.04],
  ],
  inside: [
    [5.046, 2.34, 0],
    [0.02, 0.8, 1.96],
    [-1, -0.034, 0],
  ],
  street: [
    [0.32, 0.933, 1.243],
    [5.48, 1.38, 0.04],
    [-0.062, 0.078, 1],
  ],
  curb: [
    [-0.606, 0.936, -1.243],
    [4.04, 1.39, 0.04],
    [0.075, 0.068, -1],
  ],
};
let selected = innerHeight > 1.35 * innerWidth ? 'rear' : 'all',
  flatMode = false,
  renderer,
  controls,
  coach,
  frame = 0;
const state = {
  dir: 1,
  index: 2,
  x: 0,
  z: 0,
  slope: 0,
  steer: 0,
  dip: 0,
  roll: 0,
  pitch: 0,
  signal: 0,
  swing: 0,
  acc: 0,
  lateral: 0,
  speed: 0,
  age: 0,
  doors: 0,
};
let target = 0;
function refresh() {
  if (!renderer || flatMode || frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (coach && state.doors !== target) {
      state.doors += clamp(target - state.doors, -0.035, 0.035);
      coach.move(state);
      coach.root.rotation.y = 0;
      if (state.doors !== target) refresh();
    }
    renderer.render(scene, camera);
  });
}
// Project the eight corners of the requested detail. Balance the margins on
// both axes so the back of the bus stays in frame on a narrow phone screen.
function fit() {
  if (!renderer || flatMode) return;
  const width = host.clientWidth,
    height = host.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  // A wide interior lens keeps the camera between the back seats and the nearest straps.
  camera.fov =
    selected === 'inside' ? (2 * Math.atan(Math.max(0.46, 1.025 / camera.aspect)) * 180) / Math.PI : 30;
  camera.updateProjectionMatrix();
  const [focus, bounds, eye] = views[selected];
  const n = V(...eye).normalize(),
    u = V()
      .crossVectors(V(0, 1, 0), n)
      .normalize(),
    v = V().crossVectors(n, u);
  const h = Math.tan((camera.fov * Math.PI) / 360) * 0.9,
    w = h * camera.aspect;
  const extents = [0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const corner = V(...bounds.map((d, k) => d * ((i >> k) & 1 ? 0.5 : -0.5)));
    const z = corner.dot(n),
      x = corner.dot(u) / w,
      y = corner.dot(v) / h;
    [z + x, z - x, z + y, z - y].forEach((p, i) => (extents[i] = Math.max(extents[i], p)));
  }
  const [r, l, t, b] = extents;
  controls.target
    .set(...focus)
    .addScaledVector(u, ((r - l) * w) / 2)
    .addScaledVector(v, ((t - b) * h) / 2);
  camera.position.copy(controls.target).addScaledVector(n, Math.max(r + l, t + b) / 2);
  controls.update();
  refresh();
}
function show() {
  const current = selected === 'entrance' ? 'all' : flatMode && selected === 'inside' ? 'curb' : selected;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.view === current));
    button.hidden = flatMode && ['all', 'inside'].includes(button.dataset.view);
  }
  flat.hidden = !flatMode;
  if (renderer) renderer.domElement.hidden = flatMode;
  if (flatMode) flat.src = { street, curb, rear }[current] ?? rear;
  art.textContent = flatMode ? '查看 3D 車身' : '查看平面稿';
  art.setAttribute('aria-pressed', String(flatMode));
  doors.disabled = $('minus').disabled = $('plus').disabled = flatMode;
  $('help').textContent = flatMode ? '選擇下方版位查看設計' : '拖曳旋轉 · 滾輪或雙指縮放';
  fit();
}
for (const b of buttons)
  b.onclick = () => {
    selected = b.dataset.view;
    show();
  };
art.onclick = () => {
  flatMode = !flatMode;
  if (flatMode && ['all', 'entrance'].includes(selected)) selected = 'rear';
  show();
};
doors.onclick = () => {
  target = 1 - target;
  doors.setAttribute('aria-pressed', String(target === 1));
  doors.textContent = target ? '關閉車門' : '打開車門';
  if (selected !== 'curb') selected = 'entrance';
  show();
};
for (const [id, amount] of [
  ['minus', 1.26],
  ['plus', 1 / 1.26],
])
  $(id).onclick = () => {
    camera.position.sub(controls.target).multiplyScalar(amount).add(controls.target);
    controls.update();
    refresh();
  };
async function start() {
  await busArtworkReady;
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.appendChild(renderer.domElement);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 0.66;
  controls.maxDistance = 64;
  controls.maxPolarAngle = Math.PI * 0.516;
  controls.addEventListener('change', refresh);
  scene.add(new T.HemisphereLight(0xfffbf6, 0xd1dcf6, 2.04));
  for (const [x, y, z, k] of [
    [5, 6, 5, 1.96],
    [-4, 3, -6, 1.23],
  ]) {
    const sun = new T.DirectionalLight(0xffffff, k);
    sun.position.set(x, y, z);
    scene.add(sun);
  }
  coach = cityBus(scene, 1);
  coach.move(state);
  coach.root.rotation.y = 0;
  blob(scene, -0.4, -0.09, 18, 6.5, 0.48, 0.012);
  new ResizeObserver(fit).observe(host);
  show();
}
start().catch((e) => {
  console.error(e);
  selected = 'rear';
  flatMode = true;
  show();
  art.hidden = true;
  $('help').textContent = '3D 預覽需要 WebGL 2，仍可查看平面稿。';
});
