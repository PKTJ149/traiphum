// The great vihara of Nimmanarati, modelled after the user's six views of one palace (front, high front, side, back, two oblique views).
// Three open storeys of clear glass, set back one above the other and climbing towards the back: a wide arcade under a roof in steps, a
// second arcade with a flat balcony and a gabled wing at either end, a third one whose roofs rise in steps from both sides and from the
// front to the tower with the tall spire. Three gables with a green stone stand one behind the other on the middle axis. Two eight-sided
// pavilions flank it, each joined by a low and a high bridge. Heights count from the palace terrace, +z is the front.
import { box, loft, tube, sheet, cutWall, rectPoly, redentPoly, circlePoly } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { PAL, PAVS, T1, T2, TAU, upBridge } from './layout.js';
import { G, leaf, archPts, archTrim, glassColumn, cornice, gable, spireOf, diamondOf, starLamp, railTo, cup } from './parts.js';
import { crystalLotus } from './court.js';

const { F1, F2, F3, F4, A1, A2, B, P, SP, core: K, x: PX, y: PY, z: PZ } = PAL, S2 = [-1, 1];
const each = (c, fn) => { for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => fn(q)); };
const solid = (x0, x1, z0, z1, y0, y1) => wall(PX + Math.min(x0, x1), PX + Math.max(x0, x1), PZ + Math.min(z0, z1), PZ + Math.max(z0, z1), PY + y0, PY + y1), pin = (x, z, r, y0, y1) => post(PX + x, PZ + z, r, PY + y0, PY + y1);

// Open arches in a row along x from x0 to x1, facing +z: slim columns, a band of glass above, a golden line round every arch
function arches(c, x0, x1, h, n, { r = 0.4, ends = [1, 1], lamps = 2, rail = false, gem = 'emerald' } = {}) {
  const w = (x1 - x0) / n; for (let k = 0; k <= n; k++) if ((k > 0 || ends[0]) && (k < n || ends[1])) c.at(x0 + k * w, 0, 0, 0, 1, () => glassColumn(c, h, r, 10));
  const a = w - 2 * r - 0.35, A = archPts(0, a, h * 0.6, h * 0.9, 'cusp'), g = cutWall([[-w / 2, h * 0.6], ...A, [w / 2, h * 0.6], [w / 2, h], [-w / 2, h]], [], 0.36);
  for (let k = 0; k < n; k++) c.at(x0 + (k + 0.5) * w, 0, 0, 0, 1, () => { c.add('crystalWall', g); archTrim(c, A, 0.46, 0.2, k % 2 ? 'gemAzure' : gem); if (lamps && k % lamps === 0) starLamp(c, 0, h * 0.88, -1.6, 1.15, h * 0.14); if (rail) railTo(c, [-w / 2 + r, 0, 0], [w / 2 - r, 0, 0], { s: 0.95, gap: 9, ends: [0, 0], solid: false }); });
}
// Wide arch in the middle of a side
function portal(c, w, h, s = 0.8, lamp = 0) { const A = archPts(0, w - 1.5, h * 0.52, h * 0.93, 'cusp'); c.add('crystalWall', cutWall([[-w / 2, h * 0.52], ...A, [w / 2, h * 0.52], [w / 2, h], [-w / 2, h]], [], 0.42)); archTrim(c, A, s, 0.24, 'emerald'); if (lamp) starLamp(c, 0, h * 0.92, -1.2, lamp, h * 0.16); }
// The same row between two points [x, z]; outside is on the left when you walk from a to b in plan (front rows run towards +x). solidR: columns stop you
function row(c, a, b, y, h, n, { solidR = 0, ...o } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); c.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => { arches(c, -L / 2, L / 2, h, n, o); c.at(0, h + 0.62, 0, 0, 1, () => cornice(c, L + 0.3, 0, 0.3)); for (const [q, z] of [[0.36, 0.4], [-0.3, 0.24]]) c.add(G, box(L + 0.5, 0.17, 0.12), 0, h + q, z); });
  if (solidR) for (let k = 0; k <= n; k++) SOLIDS.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), solidR, y - 1, y + h - 2]);
}
const SOLIDS = [];
// Lean-to roof between two rectangles [x0, x1, back, front]: steep above, flat below, golden seams, curled corners. sides: 0 front, 1 right, 2 back, 3 left
const corners = ([x0, x1, z0, z1]) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
function lean(c, r0, y0, r1, y1, sides = [0, 1, 2, 3]) {
  const I = corners(r0), O = corners(r1), f = (v) => lerp(y1, y0, Math.pow(1 - v, 1.5)); for (const q of sides) {
    const a = I[q], b = I[(q + 1) % 4], d = O[q], e = O[(q + 1) % 4], Q = (u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], e[0], u), v), f(v), lerp(lerp(a[1], b[1], u), lerp(d[1], e[1], u), v)], L = Math.hypot(e[0] - d[0], e[1] - d[1]), ry = Math.atan2(-(e[1] - d[1]), e[0] - d[0]);
    c.add('tileGem', sheet(Q, 1, 6, { up: [0, 1, 0] })); const m = Math.max(2, Math.round(L / 4.4)); for (let k = 1; k < m; k++) c.add(G, tube([0, 0.33, 0.66, 1].map((v) => { const p = Q(k / m, v); return [p[0], p[1] + 0.05, p[2]]; }), 0.085, 4));
    c.at((d[0] + e[0]) / 2, y1, (d[1] + e[1]) / 2, ry, 1, () => { c.add(G, box(L + 0.3, 0.3, 0.3), 0, -0.12, 0.04); c.add('opalStone', box(L, 0.34, 0.14), 0, -0.44, -0.08); c.add(G, box(L, 0.12, 0.2), 0, -0.58, -0.04); const n = Math.round(L / 1.15); for (let k = 0; k <= n; k++) c.add(k % 3 ? 'opalRail' : G, leaf(0.55, 0.62, 0.06), -L / 2 + (k * L) / n, -0.32, 0.03, 0, 1, 0, Math.PI); });
    for (const [u, sg] of [[0, -1], [1, 1]]) { c.add(G, tube([0, 0.25, 0.5, 0.75, 1].map((v) => { const p = Q(u, v); return [p[0], p[1] + 0.06, p[2]]; }), 0.22, 6)); if (u) { const o = O[(q + 1) % 4], w = I[(q + 1) % 4]; c.at(o[0], y1, o[1], Math.atan2(o[0] - w[0], o[1] - w[1]), 1.15, () => c.add(G, tube([[0, 0.1, -0.7], [0, 0, 0.1], [0, 0.35, 0.95], [0, 1.1, 1.2], [0, 1.9, 0.95], [0, 2.7, 1.25]], [0.16, 0.2, 0.18, 0.13, 0.08, 0.012], 6))); } }
    if (sides.length < 4 && !sides.includes((q + 3) % 4)) { const o = O[q], w = I[q]; c.at(o[0], y1, o[1], Math.atan2(o[0] - w[0], o[1] - w[1]), 1.15, () => c.add(G, tube([[0, 0.1, -0.7], [0, 0, 0.1], [0, 0.35, 0.95], [0, 1.1, 1.2], [0, 1.9, 0.95], [0, 2.7, 1.25]], [0.16, 0.2, 0.18, 0.13, 0.08, 0.012], 6))); }
  }
}
// Floor of a balcony made of rectangles, with a glass edge round the outline r
function deck(c, r, y, parts = [r]) {
  for (const [x0, x1, z0, z1] of parts) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; c.add('floorGlass', loft(rectPoly(x1 - x0, z1 - z0), [[0, y - 0.04], [0, y]], { mode: 'offset', top: true }), x, 0, z); c.add('laceGem', sheet((u, v) => [lerp(x0, x1, u), y - 0.62, lerp(z0, z1, v)], 1, 1, { up: [0, -1, 0] })); }
  const Q = rectPoly(r[1] - r[0], r[3] - r[2]), x = (r[0] + r[1]) / 2, z = (r[2] + r[3]) / 2; c.add('opalStone', loft(Q, [[-0.2, y - 0.64], [0.15, y - 0.5], [0.15, y]], { mode: 'offset' }), x, 0, z); for (const h of [0.5, 0.08]) c.add(G, loft(Q, [[0.15, y - h - 0.1], [0.25, y - h], [0.15, y - h + 0.1]], { mode: 'offset' }), x, 0, z);
}
// Railing along corner points, a lotus on every post
function rails(c, pts, y, { s = 1.15, gap = 5.2, stop = false } = {}) { for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1]; railTo(c, [a[0], y, a[1]], [b[0], y, b[1]], { s, gap, lamp: 1, ends: [1, k === pts.length - 2 ? 1 : 0], solid: false }); if (stop) BARS.push([a, b, y]); } }
const BARS = [];
// Gabled porch that steps out of one side. z: line of its front columns, y: floor, h: height of the columns, w: half width
function porch(c, { z, back, y, h, w, roof, rows = 1, in: inner = 0.5, big = true }) {
  const r = big ? 0.62 : 0.44; c.at(0, y, 0, 0, 1, () => {
    for (const s of [-1, 1]) { c.at(s * w * inner, 0, z, 0, 1, () => glassColumn(c, h, r, 14)); for (let k = 0; k <= rows; k++) c.at(s * w, 0, lerp(z, back, k / (rows + 0.6)), 0, 1, () => glassColumn(c, h, r, 14)); }
    c.at(0, 0, z, 0, 1, () => { portal(c, 2 * w * inner, h, big ? 0.85 : 0.6, big ? 2 : 1.4); for (const s of [-1, 1]) c.at(s * w * (1 + inner) * 0.5, 0, 0, 0, 1, () => { const u = w * (1 - inner), A = archPts(0, u - 2 * r - 0.2, h * 0.6, h * 0.88, 'cusp'); c.add('crystalWall', cutWall([[-u / 2, h * 0.6], ...A, [u / 2, h * 0.6], [u / 2, h], [-u / 2, h]], [], 0.36)); archTrim(c, A, 0.42, 0.2, 'gemAzure'); }); });
    for (const s of [-1, 1]) c.at(s * w, 0, (z + back) / 2, Math.PI / 2, 1, () => { const L = z - back, n = Math.max(1, Math.round(L / 5.2)), u = L / n; for (let k = 0; k < n; k++) { const A = archPts(-L / 2 + (k + 0.5) * u, u - 1.5, h * 0.6, h * 0.88, 'cusp'), X = -L / 2 + (k + 0.5) * u; c.add('crystalWall', cutWall([[X - u / 2, h * 0.6], ...A, [X + u / 2, h * 0.6], [X + u / 2, h], [X - u / 2, h]], [], 0.34)); archTrim(c, A, 0.42, 0.2, 'gemAzure'); } });
    c.at(0, h, 0, 0, 1, () => { c.add('opalStone', loft(rectPoly(2 * w + 1, z - back + 1.2), [[0, 0], [0.12, 0.25], [0.12, 0.6], [0.4, 0.95]], { mode: 'offset', top: true }), 0, 0, (z + back) / 2); for (const q of [0.12, 0.7]) c.add(G, loft(rectPoly(2 * w + 1, z - back + 1.2), [[0.14, q], [0.24, q + 0.06], [0.2, q + 0.12]], { mode: 'offset' }), 0, 0, (z + back) / 2); c.add('laceGem', sheet((u, v) => [lerp(-w - 0.4, w + 0.4, u), -0.02, lerp(back - 0.4, z + 0.5, v)], 1, 1, { up: [0, -1, 0] })); });
  }); c.at(0, y + h + 0.75, 0, 0, 1, () => gable(c, { cv: 0.66, soffit: false, back: false, ...roof }));
}
// Small open mondop on four columns with a gable on each side: the corners of the storeys and the head of the two side pavilions
function kiosk(c, a, h, { H = a * 4.2, r = 0.26, lotus = false, lod = 1 } = {}) {
  each(c, (q) => { c.at(a, 0, a, 0, 1, () => glassColumn(c, h, r, 8)); const A = archPts(0, 2 * a - 2 * r - 0.5, h * 0.6, h * 0.92, 'cusp'); c.at(0, 0, a, 0, 1, () => { c.add('crystalWall', cutWall([[-a, h * 0.6], ...A, [a, h * 0.6], [a, h], [-a, h]], [], 0.22)); archTrim(c, A, 0.1 * a + 0.12, 0.12, 'emerald'); }); });
  c.add('opalStone', loft(rectPoly(2 * a, 2 * a), [[0.1, h], [0.3, h + 0.16], [0.3, h + 0.42]], { mode: 'offset', top: true, bottom: true })); c.add(G, loft(rectPoly(2 * a, 2 * a), [[0.31, h + 0.24], [0.38, h + 0.3], [0.31, h + 0.36]], { mode: 'offset' })); if (lotus) c.at(0, 0.3, 0, 0, 1, () => crystalLotus(c, a * 0.36)); starLamp(c, 0, h, 0, 0.32 * a + 0.3, h * 0.16);
  c.at(0, h + 0.36, 0, 0, 1, () => { each(c, () => gable(c, { w: a * 1.9, h: a * 1.25, z0: 0, z1: a * 1.42, n: 2, step: a * 0.2, back: false, s: 0.1 * a + 0.1, cv: 0.68, soffit: false, lod })); lean(c, [-a * 0.6, a * 0.6, -a * 0.6, a * 0.6], a * 1.0, [-a * 1.36, a * 1.36, -a * 1.36, a * 1.36], 0.1); c.at(0, a * 0.98, 0, 0, 1, () => { c.add('crystalWall', loft(redentPoly(1), [[a * 0.66, -0.2], [a * 0.6, a * 0.42]])); c.at(0, a * 0.36, 0, 0, 1, () => spireOf(c, a * 0.66, { H, tiers: 5, lod: lod ? 1 : 0, seg: 10 })); }); });
}

// Two or three pieces of roof whose ridge runs sideways (along x), for s = 1 to the right. z: middle line
const side = (c, s, y, z, o) => c.at(0, y, z, (s * Math.PI) / 2, 1, () => gable(c, { cv: 0.66, soffit: false, back: false, ...o }));

export function vihara(c, R) {
  SOLIDS.length = 0; BARS.length = 0; const [X, Z, Q] = A1, h1 = 8.6, foot = (x0, x1, z0, z1, y, mat = 'floorGlass') => { const O = rectPoly(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; c.add('opalStone', loft(O, [[0.5, 0], [0.5, 0.14], [0.2, 0.3], [0.2, y - 0.06]], { mode: 'offset' }), x, 0, z); c.add(mat, loft(O, [[0.2, y - 0.06], [0.2, y]], { mode: 'offset', top: true }), x, 0, z); for (const [e, h] of [[0.5, 0.12], [0.2, y - 0.08]]) c.add(G, loft(O, [[e, h - 0.04], [e + 0.07, h], [e, h + 0.04]], { mode: 'offset' }), x, 0, z); };
  // ---------- storey 1: open arcades on a low step, the front in steps towards the porch
  c.zone = 'palace'; foot(-X - 1.0, X + 1.0, -Q - 1.0, Z + 1.0, F1); foot(-24, 24, Z, Z + 4.6, F1 + 0.004); foot(-11.2, 11.2, Z, Z + P + 1, F1 + 0.008); for (const s of S2) foot(s > 0 ? X : -X - SP - 0.8, s > 0 ? X + SP + 0.8 : -X, -8.6, 8.6, F1 + 0.004);
  const o1 = { r: 0.5, solidR: 0.95 }, zi = Z + 3.6; for (const s of S2) { const m = (a, b) => (s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]]);
    row(c, ...m([22.8, Z], [X, Z]), F1, h1, 3, o1); row(c, ...m([9.8, zi], [22.8, zi]), F1, h1 + 1, 2, o1); row(c, ...m([22.8, zi], [22.8, Z]), F1, h1, 1, { ...o1, lamps: 0 });
    row(c, ...m([X, Z], [X, 7.6]), F1, h1, 5, o1); row(c, ...m([X, -7.6], [X, -Q]), F1, h1, 5, o1); for (const z of [34, 20, -20, -33]) { c.at(s * 36, F1, z, 0, 1, () => glassColumn(c, F2 - F1 - 0.62, 0.5, 12)); SOLIDS.push([s * 36, z, 0.95, 0, F2 - 2]); } for (const x of [12, 24]) { c.at(s * x, F1, 34, 0, 1, () => glassColumn(c, F2 - F1 - 0.62, 0.5, 12)); SOLIDS.push([s * x, 34, 0.95, 0, F2 - 2]); }
    for (const z of [27, 0, -26]) starLamp(c, s * 36, F2 - 0.7, z, 2.4, 2.4); starLamp(c, s * 18, F2 - 0.7, 34, 2.2, 2.4);
  }
  row(c, [X, -Q], [-X, -Q], F1, h1, 13, o1);
  // its roof: a long lean-to all round, and a higher one that steps out on both sides of the porch
  lean(c, [-X - 0.3, X + 0.3, -Q - 0.3, Z + 0.3], F2 - 0.7, [-X - 3.7, X + 3.7, -Q - 3.7, Z + 3.7], F1 + h1 - 0.15); lean(c, [-21, 21, 30, Z + 0.4], F2 - 0.12, [-25.6, 25.6, 30, zi + 3.6], F1 + h1 + 1.1, [0, 1, 3]);
  // ---------- balcony 2, wider at the back where it stands on tall columns of its own
  const I = [26, 26], e = 0.5; deck(c, [-X - e, X + e, -Q - e, Z + e], F2, [[-X - e, X + e, I[1], Z + e], [-X - e, X + e, -Q - e, -I[1]], [I[0], X + e, -I[1], I[1]], [-X - e, -I[0], -I[1], I[1]]]);
  for (const s of S2) { const x0 = X + e, x1 = B[0], q = s > 0 ? [x0, x1, -B[2], B[1]] : [-x1, -x0, -B[2], B[1]]; deck(c, q, F2); const m = (a, b) => (s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]]); row(c, ...m([x1 - 0.7, B[1] - 0.5], [x1 - 0.7, -B[2] + 0.5]), 0, F2 - 1.3, 4, { r: 0.5, lamps: 2, solidR: 0.95 });
    const M = (l) => l.map(([x, z]) => [s * x, z]), E = x0 - 0.45; rails(c, M([[12.4, Z], [E, Z]]), F2, { stop: true }); rails(c, M([[E, PAVS[0].bz - 1.95], [E, 9.4]]), F2, { stop: true }); rails(c, M([[E, -9.4], [E, B[1] - 0.4], [x1 - 0.45, B[1] - 0.4], [x1 - 0.45, -B[2] + 0.45], [E, -B[2] + 0.45], [E, -Q]]), F2, { stop: true }); }
  rails(c, [[X, -Q], [-X, -Q]], F2, { stop: true });
  // the great porch in front, and the smaller ones on both sides
  porch(c, { z: Z + P, back: zi + 0.4, y: F1, h: 13, w: 9.8, in: 0.52, rows: 1, roof: { w: 25, h: 12.6, z0: 27, z1: Z + P + 2.4, n: 3, step: 2.6, s: 0.8, chofa: 1.25 } }); for (const s of S2) c.at(0, 0, 0, (s * Math.PI) / 2, 1, () => porch(c, { z: X + SP, back: X + 0.6, y: F1, h: 10, w: 7.6, in: 0.54, rows: 1, big: false, roof: { w: 19.4, h: 9.6, z0: 36, z1: X + SP + 1.9, n: 2, step: 2.2, s: 0.66, chofa: 1.2 } }));
  c.at(0, 0, Z + P + 1.6, 0, 1, () => { c.add('gold', loft(circlePoly(1, 32), [[2.3, 0], [2.3, 0.16], [1.8, 0.34], [1.3, 0.6], [1.6, 0.95], [2.1, 1.15]], { top: true })); c.at(0, 1.25, 0, 0, 1, () => crystalLotus(c, 2.2)); }); SOLIDS.push([0, Z + P + 1.6, 2.35, -1, 6]); starLamp(c, 0, F1 + 12.2, Z + P - 4, 2.7, 2.6);
  // ---------- storey 2 with a flat balcony on top and a gabled wing at either end
  c.zone = 'palace2'; const [X2, Z2, Q2] = A2, h2 = F3 - F2 - 0.62, o2 = { r: 0.42, solidR: 0.75, lamps: 2 }; for (const s of S2) { const m = (a, b) => (s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]]); row(c, ...m([5, Z2], [X2, Z2]), F2, h2, 5, o2); row(c, ...m([X2, Z2], [X2, -Q2]), F2, h2, 9, o2); } c.at(0, F2, Z2, 0, 1, () => portal(c, 10, h2, 0.75, 1.5)); row(c, [X2, -Q2], [-X2, -Q2], F2, h2, 11, o2);
  const r3 = [-X2 - 1, X2 + 1, -Q2 - 1, Z2 + 1]; deck(c, r3, F3); rails(c, [[r3[0] + 0.4, r3[3] - 0.4], [-8, r3[3] - 0.4]], F3); rails(c, [[8, r3[3] - 0.4], [r3[1] - 0.4, r3[3] - 0.4], [r3[1] - 0.4, r3[2] + 0.4], [r3[0] + 0.4, r3[2] + 0.4], [r3[0] + 0.4, r3[3] - 0.4]], F3); rails(c, [[-8, r3[3] - 0.4], [-8, r3[3] + 1.6], [8, r3[3] + 1.6], [8, r3[3] - 0.4]], F3, { gap: 4 }); deck(c, [-8.4, 8.4, Z2, r3[3] + 2], F3 + 0.003);
  for (const s of S2) { const x0 = X2 + 0.7, x1 = X - 0.4, z0 = 11, z1 = 25, m = (a, b) => (s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]]), o = { r: 0.38, lamps: 1, solidR: 0.6 }; row(c, ...m([x0, z1], [x1, z1]), F2, 7.4, 1, o); row(c, ...m([x1, z1], [x1, z0]), F2, 7.4, 2, { ...o, lamps: 2 }); row(c, ...m([x1, z0], [x0, z0]), F2, 7.4, 1, { ...o, lamps: 0 }); side(c, s, F2 + 8.0, (z0 + z1) / 2, { w: 18.6, h: 8.2, z0: X2 - 3, z1: x1 + 2.4, n: 2, step: 3.2, s: 0.6, chofa: 1.25 });
    for (const [x, z, a, H] of [[X2 - 3.4, 10, 2.5, 14], [X2 - 4.4, -Q2 + 4.6, 2.3, 12]]) c.at(s * x, F3, z, 0, 1, () => kiosk(c, a, 4.8, { H, lotus: true })); }
  // ---------- storey 3: the roofs rise in three steps from both sides to the middle, and from the front as well
  const E3 = [F3 + 6.6, F3 + 9.1, F4], D3 = [13, 15.6, 18.2], W3 = [30, 23, 16], ZC = -4; c.add('innerGlass', loft(rectPoly(27.2, 27.2), [[0, F3], [0, F4 + 0.6]], { mode: 'offset' }));
  c.at(0, 0, ZC, 0, 1, () => {
  for (const s of S2) for (const k of [0, 1, 2]) { const y = E3[k], d = D3[k], x1 = W3[k], x0 = k < 2 ? W3[k + 1] : 7.2, h = y - F3 - 0.62, m = (a, b) => (s > 0 ? [a, b] : [[-b[0], b[1]], [-a[0], a[1]]]), n = k === 2 ? 2 : 2, o = { r: 0.34, lamps: k === 1 ? 0 : 2 }; row(c, ...m([k === 2 ? 7.2 : x0, d], [x1, d]), F3, h, 2, o); row(c, ...m([x1, -d], [k === 2 ? 0 : x0, -d]), F3, h, k === 2 ? 4 : n, o); if (k === 0) row(c, ...m([x1, d], [x1, -d]), F3, h, 5, o); else { c.at(s * x1, F3, d, 0, 1, () => glassColumn(c, h, 0.4, 10)); c.at(s * x1, 0, 0, (s * Math.PI) / 2, 1, () => c.add('crystalWall', box(2 * d, y - E3[k - 1] + 0.6, 0.3), 0, E3[k - 1] - 0.4, 0)); }
    side(c, s, y, 0, { w: 2 * d + 4.6, h: [9.4, 10.8, 12.4][k], z0: k === 2 ? 0 : x0 - 1, z1: x1 + 1.9, n: k ? 1 : 2, step: 2.4, s: [0.66, 0.7, 0.74][k], chofa: 1.35 }); }
  });
  for (const s of S2) row(c, ...(s > 0 ? [[7.2, Z2 - 4], [7.2, D3[2] + ZC + 0.6]] : [[-7.2, D3[2] + ZC + 0.6], [-7.2, Z2 - 4]]), F3, 8.4, 2, { r: 0.36, lamps: 1 });
  porch(c, { z: Z2 - 3.4, back: Z2 - 8, y: F3, h: 9.4, w: 6.6, in: 0.6, rows: 1, big: false, roof: { w: 18.4, h: 11.6, z0: -2, z1: Z2 - 1.2, n: 3, step: 4.4, s: 0.74, chofa: 1.3 } }); c.at(0, F3 + 0.1, Z2 - 0.4, 0, 1, () => { c.add('gold', loft(circlePoly(1, 20), [[1.2, 0], [0.8, 0.3], [1.1, 0.6]], { top: true })); c.at(0, 0.62, 0, 0, 1, () => crystalLotus(c, 1.25)); });
  // ---------- the tower towards the back, clusters of small spires, four gables, and the agreed spire
  c.zone = 'crown'; const TZ = -11, T = 8.8, Y5 = F4 + 17.5; c.at(0, 0, TZ, 0, 1, () => {
    c.add('innerGlass', loft(rectPoly(2 * T - 2.4, 2 * T - 2.4), [[0, F4 + 1], [0, Y5]], { mode: 'offset' })); each(c, () => { c.at(0, F4 + 2, T, 0, 1, () => arches(c, -T, T, Y5 - F4 - 2.7, 3, { r: 0.4, ends: [0, 1], lamps: 1 })); c.at(0, Y5, T, 0, 1, () => cornice(c, 2 * T + 0.5, 0, 0.3)); c.at(0, Y5 - 0.1, 0, 0, 1, () => gable(c, { w: 15.4, h: 11, z0: 0, z1: T + 3, n: 3, step: 1.7, back: false, s: 0.6, cv: 0.66, soffit: false, chofa: 1.2 })); });
    lean(c, [-6, 6, -6, 6], Y5 + 6.4, [-T - 2.8, T + 2.8, -T - 2.8, T + 2.8], Y5 - 1.2);
    for (const a of S2) for (const b of S2) { c.at(a * (T - 0.4), Y5 + 0.4, b * (T - 0.4), 0, 1, () => { c.add('crystalWall', loft(redentPoly(1), [[1.7, 0], [1.6, 3.4]])); c.add(G, loft(redentPoly(1), [[1.62, 3.2], [1.84, 3.4], [1.84, 3.5]], { top: true })); c.at(0, 3.4, 0, 0, 1, () => spireOf(c, 1.9, { H: 14, tiers: 5, lod: 0 })); }); for (const [x, z, y, q, H] of [[T + 3.4, T + 0.6, F4 + 3.8, 1.7, 9.6], [T + 1.4, T + 3.4, F4 + 1.6, 1.4, 8]]) c.at(a * x, y, b * z, 0, 1, () => kiosk(c, q, 3.6, { H, r: 0.2 })); }
    c.add('crystalWall', loft(redentPoly(1), [[8.4, Y5 + 2.4], [7.6, Y5 + 8.4]])); c.at(0, Y5 + 8, 0, 0, 1, () => spireOf(c, 9, { H: 63, tiers: 7, lod: 0, seg: 20 })); });
  for (const s of S2) for (const [x, y, q, H] of [[W3[0] - 3, E3[0] + 9.2, 0.9, 7], [W3[1] - 2.4, E3[1] + 10.6, 1.1, 9], [W3[2] - 2, E3[2] + 12.2, 1.3, 10.5]]) c.at(s * x, y, ZC, 0, 1, () => { c.add('crystalWall', loft(redentPoly(1), [[q, -0.8], [q, 1.4]])); c.at(0, 1.3, 0, 0, 1, () => spireOf(c, q * 1.1, { H, tiers: 5, lod: 1, seg: 8 })); });
}

// The two pavilions: eight-sided, an open arcade as tall as the lower storey, a round-about balcony with lotuses, a mondop with gables on
// all sides on top. The low bridge joins them to the terrace, the high one swings up to balcony 2.
const AP = Math.tan(Math.PI / 8); // half side of an octagon whose sides lie one metre from the middle
export function pavilions(c) {
  for (const { s, dx, dz, r, deck: D, b, bz } of PAVS) {
    const Y = T1.y - T2.y, O = (q) => circlePoly(q / Math.cos(Math.PI / 8), 8), sides = (fn) => { for (let q = 0; q < 8; q++) c.at(0, 0, 0, (q * Math.PI) / 4, 1, () => fn(q)); }, inner = s > 0 ? 6 : 2; // side that faces the palace
    c.zone = 'side'; c.at(PX + dx, PY, PZ + dz, 0, 1, () => {
      const plate = (q, y, th = 0.6) => c.at(0, 0, 0, 0, 1, () => { c.add('floorGlass', loft(O(q), [[1, y - 0.04], [1, y]], { top: true })); c.add('opalStone', loft(O(q), [[0.97, y - th], [1.012, y - th + 0.14], [1.012, y]], { bottom: true })); for (const h of [th - 0.12, 0.04]) c.add(G, loft(O(q), [[1.012, y - h - 0.04], [1.02, y - h], [1.012, y - h + 0.04]])); });
      plate(r + 0.9, Y, 1.0); plate(r - 0.3, 0); plate(r + 0.3, D, 0.8); c.at(0, Y - 0.2, 0, 0, 1, () => cup(c, r + 0.6, 7 + s, 0.62));
      const w = 2 * (r - 0.9) * AP, h = D - Y - 0.8; sides((q) => c.at(0, Y, r - 0.9, 0, 1, () => { c.at(-w / 2, 0, 0, 0, 1, () => glassColumn(c, h, 0.66, 14)); const A = archPts(0, w - 1.7, h * 0.68, h * 0.95, 'point'); c.add('crystalWall', cutWall([[-w / 2, h * 0.68], ...A, [w / 2, h * 0.68], [w / 2, h], [-w / 2, h]], [], 0.4)); archTrim(c, A, 0.66, 0.22, 'emerald'); for (const e of S2) c.at(e * (w / 2 - 1.5), 0, -0.9, 0, 1, () => glassColumn(c, h, 0.3, 8)); c.at(0, h, 0.2, 0, 1, () => cornice(c, w + 0.2, 0, 0.3)); }));
      starLamp(c, 0, D - 0.8, 0, 3, 4); starLamp(c, 0, -0.7, 0, 2.4, 3);
      sides((q) => { const f = r - 0.25, u = f * AP; if (q === inner) { const [g0, g1] = [bz - dz - 1.95, bz - dz + 1.95].map((v) => -s * v).sort((m, n) => m - n); for (const [x0, x1] of [[-u, g0], [g1, u]]) if (x1 - x0 > 0.7) railTo(c, [x0, D, f], [x1, D, f], { s: 1.1, gap: 4, lamp: 1, solid: false }); } else railTo(c, [-u, D, f], [u, D, f], { s: 1.1, gap: 4.6, lamp: 1, ends: [1, 0], solid: false }); const g = r - 1.0, v = g * AP - 0.7; if (q === inner) { for (const e of S2) railTo(c, [e * 2.6, 0, g], [e * v, 0, g], { s: 1.05, gap: 5, solid: false }); } else railTo(c, [-v, 0, g], [v, 0, g], { s: 1.05, gap: 5, ends: [0, 0], solid: false }); });
      c.at(0, 0, 0, 0, 1, () => { c.add('gold', loft(circlePoly(1, 24), [[1.9, 0], [1.9, 0.14], [1.2, 0.36], [1.5, 0.8], [1.9, 0.95]], { top: true })); c.at(0, 1.0, 0, 0, 1, () => crystalLotus(c, 1.8)); }); c.at(0, D, 0, 0, 1, () => kiosk(c, b, 7.6, { H: 19, r: 0.46, lotus: true, lod: 0 }));
    });
    // solids: the railing of both floors (posts along the eight sides), the columns, the lotuses
    const cx = dx, C = (q, f, x) => { const a = (q * Math.PI) / 4; return [cx + Math.sin(a) * f + Math.cos(a) * x, dz + Math.cos(a) * f - Math.sin(a) * x]; };
    for (let q = 0; q < 8; q++) { pin(...C(q, r - 0.9, -(r - 0.9) * AP), 1.1, Y - 1, D - 2); for (const [f, y0, y1, gap] of [[r - 0.25, D - 0.6, D + 3, 1], [r - 1.0, -0.6, 3, 2]]) { const u = f * AP, n = Math.ceil((2 * u) / 0.7); for (let k = 0; k <= n; k++) { const x = lerp(-u, u, k / n), p = C(q, f, x); if (q === inner && (gap === 1 ? Math.abs(p[1] - bz) < 1.75 : Math.abs(p[1] - dz) < 2.4)) continue; pin(...p, 0.42, y0, y1); } } if (q % 2) pin(...C(q, b * 1.4142, 0), 0.8, D - 1, D + 5); }
    pin(cx, dz, 2.0, -0.8, 4); pin(cx, dz, 2.0, D - 1, D + 4);
    // the low bridge
    { const x0 = s * (T2.e - 0.2), x1 = dx - s * (r - 0.4), L = Math.abs(x1 - x0), w = 2.4; c.zone = 'side'; c.at(PX + (x0 + x1) / 2, PY, PZ + dz, 0, 1, () => { c.add('deckGlass', sheet((u, v) => [lerp(-L / 2, L / 2, u), 0.004, lerp(-w, w, v)], 1, 1, { up: [0, 1, 0] })); const A = archPts(0, L - 1, -5.6, -0.9, 'round'); for (const k of S2) { c.add('crystalWall', cutWall([[-L / 2, -5.6], ...A, [L / 2, -5.6], [L / 2, 0], [-L / 2, 0]], [], 0.3), 0, 0, k * w); archTrim(c, A, 0.5, 0.2, 'emerald'); c.add(G, box(L, 0.07, 0.36), 0, -0.12, k * w); railTo(c, [-L / 2, 0, k * (w - 0.1)], [L / 2, 0, k * (w - 0.1)], { s: 1.1, gap: 4.6, lamp: 1, ends: [0, 0], solid: false }); } }); for (const k of S2) solid(x0, x1, dz + k * (w - 0.35), dz + k * (w + 0.35), -0.6, 3); }
    // the high bridge: a curved deck that swings up to the balcony
    { const x0 = s * (A1[0] + 0.3), x1 = dx - s * (r - 0.1), w = 1.9, n = 8, at = (u, z, h = 0) => [PX + lerp(x0, x1, u), PY + upBridge(u) + h, PZ + bz + z]; c.add('deckGlass', sheet((u, v) => at(u, lerp(-w, w, v), 0.006), n * 2, 1, { up: [0, 1, 0] }));
      for (const k of S2) { c.add('crystalWall', sheet((u, v) => at(u, k * w, lerp(-0.06, -0.85 - 3.4 * Math.pow(Math.abs(2 * u - 1), 2.6), v)), n * 3, 1, {})); c.add('opalStone', sheet((u, v) => at(u, k * (w + 0.14), lerp(0.03, -0.5, v)), n * 2, 1, {})); for (const h of [0.02, -0.5]) c.add(G, tube(Array.from({ length: n * 2 + 1 }, (_, i) => at(i / (2 * n), k * (w + 0.16), h)), 0.055, 5)); c.add(G, tube(Array.from({ length: n * 3 + 1 }, (_, i) => { const u = i / (3 * n); return at(u, k * (w + 0.06), -0.85 - 3.4 * Math.pow(Math.abs(2 * u - 1), 2.6)); }), 0.08, 5)); for (let i = 0; i < 4; i++) railTo(c, at(i / 4, k * (w - 0.12)), at((i + 1) / 4, k * (w - 0.12)), { s: 1.1, gap: 6, lamp: 1, ends: [i ? 1 : 0, 0] }); } }
  }
}
export function viharaSolids() {
  const [X, Z] = A1; for (const [x, z, r, y0, y1] of SOLIDS) pin(x, z, r, y0, y1); for (const [a, b, y] of BARS) solid(Math.min(a[0], b[0]) - 0.28, Math.max(a[0], b[0]) + 0.28, Math.min(a[1], b[1]) - 0.28, Math.max(a[1], b[1]) + 0.28, y - 0.6, y + 3);
  for (const x of [5.1, 9.8]) for (const s of S2) { pin(s * x, Z + P, 1.1, -1, F2 - 1); if (x > 9) pin(s * x, Z + P - 5.2, 1.1, -1, F2 - 1); } for (const s of S2) { for (const z of [-7.6, -4.1, 4.1, 7.6]) pin(s * (X + SP), z, 0.95, -1, F2 - 2); for (const z of [-7.6, 7.6]) pin(s * (X + 4.4), z, 0.95, -1, F2 - 2); }
  solid(-12.6, 12.6, 28.6, Z + 1, F2 - 0.6, F2 + 9); for (const s of S2) solid(s * 37, s * (X + 1), -9.6, 9.6, F2 - 0.6, F2 + 8); // roofs of the porches where they pass over balcony 2
  // crystal core on storey 2, open only at its two front doors
  for (const s of S2) { solid(0, s * 10.7, K - 0.4, K + 0.4, F2 - 0.5, F2 + 9); solid(s * 13.1, s * (K + 0.4), K - 0.4, K + 0.4, F2 - 0.5, F2 + 9); solid(s * (K - 0.4), s * (K + 0.4), -K, K, F2 - 0.5, F2 + 9); } solid(-K, K, -K - 0.4, -K + 0.4, F2 - 0.5, F2 + 9);
  for (const s of S2) solid(s * 13.05, s * 13.45, -6.8, 11.2, F1 - 1, F2 + 2); // railing of the stairs inside, so that nobody walks in under them
  // walls of the hall inside
  const { W, D } = PAL; for (const s of S2) { solid(s * 4.7, s * (W + 0.4), D - 0.5, D + 0.5, F1 - 2, F2 - 0.6); for (const k of S2) solid(s * (W - 0.5), s * (W + 0.5), k * 2.3, k * D, F1 - 2, F2 - 0.6); } solid(-W, W, -D - 0.5, -D + 0.5, F1 - 2, F2 - 0.6);
}
