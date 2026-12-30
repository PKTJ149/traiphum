// The naga with seven heads, after the user's picture: a body of clear glass covered with scales, a pale ribbed belly, golden crests that end in
// a long point, a golden belt with a great flower, golden fringes and armlets on the coils, waves of glass at the foot and an oval golden base.
// One unit is one metre before the scale of the caller; the heads look along +z. Without its base it is 10.9 high and 8.6 wide.
import * as THREE from 'three';
import { Geo, sheet, lathe, tube, leaf, ball, loft, circlePoly, TAU } from './gateparts.js';
import { sculpt, put, mir, E, C } from '../figures.js';

const S2 = [-1, 1], V = (a) => new THREE.Vector3(...a), SK = 'gNagaS', BL = 'gNagaB', G = 'gGold', GC = 'gGoldC';
const flow = (P, n) => new THREE.CatmullRomCurve3(P.map(V)).getPoints(n).map((p) => p.toArray());
const lerpAt = (L, u) => { const x = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); return L[i] + (L[i + 1] - L[i]) * (x - i); };

// Frames along a body: p point, t direction, f the side of the belly, s sideways, r radius
function frames(P, R, front, n, closed = false) {
  const cv = new THREE.CatmullRomCurve3(P.map(V), closed);
  return Array.from({ length: n + 1 }, (_, k) => { const u = k / n, p = cv.getPointAt(u), t = cv.getTangentAt(u), a = V(typeof front === 'function' ? front(u, p) : front), f = a.addScaledVector(t, -a.dot(t)).normalize(); return { p, t, f, s: new THREE.Vector3().crossVectors(t, f), r: Array.isArray(R) ? lerpAt(R, u) : R, d: u * cv.getLength() }; });
}
const spot = (q, a, k = 1) => q.p.clone().addScaledVector(q.f, Math.cos(a) * q.r * k).addScaledVector(q.s, Math.sin(a) * q.r * k);
// Skin between two angles round the body; the texture counts whole scales, so that no seam shows
function skin(F, a0, a1, seg, { size = 0.2, grow = () => 1 } = {}) {
  const g = new Geo(), mean = F.reduce((q, f) => q + f.r, 0) / F.length, across = Math.max(4, Math.round(((a1 - a0) * mean) / size));
  F.forEach((q, k) => { for (let i = 0; i <= seg; i++) { const a = a0 + ((a1 - a0) * i) / seg, p = spot(q, a, grow(k)), n = q.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(q.s, Math.sin(a)); g.vert(p.x, p.y, p.z, n.x, n.y, n.z, (across * i) / seg, q.d / (size * 0.8)); } });
  const w = seg + 1; for (let k = 0; k < F.length - 1; k++) for (let i = 0; i < seg; i++) { const a = k * w + i, b = a + w; g.i.push(a, a + 1, b + 1, a, b + 1, b); } return g;
}
// Rounded petal with a point and a soft rib, lying in x and y, hollow towards +z
const petal = (w, l, deep = 0.12, curl = 0.1) => sheet((u, v) => { const k = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72) * 0.985 + 0.02), 0.8), x = (u - 0.5) * 2; return [x * 0.5 * w * k, v * l, deep * w * (1 - x * x * 0.9) * k + deep * w * 0.35 * Math.max(0, 1 - Math.abs(x) * 5) * k + curl * l * v * v]; }, 8, 9, { up: [0, 0, 1] });
// A row of golden leaves that stand on the body along one angle and lean towards the head
function fringe(c, F, a, w, h, { step = 0.2, lean = 0.75, mat = G, from = 0, to = 1 } = {}) {
  const L = F[F.length - 1].d, n = Math.max(1, Math.round((L * (to - from)) / step));
  for (let k = 0; k < n; k++) { const x = (from + ((k + 0.5) / n) * (to - from)) * (F.length - 1), q = F[Math.min(F.length - 1, Math.round(x))], o = q.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(q.s, Math.sin(a)), up = o.clone().addScaledVector(q.t, lean).normalize(), z = new THREE.Vector3().crossVectors(q.t, o).normalize(), x3 = new THREE.Vector3().crossVectors(up, z);
    c.mat(new THREE.Matrix4().makeBasis(x3, up, z).setPosition(spot(q, a, 0.96)), () => c.add(mat, leaf(w, h, w * 0.3))); }
}
const line = (c, F, a, r, k = 1.01, mat = G) => c.add(mat, tube(F.map((q) => spot(q, a, k).toArray()), r, 6));
// Body with a belly: scales behind, plates in front, a golden line on both edges of the belly, golden fringe down the back
function body(c, P, R, front, { n = 40, half = 0.82, seg = 12, size = 0.17, plate = 0.26, ridge = 0.3, sides = true } = {}) {
  const F = frames(P, R, front, n), L = F[n].d, m = Math.max(3, Math.round(L / plate));
  c.add(SK, skin(F, half, TAU - half, seg, { size }));
  const B = []; for (let k = 0; k < m; k++) for (const e of [0.02, 0.3, 0.86, 0.995]) { const x = ((k + e) / m) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, a = F[i], b = F[i + 1]; B.push({ p: a.p.clone().lerp(b.p, t), f: a.f.clone().lerp(b.f, t).normalize(), s: a.s.clone().lerp(b.s, t).normalize(), r: (a.r + (b.r - a.r) * t) * (e < 0.1 ? 0.97 : e < 0.5 ? 1.0 : e < 0.9 ? 1.075 : 1.03), d: a.d }); }
  c.add(BL, skin(B, -half, half, 8)); for (let k = 1; k < m; k++) c.add('gNagaL', tube(Array.from({ length: 9 }, (_, i) => spot(B[k * 4], half * (i / 4 - 1), 1.035).toArray()), B[k * 4].r * 0.03, 4)); const thin = F.reduce((q, f) => q + f.r, 0) / F.length;
  for (const s of S2) { line(c, F, s * half, thin * 0.085, 1.02); if (sides) fringe(c, F, s * 1.75, thin * 0.24, thin * 0.42, { step: thin * 0.42 }); }
  if (ridge) fringe(c, F, Math.PI, thin * 0.5, thin * ridge * 3, { step: thin * 0.5 }); return F;
}

// ---------- the head: open jaws, great fangs, golden lips and brows, a beard, and the tall golden crest. lean: how far the crest swings to the side
function head(c, lean = 0) {
  put(c, sculpt('naga7', [
    [BL, [E([0, 0.28, -0.08], [0.42, 0.36, 0.48]), C([0, 0.29, 0.2], [0, 0.25, 0.72], 0.3, 0.2), E([0, 0.29, 0.86], [0.25, 0.12, 0.14]), ...mir((s) => [E([s * 0.12, 0.34, 0.93], [0.085, 0.07, 0.08]), C([s * 0.2, 0.15, 0.76], [s * 0.36, 0.12, 0.12], 0.085, 0.11), C([s * 0.42, 0.04, 0.2], [s * 0.54, 0.09, 0.3], 0.07, 0.025)])], 0.055, 0.036],
    [BL, [C([0, -0.2, -0.05], [0, -0.47, 0.5], 0.24, 0.13), E([0, -0.5, 0.64], [0.2, 0.075, 0.14]), ...mir((s) => [C([s * 0.28, -0.12, 0.05], [s * 0.19, -0.43, 0.62], 0.085, 0.065)])], 0.05, 0.036],
    [SK, mir((s) => [E([s * 0.4, -0.04, -0.08], [0.2, 0.37, 0.35])]), 0.03, 0.05],
    [G, [E([0, 0.5, 0.16], [0.27, 0.17, 0.4]), C([0, 0.52, 0.45], [0, 0.42, 0.74], 0.09, 0.035), ...mir((s) => [C([s * 0.2, 0.42, 0.42], [s * 0.44, 0.36, 0.12], 0.09, 0.1), C([s * 0.17, 0.33, 0.98], [s * 0.24, 0.36, 0.8], 0.028, 0.02)])], 0.07, 0.036], // golden mask over the brow and round the eyes
    ['gNagaM', [E([0, -0.1, 0.2], [0.33, 0.27, 0.34]), C([0, -0.3, 0.2], [0, -0.42, 0.62], 0.15, 0.07)], 0.04, 0.045],
    [G, [C([0, -0.26, 0.26], [0, -0.3, 0.6], 0.1, 0.075), C([0, -0.3, 0.6], [0, -0.2, 0.78], 0.07, 0.02)], 0.04, 0.03]]));
  const lip = (P, r) => { const q = flow([...P.map(([x, y, z]) => [-x, y, z]), ...P.slice(0, -1).reverse()], 24); c.add(G, tube(q, q.map((_, k) => r * (0.12 + 0.88 * Math.sqrt(Math.sin((k / 24) * Math.PI)))), 6)); };
  lip([[0.5, 0.2, 0.06], [0.44, 0.09, 0.2], [0.33, 0.1, 0.56], [0.2, 0.17, 0.9], [0, 0.2, 1.0]], 0.042); lip([[0.47, 0.02, 0.06], [0.37, -0.2, 0.2], [0.27, -0.4, 0.52], [0.15, -0.48, 0.75], [0, -0.5, 0.8]], 0.046);
  const tooth = (x, y, z, r, h, bend = 0) => { const q = flow([[x, y, z], [x * 1.03, y + h * 0.5, z + bend], [x, y + h, z + bend * 0.4]], 4); c.add('gIvory', tube(q, [r, r * 0.95, r * 0.7, r * 0.4, 0.003], 6)); };
  for (const s of S2) {
    tooth(s * 0.235, 0.13, 0.82, 0.058, -0.36, 0.05); tooth(s * 0.2, -0.45, 0.68, 0.045, 0.23, 0.05); // fangs
    for (const [x, z] of [[0.05, 0.95], [0.13, 0.92], [0.3, 0.62], [0.34, 0.44], [0.37, 0.28]]) tooth(s * x, 0.12, z, 0.03, -0.12); for (const [x, y, z] of [[0.04, -0.45, 0.76], [0.11, -0.45, 0.75], [0.25, -0.34, 0.5], [0.3, -0.25, 0.34]]) tooth(s * x, y, z, 0.028, 0.12);
    // eye under a golden brow
    c.at(s * 0.335, 0.41, 0.36, s * 0.5, 1, () => { c.add(G, lathe([[0.125, -0.05], [0.14, 0.02], [0.095, 0.055]], 16), 0, 0, 0, 0, 1, Math.PI / 2); c.add('gIvory', ball(0.098, 10), 0, 0, 0); c.add('gAqua', ball(0.066, 10), 0, 0, 0.045); c.add('gBlackS', ball(0.04, 8), 0, 0, 0.078); });
    const brow = flow([[s * 0.08, 0.42, 0.7], [s * 0.24, 0.535, 0.53], [s * 0.42, 0.62, 0.3], [s * 0.56, 0.78, 0.08], [s * 0.6, 0.98, 0.0]], 12); c.add(G, tube(brow, brow.map((_, k) => 0.065 * (1 - Math.pow(k / 12, 2)) + 0.006), 7));
    const cheek = flow([[s * 0.42, 0.24, 0.36], [s * 0.54, 0.18, 0.22], [s * 0.6, 0.26, 0.04], [s * 0.72, 0.2, -0.08]], 9); c.add(G, tube(cheek, cheek.map((_, k) => 0.045 * (1 - k / 9.4)), 6));
    // ears and flames beside the crest
    for (const [x, y, z, w, h, a] of [[0.46, 0.5, 0.02, 0.24, 0.72, 0.42], [0.54, 0.3, -0.12, 0.22, 0.55, 0.85], [0.56, 0.08, -0.22, 0.2, 0.44, 1.25], [0.52, -0.16, -0.26, 0.18, 0.36, 1.7], [0.38, 0.72, 0.0, 0.2, 0.62, 0.26], [0.32, 1.04, -0.03, 0.18, 0.5, 0.22], [0.26, 1.42, -0.06, 0.15, 0.42, 0.18]]) c.add(G, leaf(w, h, 0.05, 0.08), s * x + lean * bow(y), y, z, 0, [s, 1, 1], -0.12, -a);
  }
  // beard: long locks that meet in a point
  for (const [x, w, h] of [[0, 0.17, 1.0], [-0.09, 0.13, 0.72], [0.09, 0.13, 0.72], [-0.15, 0.09, 0.45], [0.15, 0.09, 0.45]]) c.add(G, leaf(w, h, 0.07, 0.05), x, -0.5, 0.62 - Math.abs(x), 0, 1, Math.PI + 0.1, x * 1.1);
  // crest: broad at the brow, ribs of glass and gold, then a knot and the long point
  const Q = [[0.42, 0.4, 0.42], [0.7, 0.385, 0.36], [1.0, 0.34, 0.31], [1.35, 0.275, 0.26], [1.7, 0.225, 0.21], [1.95, 0.185, 0.17], [2.03, 0.13, 0.12], [2.12, 0.165, 0.15], [2.25, 0.16, 0.145], [2.42, 0.105, 0.1], [2.52, 0.065, 0.065], [2.6, 0.09, 0.085], [2.72, 0.075, 0.07], [3.15, 0.004, 0.004]], g = new Geo(), N = 14, cx = (y) => lean * bow(y), cz = (y) => -0.06 - 0.2 * Math.sin(Math.min(1, (y - 0.4) / 2.4) * 2.6) * 0.8;
  Q.forEach(([y, rx, rz], j) => { const a0 = Q[Math.max(0, j - 1)], a1 = Q[Math.min(Q.length - 1, j + 1)], ny = (a0[1] - a1[1]) / (a1[0] - a0[0]); for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, k = 1 + 0.05 * Math.cos(a * 7), n = V([Math.sin(a), ny, Math.cos(a)]).normalize(); g.vert(cx(y) + Math.sin(a) * rx * k, y, cz(y) + Math.cos(a) * rz * k, n.x, n.y, n.z, a * 0.4, y); } });
  for (let j = 0; j < Q.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; g.i.push(a, a + 1, b + 1, a, b + 1, b); } c.add(G, g);
  const wide = (y) => { let j = 0; while (j < Q.length - 2 && Q[j + 1][0] < y) j++; const t = (y - Q[j][0]) / (Q[j + 1][0] - Q[j][0]); return [Q[j][1] + (Q[j + 1][1] - Q[j][1]) * t, Q[j][2] + (Q[j + 1][2] - Q[j][2]) * t]; };
  const on = (a, y, k = 1.03) => { const [rx, rz] = wide(y); return [cx(y) + Math.sin(a) * rx * k, y, cz(y) + Math.cos(a) * rz * k]; };
  for (const a of [-0.95, -0.48, 0, 0.48, 0.95]) c.add(BL, tube([1.2, 1.4, 1.6, 1.8, 1.93].map((y) => on(a, y, 1.0)), [0.05, 0.05, 0.043, 0.036, 0.012], 6)); // glass between the ribs
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5 - (j > 3 ? 2 : 0); i++) { const m = 5 - (j > 3 ? 2 : 0), a = (i - (m - 1) / 2) * 0.5, y = 0.46 + j * 0.15, p = on(a, y); c.add(j % 2 ? GC : G, leaf(0.24 - j * 0.014, 0.4, 0.05), p[0], p[1], p[2], a, 1, -0.1); } // scales of gold over the brow
}
const bow = (y) => 0.62 * Math.sin(Math.max(0, Math.min(1, (y - 0.4) / 2.75)) * 3.7) * 0.6; // crests of the side heads swing out and back

// ---------- flat flame of gold (kranok): a scroll at the foot and tongues that grow out of one stem. Local: rises along +y and swings to +x
function flame(c, mat = G) {
  const t = (P, r, n = 12) => { const q = flow(P, n); c.add(mat, tube(q, q.map((_, k) => r * Math.pow(Math.sin(Math.min(1, 0.25 + (k / n) * 0.35) * Math.PI), 0.6) * (1 - Math.pow(k / n, 2.2)) + 0.006), 7)); };
  t([[-0.5, -0.1, 0], [0.1, -0.12, 0], [0.62, 0.12, 0], [0.86, 0.62, 0], [0.72, 1.05, 0], [0.98, 1.4, 0], [0.94, 1.8, 0], [1.12, 2.15, 0]], 0.17, 26);
  t([[0.2, 0.0, 0.03], [0.42, 0.22, 0.03], [0.32, 0.5, 0.03], [0.08, 0.46, 0.03], [0.06, 0.26, 0.03], [0.2, 0.24, 0.03]], 0.09, 18);
  for (const [x, y, s, a] of [[0.72, 0.12, 0.9, -0.95], [0.9, 0.5, 0.95, -0.75], [0.92, 0.95, 0.8, -0.6], [1.0, 1.3, 0.62, -0.5], [0.5, 0.5, 0.8, 0.35], [0.24, 0.42, 0.72, 0.5], [0.0, 0.3, 0.62, 0.62], [-0.24, 0.12, 0.5, 0.75], [0.74, 1.05, 0.55, 0.3]]) c.at(x, y, 0, 0, s, () => c.mat(new THREE.Matrix4().makeRotationZ(a), () => t([[0, -0.1, 0], [0.12, 0.2, 0], [-0.04, 0.42, 0], [0.08, 0.72, 0]], 0.12, 8)));
}
// Wave of glass that rolls in on itself, with two smaller crests. Rolls towards +x
function wave(c) {
  const t = (P, r, n = 14) => { const q = flow(P, n); c.add(BL, tube(q, q.map((_, k) => r * (0.35 + 0.65 * Math.sin((k / n) * 2.6 + 0.35))), 7)); };
  t([[-0.75, 0.0, 0], [-0.55, 0.45, 0.02], [-0.1, 0.8, 0.05], [0.34, 0.66, 0.08], [0.4, 0.3, 0.1], [0.12, 0.16, 0.12], [-0.06, 0.36, 0.13], [0.1, 0.48, 0.14]], 0.13, 26); t([[-0.55, 0.0, 0.08], [-0.32, 0.36, 0.1], [-0.04, 0.5, 0.1], [-0.2, 0.2, 0.12]], 0.09); t([[-0.9, 0.05, 0.05], [-0.92, 0.42, 0.06], [-0.7, 0.72, 0.06], [-0.52, 0.6, 0.08], [-0.6, 0.48, 0.08]], 0.075); t([[0.3, 0.0, 0.1], [0.62, 0.14, 0.1], [0.72, 0.4, 0.1], [0.56, 0.44, 0.12]], 0.08);
}
// Great golden flower in front of the belt
function flower(c, r) {
  for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * TAU; c.mat(new THREE.Matrix4().makeRotationZ(-a), () => c.add(G, leaf(0.24 * r, (k % 2 ? 1.02 : 0.9) * r, 0.06 * r), 0, 0, -0.04 * r)); }
  for (const [n, l, w, z, a0, t, m] of [[8, 1.0, 0.56, 0.0, 0, 0.06, G], [8, 0.84, 0.5, 0.07, 0.39, 0.12, GC], [8, 0.68, 0.42, 0.14, 0, 0.2, G], [8, 0.52, 0.34, 0.2, 0.39, 0.3, G], [8, 0.36, 0.24, 0.26, 0, 0.45, G]]) for (let k = 0; k < n; k++) { const a = a0 + (k / n) * TAU, far = l === 1 && k % 4 === 0 ? 1.14 : 1; c.mat(new THREE.Matrix4().makeRotationZ(-a), () => c.add(m, petal(w * r, l * r * far, 0.2, 0.16), 0, 0.04 * r, z * r, 0, 1, t)); }
  c.add(G, lathe([[0.24 * r, 0], [0.27 * r, 0.05 * r], [0.2 * r, 0.1 * r]], 20), 0, 0, 0.32 * r, 0, 1, Math.PI / 2); c.add(G, ball(0.17 * r, 14), 0, 0, 0.42 * r); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; c.add(G, ball(0.035 * r, 6), Math.sin(a) * 0.3 * r, Math.cos(a) * 0.3 * r, 0.36 * r); }
}

const NECKS = [ // [path, radii, head x y z, size of the head, turn, lean of the crest]; the side ones are mirrored
  [[[0, 1.7, 0.1], [0, 2.6, 0.36], [0, 3.8, 0.32], [0, 5.1, 0.08], [0, 5.75, -0.12], [0, 6.25, -0.3]], [0.56, 0.58, 0.58, 0.58, 0.57, 0.5], [0, 6.45, 0.16], 1.42, 0, 0],
  [[[0.42, 1.7, 0.02], [0.66, 2.8, 0.2], [1.05, 3.7, 0.18], [1.62, 4.45, 0.04], [1.88, 4.95, -0.12], [1.88, 5.42, -0.3]], [0.42, 0.42, 0.41, 0.4, 0.38, 0.34], [1.88, 5.55, 0.02], 1.04, -0.16, 1],
  [[[0.66, 1.7, -0.08], [0.98, 2.7, 0.1], [1.6, 3.32, 0.12], [2.4, 3.72, 0.0], [2.86, 4.05, -0.14], [2.9, 4.5, -0.32]], [0.4, 0.4, 0.38, 0.37, 0.35, 0.31], [2.9, 4.6, 0.0], 0.94, -0.24, 1.1],
  [[[0.84, 1.7, -0.2], [1.2, 2.42, 0.0], [1.9, 2.76, 0.08], [2.8, 2.82, 0.0], [3.5, 2.98, -0.12], [3.66, 3.42, -0.32]], [0.38, 0.38, 0.36, 0.34, 0.32, 0.28], [3.66, 3.54, -0.04], 0.84, -0.32, 1.2]];

export const BASE = 0.9;
export const dry = () => { SPOUTS.length = 0; };
export function sevenHeads(c) {
  // the oval base
  c.at(0, 0, 0, 0, [1, 1, 0.6], () => { c.add(G, lathe([[3.62, 0], [3.7, 0.06], [3.7, 0.14], [3.56, 0.2]], 48)); c.add(GC, lathe([[3.52, 0.18], [3.46, 0.44], [3.5, 0.7]], 48)); c.add(G, lathe([[3.54, 0.66], [3.66, 0.72], [3.66, 0.8], [3.56, 0.86], [3.5, BASE]], 48)); c.add(SK, lathe([[3.52, BASE], [0.01, BASE + 0.01]], 48)); });
  const rim = (a) => [Math.sin(a) * 3.5, Math.cos(a) * 2.1, Math.atan2(Math.sin(a) / 3.5, Math.cos(a) / 2.1)];
  for (let k = 0; k < 44; k++) { const a = ((k + 0.5) / 44) * TAU, [x, z, r] = rim(a); c.add(G, petal(0.4, 0.44, 0.2, 0.05), x * 0.995, 0.22, z * 0.995, r, 1, 0.02); c.add(G, tube(Array.from({ length: 9 }, (_, q) => { const e = a + (q / 8 - 0.5) * 0.14; return [Math.sin(e) * 3.53, 0.6 + 0.07 * Math.cos((q / 8) * TAU), Math.cos(e) * 2.13]; }), 0.028, 5)); c.add(G, ball(0.05, 6), x, 0.74, z + 0.02, r); } for (const a of [0, 1.05, -1.05, Math.PI]) { const [x, z, r] = rim(a); c.at(x, 0.46, z, r, 1, () => flower(c, a ? 0.34 : 0.46)); }
  c.at(0, BASE, 0, 0, 1, () => {
    // the coils, one ring on each side, tilted towards the visitor
    const T = 0.62, up = [0, Math.cos(T), Math.sin(T)], back = [0, Math.sin(T), -Math.cos(T)];
    for (const s of S2) {
      const o = [s * 1.68, 1.2, -0.3], P = Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * TAU; return [o[0] + s * Math.cos(a) * 1.06, o[1] + back[1] * Math.sin(a) * 0.92, o[2] + back[2] * Math.sin(a) * 0.92]; });
      const F = frames(P, 0.78, up, 56, true); c.add(SK, skin(F, 0, TAU, 20, { size: 0.2 }));
      const edge = s * 0.75, q = (a) => a; void q; const out = F[0].s.x * s > 0 ? Math.abs(edge) : -Math.abs(edge); line(c, F, out, 0.055, 1.02); line(c, F, out * 0.72, 0.04, 1.02); fringe(c, F, out * 1.12, 0.3, 0.46, { step: 0.2, lean: 0.9 }); fringe(c, F, out * 0.84, 0.2, 0.26, { step: 0.17, lean: 1.6, mat: GC });
      const A = F.slice(9, 15).map((f) => ({ ...f, r: f.r * 1.07 })); c.add(GC, skin(A, 0, TAU, 20, { size: 0.16 })); for (const k of [0, A.length - 1]) c.add(G, tube(Array.from({ length: 21 }, (_, i) => spot(A[k], (i / 20) * TAU, 1.02).toArray()), 0.05, 6)); // golden armlet
      for (let i = 0; i < 16; i++) for (const k of [1, 3]) { const f = A[k], a = (i / 16) * TAU, m = f.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.s, Math.sin(a)); c.mat(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(f.t, m), f.t, m).setPosition(spot(f, a, 1.02)), () => c.add(G, leaf(0.3, 0.34, 0.05))); }
      c.at(s * 2.55, 2.0, -0.7, 0, [s * 0.95, 0.95, 0.95], () => flame(c)); // the end of the tail, a flame of gold
    }
    // the breast below the belt
    const F = frames([[0, 0.1, 0.35], [0, 0.8, 0.42], [0, 1.6, 0.3], [0, 2.3, 0.12]], [0.92, 0.95, 0.98, 1.0], [0, 0, 1], 14); c.add(SK, skin(F, 0.42, TAU - 0.42, 20, { size: 0.19 })); const B = frames([[0, 0.1, 0.42], [0, 0.8, 0.52], [0, 1.6, 0.42], [0, 2.3, 0.2]], 0.92, [0, 0, 1], 28); B.forEach((f, k) => { f.r *= [0.97, 1.0, 1.05, 1.03][k % 4]; }); c.add(BL, skin(B, -0.45, 0.45, 8)); for (let k = 1; k < 7; k++) c.add('gNagaL', tube(Array.from({ length: 9 }, (_, i) => spot(B[k * 4], 0.45 * (i / 4 - 1), 1.03).toArray()), 0.028, 4)); const E2 = frames([[0, 0.1, 0.42], [0, 0.8, 0.52], [0, 1.6, 0.42], [0, 2.3, 0.2]], 0.92, [0, 0, 1], 14); for (const s of S2) line(c, E2, s * 0.46, 0.05, 1.05);
    // the seven necks and heads
    NECKS.forEach(([P, R, h, z, turn, lean], i) => { for (const s of i ? S2 : [1]) { const M = P.map(([x, y, q]) => [x * s, y, q]); body(c, M, R, [0, 0.12, 1], { n: i ? 30 : 34, seg: i ? 10 : 14, size: i ? 0.13 : 0.17, plate: i ? 0.22 : 0.3 }); c.at(h[0] * s, h[1], h[2], turn * s, z, () => c.mat(new THREE.Matrix4().makeRotationX(0.16), () => head(c, lean * s))); } });
    // belt: a golden band with leaves above and below, and the flower
    const belt = circlePoly(1, 36).map(([x, y]) => [x * 1.2, y * 0.86]); c.at(0, 0, 0.1, 0, 1, () => { c.add(GC, loft(belt, [[0.0, 1.95], [0.09, 2.15], [0.07, 2.45], [0.0, 2.62]], { mode: 'offset' })); for (const y of [1.94, 2.1, 2.48, 2.62]) c.add(G, loft(belt, [[0.03, y - 0.045], [0.12, y], [0.03, y + 0.045]], { mode: 'offset' }));
      for (let k = 0; k < 34; k++) { const a = (k / 34) * TAU, x = Math.sin(a) * 1.24, z = Math.cos(a) * 0.9, r = Math.atan2(Math.sin(a) / 1.2, Math.cos(a) / 0.86); c.add(G, petal(0.3, 0.46, 0.2, 0.1), x, 2.52, z, r, 1, 0.12); c.add(G, petal(0.3, 0.46, 0.2, 0.1), x, 2.04, z, r, [1, -1, 1], -0.1); c.add(G, petal(0.27, 0.34, 0.25, 0.02), x * 1.05, 2.13, z * 1.05, r, 1, 0); } c.at(0, 2.28, 0.96, 0, 1, () => flower(c, 0.92)); });
    // waves of glass round the foot, highest in the middle
    for (const s of S2) { for (const [x, z, k, r] of [[0.62, 1.42, 1.12, 0.1], [1.42, 1.34, 0.86, 0.25], [2.1, 1.16, 0.7, 0.42], [2.7, 0.86, 0.6, 0.7], [3.12, 0.42, 0.62, 1.15], [3.3, -0.2, 0.55, 1.6]]) c.at(s * x, 0, z, s * r, [-s * k, k, k], () => wave(c)); }
    for (const [x, w, h, z] of [[0, 0.42, 1.25, 1.52], [-0.2, 0.3, 0.85, 1.5], [0.2, 0.3, 0.85, 1.5]]) c.add(BL, leaf(w, h, 0.12), x, 0, z, 0, 1, 0, -x * 1.6);
  });
}
// The long body that comes down beside a stair; pts from the tail to the coils
export function longBody(c, pts, r) {
  const n = 110, F = frames(pts, Array.from({ length: 12 }, (_, k) => r * Math.min(1, 0.2 + k * 0.16)), (u, p) => [0, -1, 0.35], n); c.add(SK, skin(F, 0.7, TAU - 0.7, 16, { size: 0.22 })); const B = F.map((f, k) => ({ ...f, r: f.r * [0.98, 1.05][k % 2] })); c.add(BL, skin(B, -0.72, 0.72, 8)); for (const s of S2) line(c, F, s * 0.72, r * 0.06, 1.02);
  fringe(c, F, Math.PI, r * 0.62, r * 1.05, { step: r * 0.5 }); for (const s of S2) fringe(c, F, s * 2.7, r * 0.34, r * 0.5, { step: r * 0.42 });
  for (const u of [0.42, 0.72]) { const k = Math.round(u * n), A = F.slice(k, k + 5).map((f) => ({ ...f, r: f.r * 1.08 })); c.add(GC, skin(A, 0, TAU, 18, { size: 0.16 })); for (const j of [0, 4]) c.add(G, tube(Array.from({ length: 19 }, (_, i) => spot(A[j], (i / 18) * TAU, 1.02).toArray()), 0.05, 6)); }
  const e = F[0].p; c.at(e.x, e.y, e.z, Math.PI / 2, 0.62, () => flame(c));
}

// Water out of all seven mouths, down into the pool in front (nagaPond in thailamps.js). SPOUTS keeps the arcs in metres of the world, for the drops that fly along them
export const SPOUTS = [];
const LAND = [[0, 8.6], [2.0, 7.9], [3.3, 6.9], [4.0, 5.7]]; // where the water of each pair of heads meets the pool [x, z]
export function spouts(c) {
  NECKS.forEach(([, , h, k, turn], i) => { for (const s of i ? S2 : [1]) { const a = 0.80 * k, A = [s * (h[0] + Math.sin(turn) * a), h[1] + BASE - 0.17 * k, h[2] + Math.cos(turn) * a], B = [s * LAND[i][0], 0.62, LAND[i][1]], up = 0.55 + 0.1 * i, at = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u * u + 4 * up * u * (1 - u) * 0.5, A[2] + (B[2] - A[2]) * u];
    for (const [r, o] of [[0.105, 0], [0.045, 0.10], [0.04, -0.11]]) { const P = Array.from({ length: 13 }, (_, j) => { const p = at(j / 12); return [p[0] + o * (0.5 + j / 9), p[1], p[2] + o * 0.6]; }); c.add('gJetW', tube(P, P.map((_, j) => r * k * (0.75 + 0.75 * (j / 12))), 6)); }
    c.add('gJetW', lathe([[0.02, 0.5], [0.16, 0.34], [0.30, 0.12], [0.62, 0.045], [1.05, 0.02]], 14, false), B[0], 0.62, B[2]); // foam where it falls
    const w = (p) => { const q = V(p).applyMatrix4(c.m); return [q.x, q.y, q.z]; }; SPOUTS.push(Array.from({ length: 9 }, (_, j) => w(at(j / 8)))); } });
}
