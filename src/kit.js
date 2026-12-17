import * as T from 'three';
export { T };
export const PI = Math.PI,
  TAU = PI * 2,
  V = (...a) => new T.Vector3(...a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let seed = 1919;
// Local detail passes must not shift the seeded buildings and planting elsewhere.
export function withSeed(value, build) {
  const previous = seed;
  seed = value;
  try {
    return build();
  } finally {
    seed = previous;
  }
}
export const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
export const rand = (a, b) => a + (b - a) * random(),
  pick = (a) => a[Math.floor(random() * a.length)];
export function group(parent, x = 0, y = 0, z = 0, rot = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent?.add(g);
  return g;
}
// Keep export textures at authoring resolution. For gameplay, budget by area so long text signs stay legible.
const forModel = typeof __MODEL__ !== 'undefined' && __MODEL__;
export const compact =
  !forModel && (navigator.deviceMemory <= 4 || matchMedia('(pointer:coarse)').matches || innerWidth <= 650);
export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  let pixels = c;
  const maxArea = compact ? 65536 : 207360;
  if (!forModel && w * h > maxArea) {
    const scale = Math.sqrt(maxArea / (w * h));
    pixels = document.createElement('canvas');
    pixels.width = Math.max(1, Math.round(w * scale));
    pixels.height = Math.max(1, Math.round(h * scale));
    const ctx = pixels.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, pixels.width, pixels.height);
    c.width = c.height = 1;
  }
  const t = new T.CanvasTexture(pixels);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = compact ? 4 : 8;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function mat(col, opt = {}) {
  return new T.MeshLambertMaterial({ color: col, ...opt });
}
const colors = new Map();
export function material(c) {
  if (c.isMaterial) return c;
  if (!colors.has(c)) colors.set(c, mat(c));
  return colors.get(c);
}
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  shapes = new Map();
function shape(k, create) {
  if (!shapes.has(k)) shapes.set(k, create());
  return shapes.get(k);
}
export function mesh(g, geo, c, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1) {
  const o = new T.Mesh(geo, material(c));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
}
export function box(g, x, y, z, w, h, d, c, rot = 0) {
  const o = mesh(g, cube, c, x, y, z, w, h, d);
  o.rotation.y = rot;
  return o;
}
export function panel(g, x, y, z, w, h, c, rot = 0) {
  const o = mesh(g, plane, c, x, y, z, w, h, 1);
  o.rotation.y = rot;
  o.castShadow = false;
  return o;
}
export function flat(g, x, y, z, w, d, c, rot = 0) {
  const o = panel(g, x, y, z, w, d, c);
  o.rotation.order = 'YXZ';
  o.rotation.x = -PI / 2;
  o.rotation.y = rot;
  return o;
}
export function cyl(g, x, y, z, rt, rb, h, c, n = 10) {
  const ratio = rt / rb;
  return mesh(
    g,
    shape('c' + n + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n)),
    c,
    x,
    y,
    z,
    rb,
    h,
    rb
  );
}
export function beam(g, a, b, r, c, rt = r, n = 8) {
  const delta = V().subVectors(b, a),
    m = a.clone().lerp(b, 0.5);
  const o = cyl(g, m.x, m.y, m.z, rt, r, delta.length(), c, n);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), delta.normalize());
  return o;
}
export function ball(g, x, y, z, w, h, d, c, n = 10) {
  return mesh(
    g,
    shape('b' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.65))),
    c,
    x,
    y,
    z,
    w,
    h,
    d
  );
}
export function rock(g, x, y, z, w, h, d, c, n = 0) {
  return mesh(
    g,
    shape('i' + n, () => new T.IcosahedronGeometry(1, n)),
    c,
    x,
    y,
    z,
    w,
    h,
    d
  );
}
export function surface(g, verts, idx, c, uv = null, shading = null) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx);
  if (uv) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (shading) geo.setAttribute('color', new T.Float32BufferAttribute(shading, 3));
  geo.computeVertexNormals();
  return mesh(g, geo, c);
}
export function ring(g, x, y, z, r, width, c, n = 56) {
  const geo = new T.RingGeometry(r - width, r, n);
  const o = mesh(g, geo, c, x, y, z);
  o.rotation.x = -PI / 2;
  o.castShadow = false;
  return o;
}
// Bake static parts together while preserving material maps and local coordinates.
const solid = mat(0xffffff, { vertexColors: true });
export function bake(g, spatial = false) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    buckets = new Map(),
    transform = new T.Matrix4();
  for (const obj of g.children.slice()) {
    obj.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material,
        shaded =
          !m.map &&
          !m.envMap &&
          !m.transparent &&
          m.isMeshLambertMaterial &&
          !m.emissive.getHex() &&
          m.side === T.FrontSide;
      transform.multiplyMatrices(inv, o.matrixWorld);
      const [x, z] = [transform.elements[12], transform.elements[14]];
      const id = [
        shaded ? 's' : m.id,
        o.castShadow,
        spatial && Math.round(x / 45),
        spatial && Math.round(z / 45),
      ].join('/');
      if (!buckets.has(id))
        buckets.set(id, { list: [], material: shaded ? solid : m, count: 0, nidx: 0, casts: o.castShadow });
      const b = buckets.get(id),
        geo = o.geometry;
      b.list.push([geo, transform.clone(), m.color]);
      b.count += geo.attributes.position.count;
      b.nidx += geo.index?.count ?? geo.attributes.position.count;
    });
  }
  g.clear();
  const v = V(),
    normalMatrix = new T.Matrix3();
  for (const { list, material: mt, count, nidx, casts } of buckets.values()) {
    const pos = new Float32Array(count * 3),
      nor = new Float32Array(count * 3);
    const col = mt.vertexColors ? new Float32Array(count * 3) : null,
      uv = mt.map ? new Float32Array(count * 2) : null;
    const indices = count > 65535 ? new Uint32Array(nidx) : new Uint16Array(nidx);
    let at = 0,
      ind = 0;
    for (const [geo, m, tint] of list) {
      const a = geo.attributes;
      normalMatrix.getNormalMatrix(m);
      if (uv && a.uv) uv.set(a.uv.array, 2 * at);
      for (let i = 0; i < a.position.count; i++) {
        const k = (i + at) * 3;
        v.fromBufferAttribute(a.position, i).applyMatrix4(m).toArray(pos, k);
        v.fromBufferAttribute(a.normal, i).applyNormalMatrix(normalMatrix).toArray(nor, k);
        if (col) {
          if (a.color) {
            col[k] = a.color.getX(i) * tint.r;
            col[k + 1] = a.color.getY(i) * tint.g;
            col[k + 2] = a.color.getZ(i) * tint.b;
          } else tint.toArray(col, k);
        }
      }
      if (geo.index) {
        for (const n of geo.index.array) indices[ind++] = at + n;
      } else for (let i = 0; i < a.position.count; i++) indices[ind++] = at + i;
      at += a.position.count;
    }
    // glTF vertex colours are linear factors limited to the unit interval.
    if (col) for (let i = 0; i < col.length; i++) col[i] = clamp(col[i], 0, 1);
    const geom = new T.BufferGeometry();
    for (const [name, arr, size] of [
      ['position', pos, 3],
      ['normal', nor, 3],
      ['color', col, 3],
      ['uv', uv, 2],
    ])
      if (arr) geom.setAttribute(name, new T.BufferAttribute(arr, size));
    geom.setIndex(new T.BufferAttribute(indices, 1));
    geom.computeBoundingSphere();
    const ob = mesh(g, geom, mt);
    ob.castShadow = casts;
    ob.receiveShadow = !mt.transparent || mt.alphaTest > 0;
  }
  return g;
}
export const font = '"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
export function label(text, bg, fg, ratio = 5, opt = {}) {
  const w = opt.width || 1024,
    h = Math.round(w / ratio);
  const t = canvas(w, h, (ctx) => {
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }
    const { family = font, weight = 800, scale = 0.68, sub, spaced = false } = opt;
    ctx.fillStyle = fg;
    ctx.font = weight + ' ' + Math.round(h * scale) + 'px ' + family;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (opt.shadow) {
      ctx.shadowColor = '#150c09';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 5;
    }
    if (spaced) {
      const p = (w * 0.91) / text.length;
      [...text].forEach((t, i) =>
        ctx.fillText(t, w * 0.045 + p * (i + 0.5), h * (sub ? 0.39 : 0.53), p * 0.96)
      );
    } else ctx.fillText(text, w * 0.5, h * (sub ? 0.39 : 0.53), w * 0.93);
    if (sub) {
      ctx.font = 'bold ' + h * 0.16 + 'px Arial';
      ctx.fillText(sub, w / 2, h * 0.82, w * 0.88);
    }
  });
  return mat(0xffffff, {
    map: t,
    transparent: !bg,
    alphaTest: bg ? 0 : 0.15,
    emissive: 0xffffff,
    emissiveMap: t,
    emissiveIntensity: opt.glow ?? 0.14,
  });
}
const ao = canvas(128, 128, (ctx) => {
  const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(19,19,29,0.80)');
  gr.addColorStop(0.47, 'rgba(19,19,29,0.55)');
  gr.addColorStop(0.77, 'rgba(26,24,37,0.17)');
  gr.addColorStop(1, 'rgba(26,24,37,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
});
const shadows = {};
export function blob(g, x, z, w, d, strength = 0.65, y = 0.06) {
  shadows[strength] ??= new T.MeshBasicMaterial({
    map: ao,
    transparent: true,
    opacity: strength,
    depthWrite: false,
  });
  return flat(g, x, y, z, w, d, shadows[strength]);
}
export function grain(ctx, w, h, strength) {
  const pix = ctx.getImageData(0, 0, w, h),
    a = pix.data;
  for (let i = 0; i < a.length; i += 4) {
    const s = (random() + random() - 1) * strength;
    a[i] += s;
    a[i + 1] += s;
    a[i + 2] += s;
  }
  ctx.putImageData(pix, 0, 0);
}
export function tile(base, lines, cols, rows, noise = 16, stagger = false) {
  return canvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    if (cols) {
      for (let j = 0; j < rows; j++)
        for (let i = -1; i < cols; i++) {
          const x = ((i + (stagger && j % 2 ? 0.5 : 0)) * w) / cols,
            y = (j * h) / rows;
          ctx.fillStyle = random() < 0.5 ? '#0000000a' : '#ffffff10';
          ctx.fillRect(x, y, w / cols, h / rows);
          ctx.fillStyle = lines;
          ctx.fillRect(x, y, w / cols, 1.8);
          ctx.fillRect(x, y, 1.8, h / rows);
          ctx.fillStyle = '#ffffff38';
          ctx.fillRect(x, y + 2, w / cols, 1);
        }
    }
    grain(ctx, w, h, noise);
  });
}
export function mapped(texture, rx = 1, ry = 1, c = 0xffffff) {
  const map = texture.clone();
  map.repeat.set(rx, ry);
  map.needsUpdate = true;
  return mat(c, { map });
}
