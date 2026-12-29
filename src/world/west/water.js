// On the water: the crystal arch, the curved lake promenade, the golden lotus fountains and the lilies.
import { box, loft, lathe, tube, sheet, cutWall, rectPoly, circlePoly, flatPoly } from '../../core/geo.js';
import { crown, gemStone, arcade, stairs } from '../thai.js';
import { archPts, archTrim, drop } from '../palace.js';
import { rock, bush } from '../grounds.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { jet } from '../h1/village.js';
import { risingNaga } from '../h1/figures.js';
import { fence, crystalLamp, person, goldPost } from '../south/front.js';
import { dropJewel, lozenge, ogee, flames } from '../south/gate.js';
import { giantLotus } from '../south/court.js';
import { ARCH, COURT, CAUSE, QUAY, PROM, ISLE, ROUND, BRIDGES, CLIMBS, JETS, FORE, FOOT, AVE, P1, P2, TA, TAU, prom, loc, gapsOf } from './layout.js';
import { slab, ringFence, lily, pot, decal, pearls, flower, leaf, wildTree, G } from './parts.js';

const OCT = Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * TAU, q = k % 2 ? 0.93 : 1; return [Math.cos(a) * q, Math.sin(a) * q]; });
export function crystalArch(c, a) { // golden arch with tall panes of lake glass; opening 2a wide, about 40 m to the tip
  const top = 18, col = (x, r, h, H, t = 5) => c.at(x, 0, 0, 0, 1, () => { c.add('marble', loft(OCT, [[r * 1.45, 0], [r * 1.45, 0.5], [r * 1.25, 0.9], [r * 1.25, 1.3], [r * 1.36, 1.6]], { top: true })); c.add('goldBig', loft(OCT, [[r, 1.5], [r * 0.95, h]])); for (const y of [1.6, h * 0.34, h * 0.67]) c.add(G, loft(OCT, [[r, y], [r * 1.18, y + 0.15], [r * 1.18, y + 0.4], [r * 1.02, y + 0.55]])); c.add('gold', loft(OCT, [[r * 0.95, h - 1.8], [r * 1.14, h - 1.5], [r * 1.02, h - 1.1], [r * 1.45, h - 0.3], [r * 1.48, h + 0.2]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, q * Math.PI / 2, 1, () => { for (const [k, y] of [h * 0.22, h * 0.52, h * 0.83].entries()) lozenge(c, k % 2 ? 'gemIce' : 'gemLake', 0, y, r * 0.96, r * 0.7, r * 1.2); for (let k = -1; k <= 1; k++) c.add(G, leaf(r * 0.5, r * 0.8, 0.12, 0.18), k * r * 0.45, h - 0.5, r * 1.3); }); c.at(0, h + 0.2, 0, 0, 1, () => crown(c, r * 1.36, { H, tiers: t, lod: 0, seg: 12 })); });
  for (const s of [-1, 1]) {
    col(s * (a + 1.2), 1.25, top - 0.4, 11, 6); col(s * (a + 6.0), 1.0, 13.6, 9);
    // tall window of lake glass between the pillars
    const x = s * (a + 3.65), W = archPts(x, 2.5, 8.2, 11.4, 'cusp'); c.add('goldBig', cutWall([[x - 1.7, 0.6], [x + 1.7, 0.6], [x + 1.7, 13.4], [x - 1.7, 13.4]], [[...W, [x + 1.25, 1.8], [x - 1.25, 1.8]]], 1.1)); c.add('glassLake', box(2.6, 9.8, 0.14), x, 1.7, 0); for (const q of [-0.62, 0, 0.62]) c.add(G, box(0.09, 9.2, 0.26), x + q, 1.8, 0); for (const y of [3.6, 5.6, 7.6]) c.add(G, box(2.5, 0.1, 0.26), x, y, 0);
    for (const f of [-1, 1]) c.at(x, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { archTrim(c, W.map(([p, q]) => [p - x, q]), 0.42, 0.58, 'gemIce'); lozenge(c, 'gemLake', 0, 4.6, 0.12, 0.9, 1.5); lozenge(c, 'gemLake', 0, 6.6, 0.12, 0.7, 1.2); const g = ogee(2.3, 4.6, 10); c.at(0, 13.2, 0, 0, 1, () => { c.add('gold', cutWall(g, [], f > 0 ? 1.2 : 0.02)); flames(c, g.slice().reverse(), 0.55, 0.5, 1.0); dropJewel(c, 'gemLake', 0, 1.6, 0.6, 0.7); }); });
    const S = Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [s * lerp(a + 7, a + 9.8, t), 8.4 - 6.6 * Math.pow(t, 0.75) + Math.sin(t * 9) * 0.2]; }); c.add('gold', tube(S.map(([p, q]) => [p, q, 0]), S.map((_, k) => 0.46 - k * 0.02), 8)); flames(c, s > 0 ? S.slice().reverse() : S, 0.05, 0.6, 1.2, 2); c.add('goldBig', cutWall(s > 0 ? [[a + 6.8, 0.4], [a + 9.2, 0.4], [a + 9.2, 2.6], [a + 6.8, 7.8]] : [[-a - 9.2, 0.4], [-a - 6.8, 0.4], [-a - 6.8, 7.8], [-a - 9.2, 2.6]], [], 0.7));
  }
  const A = archPts(0, 2 * a, 10, 16.4, 'cusp'), w = a + 2.5, y0 = 11.6, h = 16.4, frame = (q, d, m) => { const O = ogee(w * q, h * (q + 0.02), 20).map(([x, y]) => [x, y + y0]); c.add(m, cutWall([...O, [-w * q, 9.9], [-a - 0.05, 9.9], ...A, [a + 0.05, 9.9], [w * q, 9.9]], [], d)); return O; };
  frame(1, 2.2, 'gold'); frame(0.9, 2.5, 'panelIvory'); const N = frame(0.8, 2.8, 'goldBig');
  for (const f of [-1, 1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { const O = ogee(w, h, 18).map(([x, y]) => [x, y + y0]); flames(c, O.slice().reverse(), 0.8, 1.05, 2.0); c.add(G, tube(O.map(([x, y]) => [x * 0.97, y, 1.14]), 0.2, 6)); c.add(G, tube(N.map(([x, y]) => [x, y, 1.42]), 0.17, 6)); ogee(w * 0.86, h * 0.88, 12).forEach(([x, y], k) => { if (k && k < 24 && k !== 12) gemStone(c, k % 2 ? 'gemLake' : 'gemIce', x, y + y0, 1.3, 0.24); });
    archTrim(c, A, 1.05, 1.42, 'gemLake'); lozenge(c, 'gemLake', 0, 20.6, 1.42, 2.3, 3.7); for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU; c.add(G, leaf(0.8, 1.5, 0.16, 0.1), Math.sin(t) * 1.45, 20.6 + Math.cos(t) * 2.25, 1.38, 0, 1, 0, -t); } lozenge(c, 'gemIce', 0, 25, 1.4, 0.8, 1.4);
    for (const s of [-1, 1]) { for (const [x, y, q, r] of [[1.9, 18.4, 1.0, 0.7], [2.9, 17.4, 1.15, 0.95], [4.0, 16.3, 1.2, 1.15], [5.0, 15.0, 1.2, 1.35], [5.9, 13.6, 1.15, 1.6], [6.6, 12.2, 1.0, 1.9], [1.5, 17.5, 0.8, 0.2]]) { c.add(G, leaf(0.8 * q, 1.9 * q, 0.2, 0.1), s * x, y, 1.42, 0, [s, 1, 1], 0, -s * r); c.add(G, leaf(0.6 * q, 1.3 * q, 0.16, 0.1), s * x, y, 1.42, 0, [s, 1, 1], 0, -s * (r - 1.5)); } lozenge(c, 'gemLake', s * 4.1, 17.9, 1.42, 0.8, 1.3); }
    pearls(c, [-a + 0.3, 10.4, 1.2], [0, 15.2, 1.2], 1.8, 30); pearls(c, [0, 15.2, 1.2], [a - 0.3, 10.4, 1.2], 1.8, 30); drop(c, 0, 15.2, 1.2, 1.8); });
  c.at(0, y0 + h - 1.1, 0, 0, 1, () => crown(c, 1.15, { H: 9.5, tiers: 5, lod: 0, seg: 12 }));
}
export function archCourt(c, R) {
  const { x, z, r, y } = COURT, k = ARCH.s; c.zone = 'wround'; c.add('marble', loft(circlePoly(r, 72), [[1.05, -4], [1.05, 0.5], [1.01, 1], [1.01, y - 1.4], [1.03, y - 1.1], [1.03, y - 0.7], [1.0, y - 0.55], [1.0, y - 0.1], [1.015, y - 0.05]]), x, 0, z); c.add('floor', loft(circlePoly(r, 72), [[1.015, y - 0.05], [1.015, y]], { top: true }), x, 0, z);
  c.zone = 'winlay'; for (const s of [-1, 1]) decal(c, 'medalLake', x, y + 0.016, z + s * 8.6, 9.5, 9.5); for (const q of [14.6, 15.4]) c.add('goldInlay', lathe([[q + 0.12, y + 0.012], [q, y + 0.012]], 90), x, 0, z);
  c.zone = 'wgate'; c.at(x, y, ARCH.z, 0, k, () => crystalArch(c, ARCH.a)); for (const s of [-1, 1]) wall(s > 0 ? ARCH.a * k + 0.1 : -16.6, s > 0 ? 16.6 : -ARCH.a * k - 0.1, ARCH.z - 2.0, ARCH.z + 2.0, y - 1, y + 14);
  const pa = Math.atan2(PROM.B[0] - x, PROM.B[1] - z), gaps = [...gapsOf(COURT), [0, (CAUSE.w + 0.2) / r], [pa, (PROM.w + 0.25) / r]]; c.zone = 'wround'; ringFence(c, x, z, r - 0.55, y, gaps, { n: 30 });
  for (const s of [-1, 1]) for (const f of [-1, 1]) { const px = s * 11.2, pz = z + f * 6.4; if (gaps.some(([g, w]) => Math.abs(((Math.atan2(px - x, pz - z) - g + Math.PI * 5) % TAU) - Math.PI) < w)) continue; pot(c, px, y, pz, 1.3, R); }
  // landing under the terraces
  c.zone = 'wround'; slab(c, -QUAY.w, QUAY.w, QUAY.z0, QUAY.z1 - 1, QUAY.y, { base: 7 }); c.zone = 'winlay'; decal(c, 'medalLake', 0, QUAY.y + 0.016, -39, 5.4, 5.4); c.zone = 'wround'; for (const s of [-1, 1]) { fence(c, s * (QUAY.w - 0.4), QUAY.z0 - 0.4, s * (QUAY.w - 0.4), QUAY.z1, QUAY.y, { gap: 4 }); fence(c, s > 0 ? 5.2 : -QUAY.w + 0.4, QUAY.z0 - 0.4, s > 0 ? QUAY.w - 0.4 : -5.2, QUAY.z0 - 0.4, QUAY.y, { gap: 5.4, garland: true }); wall(s > 0 ? 7.6 : -QUAY.w, s > 0 ? QUAY.w : -7.6, QUAY.z1 - 0.8, QUAY.z1 + 0.3, 3, 9); }
  c.zone = 'folk'; for (const [px, pz, a, m] of [[-3.4, 17, 3.0, 'silk'], [-2.2, 17.6, 3.1, 'silkRose'], [4.6, 0.6, 0.2, 'silk'], [9.4, 13.6, -2.4, 'silk'], [-9, -39, 0.6, 'silk']]) person(c, px, y, pz, a, m, 1.13);
}
// The promenade: a curved deck, medallions and golden lines, a pearl-hung rail on the lake side and pots of blossom
export function promenade(c, R) {
  const { w, y } = PROM, n = 30, at = (d, h) => (u, v) => { const [x, z] = prom(-0.015 + 1.03 * u, typeof d === 'function' ? d(v) : d); return [x, typeof h === 'function' ? h(v) : h, z]; }, flip = PROM.a1 > PROM.a0 ? 1 : -1; c.zone = 'wprom';
  c.add('floor', sheet(at((v) => lerp(-w - 0.1, w + 0.1, v), y), n, 2, { up: [0, 1, 0], uv: (u, v) => [u * PROM.R * 1.1, v * 2 * w] })); for (const s of [-1, 1]) { c.add('marble', sheet(at((v) => s * (w + (v < 0.5 ? 0.3 : 0.05)), (v) => lerp(y, -3, v)), n, 8, {})); c.add('marble', sheet(at((v) => s * (w + 0.32 - v * 0.04), (v) => lerp(y - 0.02, y - 0.7, v)), n, 1, {})); for (const h of [0.12, 0.5]) c.add(G, tube(Array.from({ length: n + 1 }, (_, k) => { const [x, z] = prom(-0.015 + (1.03 * k) / n, s * (w + 0.31)); return [x, y - h, z]; }), 0.05, 5)); }
  c.zone = 'winlay'; for (const [d, t] of [[-w + 1.0, 0.16], [w - 1.0, 0.16], [-w + 1.35, 0.06], [w - 1.35, 0.06]]) c.add('goldInlay', sheet(at((v) => d + (v - 0.5) * t, y + 0.012), n, 1, { up: [0, 1, 0] })); for (let k = 0; k < 4; k++) { const [x, z] = prom(0.14 + k * 0.24), q = k % 2 ? 3.2 : 5.2; decal(c, 'medalLake', x, y + 0.017, z, q, q); }
  c.zone = 'wprom'; const rail = (d, u0, u1, m, o) => { for (let k = 0; k < m; k++) { const a = prom(lerp(u0, u1, k / m), d), b = prom(lerp(u0, u1, (k + 1) / m), d); fence(c, ...a, ...b, y, { gap: 9, garland: true, ends: [1, k === m - 1 ? 1 : 0], ...o }); } }; rail(-w + 0.35, 0.02, 0.985, 7); rail(w - 0.35, 0.03, 0.985, 8);
  for (const [u, k] of [[0.2, 1.05], [0.42, 1.25], [0.64, 1.05], [0.84, 1.2]]) { const [x, z] = prom(u, w - 1.7); pot(c, x, y, z, k, R); }
  c.zone = 'naga'; for (const u of [0.3, 0.72]) { const [x, z] = prom(u, -w - 4.6), [tx, tz] = prom(u - 0.1, -w); c.at(x, -0.5, z, Math.atan2(tx - x, tz - z), 1, () => risingNaga(c, 1.05)); }
  c.zone = 'folk'; for (const [u, d, a, m] of [[0.33, -0.6, 0.6, 'silk'], [0.35, 0.5, 0.6, 'silkRose'], [0.58, -1.4, 2.4, 'silk'], [0.78, 1.0, 3.6, 'silk']]) { const [x, z] = prom(u, d); person(c, x, y, z, a, m, 1.13); }
}
// golden lotus fountain standing in the lake
function lotusFountain(c, s) {
  c.add('gold', lathe([[2.2, -1.2], [2.0, 0.2], [2.5, 0.5], [2.1, 0.8]].map(([a, b]) => [a * s, b * s]), 32)); c.add('goldBig', lathe([[1.2, 0.6], [2.6, 1.0], [3.5, 1.7], [3.7, 2.1], [3.5, 2.2], [3.2, 1.9]].map(([a, b]) => [a * s, b * s]), 44)); for (let k = 0; k < 18; k++) c.at(0, 0.7 * s, 0, (k / 18) * TAU, 1, () => c.add(G, leaf(1.3 * s, 2.0 * s, 0.16 * s, 0.3 * s), 0, 0, 2.3 * s, 0, 1, 0.62));
  c.add('water', loft(circlePoly(3.25 * s, 36), [[1, 1.98 * s], [1, 2.0 * s]], { top: true })); c.at(0, 2.5 * s, 0, 0, 1, () => giantLotus(c, 1.5 * s)); c.at(0, 2.2 * s, 0, 0, 1, () => jet(c, 5.6 * s)); for (let k = 0; k < 14; k++) c.at(0, 0, 0, ((k + 0.5) / 14) * TAU, 1, () => c.add('stream', tube(Array.from({ length: 10 }, (_, q) => { const t = q / 9; return [0, (2.1 + 7.6 * t * (1 - t) - 2.1 * t * t) * s, (2.9 + 3.2 * t) * s]; }), 0.05 * s, 5)));
}
export function lake(c, R) {
  c.zone = 'wfount'; for (const [x, z, s] of JETS) c.at(x, 0, z, 0, 1, () => lotusFountain(c, s));
  const P = JETS.map(([x, z, s]) => [x, z, 6 * s]), seg = (x, z, b) => { const u = (x - b.ax) * b.dx + (z - b.az) * b.dz, v = (x - b.ax) * b.dz - (z - b.az) * b.dx; return u > -1 && u < b.len + 1 && Math.abs(v) < b.w + 1.6; }, nagas = [[12.6, 119], [-12.6, 119], [13.4, 61], [-13.4, 61]];
  const bad = (x, z, r) => { const [u, v] = loc(x, z), q = Math.hypot(x - PROM.x, z - PROM.z); return (Math.abs(x) < CAUSE.w + 2 + r && z > -45) || Math.hypot(x, z - ROUND.z) < ROUND.r + 2.5 + r || Math.hypot(x, z - COURT.z) < COURT.r + 2 + r || (Math.abs(x) < FORE.w + 3 && z > FORE.z0 - 3) || (Math.abs(u) < P2.w + 9 && v < 47) || (Math.abs(u) < P1.w + 6 && v < P1.z0 + 5) || (Math.abs(u) < FOOT.w + 2 && v < FOOT.z0 + 2) || (Math.abs(u) < AVE.w + 2 + r && v < AVE.z0) || (Math.abs(q - PROM.R) < PROM.w + 1.5 + r && z < 62 && x < 0) || (z < TA.z0 + 7 && x > TA.x0 - 8) || Object.values(ISLE).some((I) => Math.hypot(x - I.x, z - I.z) < I.r * 1.22 + 2 + r) || P.some(([a, b, w]) => Math.hypot(a - x, b - z) < (w + r) * 0.85) || nagas.some(([a, b]) => Math.hypot(a - x, b - z) < 8) || [...BRIDGES, ...CLIMBS].some((b) => seg(x, z, b)); };
  c.zone = 'lotus'; for (let k = 0, t = 0; k < 300 && t < 14000; t++) { const near = k < 200, x = near ? (R() - 0.5) * 120 : (R() - 0.5) * 340, z = near ? 20 + R() * 170 : -40 + R() * 250, r = 0.8 + R() * 1.7; if (bad(x, z, r)) continue; k++; P.push([x, z, r]); lily(c, x, 0, z, r, R, k % 3 !== 1 ? 2.0 + R() * 1.9 : 0); }
  // small rocky islets with blossom
  for (let k = 0, t = 0; k < 15 && t < 4000; t++) { const q = 3.4 + R() * 3.4, x = (R() - 0.5) * 230, z = 20 + R() * 180; if (bad(x, z, q * 1.2)) continue; k++; P.push([x, z, q * 1.4]); c.zone = 'grove'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + k; rock(c, x + Math.cos(a) * q * 0.8, 0.1, z + Math.sin(a) * q * 0.8, 1.2 + R() * 1.1, i + k * 9, 0.7); } c.add('grass', { ...loft(circlePoly(q, 16), [[1.05, -0.6], [0.9, 0.5], [0.5, 0.95]], { top: true }) }, x, 0, z); wildTree(c, x, 0.6, z, q * 0.42, R, 'pink'); for (let i = 0; i < 6; i++) bush(c, x + Math.cos(i * 1.05) * q * 0.7, 0.4, z + Math.sin(i * 1.05) * q * 0.7, 0.7 + R() * 0.5, R, i % 3 ? 'pink' : 'leaf'); }
}
