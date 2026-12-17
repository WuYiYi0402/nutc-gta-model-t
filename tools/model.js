import { floors } from '../src/plans.js';
import { bounds } from '../src/layout.js';
import { box } from '../src/kit.js';
import { makeWorld } from '../src/world.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
async function run() {
  const { root, city, ground, obtain } = makeWorld();
  for (const f of floors) if (f.i !== 1 && f.b.id !== 'zs' && !(f.b.id === 'gym' && f.i === 2)) obtain(f);
  console.log('Generated all floors');
  root.remove(city, ground);
  box(root, bounds.x, -3.28, bounds.z, bounds.w, 6.5, bounds.d, 0x6c8585).name = '校園底座';
  root.name = '國立臺中科技大學・三民校區';
  root.userData = {
    description: 'Sanmin Campus, Taichung. Stylized game environment. Dimensions are approximate.',
  };
  const file = await new GLTFExporter().parseAsync(root, { binary: true, maxTextureSize: 2048 });
  const reloaded = await new GLTFLoader().parseAsync(file, '');
  let triangles = 0,
    meshes = 0;
  reloaded.scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const geo = obj.geometry;
    geo.computeBoundingBox();
    if (!Number.isFinite(geo.boundingBox.min.x)) throw Error('Invalid mesh bounds');
    triangles +=
      ((geo.index?.count || geo.attributes.position.count) / 3) * (obj.isInstancedMesh ? obj.count : 1);
    meshes++;
  });
  console.log('Re-import validated. Meshes', meshes, 'Triangles', triangles, 'Bytes', file.byteLength);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([file], { type: 'model/gltf-binary' }));
  a.download = 'NUTC-Sanmin.glb';
  a.click();
}
run().catch((e) => {
  document.body.innerText = String(e);
  console.error(e);
});
