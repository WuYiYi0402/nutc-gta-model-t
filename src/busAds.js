// The JPGs are inlined in the standalone game by tools/build.mjs. Both coaches
// share one texture per layout. Nothing is downloaded when a bus enters view.
import { T, PI, panel, box } from './kit.js';
import { rearDoor } from './busLayout.js';
import street from './bus-ad/street.jpg';
import curb from './bus-ad/curb.jpg';
import rear from './bus-ad/rear.jpg';

const pending = [];
const images = {};
// One decoded image per layout. Crops for the window film reuse the same pixels.
function texture(layout, url, crop = [1, 0, 1, 0]) {
  const image = (images[layout] ??= Object.assign(new Image(), { src: url }));
  const map = new T.Texture(image);
  map.name = 'NUTC route 6 – ' + layout;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  map.repeat.set(crop[0], crop[2]);
  map.offset.set(crop[1], crop[3]);
  pending.push(
    image.decode().then(() => {
      map.needsUpdate = true;
    })
  );
  return map;
}
function print(layout, url) {
  const map = texture(layout, url);
  return new T.MeshStandardMaterial({ name: map.name, map, roughness: 0.74, metalness: 0 });
}
const artwork = { street: print('street', street), curb: print('curb', curb), rear: print('rear', rear) };
// The exporter must wait for decoded pixels before embedding its glTF textures.
export const busArtworkReady = Promise.all(pending);

// Perforated one-way vision film. About 40 % of the vinyl is punched out, so the print
// reads from the street while passengers see out through a dark dot screen.
const pitch = 0.016;
function holes(ink) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = ink;
  g.fillRect(0, 0, 32, 32);
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(16, 16, 12.8, 0, PI * 2);
  g.fill();
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const outside = holes('#fff'),
  inside = holes('#0b0d10');
inside.colorSpace = T.SRGBColorSpace;
function film(g, x, y, z, w, h, layout, url, rotation, crop) {
  const map = texture(layout + ' window film', url, crop);
  const alphaMap = outside.clone();
  alphaMap.repeat.set(w / pitch, h / pitch);
  const print = new T.MeshStandardMaterial({
    name: map.name,
    map,
    alphaMap,
    transparent: true,
    depthWrite: false,
    roughness: 0.5,
    metalness: 0,
  });
  const screen = inside.clone();
  screen.repeat.copy(alphaMap.repeat);
  const back = new T.MeshBasicMaterial({
    map: screen,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    side: T.BackSide,
  });
  for (const m of [print, back]) panel(g, x, y, z, w, h, m, rotation);
}
// Fit artwork of aspect `art` to a w x h area without stretching: crop the long side.
function cover(art, w, h) {
  const k = w / h;
  return k < art ? [k / art, (1 - k / art) / 2, 1, 0] : [1, 0, art / k, (1 - art / k) / 2];
}

export function exteriorAds(b) {
  // Coach coordinates. The negative-Z side has a sliding rear door. Leave
  // clearance for the full open leaf as well as the front wheel arch.
  const height = 0.675;
  panel(b, 0.32, 0.779, 1.244, 6.6 * height, height, artwork.street);
  // Between the front wheel arch and the middle door.
  panel(b, -0.69, 0.75, -1.244, 4.2 * 0.62, 0.62, artwork.curb, PI);
  panel(b, 5.957, 1.947, 0, 2.112, 1.188, artwork.rear, PI / 2);
  // See-through film over the side glass. The driver's window and both door leaves stay clear.
  const y = 1.955,
    h = 1.44,
    z = 1.2525;
  const span = (g, a, d, layout, url, side, art) =>
    film(g, (a + d) / 2, y, side * z, d - a, h, layout, url, side < 0 ? PI : 0, cover(art, d - a, h));
  span(b, -3.875, 5.69, 'street', street, 1, 6.6);
  span(b, -3.875, rearDoor - 0.641, 'curb', curb, -1, 4.2);
  span(b, rearDoor + 0.642, 5.69, 'rear', rear, -1, 16 / 9);
}

export function cabinAd(b) {
  // On the rear bulkhead above the last row.
  box(b, 5.64, 2.36, 0, 0.1, 0.4, 1.678, 0x19242e);
  panel(b, 5.586, 2.36, 0, 1.638, 0.37, artwork.curb, -PI / 2);
}
