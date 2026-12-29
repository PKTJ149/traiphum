// The lower town around each palace: guest halls, small temples, shrines and pavilions between dense groves of blossom.
import { box, loft, lathe, tube, flatPoly, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { gable, crown, windowBay, spire, sala } from '../thai.js';
import { lotusLamp, urn } from '../palace.js';
import { grove, bush, whiteCol, lotusFlower, pad } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { rng, lerp } from '../../core/util.js';
import { T, inside, edgeDist } from './layout.js';
import { TAU } from './parts.js';

const PILLAR = (h, r) => lathe([[r * 1.7, 0], [r * 1.7, 0.16], [r * 1.15, 0.3], [r, 0.5], [r * 0.88, h - 0.7], [r * 1.25, h - 0.62], [r, h - 0.5], [r * 1.7, h - 0.12], [r * 1.7, h]], 8);
// A gabled hall with a pillared front, lit windows and two layers of roof. w, d: size of the roofed floor; front faces +z.
export function hall(c, { w, d, h = w * 0.52, cross = false, top = 0, lod = 1 }) {
  const n = Math.max(2, Math.round(d / 3.4)), rh = w * 0.62, col = PILLAR(h, 0.21);
  c.add('marble', loft(rectPoly(w + 1.5, d + 1.5), [[0.18, 0], [0.18, 0.24], [0, 0.38], [0, 0.78], [0.13, 0.9], [0.13, 1]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(w + 1.5, d + 1.5), [[0.02, 0.5], [0.08, 0.57], [0.02, 0.64]], { mode: 'offset' }));
  c.at(0, 1, 0, 0, 1, () => {
    c.add('wallStone', box(w * 0.72, h, d * 0.72), 0, 0, -d * 0.07);
    for (const s of [-1, 1]) { for (let k = 0; k <= n; k++) c.add('goldPlain', col, s * (w / 2 - 0.3), 0, -d / 2 + 0.35 + ((d - 0.7) * k) / n); c.add('goldPlain', col, s * w * 0.17, 0, d / 2 - 0.35); for (let k = 0; k < n; k++) c.at(s * w * 0.362, 0.5, -d * 0.4 + (d * 0.66 * (k + 0.5)) / n, (s * Math.PI) / 2, 1, () => windowBay(c, 1.0, h * 0.76)); }
    c.at(0, 0, d * 0.292, 0, 1, () => windowBay(c, w * 0.24, h * 0.9)); for (const s of [-1, 1]) c.at(s * w * 0.25, 0.5, d * 0.292, 0, 1, () => windowBay(c, w * 0.09, h * 0.66));
    c.add('gold', loft(rectPoly(w, d), [[-0.1, h - 0.34], [0.14, h - 0.18], [0.14, h + 0.08], [0.3, h + 0.28]], { mode: 'offset', top: true }));
    c.at(0, h + 0.22, 0, 0, 1, () => {
      gable(c, { w: w + 2, h: rh, z0: -d / 2 - 1.1, z1: d / 2 + 1.1, n: 2, step: d * 0.12, s: 0.62, lod, cv: 0.72, soffit: false });
      c.at(0, w * 0.22, 0, 0, 1, () => gable(c, { w: w * 0.72, h: w * 0.6, z0: -d * 0.28, z1: d * 0.28, n: 1, s: 0.58, lod, cv: 0.72, soffit: false }));
      if (cross) for (const q of [1, 3]) c.at(0, 0.1, 0, (q * Math.PI) / 2, 1, () => gable(c, { w: w * 0.72, h: rh * 0.82, z0: 0, z1: w / 2 + 2.2, n: 1, back: false, s: 0.58, lod, cv: 0.72, soffit: false }));
      if (top) c.at(0, rh * 0.86, 0, 0, 1, () => { c.add('gold', box(w * 0.3, w * 0.16, w * 0.3)); c.at(0, w * 0.16, 0, 0, 1, () => crown(c, w * 0.18, { H: w * top, tiers: 4, lod: 1, seg: 8 })); });
    });
  });
  for (let k = 0; k < 4; k++) c.add('step', box(w * 0.5, 0.25 * (4 - k), 0.36), 0, 0, d / 2 + 0.92 + k * 0.34);
}
// square shrine under a slender golden spire
export const shrine = (c, w) => { c.add('marble', loft(rectPoly(w + 1.8, w + 1.8), [[0.2, 0], [0.2, 0.3], [0, 0.5], [0, 1], [0.16, 1.2]], { mode: 'offset', top: true })); c.at(0, 1.2, 0, 0, 1, () => { c.add('wallStone', box(w * 0.76, w * 0.7, w * 0.76)); for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { c.at(0, 0, w * 0.385, 0, 1, () => windowBay(c, w * 0.3, w * 0.62)); for (const x of [-1, 1]) c.add('goldPlain', PILLAR(w * 0.72, 0.2), x * w * 0.44, 0, w * 0.44); c.at(0, w * 0.72, 0, 0, 1, () => gable(c, { w: w * 0.86, h: w * 0.5, z0: 0, z1: w * 0.62, n: 1, back: false, s: 0.5, lod: 1, cv: 0.72, soffit: false })); }); c.add('gold', loft(rectPoly(w, w), [[-0.1, w * 0.7], [0.14, w * 0.73], [0.14, w * 0.78]], { mode: 'offset', top: true })); c.at(0, w * 1.02, 0, 0, 1, () => { c.add('gold', box(w * 0.5, w * 0.16, w * 0.5)); c.at(0, w * 0.16, 0, 0, 1, () => crown(c, w * 0.3, { H: w * 1.9, tiers: 5, lod: 1, seg: 8 })); }); }); };
export const stupa = (c, r, h) => { c.add('marble', loft(rectPoly(r * 3, r * 3), [[0.16, 0], [0.16, 0.24], [0, 0.4], [0, r], [0.14, r * 1.1]], { mode: 'offset', top: true })); c.at(0, r * 1.1, 0, 0, 1, () => spire(c, r, h, 10)); };
// open pavilion on a marble base
export const pavilion = (c, w, h = w * 0.6) => { c.add('marble', loft(rectPoly(w + 1.4, w + 1.4), [[0.2, -1.6], [0.2, 0.2], [0, 0.4], [0, 0.6], [0.14, 0.72], [0.14, 0.8]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(w + 1.4, w + 1.4), [[0.03, 0.42], [0.09, 0.5], [0.03, 0.58]], { mode: 'offset' })); c.at(0, 0.8, 0, 0, 1, () => sala(c, w, { h, s: 0.7, tiers: 5, seats: false, lod: 1, spireH: w * 0.95 })); };

// ---------- the plan every town shares. x is counted towards Meru; q: quarter turns of the front. Themes can replace the outer front quarter.
export const HOMES = [
  ['hall', -57, 30, 1, 9, 12], ['hall', -57, 13, 1, 10, 12.5, { top: 1.1 }], ['hall', -57, -4, 1, 9, 12], ['hall', -57, -21, 1, 9.4, 12, { cross: true }], ['shrine', -57, -39, 0, 6.4],
  ['hall', -75, 24, 1, 8, 10], ['shrine', -75, 8, 0, 6.2], ['hall', -75, -7, 1, 8.4, 10], ['hall', -70, -24, 1, 8, 9],
  ['hall', 60, 31, -1, 9.4, 11.5, { cross: true }], ['shrine', 61, 15, 0, 6.6], ['hall', 59, -18, -1, 9.4, 11.5, { top: 1.1 }], ['hall', 56, -34, -1, 8.2, 10],
  ['hall', -33, -46.5, 0, 9, 8.6], ['shrine', -18.5, -46.5, 0, 5.6], ['hall', -3, -46.5, 0, 10, 8.6, { cross: true }], ['shrine', 12.5, -46.5, 0, 5.6], ['hall', 27, -46.5, 0, 9, 8.6],
  ['hall', 53, 54, -1, 9, 11], ['hall', 35.5, 58, 0, 9.4, 11.5, { top: 1.1 }],
];
export const QUARTER = [['hall', -37, 61, 0, 13, 16, { cross: true, top: 1.2 }], ['hall', -58.5, 53, 1, 9, 11], ['hall', -20, 79.5, 0, 8, 9], ['shrine', -52, 71, 0, 5.4]];
export const STUPAS = [[-79, 38, 1, 9], [-66, 40, 0.9, 8], [-82, -20, 1, 9], [-46, -50, 1, 9], [44, -47, 1, 9], [68, 6.5, 0.9, 8], [68, -7, 0.9, 8], [46, 68, 0.9, 8], [22, 91, 0.9, 7.5], [6, 94, 0.9, 7.5], [-13, 91, 0.9, 7.5]];

export function village(c, C, fr, S, R) {
  const y = -C.D, m = C.m, list = [...HOMES, ...(S.quarter || QUARTER)], busy = [], z0 = c.zone, P = C.edge;
  const put = (x, z, w, d, fn, ry = 0) => { c.at(m * x, y, z, m * ry, 1, fn); fr.wall(m * x - w / 2, m * x + w / 2, z - d / 2, z + d / 2, y - 1, y + 12); busy.push([m * x - w / 2, m * x + w / 2, z - d / 2, z + d / 2]); };
  for (const [kind, x, z, q, w, d, o] of list) {
    c.zone = z0;
    if (kind === 'hall') { const a = w + 2, b = d + 1.7; put(x, z + (q ? 0 : 0.7), q ? b + 1.4 : a, q ? a : b + 1.4, () => c.at(0, 0, q ? 0 : -0.7, 0, 1, () => hall(c, { w, d, ...o })), (q * Math.PI) / 2); }
    else put(x, z, w + 2.4, w + 2.4, () => shrine(c, w));
  }
  for (const [x, z, r, h] of STUPAS) { c.at(m * x, y, z, 0, 1, () => stupa(c, r, h)); fr.post(m * x, z, r * 2, y - 1, y + 9); busy.push([m * x - r * 1.6, m * x + r * 1.6, z - r * 1.6, z + r * 1.6]); }
  // open ground that must stay free: the avenue, the square in front of the stair, and the ways to the bridges
  const lane = (x, z, a, b, d, e, w) => { const l = (d - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b)) / l)); return Math.hypot(x - a - (d - a) * t, z - b - (e - b) * t) < w; };
  const pool = S.lagoon && (m > 0 ? LAGOON : LAGOON.map(([x, z]) => [-x, z]).reverse());
  const free = (x, z, r) => inside(P, x, z) && !(pool && (inside(pool, x, z) || edgeDist(pool, x, z) < r + 0.9)) && edgeDist(P, x, z) > r + 1 && (Math.abs(x) > T.w + r + 0.4 || z > T.d + r + 0.4 || z < -T.d - r - 0.4) && !busy.some(([a, b, d, e]) => x > a - r - 0.5 && x < b + r + 0.5 && z > d - r - 0.5 && z < e + r + 0.5)
    && !(Math.abs(x) < 13.5 + r && z > 30 && z < 86) && !lane(x, z, m * 32, 88, m * 8, 70, 6 + r) && !lane(x, z, m * 74, 2, m * 47, 2, 3.6 + r) && !(S.keep || []).some(([a, b, q]) => Math.hypot(x - m * a, z - b) < q + r)
    && !lane(x, z, m * 47.5, 44, m * 47.5, -30, 1.2 + r) && !lane(x, z, -m * 47, 44, -m * 47, -30, 1.2 + r) && !lane(x, z, -46, 43, 46, 43, 2.2 + r) && !lane(x, z, -47.5, -37, 47.5, -37, 1.3 + r);
  for (let k = 0, t = 0; k < 62 && t < 5000; t++) {
    const big = k < 26, r = big ? 2.3 + R() * 0.7 : 1.35, x = (R() - 0.5) * 168, z = -56 + R() * 154; if (!free(x, z, r)) continue; k++; busy.push([x - r, x + r, z - r, z + r]);
    c.zone = z0; c.at(x, y, z, 0, 1, () => { c.add('marble', loft(circlePoly(r, 18), [[1.08, 0], [1.08, 0.12], [1, 0.22], [1, 0.46], [1.05, 0.54], [1.05, 0.62], [0.93, 0.62]])); c.add('goldPlain', lathe([[r + 0.01, 0.28], [r + 0.07, 0.34], [r + 0.01, 0.4]], 18)); c.add('grass', whiteCol(loft(circlePoly(r * 0.96, 16), [[1, 0.5], [1, 0.58]], { top: true }))); }); fr.post(x, z, r * 1.06, y - 1, y + 5);
    c.zone = 'grove' + C.id; if (S.tree && R() < (S.treeRate ?? 0.3)) S.tree(c, x, y + 0.5, z, R, big); else if (big) grove(c, x, z, r * 0.72, 3, y + 0.52, R, { solid: false, k: 1.18, pink: S.pink ?? 0.6 }); else { gardenTree(c, x, y + 0.5, z, 1.3 + R() * 0.5, R, R() < (S.pink ?? 0.6) ? 'pink' : 'leaf', { rootR: 0.8, style: ['mid', 'wide', 'tall', 'lean'][k % 4] }); bush(c, x + 0.5, y + 0.5, z + 0.5, 0.55, R, 'pink'); }
  }
  // greenery hanging over the cliff under the town wall
  c.zone = 'hang'; for (let k = 0; k < 74; k++) { const i = Math.floor(R() * P.length), [a, b] = P[i], [d, e] = P[(i + 1) % P.length], t = R(), L = Math.hypot(d - a, e - b), nx = -(e - b) / L, nz = (d - a) / L, o = 0.4 + R() * 1.1, x = lerp(a, d, t) + nx * o, z = lerp(b, e, t) + nz * o; if (C.open.some(([p, q]) => Math.hypot(p - x, q - z) < 7)) continue; if (k % 5 < 2) bush(c, x, y - 5.2 - R() * 1.5, z, 1.1 + R() * 1.1, R, R() < 0.5 ? 'pink' : 'leaf'); else gardenTree(c, x, y - 6.3 - R() * 1.3, z, 1.2 + R() * 0.7, R, R() < (S.pink ?? 0.6) * 0.8 ? 'pink' : 'leaf', { far: true, style: ['wide', 'low', 'mid', 'lean'][k % 4] }); }
  c.zone = z0;
}

// ---------- a lake inside the outer front quarter, with open pavilions reached only by the eye
export const LAGOON = [[-62, 50], [-64, 57], [-47, 76], [-25, 87.5], [-15, 89], [-15, 49]];
export function lagoon(c, C, fr, R, S) {
  const y = -C.D, m = C.m, P = (m > 0 ? LAGOON : LAGOON.map(([x, z]) => [-x, z]).reverse());
  c.add('water', flatTop(P, y + 0.42)); P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 0.9), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); c.at((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, a, 1, () => { c.add('marble', loft(rectPoly(L + 0.7, 0.7), [[0.1, 0], [0.1, 0.16], [0, 0.26], [0, 0.6], [0.1, 0.7], [0.1, 0.84]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(L + 0.7, 0.7), [[0.02, 0.36], [0.06, 0.42], [0.02, 0.48]], { mode: 'offset' })); }); for (let k = 0; k < n; k++) fr.post(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, 0.62, y - 1, y + 4); if (i % 1 === 0) c.at(p[0], y + 0.8, p[1], 0, 1, () => lotusLamp(c, 0, 0, 0, 0.9)); });
  c.zone = 'lotus'; const spots = S.spots || []; for (let k = 0, t = 0; k < 46 && t < 900; t++) { const x = m * (-64 + R() * 50), z = 49 + R() * 40; if (!inside(P, x, z) || edgeDist(P, x, z) < 1.4 || spots.some(([a, b, r]) => Math.hypot(x - m * a, z - b) < r)) continue; k++; pad(c, x, y + 0.45, z, 0.7 + R() * 0.8, R); if (k % 2) lotusFlower(c, x + 0.7, y + 0.42, z - 0.5, 0.95 + R() * 0.7, R, 0.25 + R() * 0.4); }
  c.zone = C.id;
}
// a flat floor in the shape of any outline
export function flatTop(P, y) { const g = flatPoly(P.map(([x, z]) => [x, -z])), q = { ...g, p: [], n: [], uv: [] }; for (let k = 0; k < g.p.length; k += 3) { q.p.push(g.p[k], y, -g.p[k + 1]); q.n.push(0, 1, 0); q.uv.push(g.p[k], g.p[k + 1]); } return q; }
// water jet: a bright column falling back into a ring of drops
export const jet = (c, h) => { c.add('stream', lathe([[0.1, 0.4], [0.16, h * 0.5], [0.24, h * 0.86], [0.03, h]], 8, false)); for (let k = 0; k < 9; k++) c.at(0, 0, 0, (k / 9) * TAU, 1, () => c.add('stream', tube(Array.from({ length: 7 }, (_, q) => { const t = q / 6; return [0, h * 0.92 * (1 - t * t), 0.1 + t * h * 0.3]; }), 0.05, 4))); c.add('marble', lathe([[0.9, -0.6], [0.9, 0.5], [1.05, 0.6], [0.3, 0.6]], 16)); c.add('goldPlain', lathe([[1.0, 0.44], [1.08, 0.5], [1.0, 0.56]], 16)); };
// mango tree with fruit of gold
export function mango(c, x, y, z, R, big) {
  const s = big ? 2.5 + R() * 0.5 : 1.7; gardenTree(c, x, y, z, s, R, 'leaf', { rootR: 0.9, style: 'wide' });
  for (let k = 0; k < (big ? 46 : 22); k++) { const a = R() * TAU, q = Math.sqrt(R()) * s * 2.5, h = s * (2.0 + R() * 2.0) - q * 0.22; c.add('goldSmooth', ball(0.15 + R() * 0.07, 7, 1.35), x + Math.cos(a) * q, y + h, z + Math.sin(a) * q); }
}
