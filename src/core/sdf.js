// Tiny sculpting kit: describe a body as blended ellipsoids and capsules,
// then turn it into a smooth mesh ("naive surface nets").
import { Geo, len } from './geo.js';

export const E = (c, r, rx = 0) => ({ t: 0, c, r, s: Math.sin(rx), k: Math.cos(rx) });
export const C = (a, b, ra, rb = ra) => ({ t: 1, a, b, ra, rb });
export const chain = (pts, rs) => pts.slice(1).map((p, i) => C(pts[i], p, rs[i], rs[i + 1]));

function dist(q, x, y, z) {
  if (q.t === 0) {
    let X = x - q.c[0], Y = y - q.c[1], Z = z - q.c[2];
    if (q.s) { const y2 = Y * q.k + Z * q.s, z2 = -Y * q.s + Z * q.k; Y = y2; Z = z2; }
    const a = X / q.r[0], b = Y / q.r[1], c = Z / q.r[2], k0 = Math.sqrt(a * a + b * b + c * c);
    const k1 = len(a / q.r[0], b / q.r[1], c / q.r[2]) || 1e-6;
    return (k0 * (k0 - 1)) / k1;
  }
  const bx = q.b[0] - q.a[0], by = q.b[1] - q.a[1], bz = q.b[2] - q.a[2], px = x - q.a[0], py = y - q.a[1], pz = z - q.a[2];
  const h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return len(px - bx * h, py - by * h, pz - bz * h) - (q.ra + (q.rb - q.ra) * h);
}
export function blend(prims, k) {
  const f = (x, y, z) => {
    let d = 1e9;
    for (const q of prims) {
      const e = dist(q, x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * k * 0.25;
    }
    return d;
  };
  f.near = (x, y, z, reach, soft = 5) => { const e = prims.map((q) => dist(q, x, y, z)), m = Math.min(...e) + soft * k + reach, some = prims.filter((_, i) => e[i] <= m); return some.length < prims.length ? blend(some, k) : f; }; // the same body with only the parts that matter close to one point
  return f;
}
export function mesh(f, prims, cell, pad = 0.1, uvs = 1, quick = false) { // quick: looks less far round each block, for bodies of many thin folds
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of prims) for (let a = 0; a < 3; a++) {
    const r = q.t === 0 ? (a === 0 ? q.r[0] : Math.max(q.r[1], q.r[2])) : Math.max(q.ra, q.rb);
    const p = q.t === 0 ? [q.c[a]] : [q.a[a], q.b[a]];
    for (const v of p) { lo[a] = Math.min(lo[a], v - r - pad); hi[a] = Math.max(hi[a], v + r + pad); }
  }
  const N = lo.map((l, a) => Math.ceil((hi[a] - l) / cell) + 1), [nx, ny, nz] = N;
  const F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  // Blocks of 4 x 4 x 4 points: one look at the middle tells whether the surface can be near. Far blocks are filled with that one value, near ones only ask the parts close by
  const B = 4, far = cell * (quick ? 7 : 13), part = new Map(), at = (i, j, k) => part.get((i >> 2) + 4096 * ((j >> 2) + 4096 * (k >> 2))) || f;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const c = [lo[0] + (I + 1.5) * cell, lo[1] + (J + 1.5) * cell, lo[2] + (K + 1.5) * cell], m = f(...c), skip = Math.abs(m) > far, g = !skip && f.near ? f.near(...c, cell * (quick ? 5 : 12), quick ? 2 : 5) : f; if (g !== f) part.set((I >> 2) + 4096 * ((J >> 2) + 4096 * (K >> 2)), g);
    for (let k = K; k < Math.min(K + B, nz); k++) for (let j = J; j < Math.min(J + B, ny); j++) for (let i = I; i < Math.min(I + B, nx); i++) F[id(i, j, k)] = skip ? m : g(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  }
  const g = new Geo(), vi = new Int32Array(nx * ny * nz).fill(-1), e = cell * 0.5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const v = [];
    for (let c = 0; c < 8; c++) { const s = F[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v.push(s); if (s < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) {
      if (c & b) continue; const d = c | b, a0 = v[c], a1 = v[d]; if (a0 < 0 === a1 < 0) continue;
      const t = a0 / (a0 - a1);
      x += (c & 1) + (b === 1 ? t : 0); y += ((c >> 1) & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0); n++;
    }
    const X = lo[0] + (i + x / n) * cell, Y = lo[1] + (j + y / n) * cell, Z = lo[2] + (k + z / n) * cell;
    const f1 = at(i, j, k); let a = f1(X + e, Y, Z) - f1(X - e, Y, Z), b = f1(X, Y + e, Z) - f1(X, Y - e, Z), c = f1(X, Y, Z + e) - f1(X, Y, Z - e);
    const l = len(a, b, c) || 1;
    vi[id(i, j, k)] = g.vert(X, Y, Z, a / l, b / l, c / l, (X + Z) * uvs, (Y + Z * 0.3) * uvs);
  }
  const q = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) g.i.push(a, b, c, a, c, d); else g.i.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) q(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], s);
    if (s !== F[id(i, j + 1, k)] < 0) q(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], s);
    if (s !== F[id(i, j, k + 1)] < 0) q(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], s);
  }
  return g;
}
