// The way into the highest heaven, after the user's picture: a white marble gate with a golden cusped arch, three steps of roof, two side pavilions
// and low wings, all roofed in glass. In front of it two white elephants, nagas that lie on curved balustrades hung with pearls, and lotus lamps.
import { box, loft, tube, cutWall, rectPoly, flatPoly, leaf } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { arcade, gable, crown, column, gemStone } from '../thai.js';
import { archPts, archTrim, drop, pearls, decal } from '../palace.js';
import { sweepRoof } from '../facade.js';
import { fence, crystalLamp, goldPost, grandPedestal, dressedElephant, person } from '../south/front.js';
import { lozenge, ogee, flames, dropJewel } from '../south/gate.js';
import { giantLotus } from '../south/court.js';
import { flatTop } from '../h1/village.js';
import { pillar } from '../west/front.js';
import { slab, lily } from '../west/parts.js';
import { WHITE } from '../west/skins.js';
import { crownTree } from '../h5/flora.js';
import { ENTRY, DGATE } from './layout.js';
import { downTerrace } from '../downterrace.js';
import { royalNaga } from './naga.js';
import { rail } from './parts.js';

const G = 'goldPlain', S2 = [-1, 1];
// The gate is dressed like the picture, not like the rest of this heaven: only its roofs are glass, and the blossom is silver and glass
const DRESS = { ...WHITE, tile: 'glassRoof', tileWhite: 'glassRoof', tileSilver: 'glassRoof', naga: 'scaleRoyal', nagaWhite: 'scaleRoyal', nagaPearl: 'scaleRoyal', gold: 'goldRoyal', goldBig: 'goldRoyal', goldPlain: 'goldLine', pink: 'bloomSilver', bloomPlume: 'bloomSilver', leaf: 'bloomSilver', pool: 'waterRoyal' };
const mirrorX = (c, fn) => { for (const s of S2) c.at(0, 0, 0, 0, [s, 1, 1], () => fn(s)); };

// Drawn in metres as measured in the picture, with an opening 12 wide; it is built ENTRY.k times as large
function gate(c) {
  const a = 6, top = 12.4, wide = 9.2;
  mirrorX(c, () => {
    pillar(c, 7.35, 0, 1.9, 8.4, top); pillar(c, 9.75, 0, 1.7, 4.6, top); pillar(c, 14.9, 0, 1.9, 4.6, 10.6);
    // side bay: a small cusped arch hung with pearls, under a pavilion of its own
    const cx = 12.3, A = archPts(cx, 2.9, 5.4, 8.3, 'cusp'); c.add('goldBig', cutWall([[cx - 1.75, 5.4], ...A, [cx + 1.75, 5.4], [cx + 1.75, 10.4], [cx - 1.75, 10.4]], [], 1.2));
    for (const f of S2) c.at(cx, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { archTrim(c, A.map(([x, y]) => [x - cx, y]), 0.5, 0.62, 'gemLake'); for (const s of S2) c.add('gold', box(0.24, 5.4, 0.4), s * 1.6, 0, 0.6); pearls(c, [-2.7, 9.9, 2.6], [0, 9.6, 2.6], 1.3, 20); pearls(c, [0, 9.6, 2.6], [2.7, 9.9, 2.6], 1.3, 20); pearls(c, [-2.7, 9.9, 2.65], [2.7, 9.9, 2.65], 2.5, 32); drop(c, 0, 9.4, 2.6, 1.3); for (const s of S2) drop(c, s * 2.7, 9.8, 2.6, 1.1); });
    c.add('gold', loft(rectPoly(8.2, 5.4), [[0, 10.4], [0.22, 10.6], [0.1, 10.8], [0.44, 11.2], [0.44, 11.6]], { mode: 'offset', top: true, bottom: true }), cx + 0.2, 0, 0);
    c.at(cx + 0.2, 11.6, 0, 0, 1, () => { gable(c, { w: 8.6, h: 5.2, z0: -3.7, z1: 3.7, n: 2, step: 1.1, s: 0.6, cv: 0.72 }); c.add('gold', box(1.9, 1.7, 1.9), 0, 4.0, 0); c.at(0, 5.5, 0, 0, 1, () => crown(c, 1.25, { H: 8.6, tiers: 5, lod: 0, seg: 12 })); });
    // the low wing behind the elephants: pillars under two glass roofs that step down to the outside
    for (const x of [17.9, 21.4, 24.9]) for (const z of [-1.5, 1.5]) c.at(x, 0, z, 0, 1, () => column(c, 7, 0.42, 0, 'column')); slab(c, 15.8, 26.2, 2.4, -2.4, 0.4, { base: 0.5 });
    c.add('column', box(9.6, 6.4, 0.4), 20.8, 0.4, -0.1); for (let k = 0; k < 3; k++) for (const f of S2) c.at(17.6 + k * 3.4, 0.4, f > 0 ? 0.16 : -0.36, f > 0 ? 0 : Math.PI, 1, () => { const N = archPts(0, 2.1, 3.3, 5.0, 'cusp'); c.add('glow', flatPoly([[1.05, 0], [-1.05, 0], ...N].reverse(), 0.03)); archTrim(c, N, 0.4, 0.06, 'gemLake'); for (const s of S2) c.add('gold', box(0.18, 3.4, 0.14), s * 1.14, 0, 0.05); });
    c.add('gold', loft(rectPoly(11.4, 4.2), [[0, 6.8], [0.18, 7.0], [0.34, 7.3], [0.34, 7.6]], { mode: 'offset', top: true, bottom: true }), 20.8, 0, 0);
    sweepRoof(c, { x0: 14.6, x1: 22.6, y: 9.7, h: 3.6, zf: 2.9, dd: 2.9, splay: 1.2, s: 0.62, rib: 2.4 }); sweepRoof(c, { x0: 14.6, x1: 26.2, y: 7.7, h: 3.3, zf: 3.6, dd: 3.6, splay: 1.4, s: 0.64, rib: 2.5 });
    // roofs of the middle, three steps
    sweepRoof(c, { x0: 0, x1: wide, y: top + 1.4, h: 4.6, zf: 4.6, dd: 4.6, splay: 1.7, s: 0.8, rib: 2.6 }); sweepRoof(c, { x0: 0, x1: 6.0, y: top + 4.8, h: 5.0, zf: 3.8, dd: 3.8, splay: 1.5, s: 0.76, rib: 2.4 });
  });
  const A = archPts(0, 2 * a, 7.6, 12.0, 'cusp'); c.add('goldBig', cutWall([[-a - 0.7, 7.6], ...A, [a + 0.7, 7.6], [a + 0.7, top], [-a - 0.7, top]], [], 3.6)); c.add('gold', loft(rectPoly(2 * a + 7.6, 6.0), [[0, top - 0.3], [0.26, top], [0.12, top + 0.24], [0.5, top + 0.8], [0.5, top + 1.2]], { mode: 'offset', top: true, bottom: true }));
  c.add('column', box(8, 7.4, 4), 0, top + 1, 0); c.add('gold', loft(rectPoly(6.4, 4.4), [[0, top + 9.0], [0.24, top + 9.3], [0.24, top + 9.9]], { mode: 'offset', top: true }));
  for (const f of S2) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
    archTrim(c, A, 0.9, 1.9, 'gemLake'); for (const s of S2) { c.add('gold', box(0.34, 6.4, 0.4), s * (a + 0.36), 1.6, 4.25); lozenge(c, 'gemLake', s * 7.35, 9.0, 4.28, 0.85, 1.5); lozenge(c, 'gemIce', s * 7.35, 5.2, 4.28, 0.6, 1.0); for (let k = 0; k < 3; k++) c.add(G, leaf(0.7 - k * 0.12, 1.9 - k * 0.3, 0.12, 0.05), s * 7.35, 2.5 + k * 0.7, 4.24 + k * 0.03); lozenge(c, 'gemLake', s * 9.75, 8.2, 2.34, 0.5, 0.9); }
    // the great arch: a band of filigree that follows the opening and rises to a point, with a blue diamond over an open lotus
    c.at(0, 0, 4.3, 0, 1, () => { const w = 8.15, y0 = 9.0, h = 11.2, B = archPts(0, 2 * a + 0.3, 7.4, 12.2, 'cusp'), O = (q) => ogee(w * q, h * (q + 0.03), 24).map(([x, y]) => [x, y + y0]), frame = (q, d, m) => c.add(m, cutWall([...O(q), [-w * q, 7.3], [-a - 0.2, 7.3], ...B, [a + 0.2, 7.3], [w * q, 7.3]], [], d));
      frame(1, 1.0, 'gold'); frame(0.96, 1.2, 'panelIvory'); frame(0.88, 1.4, 'gold'); frame(0.85, 1.52, 'panelIvory'); frame(0.79, 1.62, 'goldCarved'); flames(c, O(1).slice().reverse(), 0.26, 0.5, 1.0, 1);
      for (const [q, z, r] of [[0.985, 0.54, 0.13], [0.9, 0.76, 0.12]]) c.add(G, tube(O(q).map(([x, y]) => [x, y, z]), r, 6)); O(0.915).forEach(([x, y], k) => { if (k > 1 && k < 47 && Math.abs(k - 24) > 2 && k % 3 === 0) gemStone(c, k % 2 ? 'gemIce' : 'gemLake', x, y, 0.72, 0.17); }); archTrim(c, B, 0.95, 0.86, 'gemLake');
      lozenge(c, 'gemLake', 0, 17.6, 0.84, 1.1, 2.0); for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; c.add(G, leaf(0.5, 0.95, 0.1, 0.08), Math.sin(t) * 0.76, 17.6 + Math.cos(t) * 1.24, 0.8, 0, 1, 0, -t); } c.at(0, 14.4, 1.0, 0, [1, 1, 0.6], () => giantLotus(c, 0.82)); dropJewel(c, 'gemLake', 0, 13.0, 0.95, 0.5);
      for (const s of S2) for (const [x, y, q, r] of [[1.9, 15.9, 0.72, 0.5], [2.1, 14.4, 0.8, 1.0], [3.1, 14.5, 0.72, 0.8], [3.3, 13.4, 0.8, 1.3], [4.4, 13.2, 0.72, 1.1], [4.9, 12.2, 0.72, 1.4], [5.7, 11.7, 0.66, 1.5], [6.4, 10.6, 0.62, 1.8], [6.7, 9.2, 0.56, 2.2]]) for (const [p, l, e] of [[0.8, 1.8, 0], [0.55, 1.2, 1.4], [0.45, 0.95, -1.2]]) c.add(G, leaf(p * q, l * q, 0.16, 0.12), s * x, y, 0.8, 0, [s, 1, 1], 0, -s * (r - e)); // scrolls of leaves
      for (const s of S2) c.at(s * 7.35, 12.6, -0.5, 0, 1, () => { c.add('column', box(0.9, 0.9, 0.9)); c.add('gold', box(1.1, 0.2, 1.1), 0, 0.9, 0); c.at(0, 1.1, 0, 0, 0.55, () => crystalLamp(c, 0, 0, 0, 2.2)); }); });
    // the white gable under the spire
    c.at(0, top + 5.8, 3.7, 0, 1, () => { const W = 4.6, H = 7.6; c.add('gold', cutWall(ogee(W, H, 18), [], 0.6)); c.add('panelIvory', cutWall(ogee(W * 0.84, H * 0.84, 18), [], 0.86), 0, 0.1, 0); c.add('gold', cutWall(ogee(W * 0.56, H * 0.56, 18), [], 1.0), 0, 0.1, 0); c.add('goldCarved', cutWall(ogee(W * 0.48, H * 0.48, 18), [], 1.1), 0, 0.1, 0); flames(c, ogee(W, H, 14).slice().reverse(), 0.24, 0.46, 0.95); dropJewel(c, 'gemLake', 0, 2.0, 0.62, 0.6); c.add(G, tube(ogee(W * 0.97, H * 0.98, 18).map(([x, y]) => [x, y, 0.34]), 0.1, 5)); });
  });
  c.at(0, top + 11.0, 0, 0, 1, () => { c.add('gold', box(2.6, 1.6, 2.6)); c.at(0, 1.6, 0, 0, 1, () => crown(c, 2.05, { H: 14.5, tiers: 7, lod: 0, seg: 16 })); });
}

// A marble pier with a golden panel and a lotus lamp, for the two near corners and the ends of the balustrades
function lampPier(c, x, z, k) { const y = ENTRY.y; c.at(x, y, z, 0, k, () => { pillarBase(c); crystalLamp(c, 0, 3.1, 0, 2.3); }); post(x, z, 0.95 * k, y - 1, y + 5 * k); }
function pillarBase(c) { const P = rectPoly(1.5, 1.5); c.add('marble', loft(P, [[0.2, 0], [0.2, 0.3], [0, 0.45], [0, 2.1], [0.16, 2.25], [0.16, 2.5]], { mode: 'offset', top: true })); c.add('gold', loft(P, [[0.02, 2.45], [-0.1, 2.6], [0.1, 2.8], [0.16, 2.9], [0.02, 3.05], [-0.3, 3.15]], { mode: 'offset', top: true })); c.add(G, loft(P, [[0.21, 0.26], [0.25, 0.32], [0.21, 0.38]], { mode: 'offset' })); for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { lozenge(c, 'gemIce', 0, 1.3, 0.77, 0.36, 0.7); for (const s of S2) c.add(G, box(0.05, 1.3, 0.05), s * 0.52, 0.62, 0.77); for (const h of [0.6, 1.94]) c.add(G, box(1.06, 0.05, 0.05), 0, h, 0.77); }); }

const RAIL = (s) => Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [s * (12.6 + 9.4 * Math.pow(t, 1.5)), lerp(733, 772, t)]; }); // from the gate to the visitor
export function entrance(c, R) { const old = c.skin; c.skin = DRESS; court(c, R); downGate(c); c.skin = old; }
// The gate down to the fifth heaven
const downGate = (c) => downTerrace(c, DGATE, { W: 'marble', FL: 'floor', zone: 'gate6', fence: (c, a, b, o) => rail(c, a, b, { h: 1.6, gap: 9, w: 0.9, tall: 0.42, kind: 'lamp', lamp: 1, ends: o.ends }), lamp: (c, x, y, z) => lampPier(c, x, z, 0.9), lampAt: [6.4, 8.0], studs: 18, to: 5, gems: ['crystal', 'sapphire'] });
function court(c, R) {
  const { w, z0, z1, y, z, k } = ENTRY, D = z1 - z0, m = (z0 + z1) / 2; c.zone = 'gate6'; slab(c, -w, w, z1, z0, y, { base: 12 });
  for (const s of S2) c.at(s * (w + 0.1), y - 1.6, m, (s * Math.PI) / 2, 1, () => arcade(c, D, y + 1.6, 11, 1.2, 'wallStone')); for (const s of S2) c.at((s * (w + 11.5)) / 2, y - 1.6, z0 - 0.1, Math.PI, 1, () => arcade(c, w - 11.5, y + 1.6, 4, 1.2, 'wallStone')); c.at(0, y - 1.6, z1 + 0.1, 0, 1, () => arcade(c, 2 * w, y + 1.6, 11, 1.2, 'wallStone'));
  c.at(0, y, z, 0, k, () => gate(c)); for (const s of S2) for (const [a, b, d] of [[6.4, 8.4, 4.4], [8.4, 10.7, 2.5], [13.9, 26.4, 2.6]]) wall(Math.min(s * a, s * b) * k, Math.max(s * a, s * b) * k, z - d * k, z + d * k, y - 1, y + 14 * k);
  // floor: the great lotus, smaller ones up to the gate, and a golden border on both sides
  c.zone = 'inlay6'; decal(c, 'medalEntry', 0, y + 0.016, 763, 21, 21); for (const [p, q] of [[746, 9], [737, 6], [730.5, 4], [707, 6]]) decal(c, 'medalEntry', 0, y + 0.017, p, q, q); for (const s of S2) decal(c, 'stripLake', s * 9.6, y + 0.013, m, D - 2, 1.1, Math.PI / 2, [48, 1]);
  c.zone = 'gate6'; const o = { s: 1.25, gap: 6, garland: true }, e = w - 0.7, far = { h: 1.6, gap: 9, w: 0.9, tall: 0.42, kind: 'lamp', lamp: 1 }; for (const s of S2) { const a = s * DGATE.open; rail(c, [Math.min(a, s * e), y, z1 - 0.6], [Math.max(a, s * e), y, z1 - 0.6], far); wall(Math.min(a, s * w), Math.max(a, s * w), z1 - 1.1, z1, y - 1, y + 3); } // open in the middle, where the gate down stands
  for (const s of S2) { rail(c, [s * 11.6, y, z0 + 0.5], [s * e, y, z0 + 0.5], far); wall(Math.min(s * 11.2, s * w), Math.max(s * 11.2, s * w), z0, z0 + 1, y - 1, y + 3); rail(c, [s * e, y, z0 + 0.5], [s * e, y, z1 - 0.6], far); wall(s * e - 0.5, s * e + 0.5, z0, z1, y - 1, y + 3); }
  for (const s of S2) {
    // pool behind a curved balustrade; the naga lies on it and looks across the way
    const P = RAIL(s), n = P.length - 1, pool = [...P, [s * (e - 0.4), 772], [s * (e - 0.4), 745], [s * 16, 745]]; c.zone = 'gate6'; const F = pool.filter(([, q]) => q >= 744.9); c.add('pool', flatTop(s > 0 ? F : F.slice().reverse(), y + 0.34));
    for (let i = 0; i < n; i++) fence(c, ...(s > 0 ? P[i + 1] : P[i]), ...(s > 0 ? P[i] : P[i + 1]), y, { ...o, gap: 9, ends: [0, 0] }); const at = P.find(([, q]) => q > 744) || P[2]; fence(c, at[0], 745, s * e, 745, y, { ...o, ends: [0, 0] }); fence(c, P[n][0], 772, s * e, 772, y, { ...o, ends: [0, 0] });
    lampPier(c, P[n][0], P[n][1], 1.25); lampPier(c, P[0][0], P[0][1], 0.85); lampPier(c, P[2][0], P[2][1], 0.95); lampPier(c, P[4][0], P[4][1], 1.1); lampPier(c, s * 13.6, 700.6, 0.8);
    { const at = (t) => { const u = t * 5, i = Math.min(4, Math.floor(u)), f = u - i, [p, q] = [P[n - i], P[n - i - 1]]; return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; }, B = Array.from({ length: 11 }, (_, i) => { const t = i / 10, [X, Z] = at(t * 0.94); return [X, y + 2.4 + 0.75 * Math.sin(t * 11 + 0.6), Z]; }), [X, Z] = at(0.98); c.zone = 'naga6'; royalNaga(c, [...B, [X, y + 4.2, Z - 1.2], [X + s * 0.5, y + 6.4, Z - 1.6], [X + s * 0.9, y + 8.6, Z - 0.9], [X + s * 0.5, y + 10.6, Z + 0.2], [X - s * 0.6, y + 11.8, Z + 0.7]], 0.92, 1.9, [-s * 0.85, 0.6]); }
    c.zone = 'lotus'; for (const [x, q, r, f] of [[24, 750, 1.4, 2.4], [30, 749, 1.8, 3.0], [27, 757, 1.6, 0], [39, 752, 2.0, 3.2], [33, 765, 1.7, 2.6], [41, 763, 1.5, 0], [31, 769, 1.8, 2.8], [44, 768, 1.6, 2.4]]) lily(c, s * x, y + 0.34, q, r, R, f);
    // the white elephants
    c.zone = 'statue'; c.at(s * 34, y, 734, 0, 1.5, () => { grandPedestal(c, 6.4, 3.0); c.at(0, 3.0, 0, -s * 1.35, 2.35, () => dressedElephant(c)); }); wall(s * 34 - 5.2, s * 34 + 5.2, 728.8, 739.2, y - 1, y + 20);
    for (const [x, q] of [[22, 731], [46, 731]]) { c.zone = 'gate6'; c.at(s * x, y, q, 0, 1.5, () => goldPost(c, 1.0, 1.7)); crystalLamp(c, s * x, y + 2.66, q, 2.0); post(s * x, q, 1.2, y - 1, y + 5); }
    // trees in the pool and at the corners, their crowns reach into the picture
    for (const [x, q, t, kind, st] of [[31, 757, 3.3, s > 0 ? 'bloomGlass' : 'bloomSilver', 'wide'], [42, 756, 2.0, 'bloomGlass', 'mid'], [38, 779, 2.2, s > 0 ? 'bloomSilver' : 'bloomGlass', 'wide'], [48, 712, 2.0, 'bloomGlass', 'tall']]) { c.zone = 'gate6'; const r = 1.5 + t * 0.55; c.at(s * x, y, q, 0, 1, () => { c.add('marble', loft(circle(r), [[1.05, 0], [1.05, 0.5], [0.96, 0.7], [0.96, 1.2], [1.06, 1.4], [1.06, 1.6], [0.9, 1.6]], { top: true })); c.add(G, loft(circle(r), [[1.07, 1.44], [1.1, 1.5], [1.07, 1.56]])); }); c.zone = 'grove'; c.wear({ leaf: kind, bark: 'barkSilver' }, () => crownTree(c, s * x, y + 1.5, q, t, R, kind, { rootR: 0.8, style: st })); post(s * x, q, r * 1.1, y - 1, y + 6); }
  }
  for (const [x, q, a, g] of [[-5.4, 757, 3.1, 'silk'], [-4.0, 756.4, 3.2, 'silkRose'], [-6.8, 738, 3.0, 'silk'], [-5.6, 737.4, 3.2, 'silk'], [6.2, 742, 3.3, 'silk'], [7.4, 742.6, 3.1, 'silkRose'], [5.2, 724, 3.0, 'silk'], [-3.4, 712, 3.1, 'silk'], [3.6, 704, 0.2, 'silkRose'], [16, 724, -1.2, 'silk'], [-19, 726, 1.0, 'silkRose']]) { c.zone = 'folk'; person(c, x, y, q, a, g, 1.14); post(x, q, 0.4, y - 0.5, y + 2); }
}
const circle = (r) => Array.from({ length: 20 }, (_, i) => [Math.sin((i / 20) * Math.PI * 2) * r, Math.cos((i / 20) * Math.PI * 2) * r].reverse());
