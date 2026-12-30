// The gate of Thailand, after the user's picture: a hall of clear glass under glass roofs, with gold only on the edges, the points and the ends
// of the pillars. Four flights of eight glass steps lead up to it. All measures are real metres; the hall itself is drawn as wide as in the
// picture (opening 12 m) and then enlarged by HALL.
import * as THREE from 'three';
import { gate, box, loft, tube, sheet, leaf, ball, cutWall, sweepBar, rectPoly, redentPoly, circlePoly, lathe, TAU } from './gateparts.js';
import { gable, crown, gemStone } from '../thai.js';
import { archPts, archTrim, drop, pearls } from '../palace.js';
import { sweepRoof } from '../facade.js';
import { dressedElephant, crystalLamp } from '../south/front.js';
import { lozenge, ogee, flames, dropJewel } from '../south/gate.js';
import { sevenHeads, longBody, spouts, dry } from './naga7.js';
import { rail } from '../h6/parts.js';
import { lampPost } from '../h6/lamps.js';
import { THAI, G, GATES, metres } from './layout.js';
import { post } from '../../core/map.js';
import { rng } from '../../core/util.js';
import { basin, grown, treeIsle } from './grove.js';
import { glowAt, floodAt } from '../../art/lampfield.js';
import { chandelier, nagaPond, POND } from './thailamps.js';

const S2 = [-1, 1], O = { mode: 'offset', top: true }, L = { mode: 'offset' }, B = { mode: 'offset', top: true, bottom: true };
const HALL = [1.09, 1.42, 1.09]; // the hall is made taller than in the picture, so that it keeps up with its neighbours
const { F, MID, STEP, RISE, tread, land, w, x1, z1, x2, z2, back, foot, FL, UP, F2, HZ, ZW, W1, W2, end, gx } = THAI;
const MAIN = [1.55, 1.95, 1.55]; // the main building behind the glass hall, larger and with more roofs, which lie close above each other
// What the borrowed pieces wear: glass for every body, gold for every line, one kind of blue-green stone
const GLASS = { tile: 'gCutT', lace: 'gCutB', mosaic: 'gCutW', coffer: 'gGoldC', column: 'gCutP', marble: 'gCutB', gold: 'gGoldC', goldBig: 'gCutB', goldPlain: 'gGold', goldCarved: 'gGoldC', emerald: 'gAqua', aqua: 'gAqua', sapphire: 'gAqua', gemLake: 'gAqua', gemRed: 'gAqua', gemPink: 'gAqua', gemIceBlue: 'gAqua', crystal: 'gAqua', pearlBead: 'gPearl',
  stoneRoyal: 'gCutB', railRoyal: 'gCutN', columnRoyal: 'gCutP', railPane: 'gPane', lampCut: 'gLampOut', lampRoyal: 'gLampH', lampGlass: 'gLampOut', lamp: 'gLampIn', glassPink: 'gLampOut', naga: 'gCutN', scaleRoyal: 'gCutN', bellyRoyal: 'gCutE', finRoyal: 'gGold' };
const GOLDEN = { tile: 'gRoofS', lace: 'gGoldC', goldBig: 'gGoldC', mosaic: 'gGoldC' }; // the roofs of the main building: mirror-bright silver tiles, every edge, ridge and spire of gold
const BEAST = { ivory: 'gCutE', dark: 'gBlackS', velvet: 'gCutN', pearlBead: 'gPearl' }; // elephants of glass
let POST = null; // how the lamp posts are drawn; the lantern is large and shines over the way
const BIRD = { goldPlain: 'gCutF' }; // the kinnari: glass, her jewels, her crown and every second feather gold

// Glass block with a thin line of gold along both edges
const slab = (c, W, D, y0, y1, { m = 'gCutB', out = 0, x = 0, z = 0 } = {}) => { const P = rectPoly(W, D), h = Math.min(0.16, (y1 - y0) * 0.2); c.add(m, loft(P, [[out, y0], [out, y1]], B), x, 0, z); for (const y of [y0, y1 - h]) c.add('gGold', loft(P, [[out, y], [out + 0.06, y + h * 0.3], [out + 0.06, y + h * 0.7], [out, y + h]], L), x, 0, z); };
// Pillar with twelve corners (yo mum mai sip song): clear shaft, golden foot and golden head
function pillar(c, x, z, r, h, d = r, big = 0) { // big: 1 = foot and head as large as on a pillar of 12 m
  c.at(x, 0, z, 0, [1, 1, d / r], () => { const P = redentPoly(r, 0.62, 0.81), u = big || Math.min(1, h / 12); c.add('gGoldC', loft(P, [[1.34, 0], [1.34, 0.4 * u], [1.16, 0.62 * u], [1.24, 0.9 * u], [1.24, 1.12 * u], [1.06, 1.4 * u], [1.1, 1.6 * u], [1.02, 1.85 * u]], { top: true })); c.add('gCutP', loft(P, [[1, 1.8 * u], [0.94, h - 2 * u]]));
    c.add('gGoldC', loft(P, [[0.96, h - 2.1 * u], [1.06, h - 1.95 * u], [0.98, h - 1.7 * u], [1.14, h - 1.0 * u], [1.36, h - 0.45 * u], [1.36, h - 0.2 * u], [1.28, h]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (const [y, l, f] of [[1.7 * u, 1.7 * u, 1], [h - 1.95 * u, 1.8 * u, -1]]) for (const [a, k] of [[0, 1], [-0.42, 0.7], [0.42, 0.7]]) c.add('gGold', leaf(r * 0.56 * k + 0.05, l * k, 0.1, 0.04), a * r, y, r * 1.0, 0, 1, 0, f > 0 ? 0 : Math.PI); // flames grow into the glass from both ends
      for (const [a, b] of [[0.62, 1], [0.81, 0.81]]) for (const y of [2.0 * u, h - 2.3 * u]) c.add('gGold', leaf(0.16, 0.9 * u, 0.06), a * r * 0.97, y, b * r * 0.99, 0, 1, 0, y > h / 2 ? Math.PI : 0); }); });
}
// An open lotus of glass, its petals edged with gold; looks along +z
function lotus(c, s) { for (const [n, l, t, k] of [[12, 1.5, 1.12, 0], [10, 1.35, 0.78, 0.5], [8, 1.15, 0.44, 0], [5, 0.95, 0.12, 0.5]]) for (let q = 0; q < n; q++) c.at(0, 0, 0, ((q + k) / n) * TAU, s, () => { c.add('gGold', leaf(0.62, l * 1.06, 0.06, 0.2), 0, -0.02, 0.16, 0, 1, t); c.add('gCutE', leaf(0.52, l * 0.96, 0.14, 0.2), 0, 0.02, 0.2, 0, 1, t); }); c.add('gLampIn', ball(0.2 * s, 12, 1.4), 0, 0.42 * s, 0); }

// A pillar that is seen to carry: the same glass, with a golden thread on every edge and golden rings
function bearer(c, x, z, r, h) { pillar(c, x, z, r, h, r, Math.min(1, r * 1.5)); const P = redentPoly(r, 0.62, 0.81), u = Math.min(1, r * 1.5); P.forEach(([a, b], i) => { if (i % 2 === 0) c.add('gGold', tube([[x + a, 1.8 * u, z + b], [x + a * 0.95, h - 2 * u, z + b * 0.95]], 0.05, 4)); }); for (const y of [0.34, 0.66]) c.add('gGoldC', loft(P, [[1.0, h * y - 0.24], [1.12, h * y - 0.12], [1.12, h * y + 0.12], [1.0, h * y + 0.24]]), x, 0, z); }

function hall(c, main = false) { // main: the building behind, every roof and spire of gold, two roofs more and a spire on each wing
  const a = 6, top = 12.4, wide = main ? 10.4 : 9.2, Y = main ? 3.4 : 0, roof = (fn) => (main ? c.wear(GOLDEN, fn) : fn()), gb = main ? 'gGoldC' : 'gCutB';
  for (const s of S2) c.at(0, 0, 0, 0, [s, 1, 1], () => {
    pillar(c, 7.35, 0, 0.98, 8.2, 4.3, 1); c.add('gCutB', loft(redentPoly(1, 0.62, 0.81).map(([x, z]) => [x * 1.02, z * 3.9]), [[1, 8.2], [1, top]]), 7.35, 0, 0);
    // the pillars that carry the pavilion beside the great arch: a pair in front and a pair behind, under the corners of its gable
    for (const f of S2) for (const x of [9.75, 15.1]) bearer(c, x, f * 2.75, 0.52, 10.4);
    // the great gable of the main building stands on pillars of its own, joined to the house by a beam
    if (main) for (const f of S2) { bearer(c, 7.75, f * 6.5, 0.72, 7.0); slab(c, 2.5, 3.6, 7.0, 7.75, { x: 7.75, z: f * 5.7 }); bearer(c, 10.6, f * 6.5, 0.44, 5.6); slab(c, 5.2, 1.7, 5.6, 6.1, { x: 9.4, z: f * 6.5 }); }
    // side bay: a small cusped arch hung with pearls, under a pavilion of its own
    const cx = 12.3, A = archPts(cx, 2.9, 5.4, 8.3, 'cusp'); c.add('gCutB', cutWall([[cx - 1.75, 5.4], ...A, [cx + 1.75, 5.4], [cx + 1.75, 10.4], [cx - 1.75, 10.4]], [], 1.2));
    for (const f of S2) c.at(cx, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { archTrim(c, A.map(([x, y]) => [x - cx, y]), 0.5, 0.62, 'gAqua'); for (const e of S2) c.add('gGold', box(0.14, 5.4, 0.2), e * 1.6, 0, 0.6); pearls(c, [-2.7, 9.9, 2.6], [0, 9.6, 2.6], 1.3, 20); pearls(c, [0, 9.6, 2.6], [2.7, 9.9, 2.6], 1.3, 20); pearls(c, [-2.7, 9.9, 2.65], [2.7, 9.9, 2.65], 2.5, 32); drop(c, 0, 9.4, 2.6, 1.3); for (const e of S2) drop(c, e * 2.7, 9.8, 2.6, 1.1); });
    slab(c, 8.4, 5.6, 10.4, 11.0, { x: cx + 0.2 }); slab(c, 9.0, 6.2, 11.0, 11.6, { x: cx + 0.2 });
    roof(() => c.at(cx + 0.2, 11.6, 0, 0, 1, () => { gable(c, { w: 8.6, h: main ? 4.6 : 5.2, z0: -3.7, z1: 3.7, n: main ? 3 : 2, step: main ? 0.8 : 1.1, s: 0.6, cv: 0.72 }); c.add('gGoldC', loft(redentPoly(1.0), [[1.1, 4.0], [1, 4.4], [1, 5.6]], { top: true })); c.at(0, 5.5, 0, 0, 1, () => crown(c, 1.3, { H: main ? 10 : 8.8, tiers: 5, lod: 0, seg: 12 })); }));
    // the low wing behind the elephants: pillars, clear walls with arches, two roofs that step down to the outside
    for (const x of [17.9, 21.4, 24.9]) for (const z of [-1.6, 1.6]) pillar(c, x, z, 0.44, 7); slab(c, 10.8, 5.0, 0, 0.45, { x: 21 });
    c.add('gCutW', box(9.6, 6.4, 0.3), 20.8, 0.4, 0); for (let k = 0; k < 3; k++) for (const f of S2) c.at(17.6 + k * 3.4, 0.4, 0, f > 0 ? 0 : Math.PI, 1, () => { archTrim(c, archPts(0, 2.1, 3.3, 5.0, 'cusp'), 0.4, 0.2, 'gAqua'); for (const e of S2) c.add('gGold', box(0.1, 3.4, 0.1), e * 1.1, 0, 0.2); });
    slab(c, 11.8, 4.8, 6.9, 7.6, { x: 20.8 });
    roof(() => { if (main) [[25.0, 3.6, 7.7], [24.0, 3.25, 9.0], [23.0, 2.9, 10.3]].forEach(([x1, z, y]) => sweepRoof(c, { x0: 14.6, x1, y, h: 2.7, zf: z, dd: z, splay: 1.1, s: 0.56, rib: 2.5 })); else { sweepRoof(c, { x0: 14.6, x1: 22.6, y: 9.7, h: 3.6, zf: 2.9, dd: 2.9, splay: 1.2, s: 0.62, rib: 2.4 }); sweepRoof(c, { x0: 14.6, x1: 25.0, y: 7.7, h: 3.3, zf: 3.6, dd: 3.6, splay: 1.2, s: 0.64, rib: 2.5 }); } if (main) c.at(20.4, 12.6, 0, 0, 1, () => { c.add('gGoldC', loft(redentPoly(0.8), [[1.3, 0], [1.3, 0.7], [1, 1.0], [1, 1.8]], { top: true })); c.at(0, 1.7, 0, 0, 1, () => crown(c, 1.05, { H: 7.4, tiers: 4, lod: 0, seg: 10 })); });
    // the roofs of the middle: three steps in front; five close ones on the main building
    if (main) for (let k = 0; k < 5; k++) sweepRoof(c, { x0: 0, x1: wide - k * 1.08, y: top + 1.4 + k * 1.7, h: 3.0 + (k === 4 ? 1.6 : 0), zf: 4.9 - k * 0.3, dd: 4.9 - k * 0.3, splay: 1.5, s: 0.66, rib: 2.4 });
    else { sweepRoof(c, { x0: 0, x1: wide, y: top + 1.4, h: 4.6, zf: 4.6, dd: 4.6, splay: 1.7, s: 0.8, rib: 2.6 }); sweepRoof(c, { x0: 0, x1: 6.0, y: top + 4.8, h: 5.0, zf: 3.8, dd: 3.8, splay: 1.5, s: 0.76, rib: 2.4 }); } });
  });
  const A = archPts(0, 2 * a, 7.6, 12.0, 'cusp'); c.add('gCutB', cutWall([[-a - 0.7, 7.6], ...A, [a + 0.7, 7.6], [a + 0.7, top], [-a - 0.7, top]], [], 3.6)); slab(c, 2 * a + 7.6, 6.2, top - 0.2, top + 0.4); slab(c, 2 * a + 8.4, 7.0, top + 0.4, top + 1.2); slab(c, 6.6, 4.6, top + 9.0 + Y, top + 9.9 + Y, { m: gb });
  for (const f of S2) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
    archTrim(c, A, 0.9, 1.9, 'gAqua'); for (const s of S2) { lozenge(c, 'gAqua', s * 7.35, 9.0, 4.35, 0.8, 1.4); lozenge(c, 'gAqua', s * 7.35, 5.4, 4.35, 0.5, 0.9); lozenge(c, 'gAqua', s * 9.75, 8.2, 2.05, 0.45, 0.8); }
    // the great arch: bands of glass between lines of gold, scrolls of golden leaves, a blue stone over an open lotus
    c.at(0, 0, 4.75, 0, 1, () => { const W = 8.15, y0 = 9.0, h = 11.2, C = archPts(0, 2 * a + 0.3, 7.4, 12.2, 'cusp'), P = (q) => ogee(W * q, h * (q + 0.03), 24).map(([x, y]) => [x, y + y0]), band = (q, d, m) => c.add(m, cutWall([...P(q), [-W * q, 7.3], [-a - 0.2, 7.3], ...C, [a + 0.2, 7.3], [W * q, 7.3]], [], d));
      band(1, 1.0, 'gCutB'); band(0.86, 1.36, 'gCutB'); flames(c, P(1).slice().reverse(), 0.26, 0.5, 1.0, 1); archTrim(c, C, 0.95, 0.80, 'gAqua');
      for (const [q, z, r] of [[1, 0.5, 0.15], [0.93, 0.52, 0.09], [0.86, 0.7, 0.14], [0.79, 0.7, 0.08]]) c.add('gGold', tube(P(q).map(([x, y]) => [x, y, z]), r, 6)); P(0.965).forEach(([x, y], k) => { if (k > 1 && k < 47 && Math.abs(k - 24) > 2 && k % 3 === 0) gemStone(c, 'gAqua', x, y, 0.52, 0.16); });
      lozenge(c, 'gAqua', 0, 17.6, 0.84, 1.1, 2.0); for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU; c.add('gGold', leaf(0.5, 0.95, 0.1, 0.08), Math.sin(t) * 0.76, 17.6 + Math.cos(t) * 1.24, 0.8, 0, 1, 0, -t); } c.at(0, 14.2, 1.2, 0, 1, () => lotus(c, 0.95)); dropJewel(c, 'gAqua', 0, 13.0, 0.95, 0.5);
      for (const s of S2) for (const [x, y, q, r] of [[1.9, 15.9, 0.72, 0.5], [2.1, 14.4, 0.8, 1.0], [3.1, 14.5, 0.72, 0.8], [3.3, 13.4, 0.8, 1.3], [4.4, 13.2, 0.72, 1.1], [4.9, 12.2, 0.72, 1.4], [5.7, 11.7, 0.66, 1.5], [6.4, 10.6, 0.62, 1.8], [6.7, 9.2, 0.56, 2.2]]) for (const [p, l, e] of [[0.8, 1.8, 0], [0.55, 1.2, 1.4], [0.45, 0.95, -1.2]]) c.add('gGold', leaf(p * q, l * q, 0.16, 0.12), s * x, y, 0.72, 0, [s, 1, 1], 0, -s * (r - e));
      for (const s of S2) c.at(s * 7.35, 12.7, -0.4, 0, 0.62, () => { slab(c, 1.5, 1.5, 0, 1.4); crystalLamp(c, 0, 1.4, 0, 2.2); }); });
    // the gable under the spire
    c.at(0, top + 5.8 + Y, 3.7, 0, 1, () => { const W = 4.6, H = 7.6; c.add(gb, cutWall(ogee(W, H, 18), [], 0.6)); c.add('gCutB', cutWall(ogee(W * 0.56, H * 0.56, 18), [], 0.9), 0, 0.1, 0); flames(c, ogee(W, H, 14).slice().reverse(), 0.24, 0.46, 0.95); dropJewel(c, 'gAqua', 0, 2.0, 0.5, 0.6); for (const [q, z, r] of [[0.98, 0.32, 0.14], [0.84, 0.34, 0.07], [0.56, 0.46, 0.1]]) c.add('gGold', tube(ogee(W * q, H * q, 18).map(([x, y]) => [x, y + 0.05, z]), r, 5)); for (const s of S2) for (const [x, y, r] of [[1.0, 1.5, 1.0], [0.8, 3.0, 0.4], [1.8, 0.8, 1.4]]) c.add('gGold', leaf(0.6, 1.3, 0.14, 0.1), s * x, y, 0.46, 0, [s, 1, 1], 0, -s * r); });
  });
  c.at(0, top + 10.6 + Y, 0, 0, main ? 1.16 : 1, () => { c.add('gGoldC', loft(redentPoly(1.5), [[1.2, -1], [1.2, 0.3], [1.05, 0.5], [1, 2.0]], { top: true })); c.at(0, 2.0, 0, 0, 1, () => crown(c, 2.15, { H: 17, tiers: 7, lod: 0, seg: 16 })); });
}

// ---------- the ground under it: two terraces and the stair, all glass
function terrace(c, W, za, zb, y0, y1, mid = 0) { // mid: a second row of ornament starts at this height
  if (mid) { terrace(c, W, za, zb, y0, mid); y0 = mid; }
  const D = za - zb, z = (za + zb) / 2, h = y1 - y0, P = rectPoly(2 * W, D); c.add('gCutS', loft(P, [[0.35, y0], [0.35, y0 + 0.7], [0, y0 + 1.1], [0, y1 - 0.8], [0.3, y1 - 0.4], [0.3, y1]], O), 0, 0, z);
  for (const [o, y, t] of [[0.36, y0 + 0.58, 0.16], [0.02, y0 + 1.1, 0.12], [0.02, y1 - 0.92, 0.12], [0.31, y1 - 0.2, 0.18]]) c.add('gGold', loft(P, [[o - 0.04, y], [o + 0.05, y + t * 0.3], [o + 0.05, y + t * 0.7], [o - 0.04, y + t]], L), 0, 0, z);
  const side = (len, fn) => { const n = Math.max(1, Math.round(len / 3.4)); for (let k = 0; k <= n; k++) fn(-len / 2 + (k / n) * len, k === n, len / n); }, face = (x, last, d) => { c.at(x, 0, 0, 0, 1, () => { c.add('gCutN', loft(redentPoly(0.3), [[1, y0 + 1.1], [1, y1 - 0.9]])); for (const [y, r] of [[y0 + 1.1, 0], [y1 - 0.8, Math.PI]]) c.add('gGold', leaf(0.5, 1.0, 0.1), 0, y, 0.3, 0, 1, 0, r); if (last) return; const m = y0 + h / 2; lozenge(c, 'gAqua', d / 2, m, 0.02, 0.4, 0.62); for (let q = 0; q < 4; q++) c.add('gGold', leaf(0.4, 1.05, 0.08), d / 2 + Math.sin(q * 1.571) * 0.34, m + Math.cos(q * 1.571) * 0.44, 0.02, 0, 1, 0, -q * 1.571); }); };
  for (const s of S2) c.at(s * W, 0, z, (s * Math.PI) / 2, 1, () => side(D - 0.8, face)); c.at(0, 0, za, 0, 1, () => side(2 * W - 0.8, (x, l, d) => { if (Math.abs(x + (l ? 0 : d / 2)) > w + 1.6) face(x, l || Math.abs(x + d / 2) < w + 3, d); })); }
function stair(c) {
  const P = [[z2 - 0.4, 0], [foot, 0]]; let y = 0; FL.forEach(([a], k) => { for (let i = 0; i < 8; i++) { P.push([a - i * tread, y + STEP], [a - (i + 1) * tread, y + STEP]); y += STEP; } if (k < 3) P.push([a - 8 * tread - land, y]); }); P.push([z2 - 0.4, y]);
  const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-4); c.at(0, 0, 0, -Math.PI / 2, 1, () => c.add('gCutS', cutWall(Q.map(([z, h]) => [z, h - 0.004]), [], 2 * w + 2.4)));
  FL.forEach(([a, b, y0], k) => { for (let i = 0; i < 8; i++) c.add('gGold', box(2 * w, 0.045, 0.07), 0, y0 + (i + 1) * STEP - 0.035, a - i * tread - 0.02); // a thread of gold on the edge of every step
    const h = 1.25, X = w + 0.55, o = { h, gap: 2.8, w: 0.5, tall: 0.3, panel: true }; for (const s of S2) { rail(c, [s * X, y0 + 0.05, a - 0.2], [s * X, y0 + RISE + 0.02, b - 0.2], { ...o, ends: [k ? 0 : 1, 1] }); if (k < 3 && k !== 1) rail(c, [s * X, y0 + RISE, b - 0.2], [s * X, y0 + RISE, b - land - 0.2], { ...o, gap: 4, ends: [0, 1] }); } // at the second landing the way is open to both sides
    if (k < 3) { const z = b - land / 2; c.at(0, y0 + RISE + 0.012, z, 0, 1, () => inlay(c, 1.25)); for (const s of S2) c.at(s * w * 0.6, y0 + RISE + 0.012, z, 0, 1, () => inlay(c, 0.8)); } });
}
const inlay = (c, r) => { for (let k = 0; k < 8; k++) c.add('gGold', leaf(r * 0.42, r, 0.02), 0, 0, 0, (k / 8) * TAU, 1, Math.PI / 2); c.add('gGold', lathe([[r * 1.1, 0], [r * 1.1, 0.012], [r * 1.17, 0.012], [r * 1.17, 0]], 32)); }; // a golden lotus lying in the glass

// ---------- behind the glass hall: a court, a stair of one level, the main building, and two covered ways that join both houses
function mainHouse(c, solid, line) {
  terrace(c, W1, UP[1], ZW, 0, F2, F); terrace(c, W2, ZW, end, 0, F2 - 0.004, F); c.add('gMarble', loft(rectPoly(2 * W2 - 3, ZW - end + 4), [[1, -1], [0, -14], [-9, -52]], O), 0, 0, (ZW + end) / 2 + 1);
  const flight = (x, half) => { const P = [[UP[1] - 0.4, F], [UP[0], F]]; for (let i = 0; i < 8; i++) P.push([UP[0] - i * tread, F + (i + 1) * STEP], [UP[0] - (i + 1) * tread, F + (i + 1) * STEP]); P.push([UP[1] - 0.4, F2]); c.at(x, 0, 0, -Math.PI / 2, 1, () => c.add('gCutS', cutWall(P.map(([z, h]) => [z, h - 0.006]), [], 2 * half + 1.6)));
    for (let i = 0; i < 8; i++) c.add('gGold', box(2 * half, 0.045, 0.07), x, F + (i + 1) * STEP - 0.035, UP[0] - i * tread - 0.02); for (const s of S2) { rail(c, [x + s * (half + 0.4), F + 0.05, UP[0] - 0.2], [x + s * (half + 0.4), F2 + 0.02, UP[1] - 0.2], { h: 1.25, gap: 2.8, w: 0.5, tall: 0.3, panel: true }); for (let i = 0; i <= 6; i++) solid(x + s * (half + 0.4), UP[0] - i * 0.9, 0.35); } };
  flight(0, w); for (const s of S2) flight(s * gx, 2.3); for (const r of [3.0, 1.6]) { c.at(0, F + 0.012, -15.4, 0, 1, () => inlay(c, r)); c.at(0, F2 + 0.012, -30, 0, 1, () => inlay(c, r)); }
  c.at(0, F2, HZ, 0, MAIN, () => hall(c, true)); const k = MAIN[0]; for (const s of S2) { for (const z of [-4, -1.4, 1.4, 4]) solid(s * 7.6 * k, HZ + z * k, 1.7); for (const z of [-1.2, 1.2]) { solid(s * 9.9 * k, HZ + z * k, 1.5); solid(s * 14.9 * k, HZ + z * k, 1.7); } for (let x = 17; x < 26.6; x += 1.3) solid(s * x * k, HZ, 2.6); for (const f of S2) { for (const x of [9.75, 15.1]) solid(s * x * k, HZ + f * 2.75 * k, 1.1); solid(s * 7.75 * k, HZ + f * 6.5 * k, 1.5); solid(s * 10.6 * k, HZ + f * 6.5 * k, 1.0); } }
  for (const s of S2) {
    // covered way: glass pillars with golden heads, golden roofs in two steps that climb with the floor
    for (const [y, za, zb, n] of [[F, -8.6, UP[0] + 0.6, 3], [F2, UP[1] - 0.6, HZ + 9.4, 3]]) { for (let i = 0; i <= n; i++) for (const e of S2) { const z = za + ((zb - za) * i) / n; c.at(0, y, 0, 0, 1, () => pillar(c, s * gx + e * 3.1, z, 0.36, 6.6)); solid(s * gx + e * 3.1, z, 0.6); }
      for (const e of S2) c.at(0, y, 0, 0, 1, () => { c.add('gCutB', box(0.7, 0.6, za - zb + 1.4), s * gx + e * 3.1, 6.5, (za + zb) / 2); c.add('gGold', box(0.8, 0.14, za - zb + 1.5), s * gx + e * 3.1, 6.98, (za + zb) / 2); }); }
    c.wear(GOLDEN, () => { for (const [y, za, zb] of [[F, -7.4, UP[0] - 0.4], [F2, UP[0] - 1.6, HZ + 7]]) c.at(s * gx, y + 7.0, 0, 0, 1, () => gable(c, { w: 8.6, h: 4.6, z0: zb, z1: za, n: 2, step: 1.0, s: 0.6, cv: 0.7, back: false })); });
    // the edges of the court and of the upper terrace
    line([s * (w + 1.2), UP[1] - 0.6], [s * (gx - 3.2), UP[1] - 0.6], F2); line([s * (gx + 3.2), UP[1] - 0.6], [s * (W1 - 0.4), UP[1] - 0.6], F2); line([s * (W1 - 0.4), UP[1] - 0.6], [s * (W1 - 0.4), ZW - 0.5], F2, [0, 1]); line([s * (W1 - 0.4), ZW - 0.5], [s * (W2 - 0.4), ZW - 0.5], F2, [0, 1]); line([s * (W2 - 0.4), ZW - 0.5], [s * (W2 - 0.4), end + 0.5], F2, [0, 1]);
    for (const [x, y, z, q] of [[w + 1.9, F, UP[0] + 1.6, 1.45], [w + 2.0, F2, UP[1] - 2.4, 1.5], [W2 - 2.4, F2, ZW - 2.6, 1.7]]) { lampPost(c, s * x, y, z, 0, q, false, POST); solid(s * x, z, 0.8 * q); }
  }
  line([-(W2 - 0.4), end + 0.5], [W2 - 0.4, end + 0.5], F2, [0, 0]);
}
// The paving of the square goes on under the glass terraces: these low posts keep walkers from slipping in there from the side
function skirts() {
  const g = GATES.find((q) => q.id === 'thai'), run = (xa, za, xb, zb, y0, y1) => { const D = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.ceil(D / 0.9)); for (let i = 0; i <= n; i++) { const [X, Z] = metres(g, xa + ((xb - xa) * i) / n, za + ((zb - za) * i) / n); post(X, Z, 0.7, G + y0 - 2, G + y1 - 1.2); } };
  for (const s of S2) { run(s * (w + 1), z1 + 0.2, s * x1, z1 + 0.2, 0, MID); run(s * x1, z1, s * x1, z2, 0, MID); run(s * (w + 1.4), z2, s * x2, z2, 0, F); run(s * x2, z2, s * x2, UP[1], 0, F); run(s * W1, UP[1], s * W1, ZW, 0, F2); run(s * W1, ZW, s * W2, ZW, 0, F2); run(s * (w + 1.2), UP[1], s * (gx - 3.2), UP[1], F, F2); run(s * (gx + 3.2), UP[1], s * W1, UP[1], F, F2); run(s * (w + 1), z1, s * (w + 1), foot, 0, RISE); }
}

// Trees with white blossom: large ones in basins of glass in front of and beside the first hall, giants behind the main building
function trees(c, solid) { const R = rng(4177);
  for (const s of S2) for (const [x, y, z, q, st, d, r] of [[20.9, 0, 33.4, 2.3, 'mid', 0, 1.9], [22.9, MID, 13.2, 1.9, 'mid', 0.2, 1.35], [12.9, MID, 13.0, 1.15, 'mid', 1.4, 1.0], [23.4, F, 5.55, 2.5, 'giant', 0.1, 1.35], [26.7, F, -14, 2.7, 'giant', 0.4, 1.4]]) { basin(c, s * x, y, z, r, R, { stone: 'gCutB' }); grown(c, 'bloomJas', s * x, y + 0.72, z, q, R, st, s > 0 ? d : Math.PI - d); solid(s * x, z, r + 0.15); if (x > 13) glowAt(c, s * x, y + 1.2, z + r * 0.8, { r: 3.4 * q, k: 0.75, col: [1, 0.86, 0.66], halo: 0 }); }
  treeIsle(c, R, { top: F2 - 0.7, za: end + 0.5, kind: 'bloomJas', flower: 'gBloomW', trees: [[21, 17, 9.2, 'giant'], [38, 14, 7.6, 'giant'], [29, 23, 6.4, 'tall'], [43.5, 9, 4.2, 'mid'], [25, 7.1, 3.4, 'mid']] });
}

function draw(c, solid) { skirts(); dry(); POST = { zone: 'civ', glass: {}, dress: BIRD, lantern: 1.42, lit: () => glowAt(c, 0, -0.75, 0, { r: 13.5, k: 1.55, col: [1, 0.76, 0.46], halo: 3.1, grow: false }) }; c.wear(GLASS, () => {
  trees(c, solid); floodAt(c, 0, F, 0, { r: 31, k: 0.36, col: [1, 0.88, 0.70] }); floodAt(c, 0, F2, HZ, { r: 42, k: 0.42, col: [1, 0.88, 0.70] });
  // a great chandelier in each hall, with smaller ones before and behind it
  chandelier(c, 0, F + 16.6, 0, 2.35, { reach: 8 }); for (const f of S2) chandelier(c, 0, F + 16.9, f * 4.1, 1.05, { rod: 0.4, reach: 7 }); chandelier(c, 0, F2 + 23.0, HZ, 3.7, { rod: 0.42, reach: 7 }); for (const f of S2) for (const s of S2) chandelier(c, s * 5.4, F2 + 20.2, HZ + f * 5.2, 1.5, { rod: 0.9, reach: 7 });

  terrace(c, x1, z1, z2 - 0.3, 0, MID); terrace(c, x2, z2, back, 0, F); stair(c); for (const r of [3.2, 1.7]) c.at(0, F + 0.012, 7.6, 0, 1, () => inlay(c, r)); 
  c.at(0, F, 0, 0, HALL, () => hall(c)); const k = HALL[0]; for (const s of S2) { for (const z of [-4, -1.4, 1.4, 4]) solid(s * 7.6 * k, z * k, 1.3); for (const z of [-1.2, 1.2]) { solid(s * 9.9 * k, z * k, 1.2); solid(s * 14.9 * k, z * k, 1.3); } for (let x = 17; x < 26.6; x += 1.7) solid(s * x * k, 0, 2.3); for (const z of [-2.75, 2.75]) for (const x of [9.75, 15.1]) solid(s * x * k, z * k, 0.9); }
  const h = 1.35, o = { h, gap: 4.6, w: 0.56, tall: 0.34, kind: 'lamp' }, line = (a, b, y, e = [1, 1]) => { rail(c, [a[0], y, a[1]], [b[0], y, b[1]], { ...o, ends: e }); const D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(D / 0.9); for (let i = 0; i <= n; i++) solid(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.35); };
  for (const s of S2) {
    line([s * (w + 1.3), z2 - 0.5], [s * (x2 - 0.4), z2 - 0.5], F); line([s * (x2 - 0.4), z2 - 0.5], [s * (x2 - 0.4), back + 0.5], F, [0, 1]); line([s * (w + 1.3), z1 - 0.5], [s * (x1 - 0.4), z1 - 0.5], MID); line([s * (x1 - 0.4), z1 - 0.5], [s * (x1 - 0.4), z2 + 0.6], MID, [0, 0]);
    // the elephants on their terrace, looking at each other across the stair
    const ex = s * 17.4, ez = 18.2; c.at(ex, MID, ez, 0, 1, () => { slab(c, 11.2, 5.6, 0, 0.5, { out: 0.3 }); slab(c, 11.2, 5.6, 0.5, 2.3); slab(c, 11.2, 5.6, 2.3, 2.8, { out: 0.3 }); for (const x of [-3.6, 0, 3.6]) for (const f of S2) c.at(x, 1.4, f * 2.82, f > 0 ? 0 : Math.PI, 1, () => { lozenge(c, 'gAqua', 0, 0, 0, 0.5, 0.8); for (let q = 0; q < 4; q++) c.add('gGold', leaf(0.42, 0.95, 0.08), Math.sin(q * 1.571) * 0.4, Math.cos(q * 1.571) * 0.5, 0, 0, 1, 0, -q * 1.571); }); c.wear(BEAST, () => c.at(s * 0.7, 2.8, 0, -s * 1.42, 2.75, () => dressedElephant(c))); }); for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) solid(ex + x, ez, 3.2);
    // the naga: its body comes down beside the two lower flights, coils on a golden base at the foot of the stair and rears up with seven heads
    const X = s * (w + 2.6), nx = s * (w + 6.0), nz = foot - 0.6; longBody(c, [[X + s * 0.8, MID + 1.3, z1 - 2.2], [X + s * 0.3, MID + 0.9, z1 + 0.4], [X, MID - 1.5, z1 + 2.6], [X + s * 0.3, MID - 3.1, z1 + 5.0], [X + s * 0.1, 1.5, z1 + 7.2], [X + s * 0.8, 1.25, z1 + 8.8], [nx - s * 0.6, 1.9, nz - 2.4], [nx, 2.5, nz - 0.9]], 0.86);
    c.at(nx, 0, nz, -s * 0.12, 1.06, () => { sevenHeads(c); spouts(c); nagaPond(c); }); for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU; solid(nx + Math.sin(a) * POND.A * 0.98 + s * -0.8, nz + 0.1 + (POND.Z + Math.cos(a) * POND.B * 0.94) * 1.05, 0.75); } c.at(X + s * 0.1, 0, z1 + 4.6, 0, 1, () => slab(c, 2.8, 9.8, 0, 0.5)); for (let z = z1 + 0.6; z < nz - 2; z += 1.2) solid(X, z, 1.5); for (const [dx, r] of [[-2, 2.1], [0, 2.4], [2, 2.1]]) solid(nx + dx, nz, r);
    // lamp posts: glass, golden foot and head, a kinnari of glass who holds out her lantern over the way
    for (const [x, y, z, q] of [[w + 2.2, F, z2 - 2.2, 1.5], [w + 1.9, RISE * 3, FL[2][1] - 1.7, 1.35], [w + 2.4, MID, z1 - 2.8, 1.5], [w + 1.9, RISE, FL[0][1] - 1.6, 1.35], [x1 - 1.8, MID, z1 - 2.0, 1.45], [x2 - 2.0, F, z2 - 2.2, 1.45]]) { lampPost(c, s * x, y, z, y === 0 || x > 20 ? 0 : -s * 0.9, q, false, POST); solid(s * x, z, 0.8 * q); }
  }
  mainHouse(c, solid, line);
}); }
export const thaiGate = (c) => gate(c, 'thai', draw, { foot });
