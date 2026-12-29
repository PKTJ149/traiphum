// Dusit Maha Prasat, drawn after the user's pictures: front elevation, two side elevations and an oblique view of the same building.
// A high platform of cut glass with golden nets, the great stair that opens like two arms, a long hall whose silver roofs climb in five steps
// from both sides to the middle, a steep double gable over a golden portal, one great spire and two slender ones, and on the four corners small
// pavilions with spires of their own. Drawn on the court at y = 0; every height above the floor was read from the front elevation.
// The same palace is built four times (PALACES in layout.js): in front, larger and with a second storey behind it, and smaller on both sides.
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, rectPoly, redentPoly, leaf } from '../../core/geo.js';
import { lerp, rng } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { PAL, COURT, FLOOR, PALACES, WING, CLIMB, climbY, stairHalf as halfOf, stairY as riseOf, TAU } from './layout.js';
import { king } from '../h1/figures.js';
import { standing, kneeling } from '../figures.js';
import { altar } from '../h6/vihara.js';
import { G, S2, each4, lozenge, horn, lantern, archGold, archPts, entab, roof, skirt, tower } from '../h6/parts.js';
import { flame, pier, fence, shaft, gallery, doorways, pavilion } from './parts.js';
import { crownTree } from '../h5/flora.js';

// Measures of the palace that is being built. F: platform, U: main floor (the same, unless there is a hall between them)
let Q, F, U, H, W, z0, z1, bay, zb, foot, EDGE; const SOLID = [], LOW = []; // LOW: solid things on the platform of the palace with two storeys
const use = (q) => { ({ F, U, H, W, z0, z1, bay, zb, foot } = Q = q); EDGE = outline(q); }, outline = (o) => [[PAL.half[0] + 1.2, o.zb], [o.bay, o.zb], [o.bay, o.z1], [o.W, o.z1], [o.W, o.z0], [0, o.z0]], stairHalf = (z) => halfOf(Q, z), stairY = (z) => riseOf(Q, z);
// Where a covered wing meets the platform: gap in the balustrade of the side s, in z
const gapAt = (s) => (Q.id === 'front' || Q.s === -s ? [(WING.z - WING.w - 0.2) / Q.K, (WING.z + WING.w + 0.2) / Q.K] : null);
const mirror = (c, fn) => { for (const s of S2) c.at(0, 0, 0, 0, [s, 1, 1], () => fn(s)); }, both = (c, fn) => { for (const f of S2) c.at(0, 0, 0, 0, [1, 1, f], () => fn(f)); };
// The five steps of the roof: x: outer end, w: half depth, e and r: height of eaves and ridge over the floor; the lean-to roof under it: X, Z: its outer edge, y: height there
const STEP = [{ x: 14, w: 8, e: 43.8, r: 54, X: 16, Z: 11, y: 41 }, { x: 25.8, w: 9.6, e: 38, r: 49, X: 28, Z: 13, y: 34.8 }, { x: 36, w: 11.2, e: 33.6, r: 44, X: 42.5, Z: 19.6, y: 26.2 }, { x: 61.5, w: 12, e: 27.8, r: 38, X: 65.6, Z: 17.8, y: 21.6 }, { x: 69.8, w: 10, e: 23.6, r: 33, X: 76.4, Z: 15.6, y: 17.8 }];

// ---------- platform
function platform(c) {
  c.zone = 'pbase'; c.add('floorRoyal', loft(rectPoly(2 * W, z1 - z0), [[0, F - 0.05], [0, F]], { mode: 'offset', top: true }), 0, 0, (z0 + z1) / 2); c.add('floorRoyal', loft(rectPoly(2 * bay, zb - z1 + 1), [[0, F - 0.05], [0, F + 0.004]], { mode: 'offset', top: true }), 0, 0, (z1 + zb) / 2 - 0.5);
  mirror(c, (s) => { for (let k = 0; k + 1 < EDGE.length; k++) { const a = EDGE[k], b = EDGE[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), back = k === 4, lod = back ? 1 : 0; c.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => {
      const band = (m, e, y, h) => c.add(m, box(L + 2 * e, h, 1.6 + e), 0, y, -0.8 + e / 2); band('stoneRoyal', 1.5, 0, 0.7); band('stoneRoyal', 1.0, 0.7, 0.6); band('stoneRoyal', 0.5, 1.3, 0.6); band('stoneRoyal', 0, 1.9, F - 4.2); band('stoneRoyal', 0.4, F - 2.4, 0.6); band('stoneRoyal', 0.9, F - 1.8, 0.7); band('stoneRoyal', 1.4, F - 1.1, 1.06); for (const [e, y] of [[0.52, 1.86], [0.44, F - 2.46], [0.94, F - 1.15], [1.42, F - 0.12]]) c.add(G, box(L + 2 * e, 0.13, 0.2), 0, y, e - 0.06);
      const n = Math.max(1, Math.round(L / 13.4)), w = L / n; for (let i = 0; i < n; i++) c.at(-L / 2 + (i + 0.5) * w, 0, 0.02, 0, 1, () => panel(c, w - 5.4, 2.9, F - 3.4, (i + k) % 2, lod));
      for (let i = 0; i <= n; i++) if (!(back && i === n && s < 0)) c.at(-L / 2 + i * w, 0, 0, 0, 1, () => buttress(c, 3.9, lod));
      const o = { h: Math.min(1.5, 1.5 / Q.K), gap: w / 2, w: 1.0, lamp: 2, q: 1.05, tall: 0.4, lod, ends: [k ? 0 : 1, 1] }, g = k === 3 && gapAt(s); if (g) { const m = (z1 + z0) / 2; fence(c, [-L / 2, F, 0.55], [m - g[1], F, 0.55], o); fence(c, [m - g[0], F, 0.55], [L / 2, F, 0.55], { ...o, ends: [1, 1] }); } else fence(c, [-L / 2, F, 0.55], [L / 2, F, 0.55], o); }); } });
}
// Post of the platform: it steps out of the wall and carries a lamp of the balustrade above
function buttress(c, w, lod) { const P = rectPoly(w, 1.8); c.add('stoneRoyal', loft(P, [[1.4, 0], [1.4, 0.8], [0.9, 1.0], [0.9, 1.5], [0.3, 1.9], [0, 2.1]], { mode: 'offset' }), 0, 0, 0.6); c.add('columnRoyal', loft(P, [[0, 2.0], [0, F - 2.4]], { mode: 'offset' }), 0, 0, 0.6); c.add('stoneRoyal', loft(P, [[0, F - 2.6], [0.4, F - 2.2], [0.4, F - 1.7], [1.0, F - 1.2], [1.0, F + 0.02]], { mode: 'offset', top: true }), 0, 0, 0.6); if (!lod) for (const y of [2.2, F - 2.8]) c.add(G, loft(P, [[0.01, y], [0.08, y + 0.08], [0.01, y + 0.16]], { mode: 'offset' }), 0, 0, 0.6); }
// Field of the platform: cut glass in a golden frame. Wide ones carry a golden net that hangs from both corners, narrow ones a star of diamonds
function panel(c, w, y0, y1, kind, lod) {
  const h = y1 - y0, m = (y0 + y1) / 2, x = w / 2; c.add('panelRoyal', flatPoly([[-x, y0], [x, y0], [x, y1], [-x, y1]], 0.02)); for (const y of [y0, y1]) c.add(G, box(w + 0.3, 0.22, 0.34), 0, y - 0.11, 0.06); for (const s of S2) c.add(G, box(0.22, h, 0.34), s * x, y0, 0.06);
  const line = (P, r = 0.08) => c.add(G, tube(P.map(([a, b]) => [a, b, 0.14]), r, 4)); if (kind) { const q = Math.min(x * 0.72, h * 0.42); for (const [k, r] of [[1, 0.13], [0.72, 0.07]]) line([[0, m + q * k * 1.15], [q * k, m], [0, m - q * k * 1.15], [-q * k, m], [0, m + q * k * 1.15]], r); if (!lod) for (const sx of S2) for (const sy of S2) { line([[sx * x, m + sy * h * 0.12], [sx * q * 0.75, m + sy * h * 0.3], [sx * q * 0.3, m + sy * h * 0.5]]); lozenge(c, 'gemIceBlue', sx * x * 0.82, m + sy * h * 0.4, 0.06, 0.2, 0.3); } lozenge(c, 'gemIceBlue', 0, m, 0.08, Math.min(1.15, q * 0.42), Math.min(1.7, q * 0.58)); return; }
  for (const s of S2) { for (const [d, e] of lod ? [[0, 0.9]] : [[0, 0.9], [0.24, 0.62], [0.52, 0.3]]) line(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [s * x * (1 - t) * (1 - d * 0.4), lerp(y1 - h * d, m + h * 0.22 * (e - 0.5), Math.pow(t, 0.7)) - Math.sin(t * Math.PI) * h * 0.1]; })); if (!lod) for (const [d, e] of [[0.05, 0.9], [0.4, 0.4]]) line(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [s * x * (1 - t) * (1 - d), lerp(y0 + h * d * 0.6, m, Math.pow(t, 0.7)) + Math.sin(t * Math.PI) * h * 0.1 * e]; })); if (!lod) lozenge(c, 'gemIceBlue', s * x * 0.56, m, 0.06, 0.22, 0.34); }
  lozenge(c, 'gemIceBlue', 0, m, 0.08, 1.05, 1.6); if (!lod) for (let k = 0; k < 4; k++) c.add(G, leaf(0.7, 1.2, 0.14), Math.sin(k * TAU / 4) * 1.35, m + Math.cos(k * TAU / 4) * 1.95, 0.1, 0, 1, 0, -k * TAU / 4);
}
// ---------- the great stair, narrow above and wide below
function stair(c) {
  const n = 60, dz = (foot - zb) / n, dy = F / n; c.zone = 'pbase'; for (let k = 0; k < n; k++) { const a = foot - k * dz, b = a - dz, p = stairHalf(a), q = stairHalf(b), y = (k + 1) * dy; c.add('riserRoyal', sheet((u, v) => [lerp(-p, p, u), y - dy + dy * v, a], 1, 1, { up: [0, 0, 1] })); c.add('stoneRoyal', sheet((u, v) => [lerp(-1, 1, u) * lerp(p, q, v), y, lerp(a, b, v)], 1, 1, { up: [0, 1, 0] })); if (k % 2) c.add(G, box(2 * p, 0.035, 0.05), 0, y - 0.04, a + 0.01); }
  mirror(c, () => { const N = 9, P = Array.from({ length: N + 1 }, (_, i) => { const z = lerp(foot - 0.6, zb, i / N); return [stairHalf(z) + 0.5, stairY(z), z]; });
    c.add('stoneRoyal', sheet((u, v) => { const z = lerp(foot, zb, u); return [stairHalf(z) + 1.2, lerp(-0.1, stairY(z) + 0.04, v), z]; }, 24, 1, { up: [1, 0, 0] })); c.add('stoneRoyal', sheet((u, v) => { const z = lerp(foot, zb, u); return [stairHalf(z) + lerp(-0.2, 1.2, v), stairY(z) + 0.04, z]; }, 24, 1, { up: [0, 1, 0] })); for (const [d, r] of [[0.12, 0.13], [1.5, 0.09]]) c.add(G, tube(Array.from({ length: 25 }, (_, i) => { const z = lerp(foot, zb, i / 24); return [stairHalf(z) + 1.24, Math.max(0.1, stairY(z) - d), z]; }), r, 4));
    for (let i = 1; i < 6; i++) { const z = lerp(foot, zb, i / 6.2), y = stairY(z); if (y > 3) c.at(stairHalf(z) + 1.22, 0, z, Math.PI / 2, 1, () => lozenge(c, 'gemIceBlue', 0, y * 0.46, 0, 0.7, Math.min(1.8, y * 0.2))); }
    for (let i = 0; i < N; i++) { const mid = i === 3 || i === 6; fence(c, P[i], P[i + 1], { h: 1.5, gap: 9, w: 0.9, lamp: mid ? 1 : 0, ends: [i ? 1 : 0, 0], q: 1.1, tall: 0.5 }); }
    pier(c, stairHalf(foot) + 2.2, 0, foot + 0.8, 4.4, 5.0, {}); c.add(G, loft(rectPoly(3.4, 3.4), [[0.4, 5.0], [0.5, 5.2], [0, 5.5], [-0.3, 5.9]], { mode: 'offset', top: true }), stairHalf(foot) + 2.2, 0, foot + 0.8); flame(c, stairHalf(foot) + 2.2, 5.8, foot + 0.8, 2.5); pier(c, PAL.half[0] + 1.2, F, zb - 0.6, 2.7, 3.4, {}); flame(c, PAL.half[0] + 1.2, F + 3.4, zb - 0.6, 1.5); });
  c.add('stoneRoyal', loft(rectPoly(2 * PAL.half[1] + 12, 6), [[0.8, 0], [0.8, 0.05], [0, 0.06], [0, 0.1]], { mode: 'offset', top: true }), 0, 0, foot + 1.6);
}
// ---------- roofs
function roofs(c) {
  c.zone = 'proof'; STEP.forEach(({ x, w, e, r, X, Z, y }, i) => { const p = i ? STEP[i - 1].x - 4 : 0, s = 1.12;
    for (const q of S2) c.at(0, U + e, 0, (q * Math.PI) / 2, 1, () => roof(c, { w, h: r - e, z0: p, z1: x, s, chofa: 1.5, inset: 1.6, cv: 0.5 }));
    c.add('wallRoyal', box(2 * x - 2.4, e - y + 3, 2 * w - 1.6), 0, U + y - 2.6, 0); for (const f of S2) c.at(0, U + e - 1.2, f * (w - 0.7), f > 0 ? 0 : Math.PI, 1, () => { c.add('friezeRoyal', box(2 * x - 2, 0.7, 0.3)); c.add(G, box(2 * x - 1.8, 0.2, 0.5), 0, -0.2, 0); });
    c.at(0, U, 0, 0, 1, () => skirt(c, [-x + 0.4, x - 0.4, -w - 0.5, w + 0.5], e - 0.9, [-X, X, -Z, Z], y, { s, horns: i > 1 ? 1.15 : 0.9 })); });
  // the two slender spires over the long roofs, and the great one over the crossing
  for (const q of S2) c.at(q * 47, U + 35.6, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[5.0, -5], [4.9, 0.6]])); tower(c, [4.9, 4.3, 3.8, 3.3], 28, { h: 2.9, tiers: 7 }); });
  c.at(0, U + 55.4, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[7.4, -8], [7.1, 0.6]])); tower(c, [7.1, 6.1, 5.2], 32, { h: 3.7, tiers: 7 }); });
}
// The two gables over the portal, one before the other, and the same on the garden side
function gables(c) {
  c.zone = 'proof'; const s = 1.75; both(c, (f) => { c.at(0, U + 25.2, 0, 0, 1, () => roof(c, { w: 29.8, h: 34.6, z0: 0, z1: f > 0 ? 34.4 : 29, s, chofa: 1.15, ped: false, cv: 0.5 })); c.at(0, U + 23.4, 0, 0, 1, () => { const z = f > 0 ? 39.6 : 34; roof(c, { w: 26.4, h: 29.4, z0: 18, z1: z, s, chofa: 1.2, ped: false, cv: 0.5 }); c.at(0, 0, z - 2.2, 0, 1, () => gableField(c, 26.4, 29.4, f > 0)); }); });
}
// What fills the front gable: a great drop of turquoise in golden scrolls over a beam, scales of glass below it, golden cusps along the lower edge
function gableField(c, w, h, front) {
  const top = (x) => { const t = Math.min(1, Math.abs(x) / w); return h * (1 - t) * (1 - 0.5 * t); }, B = 11.4, xb = (() => { let x = 0; while (top(x) > B + 0.4) x += 0.1; return x; })(), up = Array.from({ length: 13 }, (_, i) => { const x = lerp(-xb, xb, i / 12); return [x, top(x) - 0.3]; });
  c.add('panelRoyal', flatPoly([[-xb, B], [xb, B], ...up.slice().reverse()], 0)); c.add('goldCarved', flatPoly([[-w + 1, 0], [w - 1, 0], [xb, B], [0, h - 0.4], [-xb, B]], -0.4, -1)); for (const q of S2) { const P = [[11.4, 0], [w - 0.8, 0.1], ...Array.from({ length: 9 }, (_, i) => { const x = lerp(w - 0.9, xb, i / 8); return [x, top(x) - 0.3]; }), [11.4, B]]; c.add('scaleSilver', flatPoly(q > 0 ? P : P.map(([a, b]) => [-a, b]).reverse(), 0)); }
  c.add(G, box(2 * xb + 0.6, 0.5, 1.4), 0, B - 0.9, 0.4); c.add('friezeRoyal', box(2 * xb, 0.95, 1.0), 0, B - 0.4, 0.4); c.add(G, box(2 * xb - 0.6, 0.4, 1.5), 0, B + 0.55, 0.4); for (let k = -4; k <= 4; k++) if (k) lozenge(c, 'gemIceBlue', (k * xb) / 5, B + 0.08, 0.92, 0.28, 0.36); lozenge(c, 'gemIceBlue', 0, B + 0.1, 1.2, 1.15, 1.9);
  // the drop, cut in three rings of facets, inside a double golden flame
  const y = B + 7.0, drop = (k, n = 28) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = Math.sin(a), u = Math.cos(a); return [q * 1.75 * k * (1 - 0.34 * u), u * 2.7 * k + 1.0 * k * Math.pow(Math.max(0, u), 4)]; });
  c.at(0, y, 0.5, 0, 1, () => { const D0 = drop(1, 12), ring = [[1.02, 0.1], [0.8, 0.75], [0.46, 1.1], [0, 1.15]]; for (let k = 0; k < 12; k++) c.add('gemIceBlue', sheet((u, v) => { const i = Math.min(2, Math.floor(v * 3)), t = v * 3 - i, q = lerp(ring[i][0], ring[i + 1][0], t), a = D0[k], b = D0[(k + 1) % 12]; return [lerp(a[0], b[0], u) * q, lerp(a[1], b[1], u) * q, lerp(ring[i][1], ring[i + 1][1], t)]; }, 1, 3, { up: [0, 0, 1] })); for (const [k, r] of [[1.12, 0.26], [1.42, 0.13]]) { const D = drop(k); c.add(G, tube([...D, D[0]].map(([a, b]) => [a, b, 0.3]), r, 5)); } for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, D = drop(1.44, 12)[k]; c.add(G, leaf(0.9, k ? 1.5 : 2.6, 0.2), D[0], D[1], 0.3, 0, 1, 0, -a); } });
  const curl = (x, y, R, d, turns = 5.4) => c.add(G, tube(Array.from({ length: 16 }, (_, i) => { const t = i / 15, a = t * turns - 0.5, r = R * (1 - 0.78 * t); return [x + d * r * Math.sin(a), y + R * 0.9 - r * Math.cos(a), 0.4]; }), Array.from({ length: 16 }, (_, i) => R * 0.12 * (1 - 0.55 * i / 15)), 5));
  for (const q of S2) { curl(q * 4.9, B + 1.5, 2.1, q); curl(q * 3.7, B + 5.4, 1.5, -q); curl(q * 8.4, B + 1.2, 1.35, q); curl(q * 2.7, B + 9.8, 1.0, q); curl(q * 6.6, B + 4.6, 0.95, q); lozenge(c, 'gemIceBlue', q * 4.9, B + 3.3, 0.5, 0.62, 0.9); lozenge(c, 'gemIceBlue', q * 8.4, B + 2.4, 0.5, 0.36, 0.52); for (const [x, y, a, l] of [[2.2, 1.0, 0.7, 2], [6.8, 1.0, 0.5, 1.7], [10.2, 1.0, 0.8, 1.4], [3.0, 12.4, 0.3, 1.6]]) c.add(G, leaf(l * 0.5, l, 0.18), q * x, B + y, 0.4, 0, 1, 0, -q * a);
    if (front) for (let k = 0; k < 4; k++) c.at(q * (13.4 + k * 3.4), 0.2, 0.3, 0, 1, () => { const t = top(13.4 + k * 3.4); c.add(G, sweepBar(archPts(0, 3.2, 0, Math.min(3.0, t * 0.62)), 0.14, 0.24)); }); }
}
// ---------- the long hall: pillars outside, golden doorways behind them
function body(c) {
  c.zone = 'phall'; const X = 26.6, zf = 38, zr = -30; mirror(c, (s) => { const so = s > 0 ? SOLID : null;
    both(c, (f) => { const q = f > 0 ? so : null, lod = f > 0 ? 0 : 1; gallery(c, [28.4, 17.6], [39.8, 17.6], U, 23.6, 1, { r: 1.25, q: 2.2, solid: q, lod, eh: 2.5, rise: 0.36 }); gallery(c, [41.8, 15.8], [63.6, 15.8], U, 19.2, 4, { r: 1.05, q: 1.7, solid: q, lod, eh: 2.3 }); gallery(c, [64.6, 13.6], [74.4, 13.6], U, 15.4, 2, { r: 0.9, q: 1.4, solid: q, lod, eh: 2.1, ends: [0, 1] });
      doorways(c, [28.4, 11], [40.4, 11], U, 24, 1, { s: 1.15, solid: q, lod, open: () => true, w: 0.42 }); doorways(c, [40.4, 10.6], [63.4, 10.6], U, 20, 4, { solid: q, lod, open: (k) => k === 1 || k === 2, w: 0.56 }); });
    gallery(c, [74.4, 13.6], [74.4, -13.6], U, 15.4, 4, { r: 0.9, q: 1.4, solid: so, eh: 2.1, ends: [0, 0], lamps: 2 }); doorways(c, [63.4, 10.6], [63.4, -10.6], U, 20, 3, { solid: so, open: (k) => k === 1, w: 0.56 });
    c.add('panelRoyal', sheet((u, v) => [lerp(27, 63, u), U + 20.4, lerp(-15, 15, v)], 1, 1, { up: [0, -1, 0] })); c.add('panelRoyal', sheet((u, v) => [lerp(63, 74, u), U + 16.6, lerp(-13, 13, v)], 1, 1, { up: [0, -1, 0] })); for (let k = 0; k < 4; k++) c.at(44.5 + k * 5.4, U, 0, 0, 1, () => { lamp(c, 1.25); lantern(c, 0, 20.4, 0, 2.2, 5.2, 1); }); if (so) for (let k = 0; k < 4; k++) so.push([44.5 + k * 5.4, 0, 1.4]);
    // both sides of the porch, and the pillars beside the portal
    gallery(c, [X, zf], [X, 17.6], U, 21, 3, { r: 1.15, q: 1.8, solid: so, eh: 2.3 }); gallery(c, [X, -17.6], [X, zr], U, 21, 2, { r: 1.15, q: 1.8, solid: so, eh: 2.3, lod: 1 }); gallery(c, [X, zr], [0, zr], U, 21, 5, { r: 1.15, q: 1.8, solid: so, eh: 2.3, lod: 1, ends: [0, s > 0 ? 1 : 0], lamps: 2 });
    gallery(c, [12.6, zf], [X, zf], U, 21, 3, { r: 1.0, q: 1.7, solid: so, eh: 2.3, ends: [0, 0] }); doorways(c, [11.6, 30.4], [X - 1.4, 30.4], U, 22, 2, { solid: so, s: 1.05, open: () => true, w: 0.5 }); c.at(11, U, zf + 2.6, 0, 1, () => { shaft(c, 33.6, 1.62); }); if (so) so.push([11, zf + 2.6, 2.4]); });
  portal(c, zf);
}
const lamp = (c, q) => { c.add(G, lathe([[1.0, 0], [1.0, 0.3], [0.6, 0.6], [0.36, 1.4], [0.8, 2.0], [0.9, 2.4]].map((p) => p.map((v) => v * q)), 10)); flame(c, 0, 2.2 * q, 0, q * 1.1); };
// The golden portal: a high cusped arch between the two tallest pillars, and three smaller ones behind it, each lit by the next
function portal(c, zf) {
  const H = 33.6, w = 15.4, A = archPts(0, w, 17.4, 29.6), z = zf + 2.0; c.at(0, U, z, 0, 1, () => {
    c.add('panelRoyal', cutWall([[-9.6, 0.02], [-w / 2, 0.02], ...A, [w / 2, 0.02], [9.6, 0.02], [9.6, H], [-9.6, H]], [], 1.2)); for (const [P, t, d] of [[A, 0.62, 2.0], [archPts(0, w + 1.9, 17.4, 31.2), 0.2, 1.6], [archPts(0, w - 1.6, 17.0, 27.4), 0.2, 1.2]]) c.add(G, sweepBar(P, t, d)); for (const q of S2) { c.add(G, box(0.62, 17.4, 2.0), q * (w / 2 + 0.2), 0, 0); c.add(G, box(0.2, 17.4, 1.6), q * (w / 2 + 0.95), 0, 0); for (let j = 0; j < 6; j++) lozenge(c, j % 2 ? 'lampCut' : 'gemIceBlue', q * (w / 2 + 0.62), 2.2 + j * 2.7, 0.75, 0.24, 0.6); }
    for (let k = -4; k <= 4; k++) if (k) { const i = (A.length - 1) / 2 + k * Math.floor(A.length / 10), p = A[Math.round(i)]; if (p) c.add(G, leaf(1.0, 1.8, 0.3), p[0], p[1] + 0.3, 0.9, 0, 1, 0, -k * 0.28); } c.add(G, leaf(1.9, 3.6, 0.5), 0, 29.8, 0.9); lozenge(c, 'gemIceBlue', 0, 31.0, 1.3, 0.55, 1.0);
    for (const q of S2) { for (const [x, y, r, t] of [[6.6, 28.4, 1.5, 0.15], [8.2, 24.4, 0.95, 0.11], [4.2, 30.9, 0.9, 0.11]]) { c.add(G, tube(Array.from({ length: 14 }, (_, i) => { const u = i / 13, a = u * 5.6; return [q * (x + r * (1 - 0.75 * u) * Math.sin(a)), y + r * (1 - 0.75 * u) * Math.cos(a), 0.8]; }), t, 5)); lozenge(c, 'gemIceBlue', q * x, y, 0.65, r * 0.26, r * 0.42); } }
    c.at(0, H, 0.9, 0, 1, () => entab(c, 25.4, 0, 2.6, 3.4, { s: 1.25 })); lantern(c, 0, 29.2, 0.6, 3.2, 3.0); lantern(c, 0, 24, -4.6, 1.7, 1.4); });
  // three arches in depth, lined with gold that catches the light from inside
  [[z - 3.0, 12.8, 25.2, 'wallRoyal'], [z - 6.0, 10.8, 21.6, 'goldCarved'], [z - 9.0, 9.0, 18.4, 'goldInner']].forEach(([zz, g, h, m], k) => c.at(0, U, zz, 0, 1, () => { const B = archPts(0, g, h * 0.58, h); c.add(m, cutWall([[-9.8, 0.02], [-g / 2, 0.02], ...B, [g / 2, 0.02], [9.8, 0.02], [9.8, 32], [-9.8, 32]], [], 0.8)); c.add(G, sweepBar(B, 0.46, 1.4)); c.add(G, sweepBar(archPts(0, g + 1.5, h * 0.58, h + 1.3), 0.15, 1.1)); for (const q of S2) { c.add(G, box(0.46, h * 0.58, 1.4), q * (g / 2 + 0.15), 0, 0); c.add(G, box(0.15, h * 0.58, 1.1), q * (g / 2 + 0.75), 0, 0); } c.add(G, leaf(1.4, 2.8, 0.36), 0, h + 0.3, 0.6); lozenge(c, k === 1 ? 'lampCut' : 'gemIceBlue', 0, h + 1.3, 0.85, 0.4, 0.75); }));
  for (const q of S2) c.add('goldInner', box(0.5, 32, 9.4), q * 9.9, U, z - 4.4); SOLID.push(...[0, 1, 2, 3, 4, 5].map((k) => [9.1, z - 0.4 - k * 1.8, 1.25]));
}
// ---------- the four corner pavilions and the covered ways between them
function corner(c, x, z, solid) {
  c.at(x, U, z, 0, 1, () => pavilion(c)); if (solid) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) SOLID.push([x + a * 5.6, z + b * 5.6, 0.9]);
}
function corners(c) {
  c.zone = 'pcorner'; mirror(c, (s) => { const so = s > 0; corner(c, 84.6, 18, so); corner(c, 84.6, -20, so); const h = 10.0, o = { r: 0.5, eh: 1.4, s: 0.6, q: 1.0, ends: [0, 0], lamps: 2, solid: so ? SOLID : null }; gallery(c, [88.4, 12.4], [88.4, -14.4], U, h, 5, o); gallery(c, [80.8, -14.4], [80.8, 12.4], U, h, 5, o); c.at(84.6, U + h + 1.3, 0, 0, 1, () => { roof(c, { w: 5.2, h: 5.0, z0: -14.2, z1: 12.2, s: 0.62, front: false, chofa: 1 }); });
    for (const [z, t] of [[4.6, 1], [-4.6, 1]]) c.at(77.6, U, z, 0, t, () => { for (const f of S2) shaft(c, h, 0.5, 1); }); c.at(0, U + h + 1.3, 0, Math.PI / 2, 1, () => roof(c, { w: 5.4, h: 4.6, z0: 74, z1: 82, s: 0.62, front: false, ped: false })); });
}
// ---------- the hall of the Bodhisattva
function inside(c) {
  c.zone = 'palin'; const Y = U + 22.0; c.add('panelRoyal', sheet((u, v) => [lerp(-26, 26, u), Y + 0.9 * Math.sin(u * Math.PI), lerp(-28, 30, v)], 12, 1, { up: [0, -1, 0] })); for (let k = -4; k <= 4; k++) { c.add('goldCarved', box(0.7, 0.8, 58), k * 6, Y - 0.8 + 0.9 * Math.cos((k * 6 / 26) * Math.PI / 2), 1); c.add(G, box(52, 0.4, 0.6), 0, Y - 0.1, 1 + k * 6.4); }
  for (const s of S2) { c.add('glassClear', box(0.4, 9, 58), s * 26.2, U + 21, 1, 0, [1, 0.42, 1]); for (const z of [22, 12.6, 3.2, -6.2, -15.6]) { c.at(s * 14.4, U, z, 0, 1, () => shaft(c, 22.2, 1.15)); SOLID.push([s * 14.4, z, 1.9]); } for (const z of [17.3, 7.9, -1.5, -10.9]) { c.at(s * 14.4, U, z, 0, 1, () => lamp(c, 0.8)); SOLID.push([s * 14.4, z, 0.9]); lantern(c, s * 14.4, Y - 0.4, z, 2.2, 8); } for (const z of [26, -22]) for (const x of [20.4]) { c.at(s * x, U, z, 0, 1, () => lamp(c, 1.1)); SOLID.push([s * x, z, 1.2]); } }
  c.at(0, Y + 0.6, 8, 0, 1, () => { c.add(G, box(0.16, 7, 0.16), 0, -7, 0); for (const [r, y, n] of [[4.6, -8.8, 18], [3.2, -7.4, 12], [1.9, -6.2, 8]]) { c.add(G, lathe([[r, y], [r + 0.22, y + 0.16], [r, y + 0.32]], 36)); for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => { flame(c, 0, y + 0.2, r + 0.1, 0.42, 1); c.add('lampCut', lathe([[0.01, -1.3], [0.2, -0.7], [0.03, 0]], 5), 0, y, r + 0.1); }); } c.add('lampCut', lathe([[0.01, -11.6], [0.8, -10.2], [0.3, -9]], 8)); });
  HEART[Q.id](c);
}
// What stands in the middle of the hall of each palace
const dais = (c) => { for (const [w, y, h] of [[5.0, 0, 0.5], [4.4, 0.5, 0.5], [3.8, 1.0, 0.5]]) { c.add('stoneRoyal', loft(redentPoly(1), [[w, y], [w, y + h]], { top: true })); c.add(G, loft(redentPoly(1), [[w + 0.01, y + h - 0.16], [w + 0.08, y + h - 0.08], [w + 0.01, y + h]])); } }, bloom = (c, rings, m = 'lotusPale') => { for (const [n, r, l, t, y = 0] of rings) for (let k = 0; k < n; k++) c.at(0, y, 0, ((k + t) / n) * TAU, 1, () => c.add(m, leaf(0.95 * (l / 1.7), l, 0.16, 0.3), 0, 0, r, 0, 1, t)); };
function bodhisattva(c) {
  c.zone = 'pking'; c.at(0, U - 3.2, -13.6, 0, 1, () => altar(c, 0, 0, 0, 1.05)); c.at(0, U, -4.2, 0, 1, () => { dais(c); c.add('goldInner', loft(redentPoly(1), [[2.9, 1.5], [2.9, 1.9], [2.5, 2.2], [2.5, 2.8], [2.9, 3.2]], { top: true }));
    for (const [n, r, l, t] of [[16, 2.3, 1.9, 1.0], [14, 1.9, 1.6, 0.6], [12, 1.5, 1.3, 0.3]]) for (let k = 0; k < n; k++) c.at(0, 3.2, 0, ((k + t) / n) * TAU, 1, () => c.add('lotusPale', leaf(0.95, l, 0.16, 0.3), 0, 0, r, 0, 1, t)); c.at(0, 3.7, 0.1, 0, 3.3, () => king(c, 'light'));
    c.at(0, 7.6, -1.7, 0, 1, () => { c.add('fireRoyal', lathe([[2.9, -0.08], [3.05, 0], [2.9, 0.08]], 48), 0, 0, 0, 0, 1, Math.PI / 2); for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; c.add(G, leaf(0.5, k % 2 ? 1.7 : 1.1, 0.12), Math.sin(a) * 3.1, Math.cos(a) * 3.1, 0, 0, 1, 0, -a); } }); for (const s of S2) { c.at(s * 5.4, 0, 1.4, -s * 0.5, 1.2, () => standing(c, s > 0 ? 'silkGold' : 'silkLilac')); for (const k of [0, 1]) c.at(s * (3.4 + k * 2.6), 0, 7.4 + k * 1.2, Math.PI - s * 0.35, 1.2, () => kneeling(c, k ? 'silkSky' : 'silkGold')); } });
  SOLID.push([0, -4.2, 5.2], [0, -14, 6]); for (const s of S2) { SOLID.push([s * 5.4, -2.8, 0.8]); for (const k of [0, 1]) SOLID.push([s * (3.4 + k * 2.6), 3.2 + k * 1.2, 0.7]); }
}
// The king of this heaven under a golden parasol of nine tiers
function santusita(c) {
  c.zone = 'pking'; c.at(0, U, -7, 0, 1, () => { dais(c); c.add('goldInner', loft(redentPoly(1), [[3.1, 1.5], [3.1, 2.0], [2.6, 2.3], [2.6, 3.6], [3.1, 4.0]], { top: true })); for (let k = 0; k < 4; k++) c.at(0, 2.95, 0, (k * Math.PI) / 2, 1, () => { for (const i of [-1, 0, 1]) lozenge(c, 'gemIceBlue', i * 1.3, 0, 2.6, 0.3, 0.46); });
    c.at(0, 4.4, 0.2, 0, 3.6, () => king(c)); const B = archPts(0, 5.2, 4.6, 9.4), n = B.length - 1; c.at(0, 3.8, -1.9, 0, 1, () => { c.add('fireRoyal', flatPoly([[-2.5, 0], [2.5, 0], ...archPts(0, 5, 4.6, 9.1).reverse()], -0.2)); for (const [e, t, d] of [[0, 0.34, 0.8], [1.1, 0.16, 0.5]]) { c.add(G, sweepBar(archPts(0, 5.2 + e, 4.6, 9.4 + e), t, d)); for (const q of S2) c.add(G, box(t, 4.6, d), (q * (5.2 + e)) / 2, 0, 0); } for (let k = 0; k <= 22; k++) { const u = k / 22, m = Math.min(n - 1, Math.floor(u * n)), t = u * n - m, x = lerp(B[m][0], B[m + 1][0], t), y = lerp(B[m][1], B[m + 1][1], t); c.add(G, leaf(0.6, k % 2 ? 1.1 : 1.8, 0.16), x * 1.24, y + 0.7, 0, 0, 1, 0, -Math.atan2(x, 3.4)); } lozenge(c, 'gemIceBlue', 0, 10.4, 0.5, 0.42, 0.8); });
    c.add(G, tube([[0, 4, -1.5], [0, 13.4, -1.5], [0, 14.2, -0.9], [0, 20.4, -0.9]], 0.1, 6)); for (let k = 0; k < 9; k++) { const r = 2.9 * Math.pow(0.8, k), y = 13.4 + 0.92 * k * Math.pow(0.97, k); c.at(0, y, -0.9, 0, 1, () => { c.add('silkVeil', lathe([[r, 0], [r, -0.42]], 24)); c.add(G, lathe([[r + 0.04, -0.44], [r + 0.07, -0.36], [r, -0.3]], 24)); c.add('goldInner', lathe([[r + 0.05, 0], [r * 0.6, 0.34], [0.05, 0.56]], 24)); }); }
    for (const q of S2) { c.at(q * 5.6, 0, 1.6, -q * 0.5, 1.2, () => standing(c, q > 0 ? 'silkSky' : 'silkGold')); for (const k of [0, 1, 2]) c.at(q * (3.2 + k * 2.4), 0, 8.4 + k * 1.1, Math.PI - q * 0.35, 1.2, () => kneeling(c, ['silkGold', 'silkLilac', 'silkSky'][k])); } });
  SOLID.push([0, -7, 5.2]); for (const q of S2) { SOLID.push([q * 5.6, -5.4, 0.8]); for (const k of [0, 1, 2]) SOLID.push([q * (3.2 + k * 2.4), 1.4 + k * 1.1, 0.7]); }
}
// A lotus of gold round a drop of clear water
function goldenLotus(c) {
  c.zone = 'pking'; c.at(0, U, -6, 0, 1, () => { dais(c); c.add('goldInner', lathe([[2.4, 1.5], [1.4, 2.2], [1.1, 3.0], [2.0, 3.9]], 20)); bloom(c, [[18, 3.0, 4.6, 1.05, 3.2], [16, 2.5, 4.2, 0.72, 3.4]], 'goldInner'); bloom(c, [[14, 1.9, 3.8, 0.42, 3.6], [10, 1.3, 3.2, 0.18, 3.7]]);
    c.add('gemIceBlue', lathe([[0.02, 5.2], [1.1, 6.0], [1.75, 7.3], [1.5, 8.7], [0.8, 10.0], [0.28, 11.2], [0.01, 12.4]], 10)); for (let k = 0; k < 8; k++) c.at(0, 0, 0, (k / 8) * TAU, 1, () => flame(c, 0, 1.0, 4.3, 0.5, 1)); for (const q of S2) for (const k of [0, 1, 2]) c.at(q * (3.0 + k * 2.6), 0, 7.6 + k * 0.6, Math.PI - q * 0.3, 1.3, () => kneeling(c, ['silkLilac', 'silkGold', 'silkSky'][k])); });
  SOLID.push([0, -6, 5.2]); for (const q of S2) for (const k of [0, 1, 2]) SOLID.push([q * (3.0 + k * 2.6), 1.6 + k * 0.6, 0.8]);
}
// A tree with golden leaves, growing from a bowl of cut glass
function goldenTree(c) {
  c.zone = 'pking'; c.at(0, U, -6, 0, 1, () => { dais(c); c.add('stoneRoyal', lathe([[2.2, 1.5], [1.6, 2.0], [2.6, 2.7], [3.3, 3.5], [3.1, 3.6], [2.6, 3.2], [0, 3.2]], 24)); c.add(G, lathe([[3.28, 3.42], [3.42, 3.52], [3.2, 3.66]], 24)); c.add('grass', lathe([[2.9, 3.4], [0, 3.7]], 16)); for (let k = 0; k < 12; k++) c.at(0, 2.75, 0, (k / 12) * TAU, 1, () => lozenge(c, 'gemIceBlue', 0, 0, 2.62, 0.28, 0.42)); crownTree(c, 0, 3.4, 0, 2.6, rng(41), 'bloomGold', { rootR: 0.8, style: 'wide' }); c.zone = 'pking';
    for (let k = 0; k < 8; k++) c.at(0, 0, 0, (k / 8) * TAU, 1, () => flame(c, 0, 1.0, 4.3, 0.5, 1)); for (const q of S2) for (const k of [0, 1, 2]) c.at(q * (3.0 + k * 2.6), 0, 7.6 + k * 0.6, Math.PI - q * 0.3, 1.3, () => kneeling(c, ['silkGold', 'silkSky', 'silkLilac'][k])); });
  SOLID.push([0, -6, 5.2]); for (const q of S2) for (const k of [0, 1, 2]) SOLID.push([q * (3.0 + k * 2.6), 1.6 + k * 0.6, 0.8]);
}
const HEART = { front: bodhisattva, rear: santusita, east: goldenLotus, west: goldenTree };

// ---------- the hall under the main floor of the rear palace: pillars all round, a lean-to roof of silver above them, the balustrade of the storey on top
const LH = 20, DROP = 0.6; // height of its pillars; its portal is the great portal made smaller by DROP
function lower(c) {
  const o = { r: 1.15, q: 1.9, eh: 2.4 }; c.zone = 'phall'; mirror(c, (s) => { const so = s > 0 ? LOW : null, g = (a, b, n, e = {}) => gallery(c, a, b, F, LH, n, { ...o, solid: so, ends: [0, 1], ...e }), d = (a, b, n, open, e = {}) => doorways(c, a, b, F, 22.4, n, { solid: so, open, w: 0.5, s: 1.05, ...e });
    g([10.2, 44.4], [38.4, 44.4], 3, { ends: [1, 1] }); g([38.4, 44.4], [38.4, 28.4], 2); g([38.4, 28.4], [93.4, 28.4], 6); g([93.4, 28.4], [93.4, -36.4], 7); g([93.4, -36.4], [0, -36.4], 10, { ends: [0, s > 0 ? 1 : 0], lod: 1, lamps: 2 });
    d([5.8, 37], [33, 37], 2, () => true); d([33, 37], [33, 21], 2, () => false); d([33, 21], [88, 21], 5, (k) => k === 1 || k === 3); d([88, 21], [88, -29], 5, (k) => k === 2); d([88, -29], [0, -29], 8, (k) => k % 3 === 1, { lod: 1 });
    c.at(7.6, F, 45, 0, 1, () => shaft(c, LH, 1.3)); if (so) so.push([7.6, 45, 2.0]); });
  const n = SOLID.length; c.at(0, F - U * DROP, 44.6 - 40 * DROP, 0, DROP, () => portal(c, 38)); for (const [x, z, r] of SOLID.splice(n)) LOW.push([x * DROP, 44.6 + (z - 40) * DROP, r * DROP]);
  // the floor above: edge, floor, ceiling underneath, balustrade
  c.zone = 'pbase'; const p = PAL, y = U; c.add('floorRoyal', loft(rectPoly(2 * p.W, p.z1 - p.z0), [[0, y - 0.05], [0, y]], { mode: 'offset', top: true }), 0, 0, (p.z0 + p.z1) / 2); c.add('floorRoyal', loft(rectPoly(2 * p.bay, p.zb - p.z1 + 1), [[0, y - 0.05], [0, y + 0.004]], { mode: 'offset', top: true }), 0, 0, (p.z1 + p.zb) / 2 - 0.5);
  for (const [x, za, zb1] of [[p.W, p.z0, p.z1], [p.bay, p.z1, p.zb]]) c.add('panelRoyal', sheet((u, v) => [lerp(-x, x, u), F + 22.4, lerp(za, zb1, v)], 1, 1, { up: [0, -1, 0] }));
  const E = outline(p); E[0] = [0, p.zb]; mirror(c, (s) => { for (let k = 0; k + 1 < E.length; k++) { const a = E[k], b = E[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); c.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => {
      const band = (m, e, h0, h) => c.add(m, box(L + 2 * e, h, 1.6 + e), 0, F + h0, -0.8 + e / 2); band('stoneRoyal', 0, 22.3, 1.5); band('stoneRoyal', 0.5, 23.6, 0.7); band('stoneRoyal', 1.0, 24.2, 0.76); for (const [e, h] of [[0.52, 23.56], [1.02, 24.2], [1.02, 24.82]]) c.add(G, box(L + 2 * e, 0.13, 0.2), 0, F + h, e - 0.06);
      const w = L / Math.max(1, Math.round(L / 13.4)), f = { h: 0.8, gap: w / 2, w: 0.8, lamp: 2, q: 1.05, tall: 0.5, lod: k === 4 ? 1 : 0, ends: [k ? 1 : 0, 1] }, m = (p.zb + p.z1) / 2; if (k === 1) { fence(c, [-L / 2, y, 0.35], [m - CLIMB.z - CLIMB.w - 0.2, y, 0.35], f); fence(c, [m - CLIMB.z + CLIMB.w + 0.2, y, 0.35], [L / 2, y, 0.35], { ...f, ends: [1, 0] }); } else fence(c, [-L / 2, y, 0.35], [L / 2, y, 0.35], { ...f, ends: [k ? 1 : 0, k === 4 ? 0 : 1] }); }); } });
  c.zone = 'proof'; skirt(c, [-94.6, 94.6, -37.6, 29], F + 23.9, [-101, 101, -44, 31], F + 20.9, { s: 1.1, sides: [1, 2, 3], horns: 1.1 }); skirt(c, [-39.6, 39.6, 30, 45.6], F + 23.9, [-42.5, 42.5, 30, 51.6], F + 20.9, { s: 1.1, sides: [0], horns: 1.1 });
  // inside: rows of pillars and lanterns round the chedi of glass and gold
  c.zone = 'palin'; mirror(c, (s) => { for (const [x, z] of [[15, 27], [15, 11], [15, -14], [33, 8], [33, -14], [51, 8], [51, -14], [69, 8], [69, -14]]) { c.at(x, F, z, 0, 1, () => shaft(c, 22.4, 1.1, x > 40 ? 1 : 0)); if (s > 0) LOW.push([x, z, 1.8]); } for (const [x, z] of [[24, -3], [42, -3], [60, -3], [78, -3], [7.6, 20]]) lantern(c, x, F + 22.4, z, 2.2, 6); for (const [x, z] of [[24, 27], [24, -22], [60, 15], [78, -20]]) { c.at(x, F, z, 0, 1, () => lamp(c, 1.1)); if (s > 0) LOW.push([x, z, 1.2]); } });
  c.zone = 'pking'; c.at(0, F, -3, 0, 1, () => { dais(c); bloom(c, [[18, 3.0, 2.2, 1.0, 1.4], [16, 2.6, 2.0, 0.6, 1.5]]); c.at(0, 4.2, 0, 0, 1, () => tower(c, [2.4, 2.0], 12, { h: 1.9, tiers: 6 })); for (let k = 0; k < 8; k++) c.at(0, 0, 0, ((k + 0.5) / 8) * TAU, 1, () => flame(c, 0, 0, 7.2, 0.7, 1)); for (const [a, m] of [[0.7, 'silkGold'], [2.3, 'silkLilac'], [3.9, 'silkSky'], [5.5, 'silkGold']]) c.at(Math.sin(a) * 9, 0, Math.cos(a) * 9, a - Math.PI / 2, 1.2, () => standing(c, m)); });
  LOW.push([0, -3, 5.2]); for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU; LOW.push([Math.sin(a) * 7.2, Math.cos(a) * 7.2 - 3, 0.7]); } for (const a of [0.7, 2.3, 3.9, 5.5]) LOW.push([Math.sin(a) * 9, Math.cos(a) * 9 - 3, 0.7]);
}
// The two stairs that climb along the front of that hall and meet on the high balcony
function climb(c) {
  const { x0, z, w } = CLIMB, x1 = CLIMB.x1 + 1, n = 96, dx = (x0 - x1) / n, za = z - w, zb1 = z + w; c.zone = 'pbase'; mirror(c, () => {
    for (let k = 0; k < n; k++) { const x = x0 - k * dx, y = climbY(x - dx), b = climbY(x); c.add('riserRoyal', sheet((u, v) => [x, lerp(b, y, v), lerp(za, zb1, u)], 1, 1, { up: [1, 0, 0] })); c.add('stoneRoyal', sheet((u, v) => [lerp(x, x - dx, v), y, lerp(za, zb1, u)], 1, 1, { up: [0, 1, 0] })); }
    c.add('stoneRoyal', box(2.2, 0.2, 2 * w), x1 - 1.0, U - 0.2, z); const low = (x) => Math.max(F, climbY(x) - 1.7); c.add('panelRoyal', sheet((u, v) => { const x = lerp(x0, x1 - 1.4, u); return [x, low(x), lerp(za, zb1, v)]; }, 24, 1, { up: [0, -1, 0] }));
    for (const f of S2) { const Z = z + f * (w + 0.1); c.add('stoneRoyal', sheet((u, v) => { const x = lerp(x0 + 0.4, x1 - 1.4, u); return [x, lerp(low(x), climbY(x) + 0.05, v), Z]; }, 40, 1, { up: [0, 0, f] })); for (const d of [0.1, 1.6]) c.add(G, tube(Array.from({ length: 21 }, (_, i) => { const x = lerp(x0 + 0.3, x1 - 1, i / 20); return [x, Math.max(F + 0.1, climbY(x) - d), Z + f * 0.04]; }), 0.11, 4)); for (let x = x1 + 3; x < x0 - 6; x += 5.4) lozenge(c, 'gemIceBlue', x, climbY(x) - 0.85, Z + f * 0.05, 0.32, 0.42, f > 0 ? 0 : Math.PI);
      fence(c, f > 0 ? [x1 + 0.2, U, z + f * (w - 0.1)] : [x0, F, z + f * (w - 0.1)], f > 0 ? [x0, F, z + f * (w - 0.1)] : [x1 + 0.2, U, z + f * (w - 0.1)], { h: 0.95, gap: 6.2, w: 0.8, lamp: 2, q: 1, tall: 0.5, ends: [1, 1] });
      for (const x of [47, 57, 67, 77]) c.at(x, F, z + f * (w - 0.9), 0, 1, () => shaft(c, climbY(x) - F - 1.5, 0.72, 1)); if (f > 0) for (const x of [52, 62, 72]) c.at(x, F, Z - 0.4, 0, 1, () => { const h = climbY(x + 5) - F - 1.6, A = archPts(0, 8, h * 0.5, h); c.add(G, sweepBar(A, 0.26, 0.5)); c.add(G, sweepBar(archPts(0, 7, h * 0.48, h * 0.9), 0.1, 0.3)); }); }
    for (const f of S2) { pier(c, x0 + 1.0, F, z + f * w, 1.7, 2.6, {}); flame(c, x0 + 1.0, F + 2.6, z + f * w, 1.2); } });
}

// ---------- the wings: a covered way on high arches from the front palace to the one at each side, with an open pavilion in the middle
function wings(c) {
  const { x0, x1, z, w, mid, r } = WING, y = PAL.F, L = x1 - x0, H1 = 9.8; c.zone = 'pwing'; mirror(c, (s) => {
    for (const [X, Z, q] of [[L + 0.4, 2 * w, 0], [L + 5, 2 * w - 0.9, 0.03], [2 * r, 2 * r, 0.034]]) c.at(mid, 0, z, 0, 1, () => { c.add('floorRoyal', loft(rectPoly(X, Z), [[0, y - 0.05], [0, y + q]], { mode: 'offset', top: true })); if (X > L + 1) return; const P = rectPoly(X, Z); c.add('stoneRoyal', loft(P, [[-0.5, y - 2.2], [0, y - 1.8], [0, y - 1.2], [0.5, y - 0.8], [0.5, y - 0.03]], { mode: 'offset' })); for (const [e, h] of [[0.02, y - 1.8], [0.52, y - 0.8], [0.52, y - 0.14]]) c.add(G, loft(P, [[e, h], [e + 0.08, h + 0.06], [e, h + 0.12]], { mode: 'offset' })); c.add('panelRoyal', loft(P, [[-0.4, y - 2.0], [-0.4, y - 1.9]], { mode: 'offset', top: true })); });
    const A = [[-12.4, 7.4, 6.2, 10.8], [0, 10.4, 6.0, 11.7], [12.4, 7.4, 6.2, 10.8]], out = [[-L / 2, 0], ...A.flatMap(([x, g, a, b]) => [[x - g / 2, 0], ...archPts(x, g, a, b), [x + g / 2, 0]]), [L / 2, 0], [L / 2, y - 1.9], [-L / 2, y - 1.9]];
    for (const f of S2) c.at(mid, 0, z + f * (w - 0.7), f > 0 ? 0 : Math.PI, 1, () => { c.add('panelRoyal', cutWall(out, [], 1.0)); for (const [x, g, a, b] of A) { for (const [e, t] of [[0, 0.3], [1.1, 0.12]]) { c.add(G, sweepBar(archPts(x, g + e, a, b + e * 0.8), t, 0.5), 0, 0, 0.4); for (const q of S2) c.add(G, box(t, a, 0.5), x + (q * (g + e)) / 2, 0, 0.4); } c.add(G, leaf(1.0, 1.9, 0.24), x, b + 0.2, 0.7); } for (const x of [-6.9, 6.9]) lozenge(c, 'gemIceBlue', x, 5.4, 0.6, 0.5, 0.9); });
    for (const a of S2) for (const b of S2) pier(c, mid + a * 7.0, 0, z + b * 7.0, 1.9, y - 1.8, {});
    const go = { r: 0.5, eh: 1.4, s: 0.6, q: 1.0, lamps: 1, solid: null }, fo = { h: 1.5, gap: 5, w: 0.9, lamp: 2, q: 0.9 }; for (const [a, b] of [[x0 - 0.6, mid - 6.6], [mid + 6.6, x1 + 0.6]]) { gallery(c, [a, z + 4.3], [b, z + 4.3], y, H1, 2, go); gallery(c, [b, z - 4.3], [a, z - 4.3], y, H1, 2, go); }
    for (const f of S2) { const Z = z + f * (w - 0.4), R = r - 0.4; for (const [a, b] of [[x0, mid - r], [mid + r, x1]]) fence(c, [a, y, Z], [b, y, Z], fo); fence(c, [mid - R, y, z + f * R], [mid + R, y, z + f * R], { ...fo, gap: 5.2 }); for (const q of S2) fence(c, [mid + q * R, y, Z], [mid + q * R, y, z + f * R], { ...fo, gap: 9, ends: [0, 0] }); }
    c.at(0, y + H1 + 1.3, z, Math.PI / 2, 1, () => { for (const [a, b] of [[88.8, mid - 5], [mid + 5, x1 + 6]]) roof(c, { w: 5.6, h: 5.6, z0: a, z1: b, s: 0.62, front: false, ped: false }); }); c.at(mid, y, z, 0, 1, () => pavilion(c)); void s; });
  const Y = COURT + y; for (const s of S2) { const box2 = (a, b, p, q, lo, hi) => wall(Math.min(s * a, s * b), Math.max(s * a, s * b), p, q, lo, hi), R = r;
    for (const [a, b] of [[x0, mid - 16.1], [mid - 8.7, mid - 5.2], [mid + 5.2, mid + 8.7], [mid + 16.1, x1]]) box2(a, b, z - w, z + w, COURT - 1, Y - 2.4); for (const a of S2) for (const b of S2) post(s * (mid + a * 7), z + b * 7, 1.2, COURT - 1, Y - 2.4);
    for (const f of S2) { const band = (p) => [Math.min(z + f * p, z + f * (p - 0.8)), Math.max(z + f * p, z + f * (p - 0.8))]; for (const [a, b] of [[x0, mid - R], [mid + R, x1]]) box2(a, b, ...band(w), Y - 1, Y + 2.4); box2(mid - R, mid + R, ...band(R), Y - 1, Y + 2.4); for (const q of S2) box2(mid + q * R - 0.4, mid + q * R + 0.4, Math.min(z + f * w, z + f * R), Math.max(z + f * w, z + f * R), Y - 1, Y + 2.4); for (const a of [x0 - 0.6, (x0 + mid - 7.2) / 2, mid - 6.6, mid + 6.6, (x1 + mid + 7.2) / 2, x1 + 0.6]) post(s * a, z + f * 4.3, 0.75, Y - 1, Y + 6); }
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) post(s * (mid + a * 5.6), z + b * 5.6, 0.85, Y - 1, Y + 7); }
}

export function vihara(c) { for (const q of PALACES) { use(q); SOLID.length = LOW.length = 0; c.at(q.x, COURT, q.z, 0, q.K, () => { platform(c); stair(c); if (H) { lower(c); climb(c); } roofs(c); gables(c); body(c); corners(c); inside(c); }); solid(q); } c.at(0, COURT, 0, 0, 1, () => wings(c)); }
function solid(q) {
  const { K } = q, X = (x) => q.x + x * K, Z = (z) => q.z + z * K, y = q.floor, y0 = q.low, dot = (x, z, r, a, b) => post(X(x), Z(z), r * K, a, b), slab = (a, b, p, r, lo, hi) => wall(Math.min(X(a), X(b)), Math.max(X(a), X(b)), Z(p), Z(r), lo, hi);
  for (const [x, z, r] of SOLID) for (const s of x ? S2 : [1]) dot(s * x, z, r, y - 1, y + 9 * K); for (const [x, z, r] of SOLID) if (z && x > 28 && z > 9 && z < 18) for (const s of S2) dot(s * x, -z, r, y - 1, y + 9 * K); // the galleries are the same behind
  for (const [x, z, r] of LOW) for (const s of x ? S2 : [1]) dot(s * x, z, r, y0 - 1, y0 + 9 * K);
  // the platform itself, its balustrade, and the flanks of the stair
  slab(-W, W, z0, z1, COURT - 1, y0 - 0.7); slab(-bay, bay, z1 - 1, zb, COURT - 1, y0 - 0.7); const g = PAL.half[0] + 0.4, rim = (o, from, yy, gaps) => { for (const s of S2) for (const [a, b, p, r, id] of [[from, o.bay, o.zb - 0.9, o.zb], [o.bay - 0.9, o.bay, o.z1, o.zb, 'bay'], [o.bay, o.W, o.z1 - 0.9, o.z1], [o.W - 0.9, o.W, o.z0, o.z1, 'side'], [0, o.W, o.z0, o.z0 + 0.9]]) { const h = id && gaps(id, s); for (const [u, v] of h ? [[p, h[0]], [h[1], r]] : [[p, r]]) if (v > u) slab(s * a, s * b, u, v, yy - 1, yy + 2.4); } };
  rim(q, g, y0, (id, s) => id === 'side' && gapAt(s));
  for (const s of S2) { for (let i = 0; i <= 90; i++) { const z = lerp(foot, zb, i / 90); dot(s * (stairHalf(z) + 0.6), z, 0.6, COURT - 1, COURT + stairY(z) * K + 2.2); } const x = PAL.half[1] + 2.2; slab(s * (x - 2.8), s * (x + 2.8), foot - 2, foot + 3.6, COURT - 1, COURT + 6); }
  if (!H) return; const { x0, x1, z, w } = CLIMB; rim(PAL, 0, y, (id) => id === 'bay' && [z - w, z + w]);
  for (const s of S2) { for (let x = x1; x < x0; x += 0.7) for (const f of S2) dot(s * x, z + f * w, 0.42, Math.max(y0, COURT + climbY(x) * K - 1.6 * K) - 0.5, COURT + climbY(x) * K + 2.2); for (let x = x1; x < x0; x += 0.8) { const h = climbY(x + 0.8) - F; if (h < 4.6) slab(s * x, s * (x + 0.8), z - w, z + w, y0 - 1, y0 + h * K - 0.4); } for (const f of S2) { dot(s * (x0 + 1), z + f * w, 1.1, y0 - 1, y0 + 4); for (const x of [47, 57, 67, 77]) dot(s * x, z + f * (w - 0.9), 1.1, y0 - 1, COURT + climbY(x) * K - 2.2); } }
}
