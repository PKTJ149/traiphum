// Pieces of the glass city that are used again and again: arcades, columns, lamps, railings, floating islands and glass vimanas.
import * as THREE from 'three';
import { Geo, box, loft, lathe, tube, sheet, cutWall, sweepBar, flatPoly, rectPoly, redentPoly, circlePoly, ball } from '../../core/geo.js';
import { crown, gable as gable0, windowBay, gemStone } from '../thai.js';
import { archPts as archPts0, decal, pearls, petalGeo } from '../palace.js';
import { whiteCol, lotusFlower } from '../grounds.js';
import { crownTree, flowerBush, wisteria } from './flora.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { leaf, flower } from '../h1/parts.js';
import { G } from '../south/parts.js';
import { person } from '../south/front.js';
import { GLASS_SPIRE } from './skins.js';
import { DEEP, TAU, gapsOf, FALLS } from './layout.js';

export { wisteria, G, decal, pearls, flower, leaf, person };
export const archPts = (x, w, y0, y1, kind) => archPts0(x, w, y0, y1, kind === 'cusp' ? 'point' : kind); // plain pointed arches everywhere in this heaven
const RAIL = 1.08; // low enough to look over: the view is the point of this place
// Thin golden line along an arch, with a leaf and a cut stone at its point; seen from both sides
export function archTrim(c, pts, s, z, jewel = 'emerald') {
  const m = (pts.length - 1) / 2, t = pts[m]; c.add(G, sweepBar(pts, 0.17 * s, 2 * z + 0.16 * s)); c.add(G, sweepBar(pts.map(([x, y]) => [t[0] + (x - t[0]) * (1 + 0.62 * s / Math.max(1, Math.abs(pts[0][0] - t[0]))), y + 0.42 * s]), 0.07 * s, 2 * z + 0.08 * s));
  for (const f of [1, -1]) c.at(t[0], t[1], f * (z + 0.06 * s), f > 0 ? 0 : Math.PI, 1, () => { c.add(G, leaf(0.9 * s, 1.7 * s, 0.12 * s), 0, 0.1 * s, 0); diamondOf(c, jewel, 0, 0.72 * s, 0.05 * s, 0.24 * s, 0.4 * s); });
}
// Upright cut stone in a golden frame, facing +z: the green jewel in every gable
export function diamondOf(c, m, x, y, z, w, h) { const P = [[0, h], [-w, 0], [0, -h], [w, 0]]; c.add(G, loft(P.map(([a, b]) => [a * 1.2, b * 1.16]), [[1, 0], [1, w * 0.12], [0.9, w * 0.26], [0.78, w * 0.2]], { top: true }), x, y, z, 0, 1, Math.PI / 2); c.add(m, loft(P, [[1, w * 0.1], [0.98, w * 0.3], [0.45, w * 0.62]], { top: true }), x, y, z, 0, 1, Math.PI / 2); }
// Thai roof of cut diamond: glass gable, thin golden edges, a green stone in the middle
export function gable(c, { stone = 'emerald', ...o }) {
  c.wear({ gold: 'opalStone' }, () => gable0(c, { ...o, tear: false, ped: 'frame' })); const n = o.n ?? 3, s = o.s ?? 1, k = o.k ?? 0.9, r = Math.min(o.w * 0.055, o.h * 0.1); if (o.lod) { c.add(stone, loft([[0, r * 1.5], [-r, 0], [0, -r * 1.5], [r, 0]], [[1, 0], [0.4, r * 0.5]], { top: true }), 0, o.h * Math.pow(k, n - 1) * 0.36, o.z1 - 0.5 * s, 0, 1, Math.PI / 2); return; }
  for (const [on, z, a] of [[o.front ?? true, o.z1, 0], [o.back ?? true, o.z0, Math.PI]]) if (on) c.at(0, o.h * Math.pow(k, n - 1) * 0.38 - (n - 1) * 0.12 * s, z, a, 1, () => { c.at(0, 0, -0.42 * s, 0, 1, () => { diamondOf(c, stone, 0, 0, 0, r, r * 1.65); for (const q of [-1, 1]) { for (const [u, v, w] of [[1.2, 0.0, 1.0], [2.1, -0.55, 0.8]]) c.add(G, tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = t * 4.4; return [q * r * (u + w * (0.55 - 0.42 * t) * Math.sin(a) + w * t * 0.5), r * (v - 0.9 + w * t * 0.9 + w * (0.5 - 0.4 * t) * (1 - Math.cos(a))), r * 0.05]; }), r * 0.07, 5)); diamondOf(c, 'gemAzure', q * r * 3.6, -r * 1.7, 0, r * 0.3, r * 0.48); } c.add(G, leaf(r * 0.6, r * 1.3, r * 0.1), 0, r * 2.05, 0); }); });
}
// ---------- plants. Green, deep pink and pale pink stand side by side; the place alone decides which, so the seeded order of everything else stays
const mix = (x, z) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1; return h < 0.44 ? 'leaf' : h < 0.52 ? 'magnolia' : h < 0.72 ? 'bloomDeep' : h < 0.93 ? 'bloomWhite' : 'bloomRose'; };
const BUSH = ['leaf', 'bloomLilac', 'bloomWhite', 'bloomDeep', 'leaf', 'bloomLilac', 'bloomRose', 'bloomWhite']; // flower bushes
export const gardenTree = (c, x, y, z, s, R, kind, o) => crownTree(c, x, y, z, s, R, kind && kind[0] === '!' ? kind.slice(1) : mix(x, z), o); // a kind that starts with ! is taken as it is
export const bush = (c, x, y, z, r, R, kind) => flowerBush(c, x, y, z, r, R, kind && kind[0] === '!' ? kind.slice(1) : BUSH[Math.floor((Math.abs(Math.sin(z * 12.9898 + x * 78.233) * 43758.5453) % 1) * 8)]);
// Creepers that hang over an edge. pts: the edge as points [x, y, z], outside on the right hand when walking along it from above; len: how far they reach down
const wet = (x, y, z, k) => FALLS.some((f) => Math.abs(f.steps[0][0] - y) < 3 && Math.hypot(f.x - x, f.z - z) < f.w * 0.5 + 0.2 * k);
export function vines(c, pts, R, { len = 5, k = 1, step = 0.8, skip = null, zone = 'vine', dry = false } = {}) {
  const L = new Geo(), B = new Geo(), z0 = c.zone; L.c = []; B.c = []; let run = R() * 50;
  const card = (g, p, n, s, sh) => { const a = R() * TAU, t = new THREE.Vector3(-n[2], 0, n[0]), u = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(n[0] + (R() - 0.5) * 0.9, 0.35 + R() * 0.5, n[2] + (R() - 0.5) * 0.9).normalize(), U = t.multiplyScalar(Math.cos(a)).add(u.multiplyScalar(Math.sin(a))).addScaledVector(N, -0.2).normalize(), W = new THREE.Vector3().crossVectors(N, U).normalize(), b = g.p.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.p.push(p[0] + (U.x * i + W.x * j) * s, p[1] + (U.y * i + W.y * j) * s, p[2] + (U.z * i + W.z * j) * s); g.n.push(N.x, N.y, N.z); g.uv.push((i + 1) / 2, (j + 1) / 2); g.c.push(sh * (0.8 + 0.2 * sh), sh, sh * 0.82); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [-(b[2] - a[2]) / l, 0, (b[0] - a[0]) / l], m = Math.max(1, Math.round(l / (step * k)));
    for (let q = 0; q < m; q++) { const t = (q + R()) / m, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t); run += l / m / k; const w = 0.5 + 0.32 * Math.sin(run * 0.42) + 0.26 * Math.sin(run * 0.17 + 1.3), r1 = R(), ph = R() * TAU; if (w < 0.12 || (!dry && wet(x, y, z, k)) || (skip && skip(x, z))) continue;
      const H = len * (0.22 + 0.95 * w * r1 * r1 + 0.25 * w), e = Math.max(2, Math.ceil(H / (0.42 * k)));
      for (let j = 0; j < 3; j++) card(L, [x + n[0] * (0.1 + R() * 0.7) * k, y + (0.05 + R() * 0.42) * k, z + n[2] * (0.1 + R() * 0.7) * k], n, (0.36 + R() * 0.2) * k, 0.9 + R() * 0.35);
      for (let j = 0; j <= e; j++) { const v = j / e, o = (0.36 + 0.16 * Math.sin(v * 4 + ph)) * k, d = 0.22 * k * Math.sin(v * 6 + ph), p = [x + n[0] * o - n[2] * d, y - H * v, z + n[2] * o + n[0] * d]; card(L, p, n, (0.4 - 0.2 * v) * k, 1.05 - 0.35 * v + (R() - 0.5) * 0.25); if (R() < 0.1 * w) card(B, [p[0] + n[0] * 0.12 * k, p[1], p[2] + n[2] * 0.12 * k], n, 0.26 * k, 1.05); } } }
  c.zone = zone; if (L.p.length) c.add('leafTrue', L); if (B.p.length) c.add('bloomDeep', B); c.zone = z0;
}
export const vineRing = (c, x, y, z, r, R, o = {}) => { const { a0 = 0, a1 = TAU, n = 36 } = o; vines(c, Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; }), R, o); };
// ---------- railings of clear glass: slim cut balusters between glass rails, golden lines no thicker than a finger
const starPetal = petalGeo(0.3, 0.46, 0.95, null, null, 2, 4), starPetal2 = petalGeo(0.28, 0.44, 0.5, null, null, 2, 4);
export function smallLotus(c, x, y, z, s) { c.at(x, y, z, 0, s, () => { c.add(G, lathe([[0.16, 0], [0.24, 0.05], [0.1, 0.11], [0.28, 0.22], [0.24, 0.25]], 10)); for (let k = 0; k < 8; k++) { c.add('lotusPale', starPetal, 0, 0.2, 0, (k / 8) * TAU); if (k % 4 !== 3) c.add('lotusPale', starPetal2, 0, 0.22, 0, ((k + 0.5) / 6) * TAU); } c.add('lamp', lathe([[0.1, 0.22], [0.12, 0.34], [0.004, 0.56]], 7, false)); }); }
export function glassRail(c, L, h, z, posts, s = 1) { // along x from 0 to L; h: height of the ground at x; posts: [x, size, carries a lotus]
  const slant = (x, k, fn) => c.mat(new THREE.Matrix4().set(1, 0, 0, x, k, 1, 0, h(x), 0, 0, 1, z, 0, 0, 0, 1), fn), O = circlePoly(1, 8);
  for (const [x, q, lamp] of posts) if (q > 0.01) c.at(x, h(x), z, 0, s * Math.max(0.8, q), () => { c.add('columnCrystal', loft(O, [[0.21, -0.1], [0.2, 1.12]])); c.add(G, lathe([[0.29, -0.1], [0.29, 0.1], [0.23, 0.18], [0.21, 0.2]], 10)); c.add(G, lathe([[0.21, 0.96], [0.26, 1.02], [0.22, 1.06], [0.29, 1.12], [0.29, 1.18], [0.004, 1.2]], 10)); if (lamp) smallLotus(c, 0, 1.18, 0, 1.15); else c.add('diamond', lathe([[0.1, 1.18], [0.19, 1.34], [0.004, 1.62]], 6)); });
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i][0], b = posts[i + 1][0], l = b - a, m = (a + b) / 2, k = (h(b) - h(a)) / l; if (l < 0.2) continue;
    c.mat(new THREE.Matrix4().set(1, 0, 0, m, k, 1, 0, (h(a) + h(b)) / 2, 0, 0, 1, z, 0, 0, 0, 1), () => {
      c.add('opalRail', box(l, 0.13 * s, 0.24 * s), 0, 0.02 * s, 0); c.add('opalRail', box(l, 0.12 * s, 0.3 * s), 0, 0.92 * s, 0); for (const [y, t, d] of [[0.15, 0.025, 0.2], [0.885, 0.03, 0.33], [0.72, 0.022, 0.08]]) c.add(G, box(l, t * s, d * s), 0, y * s, 0);
      for (const f of [1, -1]) c.add(G, box(l, 0.022 * s, 0.03 * s), 0, 1.035 * s, f * 0.13 * s); c.add('railPane', flatPoly([[-l / 2, 0.16 * s], [l / 2, 0.16 * s], [l / 2, 0.89 * s], [-l / 2, 0.89 * s]], 0)); const mid = l > 2.6 * s, n = Math.max(2, Math.round(l / (0.5 * s))); for (let q = 1; q < n; q++) { const x = -l / 2 + (q * l) / n; if (mid && Math.abs(x) < 0.42 * s) continue; c.add('opalRail', loft(circlePoly(0.048 * s, 6), [[1, 0.16 * s], [0.8, 0.5 * s], [1, 0.89 * s]]), x, 0, 0); }
      if (mid) { const P = (r, w) => [[0, r], [-w * 0.42, r * 0.42], [-w, 0], [-w * 0.42, -r * 0.42], [0, -r], [w * 0.42, -r * 0.42], [w, 0], [w * 0.42, r * 0.42]].map(([x, y]) => [x * s, y * s + 0.52 * s]).reverse(); const Q = (r, w) => P(r, w).reverse(); c.add(G, cutWall(P(0.36, 0.34).reverse(), [Q(0.29, 0.27)], 0.1 * s), 0, 0, -0.05 * s); for (let q = 0; q < 4; q++) for (const f of [1, -1]) c.add('diamond', leaf(0.12 * s, 0.2 * s, 0.04 * s, 0, f), 0, 0.52 * s, 0, 0, 1, 0, q * 1.571); }
    });
  }
}
export function fence(c, x0, z0, x1, z1, y, { s = RAIL, gap = 6, lamp = 1, solid = true, ends = [1, 1] } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / gap)); c.at(x0, y, z0, a, 1, () => glassRail(c, L, () => 0, 0, Array.from({ length: n + 1 }, (_, k) => [(k / n) * L, (k === 0 && !ends[0]) || (k === n && !ends[1]) ? 0.0001 : 1, lamp > 0 && k % lamp === 0]), s));
  if (solid) { const m = Math.ceil(L / 0.8); for (let k = 0; k <= m; k++) post(lerp(x0, x1, k / m), lerp(z0, z1, k / m), 0.45, y - 1, y + 3); }
}
export function ringFence(c, x, z, r, y, gaps, { n = 40, lamp = 1, a0 = 0, a1 = TAU, s = RAIL } = {}) {
  const full = a1 - a0 > TAU - 0.01, open = (t) => gaps.some(([g, w]) => Math.abs((((t - g + Math.PI) % TAU) + TAU) % TAU - Math.PI) < w), at = (a) => [x + Math.sin(a) * r, z + Math.cos(a) * r], st = (a1 - a0) / n;
  for (let k = 0; k < n; k++) { const a = a0 + k * st, m = a + st / 2; if (open(m)) continue; const last = full ? open(m + st) : k === n - 1 || open(m + st); fence(c, ...at(a), ...at(a + st), y, { gap: 9, lamp, s, ends: [1, last ? 1 : 0], solid: false }); }
  const m = Math.ceil((Math.abs(a1 - a0) * r) / 0.75); for (let k = 0; k <= m; k++) { const a = lerp(a0, a1, k / m); if (!gaps.some(([g, w]) => Math.abs((((a - g + Math.PI) % TAU) + TAU) % TAU - Math.PI) < w - 0.03)) post(...at(a), 0.42, y - 1.2, y + 3); }
}
// Golden star with drops of crystal that hangs in every archway; y: where its chain is fixed
export function starLamp(c, x, y, z, s = 1, drop = 1.6) { c.at(x, y, z, 0, 1, () => { c.add(G, tube([[0, 0, 0], [0, -drop, 0]], 0.025 * s, 4)); c.at(0, -drop, 0, 0, s, () => { c.add(G, lathe([[0.05, 0.1], [0.34, -0.05], [0.4, -0.1], [0.1, -0.16]], 10)); c.add('starLamp', lathe([[0.01, -1.15], [0.17, -0.5], [0.26, -0.3], [0.08, -0.12]], 6)); for (let k = 0; k < 6; k++) c.at(0, 0, 0, (k / 6) * TAU, 1, () => { c.add('starLamp', lathe([[0.01, -0.1], [0.075, 0.1], [0.01, 0.42]], 5), 0, 0, 0.4); c.add('diamond', lathe([[0.01, -0.62], [0.06, -0.4], [0.01, -0.2]], 5), 0, 0, 0.36); }); }); }); }
export const spireOf = (c, r, o) => c.wear(GLASS_SPIRE, () => crown(c, r, { petal: 'diamond', ring: 'spireGlass', ...o })); // the agreed slender spire, in glass and gold

// ---------- light and stone
export function crystals(c, n, h, R, m = 'crystalShard', spread = 0.32) { // a cluster of tall clear crystals growing out of the ground
  for (let k = 0; k < n; k++) { const a = k * 2.4 + R() * 0.6, q = k ? h * spread * (0.35 + 0.65 * R()) * Math.sqrt(k / n) : 0, H = h * (k ? 0.35 + 0.45 * R() : 1), r = H * (0.085 + R() * 0.03), l = k ? 0.16 + R() * 0.3 : 0.04; c.add(m, loft(circlePoly(r, 6), [[0.82, -0.2], [1, H * 0.12], [0.94, H * 0.74], [0.02, H]]), Math.sin(a) * q, 0, Math.cos(a) * q, R() * 3, 1, Math.cos(a) * l, -Math.sin(a) * l); }
}
export const HEART = [1, 0.95, 0.90], TIP = [0.98, 0.50, 0.82], TIP2 = [0.80, 0.52, 0.98];
export function lotusOf(c, s, m = 'lotusGem', rings = [[8, 0.98, 0.86, 0], [8, 1.0, 0.5, 0.5], [6, 0.9, 0.22, 0]]) { // open lotus of clear petals with a light in its heart
  for (const [n, L, t, o] of rings) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.at(0, 0, 0.06 * s, 0, 1, () => c.add(m, petalGeo(0.56 * s, L * s, t, HEART, k % 3 ? TIP : TIP2, 4, 7)))); c.add('lamp', lathe([[0.06, 0.02], [0.2, 0.22], [0.16, 0.46], [0.004, 0.82]].map(([a, b]) => [a * s, b * s]), 9, false));
}
export function lotusLight(c, x, y, z, s = 1, h = 1.5, solid = true) { // glass pillar with golden bands, carrying a crystal lotus lamp
  c.at(x, y, z, 0, 1, () => {
    const P = rectPoly(1.0 * s, 1.0 * s); if (h) { c.add('opalStone', loft(P, [[0.16 * s, 0], [0.16 * s, 0.2 * s], [0, 0.34 * s]], { mode: 'offset' })); c.add('crystalWall', loft(P, [[0, 0.34 * s], [0, h * s - 0.3 * s]], { mode: 'offset' })); c.add(G, loft(P, [[0.01, 0.34 * s], [0.06 * s, 0.4 * s], [0.01, 0.47 * s]], { mode: 'offset' })); c.add('opalStone', loft(P, [[0, h * s - 0.32 * s], [0.07 * s, h * s - 0.24 * s], [0.05 * s, h * s - 0.16 * s], [0.17 * s, h * s - 0.06 * s], [0.17 * s, h * s]], { mode: 'offset', top: true })); for (const [e, t] of [[0.07, 0.24], [0.175, 0.03]]) c.add(G, loft(P, [[e * s, (h - t - 0.035) * s], [(e + 0.03) * s, (h - t) * s], [e * s, (h - t + 0.035) * s]], { mode: 'offset' })); for (let q = 0; q < 4; q++) c.at(0, h * s * 0.5, 0, (q * Math.PI) / 2, 1, () => gemStone(c, q % 2 ? 'emerald' : 'gemAzure', 0, 0, 0.5 * s, 0.13 * s)); }
    c.at(0, h * s, 0, 0, s, () => { c.add('opalStone', lathe([[0.42, 0], [0.46, 0.06], [0.2, 0.16], [0.24, 0.24], [0.5, 0.4], [0.55, 0.47]], 18)); c.add(G, lathe([[0.54, 0.44], [0.58, 0.49], [0.4, 0.54]], 18)); c.add(G, lathe([[0.19, 0.17], [0.27, 0.2], [0.23, 0.24]], 12)); for (let k = 0; k < 10; k++) c.at(0, 0.36, 0, (k / 10) * TAU, 1, () => c.add(G, leaf(0.3, 0.4, 0.03, 0.1), 0, 0, 0.44)); c.at(0, 0.48, 0, 0, 1.25, () => lotusOf(c, 1)); });
  }); if (solid) post(x, z, 0.72 * s, y - 1, y + 5);
}
export function glassColumn(c, h, r, seg = 12) { // clear shaft on a glass foot, golden rings, lotus head of glass
  const O = circlePoly(1, 8); c.add('opalStone', loft(O, [[r * 1.7, 0], [r * 1.7, r * 0.55], [r * 1.3, r * 0.85], [r * 1.3, r * 1.3]], { top: true })); c.add('columnCrystal', loft(O, [[r, r * 1.2], [r * 0.9, h - r * 2.6]]));
  for (const [y, q, t] of [[r * 0.62, 1.66, 0.12], [r * 1.4, 1.12, 0.14], [h * 0.34, 1.02, 0.12], [h - r * 2.7, 1.02, 0.16], [h - r * 0.12, 1.78, 0.14]]) c.add(G, lathe([[r * (q - 0.1), y - r * t], [r * (q + 0.06), y], [r * (q - 0.1), y + r * t]], 10));
  c.add('opalStone', loft(O, [[r * 0.92, h - r * 2.6], [r * 1.05, h - r * 1.7], [r * 1.7, h - r * 0.4], [r * 1.7, h]])); for (let k = 0; k < 4; k++) c.at(0, h - r * 2.5, 0, ((k + 0.5) / 4) * TAU, 1, () => c.add(G, leaf(r * 0.7, r * 1.9, r * 0.1, r * 0.5), 0, 0, r * 0.98));
}
// One arched opening in gold with its glass; lit: what fills it (null = open)
export function bay(c, w, h, { lit = 'glassPane', s = 0.5, gem = 'emerald', bars = true } = {}) {
  const A = archPts(0, w, h * 0.56, h, 'cusp'); if (lit) c.add(lit, flatPoly([[w / 2, 0], [-w / 2, 0], ...A].reverse(), 0.02)); archTrim(c, A, s, 0.08, gem);
  for (const q of [-1, 1]) { c.add('opalStone', loft(rectPoly(0.3 * s + 0.08, 0.34), [[0.06, 0], [0.06, 0.3 * s], [0, 0.4 * s], [0, h * 0.55]], { mode: 'offset', top: true }), q * (w / 2 + 0.04), 0, 0); c.add(G, box(0.05, h * 0.56, 0.38), q * (w / 2 - 0.1 * s), 0, 0); }
  if (bars && lit) { for (const x of w > 3 ? [-w / 4, 0, w / 4] : [0]) c.add(G, box(0.07, h * (x ? 0.66 : 0.8), 0.1), x, 0, 0.03); for (const y of [0.26, 0.52]) c.add(G, box(w, 0.07, 0.1), 0, h * y, 0.03); }
}
// Crystal arcade under a terrace, facing +z: open arches with light behind them, gold bands and emerald keystones
export function arcadeFront(c, x0, x1, z, y0, y1, { pitch = 7.5, d = 1.2 } = {}) {
  const L = x1 - x0, H = y1 - y0, n = Math.max(1, Math.round(L / pitch)), w = L / n; c.at((x0 + x1) / 2, y0, z, 0, 1, () => {
    const A = (cx) => archPts(cx, w - 2.0, H * 0.46, H - 1.75, 'cusp'), X = (k) => -L / 2 + (k + 0.5) * w; c.add('crystalWall', cutWall([[-L / 2, 0], [L / 2, 0], [L / 2, H - 0.9], [-L / 2, H - 0.9]], Array.from({ length: n }, (_, k) => [[X(k) + w / 2 - 1.0, 0.01], [X(k) - w / 2 + 1.0, 0.01], ...A(X(k))]), d), 0, 0, -d / 2);
    for (let k = 0; k < n; k++) if (k % 2) starLamp(c, X(k), H - 1.9, -d / 2, 1.1, 1.0);
    for (let k = 0; k < n; k++) c.at(X(k), 0, 0, 0, 1, () => { archTrim(c, A(0), 0.62, 0.04, k % 2 ? 'gemAzure' : 'emerald'); });
    for (let k = 0; k <= n; k++) c.at(-L / 2 + k * w, 0, 0.12, 0, 1, () => { c.add('crystalWall', loft(rectPoly(1.0, 0.7), [[0.12, 0], [0.12, 0.5], [0, 0.7], [0, H - 1.4]], { mode: 'offset' })); for (const y of [0.7, H * 0.44, H - 1.7]) c.add(G, loft(rectPoly(1.0, 0.7), [[0.01, y], [0.1, y + 0.1], [0.1, y + 0.22], [0.01, y + 0.32]], { mode: 'offset' })); gemStone(c, 'gemRose', 0, H * 0.44 + 0.95, 0.36, 0.2); c.add(G, leaf(0.8, 1.5, 0.12), 0, H * 0.44 + 1.3, 0.34); });
    cornice(c, L, H, 0);
  });
}
export function cornice(c, L, y, z, d = 0.5) { // glass crown moulding along x between thin golden lines, with small petals and stones
  c.add('opalStone', loft(rectPoly(L, d), [[0, y - 0.95], [0.18, y - 0.8], [0.18, y - 0.55], [0.36, y - 0.3], [0.36, y]], { mode: 'offset', top: true, bottom: true }), 0, 0, z - d / 2 + 0.1); for (const [p, q] of [[y - 0.8, 0.2], [y - 0.3, 0.4], [y - 0.06, 0.4]]) c.add(G, box(L + 0.4, 0.06, 0.08), 0, p, z + q - 0.2 + 0.12);
  const n = Math.round(L / 1.3); for (let k = 0; k < n; k++) { const x = -L / 2 + ((k + 0.5) * L) / n; c.add(k % 2 ? G : 'opalRail', leaf(0.6, 0.55, 0.05), x, y - 0.8, z + 0.3, 0, 1, 0, Math.PI); if (k % 4 === 1) diamondOf(c, ['emerald', 'gemAzure'][((k / 4) | 0) % 2], x, y - 0.56, z + 0.27, 0.1, 0.16); }
}
// Railing between two points that may lie at different heights
export function railTo(c, a, b, { s = 1.1, gap = 5, lamp = 0, ends = [1, 1], solid = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / gap)), h = (x) => ((b[1] - a[1]) * x) / L; c.at(a[0], a[1], a[2], Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 1, () => glassRail(c, L, h, 0, Array.from({ length: n + 1 }, (_, k) => [(k / n) * L, (k === 0 && !ends[0]) || (k === n && !ends[1]) ? 0.0001 : 1, lamp > 0 && k % lamp === 0]), s));
  if (solid) { const m = Math.ceil(L / 0.8); for (let k = 0; k <= m; k++) { const t = k / m, y = lerp(a[1], b[1], t); post(lerp(a[0], b[0], t), lerp(a[2], b[2], t), 0.45, y - 1, y + 3); } }
}
export function lozenge(c, m, x, y, z, w, h, ry = 0) { // large jewel set flat into the floor in a golden frame
  c.at(x, y, z, ry, 1, () => { const q = (k) => [[0, h * k], [w * k * 0.3, h * k * 0.3], [w * k, 0], [w * k * 0.3, -h * k * 0.3], [0, -h * k], [-w * k * 0.3, -h * k * 0.3], [-w * k, 0], [-w * k * 0.3, h * k * 0.3]]; c.add(G, loft(q(1.18), [[1, 0], [1, 0.02], [0.96, 0.03]], { top: true })); c.add(m, loft([[0, h], [w, 0], [0, -h], [-w, 0]], [[0.8, 0.03], [0.8, 0.04], [0.4, 0.055]], { top: true })); });
}
// ---------- floating islands: a paved disc on a cup of crystal, with pearls hanging from its rim
export function islet(c, P, seed, { garland = true, rails = true, floor = 'floorGlass', depth = 1, lamp = 1 } = {}) {
  const { x, y, z, r } = P, gaps = gapsOf(P), n = 48; c.at(x, y, z, 0, 1, () => {
    c.add(floor, loft(circlePoly(r, 60), [[1.0, -0.05], [1.0, 0]], { top: true })); c.add('opalStone', lathe([[r * 0.93, -1.5], [r * 0.98, -1.2], [r * 0.98, -0.5], [r * 1.02, -0.25], [r * 1.02, 0]], 60)); for (const [q, h] of [[1.022, -0.2], [0.982, -0.9]]) c.add(G, lathe([[r * q, h - 0.08], [r * q + 0.07, h], [r * q, h + 0.08]], 60));
    cup(c, r, seed, depth); if (garland) for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, b = ((k + 1) / 14) * TAU, p = (t) => [Math.sin(t) * r * 1.0, -1.1, Math.cos(t) * r * 1.0]; pearls(c, p(a), p(b), 0.9, 12); if (k % 2) { c.add('pearlBead', tube([p(a), [p(a)[0], -3.4 - (k % 4), p(a)[2]]], 0.05, 4)); c.add('diamond', lathe([[0.01, -0.9], [0.2, -0.5], [0.06, 0]], 6), p(a)[0], -3.4 - (k % 4), p(a)[2]); } }
  });
  if (rails) ringFence(c, x, z, r - 0.6, y, gaps, { n: Math.max(16, Math.round(r * 1.4)), garland: false, lamp });
}
export function cup(c, r, seed, depth = 1) { // crystal underside, tapering to a point
  const h = (k) => Math.sin(k * 2.1 + seed) * 0.5 + Math.sin(k * 5.3 + seed * 2) * 0.5, N = 18, P = (j, k) => { const t = j / 5, q = r * (0.94 * Math.pow(1 - t, 0.72) + 0.012) * (1 + 0.1 * h(k + j) * (j ? 1 : 0)), a = ((k + (j % 2) * 0.5) / N) * TAU; return [Math.sin(a) * q, -1.3 - r * 0.95 * depth * (t * 0.35 + t * t * 0.65) * (1 + 0.07 * h(k * 3 + j)), Math.cos(a) * q]; };
  const g = { p: [], n: [], uv: [], i: [], c: null }, V = (p) => new THREE.Vector3(...p), tri = (a, b, d) => { const m = V(b).sub(V(a)).cross(V(d).sub(V(a))).normalize(), k = g.p.length / 3; if (!(m.length() > 0.5)) return; const o = V(a).add(V(b)).add(V(d)); o.y = 0; if (m.x * o.x + m.z * o.z < 0) { m.negate(); [b, d] = [d, b]; } for (const q of [a, b, d]) { g.p.push(...q); g.n.push(m.x, m.y, m.z); g.uv.push(q[0], q[1]); } g.i.push(k, k + 1, k + 2); };
  for (let j = 0; j < 5; j++) for (let k = 0; k < N; k++) { const a = P(j, k), b = P(j, k + 1); if (j % 2) { tri(a, b, P(j + 1, k + 1)); tri(a, P(j + 1, k + 1), P(j + 1, k)); } else { tri(a, b, P(j + 1, k)); tri(b, P(j + 1, k + 1), P(j + 1, k)); } } c.add('cupCrystal', g);
}
// Curved flower bed with an opal kerb; what: [material of the blossom, ...]
export function bedRing(c, P, a0, a1, r0, r1, R, { trees = 1, size = 2, kinds = ['pink'], bushes = 7, solid = true, blooms = ['bloomRose', 'bloomMist', 'bloomPearl'] } = {}) {
  const { x, y, z } = P, n = Math.max(4, Math.ceil(((a1 - a0) * r1) / 1.3)), at = (a, r, h = 0) => [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r], H = 0.55, z0 = c.zone;
  for (const [r, s] of [[r0, -1], [r1, 1]]) { c.add('opalStone', sheet((u, v) => at(lerp(a0, a1, u), r, v * H), n, 1, { up: [0, 0, 1] })); c.add(G, sheet((u, v) => at(lerp(a0, a1, u), r - s * v * 0.34, H), n, 1, { up: [0, 1, 0] })); } for (const a of [a0, a1]) c.at(...at(a, (r0 + r1) / 2), a, 1, () => c.add('opalStone', box(0.34, H, r1 - r0)));
  c.add('grass', whiteCol(sheet((u, v) => at(lerp(a0, a1, u), lerp(r0 + 0.3, r1 - 0.3, v), H - 0.06 + 0.24 * Math.sin(v * Math.PI)), n, 3, { up: [0, 1, 0], uv: (u, v) => [u * (a1 - a0) * r1, v * (r1 - r0)] })));
  c.zone = 'grove'; for (let k = 0; k < trees; k++) { const [X, , Z] = at(lerp(a0, a1, (k + 0.5) / trees), lerp(r0, r1, 0.4 + R() * 0.2)); gardenTree(c, X, y + H, Z, size * (0.85 + R() * 0.35), R, kinds[k % kinds.length], { rootR: 1, style: ['wide', 'lean', 'wide', 'mid'][Math.floor(R() * 4)] }); }
  for (let k = 0; k < bushes; k++) { const [X, , Z] = at(lerp(a0 + 0.06, a1 - 0.06, R()), lerp(r0 + 0.7, r1 - 0.7, R())); bush(c, X, y + H - 0.05, Z, 0.5 + R() * 0.6, R, blooms[k % blooms.length]); } c.zone = z0;
  if (solid) { const m = Math.ceil(((a1 - a0) * r1) / 0.8); for (let k = 0; k <= m; k++) for (const r of [r0 + 0.2, r1 - 0.2]) { const [X, , Z] = at(lerp(a0, a1, k / m), r); post(X, Z, 0.42, y - 1, y + 3); } const q = Math.ceil((r1 - r0) / 0.8); for (let k = 0; k <= q; k++) for (const a of [a0, a1]) { const [X, , Z] = at(a, lerp(r0, r1, k / q)); post(X, Z, 0.42, y - 1, y + 3); } }
}
export function flowerBowl(c, x, y, z, k, R, kind = 'bloomRose', solid = true) { // golden bowl of blossom with a few crystals
  c.at(x, y, z, 0, k, () => { c.add('gold', lathe([[0.62, 0], [0.62, 0.12], [0.36, 0.26], [0.3, 0.42], [0.62, 0.62], [1.0, 1.0], [1.08, 1.3], [1.16, 1.4], [1.16, 1.5], [0.9, 1.5]], 22)); for (let q = 0; q < 8; q++) c.at(0, 0.98, 0, (q / 8) * TAU, 1, () => gemStone(c, ['emerald', 'gemAzure', 'gemRose', 'gemAmethyst'][q % 4], 0, 0.1, 1.02, 0.13)); });
  const z0 = c.zone; c.zone = 'grove'; for (const [a, b, q] of [[0, 0, 1.0], [0.55, 0.2, 0.72], [-0.5, 0.3, 0.7], [0.05, -0.55, 0.72]]) bush(c, x + a * k, y + 1.45 * k + q * 0.1, z + b * k, q * k, R, kind); c.zone = z0; if (solid) post(x, z, 1.1 * k, y - 1, y + 4);
}
export function coral(c, h, R, seed = 0) { // branching coral
  const limb = (p, d, L, r, k) => { const m = p.clone().addScaledVector(d, L * 0.5).add(new THREE.Vector3((R() - 0.5) * L * 0.2, 0, (R() - 0.5) * L * 0.2)), e = p.clone().addScaledVector(d, L); c.add('coralGem', tube([p, m, e], [r, r * 0.8, k ? r * 0.62 : r * 0.35], 6)); if (!k) { c.add('coralGem', ball(r * 0.5, 6), e.x, e.y, e.z); return; } for (let q = 0; q < 2 + (k > 2 ? 1 : 0); q++) { const a = R() * TAU, v = d.clone().add(new THREE.Vector3(Math.cos(a) * 0.75, 0.2, Math.sin(a) * 0.75)).normalize(); limb(q ? m : e, v, L * (0.62 + R() * 0.2), r * 0.66, k - 1); } };
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + seed; limb(new THREE.Vector3(Math.cos(a) * h * 0.06, -0.1, Math.sin(a) * h * 0.06), new THREE.Vector3(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(), h * 0.36, h * 0.05, 3); }
}
export const pondLotus = (c, x, y, z, s, R) => { const white = Math.abs(Math.sin(x * 7.13 + z * 3.71) * 917.3) % 1 < 0.34; c.at(x, y + 0.3 * s, z, R() * 3, s, () => { for (const [n, L, t, o] of [[10, 0.98, 1.12, 0], [9, 0.98, 0.78, 0.5], [7, 0.86, 0.44, 0], [5, 0.66, 0.16, 0.5]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.add(white ? 'lotusWhite' : 'lotusLight', white ? petalGeo(0.56, L, t, [1, 0.97, 0.9], [1, 0.95, 0.98], 4, 6) : petalGeo(0.56, L, t, [1, 0.92, 0.96], [1, 0.42 + t * 0.12, 0.72], 4, 6))); c.add('lamp', ball(0.13, 9), 0, 0.2, 0); }); };

// ---------- glass vimanas
// A tower of several storeys: crystal walls, golden corners, lit arches, gem roofs on four sides and a tall spire. w: width of the ground floor.
export function prasat(c, w, { floors = 3, top = 2.7, lod = 1, base = 0, arms = true } = {}) {
  const far = c.zone === 'far', P = redentPoly(1); if (base) { c.add('opalStone', loft(rectPoly(w * 1.24, w * 1.24), [[0.2, 0], [0.2, base * 0.2], [0, base * 0.35], [0, base * 0.8], [0.24, base]], { mode: 'offset', top: true })); c.add(G, loft(rectPoly(w * 1.24, w * 1.24), [[0.02, base * 0.5], [0.12, base * 0.56], [0.02, base * 0.62]], { mode: 'offset' })); }
  let y = base; for (let i = 0; i < floors; i++) { const a = (w / 2) * Math.pow(0.74, i), h = w * 0.62 * Math.pow(0.86, i); c.at(0, y, 0, 0, 1, () => {
    c.add('crystalWall', loft(P, [[a * 0.94, 0], [a * 0.94, h]])); c.add('opalStone', loft(P, [[a * 1.0, 0], [a * 1.0, h * 0.05], [a * 0.95, h * 0.08]])); c.add('opalStone', loft(P, [[a * 0.95, h * 0.86], [a * 1.04, h * 0.91], [a * 1.04, h * 0.95], [a * 1.14, h], [a * 1.14, h * 1.03], [a * 0.8, h * 1.05]])); for (const [q, t] of [[1.05, 0.93], [1.15, 1.015]]) c.add(G, loft(P, [[a * q, h * (t - 0.012)], [a * (q + 0.008), h * t], [a * q, h * (t + 0.012)]]));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { c.wear({ gold: 'crystalWall' }, () => { c.at(0, h * 0.09, a * 0.95, 0, 1, () => windowBay(c, a * 0.52, h * 0.8, 'glowGem')); for (const s of [-1, 1]) { if (!far) c.at(s * a * 0.5, h * 0.12, a * 0.95, 0, 1, () => windowBay(c, a * 0.18, h * 0.62, 'glowGem')); c.add(G, box(a * 0.07, h * 0.9, a * 0.07), s * a * 0.8, 0, a * 0.8); } });
      if (arms && i < 2) c.at(0, h * 1.0, 0, 0, 1, () => gable(c, { w: a * 1.34, h: a * 1.12, z0: 0, z1: a * 1.2, n: far ? 1 : 2, step: a * 0.16, back: false, s: a * 0.1, lod: 1, cv: 0.72, soffit: false })); });
  }); y += h * 1.03; }
  const r = (w / 2) * Math.pow(0.74, floors - 1); c.at(0, y, 0, 0, 1, () => { c.add('crystalWall', loft(P, [[r * 0.8, 0], [r * 0.76, r * 0.5]])); c.add('gold', loft(P, [[r * 0.76, r * 0.42], [r * 0.9, r * 0.5], [r * 0.9, r * 0.56]], { top: true })); c.at(0, r * 0.54, 0, 0, 1, () => spireOf(c, r * 0.82, { H: w * top * Math.pow(0.92, floors - 2), tiers: 5, lod, seg: 8 })); }); return y;
}
export const slab = (c, x0, x1, z0, z1, y, floor = 'floorGlass') => { const w = x1 - x0, d = Math.abs(z1 - z0); c.add(floor, loft(rectPoly(w, d), [[0, y - 0.05], [0, y]], { mode: 'offset', top: true }), (x0 + x1) / 2, 0, (z0 + z1) / 2); };
export { crown, gemStone, windowBay, lotusFlower, wall, post };
