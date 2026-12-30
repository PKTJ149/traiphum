// Geometry toolkit. Everything in the world is generated from these primitives
// and merged per material, so thousands of ornaments cost only a few draw calls.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z); // Math.hypot is several times slower, and this runs for every corner of the world

export class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.i = []; this.c = null; }
  vert(x, y, z, nx, ny, nz, u = 0, v = 0) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v);
    return this.p.length / 3 - 1;
  }
  // Flat quad a-b-c-d (counter-clockwise seen from outside).
  quad(a, b, c, d, uvs) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    let l = len(nx, ny, nz);
    if (l < 1e-9) {
      const wx = c[0] - b[0], wy = c[1] - b[1], wz = c[2] - b[2];
      nx = uy * wz - uz * wy; ny = uz * wx - ux * wz; nz = ux * wy - uy * wx; l = len(nx, ny, nz) || 1;
    }
    nx /= l; ny /= l; nz /= l;
    const lu = len(ux, uy, uz), lv = len(vx, vy, vz);
    const t = uvs || [0, 0, lu, 0, lu, lv, 0, lv];
    const k = this.vert(a[0], a[1], a[2], nx, ny, nz, t[0], t[1]);
    this.vert(b[0], b[1], b[2], nx, ny, nz, t[2], t[3]); this.vert(c[0], c[1], c[2], nx, ny, nz, t[4], t[5]); this.vert(d[0], d[1], d[2], nx, ny, nz, t[6], t[7]);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tri(a, b, c) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = len(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = this.vert(...a, nx, ny, nz, a[0], a[1]); this.vert(...b, nx, ny, nz, b[0], b[1]); this.vert(...c, nx, ny, nz, c[0], c[1]); this.i.push(k, k + 1, k + 2);
  }
  toBuffer() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.c) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
}

// ---------- plan shapes (counter-clockwise from above, starting on the +z side)
export const rectPoly = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
// Square with stepped-in corners: the "yo mum" plan of Thai towers.
export function redentPoly(r = 1, a = 0.66, b = 0.84) {
  return [[-a, 1], [a, 1], [a, b], [b, b], [b, a], [1, a], [1, -a], [b, -a], [b, -b], [a, -b], [a, -1],
    [-a, -1], [-a, -b], [-b, -b], [-b, -a], [-1, -a], [-1, a], [-b, a], [-b, b], [-a, b]].map(([x, z]) => [x * r, z * r]);
}
export const circlePoly = (r, n = 24) => Array.from({ length: n }, (_, k) => {
  const a = Math.PI / 2 + Math.PI / n - (k / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r];
});

// ---------- primitives
export function box(w, h, d) {
  return loft(rectPoly(w, d), [[0, 0], [0, h]], { mode: 'offset', top: true, bottom: true });
}
// Extrude a plan along a moulding profile. mode "offset": [outwardOffset, y]; mode "scale": [scale, y].
export function loft(poly, prof, { mode = 'scale', top = false, bottom = false } = {}) {
  const g = new Geo(), n = poly.length;
  const at = (k, [o, y]) => {
    const [x, z] = poly[k % n];
    return mode === 'scale' ? [x * o, y, z * o] : [x + Math.sign(x) * o, y, z + Math.sign(z) * o];
  };
  let v0 = 0;
  for (let j = 0; j < prof.length - 1; j++) {
    const dl = Math.hypot(prof[j + 1][1] - prof[j][1], mode === 'scale' ? (prof[j + 1][0] - prof[j][0]) * Math.abs(poly[0][1]) : prof[j + 1][0] - prof[j][0]);
    if (dl < 1e-6) continue;
    let u = 0;
    for (let k = 0; k < n; k++) {
      const a = at(k, prof[j]), b = at(k + 1, prof[j]), c = at(k + 1, prof[j + 1]), d = at(k, prof[j + 1]);
      const l = Math.max(Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(c[0] - d[0], c[2] - d[2]));
      g.quad(a, b, c, d, [u, v0, u + l, v0, u + l, v0 + dl, u, v0 + dl]);
      u += l;
    }
    v0 += dl;
  }
  const cap = (pr, up) => {
    const pts = poly.map((_, k) => at(k, pr));
    const tris = THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[2])), []);
    const base = g.p.length / 3;
    pts.forEach((q) => g.vert(q[0], q[1], q[2], 0, up ? 1 : -1, 0, q[0], q[2]));
    for (const t of tris) {
      const [A, B, C] = t.map((k) => pts[k]);
      const cr = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); // y of cross product
      if ((cr > 0) === up) g.i.push(base + t[0], base + t[1], base + t[2]); else g.i.push(base + t[0], base + t[2], base + t[1]);
    }
  };
  if (top) cap(prof[prof.length - 1], true);
  if (bottom) cap(prof[0], false);
  return g;
}
// Surface of revolution: smooth around, crisp between profile steps (reads as turned metal rings).
export function lathe(prof, seg = 14, crisp = true) {
  const g = new Geo();
  let v = 0;
  const m = prof.length;
  const segN = (j) => { const dr = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1]; const l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; };
  for (let j = 0; j < m - 1; j++) {
    const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
    const dl = Math.hypot(r1 - r0, y1 - y0); if (dl < 1e-6) continue;
    let n0 = segN(j), n1 = n0;
    if (!crisp) {
      const pv = j > 0 ? segN(j - 1) : n0, nx = j < m - 2 ? segN(j + 1) : n0;
      n0 = [pv[0] + n0[0], pv[1] + n0[1]]; n1 = [nx[0] + n1[0], nx[1] + n1[1]];
      const f = (q) => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l]; }; n0 = f(n0); n1 = f(n1);
    }
    const base = g.p.length / 3;
    for (let k = 0; k <= seg; k++) {
      const a = (k / seg) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), u = a * Math.max(r0, r1);
      g.vert(s * r0, y0, c * r0, s * n0[0], n0[1], c * n0[0], u, v);
      g.vert(s * r1, y1, c * r1, s * n1[0], n1[1], c * n1[0], u, v + dl);
    }
    for (let k = 0; k < seg; k++) { const a = base + k * 2; g.i.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    v += dl;
  }
  return g;
}
export function tube(pts, radii, seg = 7, squash = 1) {
  const g = new Geo(), n = pts.length, P = pts.map((p) => (p.isVector3 ? p : V(...p)));
  const T = P.map((p, k) => P[Math.min(k + 1, n - 1)].clone().sub(P[Math.max(k - 1, 0)]).normalize());
  let N = Math.abs(T[0].y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  let v = 0;
  for (let k = 0; k < n; k++) {
    N = N.clone().sub(T[k].clone().multiplyScalar(N.dot(T[k]))).normalize();
    const B = T[k].clone().cross(N), r = Array.isArray(radii) ? radii[k] : radii;
    if (k) v += P[k].distanceTo(P[k - 1]);
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a) * squash;
      const nx = N.x * c + B.x * d, ny = N.y * c + B.y * d, nz = N.z * c + B.z * d;
      g.vert(P[k].x + nx * r, P[k].y + ny * r, P[k].z + nz * r, nx, ny, nz, (s / seg) * 6.283 * r, v);
    }
  }
  for (let k = 0; k < n - 1; k++) for (let s = 0; s < seg; s++) {
    const a = k * (seg + 1) + s, b = a + seg + 1;
    g.i.push(a, a + 1, b + 1, a, b + 1, b);
  }
  return g;
}
// Parametric surface from f(u,v) -> [x,y,z]. `up` picks which way the normals face.
export function sheet(f, nu, nv, { uv = (u, v) => [u, v], up = null } = {}) {
  const g = new Geo(), e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = f(u, v);
    const a = f(Math.min(u + e, 1), v), b = f(Math.max(u - e, 0), v), c = f(u, Math.min(v + e, 1)), d = f(u, Math.max(v - e, 0));
    const n = V(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(V(c[0] - d[0], c[1] - d[1], c[2] - d[2])).normalize();
    g.vert(p[0], p[1], p[2], n.x, n.y, n.z, ...uv(u, v));
  }
  let flip = false;
  if (up) {
    let s = 0; for (let k = 0; k < g.n.length; k += 3) s += g.n[k] * up[0] + g.n[k + 1] * up[1] + g.n[k + 2] * up[2];
    if (s < 0) { flip = true; for (let k = 0; k < g.n.length; k++) g.n[k] *= -1; }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + nu + 1;
    if (flip) g.i.push(a, b, b + 1, a, b + 1, a + 1); else g.i.push(a, a + 1, b + 1, a, b + 1, b);
  }
  return g;
}
// Rectangular bar swept along a polyline lying in the XY plane.
export function sweepBar(pts, hh, dd, only = 0) { // only = 1 or -1: just the lower edge and that face, for trim fixed to a wall
  const g = new Geo(), n = pts.length;
  const N = pts.map((_, k) => {
    const a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, n - 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const flip = N[0][1] < 0 ? -1 : 1;
  const c = (k, s, z) => [pts[k][0] + N[k][0] * flip * s * hh, pts[k][1] + N[k][1] * flip * s * hh, z * dd / 2];
  for (let k = 0; k < n - 1; k++) {
    const f = (s0, z0, s1, z1) => {
      const q = [c(k, s0, z0), c(k + 1, s0, z0), c(k + 1, s1, z1), c(k, s1, z1)];
      if (flip < 0) g.quad(q[3], q[2], q[1], q[0]); else g.quad(...q);
    };
    if (only >= 0) f(0, 1, 1, 1); if (!only) f(1, 1, 1, -1); if (only <= 0) f(1, -1, 0, -1); f(0, -1, 0, 1);
  }
  return g;
}
// Flame-shaped leaf ("kanok" silhouette) with a raised spine; base on y=0.
const LEAF = [[-0.32, 0], [-0.5, 0.24], [-0.34, 0.56], [0.1, 1], [0.24, 0.62], [0.48, 0.24], [0.32, 0]];
export function leaf(w, h, t = w * 0.25, bend = 0, only = 0) { // only = 1 or -1: leave out the face nobody can see
  const g = new Geo(), z = (y) => bend * y * y;
  const O = LEAF.map(([x, y]) => [x * w, y * h, z(y)]);
  const sp = [[0, 0.02 * h, 0], [0, 0.32 * h, z(0.32)], [0.03 * w, 0.62 * h, z(0.62)]];
  const near = [0, 1, 2, 2, 2, 1, 0];
  for (const s of only ? [only] : [1, -1]) for (let k = 0; k < O.length - 1; k++) {
    const c = (q) => [q[0], q[1], q[2] + s * t];
    const a = c(sp[near[k]]), b = c(sp[near[k + 1]]);
    const tri = (p, q, r) => (s > 0 ? g.tri(p, r, q) : g.tri(p, q, r));
    tri(a, O[k], O[k + 1]); if (near[k] !== near[k + 1]) tri(a, O[k + 1], b);
  }
  return g;
}
// Wall with openings: outline and holes are polylines in XY, extruded along z (centred).
export function cutWall(outline, holes, depth) {
  const v = (a) => a.map((p) => new THREE.Vector2(p[0], p[1])), sh = new THREE.Shape(v(outline));
  for (const h of holes) sh.holes.push(new THREE.Path(v(h)));
  const e = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 }), g = new Geo(), n = e.attributes.position.count;
  g.p = Array.from(e.attributes.position.array); g.n = Array.from(e.attributes.normal.array); g.uv = Array.from(e.attributes.uv.array); g.i = e.index ? Array.from(e.index.array) : Array.from({ length: n }, (_, k) => k);
  for (let k = 2; k < g.p.length; k += 3) g.p[k] -= depth / 2;
  return g;
}
export function flatPoly(pts, z = 0, face = 1) {
  const g = new Geo(), t = THREE.ShapeUtils.triangulateShape(pts.map((p) => new THREE.Vector2(...p)), []);
  pts.forEach((p) => g.vert(p[0], p[1], z, 0, 0, face, p[0], p[1]));
  for (const [a, b, c] of t) {
    const cr = (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
    if ((cr > 0) === (face > 0)) g.i.push(a, b, c); else g.i.push(a, c, b);
  }
  return g;
}
export function ball(r, seg = 12, sy = 1) {
  const p = []; const n = Math.max(6, seg >> 1);
  for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (k / n) * Math.PI; p.push([Math.cos(a) * r, Math.sin(a) * r * sy]); }
  return lathe(p, seg, false);
}

// ---------- builder: a transform stack plus one merge bucket per zone + material
const CHUNK = 40, WIDE = { plaza: 170, garden: 170, first: 170, stair: 170, heaven: 170, gcliff: 340, gwood: 340, gfar: 680, civ: 60, gisle: 340, glight: 170, htown: 170, hfar: 340, hsky: 1200, htrack: 340, hway: 170, hgrove: 170, folk: 170, cafe: 170, far: 160, hang: 80, statue: 160, gate: 80, quay: 80, town: 80, grove: 110, bridge: 80, meru: 80, merudeva: 80, merugrove: 110, grovered: 80, groveblue: 80, groveemerald: 110, grovepearl: 110, merufoot: 80, meruway: 60, merutop: 80, merugreen: 80, sky: 80, lotus: 80, fargrove: 400, hill: 240, hillgrove: 160, wild: 80, vine: 80, pondvine: 160, lawn6: 160, path6: 120, water6: 160, plaza6: 80, flight6: 80, road6: 80, naga6: 80, sala6: 60, hall6: 80, court6: 80, lamp6: 80, gate6: 80, walk6: 80, pbase: 80, summit: 160, phall: 60, proof: 160, pcrown: 160 }; // distant zones use larger squares: fewer pieces to draw
export class Builder {
  constructor() { this.b = new Map(); this.m = new THREE.Matrix4(); this.st = []; this.zone = 'main'; this.skin = null; this.tag = ''; this.least = 0; } // tag: keeps a group of pieces in meshes of their own; least: leave out pieces smaller than this
  // Inside fn, some materials are swapped for others: the same roof can be blue in one city and red in the next.
  wear(skin, fn) { const old = this.skin; this.skin = { ...old, ...skin }; fn(); this.skin = old; }
  at(x, y, z, ry, s, fn) {
    this.st.push(this.m.clone());
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0));
    this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), q, Array.isArray(s) ? V(...s) : V(s, s, s)));
    fn(); this.m = this.st.pop();
  }
  mat(M, fn) { this.st.push(this.m.clone()); this.m.multiply(M); fn(); this.m = this.st.pop(); }
  add(mat, g, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    if (this.skin) { mat = this.skin[mat] || mat; mat = this.skin[mat] || mat; } let M = this.m;
    if (x || y || z || ry || rx || rz || s !== 1) {
      M = M.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s)));
    }
    const o = g.p.length > 2 ? [g.p[0], g.p[1], g.p[2]] : [0, 0, 0], m4 = M.elements, CH = WIDE[this.zone] || CHUNK; // group by 40 m squares so the renderer can skip what is out of view
    const cx = Math.floor((m4[0] * o[0] + m4[4] * o[1] + m4[8] * o[2] + m4[12]) / CH), cz = Math.floor((m4[2] * o[0] + m4[6] * o[1] + m4[10] * o[2] + m4[14]) / CH);
    // small ornaments go in their own meshes, which are hidden once they are only a few pixels tall on screen
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, c0 = 1e9, c1 = -1e9; for (let i = 0, q = g.p; i < q.length; i += 3) { const x = q[i], y = q[i + 1], z = q[i + 2]; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; if (z < c0) c0 = z; if (z > c1) c1 = z; }
    const size = Math.max((a1 - a0) * Math.hypot(m4[0], m4[1], m4[2]), (b1 - b0) * Math.hypot(m4[4], m4[5], m4[6]), (c1 - c0) * Math.hypot(m4[8], m4[9], m4[10])); if (size < this.least) return; const fine = size < 0.45 ? '~1' : size < 0.95 ? '~2' : '';
    const key = this.zone + '|' + mat + '#' + this.tag + cx + ',' + cz + fine;
    let B = this.b.get(key); if (!B) this.b.set(key, (B = []));
    const e = M.elements, k = g.p.length / 3, p = new Float32Array(k * 3), n = new Float32Array(k * 3);
    const N = new THREE.Matrix3().getNormalMatrix(M).elements;
    for (let i = 0; i < k * 3; i += 3) {
      const X = g.p[i], Y = g.p[i + 1], Z = g.p[i + 2];
      p[i] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; p[i + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; p[i + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
      const a = g.n[i], b = g.n[i + 1], c = g.n[i + 2];
      let nx = N[0] * a + N[3] * b + N[6] * c, ny = N[1] * a + N[4] * b + N[7] * c, nz = N[2] * a + N[5] * b + N[8] * c;
      const l = len(nx, ny, nz); if (!(l > 1e-6)) { n[i] = 0; n[i + 1] = 1; n[i + 2] = 0; continue; } // a collapsed tip has no direction of its own
      n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l;
    }
    B.push((this.last = { p, n, uv: g.uv, i: g.i, c: g.c, flip: M.determinant() < 0 }));
  }
  // Copies everything added since mark(), turned a quarter (dir 1 or -1) or half a turn (dir 2) round the vertical axis and moved to (ox, oz). Much faster than drawing it again
  mark() { return new Map([...this.b].map(([k, L]) => [k, L.length])); }
  turned(had, dir, ox, oz, keep = () => true) {
    const add = []; for (const [key, L] of this.b) { if (!keep(key)) continue; const n = had.get(key) || 0; for (let i = n; i < L.length; i++) if (!L[i].copy) add.push([key, L[i]]); }
    for (const [key, q] of add) { const p = new Float32Array(q.p.length), n = new Float32Array(q.n.length); for (let i = 0; i < p.length; i += 3) { p[i + 1] = q.p[i + 1]; n[i + 1] = q.n[i + 1]; if (dir === 2) { p[i] = ox - q.p[i]; p[i + 2] = oz - q.p[i + 2]; n[i] = -q.n[i]; n[i + 2] = -q.n[i + 2]; } else { p[i] = ox + dir * q.p[i + 2]; p[i + 2] = oz - dir * q.p[i]; n[i] = dir * q.n[i + 2]; n[i + 2] = -dir * q.n[i]; } }
      const [zone, rest] = key.split('|'), CH = WIDE[zone] || CHUNK, to = `${zone}|${rest.split('#')[0]}#${this.tag}${Math.floor(p[0] / CH)},${Math.floor(p[2] / CH)}${rest.match(/~\d$/)?.[0] || ''}`; let B = this.b.get(to); if (!B) this.b.set(to, (B = [])); B.push({ ...q, p, n, copy: true }); }
  }
  // Copies everything added since mark() and moves it along x, without turning it
  again(had, dx) {
    const add = []; for (const [key, L] of this.b) for (let i = had.get(key) || 0; i < L.length; i++) add.push([key, L[i]]);
    for (const [key, q] of add) { const p = new Float32Array(q.p); for (let i = 0; i < p.length; i += 3) p[i] += dx; const [zone, rest] = key.split('|'), CH = WIDE[zone] || CHUNK, to = `${zone}|${rest.split('#')[0]}#${this.tag}${Math.floor(p[0] / CH)},${Math.floor(p[2] / CH)}${rest.match(/~\d$/)?.[0] || ''}`; let B = this.b.get(to); if (!B) this.b.set(to, (B = [])); B.push({ ...q, p }); }
  }
  build(mats, parent, opts = {}) {
    const out = {};
    let tris = 0;
    for (const [key, parts] of this.b) {
      const mk = key.split('|')[1].split('#')[0];
      let nv = 0, ni = 0, col = false; for (const q of parts) { nv += q.p.length / 3; ni += q.i.length; col ||= !!q.c; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), C = col ? new Float32Array(nv * 3).fill(1) : null;
      let ov = 0, oi = 0;
      for (const q of parts) {
        P.set(q.p, ov * 3); N.set(q.n, ov * 3); U.set(q.uv, ov * 2); if (q.c) C.set(q.c, ov * 3);
        if (q.flip) for (let k = 0; k < q.i.length; k += 3) { I[oi + k] = q.i[k] + ov; I[oi + k + 1] = q.i[k + 2] + ov; I[oi + k + 2] = q.i[k + 1] + ov; }
        else for (let k = 0; k < q.i.length; k++) I[oi + k] = q.i[k] + ov;
        ov += q.p.length / 3; oi += q.i.length;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3));
      if (/^(leaf\w*|pink|bloom\w+)$/.test(mk)) { let s = 7; for (let k = ni / 6 - 1; k > 0; k--) { s = (s * 16807) % 2147483647; const j = s % (k + 1); for (let q = 0; q < 6; q++) { const t = I[k * 6 + q]; I[k * 6 + q] = I[j * 6 + q]; I[j * 6 + q] = t; } } } // mixed order, so drawing only part of a far tree thins it evenly
      g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      if (!mats[mk]) throw new Error('Unknown material ' + mk);
      const mesh = new THREE.Mesh(g, mats[mk]); mesh.name = key;
      mesh.castShadow = !mats[mk].userData.noCast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.userData.tag = /#([a-z]+)/.exec(key)?.[1] || ''; mesh.userData.far = { '~1': 37, '~2': 66 }[key.slice(-2)] || 0;
      parent.add(mesh); out[key] = mesh; tris += ni / 3;
    }
    this.b.clear();
    return { meshes: out, tris };
  }
}
