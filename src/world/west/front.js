// The way in: silver forecourt, the great gate with its three roofs, the elephants, the causeway and the round plaza where both roads meet.
import { box, loft, lathe, tube, sheet, cutWall, rectPoly, circlePoly, flatPoly } from '../../core/geo.js';
import { stairs, arcade, gable, crown, column, gemStone, gilded } from '../thai.js';
import { archPts, archTrim, drop, lantern } from '../palace.js';
import { sweepRoof } from '../facade.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { risingNaga, guardian } from '../h1/figures.js';
import { fence, crystalLamp, goldPost, grandPedestal, dressedElephant, person } from '../south/front.js';
import { dropJewel, lozenge, ogee, flames, planter } from '../south/gate.js';
import { giantLotus } from '../south/court.js';
import { flatTop } from '../h1/village.js';
import { FORE, GREAT, STEPS, CAUSE, ROUND, BRIDGES, PAL, AVE, TAU, gapsOf } from './layout.js';
import { slab, ringFence, nagaRail, lily, pot, decal, pearls, flower, leaf, G } from './parts.js';

const mirrorX = (c, fn) => { for (const s of [-1, 1]) c.at(0, 0, 0, 0, [s, 1, 1], () => fn(s)); };
// Square marble pillar with golden foot, waist and lotus capital
export const pillar = (c, ...o) => gilded(c, () => pillarOf(c, ...o));
function pillarOf(c, x, z, w, d, h) {
  const P = rectPoly(w, d); c.at(x, 0, z, 0, 1, () => { c.add('marble', loft(P, [[0.4, 0], [0.4, 0.7], [0.2, 1.0], [0.2, 1.5], [0.32, 1.7], [0.32, 2.1]], { mode: 'offset', top: true })); c.add('column', loft(P, [[0, 2.0], [0, h - 1.6]], { mode: 'offset' })); for (const a of [-1, 1]) for (const b of [-1, 1]) c.add(G, box(0.16, h - 3.8, 0.16), (a * w) / 2, 2.0, (b * d) / 2);
    for (const [y, q] of [[2.0, 0.5], [h * 0.36, 0.42], [h * 0.7, 0.36]]) c.add('gold', loft(P, [[0.02, y], [0.14, y + 0.1], [0.14, y + q], [0.02, y + q + 0.12]], { mode: 'offset' })); c.add('gold', loft(P, [[0.02, h - 2.2], [0.16, h - 2.0], [0.05, h - 1.7], [0.42, h - 0.6], [0.46, h]], { mode: 'offset', top: true }));
    for (const f of [-1, 1]) for (let k = -1; k <= 1; k++) { c.add(G, leaf(w * 0.34, 1.7, 0.12, 0.2), k * w * 0.3, h - 2.0, f * (d / 2 + 0.06), f > 0 ? 0 : Math.PI); c.add(G, leaf(w * 0.32, 1.3, 0.1, 0.05), k * w * 0.3, 2.6, f * (d / 2 + 0.02), f > 0 ? 0 : Math.PI); } });
}
export function greatGate(c) { // opening 12 m wide, about 52 m to the tip
  const a = 6, top = 17;
  mirrorX(c, () => {
    pillar(c, a + 1.9, 0, 2.5, 5.0, top); pillar(c, a + 6.1, 0, 1.6, 4.4, 13.4); pillar(c, a + 12.2, 0, 1.8, 4.6, 13.4);
    // side bay: cusped arch between two pillars, its own gable and spire
    const cx = a + 9.15, A = archPts(cx, 4.3, 7.2, 11.2, 'cusp'); c.add('goldBig', cutWall([[cx - 2.35, 7.2], ...A, [cx + 2.35, 7.2], [cx + 2.35, 13.2], [cx - 2.35, 13.2]], [], 1.2)); for (const f of [-1, 1]) c.at(cx, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { archTrim(c, A.map(([x, y]) => [x - cx, y]), 0.7, 0.62, 'gemLake'); pearls(c, [-3.1, 12.4, 2.5], [0, 12.9, 2.5], 1.8, 22); pearls(c, [0, 12.9, 2.5], [3.1, 12.4, 2.5], 1.8, 22); pearls(c, [-3.1, 12.4, 2.55], [3.1, 12.4, 2.55], 3.4, 34); drop(c, 0, 12.7, 2.5, 1.6); });
    c.add('gold', loft(rectPoly(9.4, 5.4), [[0, 13.2], [0.24, 13.4], [0.1, 13.6], [0.5, 14.1], [0.5, 14.5]], { mode: 'offset', top: true, bottom: true }), cx, 0, 0); c.at(cx, 14.5, 0, 0, 1, () => { gable(c, { w: 9.6, h: 7.2, z0: -4.0, z1: 4.0, n: 2, step: 1.3, s: 0.72, cv: 0.72 }); c.add('gold', box(2.6, 2.2, 2.6), 0, 5.8, 0); c.at(0, 8.0, 0, 0, 1, () => crown(c, 1.7, { H: 12, tiers: 5, lod: 0, seg: 12 })); });
    // low wing: open colonnade under two silver roofs, stepping down to the outside
    for (let k = 1; k <= 3; k++) for (const z of [-1.7, 1.7]) c.at(a + 12.2 + k * 4.4, 0, z, 0, 1, () => column(c, 9, 0.5, 0, 'column')); slab(c, a + 11, a + 27.4, 2.6, -2.6, 0.5, { base: 0.6 });
    c.add('column', box(14.4, 8.2, 0.5), a + 19.9, 0.5, -0.1); for (let k = 0; k < 3; k++) for (const f of [-1, 1]) c.at(a + 14.9 + k * 4.4, 0.5, f > 0 ? 0.2 : -0.4, f > 0 ? 0 : Math.PI, 1, () => { const N = archPts(0, 2.7, 4.2, 6.4, 'cusp'); c.add('glow', flatPoly([[1.35, 0], [-1.35, 0], ...N].reverse(), 0.03)); archTrim(c, N, 0.5, 0.06, 'gemLake'); for (const s of [-1, 1]) c.add('gold', box(0.2, 4.3, 0.16), s * 1.45, 0, 0.05); pearls(c, [-1.9, 7.4, 1.5], [1.9, 7.4, 1.5], 1.0, 18); });
    c.add('gold', loft(rectPoly(16.0, 4.6), [[0, 8.6], [0.2, 8.8], [0.4, 9.2], [0.4, 9.5]], { mode: 'offset', top: true, bottom: true }), a + 19.6, 0, 0); sweepRoof(c, { x0: a + 11.6, x1: a + 21, y: 12.0, h: 4.6, zf: 3.4, dd: 3.4, splay: 1.4, s: 0.7, rib: 2.6 }); sweepRoof(c, { x0: a + 11.6, x1: a + 26.4, y: 9.6, h: 4.4, zf: 4.2, dd: 4.2, splay: 1.8, s: 0.76, rib: 2.8 });
    // roofs of the middle, three steps
    sweepRoof(c, { x0: 0, x1: a + 6.4, y: top + 1.2, h: 5.6, zf: 5.4, dd: 5.4, splay: 2.2, s: 0.95, rib: 3 }); sweepRoof(c, { x0: 0, x1: a + 2.6, y: top + 5.6, h: 6.4, zf: 4.5, dd: 4.5, splay: 1.9, s: 0.9, rib: 2.8 }); sweepRoof(c, { x0: 0, x1: 4.2, y: top + 13.4, h: 4.2, zf: 3.0, dd: 3.0, splay: 1.3, s: 0.7, rib: 2.2 });
  });
  // the golden arch: a cusped opening in a tall pointed frame
  const A = archPts(0, 2 * a, 8.8, 15.6, 'cusp'); c.add('goldBig', cutWall([[-a - 0.7, 8.8], ...A, [a + 0.7, 8.8], [a + 0.7, top], [-a - 0.7, top]], [], 3.6)); c.add('gold', loft(rectPoly(2 * a + 8.6, 6.4), [[0, top - 0.4], [0.3, top - 0.1], [0.12, top + 0.2], [0.6, top + 0.9], [0.6, top + 1.3]], { mode: 'offset', top: true, bottom: true }));
  c.add('column', box(9, 9, 5), 0, top + 5, 0); c.add('gold', loft(rectPoly(8.6, 5.2), [[0, top + 12], [0.3, top + 12.4], [0.3, top + 13.2]], { mode: 'offset', top: true }));
  for (const f of [-1, 1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
    archTrim(c, A, 1.25, 1.9, 'gemLake'); for (const s of [-1, 1]) { c.add('gold', box(0.42, 7.4, 0.5), s * (a + 0.45), 1.6, 2.55); lozenge(c, 'gemLake', s * (a + 1.9), 9.4, 2.56, 1.15, 1.8); lozenge(c, 'gemIce', s * (a + 1.9), 4.6, 2.56, 0.9, 1.5); }
    // pointed gable with a lake-blue diamond over an open lotus
c.at(0, 0, 6.2, 0, 1, () => { const w = a + 2.7, y0 = 10.6, h = 20.4, B = archPts(0, 2 * a + 0.5, 8.4, 15.9, 'cusp'), frame = (q, d, m) => c.add(m, cutWall([...ogee(w * q, h * (q + 0.02), 20).map(([x, y]) => [x, y + y0]), [-w * q, 8.3], [-a - 0.3, 8.3], ...B, [a + 0.3, 8.3], [w * q, 8.3]], [], d));
      frame(1, 1.4, 'gold'); frame(0.9, 1.7, 'panelIvory'); frame(0.79, 2.0, 'goldBig'); const O = (q) => ogee(w * q, h * (q + 0.02), 20).map(([x, y]) => [x, y + y0]);
      flames(c, O(1).slice().reverse(), 0.6, 1.1, 2.2, 1); c.add(G, tube(O(0.96).map(([x, y]) => [x, y, 0.76]), 0.2, 6)); c.add(G, tube(O(0.79).map(([x, y]) => [x, y, 1.02]), 0.18, 6)); O(0.85).forEach(([x, y], k) => { if (k && k < 40 && k !== 20 && k % 2) gemStone(c, k % 4 === 1 ? 'gemLake' : 'gemIce', x, y, 0.94, 0.26); }); archTrim(c, B, 1.2, 1.02, 'gemLake');
      lozenge(c, 'gemLake', 0, 23.6, 1.02, 2.2, 3.6); for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU; c.add(G, leaf(0.85, 1.6, 0.16, 0.1), Math.sin(t) * 1.5, 23.6 + Math.cos(t) * 2.3, 0.98, 0, 1, 0, -t); } lozenge(c, 'gemIce', 0, 28.2, 1.0, 0.8, 1.4); c.at(0, 18.9, 1.3, 0, [1, 1, 0.6], () => giantLotus(c, 1.45));
      for (const s of [-1, 1]) { for (const [x, y, q, r] of [[2.4, 20.4, 1.0, 0.7], [3.5, 18.9, 1.15, 0.95], [4.6, 17.5, 1.2, 1.15], [5.6, 16, 1.2, 1.35], [6.4, 14.3, 1.15, 1.6], [7.0, 12.4, 1.0, 1.9], [7.2, 10.6, 0.9, 2.2]]) { c.add(G, leaf(0.85 * q, 2.0 * q, 0.2, 0.1), s * x, y, 1.0, 0, [s, 1, 1], 0, -s * r); c.add(G, leaf(0.6 * q, 1.4 * q, 0.16, 0.1), s * x, y, 1.0, 0, [s, 1, 1], 0, -s * (r - 1.5)); } lozenge(c, 'gemLake', s * 4.4, 19.6, 1.0, 0.9, 1.5); c.at(s * (a + 1.6), 0, -0.4, 0, 1, () => column(c, 8.4, 0.72, 0, 'column')); }
      pearls(c, [-a + 0.2, 9.0, 0.9], [0, 14.6, 0.9], 2.2, 34); pearls(c, [0, 14.6, 0.9], [a - 0.2, 9.0, 0.9], 2.2, 34); });
    // upper gable under the spire
    c.at(0, top + 11.6, 4.4, 0, 1, () => { const W = 4.4, H = 7.4; c.add('gold', cutWall(ogee(W, H), [], 0.8)); c.add('panelIvory', cutWall(ogee(W * 0.76, H * 0.76), [], 1.0), 0, 0.15, 0); flames(c, ogee(W, H, 11).slice().reverse(), 0.3, 0.7, 1.4); dropJewel(c, 'gemLake', 0, 2.6, 0.5, 0.95); });
  });
  c.at(0, top + 17.2, 0, 0, 1, () => { c.add('gold', box(3.4, 1.4, 3.4)); c.at(0, 1.4, 0, 0, 1, () => crown(c, 2.5, { H: 17.5, tiers: 6, lod: 0, seg: 16 })); }); lantern(c, 0, 14.6, 0, 3.2, 1.6);
}

const CURVE = Array.from({ length: 6 }, (_, k) => { const t = k / 5; return [11 + 11 * Math.pow(t, 1.5), lerp(225, 250, t)]; }); // rail along the pools of the forecourt
export function forecourt(c, R) {
  const { w, z0, z1, y } = FORE, D = z1 - z0; c.zone = 'wfront'; slab(c, -w, w, z1, z0, y, { base: 12 }); for (const s of [-1, 1]) c.at(s * (w + 0.1), y - 1.6, (z0 + z1) / 2, (s * Math.PI) / 2, 1, () => arcade(c, D, y + 1.6, 7, 1.2, 'wallStone')); c.at(0, y - 1.6, z0 - 0.1, 0, 1, () => arcade(c, 2 * w, y + 1.6, 9, 1.2, 'wallStone'));
  c.zone = 'winlay'; decal(c, 'medalLake', 0, y + 0.016, 235, 17, 17); decal(c, 'medalLake', 0, y + 0.016, 217.6, 5, 5); for (const s of [-1, 1]) { decal(c, 'stripLake', s * 9.3, y + 0.013, 226, 50, 1.1, Math.PI / 2, [30, 1]); decal(c, 'stripLake', s * 21, y + 0.013, 222.4, 24, 1.1, 0, [14, 1]); decal(c, 'medalLake', s * 22, y + 0.016, 204, 4.6, 4.6); }
  c.zone = 'wfront'; c.at(0, CAUSE.y, STEPS.z1, 0, 1, () => c.at(0, 0, 0, Math.PI, 1, () => stairs(c, STEPS.w * 2, y - CAUSE.y, STEPS.z0 - STEPS.z1, { cheek: true, lamp: 2 }))); for (const s of [-1, 1]) wall(s > 0 ? STEPS.w : -STEPS.w - 0.9, s > 0 ? STEPS.w + 0.9 : -STEPS.w, STEPS.z1 - 0.4, STEPS.z0 + 0.6, 0, y + 3);
  c.zone = 'wgate'; c.at(0, y, GREAT.z, 0, 1, () => greatGate(c)); for (const s of [-1, 1]) { wall(s > 0 ? 6.2 : -w, s > 0 ? w : -6.2, GREAT.z - 2.9, GREAT.z + 2.9, y - 1, y + 16); for (const f of [-1, 1]) post(s * 7.6, GREAT.z + f * 5.8, 1.2, y - 1, y + 9); }
  c.zone = 'wfront'; fence(c, w - 0.4, GREAT.z + 3, w - 0.4, z1 - 0.4, y, { garland: true, gap: 6.4 }); fence(c, -w + 0.4, z1 - 0.4, -w + 0.4, GREAT.z + 3, y, { garland: true, gap: 6.4 }); fence(c, w - 0.4, z1 - 0.4, -w + 0.4, z1 - 0.4, y, { gap: 6.7 });
  for (const s of [-1, 1]) {
    fence(c, s * (w - 0.4), z0 + 0.4, s * (w - 0.4), GREAT.z - 3, y, { gap: 6 }); fence(c, s > 0 ? 9 : -w + 0.4, z0 + 0.4, s > 0 ? w - 0.4 : -9, z0 + 0.4, y, { gap: 6.2, garland: true });
    // pool behind a curved rail; the naga lies on it and looks across the path
    const P = CURVE.map(([x, z]) => [s * x, z]), pool = [...P, [s * (w - 1), 250], [s * (w - 1), 225]]; c.add('pool', flatTop(s > 0 ? pool : pool.slice().reverse(), y + 0.34)); for (let k = 0; k < 5; k++) fence(c, ...(s > 0 ? P[k + 1] : P[k]), ...(s > 0 ? P[k] : P[k + 1]), y, { gap: 9, garland: true, ends: [1, k === (s > 0 ? 0 : 4) ? 1 : 0] });
    for (const z of [225, 250]) { const x = Math.abs(P[z === 225 ? 0 : 5][0]); fence(c, s > 0 ? x : -w + 1, z, s > 0 ? w - 1 : -x, z, y, { gap: 6, garland: z === 225, ends: [0, 0] }); }
    nagaRail(c, ...P[3], ...P[0], y, 0.92, s * 1.15); c.zone = 'lotus'; for (const [x, z, q, f] of [[18, 230, 1.0, 1.9], [23, 234, 1.3, 2.3], [28, 230, 1.1, 0], [27, 239, 1.4, 2.6], [22.5, 240, 0.9, 0], [30, 245, 1.2, 2.0], [25.5, 246, 1.0, 1.6], [31, 235, 1.0, 1.7]]) lily(c, s * x, y + 0.34, z, q, R, f); c.zone = 'wfront';
    c.zone = 'statue'; c.at(s * 22.5, y, 216.5, 0, 1, () => { grandPedestal(c, 6, 3.4); c.at(0, 3.4, 0, -s * 1.2, 2.35, () => dressedElephant(c)); }); wall(s * 22.5 - 3.4, s * 22.5 + 3.4, 213.1, 219.9, y - 1, y + 14); c.zone = 'wfront';
    for (const [x, z, k] of [[12.6, 214.6, 1.6], [10.6, 252.6, 1.5]]) { c.at(s * x, y, z, 0, 1, () => goldPost(c, 1.0, 1.7)); crystalLamp(c, s * x, y + 1.78, z, k); post(s * x, z, 0.85, y - 1, y + 4); }
    pot(c, s * 30.4, y, 216, 1.7, R); pot(c, s * 15.6, y, 214.8, 1.15, R); planter(c, s * 28.6, y, 253, 2.6, R); planter(c, s * 20.4, y, 253, 1.9, R); planter(c, s * 13, y, 203.6, 2.0, R); planter(c, s * 28, y, 203.4, 2.2, R);
  }
  for (const [x, z, a, m] of [[-4.2, 226, 3.0, 'silk'], [-2.9, 225.4, 3.1, 'silkRose'], [4.6, 214, 0.2, 'silk'], [6, 223, -2.8, 'silk'], [7.2, 222.4, -2.6, 'silkRose'], [-12.6, 219.6, -1.2, 'silk'], [2.6, 204.6, 3.1, 'silk'], [-6.8, 203.8, 1.4, 'silkRose']]) { c.zone = 'folk'; person(c, x, y, z, a, m, 1.15); }
}
export function causeway(c, R) {
  const { w, y } = CAUSE; for (const [z0, z1] of [CAUSE.a, CAUSE.b]) { const L = z0 - z1, mid = (z0 + z1) / 2, n = Math.round(L / 9.4); c.zone = 'wbridge';
    c.add('floor', loft(rectPoly(2 * w + 0.6, L + 1), [[0, y - 0.5], [0.1, y - 0.4], [0.1, y - 0.12], [0, y]], { mode: 'offset', top: true }), 0, 0, mid); c.add(G, loft(rectPoly(2 * w + 0.6, L + 1), [[0.1, y - 0.3], [0.14, y - 0.26], [0.1, y - 0.22]], { mode: 'offset' }), 0, 0, mid); c.at(0, y - 0.45, mid, Math.PI / 2, 1, () => arcade(c, L, y + 2.5, n, 2 * w - 0.6, 'wallStone'));
    for (let k = 0; k <= n; k++) for (const s of [-1, 1]) c.at(s * (w + 0.1), 0, z0 - (k * L) / n, 0, 1, () => { c.add('marble', loft(circlePoly(1.0, 10), [[1.2, -2], [1.2, 0.5], [0.9, 0.9], [0.9, y - 1.1], [1.25, y - 0.7], [1.25, y - 0.45]], { top: true })); c.add(G, lathe([[0.9, y - 1.2], [1.0, y - 1.1], [0.95, y - 1]], 14)); });
    c.zone = 'winlay'; for (const s of [-1, 1]) decal(c, 'stripLake', s * (w - 1.5), y + 0.013, mid, L, 0.9, Math.PI / 2, [Math.round(L / 1.8), 1]); for (let k = 0; k < Math.floor(L / 11); k++) { const z = z0 - 6 - k * 11; decal(c, 'medalLake', 0, y + 0.017, z, 5, 5); decal(c, 'medalLake', 0, y + 0.017, z - 5.2, 1.7, 1.7); }
    c.zone = 'wbridge'; for (const s of [-1, 1]) { const open = BRIDGES.filter((b) => Math.abs(b.ax - s * (w - 0.6)) < 0.1 && b.az < z0 && b.az > z1).map((b) => [b.az, b.w]); let z = z0 - 0.4; for (const [oz, ow] of [...open, [z1 + (z1 > 100 ? 1.4 : 0.6), 0]]) { fence(c, s * (w - 0.35), z, s * (w - 0.35), oz + ow + 0.2, y, { gap: 6.4, garland: true }); z = oz - ow - 0.2; } }
  }
  c.zone = 'naga'; for (const s of [-1, 1]) { c.at(s * 12.6, -0.4, 119.5, -s * 0.95, 1, () => risingNaga(c, 1.55)); c.at(s * 13.4, -0.5, 61, -s * 1.1, 1, () => risingNaga(c, 1.25)); }
  c.zone = 'folk'; for (let k = 0; k < 24; k++) { const z = 186 - k * 6.7 + R() * 2; if (Math.abs(z - ROUND.z) < ROUND.r - 2) continue; const s = k % 2 ? 1 : -1, x = s * (2.6 + R() * 2.4), back = k % 3 !== 1; person(c, x, y, z, (back ? Math.PI : 0) + (R() - 0.5) * 0.4, k % 4 ? 'silk' : 'silkRose', 1.1 + R() * 0.06); if (k % 3 === 0) person(c, x + s * 1.05, y, z - 0.4, back ? Math.PI : 0, 'silk'); }
}
export function plaza(c, R) {
  const { x, z, r, y } = ROUND; c.zone = 'wround'; c.add('marble', loft(circlePoly(r, 96), [[1.05, -4], [1.05, 0.5], [1.01, 1], [1.01, y - 1.4], [1.03, y - 1.1], [1.03, y - 0.7], [1.0, y - 0.55], [1.0, y - 0.1], [1.015, y - 0.05]]), x, 0, z); c.add(G, loft(circlePoly(r, 96), [[1.012, y - 1.55], [1.02, y - 1.48], [1.012, y - 1.4]]), x, 0, z); c.add('floor', loft(circlePoly(r, 96), [[1.015, y - 0.05], [1.015, y]], { top: true }), x, 0, z);
  c.zone = 'winlay'; decal(c, 'medalLake', x, y + 0.016, z, 25, 25); for (const [q, w] of [[13.2, 0.14], [18.6, 0.1], [22.6, 0.12]]) c.add('goldInlay', lathe([[q + w, y + 0.012], [q, y + 0.012]], 110), x, 0, z); for (let k = 0; k < 16; k++) c.at(x, 0, z, ((k + 0.5) / 16) * TAU, 1, () => { decal(c, 'medalLake', 0, y + 0.017, 20.6, k % 2 ? 2.2 : 3.4, k % 2 ? 2.2 : 3.4); c.add('goldInlay', box(0.07, 0.012, 5), 0, y, 15.9); });
  const av = Math.atan2(PAL.x - x, PAL.z - z), gaps = [...gapsOf(ROUND), [0, (CAUSE.w + 0.2) / r], [Math.PI, (CAUSE.w + 0.2) / r], [av, (AVE.w + 0.2) / r]]; c.zone = 'wround'; ringFence(c, x, z, r - 0.55, y, gaps, { n: 36 });
  for (const a of [0.62, 1.62, 2.3, -0.45, 3.75]) { const px = x + Math.sin(a) * (r - 3.4), pz = z + Math.cos(a) * (r - 3.4); if (!gaps.some(([g, w]) => Math.abs((((a - g + Math.PI) % TAU) + TAU) % TAU - Math.PI) < w + 0.1)) pot(c, px, y, pz, 1.5, R); }
  c.zone = 'folk'; for (const [a, q, f, m] of [[0.9, 9, -2.2, 'silk'], [1.0, 10, -2.3, 'silkRose'], [2.4, 15, 0.4, 'silk'], [-0.5, 14, 2.6, 'silk'], [-0.56, 15, 2.6, 'silkRose'], [-2.1, 8, 0.9, 'silk'], [1.6, 17, -1.5, 'silk'], [3.4, 12, 0.1, 'silkRose']]) person(c, x + Math.sin(a) * q, y, z + Math.cos(a) * q, f, m, 1.13);
  // the two giants: white marble warriors in gold and lake-blue, each leaning on a great club, left and right of the road
  for (const s of [-1, 1]) { const [gx, gz] = GIANTS(s); c.zone = 'statue'; c.at(gx, y, gz, -s * 0.3, 1, () => { grandPedestal(c, 6.6, 2.6); c.at(0, 2.6, -0.4, 0, [s * 6.9, 6.9, 6.9], () => { c.wear(s > 0 ? { velvet: 'silkLake' } : { velvet: 'silkIvory', skinGreen: 'skinJade', statue: 'skinJade' }, () => guardian(c, 'yaksha')); regalia(c); }); }); for (const [a, b] of [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2]]) { const k = Math.cos(s * 0.3), q = Math.sin(-s * 0.3); post(gx + a * k + b * q, gz - a * q + b * k, 1.9, y - 1, y + 20); } }
}
// What a giant wears besides his armour, because he is seen from close by: collar, crossed chains, layered apron, tusks and brows of flame. In the measures of the figure, about two units tall
function regalia(c) {
  for (const [y, r, n, h] of [[1.375, 0.15, 11, 0.09], [1.34, 0.205, 13, 0.12]]) for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 2.7; c.at(Math.sin(a) * r, y, Math.cos(a) * r * 0.72 + 0.035, a, 1, () => { c.add('gold', leaf(0.066, h, 0.014), 0, 0, 0, 0, 1, -0.35, Math.PI); if (k % 2 === 0) gemStone(c, 'gemLake', 0, -0.03, 0.012, 0.012); }); }
  for (const s of [-1, 1]) { const P = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [s * (0.2 - 0.37 * t), 1.3 - 0.36 * t, 0.135 + 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.15))]; }); c.add(G, tube(P, 0.0125, 7)); for (let k = 1; k < 8; k += 2) gemStone(c, 'gemIce', P[k][0], P[k][1], P[k][2] + 0.008, 0.015);
    // brows, tusks, curled moustache, bands on arms and shins
    c.add(G, leaf(0.05, 0.1, 0.014), s * 0.03, 1.605, 0.128, 0, 1, 0, -s * 1.1); c.add('pearlBead', lathe([[0.0115, 0], [0.01, 0.025], [0.006, 0.05], [0.0008, 0.07]], 8), s * 0.05, 1.478, 0.142, 0, 1, 0.1, -s * 0.22); c.add(G, tube([[s * 0.014, 1.512, 0.158], [s * 0.05, 1.522, 0.148], [s * 0.085, 1.512, 0.122], [s * 0.1, 1.535, 0.105], [s * 0.088, 1.548, 0.112]], [0.004, 0.0065, 0.006, 0.0045, 0.001], 6));
    for (const y of [0.4, 0.21]) c.add('gold', lathe([[0.094, -0.014], [0.108, 0], [0.094, 0.014]], 18), s * 0.248, y, 0.078); for (let k = -1; k <= 1; k++) c.add('gold', leaf(0.07, 0.15, 0.016), s * 0.25 + k * 0.045, 0.24, 0.155 - Math.abs(k) * 0.02, k * 0.4); gemStone(c, 'gemLake', s * 0.25, 0.335, 0.178, 0.02); }
  for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) c.add(r % 2 ? 'gold' : G, leaf(0.075, 0.16, 0.014), k * 0.056, 0.83 - r * 0.115, 0.262 + r * 0.012 - Math.abs(k) * 0.02, k * 0.12, 1, -0.05, Math.PI);
}
const GIANTS = (s) => [s * 15.6, ROUND.z + 6.4];
