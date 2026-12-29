// Trees shaped like the reference: strands twisting into one trunk, spreading roots, and leaf clouds in tiers of uneven height.
import * as THREE from 'three';
import { Geo, tube, leaf, lathe, ball } from '../core/geo.js';
import { lerp, clamp } from '../core/util.js';
import { petalGeo } from './palace.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// One flat-domed cloud of leaf cards: bright and rounded above, dark and level below.
export function cloud(c, mat, x, y, z, rx, ry, n, size, R, tint = [1, 1, 1]) {
  const g = new Geo(); g.c = []; const ph = R() * 6.28, N = V(0, 0, 0), U = V(0, 0, 0), W = V(0, 0, 0), J = V(0, 0, 0);
  for (let k = 0; k < n; k++) {
    const under = R() < 0.24, a = R() * 6.2832, q = under ? 0.45 + 0.55 * R() : Math.sqrt(R()), w = rx * q * (1 + 0.2 * Math.sin(a * 3 + ph) + 0.1 * Math.sin(a * 5 + ph * 2)), h = under ? -ry * 0.3 * R() : ry * Math.sqrt(Math.max(0, 1 - q * q)) * (0.5 + 0.5 * R());
    N.set(Math.cos(a) * q, 1.05 - 0.6 * q, Math.sin(a) * q).normalize(); J.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(1.25).add(N).normalize();
    U.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(J).normalize(); W.crossVectors(J, U);
    const s = size * (0.75 + R() * 0.5), b = g.p.length / 3, t = clamp(h / ry, 0, 1), sh = (under ? 0.42 : 0.6 + 0.48 * t) * (0.86 + R() * 0.28), warm = 1 + 0.16 * t;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.p.push(Math.cos(a) * w + (U.x * i + W.x * j) * s, h + (U.y * i + W.y * j) * s, Math.sin(a) * w + (U.z * i + W.z * j) * s); g.n.push(N.x, N.y, N.z); g.uv.push((i + 1) / 2, (j + 1) / 2); g.c.push(sh * tint[0] * warm, sh * tint[1], sh * tint[2]); }
    g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  c.add(mat, g, x, y, z);
}

// Strands winding around a curved spine, with roots running out along the ground.
export function twistedTrunk(c, mat, spine, { r0, r1, strands, turn, rootR, roots, R, fat = 1, seg = 6 }) {
  const n = spine.length - 1, at = (t) => { const f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)); return spine[i].clone().lerp(spine[i + 1], f - i); }, m = 9;
  for (let k = 0; k < strands; k++) {
    const a0 = (k / strands) * 6.2832 + R() * 0.5, pts = [], rs = [], thick = 0.8 + R() * 0.45;
    for (let j = 0; j <= m; j++) { const t = j / m, p = at(t), rr = lerp(r0 * (1 + 0.75 * Math.pow(1 - t, 5)), r1, Math.pow(t, 0.7)), a = a0 + turn * t; pts.push(V(p.x + Math.cos(a) * rr, p.y, p.z + Math.sin(a) * rr)); rs.push(lerp(r0, r1, Math.pow(t, 0.8)) * 0.78 * thick * fat); }
    c.add(mat, tube(pts, rs, seg));
  }
  const b = spine[0];
  for (let k = 0; k < roots; k++) { const a = (k / roots) * 6.2832 + R() * 0.5, L = rootR * (0.65 + 0.35 * R()), w = (R() - 0.5) * 0.9, P = (q, h, e) => V(b.x + Math.cos(a + e) * q, b.y + h, b.z + Math.sin(a + e) * q); c.add(mat, tube([P(r0 * 0.5, r0 * 2.6, 0), P(r0 * 1.35, r0 * 1.25, 0.1), P(lerp(r0 * 1.5, L, 0.45), r0 * 0.45, w * 0.5), P(lerp(r0 * 1.5, L, 0.75), r0 * 0.2, w), P(L, -r0 * 0.35, w * 0.8)], [r0 * 0.55, r0 * 0.5, r0 * 0.36, r0 * 0.24, r0 * 0.05], seg - 1)); }
  return at;
}
const flames = (c, at, r0, n, s, R) => { for (let k = 0; k < n; k++) { const t = 0.1 + (0.5 * k) / n, p = at(t), a = R() * 6.28, rr = r0 * lerp(2.0, 1.15, Math.min(1, t * 2.4)); for (const [d, q] of [[0, 1], [0.12, 0.72], [-0.12, 0.72]]) c.add('goldPlain', leaf(0.2 * s * q, 0.52 * s * q, 0.04 * s, 0.1), p.x + Math.sin(a + d) * rr, p.y + (1 - q) * 0.1 * s, p.z + Math.cos(a + d) * rr, a, 1, 0.12, -d * 3); } }; // small gold flames set in the bark

// Characters: h = height, sp = how far limbs reach, lean = how far the trunk tips over, t0 = where the lowest limb starts.
export const STYLES = {
  mid: { h: 1, sp: 1, lean: 0, t0: 0.36 }, tall: { h: 1.7, sp: 0.86, lean: 0.06, t0: 0.44, more: 3 }, giant: { h: 1.3, sp: 1.2, lean: 0.08, t0: 0.38, more: 2 },
  low: { h: 0.52, sp: 0.95, lean: 0.1, t0: 0.3, more: -2 }, wide: { h: 0.78, sp: 1.42, lean: 0.12, t0: 0.4 }, lean: { h: 1.05, sp: 1.02, lean: 0.62, t0: 0.46 },
};
export function gardenTree(c, x, y, z, s, R, kind = 'leaf', { rootR = 1.7, far = false, gold = true, style = 'mid', dir = null } = {}) {
  const Q = STYLES[style], H = s * (4.2 + 1.7 * R()) * Q.h, sway = s * (0.3 + 0.35 * R()), d = dir ?? R() * 6.28, tip = H * Q.lean * (0.8 + 0.4 * R()), rest = 1 - Q.t0 - 0.08, side = V(Math.cos(d), 0, Math.sin(d)), r0 = 0.2 * s * (0.85 + (0.3 * H) / (5 * s)), spine = [];
  for (let k = 0; k <= 7; k++) { const t = k / 7; spine.push(V(x, y - 0.1 + H * t, z).addScaledVector(side, sway * Math.sin(t * 5.2) * (0.35 + 0.65 * t) + tip * Math.pow(t, 1.25))); }
  const at = twistedTrunk(c, 'bark', spine, { r0, r1: 0.05 * s, strands: far ? 2 : 4, turn: 3.4 + R() * 1.6, rootR: rootR * s, roots: far ? 0 : 7, R, seg: far ? 4 : 5 }); if (gold && !far) flames(c, at, r0, 4, s, R);
  const v = 0.9 + R() * 0.2, tint = kind === 'leaf' ? [v * (0.88 + R() * 0.24), v, v * 0.92] : [1, 0.96, 1];
  const puff = (p, rx, ry) => {
    const n = Math.round((far ? 16 : 44) * clamp((rx * rx) / (s * s), 0.45, 1.5)), size = (far ? 0.62 : 0.36) * s;
    cloud(c, kind, p.x, p.y, p.z, rx, ry, kind === 'leaf' ? n : Math.round(n * 0.8), size, R, tint); if (kind !== 'leaf') cloud(c, 'leaf', p.x, p.y - ry * 0.12, p.z, rx * 1.04, ry * 0.8, Math.round(n * 0.4), size, R, [0.95, 1, 0.9]); // some green shows between the blossoms
  };
  const m = (far ? 5 : 7 + Math.floor(R() * 2)) + (Q.more || 0); let a = d + 1.2;
  for (let k = 0; k < m; k++) { // limbs: long and low first, shorter towards the crown, never at the same height
    const t = Q.t0 + (rest * k) / m + (R() - 0.5) * 0.05, p = at(t), L = s * Q.sp * lerp(2.35, 1.05, clamp((t - Q.t0) / rest, 0, 1)) * (0.8 + R() * 0.4); a += 2.4 + (R() - 0.5) * 0.7;
    const o = V(Math.cos(a), 0, Math.sin(a)), w = V(-o.z, 0, o.x).multiplyScalar((R() - 0.5) * 0.5 * s), rise = s * (0.25 + R() * 0.4), e = p.clone().addScaledVector(o, L).add(V(0, rise, 0)), mid = p.clone().addScaledVector(o, L * 0.52).add(w).add(V(0, rise * 0.3, 0)), rb = lerp(0.12, 0.06, t) * s;
    c.add('bark', tube([p, p.clone().addScaledVector(o, L * 0.22).add(V(0, rise * 0.35, 0)), mid, p.clone().addScaledVector(o, L * 0.8).addScaledVector(w, 0.5).add(V(0, rise * 0.75, 0)), e], [rb * 1.2, rb, rb * 0.75, rb * 0.5, rb * 0.25], far ? 3 : 5));
    const rx = s * lerp(1.15, 0.85, t) * (0.85 + R() * 0.3); puff(e, rx, rx * 0.44);
    if (!far) { const q = mid.clone().add(w.clone().multiplyScalar(1.6)).add(V(0, s * (0.32 + 0.2 * R()), 0)); c.add('bark', tube([mid, mid.clone().lerp(q, 0.6), q], [rb * 0.5, rb * 0.35, rb * 0.15], 4)); puff(q, rx * 0.62, rx * 0.32); }
  }
  const top = at(1); puff(top.clone().add(V(0, 0.1 * s, 0)), 1.05 * s, 0.55 * s); if (!far) puff(top.clone().addScaledVector(side, -0.55 * s).add(V(0, -0.45 * s, 0)), 0.75 * s, 0.34 * s);
}

// The great coral tree: red twisted trunk, wide level limbs, large lotus blossoms and hanging gold flower chains.
export function greatCoralTree(c, X, y0, Z, R) {
  const spine = [[0, 0], [0.35, 1.1], [0.1, 2.3], [-0.45, 3.4], [-0.3, 4.6], [0.2, 5.8]].map(([a, h]) => V(X + a, y0 - 0.1 + h, Z + a * 0.6)), tips = [];
  const at = twistedTrunk(c, 'coral', spine, { r0: 0.78, r1: 0.3, strands: 9, turn: 3.6, rootR: 5.2, roots: 13, R, fat: 0.95, seg: 9 }); flames(c, at, 0.8, 9, 1.7, R);
  const limb = (p, dir, L, r, depth) => {
    const pts = [p.clone()], rs = [r], n = 6, v = dir.clone(); let q = p.clone();
    for (let k = 1; k <= n; k++) { v.add(V((R() - 0.5) * 0.5, (R() - 0.45) * 0.4, (R() - 0.5) * 0.5)); v.y = lerp(v.y, depth ? 0.12 : 0.2, 0.3); v.normalize(); q = q.clone().addScaledVector(v, L / n); pts.push(q); rs.push(r * (1 - (0.5 * k) / n)); if (depth > 0 && k % 2 === 0) tips.push([q, depth]); }
    c.add('coral', tube(pts, rs, depth ? 6 : 8)); if (depth >= 3) return;
    for (const f of [0.55, 0.8, 1]) { const i = Math.round(f * n), s = (f === 0.55 ? 1 : f === 0.8 ? -1 : 0.3) * (0.6 + R() * 0.5), w = V(v.x - v.z * s, 0.16 + R() * 0.45, v.z + v.x * s).normalize(); limb(pts[i], w, L * (0.52 + R() * 0.14), rs[i] * 0.66, depth + 1); }
  };
  for (let k = 0; k < 9; k++) { const a = k * 2.4 + 0.3, t = 0.55 + (0.45 * k) / 8, up = lerp(0.18, 1.5, k / 8); limb(at(t), V(Math.cos(a), up, Math.sin(a)).normalize(), lerp(5.4, 3.1, k / 8), lerp(0.42, 0.3, k / 8), 0); }
  // one blossom, reused: white petals warming to gold at the heart and pink at the tips
  const fl = new Geo(); fl.c = []; const put = (g, M) => { const b = fl.p.length / 3, v = V(0, 0, 0), nm = new THREE.Matrix3().getNormalMatrix(M); for (let k = 0; k < g.p.length; k += 3) { v.set(g.p[k], g.p[k + 1], g.p[k + 2]).applyMatrix4(M); fl.p.push(v.x, v.y, v.z); v.set(g.n[k], g.n[k + 1], g.n[k + 2]).applyMatrix3(nm).normalize(); fl.n.push(v.x, v.y, v.z); } fl.uv.push(...g.uv); fl.c.push(...g.c); for (const i of g.i) fl.i.push(i + b); };
  for (const [n, L, t, o, tip] of [[8, 0.64, 1.18, 0, [1, 0.7, 0.8]], [8, 0.54, 0.8, 0.5, [1, 0.86, 0.9]], [6, 0.38, 0.4, 0.2, [1, 0.95, 0.86]]]) for (let k = 0; k < n; k++) put(petalGeo(0.34, L, t, [1, 0.8, 0.4], tip, 2, 4), new THREE.Matrix4().makeRotationY(((k + o) / n) * 6.283));
  const heart = lathe([[0.02, 0.04], [0.09, 0.1], [0.1, 0.15], [0.004, 0.19]], 8), cen = V(X, y0 + 4.6, Z), used = [];
  for (const [p, d] of tips) {
    cloud(c, 'peach', p.x, p.y + 0.05, p.z, 0.9, 0.42, d > 1 ? 7 : 4, 0.4, R); if (R() < 0.4) cloud(c, 'leaf', p.x, p.y - 0.05, p.z, 0.9, 0.3, 4, 0.34, R, [1.05, 1, 0.8]);
    const out = p.clone().sub(cen); if (d > 1 && used.every((u) => u.distanceTo(p) > 1.25) && used.length < 130) { used.push(p); const s = 1.25 + R() * 0.95, up = out.normalize().add(V((R() - 0.5) * 0.5, 0.55, (R() - 0.5) * 0.5)).normalize(); c.mat(new THREE.Matrix4().compose(p.clone().addScaledVector(up, 0.55), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up), V(s, s, s)), () => { c.add('blossom', fl); c.add('goldPlain', heart); }); }
    if (d > 1 && Math.hypot(p.x - X, p.z - Z) > 3.4 && R() < 0.13) { const L = 0.8 + R() * 1.5, m = Math.round(L / 0.13); for (let k = 0; k < m; k++) { const t = k / m; c.add(k % 3 ? 'garland' : 'goldPlain', ball(lerp(0.075, 0.03, t), 5), p.x + (R() - 0.5) * 0.05, p.y - 0.15 - t * L, p.z + (R() - 0.5) * 0.05); } }
  }
}
