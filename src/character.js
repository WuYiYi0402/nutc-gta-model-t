// Uses the campus rigs and their normal pose functions, including the scooter rider.
import { T, PI, clamp, withSeed, compact } from './kit.js';
import { person } from './actors.js';
import { createFleet } from './fleet.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const names = ['魔方同學', '短髮同學', '眼鏡同學', '馬尾同學'];
const people = withSeed(1919, () => [
  person(),
  ...[0xe56639, 0x176291, 0x148969].map((c, i) => person(false, c, i + 1)),
]);
const motion = [0, 1.41, 5.3, 0];
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(25, 1, 0.022, 42);
const renderer = new T.WebGLRenderer({ canvas: stage, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const key = new T.DirectionalLight(0xfff1dc, 2.81);
key.position.set(-3, 4.35, -4);
key.target.position.y = 0.96;
key.castShadow = true;
const res = compact ? 1024 : 2048;
key.shadow.mapSize.set(res, res);
Object.assign(key.shadow.camera, { left: -1.65, right: 1.65, top: 1.51, bottom: -1.51, near: 0.3, far: 12 });
key.shadow.camera.updateProjectionMatrix();
key.shadow.normalBias = 0.0028;
key.shadow.bias = -0.00017;
key.shadow.radius = 3;
const fill = new T.HemisphereLight(0xfff9f1, 0xd2d8e3, 1.13);
const rim = new T.DirectionalLight(0xe5f4ff, 3.46);
rim.position.set(2.25, 2, 2.8);
const floor = new T.Mesh(
  new T.PlaneGeometry(40, 40),
  new T.ShadowMaterial({ color: 0x3b4550, opacity: 0.145 })
);
floor.rotation.x = -PI / 2;
floor.position.y = -0.002;
floor.receiveShadow = true;
scene.add(fill, key, key.target, rim, floor);
for (const actor of people) {
  scene.add(actor.root);
  actor.root.visible = false;
  actor.shadow.position.y = -0.068;
}
const buttons = (selector) => [...document.querySelectorAll(selector + ' button')];
function mark(selector, i) {
  buttons(selector).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
}
function orbit(angle, tilt, height, span, z) {
  const d = span / (2 * Math.tan((camera.fov * PI) / 360));
  const horizontal = d * Math.cos(tilt);
  camera.position.set(
    horizontal * Math.sin(angle),
    height + d * Math.sin(tilt),
    z - horizontal * Math.cos(angle)
  );
  camera.lookAt(0, height, z);
}
// Render the selector portraits once. No external thumbnails or network requests.
renderer.setSize(144, 144, false);
people.forEach((a, i) => {
  const button = document.createElement('button'),
    thumb = document.createElement('canvas');
  thumb.width = thumb.height = 144;
  button.setAttribute('aria-label', names[i]);
  button.title = names[i];
  button.append(thumb);
  $('#cast').append(button);
  button.onclick = () => choose(i, action === 3 ? 0 : action);
  a.root.visible = true;
  orbit(0.25, 0.017, 1.63 * a.root.scale.y, 0.387 * a.root.scale.y, -0.035);
  renderer.render(scene, camera);
  thumb.getContext('2d').drawImage(stage, 0, 0);
  a.root.visible = false;
});
let selected = 0,
  action = 0,
  fleet,
  view = 0,
  time = 0,
  paused = matchMedia('(prefers-reduced-motion:reduce)').matches,
  spinning = false;
let yaw = 0.58,
  pitch = 0.078,
  zoom = 1,
  near = 1,
  goal = 1,
  targetYaw = yaw,
  targetPitch = pitch,
  aspectScale = 1;
function layout() {
  const w = innerWidth,
    h = innerHeight;
  const wide = h <= 560 && w > h,
    small = w <= 710 && !wide;
  const top = small ? 136 : wide ? 20 : 46,
    bottom = small ? 145 : wide ? 64 : 105;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3100000 / (w * h))));
  renderer.setSize(w, h, false);
  aspectScale = h / Math.max(h * 0.49, h - top - bottom);
  camera.setViewOffset(w, h, 0, (bottom - top) / 2, w, h);
  camera.updateProjectionMatrix();
}
function auto(value) {
  spinning = value;
  $('#spin').setAttribute('aria-pressed', String(spinning));
}
function setPause(value) {
  paused = value;
  const b = $('#pause');
  b.setAttribute('aria-pressed', String(paused));
  b.setAttribute('aria-label', (b.title = paused ? '繼續動作' : '暫停動作'));
  b.children[0].classList.toggle('hidden', paused);
  b.children[1].classList.toggle('hidden', !paused);
}
function frame(i) {
  auto(false);
  view = i;
  goal = i === 0 ? 1 : 0;
  zoom = 1;
  targetYaw = i === 2 ? PI - 0.28 : i === 0 ? 0.58 : action === 2 ? -1.13 : action === 3 ? 0.94 : -0.22;
  targetPitch = i === 0 ? 0.078 : 0.072;
  mark('#views', view);
}
function choose(i, k) {
  if (k === 3) {
    i = 0;
    if (!fleet) {
      fleet = createFleet(scene);
      scene.add(fleet.root);
      fleet.select('scooter');
      fleet.wear();
    }
    fleet.move(0, 0, 0, true);
  }
  if (fleet) fleet.root.visible = k === 3;
  people.forEach((p, n) => {
    p.root.visible = n === i && k !== 3;
  });
  if (action !== k) {
    action = k;
    frame(k === 0 ? 0 : 1);
    if (k !== 0) setPause(false);
    else if (paused) people[i].pose(0.65, 0, 0, time);
  }
  if (paused && selected !== i && k < 3) people[i].pose(0.46, motion[k], 0, time);
  selected = i;
  $('h1').textContent = names[i];
  $('#number').textContent = '角色　0' + (i + 1) + ' / 04';
  mark('#cast', i);
  mark('#actions', k);
}
buttons('#views').forEach((b, k) => (b.onclick = () => frame(k)));
buttons('#actions').forEach((b, k) => (b.onclick = () => choose(selected, k)));
$('#spin').onclick = () => auto(!spinning);
$('#pause').onclick = () => setPause(!paused);
const fingers = new Map();
function gap() {
  const [a, b] = fingers.values();
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}
function adjust(x, y, scale = 1) {
  auto(false);
  targetYaw += x;
  targetPitch = clamp(targetPitch + y, -0.43, 0.65);
  zoom = clamp(zoom * scale, 0.64, 1.45);
}
stage.onpointerdown = (e) => {
  stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, e);
};
stage.onpointermove = (e) => {
  const p = fingers.get(e.pointerId);
  if (!p) return;
  const before = fingers.size === 2 ? gap() : 0;
  fingers.set(e.pointerId, e);
  if (before) adjust(0, 0, before / Math.max(gap(), 1));
  else adjust((e.clientX - p.clientX) * 0.011, (e.clientY - p.clientY) * -0.005);
};
stage.onlostpointercapture = stage.onpointercancel = stage.onpointerup = (e) => fingers.delete(e.pointerId);
stage.onwheel = (e) => {
  e.preventDefault();
  adjust(0, 0, Math.exp(e.deltaY * 0.001));
};
stage.ondblclick = () => frame(view === 0 ? 1 : 0);
window.addEventListener('keydown', (e) => {
  const delta = {
    ArrowLeft: [-0.24, 0],
    ArrowRight: [0.24, 0],
    ArrowUp: [0, 0.07],
    ArrowDown: [0, -0.07],
    '+': [0, 0, 0.9],
    '=': [0, 0, 0.9],
    '-': [0, 0, 1.1],
  }[e.key];
  if (delta) {
    adjust(...delta);
    e.preventDefault();
  }
  if (e.code === 'Space' && !e.target.closest('button,a')) {
    e.preventDefault();
    setPause(!paused);
  }
});
function render(dt) {
  const actor = people[selected],
    riding = action === 3;
  const s = actor.root.scale.y;
  if (!paused) {
    time += dt;
    if (riding) fleet.move(dt, 6, Math.sin(time * 0.84) * 0.142, true);
    else actor.pose(dt, motion[action], 0, time);
  }
  if (spinning) targetYaw += dt * 0.58;
  const factor = 1 - Math.exp(-dt * 12);
  yaw += Math.atan2(Math.sin(targetYaw - yaw), Math.cos(targetYaw - yaw)) * factor;
  pitch += (targetPitch - pitch) * factor;
  near += (goal - near) * factor;
  const full = Math.max(1.999, (riding ? 2.05 : action === 2 ? 1.47 : 0.86) / (camera.aspect * aspectScale));
  const close = riding ? 0.821 : 0.735;
  const span = (full + (close - full) * near) * s * zoom * aspectScale;
  const height =
    0.901 + ((riding ? 0.512 : action === 2 ? 0.554 : 0.621) + 0.31 * Math.max(0, 1 - zoom)) * near;
  orbit(yaw, pitch, height * s, span, (riding ? -0.115 : action === 2 ? -0.125 : -0.043) * near);
  renderer.render(scene, camera);
}
function start() {
  choose(0, 0);
  setPause(paused);
  layout();
  window.addEventListener('resize', layout);
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    render(clamp((now - last) * 0.001, 0, 0.065));
    last = now;
  });
}
start();
