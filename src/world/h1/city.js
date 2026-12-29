// One walled city: fortress terrace, grand naga stair, forecourt with its guardian gate, and the palace hall you can walk into.
// Everything is written once, in the city's own axes (front = +z, terrace floor = 0); the theme file adds what makes each city unique.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, flatPoly, cutWall, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { crown, stairs, rail } from '../thai.js';
import { petalGeo, arcadeWall, pearls, drop, chandelier, lotusLamp, urn, decal, lantern, palaceBody, BODY } from '../palace.js';
import { cliff, whiteCol } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { rng, lerp } from '../../core/util.js';
import { T, spouts } from './layout.js';
import { village, lagoon, flatTop, hall } from './village.js';
import { goldGate, giantKing } from './monuments.js';
import { DRESS } from '../west/skins.js';
import { leaf, fortWall, crenel, tower, shaft, throne, flower, pedestal, banner, TAU } from './parts.js';
import { serpent, F } from './figures.js';

// The main building is the great palace of Tavatimsa, moved here and made smaller: K is the scale (width, height, depth).
const ZF = 8, ZB = -16, K = [0.7, 0.7, (ZF - ZB) / (BODY.Zf - BODY.Zb)], W = BODY.W * K[0], H = BODY.H * K[1]; // hall: front wall, back wall, half width, ceiling
const TR = 3.9; // half width of a corner tower
export const HALL = { W, ZF, ZB, H };

export function buildCity(c, C, S) {
  const fr = C.fr(), R = rng(C.x * 7 + C.z + 500);
  c.wear(DRESS[C.id], () => c.at(C.x, C.y, C.z, C.ry, 1, () => {
    c.zone = C.id + 'land'; ground(c, C, fr, S, R);
    c.zone = C.id; terrace(c, C, fr, S); square(c, C, fr, S, R); outside(c, C, fr, S);
    if (S.lagoon) lagoon(c, C, fr, R, S); c.zone = C.id; village(c, C, fr, S, R); c.zone = C.id;
    c.zone = C.id + 'in'; interior(c, C, fr, S);
    S.build(c, fr, C, R); c.zone = 'statue'; const [kx, kz, ka, ky, ks] = S.king || C.f < 20 ? [-38, -96, 0.1, 25, 44] : [-62, -92, 0.12, 17, 48]; c.at(C.m * kx, ky, kz, C.m * ka, 1, () => giantKing(c, C.id, ks, C.x + 400));
  }));
}

// ---------- the rock, the walls and the paving of the lower town
export function ground(c, C, fr, S, R, falls = spouts(C)) {
  const P = C.edge, y = -C.D, ring = [...P, P[0]], pts = [], WALL = 5.2;
  c.add('floor', flatTop(P, y));
  for (let k = 0; k + 1 < ring.length; k++) { const [a, b] = ring[k], [d, e] = ring[k + 1], n = Math.ceil(Math.hypot(d - a, e - b) / 1.6); for (let q = 0; q < n; q++) { const x = lerp(a, d, q / n), z = lerp(b, e, q / n); let o = 0.4; for (const f of falls) { const t = Math.hypot(x - f.x, z - f.z) / (f.w * 0.62); if (t < 1.5) o = Math.min(o, 0.4 - 1.6 * (1 - Math.min(1, t * t))); } const L = Math.hypot(d - a, e - b); pts.push([x - ((e - b) / L) * o, z + ((d - a) / L) * o]); } } pts.push(pts[0]);
  c.wear({ rock: 'rockWild' }, () => cliff(c, pts, -C.y - 10, y - WALL + 0.3, C.x + 300, { bulge: 2.3, flare: 0.34, green: 1.1, max: 420 }));
  c.zone = C.id;
  for (let k = 0; k + 1 < ring.length; k++) { // one straight piece of town wall per edge: enamel panels, battlements, a spire at every corner
    const [a, b] = ring[k], [d, e] = ring[k + 1], L = Math.hypot(d - a, e - b), ry = Math.atan2(-(e - b), d - a), cut = C.open.map(([x, z]) => ((x - a) * (d - a) + (z - b) * (e - b)) / L).filter((u, i) => { const [x, z] = C.open[i], t = Math.max(0, Math.min(L, u)); return Math.hypot(a + ((d - a) * t) / L - x, b + ((e - b) * t) / L - z) < 3; });
    c.at((a + d) / 2, y, (b + e) / 2, ry, 1, () => { fortWall(c, L, WALL, { bay: 5, rows: 1 }); });
    const parts = cut.length ? [[0, cut[0] - 3.7], [cut[0] + 3.7, L]] : [[0, L]]; for (const [u, v] of parts) if (v - u > 0.6) { c.at((a + d) / 2, y, (b + e) / 2, ry, 1, () => c.at((u + v) / 2 - L / 2, 0, -0.5, 0, 1, () => crenel(c, v - u, { gap: 1.3, post: 5 }))); const n = Math.ceil((v - u) / 0.8); for (let q = 0; q <= n; q++) { const t = u + ((v - u) * q) / n; fr.post(a + ((d - a) * t) / L + ((e - b) / L) * 0.5, b + ((e - b) * t) / L - ((d - a) / L) * 0.5, 0.55, y - 1, y + 3); } }
    c.at(a + ((e - b) / L) * 0.3, y, b - ((d - a) / L) * 0.3, ry, 1, () => { c.add('gold', loft(rectPoly(1.5, 1.5), [[0.16, -WALL], [0.16, -WALL + 1], [0, -WALL + 1.3], [0, -0.4], [0.16, -0.1], [0.05, 0.2], [0, 0.5], [0, 2.1], [0.24, 2.5], [0.24, 2.75]], { mode: 'offset', top: true })); for (let q = 0; q < 4; q++) c.at(0, 1.3, 0, (q * Math.PI) / 2, 1, () => flower(c, 0, 0, 0.77, 0.3)); c.at(0, 2.75, 0, 0, 1, () => crown(c, 1.25, { H: 7.6, tiers: 4, lod: 1 })); }); fr.post(a, b, 1.3, y - 1, y + 5);
  }
  for (const f of falls) c.at(f.x, y - 4.6, f.z, f.a, 1, () => { c.add('gold', loft(rectPoly(f.w + 0.8, 1.4), [[0, -0.5], [0.16, -0.3], [0.16, 0]], { mode: 'offset', top: true, bottom: true }), 0, 0, -0.4); }); // golden lip under each waterfall
  // the golden gate of the city
  c.zone = 'gate'; const g = C.gate, s = 0.82; c.at(g.x, y, g.z, g.a, s, () => goldGate(c, { a: 4.1, wings: false, flags: true, gems: ['gem', 'crystal', 'gem', 'glass'] })); const sn = Math.sin(g.a), cs = Math.cos(g.a); for (const q of [-1, 1]) for (const u of [4.0, 5.2, 6.2]) fr.post(g.x + cs * q * u, g.z - sn * q * u, 0.95, y - 1, y + 10);
  if (C.open[1]) { const [x, z] = C.open[1]; for (const q of [-1, 1]) { c.at(x - C.m * 0.4, y, z + q * 4.6, 0, 1, () => { c.add('gold', loft(rectPoly(1.5, 1.5), [[0.2, 0], [0.2, 0.4], [0, 0.7], [0, 3.6], [0.24, 4], [0.24, 4.3]], { mode: 'offset', top: true })); for (let k = 0; k < 4; k++) c.at(0, 2.2, 0, (k * Math.PI) / 2, 1, () => flower(c, 0, 0, 0.77, 0.42)); c.at(0, 4.3, 0, 0, 1, () => crown(c, 1.3, { H: 8, tiers: 5, lod: 1 })); }); fr.post(x - C.m * 0.4, z + q * 4.6, 1.15, y - 1, y + 5); } }
}

// ---------- fortress terrace
function terrace(c, C, fr, S) {
  const { w, d, stair } = T, D = C.D, sw = w - stair - 0.9 - TR - 0.3, side = S.side || 0; // side: +1 or -1 when a bridge leaves from that side
  const faces = [[(stair + 0.9 + w - TR - 0.3) / 2, d, 0, sw], [-(stair + 0.9 + w - TR - 0.3) / 2, d, 0, sw], [w, 0, Math.PI / 2, 2 * d - 2 * TR - 0.6], [-w, 0, -Math.PI / 2, 2 * d - 2 * TR - 0.6], [0, -d, Math.PI, 2 * w - 2 * TR - 0.6]];
  for (const [x, z, a, L] of faces) c.at(x, 0, z, a, 1, () => fortWall(c, L, D));
  c.add('hallFloor', loft(rectPoly(2 * w - 0.4, 2 * d - 0.4), [[0, -0.02], [0, 0]], { mode: 'offset', top: true })); // paving
  for (const [x, z, a, L] of faces) { // battlements, open where a bridge starts
    const back = z === -d, flank = side && x === side * w; if (back && S.back || flank) { const g = back ? 3.9 : 3.7, off = flank ? -8 : 0, lo = -L / 2, hi = L / 2, mid = flank ? (side > 0 ? 8 : -8) : 0; for (const [p, q] of [[lo, mid - g], [mid + g, hi]]) c.at(x, 0, z, a, 1, () => c.at((p + q) / 2, 0, -0.45, 0, 1, () => crenel(c, q - p))); if (back) { fr.wall(-w, -g, -d, -d + 0.9, -1, 3); fr.wall(g, w, -d, -d + 0.9, -1, 3); } else { const X0 = side > 0 ? w - 0.9 : -w, X1 = side > 0 ? w : -w + 0.9; fr.wall(X0, X1, -d, off - g, -1, 3); fr.wall(X0, X1, off + g, d, -1, 3); } }
    else { c.at(x, 0, z, a, 1, () => c.at(0, 0, -0.45, 0, 1, () => crenel(c, L))); if (z === d) fr.wall(x - L / 2, x + L / 2, d - 0.9, d, -1, 3); else if (back) fr.wall(-w, w, -d, -d + 0.9, -1, 3); else fr.wall(x > 0 ? w - 0.9 : -w, x > 0 ? w : -w + 0.9, -d, d, -1, 3); }
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { c.at(x * (w - 2), 0, z * (d - 2), 0, 1, () => tower(c, TR - 0.1, D, (S.tower || 10) + 3)); fr.wall(x * (w - 2) - TR, x * (w - 2) + TR, z * (d - 2) - TR, z * (d - 2) + TR, -D, 20); }
  // a row of slim golden spires along the battlements
  for (const [x, z, a, L] of faces) { const n = Math.max(1, Math.round(L / 8.6)); for (let k = 0; k <= n; k++) { const u = (k / n - 0.5) * L; if (z === -d && S.back && Math.abs(u) < 5 || side && x === side * w && Math.abs(u - side * 8) < 5) continue; c.at(x, 0, z, a, 1, () => c.at(u, 0, -0.6, 0, 1, () => { c.add('gold', loft(rectPoly(1.0, 1.0), [[0.14, 0], [0.14, 0.3], [0, 0.5], [0, 2.3], [0.2, 2.6], [0.2, 2.8]], { mode: 'offset', top: true })); for (let q = 0; q < 4; q++) c.at(0, 1.4, 0, q * Math.PI / 2, 1, () => flower(c, 0, 0, 0.52, 0.2)); c.at(0, 2.8, 0, 0, 1, () => crown(c, 0.86, { H: 6.4, tiers: 4, lod: 1 })); })); } }
  for (const s of [-1, 1]) { fr.wall(s > 0 ? w - 0.6 : -w - 0.7, s > 0 ? w + 0.7 : -w + 0.6, -d - 0.7, d + 0.7, -D - 1, -0.6); fr.wall(s > 0 ? stair + 1.5 : -w - 0.7, s > 0 ? w + 0.7 : -stair - 1.5, d - 0.6, d + 0.7, -D - 1, -0.6); } fr.wall(-w - 0.7, w + 0.7, -d - 0.7, -d + 0.6, -D - 1, -0.6);
  // stair with a pair of golden nagas as its rails
  c.at(0, -D, C.foot, 0, 1, () => stairs(c, stair * 2, D, C.run, { cheek: false }));
  for (const s of [-1, 1]) {
    const X = s * (stair + 0.75), k = D / C.run; for (const f of [-1, 1]) c.add('wallStone', flatPoly([[-0.6, -D - 0.6], [C.run + 1.6, -D - 0.6], [C.run + 1.6, -0.1], [C.run, 0.35], [0, -D + 0.6], [-0.6, -D + 0.6]], 0, f), X + f * 0.74, 0, C.foot, Math.PI / 2);
    c.mat(new THREE.Matrix4().set(1, 0, 0, X, 0, 1, -k, -D + 0.6 + k * C.foot, 0, 0, 1, 0, 0, 0, 0, 1), () => { c.add('marble', loft(rectPoly(1.5, C.run + 0.6), [[0, -0.8], [0, 0], [0.08, 0.1], [0.08, 0.26]], { mode: 'offset', top: true }), 0, 0, C.foot - C.run / 2 + 0.3); c.add('goldPlain', loft(rectPoly(1.5, C.run + 0.6), [[0.01, -0.22], [0.05, -0.16], [0.01, -0.1]], { mode: 'offset' }), 0, 0, C.foot - C.run / 2 + 0.3); });
    const at = (z) => [X, -Math.max(0, Math.min(D, (z - T.d) * k)) + 1.45, z], body = [[X, 1.1, T.d - 1.2], ...Array.from({ length: 8 }, (_, i) => { const p = at(T.d + 0.8 + (i / 7) * (C.run - 1.4)); p[1] += Math.sin(i * 1.9) * 0.16 - 0.1; return p; }), [X, -D + 1.5, C.foot + 0.5], [X, -D + 1.9, C.foot + 1.6], [X, -D + 3.0, C.foot + 1.9], [X, -D + 4.1, C.foot + 1.7]];
    serpent(c, body, 0.62, S.nagaBody || 'naga'); c.at(X, -D + 4.0, C.foot + 1.8, 0, 1.7, () => F.nagaHead(c)); c.at(X, -D, C.foot + 1.6, 0, 1, () => pedestal(c, 1.9, 1.1));
    fr.wall(X - 0.75, X + 0.75, T.d - 0.9, C.foot + 2.6, -D - 1, 4);
  }
  c.at(0, 0, 0, 0, 1, () => decal(c, 'strip', 0, 0.013, (T.d + ZF + 1) / 2, T.d - ZF - 1, 3.6, Math.PI / 2, [4, 1])); // carpet of inlaid stone to the hall
  { const k = D / C.run, n = Math.round(D / 0.2); for (let i = 0; i < n; i++) { const y = -D + (D * (i + 1)) / n, z = C.foot - (C.run * (i + 0.5)) / n; c.add('velvet', box(3.2, 0.025, C.run / n + 0.01), 0, y, z); for (const s of [-1, 1]) c.add('goldPlain', box(0.16, 0.035, C.run / n + 0.01), s * 1.6, y, z); } } // carpet down the steps
}
// the open square at the foot of the stair, and the paved ways to the gate and the bridges
function square(c, C, fr, S, R) {
  const y = -C.D, m = C.m, z0 = C.foot, way = (x0, zz0, x1, zz1, w) => { const L = Math.hypot(x1 - x0, zz1 - zz0); c.at((x0 + x1) / 2, y + 0.013, (zz0 + zz1) / 2, Math.atan2(-(zz1 - zz0), x1 - x0), 1, () => decal(c, 'strip', 0, 0, 0, L, w, 0, [Math.round(L / (w * 2)), 1])); };
  way(0, z0 + 0.6, 0, 62, 3.6); way(m * 7, 74.6, m * 28.6, 85.8, 3.6); decal(c, 'medal', 0, y + 0.016, 69, 13.6, 13.6); if (C.open[1]) way(m * 46, 2, m * 72, 2, 3);
  for (const s of [-1, 1]) {
    c.at(s * 13.2, y, z0 + 6.4, s * 0.12, 1.15, () => F.elephant(c)); fr.wall(s * 13.2 - 1.3, s * 13.2 + 1.3, z0 + 3.8, z0 + 10.8, y - 1, y + 4); decal(c, 'medal', s * 13.2, y + 0.014, z0 + 6.6, 6, 6);
    for (const z of [z0 + 12.4, 63, 78]) { c.at(s * (z > 70 ? 11.4 : 8.6), y, z, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.4)); fr.post(s * (z > 70 ? 11.4 : 8.6), z, 0.95, y - 1, y + 3); }
    urn(c, s * 17.4, y, z0 + 2.6, 1.3, R); fr.post(s * 17.4, z0 + 2.6, 1.0, y - 1, y + 3);
  }
}

// ---------- the palace from outside
function outside(c, C, fr, S) {
  // walls and columns of the great building, handed to this city's map at the new size
  const [kx, ky, kz] = K, X = (x) => x * kx, Yy = (y) => (y - BODY.P) * ky, Zz = (z) => (z - BODY.Zf) * kz + ZF;
  const wall = (x0, x1, z0, z1, y0, y1) => fr.wall(X(x0), X(x1), Zz(z0), Zz(z1), Yy(y0), Yy(y1)), post = (x, z, r, y0, y1) => fr.post(X(x), Zz(z), r * kx + 0.1, Yy(y0), Yy(y1));
  c.wear({ opal: 'panel', ...S.body }, () => c.at(0, -BODY.P * ky, ZF - BODY.Zf * kz, 0, K, () => palaceBody(c, { wall, post, inside: C.id + 'in' }))); c.zone = C.id;
  // enamel panels on the back of the hall
  c.at(0, 0, ZB - 0.62, Math.PI, 1, () => { for (let k = -3; k <= 3; k++) { c.add('panel', box(3.2, 8.6, 0.12), k * 4.4, 2, 0); c.add('goldPlain', cutWall([[-1.7, 1.9], [1.7, 1.9], [1.7, 10.7], [-1.7, 10.7]], [[[1.5, 10.5], [-1.5, 10.5], [-1.5, 2.1], [1.5, 2.1]]], 0.2), k * 4.4, 0, 0.05); flower(c, k * 4.4, 6.3, 0.1, 0.6); } });
  // pearl garlands across the porch
  for (const s of [-1, 1]) { pearls(c, [s * 4.5, 11.4, 13.9], [s * 6.7, 11.4, 13.9], 1.0, 16); drop(c, s * 5.6, 10.4, 13.9, 1.4); pearls(c, [s * 7.2, 5.4, 14.1], [s * 10.2, 5.4, 14.1], 0.8, 18); pearls(c, [s * 10.3, 4.6, 14.1], [s * 13.5, 4.2, 14.1], 0.7, 18); if (S.column) c.at(s * 3.85, 0, 13.46, 0, 1, () => S.column(c, s)); }
  garden(c, fr, S);
}
// Quiet corners of the terrace: blossom trees in marble rings along the walls, lotus pools and lamps behind the hall
function garden(c, fr, S) {
  const R = rng(S.seed || 11), z0 = c.zone;
  const tree = (x, z, k) => { c.at(x, 0, z, 0, 1, () => { c.add('marble', lathe([[1.75, 0], [1.75, 0.14], [1.6, 0.24], [1.6, 0.56], [1.72, 0.64], [1.72, 0.78], [1.45, 0.78], [1.45, 0.6]], 24)); c.add('goldPlain', lathe([[1.62, 0.34], [1.68, 0.4], [1.62, 0.46]], 24)); c.add('grass', whiteCol(loft(circlePoly(1.5, 18), [[1, 0.6], [1, 0.68]], { top: true }))); for (let k = 0; k < 6; k++) c.at(0, 0.4, 0, (k / 6) * TAU, 1, () => flower(c, 0, 0, 1.6, 0.16)); }); c.zone = 'grove'; gardenTree(c, x, 0.62, z, 1.7 + R() * 0.6, R, k); c.zone = z0; fr.post(x, z, 1.95, -1, 6); };
  for (const s of [-1, 1]) { for (const [k, [x, z]] of [[37.4, 16], [36.4, -24.4], [15, -26.6], [27, -26.6]].entries()) tree(s * x, z, (k + (s > 0 ? 1 : 0)) % 2 ? 'pink' : 'leaf');
    c.at(s * 21, 0, -26.4, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.3)); fr.post(s * 21, -26.4, 0.9, -1, 4); c.at(s * 32.4, 0, 22, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.4)); fr.post(s * 32.4, 22, 0.9, -1, 4);
    c.at(s * 31, 0, -8.5, 0, 1, () => hall(c, { w: 9.6, d: 11.5, h: 5.2, cross: true, top: 1.2 })); fr.wall(s * 31 - 5.9, s * 31 + 5.9, -15.4, -0.6, -1, 12); // reception halls beside the palace
    urn(c, s * 18.6, 0, -15.6, 1.3, R); fr.post(s * 18.6, -15.6, 1.0, -1, 4); urn(c, s * 31.4, 0, 10.6, 1.3, R); fr.post(s * 31.4, 10.6, 1.0, -1, 4); }
}

// ---------- inside the hall
export function interior(c, C, fr, S) {
  const mid = (ZF + ZB) / 2;
  decal(c, 'medal', 0, 0.02, -2.4, 9.4, 9.4); decal(c, 'strip', 0, 0.016, 5.4, 7, 3.4, Math.PI / 2, [1, 1]); decal(c, 'strip', 0, 0.016, -9.7, 5.2, 3.4, Math.PI / 2, [1, 1]); for (const s of [-1, 1]) { decal(c, 'strip', s * 8.9, 0.016, mid, 22, 1.5, Math.PI / 2, [7, 1]); for (const z of [-11, -4, 3]) decal(c, 'medal', s * 12.4, 0.02, z, 4, 4); }
  if (S.ceiling) S.ceiling(c); else {
    c.add('coffer', box(2 * W, 0.2, ZF - ZB), 0, H - 0.2, mid); for (let k = 0; k <= 8; k++) c.add('gold', box(2 * W, 0.55, 0.4), 0, H - 0.6, ZB + 0.6 + k * 2.86); for (const x of [-12.2, -7.6, -3.8, 3.8, 7.6, 12.2]) c.add('gold', box(0.4, 0.7, ZF - ZB), x, H - 0.7, mid);
    for (let i = -3; i <= 3; i++) for (let k = 0; k < 8; k++) if (Math.abs(i) !== 0 || k < 3 || k > 5) c.at(i * 4.6, H - 0.24, ZB + 2 + k * 2.86, 0, 1, () => c.mat(new THREE.Matrix4().makeRotationX(Math.PI / 2), () => { c.add('panel', box(2.6, 1.9, 0.05), 0, -0.95, 0.04); flower(c, 0, 0, 0.08, 0.34); }));
  }
  for (const s of [-1, 1]) for (const [k, z] of [-10.4, -4, 2.6].entries()) { // great columns with lamps, garlands and banners between them
    const x = s * 7.3; if (S.columns !== false || k !== 1) { c.at(x, 0, z, 0, 1, () => shaft(c, H - 0.5, 0.66)); fr.post(x, z, 1.05, -1, 20); }
    c.at(s * 9.9, 0, z + 3.2, 0, 1, () => lotusLamp(c, 0, 0, 0, 0.85)); fr.post(s * 9.9, z + 3.2, 0.6, -1, 3); if (k < 2) { pearls(c, [x, H - 2.4, z + 0.8], [x, H - 2.4, z + 3.2], 1.2, 14); pearls(c, [x, H - 2.4, z + 3.2], [x, H - 2.4, z + 5.8], 1.2, 14); drop(c, x, H - 2.4, z + 3.2, 2); banner(c, s * (W - 0.72), H - 1.0, z + (s > 0 ? 3.4 : 3.4), 1.7, 3.6, -s * Math.PI / 2); }
    chandelier(c, s * 3.9, H - 0.7, z, 2.4, 0.95); lantern(c, s * 12.2, H - 1.4, z, 4.2, 1.3);
  }
  for (const s of [-1, 1]) { pearls(c, [s * 6.4, H - 2.2, 6.9], [s * 0.2, H - 1.2, 6.9], 1.3, 22); banner(c, s * 7.8, H - 0.9, ZB + 0.72, 2.0, 5.4); }
  c.at(0, 0, ZB + 0.62, 0, 1, () => throne(c, S.weapon)); fr.wall(-2.1, 2.1, ZB, ZB + 3.3, -1, 12);
  for (const s of [-1, 1]) { c.at(s * 5.9, 0, ZB + 2.6, 0, 1, () => { pedestal(c, 0.95, 1.1); c.at(0, 1.1, 0, 0, 1, () => { for (let k = 0; k < 7; k++) { const a = k * 0.898, q = k ? 0.2 : 0; c.add('glass', loft(circlePoly(0.15, 6), [[0.9, 0], [1, 0.3], [0.8, 0.8 + (k ? (k % 3) * 0.14 : 0.6)], [0.02, 1.15 + (k ? (k % 3) * 0.14 : 0.6)]]), Math.sin(a) * q, 0, Math.cos(a) * q, 0, 1, k ? Math.cos(a) * 0.35 : 0, k ? -Math.sin(a) * 0.35 : 0); } }); }); fr.post(s * 5.9, ZB + 2.6, 0.85, -1, 4); }
  if (S.chandelier !== false) c.at(0, H - 0.9, -2.4, 0, 1, () => greatLotus(c, 1.5));
}
export function greatLotus(c, s = 1) { // hanging crystal lotus of three rings of petals
  c.add('goldPlain', tube([[0, 0.9, 0], [0, -1.4 * s, 0]], 0.07, 6)); c.at(0, -1.9 * s, 0, 0, s, () => {
    c.add('goldPlain', lathe([[0.02, -0.8], [0.12, -0.6], [0.05, -0.45], [0.3, -0.2], [0.5, 0], [0.42, 0.12], [0.1, 0.2], [0.06, 0.5]], 18));
    for (const [n, L, t, o] of [[12, 1.25, 1.12, 0], [12, 1.15, 0.8, 0.5], [8, 0.95, 0.42, 0]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => { c.add('glass', petalLeaf(0.62, L, t)); if (o === 0 && n > 8) { c.add('goldPlain', lathe([[0.002, -0.5], [0.03, -0.34], [0.012, -0.1]], 6), 0, 0.1, 1.1); c.add('crystal', ball(0.05, 7), 0, -0.44, 1.1); } });
    c.add('lamp', ball(0.26, 12), 0, 0.3, 0); c.add('goldPlain', lathe([[1.08, 0.1], [1.14, 0.14], [1.08, 0.18], [1.02, 0.14], [1.08, 0.1]], 36));
  });
}
const petalLeaf = (w, L, t) => petalGeo(w, L, t, null, null, 3, 5);
