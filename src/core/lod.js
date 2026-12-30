// Lighter copies of the world for the distance. Corners that would land on the same few pixels are joined into one, and every
// triangle that collapses is dropped. The copies share the original points, so they cost almost no extra memory.
import * as THREE from 'three';

const TAB = new Map();
function joined(g, cell) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length / 3, b = g.boundingBox.min, s = g.boundingBox.max, q = 1 / cell;
  const ny = Math.ceil((s.y - b.y) * q) + 1, nz = Math.ceil((s.z - b.z) * q) + 1; let cap = 1; while (cap < n * 2) cap <<= 1;
  let T = TAB.get(cap); if (!T) TAB.set(cap, (T = [new Float64Array(cap), new Int32Array(cap)])); const [K, V] = T; K.fill(-1); const R = new Uint32Array(n);
  for (let i = 0, k = 0; i < n; i++, k += 3) {
    const x = N[k], y = N[k + 1], z = N[k + 2], ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), side = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; // points facing different ways stay apart, so thin columns survive as slim boxes
    const key = ((((P[k] - b.x) * q | 0) * ny + ((P[k + 1] - b.y) * q | 0)) * nz + ((P[k + 2] - b.z) * q | 0)) * 6 + side; let h = (Math.imul(key | 0, 0x9e3779b1) >>> 0) & (cap - 1);
    while (K[h] !== -1 && K[h] !== key) h = (h + 1) & (cap - 1); if (K[h] === -1) { K[h] = key; V[h] = i; } R[i] = V[h];
  }
  const O = new Uint32Array(I.length); let m = 0; for (let i = 0; i < I.length; i += 3) { const a = R[I[i]], c = R[I[i + 1]], d = R[I[i + 2]]; if (a !== c && c !== d && a !== d) { O[m++] = a; O[m++] = c; O[m++] = d; } }
  return O.slice(0, m);
}
// The small cities of the overview, once more simplified, for whoever walks far away from them
export function lightModel(group, cell) { const L = []; group.traverse((m) => { const g = m.isMesh && m.geometry; if (!g?.index || !g.attributes.normal || g.index.count < 1500) return; if (!g.boundingBox) g.computeBoundingBox(); const I = joined(g, cell); if (!I.length || I.length > g.index.count * 0.8) return; const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(I, 1)); h.boundingBox = g.boundingBox; h.boundingSphere = g.boundingSphere; m.userData.lod = [g, h]; /* so that both are given back with the world */ L.push([m, g, h]); }); TAB.clear(); let low = false; return (on) => { if (on === low) return; low = on; for (const [m, g, h] of L) m.geometry = on ? h : g; }; }
export const NEAR = 62, FAR = 135;
// coarse: names of zones that are only seen from far away and may be simplified more
// rough: [names, [cell near, cell far]] for large natural shapes such as rock, which lose nothing when simplified more
export function addLods(meshes, coarse = null, rough = []) {
  for (const m of meshes) {
    const g = m.geometry, n = g.index.count; if (n < 1500 || !g.attributes.normal) continue; if (!g.boundingSphere) g.computeBoundingSphere();
    const L = [g]; for (const cell of rough.find(([re]) => re.test(m.name))?.[1] || (coarse?.test(m.name) ? [0.34, 0.95] : [0.22, 0.55])) { const I = joined(g, cell), last = L[L.length - 1]; if (I.length > last.index.count * 0.8 || !I.length) { L.push(last); continue; } const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(I, 1)); h.boundingBox = g.boundingBox; h.boundingSphere = g.boundingSphere; L.push(h); }
    if (L[2] !== g) m.userData.lod = L;
  }
  TAB.clear();
}
export function pickLods(meshes, p, k = 1) { for (const m of meshes) { const s = m.geometry.boundingSphere, d = s.center.distanceTo(p) - s.radius; m.geometry = m.userData.lod[d > FAR * k ? 2 : d > NEAR * k ? 1 : 0]; } }

// A model that is only ever seen from afar: simplify it once, then join it into one object per material. The detailed points are dropped.
export function distant(meshes, parent, { cell = 0.2, leaves = 0.6 } = {}) {
  const G = new Map(); for (const m of meshes) { const k = m.material.uuid + (m.geometry.attributes.color ? 'c' : ''); if (!G.has(k)) G.set(k, []); G.get(k).push(m); }
  for (const L of G.values()) {
    const I = [], parts = [], names = Object.keys(L[0].geometry.attributes); let base = 0;
    for (const m of L) {
      const g = m.geometry; g.computeBoundingBox(); const leafy = /\|(leaf\w*|pink|bloom\w+)#/.test(m.name), all = g.index.array, ix = leafy ? all.subarray(0, Math.floor((all.length / 6) * leaves) * 6) : joined(g, cell), R = new Int32Array(g.attributes.position.count).fill(-1), keep = [];
      for (let i = 0; i < ix.length; i++) { let v = R[ix[i]]; if (v < 0) { v = R[ix[i]] = keep.length; keep.push(ix[i]); } I.push(base + v); } base += keep.length; parts.push([g, keep]);
    }
    if (I.length) {
      const h = new THREE.BufferGeometry(); for (const a of names) { const s = L[0].geometry.attributes[a], w = s.itemSize, T = new s.array.constructor(base * w); let o = 0; for (const [g, keep] of parts) { const A = g.attributes[a].array; for (const v of keep) for (let q = 0; q < w; q++) T[o++] = A[v * w + q]; } h.setAttribute(a, new THREE.BufferAttribute(T, w)); }
      h.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); h.computeBoundingSphere(); const m = new THREE.Mesh(h, L[0].material); m.name = L[0].name; m.castShadow = L[0].castShadow; m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = L[0].renderOrder; parent.add(m);
    }
    for (const m of L) { m.removeFromParent(); m.geometry.dispose(); }
  }
  TAB.clear();
}

// A whole district seen from far away becomes a handful of objects, one per material, built from the lightest copies.
// The graphics card is told about each object separately, so fewer objects matters even more than fewer triangles.
// vast: [distance, cell]: beyond that distance the merged objects are drawn with corners joined once more (for a world much larger than the others)
export function addDistricts(meshes, parent, districtOf, vast = null) {
  const D = new Map(), c = new THREE.Vector3(), out = [];
  for (const m of meshes) {
    if (m.userData.far || !m.visible) continue; let id = districtOf(m.geometry.boundingBox.getCenter(c), m.name); if (id == null) continue; const tag = m.userData.tag || ''; id += tag;
    let d = D.get(id); if (!d) D.set(id, (d = { id, tag, box: new THREE.Box3(), near: [], fine: [], far: [], G: new Map() })); d.box.union(m.geometry.boundingBox); d.near.push(m);
    const k = m.material.uuid + m.castShadow + (m.geometry.attributes.color ? 'c' : ''); if (!d.G.has(k)) d.G.set(k, []); d.G.get(k).push(m);
  }
  for (const d of D.values()) {
    for (const L of d.G.values()) {
      if (L.length < 2) { d.near.splice(d.near.indexOf(L[0]), 1); continue; }
      const P = [], names = Object.keys(L[0].geometry.attributes), I = []; let base = 0, total = 0;
      for (const m of L) { const g = (m.userData.lod || [0, 0, m.geometry])[2], ix = g.index.array, n = g.attributes.position.count, R = new Int32Array(n).fill(-1), keep = []; for (let i = 0; i < ix.length; i++) { let v = R[ix[i]]; if (v < 0) { v = R[ix[i]] = keep.length; keep.push(ix[i]); } I.push(base + v); } base += keep.length; P.push([g, keep]); total += ix.length; }
      if (!total) continue; const h = new THREE.BufferGeometry();
      for (const a of names) { const s = L[0].geometry.attributes[a], w = s.itemSize, T = new s.array.constructor(base * w); let o = 0; for (const [g, keep] of P) { const A = g.attributes[a].array; for (const v of keep) for (let q = 0; q < w; q++) T[o++] = A[v * w + q]; } h.setAttribute(a, new THREE.BufferAttribute(T, w, s.normalized)); }
      h.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); h.computeBoundingBox(); h.computeBoundingSphere();
      const m = new THREE.Mesh(h, L[0].material); m.name = L[0].name; m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = L[0].renderOrder; m.userData.whole = true; m.userData.tag = d.tag; parent.add(m); d.far.push(m); out.push(m);
      if (vast && h.attributes.normal && total > 6000) { const I2 = joined(h, vast[1]); if (I2.length && I2.length < total * 0.75) { const q = new THREE.BufferGeometry(); for (const k in h.attributes) q.setAttribute(k, h.attributes[k]); q.setIndex(new THREE.BufferAttribute(I2, 1)); q.boundingBox = h.boundingBox; q.boundingSphere = h.boundingSphere; m.userData.vast = [h, q]; d.vast = vast[0]; } }
    }
    delete d.G;
  }
  TAB.clear(); return { list: [...D.values()], meshes: out };
}
export function pickDistricts(list, p, k = 1, vast = true) { for (const d of list) { const l = d.box.distanceToPoint(p), far = l > 82 * k; if (d.vast) { const v = vast && l > d.vast * k; if (d.isVast !== v) { d.isVast = v; for (const m of d.far) if (m.userData.vast) m.geometry = m.userData.vast[v ? 1 : 0]; } } if (d.isFar === far) continue; d.isFar = far; for (const m of d.near) m.visible = !far; for (const m of d.far) m.visible = far; } }
