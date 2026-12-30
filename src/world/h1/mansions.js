// The mansions of the devas: white halls with golden corners and tall golden spires, standing close together all over Mount Meru.
// They leave the way free and keep out of the grooves of the streams. The great trees grow in the gaps.
import { box, loft, tube, sheet, sweepBar, flatPoly } from '../../core/geo.js';
import { crown } from '../thai.js';
import { crownTree, flowerBush } from '../h5/flora.js';
import { SIZES } from '../h6/wild.js';
import { rng, lerp } from '../../core/util.js';
import { MERU, ROAD, HEART, TOP, T0, T1, TAU, STREAMS, PEAKS, passes, wayY, ledgeIn, ledgeOut, face, wetAt, height, ring, turn } from './terrain.js';
import { GATES } from './layout.js';
import { SKIN } from './skins.js';
import { leaf } from './parts.js';

const { x: X, z: Z } = MERU, G = 'goldPlain';
export const DEVA = { ...SKIN.gold, tile: 'tileSnow', pearl: 'pearl', marble: 'marble' };
const PLAN = [[-0.72, 1], [0.72, 1], [0.72, 0.86], [0.86, 0.86], [0.86, 0.72], [1, 0.72]].flatMap((p) => [p]), CORNER = [...PLAN, [1, -0.72], [0.86, -0.72], [0.86, -0.86], [0.72, -0.86], [0.72, -1], [-0.72, -1], [-0.72, -0.86], [-0.86, -0.86], [-0.86, -0.72], [-1, -0.72], [-1, 0.72], [-0.86, 0.72], [-0.86, 0.86], [-0.72, 0.86]]; // a square with redented corners
const spike = (w, h, t = w * 0.3) => loft([[-w / 2, 0], [0, t], [w / 2, 0], [0, -t]], [[1, 0], [0.62, h * 0.55], [0.03, h]]);
// A plain copy of the great roofs, for buildings that stand on the mountain in great numbers. Ridge along z, both ends open to the view
function smallGable(c, w, h, L, s) {
  const E = (t) => h * (1 - t) * (1 - 0.5 * t), lay = (w, h, L, y) => { for (const q of [-1, 1]) { c.add('tile', sheet((u, v) => { const t = v * 1.08; return [(q * w * t) / 2, y + h * (1 - t) * (1 - 0.5 * t), (u - 0.5) * L]; }, 1, 3, { up: [0, 1, 0], uv: (u, v) => [u * L, v * w * 0.7] })); c.add(G, box(0.2 * s, 0.22 * s, L), (q * w * 1.08) / 2, y + h * -0.04 - 0.08 * s, 0); } };
  lay(w, h, L, 0); lay(w * 0.94, h, L * 0.72, 0.34 * s); c.add(G, box(0.26 * s, 0.34 * s, L * 0.72), 0, h + 0.34 * s, 0);
  for (const e of [-1, 1]) c.at(0, 0, (e * L) / 2, e > 0 ? 0 : Math.PI, 1, () => {
    const P = (t) => [(w * t) / 2, E(t)]; c.add('gold', flatPoly([P(-1), P(1), P(0.5), P(0)].map(([x, y], k) => [x, k > 1 ? y : 0]).concat([[-w / 4, E(0.5)]]), -0.3 * s)); c.add('gold', box(w * 0.98, 0.34 * s, 0.4 * s), 0, -0.16 * s, -0.26 * s);
    for (const q of [-1, 1]) { const pts = [0, 0.36, 0.72, 1.08].map((t) => [(q * w * t) / 2, E(t)]); c.add(G, sweepBar(q > 0 ? pts : pts.slice().reverse(), 0.42 * s, 0.34 * s)); for (const t of [0.24, 0.48, 0.72, 0.94]) c.add(G, spike(0.42 * s, 1.0 * s), (q * w * t) / 2, E(t) + 0.12 * s, 0, 0, 1, 0, -q * 0.3); const x = (q * w * 1.08) / 2; c.add(G, tube([[x - q * 0.2 * s, -0.04 * h, 0], [x + q * 0.8 * s, 0.1 * s, 0], [x + q * 1.05 * s, 0.9 * s, 0], [x + q * 0.95 * s, 1.9 * s, 0]], [0.24, 0.22, 0.14, 0.02].map((r) => r * s), 4)); }
    c.add(G, tube([[0, h - 0.3 * s, -0.2 * s], [0, h + 0.9 * s, 0.6 * s], [0, h + 2.0 * s, 0.35 * s], [0, h + 3.6 * s, 0.6 * s]], [0.3, 0.3, 0.17, 0.02].map((r) => r * s), 4)); c.add('gemRed', loft([[-1, 0], [0, 1.5], [1, 0], [0, -1.5]], [[1, 0], [0.4, 0.5]], { top: true }), 0, h * 0.36, -0.26 * s, 0, 0.34 * s, Math.PI / 2);
  });
}
const NICHE = [[-0.5, 0], [0.5, 0], [0.5, 0.66], [0.3, 0.86], [0, 1], [-0.3, 0.86], [-0.5, 0.66]];
// w: width; two: with an upper storey; deep: how far the golden base reaches down into the rock
export function mansion(c, w, { two = false, deep = 7, H = 2.5 } = {}) {
  const b = w * 0.36, h = w * 0.46;
  { const g = loft(CORNER, [[w * 0.1, -deep * 1.25], [w * 0.24, -deep * 0.8], [w * 0.33, -deep * 0.42], [w * 0.4, -1.5]]); g.c = Array(g.p.length).fill(1.2); c.add('rockGold', g); } c.add('gold', loft(CORNER, [[w * 0.36, -1.7], [w * 0.43, -1.5], [w * 0.43, -1.1], [w * 0.47, -0.7], [w * 0.47, -0.4], [w * 0.5, 0]])); // the base grows out of the rock like a bracket
  c.add(G, loft(CORNER, [[w * 0.5, 0], [w * 0.515, 0.2], [w * 0.47, 0.45], [w * 0.47, 0.9], [w * 0.5, 1.15]])); c.add('marble', loft(CORNER, [[w * 0.5, 1.15], [w * 0.5, 1.2]], { top: true }));
  const floor = (y, b, h) => { c.add('pearl', loft(CORNER, [[b, y], [b, y + h]])); c.add(G, loft(CORNER, [[b * 1.1, y], [b * 1.1, y + 0.3], [b * 1.02, y + 0.5]])); c.add('gold', loft(CORNER, [[b * 1.01, y + h * 0.84], [b * 1.13, y + h * 0.9], [b * 1.2, y + h]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, y, 0, (q * Math.PI) / 2, 1, () => { // golden edges on the redented corners, and a lit door under a golden flame
      for (const [u, v] of [[0.72, 1], [0.86, 0.86], [-0.72, 1]]) c.add(G, box(b * 0.085, h, b * 0.085), b * u, 0, b * v);
      c.add('glow', flatPoly(NICHE.map(([x, y]) => [x * b * 0.56, y * h * 0.72 + 0.3]), b + 0.03)); for (const s of [-1, 1]) c.add(G, box(b * 0.08, h * 0.56, 0.16), s * b * 0.33, 0.25, b + 0.02); c.add(G, leaf(b * 0.9, h * 0.5, 0.12, 0, false, 1), 0, h * 0.56, b + 0.02); }); };
  const roof = (y, b, s) => c.at(0, y, 0, 0, 1, () => { for (let q = 0; q < 2; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => smallGable(c, b * 1.72, b * 1.2, b * 3.2, s)); c.add('tile', loft(CORNER, [[b * 1.3, 0], [b * 1.0, b * 0.3], [b * 0.78, b * 0.78]])); c.add('gold', loft(CORNER, [[b * 0.78, b * 0.78], [b * 0.88, b * 0.86], [b * 0.74, b * 0.96]], { top: true })); });
  floor(1.2, b, h); let y = 1.2 + h, q = b; roof(y, b, Math.min(0.8, w * 0.07)); y += b * 0.92; if (two) { q = b * 0.74; floor(y - 0.2, q, h * 0.62); y += h * 0.62 - 0.2; roof(y, q, Math.min(0.7, w * 0.055)); y += q * 0.92; }
  const sm = c.simple; c.simple = true; c.at(0, y - 0.1, 0, 0, 1, () => crown(c, q * 0.84, { H: w * H * (two ? 0.86 : 1), tiers: 5, lod: 1, seg: 8 })); c.simple = sm;
}
// Where the mansions stand: [x, foot height, z, turn, width, two storeys]
export const HOMES = [], TREES = [];
{ const R = rng(909), L = []; // L: angle, height, half width, radius
  const roomy = (a, y, w, r) => {
    const air = turn(a, 0) < 0.8 ? 2.4 : 1.4; for (const [d, m] of [[-9, 0], [-4, 0.4], [0, 1], [5, 1], [10, 0.6], [16, -w * 0.3]]) if (wetAt(a, y + d, w * 0.56 + air * m)) return false; // nothing stands in front of the water
    if (turn(a, 0) < 1.1 && passes(a, T1).some((t) => wayY(t) > y + w * 1.45 && wayY(t) < y + w * 2.9) && (Math.floor(a * 3.1) & 1)) return false; // on the front, half of the stair stays in open view
    for (const d of [-0.5, 0, 0.5]) for (const t of passes(((a + (d * w) / r) % TAU + TAU) % TAU, T1)) { const v = wayY(t); if (v <= y + 1) { if (r + w * 0.55 > ledgeIn(t) - 0.4 && y - 7 < v + 5.5) return false; } else if (v < y + w * 1.5) { if (r - w * 0.62 < ledgeOut(t) + 0.4) return false; } else if (v < y + w * 3.4 && r - 1.6 < ledgeOut(t) + 0.2) return false; }
    return L.every(([b, u, q, s]) => Math.abs(u - y) > 12 || turn(a, b) * Math.min(r, s) > (w / 2 + q) * 1.1 || (Math.abs(u - y) > 9 && turn(a, b) * r > w * 0.5)); };
  for (let y = 33, row = 0; y < TOP.y - 9; y += 2.6, row++) for (let a = (row % 3) * 0.07; a < TAU; a += 0.045) { const b = a + (R() - 0.5) * 0.03, f = face(b, y, true); if (!f || (turn(b, 0) < 0.26 && y < HEART.y + 9) || (turn(b, 0) < 0.15 && y < HEART.y + 24)) continue; const w = (y > 118 ? 7.0 : y > 80 ? 8.2 : 9.2) + R() * 1.8, r = f.r + 0.6; if (!roomy(b, y, w, r)) continue; L.push([b, y, w / 2, r]); const [x, z] = ring(b, r); HOMES.push([x, y, z, b, w, R() < 0.42, 8]); }
  // on the foothills: one on nearly every top, and more on the slopes between
  const wet = STREAMS.flatMap((s) => s.P.filter((p) => p.out || p.road).map((p) => ring(p.a, p.r))), G0 = Object.values(GATES), free = (x, z, m) => { const r = Math.hypot(x - X, z - Z), a = Math.atan2(x - X, z - Z); return Math.abs(r - ROAD.r) > ROAD.w + m + 0.8 && !(r < ROAD.r) && !G0.some((g) => turn(a, g) * r < 6 + m) && !wet.some(([p, q]) => Math.hypot(p - x, q - z) < m + 4.5) && HOMES.every((h) => Math.hypot(h[0] - x, h[2] - z) > h[4] * 0.55 + m) && TREES.every((t) => Math.hypot(t[0] - x, t[2] - z) > t[3] * 1.1 + m); };
  PEAKS.forEach(([x, z, , pr], k) => { const w = Math.min(11, 7.4 + R() * 3.2), y = height(x, z); if (y > 9 && free(x, z, w * 0.5)) HOMES.push([x, y - 2.0, z, Math.atan2(x - X, z - Z), w, k % 2 === 0, 9]); });
  // the trees. Giants among the foothills, large ones along the road and on the shelves of the cliffs, middle ones between them
  const plant = (n, name, r0, r1, m) => { const s0 = SIZES[name][1]; for (let k = 0, t = 0; k < n && t < 4000; t++) { const a = R() * TAU, r = r0 + (r1 - r0) * R(), [x, z] = ring(a, r), y = height(x, z); if (y < 7 || turn(a, 0) < (s0 > 7 ? 0.78 : 0.44) || !free(x, z, m)) continue; const [lo, hi, st] = SIZES[name]; TREES.push([x, y - 0.4, z, lerp(lo, hi, R()), st[Math.floor(R() * st.length)]]); k++; } };
  plant(15, 'giant', 100, 126, 3.4); plant(30, 'large', 98, 130, 2.6); plant(40, 'middle', 96, 128, 1.8);
  let n = 0; for (let t = 0; t < 9000 && n < 74; t++) { const big = n < 26, a = R() * TAU, y = 33 + R() * (big ? 84 : 112), f = face(a, y); if (!f || wetAt(a, y, big ? 3 : 1.6) || wetAt(a, y + 8, big ? 6 : 3) || wetAt(a, y + 15, big ? 8 : 1) || (turn(a, 0) < 0.24 && y < 44)) continue; const s = big ? 3.6 + 1.6 * R() : 1.7 + 1.4 * R(), m = big ? 3 : 1.6; if (L.some(([b, u, q, r]) => turn(a, b) * r < q + m && y > u - 9 && y < u + 15)) continue;
    if (passes(a, T1).some((q) => { const v = wayY(q); return v < y ? f.r + 1 > ledgeIn(q) && y < v + 4 : v < y + s * 5 && f.r < ledgeOut(q) + 1.2; })) continue; if (TREES.some((q) => Math.hypot(q[0] - ring(a, f.r)[0], q[1] - y, q[2] - ring(a, f.r)[1]) < (q[3] + s) * 1.25)) continue; const [x, z] = ring(a, f.r - 0.2); TREES.push([x, y - 0.6, z, s, big ? 'wide' : 'mid', a]); n++; }
  // in the bay on both sides of the terrace, beside the first steps
for (const [a, r, s] of [[-0.7, 77, 4.4], [0.66, 78.5, 3.0], [-0.17, 77, 1.9], [0.17, 77, 1.9], [-0.47, 76, 2.0], [0.5, 78, 2.0], [-0.24, 66, 1.7], [0.245, 78, 1.6]]) { const [x, z] = ring(a, r); TREES.push([x, height(x, z) - 0.4, z, s, 'mid']); }
}
export function deities(c) { const z0 = c.zone; HOMES.forEach(([x, y, z, a, w, two, deep]) => { c.zone = 'merudeva'; c.at(x, y, z, a, 1, () => c.wear(DEVA, () => mansion(c, w, { two, deep }))); }); c.zone = z0; }
export function groves(c) {
  { const Q = rng(77); c.zone = 'merugrove'; for (let k = 0; k < 90; k++) { const a = (Q() - 0.5) * 1.5, r = 62 + Q() * 20, [x, z] = ring(a, r); if (Math.hypot(x - X, z - Z - HEART.r) < HEART.R + 1.6 || Math.abs(x) < 5.4 || wetAt(a, 27, 1.4) || (a > 0.1 && r < 73) || turn(a, 0.345) * r < 5.5 || turn(a, -0.345) * r < 5.5) continue; flowerBush(c, x, height(x, z) - 0.1, z, 0.8 + Q() * 1.3, Q, ['bloomWhite', 'leaf', 'pink', 'leaf'][k % 4]); } } // flowers in the bay on both sides of the first steps
  const R = rng(3131), kinds = ['leaf', 'leaf', 'leaf', 'bloomWhite', 'leaf', 'pink', 'bloomWhite', 'leaf']; TREES.forEach(([x, y, z, s, st, a], k) => { c.zone = 'merugrove'; const kind = kinds[(k * 5 + 1) % kinds.length]; crownTree(c, x, y, z, s, R, kind, { rootR: 1.1, style: st, dir: a === undefined ? null : Math.PI / 2 - a }); for (let q = 0; q < 3; q++) { const b = R() * TAU, d = 0.5 * s + R(); flowerBush(c, x + Math.cos(b) * d, y + 0.3, z + Math.sin(b) * d, 0.7 + R() * 0.8, R, q % 2 ? 'leaf' : 'bloomWhite'); } });
}
void T0;
