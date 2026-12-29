// Stores a finished model in one small file and reads it back. Numbers are rounded to steps too small to see from afar and saved
// as the difference to the one before, because small numbers compress well.
import * as THREE from 'three';

const ATTR = [['position', 3, 0.02], ['normal', 3, 0.04], ['uv', 2, 0.02], ['color', 3, 0.04]]; // name, numbers per point, size of a step
export function pack(meshes) { // [{ name, material, attributes, index }] -> bytes
  const data = [], put = (v) => { while (v > 127) { data.push((v & 127) | 128); v >>>= 7; } data.push(v); }, zig = (v) => put(v < 0 ? -v * 2 - 1 : v * 2);
  const head = meshes.map(({ name, material, attributes, index }) => {
    const has = ATTR.filter(([a]) => attributes[a]); let top = 0; for (const v of index) { put(top - v); if (v === top) top++; } // points are numbered in the order they are first used
    for (const [a, w, step] of has) { const A = attributes[a]; for (let q = 0; q < w; q++) for (let i = q, last = 0; i < A.length; i += w) { const v = Math.round(A[i] / step); zig(v - last); last = v; } }
    return { name, material, n: attributes.position.length / 3, m: index.length, has: has.map(([a]) => a) };
  });
  const h = new TextEncoder().encode(JSON.stringify(head)), out = new Uint8Array(4 + h.length + data.length); new DataView(out.buffer).setUint32(0, h.length); out.set(h, 4); out.set(data, 4 + h.length); return out;
}
export async function unpack(url, mats) { // -> THREE.Group
  const raw = new Uint8Array(await new Response((await fetch(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), hl = new DataView(raw.buffer).getUint32(0), head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))), G = new THREE.Group(); let o = 4 + hl;
  const get = () => { let v = 0, s = 0, b; do { b = raw[o++]; v |= (b & 127) << s; s += 7; } while (b > 127); return v >>> 0; };
  for (const { name, material, n, m, has } of head) {
    const g = new THREE.BufferGeometry(), I = new Uint32Array(m); for (let i = 0, top = 0; i < m; i++) { I[i] = top - get(); if (I[i] === top) top++; } g.setIndex(new THREE.BufferAttribute(I, 1));
    for (const [a, w, step] of ATTR) { if (!has.includes(a)) continue; const A = new Float32Array(n * w); for (let q = 0; q < w; q++) for (let i = q, v = 0; i < A.length; i += w) { const z = get(); v += z & 1 ? -(z + 1) / 2 : z / 2; A[i] = v * step; } g.setAttribute(a, new THREE.BufferAttribute(A, w)); }
    if (!mats[material]) throw new Error('Unknown material ' + material); g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, mats[material]); mesh.name = name; mesh.castShadow = !mats[material].userData.noCast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; G.add(mesh);
  }
  return G;
}
