import { shopLighting } from './shopfronts.js';
import { T, PI, V, mat, canvas, random, clamp, compact } from './kit.js';
import { lights, litGlass } from './scenery.js';
import { windowLighting } from './architecture.js';
import { lightsCar, finishCar } from './actors.js';

// Soft cloud layers sampled on a shallow sky dome. Colours are mixed in display space.
function skyDome() {
  const data = new Uint8Array(256 * 256);
  for (let i = 0; i < data.length; i++) data[i] = Math.floor(random() * 256);
  const noise = new T.DataTexture(data, 256, 256, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = noise.minFilter = T.LinearFilter;
  noise.needsUpdate = true;
  const m = new T.ShaderMaterial({
    uniforms: { map: { value: noise }, mode: { value: 0 }, seconds: { value: 0 } },
    depthWrite: false,
    side: T.BackSide,
    vertexShader: `varying vec3 ray;
  void main(){
   ray=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   gl_Position.z=gl_Position.w;
  }`,
    fragmentShader: `uniform sampler2D map;
  uniform float mode;
  uniform float seconds;
  varying vec3 ray;
  float noise(vec2 p){
   vec2 f=fract(p);
   return texture2D(map,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
  }
  float fbm(vec2 p){
   mat2 rot=mat2(1.69,1.21,-1.21,1.69);
   return .53*noise(p)+.245*noise(p=rot*p)+.125*noise(p=rot*p)+.065*noise(p=rot*p)+.035*noise(rot*p);
  }
  void main(){
   vec3 rayN=normalize(ray);
   float y=max(rayN.y,0.);
   vec3 sun=normalize(vec3(-.64,mode==1.?.27:.59,.44));
   float sunDot=max(dot(sun,rayN),0.);
   vec3 hr=vec3(1.,.942,.8),top=vec3(.065,.375,.794),low=vec3(.35,.727,.974);
   vec3 lit=vec3(1.,.992,.954),shade=vec3(.731,.817,.923);
   if(mode==1.){hr=vec3(1.,.658,.394);top=vec3(.16,.19,.49);low=vec3(.944,.481,.48);lit=vec3(1.,.818,.575);shade=vec3(.612,.361,.46);}
   if(mode==2.){hr=vec3(.264,.279,.44);top=vec3(.016,.049,.147);low=vec3(.1,.172,.348);lit=vec3(.274,.319,.504);shade=vec3(.159,.191,.315);}
   vec3 sky=mix(mix(hr,low,smoothstep(.0,.23,y)),top,smoothstep(.05,.6,y));
   vec2 p=rayN.xz/max(.085,y+.067)*2.85+vec2(52.+seconds*.018,17.);
   float f=fbm(p+fbm(p*1.4)*.61);
   float cloud=smoothstep(.525,.704,f)*smoothstep(.015,.14,y)*(.99-.57*y);
   sky=mix(sky,mix(shade,lit,smoothstep(.533,.741,f)),cloud);
   if(mode!=2.)sky+=vec3(1.,.61,.36)*(.32*pow(sunDot,9.)+.51*pow(sunDot,140.)+smoothstep(.9992,.9996,sunDot));
   else sky+=vec3(smoothstep(.994,.999,noise(floor(rayN.xy*529.)))*y);
   gl_FragColor=vec4(sky,1.);
  }`,
  });
  const sky = new T.Mesh(new T.SphereGeometry(423, 40, 24), m);
  sky.frustumCulled = false;
  sky.renderOrder = 1000;
  return sky;
}
export function makeScene(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !compact,
    alpha: false,
    powerPreference: compact ? 'default' : 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(59, 1, 0.156, 540);
  const sun = new T.DirectionalLight(0xffedca, 2.23);
  sun.castShadow = true;
  const size = compact ? 1024 : 2048;
  sun.shadow.mapSize.set(size, size);
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 0.5, far: 260 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.032;
  sun.shadow.bias = -0.000088;
  sun.shadow.radius = 2.1;
  const hemi = new T.HemisphereLight(0xfffaff, 0xfbd5bd, 1.51);
  const fill = new T.DirectionalLight(0x9cc9ff, 0.63);
  fill.position.set(5, 5, -4);
  const sky = skyDome();
  scene.add(sun, sun.target, hemi, fill, sky);
  scene.fog = new T.FogExp2(0xffebdc, 0.0067);
  let scale = 1;
  const direction = V();
  function lighting(n) {
    sky.material.uniforms.mode.value = n;
    const settings = [
      [0xfff0d8, 2.68, 0xe1efff, 0xe9d4c9, 1.24, 0xe3effb, 0.00388, [-83, 99, 51]],
      [0xffb477, 2.79, 0xe3c8f5, 0xf6ac83, 1.19, 0xfeb793, 0.00558, [-94, 39, 49]],
      [0xa8caff, 0.69, 0xa0b6ff, 0x9282bf, 0.57, 0x424964, 0.0091, [65, 105, -28]],
    ][n];
    const [s, si, h, g, hi, f, d, v] = settings;
    sun.color.set(s);
    sun.intensity = si;
    hemi.color.set(h);
    hemi.groundColor.set(g);
    hemi.intensity = hi;
    fill.intensity = [0.419, 0.39, 0.14][n];
    scene.fog.color.set(f);
    scene.fog.density = d;
    direction.set(...v);
    lights.emissiveIntensity = [0.12, 0.7, 1.75][n];
    lightsCar.emissiveIntensity = [0.32, 0.8, 2][n];
    litGlass.emissiveIntensity = [0, 0.04, 0.39][n];
    windowLighting(n);
    shopLighting(n);
    finishCar(n);
  }
  lighting(0);
  function resize() {
    const w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight);
    const pixels = compact ? 1100000 : 2400000;
    const ratio = Math.min(devicePixelRatio || 1, compact ? 1.32 : 1.55, Math.sqrt(pixels / (w * h))) * scale;
    renderer.setDrawingBufferSize(w, h, ratio);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  let pending = 0;
  window.addEventListener('resize', () => {
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        resize();
      });
  });
  function planMode(on) {
    sky.visible = !on;
    scene.background = on ? new T.Color(0xcbdade) : null;
    const r = on ? 292 : 56;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: on ? 790 : 260 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = on ? 0.118 : 0.032;
    sun.shadow.bias = on ? -0.0002 : -0.000088;
    camera.far = on ? 1350 : 540;
    camera.near = on ? 0.76 : 0.156;
    camera.updateProjectionMatrix();
  }
  function draw(time, x, z) {
    sun.target.position.set(Math.round(x / 2) * 2, 0, Math.round(z / 2) * 2);
    sun.position.copy(sun.target.position).addScaledVector(direction, sky.visible ? 1 : 3);
    sky.position.copy(camera.position);
    sky.material.uniforms.seconds.value = time;
    renderer.render(scene, camera);
  }
  return {
    renderer,
    scene,
    camera,
    lighting,
    draw,
    planMode,
    setScale: (n) => {
      scale = n;
      renderer.shadowMap.enabled = n >= 0.85;
      if (n < 0.85) {
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      resize();
    },
  };
}
