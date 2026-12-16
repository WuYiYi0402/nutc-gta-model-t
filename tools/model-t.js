import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { T } from '../src/kit.js';
import { busArtworkReady } from '../src/busAds.js';
import { cityBus } from '../src/cityBus.js';
import { modelT } from '../src/coachBody.js';

// Export the same static vehicle, cabin and occupants as the game. The GLB
// keeps the four hubs and door leaves separate for inspection or animation.
async function exportBus() {
  await busArtworkReady;
  const bus = cityBus(new T.Scene(), 1);
  bus.move({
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
  });
  const root = bus.root;
  root.rotation.y = 0;
  root.userData = {
    dimensionsMetres: modelT,
    description: 'Taichung Model T. Stylized static game vehicle with a simulated route and licence plate.',
  };
  bus.body.name = 'Body and cabin';
  for (const part of root.children.slice()) {
    if (part.isMesh)
      root.remove(part); // ground contact shadows belong to the road
    else if (part !== bus.body) part.name += part.position.z < 0 ? ' curb' : ' driver';
  }
  const discard = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    // The game uses two translucent passes for glass. Use a single two-sided
    // surface in glTF so viewers without per-face lighting don't stack them.
    if (o.material.side === T.BackSide && o.material.transparent) discard.push(o);
    if (o.material.isMeshPhongMaterial) {
      const m = o.material;
      o.material = new T.MeshStandardMaterial({
        color: m.color,
        map: m.map,
        transparent: m.transparent,
        opacity: m.opacity,
        alphaTest: m.alphaTest,
        side: m.transparent ? T.DoubleSide : m.side,
        roughness: m.transparent ? 0.16 : 0.45,
        metalness: m.transparent ? 0.08 : 0.19,
      });
    }
  });
  for (const o of discard) o.removeFromParent();
  const bytes = await new GLTFExporter().parseAsync(root, { binary: true, maxTextureSize: 2048 });
  const { scene } = await new GLTFLoader().parseAsync(bytes, '');
  const panels = new Set();
  scene.traverse((o) => {
    if (!o.isMesh || !o.material.name.startsWith('NUTC route 6')) return;
    if (!o.material.map?.image?.width) throw Error('Missing embedded bus ad');
    panels.add(o.material.name);
  });
  if (panels.size !== 3) throw Error('Expected three bus ad layouts');
  console.log('Embedded ads', [...panels].join(', '));
  const size = new T.Box3().setFromObject(scene, true).getSize(new T.Vector3());
  if (Math.abs(size.x - modelT.length) > 0.06 || size.y < 3 || size.z < 2.45)
    throw Error('Unexpected vehicle bounds ' + size.toArray());
  console.log('Model T reloaded in metres', size.toArray().join(' × '));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
  a.download = 'NUTC-ModelT.glb';
  a.click();
}
exportBus().catch((e) => {
  console.error(e.stack);
  throw e;
});
