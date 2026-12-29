// The silver palace, to the right of the main palace and one level higher: a long marble hall of two storeys with white roofs and spires of silver.
// The upper storey is the great building of the city again, a little smaller; the lower one is an open arcade as long as the whole front, with a verandah round it.
// Measures (LAND, P3, SIL, UPPER, ROOFS) are in layout.js.
import { box, loft, lathe, tube, sheet, rectPoly, circlePoly } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { stairs, sala, gable, column, windowBay, plinth } from '../thai.js';
import { palaceBody, arcadeWall, chandelier, BODY } from '../palace.js';
import { cliff, bush } from '../grounds.js';
import { shaft } from '../h1/parts.js';
import { greatLotus } from '../h1/city.js';
import { F } from '../h1/figures.js';
import { canopy } from '../h2/ways.js';
import { busabok, hill, lotusLamp } from '../south/parts.js';
import { giantLotus } from '../south/court.js';
import { fence, crystalLamp, goldPost, person } from '../south/front.js';
import { planter } from '../south/gate.js';
import { LAND, P2, P3, SIL, UPPER, ROOFS, CLIMBS, TB, TAU, pal } from './layout.js';
import { slab, retain, nagaRail, pot, wildTree, decal, pearls, leaf, G } from './parts.js';
import { SILVER, ROOFED } from './skins.js';

const S2 = [-1, 1], { x: X, z: Z, w: W, d: D, over: O, y1: Y1, y2: Y2 } = SIL, H = 10;
const along = (p, q, step = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step); return Array.from({ length: n + 1 }, (_, k) => [lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); };
const lampPost = (c, x, y, z, k = 1.4) => { c.at(x, y, z, 0, 1, () => goldPost(c, 0.9, 1.5)); crystalLamp(c, x, y + 1.58, z, k); post(x, z, 0.8, y - 1, y + 4); };

// ---------- the ground: a round landing beside the palace terrace, the stair and the raised court
export function silverCourt(c, R) {
  const { x0, x1, z0, z1, y } = P3; c.zone = 'whill';
  const toPal = Math.atan2(pal(P2.w, -14)[0] - LAND.x, pal(P2.w, -14)[1] - LAND.z), gaps = [[toPal, 0.7], [Math.PI / 2, 0.4], [Math.PI, 0.62]];
  c.at(0, 0.012, 0, 0, 1, () => hill(c, LAND, 47, { gaps })); c.at(LAND.x, LAND.y, LAND.z, 0, 1, () => c.wear(SILVER, () => busabok(c, 5.2, { n: 8, h: 5.4, solid: (x, z, q) => post(LAND.x + x, LAND.z + z, q, LAND.y - 1, LAND.y + 7) })));
  // cliffs under the court, a marble wall with lotus niches along the front, paving and railings
  c.wear({ rock: 'rockWild' }, () => { cliff(c, along([x0, z0], [x1, z0]), -5, 19, 231, { bulge: 2.2, flare: 0.24, green: 1.2, max: 420 }); cliff(c, along([x1, z0], [x1, z1]), -5, y - 1, 233, { bulge: 1.6, flare: 0.2, green: 1.2, max: 420 }); cliff(c, along([x1, z1], [x0, z1]), -5, y - 1, 237, { bulge: 2.2, flare: 0.28, green: 1.2, max: 420 }); cliff(c, along([x0, z1], [x0, z0]), -5, y - 1, 239, { bulge: 2.2, flare: 0.28, green: 1.2, max: 420 }); });
  slab(c, x0, x1, z0, z1, y); const g = CLIMBS[3].bx, a = CLIMBS[2].w + 0.35, b = CLIMBS[3].w + 0.35;
  for (const [p, q] of [[x0, g - b], [g + b, X - a], [X + a, x1]]) { if (q - p > 5) retain(c, p, q, z0, 18, y); fence(c, p + 0.4, z0 - 0.4, q, z0 - 0.4, y, { gap: 6.2, garland: true }); }
  fence(c, x1 - 0.4, z0 - 0.4, x1 - 0.4, TB.z0 - 0.2, y, { gap: 5 }); fence(c, x1 - 0.4, z1 + 0.5, x0 + 0.4, z1 + 0.5, y, { gap: 7 }); fence(c, x1 - 0.4, TB.z1 + 0.4, x1 - 0.4, z1 + 0.5, y, { gap: 4 }); fence(c, x0 + 0.4, z1 + 0.5, x0 + 0.4, z0 - 0.4, y, { gap: 7 });
  for (const s of S2) { nagaRail(c, X + s * 17.6, z0 - 0.6, X + s * 6.3, z0 - 0.6, y, 0.8, s * 1.2); lampPost(c, X + s * 7.4, y, z0 - 3.2, 1.5); pot(c, X + s * 12, y, -113.6, 1.5, R); pot(c, X + s * 26, y, -109.4, 1.6, R); lampPost(c, X + s * 34, y, -110, 1.4); }
  // great trees at both ends and behind the building, where they frame it without hiding it
  for (const [x, z, k, q] of [[-129.6, -134, 2.0, 'pink'], [-129.6, -151, 2.2, 'leaf'], [-129.5, -167.5, 3.0, 'pink'], [-36.4, -111, 2.6, 'pink'], [-32.6, -167.6, 2.8, 'leaf']]) { planter(c, x, y, z, k, R, q); }
  for (const [x, z] of [[-104, -99], [-91, -100], [-69.5, -101], [-54, -100], [-39.5, -101], [-52, -98], [-126, -100]]) for (let k = 0; k < 2; k++) wildTree(c, x + (R() - 0.5) * 3, 0.8 + R() * 1.4, z + R() * 4, 1.7 + R() * 0.9, R); c.zone = 'grove'; for (let k = 0; k < 26; k++) bush(c, lerp(x0, x1, R()), 17.4 + R(), z0 + 0.9, 0.9 + R() * 0.8, R, k % 3 ? 'leaf' : 'pink');
  c.zone = 'winlay'; decal(c, 'medalLake', X, y + 0.016, -111, 8, 8); for (const s of S2) { decal(c, 'medalLake', X + s * 26, y + 0.016, -113, 5, 5); decal(c, 'stripLake', X + s * 28, y + 0.013, -107.6, 36, 0.9, 0, [20, 1]); }
  c.zone = 'folk'; for (const [x, z, f, m] of [[-85, -112, 2.8, 'silk'], [-84, -112.6, 2.9, 'silkRose'], [-73, -109.6, 0.2, 'silk'], [-58, -112, -1.0, 'silk'], [-108, -110, 0.9, 'silkRose'], [-120, -114, 0.6, 'silk']]) person(c, x, y, z, f, m, 1.15);
}

// ---------- the building
export function silverPalace(c, R) { c.wear(SILVER, () => { lower(c, R); roofSkirt(c); upper(c); }); }
const bays = (half) => { const n = Math.round((half * 2) / SIL.pitch); return Array.from({ length: n }, (_, k) => ((k + 0.5) / n - 0.5) * 2 * half); };

function lower(c, R) {
  c.zone = 'wsil'; const mid = Z - D / 2, y = P3.y; c.at(X, y, mid, 0, 1, () => plinth(c, 2 * (W + O) - 0.5, D + 2 * O - 0.5, Y1 - y, 'marble'));
  // solid edge of the platform, open where steps lead up
  const e = [[-W - O, -8, O], [8, W + O, O]], k = D + O; for (const [p, q, z] of e) wall(X + p, X + q, Z + z - 0.5, Z + z, y - 1, Y1); for (const [p, q] of [[-W - O, -4], [4, W + O]]) wall(X + p, X + q, Z - k, Z - k + 0.5, y - 1, Y1); wall(X + W + O - 0.5, X + W + O, Z - k, Z - 5.7, y - 1, Y1); wall(X + W + O - 0.5, X + W + O, Z - 1.3, Z + O, y - 1, Y1); wall(X - W - O, X - W - O + 0.5, Z - k, Z - 5.7, y - 1, Y1); wall(X - W - O, X - W - O + 0.5, Z - 1.3, Z + O, y - 1, Y1);
  for (let i = 0; i < 5; i++) { c.add('step', box(16, 0.2 * (5 - i), 0.5), X, y, Z + O + 0.25 + i * 0.48); c.add('step', box(0.5, 0.2 * (5 - i), 4.2), X - W - O - 0.25 - i * 0.48, y, Z - 3.5); c.add('step', box(8, 0.2 * (5 - i), 0.36), X, y, Z - k - 0.18 - i * 0.32); }
  // arcades on all four sides. The middle of the front has a tall portal; behind, a door and lit windows
  const side = bays(D / 2), arch = (x) => ({ x, w: 4.4, y0: 0, ys: 4.7, y1: 7.5, s: 0.7, gem: 'aqua' }), front = [...S2.flatMap((s) => Array.from({ length: 5 }, (_, i) => s * (9.9 + i * 7)))].sort((a, b) => a - b);
  c.at(X, Y1, Z, 0, 1, () => arcadeWall(c, -W, W, H, [...front.filter((x) => x < 0).map(arch), { x: 0, w: 7, y0: 0, ys: 4.6, y1: 7.4, kind: 'cusp', s: 0.8 }, ...front.filter((x) => x > 0).map(arch)], 1.2));
  c.at(X, Y1, Z - D, Math.PI, 1, () => arcadeWall(c, -W, W, H, [{ x: 0, w: 4.4, y0: 0, ys: 4.7, y1: 7.5, s: 0.7, gem: 'aqua' }], 1.2));
  for (const s of S2) c.at(X + s * W, Y1, mid, (s * Math.PI) / 2, 1, () => arcadeWall(c, -D / 2, D / 2, H, side.map(arch), 1.2));
  const holes = [...front.map((x) => [x - 2.2, x + 2.2]), [-3.5, 3.5]].sort((a, b) => a[0] - b[0]); let q = -W; for (const [a, b] of [...holes, [W, W]]) { wall(X + q, X + a, Z - 0.6, Z + 0.6, Y1 - 1, Y1 + H); q = b; }
  for (const s of S2) wall(s > 0 ? X + 2.2 : X - W, s > 0 ? X + W : X - 2.2, Z - D - 0.6, Z - D + 0.6, Y1 - 1, Y1 + H);
  for (const s of S2) { let q = Z - D; for (const x of side) { wall(X + s * W - 0.6, X + s * W + 0.6, q, mid + x - 2.2, Y1 - 1, Y1 + H); q = mid + x + 2.2; } wall(X + s * W - 0.6, X + s * W + 0.6, q, Z, Y1 - 1, Y1 + H); }
  for (const x of front) for (const f of S2) c.at(X + x, Y1 + 0.9, Z - D - f * 0.62, f > 0 ? Math.PI : 0, 1, () => windowBay(c, 2.5, 6.6));
  // verandah: tall columns under the skirt of the roof
  const col = (x, z) => { c.at(X + x, Y1, Z + z, 0, 1, () => column(c, 8.7, 0.42, 1, 'column')); post(X + x, Z + z, 0.62, Y1 - 1, Y1 + 9); }, nx = [6.4, 13.4, 20.4, 27.4, 34.4], o = 2.1;
  for (const s of S2) { for (const x of nx) { col(s * x, o); col(s * x, -D - o); } for (const z of [o, ...Array.from({ length: 5 }, (_, i) => -7 * (i + 1)), -D - o]) col(s * (W + o), z); }
  // low marble railing along the edge of the verandah, open at the steps
  { const a = W + O - 0.55, b = O - 0.55, d = -k + 0.55, f = (...q) => fence(c, X + q[0], Z + q[1], X + q[2], Z + q[3], Y1, { s: 0.8, gap: 7, lamp: 0 }); f(-a, b, -8.2, b); f(8.2, b, a, b); f(a, d, 4.2, d); f(-4.2, d, -a, d); for (const s of S2) { f(s * a, b, s * a, -1.2); f(s * a, -5.8, s * a, d); } }
  // ceiling and upper floor, open over the two stairs
  for (const [a, b, f, g] of UPPER) { const P = rectPoly(b - a, g - f), x = X + (a + b) / 2, z = Z + (f + g) / 2; c.add('column', box(b - a, 0.9, g - f), x, Y1 + H, z); c.add('floor', loft(P, [[0, Y2 - 0.1], [0, Y2]], { mode: 'offset', top: true }), x, 0, z); }
  c.add(G, loft(rectPoly(2 * W, D), [[0.02, Y2 - 1.1], [0.22, Y2 - 0.9], [0.1, Y2 - 0.7], [0.34, Y2 - 0.3], [0.34, Y2 - 0.02]], { mode: 'offset' }), X, 0, mid);
  for (let i = -5; i <= 5; i++) if (i) for (const z of [-7, -14, -21, -28]) { const x = i * 7 + (i > 0 ? -0.6 : 0.6); if (Math.abs(i) === 1 && z > -28 && z < -10) continue; c.at(X + x, Y1, Z + z, 0, 1, () => shaft(c, H, 0.5, { mat: 'column', bands: Math.abs(i) < 3, seg: 18 })); post(X + x, Z + z, 0.85, Y1 - 1, Y1 + H); }
  for (let i = -6; i <= 6; i++) c.add('silverPlain', box(0.34, 0.4, D - 9.6), X + i * 6.8, Y1 + H - 0.4, Z - (D - 9.6) / 2); for (const z of [-7, -14, -21, -28]) c.add('silverPlain', box(2 * W, 0.34, 0.34), X, Y1 + H - 0.36, Z + z);
  // the white lotus on its round pool, lamps, musicians
  c.zone = 'palin'; c.at(X, Y1, Z - 20, 0, 1, () => { c.add('marble', lathe([[4.6, 0], [4.6, 0.25], [4.2, 0.4], [4.2, 0.8], [4.5, 1.0], [4.5, 1.15], [3.7, 1.15], [3.7, 0.5]], 56)); c.add(G, lathe([[4.49, 1.0], [4.56, 1.07], [4.49, 1.14]], 56)); c.add('water', loft(circlePoly(3.75, 40), [[1, 0.85], [1, 0.9]], { top: true })); c.add('marble', lathe([[1.0, 0.5], [0.7, 1.3], [1.2, 1.8], [1.5, 1.95]], 28)); c.at(0, 3.0, 0, 0, 1, () => giantLotus(c, 2.7)); });
  for (let i = 0; i < 26; i++) post(X + Math.sin((i / 26) * TAU) * 4.1, Z - 20 + Math.cos((i / 26) * TAU) * 4.1, 0.6, Y1 - 1, Y1 + 5); for (const s of S2) { for (const z of [-10.5, -24.5]) { lotusLamp(c, X + s * 23.8, Y1, Z + z, 1.1); post(X + s * 23.8, Z + z, 0.7, Y1 - 1, Y1 + 3); } chandelier(c, X + s * 10, Y1 + H - 0.4, Z - 10.5, 2.0, 1.1); chandelier(c, X + s * 24, Y1 + H - 0.4, Z - 17.5, 2.0, 1.1); chandelier(c, X + s * 38, Y1 + H - 0.4, Z - 17.5, 2.0, 1.1); }
  c.zone = 'winlay'; decal(c, 'medalLake', X, Y1 + 0.016, Z - 7, 6.4, 6.4); for (const s of S2) { decal(c, 'medalLake', X + s * 23.8, Y1 + 0.016, Z - 17.5, 7, 7); decal(c, 'stripLake', X + s * 23, Y1 + 0.013, Z - 3.6, 34, 1, 0, [20, 1]); }
  c.zone = 'folk'; for (const [x, z, a, k] of [[-9.6, -17.4, 1.9, 'musician'], [-10.4, -20, 1.6, 'musician'], [9.6, -18, -1.8, 'musician']]) { c.at(X + x, Y1, Z + z, a, 1.12, () => F[k](c, 'silk')); post(X + x, Z + z, 0.6, Y1 - 1, Y1 + 2); }
  for (const [x, z, a, m] of [[4.6, -9.6, 2.8, 'silk'], [5.7, -9.2, 2.9, 'silkRose'], [-27, -12, 0.4, 'silk'], [31, -11, -0.6, 'silk']]) person(c, X + x, Y1, Z + z, a, m, 1.13);
  // two marble stairs along the back wall
  c.zone = 'wsil'; const [p0, p1] = SIL.run; for (const s of S2) {
    c.at(X + s * p0, Y1, Z + SIL.sz, -s * Math.PI / 2, 1, () => stairs(c, 3.4, Y2 - Y1, p1 - p0, { cheek: true, lamp: 0 }));
    for (const f of S2) wall(Math.min(X + s * (p0 - 0.2), X + s * p1), Math.max(X + s * (p0 - 0.2), X + s * p1), Z + SIL.sz + f * 2.05 - 0.3, Z + SIL.sz + f * 2.05 + 0.3, Y1 - 1, Y2 + 1.2); wall(Math.min(X + s * (p1 - 0.3), X + s * p1), Math.max(X + s * (p1 - 0.3), X + s * p1), Z + SIL.sz - 2.2, Z + SIL.sz + 2.2, Y1 - 1, Y2 - 0.6);
    c.add('column', box(0.3, H, 4.4), X + s * (p1 + 0.1), Y1, Z + SIL.sz);
    fence(c, X + s * SIL.hole, Z + SIL.sz - 2.2, X + s * SIL.hole, Z + SIL.sz + 2.2, Y2, { s: 0.95, gap: 5, lamp: 0 });
    for (const f of S2) fence(c, X + s * SIL.hole, Z + SIL.sz + f * 2.2, X + s * (p1 - 0.4), Z + SIL.sz + f * 2.2, Y2, { s: 0.95, gap: 5, lamp: 0, solid: false });
  }
}

// White roof that runs round the lower storey below the balcony, swept up at the corners, with a gabled porch over the entrance
function roofSkirt(c) {
  c.zone = 'wsil'; const mid = Z - D / 2, prof = [[3.5, Y2 - 2.9], [2.5, Y2 - 2.2], [1.4, Y2 - 1.35], [0.3, Y2 - 0.35]], P = rectPoly(2 * W, D); c.add('tile', loft(P, prof, { mode: 'offset' }), X, 0, mid); c.add('coffer', loft(P, [[0, Y2 - 2.7], [3.45, Y2 - 2.95]], { mode: 'offset' }), X, 0, mid); c.add(G, loft(P, [[3.4, Y2 - 3.2], [3.6, Y2 - 3.1], [3.6, Y2 - 2.8], [3.45, Y2 - 2.72]], { mode: 'offset' }), X, 0, mid);
  for (let q = 0; q < 4; q++) { const half = (q % 2 ? D / 2 : W) + 3.5, dep = (q % 2 ? W : D / 2) + 3.5, n = Math.round((2 * half) / 0.62); c.at(X, 0, mid, (q * Math.PI) / 2, 1, () => { for (let k = 0; k <= n; k++) c.add(G, leaf(0.42, 0.6, 0.05), -half + (2 * half * k) / n, Y2 - 3.1, dep + 0.05, 0, 1, 0, Math.PI); const m = Math.round((2 * half) / 7); for (let k = 1; k < m; k++) { const x = -half + (2 * half * k) / m; if (Math.abs(x) < half - 3.4) c.add(G, tube(prof.map(([o, y]) => [x, y + 0.05, dep - 3.5 + o]), 0.1, 5)); }
    c.add(G, tube([...prof.slice().reverse().map(([o, y]) => [half - 3.5 + o, y + 0.06, dep - 3.5 + o]), [half + 0.7, Y2 - 2.7, dep + 0.7], [half + 1.1, Y2 - 1.8, dep + 1.1], [half + 1.0, Y2 - 0.7, dep + 1.0], [half + 1.35, Y2 + 0.4, dep + 1.35]], [0.17, 0.17, 0.18, 0.2, 0.2, 0.16, 0.1, 0.02], 6)); }); }
  c.at(X, Y2 - 2.7, Z, 0, 1, () => { gable(c, { w: 14.5, h: 6.2, z0: -1, z1: 5.2, n: 2, step: 1.2, back: false, s: 0.85, cv: 0.72 }); c.add('silverWork', loft(rectPoly(13.4, 5), [[0, -0.7], [0.2, -0.5], [0.2, 0]], { mode: 'offset', top: true, bottom: true }), 0, 0, 2.4); }); for (const s of S2) { c.at(X + s * 6.4, Y1, Z + O + 1.2, 0, 1, () => column(c, 8.0, 0.5, 0, 'column')); post(X + s * 6.4, Z + O + 1.2, 0.8, P3.y - 1, Y1 + 9); }
}

// The upper storey: the great building again with its porch, wings, stepped roofs and spire, a balcony round it and a pavilion at each corner
function upper(c) {
  const K = SIL.s, zf = Z + SIL.zf, zz = (z) => (z - BODY.Zf) * K + zf, yy = (v) => (v - BODY.P) * K + Y2; c.zone = 'wpal';
  const wa = (x0, x1, z0, z1, y0, y1) => wall(X + x0 * K, X + x1 * K, zz(z0), zz(z1), yy(y0), yy(y1)), po = (x, z, r, y0, y1) => post(X + x * K, zz(z), r * K, yy(y0), yy(y1));
  c.at(X, Y2 - BODY.P * K, zf - BODY.Zf * K, 0, K, () => palaceBody(c, { wall: wa, post: po, inside: 'palin' })); hall2(c, zf);
  c.zone = 'wsil'; const [sx, sw, ...sz] = SIL.sala; for (const s of S2) for (const z of sz) { c.at(X + s * sx, Y2, Z + z, 0, 1, () => sala(c, sw, { h: 6.2, s: 0.62, tiers: 5, seats: false })); const a = sw / 2 - 0.35; for (const p of [-1, -0.36, 0.36, 1]) for (const q of [-1, -0.36, 0.36, 1]) if (Math.abs(p) === 1 || Math.abs(q) === 1) post(X + s * sx + p * a, Z + z + q * a, 0.42, Y2 - 0.6, Y2 + 6); decal(c, 'medalLake', X + s * sx, Y2 + 0.016, Z + z, 4.4, 4.4); }
  const e = 0.45, o = { s: 1.2, gap: 6.2, garland: true }; fence(c, X - W + e, Z - e, X + W - e, Z - e, Y2, o); fence(c, X + W - e, Z - e, X + W - e, Z - D + e, Y2, o); fence(c, X + W - e, Z - D + e, X - W + e, Z - D + e, Y2, o); fence(c, X - W + e, Z - D + e, X - W + e, Z - e, Y2, o);
}
function hall2(c, zf) {
  const w = BODY.W * SIL.s, h = BODY.H * SIL.s, L = (BODY.Zf - BODY.Zb) * SIL.s; c.zone = 'palin'; c.at(X, Y2, zf, 0, 1, () => {
    c.add('column', box(2 * w - 0.6, 0.2, L - 0.6), 0, h - 0.7, -L / 2); for (let k = 1; k < 7; k++) c.add('silverWork', box(2 * w - 0.6, 0.5, 0.42), 0, h - 1.15, (-k * L) / 7); for (const x of [-12.6, -6.2, 6.2, 12.6]) c.add('silverWork', box(0.42, 0.6, L - 0.6), x, h - 1.25, -L / 2);
    for (const s of S2) for (const z of [-6, -12.4, -18.8]) { c.at(s * 8.4, 0, z, 0, 1, () => shaft(c, h - 1.1, 0.62, { mat: 'column' })); post(X + s * 8.4, zf + z, 1.0, Y2 - 0.6, Y2 + 14); lotusLamp(c, s * 12.6, 0, z, 1.0); post(X + s * 12.6, zf + z, 0.7, Y2 - 0.6, Y2 + 3); chandelier(c, s * 4.2, h - 1.1, z, 3.4, 1.2); }
    // altar with a white lotus, a moon of silver behind it
    c.add('marble', loft(rectPoly(7.4, 4.0), [[0.3, 0], [0.3, 0.3], [0, 0.5], [0, 1.1], [0.2, 1.25], [0.2, 1.4]], { mode: 'offset', top: true }), 0, 0, -L + 3.4); c.add('silverPlain', loft(rectPoly(7.4, 4.0), [[0.02, 0.62], [0.08, 0.7], [0.02, 0.78]], { mode: 'offset' }), 0, 0, -L + 3.4); c.at(0, 2.3, -L + 3.4, 0, 1, () => giantLotus(c, 1.9));
    c.at(0, 6.2, -L + 1.0, 0, 1, () => { c.add('silverWork', lathe([[4.1, 0], [4.1, 0.2], [3.7, 0.34], [3.5, 0.2]], 64), 0, 0, 0, 0, 1, Math.PI / 2); c.add('glassWarm', loft(circlePoly(3.6, 48), [[1, 0], [1, 0.12]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; c.add('silverPlain', leaf(0.9, k % 2 ? 1.5 : 2.2, 0.1), Math.sin(a) * 4.0, Math.cos(a) * 4.0, 0.1, 0, 1, 0, -a); } });
    c.at(0, h - 1.2, -10.6, 0, 1, () => greatLotus(c, 1.35));
  });
  wall(X - 4, X + 4, zf - L, zf - L + 5.7, Y2 - 0.6, Y2 + 6); c.zone = 'winlay'; decal(c, 'medalLake', X, Y2 + 0.016, zf - 10.6, 9, 9); for (const s of S2) decal(c, 'stripLake', X + s * 15.6, Y2 + 0.013, zf - L / 2, L - 3, 1.1, Math.PI / 2, [14, 1]);
  c.zone = 'folk'; for (const [x, z, a, m] of [[-3.4, -15.4, 2.9, 'silk'], [3.2, -15.8, 3.3, 'silkRose'], [-15.4, -9, 1.2, 'silk']]) person(c, X + x, Y2, zf + z, a, m, 1.13);
}

// ---------- roofs over the ways: palace to landing, landing to the hill town, garden stair, silver palace to the upper town
export function coveredWays(c) {
  c.zone = 'way'; for (const [b, towers] of ROOFS) { const L = b.len / 2, H = (x) => b.h(Math.min(1, Math.max(0, (x + L) / b.len))); c.wear(ROOFED, () => c.at(b.ax + b.dx * L, 0, b.az + b.dz * L, Math.atan2(-b.dz, b.dx), 1, () => canopy(c, { L: L - 0.2, w: b.w, floor: H, towers, tall: 0.95, solid: (x, z) => { const y = H(x); post(b.ax + b.dx * (L + x) - b.dz * z, b.az + b.dz * (L + x) + b.dx * z, 0.3, y - 1.2, y + 3.4); } }))); }
}
