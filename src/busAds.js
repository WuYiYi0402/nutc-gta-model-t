// The JPGs are inlined in the standalone game by tools/build.mjs. Both coaches
// share one texture per layout. Nothing is downloaded when a bus enters view.
import { T, PI, panel, box } from './kit.js';
import street from './bus-ad/street.jpg';
import curb from './bus-ad/curb.jpg';
import rear from './bus-ad/rear.jpg';

const pending = [];
function print(layout, url) {
  const image = new Image();
  const map = new T.Texture(image);
  map.name = 'NUTC route 6 – ' + layout;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  image.src = url;
  pending.push(
    image.decode().then(() => {
      map.needsUpdate = true;
    })
  );
  return new T.MeshStandardMaterial({ name: map.name, map, roughness: 0.74, metalness: 0 });
}
const artwork = { street: print('street', street), curb: print('curb', curb), rear: print('rear', rear) };
// The exporter must wait for decoded pixels before embedding its glTF textures.
export const busArtworkReady = Promise.all(pending);

export function exteriorAds(b) {
  // Coach coordinates. The negative-Z side has a sliding rear door. Leave
  // clearance for the full open leaf as well as the front wheel arch.
  const height = 0.675;
  panel(b, 0.32, 0.779, 1.244, 6.6 * height, height, artwork.street);
  panel(b, -0.606, 0.779, -1.244, 4.2 * height, height, artwork.curb, PI);
  panel(b, 5.957, 1.947, 0, 2.112, 1.188, artwork.rear, PI / 2);
}

export function cabinAd(b) {
  // Install above the return duct, with the face of the frame flush to the hatch.
  box(b, 5.173, 2.4, 0, 0.242, 0.424, 1.678, 0x19242e);
  panel(b, 5.046, 2.4, 0, 1.638, 0.39, artwork.curb, -PI / 2);
}
