// The main vimana: a glass palace of four storeys. A colonnade and tall panes below, a crystal core with roofs on four sides above,
// a third and fourth storey, and the great spire. Inside: the hall of King Sunimmita, two stairs and a gallery with balconies.
import { box, loft, lathe, tube, sheet, cutWall, flatPoly, rectPoly, redentPoly, circlePoly } from '../../core/geo.js';
import { stairs } from '../thai.js';
import { chandelier } from '../palace.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { king, risingNaga } from '../h1/figures.js';
import { vihara, pavilions, viharaSolids } from './vihara.js';
import { BEAST } from './skins.js';
import { petalGeo } from '../palace.js';
import { crystalLotus } from './court.js';
import { PAL, T2, TAU, MAP } from './layout.js';
import { G, decal, pearls, person, crystals, lotusLight, lotusOf, glassColumn, bay, cornice, railTo, lozenge, archPts, archTrim, gable, gemStone, windowBay, spireOf, prasat, bedRing, flowerBowl, leaf, slab, diamondOf } from './parts.js';

const { F1, F2, W, D, S, core: K, x: PX, y: PY, z: PZ } = PAL, H1 = F2 - F1;
const four = (c, fn) => { for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => fn(q)); }, w5 = (x0, x1, z0, z1, y0, y1) => wall(PX + Math.min(x0, x1), PX + Math.max(x0, x1), PZ + Math.min(z0, z1), PZ + Math.max(z0, z1), PY + y0, PY + y1);
// A run of tall glass bays between columns, along x from x0 to x1 facing +z; standing on y=0 of the current frame
function glassWall(c, x0, x1, h, n, { r = 0.5, lit = 'glassPane', gem = 'emerald', ends = [1, 1], open = -1 } = {}) {
  const w = (x1 - x0) / n; for (let k = 0; k <= n; k++) if ((k > 0 || ends[0]) && (k < n || ends[1])) c.at(x0 + k * w, 0, 0, 0, 1, () => glassColumn(c, h, r));
  for (let k = 0; k < n; k++) c.at(x0 + (k + 0.5) * w, 0, 0, 0, 1, () => { const a = w - 2 * r - 0.5, A = archPts(0, a, h * 0.56, h * 0.88, 'cusp'); c.add('crystalWall', cutWall([[-w / 2, h * 0.56], ...A, [w / 2, h * 0.56], [w / 2, h], [-w / 2, h]], [], 0.3)); bay(c, a, h * 0.88, { lit: k === open ? null : lit, s: 0.5, gem: k % 2 ? 'gemAzure' : gem }); });
}
// The four walls of the hall: panes between glass columns; doors in the middle of the front and of both sides
function hallWalls(c) {
  c.zone = 'palace'; c.at(0, F1, D, 0, 1, () => { for (const s of [-1, 1]) glassWall(c, s > 0 ? 5 : -W, s > 0 ? W : -5, H1 - 1, 4); }); c.at(0, F1, -D, Math.PI, 1, () => glassWall(c, -W, W, H1 - 1, 9, { ends: [0, 0] })); for (const s of [-1, 1]) c.at(s * W, F1, 0, (s * Math.PI) / 2, 1, () => glassWall(c, -D, D, H1 - 1, 9, { ends: [0, 0], open: 4 }));
  c.at(0, F1, D + 0.2, 0, 1, () => { const A = archPts(0, 8.6, 5.4, 10.4, 'cusp'); c.add('crystalWall', cutWall([[-5.2, 0], [5.2, 0], [5.2, 11], [-5.2, 11]], [[[4.3, 0.01], [-4.3, 0.01], ...A]], 0.9)); archTrim(c, A, 1.0, 0.5, 'emerald'); for (const s of [-1, 1]) { c.add(G, box(0.09, 5.4, 1.0), s * 4.3, 0, 0); for (let k = 0; k < 4; k++) for (const f of [0, 1]) c.at(0, 0, 0, f * Math.PI, 1, () => diamondOf(c, k % 2 ? 'gemAzure' : 'emerald', s * 4.75, 1 + k * 1.4, 0.46, 0.17, 0.28)); } });
  // storey 2: the crystal core round the dome, with windows into the hall
  c.zone = 'palace2'; const h2 = 10.4; for (let q = 0; q < 4; q++) c.at(0, F2, 0, (q * Math.PI) / 2, 1, () => c.at(0, 0, K, 0, 1, () => { const ds = 11.9, hole = (x, w, h0, h1) => [[x + w / 2, 0.01], [x - w / 2, 0.01], ...archPts(x, w, h0, h1, 'cusp')], doors = q ? [] : [-ds, ds], wins = [[0, 8, 8.6], [-7.6, 4, 7.6], [7.6, 4, 7.6], ...(q % 2 ? [[-13.2, 4, 7.6], [13.2, 4, 7.6]] : [])]; c.add('crystalWall', cutWall([[-K, 0], [K, 0], [K, h2], [-K, h2]], [...wins.map(([x, w, h]) => hole(x, w, 5, h)), ...doors.map((x) => hole(x, 2.1, 3, 4.6))], 0.6)); for (const [x, w, h] of wins) c.at(x, 0, 0.1, 0, 1, () => bay(c, w, h, { s: 0.55, gem: x ? 'gemAzure' : 'emerald' })); for (const x of doors) c.at(x, 0, 0, 0, 1, () => archTrim(c, archPts(0, 2.1, 3, 4.6, 'cusp'), 0.4, 0.32, 'gemAzure')); }));
}
// Colossal crystal column: a lotus of clear petals at its foot and at its head, golden collars set with emerald and sapphire
function great(c, x, z, h, r) {
  c.at(x, F1, z, 0, 1, () => { const O = circlePoly(1, 12); c.add('opalStone', loft(O, [[r * 1.7, 0], [r * 1.7, 0.4], [r * 1.5, 0.6], [r * 1.5, 1.5], [r * 1.62, 1.7]], { top: true })); c.add('gold', lathe([[r * 1.64, 1.55], [r * 1.72, 1.7], [r * 1.4, 1.95], [r * 1.44, 2.3], [r * 1.05, 2.5]], 28)); c.add('columnCrystal', loft(O, [[r, 2.1], [r * 0.93, h - 2.4]]));
    for (const [y, L, t, up] of [[2.2, 1.7, 0.16, 1], [h - 2.5, 2.3, 0.5, 1]]) for (let k = 0; k < 10; k++) c.at(0, y, 0, ((k + 0.5) / 10) * TAU, 1, () => { c.at(0, 0, r * (up ? 0.92 : 1), 0, 1, () => { c.add('glassLilac', petalGeo(r * 0.86, L, t, null, null, 3, 6)); c.add(G, leaf(r * 0.5, L * 0.5, 0.06, 0.1), 0, -0.05, 0.06, 0, 1, t * 0.5); }); });
    c.add('gold', lathe([[r * 0.95, h - 3.8], [r * 1.12, h - 3.6], [r * 1.02, h - 3.2], [r * 1.16, h - 2.7], [r * 1.3, h - 2.5], [r * 0.95, h - 2.3]], 28)); for (let k = 0; k < 6; k++) c.at(0, 0, 0, (k / 6) * TAU, 1, () => { gemStone(c, k % 2 ? 'gemAzure' : 'emerald', 0, h - 3.2, r * 1.03, 0.2); gemStone(c, k % 2 ? 'emerald' : 'gemAzure', 0, 1.05, r * 1.5, 0.22); }); c.add('opalStone', loft(O, [[r * 1.5, h - 0.35], [r * 1.66, h - 0.1], [r * 1.66, h + 0.1]], { top: true })); });
}
const rib = (c, pts, r = 0.16) => c.add('gold', tube(pts, r, 7));
function hall(c, R) {
  const H = H1 - 0.5, top = F2 + 10.2, tall = top - F1 - 4.4; c.zone = 'palin'; c.add('floorGlass', loft(rectPoly(2 * W - 0.6, 2 * D - 0.6), [[0, F1 + 0.01], [0, F1 + 0.02]], { mode: 'offset', top: true }));
  // floor of storey 2 round the open nave, with a jewelled ceiling below it
  for (const [x0, x1, z0, z1] of [[K, W, -D, D], [-W, -K, -D, D], [-K, K, -D, -K], [-K, K, 11, D]]) { const P = rectPoly(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; c.add('floorGlass', loft(P, [[0, F2 - 0.04], [0, F2]], { mode: 'offset', top: true }), x, 0, z); c.add('opalStone', loft(P, [[0, F2 - 0.45], [0, F2 - 0.03]], { mode: 'offset' }), x, 0, z); c.add('laceGem', sheet((u, v) => [x0 + (x1 - x0) * u, F2 - 0.46, z0 + (z1 - z0) * v], 1, 1, { up: [0, -1, 0], uv: (u, v) => [u * (x1 - x0), v * (z1 - z0)] })); }
  const ZC = [-13.6, -4.4, 4.8]; for (const s of [-1, 1]) for (const z of ZC) { great(c, s * 11.9, z, tall, 0.95); post(PX + s * 11.9, PZ + z, 1.7, PY + 1, PY + F2 - 0.6); }
  for (const s of [-1, 1]) { for (const z of [-17, -10.2, -3.4, 3.4, 10.2, 17]) { c.at(s * K, F1, z, 0, 1, () => glassColumn(c, H, 0.62, 20)); post(PX + s * K, PZ + z, 1.05, PY + 1, PY + F2 - 0.6); } c.at(s * 6.4, F1, 11.4, 0, 1, () => glassColumn(c, H, 0.62, 20)); post(PX + s * 6.4, PZ + 11.4, 1.05, PY + 1, PY + F2 - 0.6);
    for (const z of [-13.6, -6.8, 0, 6.8, 13.6]) c.at(s * K, F1, z, Math.PI / 2, 1, () => { bay(c, 5.2, H - 0.7, { lit: null, bars: false, s: 0.6, gem: 'gemAzure' }); for (const q of [-1, 1]) pearls(c, [q * 2.4, H - 3, -s * 0.4], [0, H - 1.1, -s * 0.4], 0.9, 16); }); }
  // golden ribs from column to column and up into the dome
  const y1 = F1 + tall, YD = F2 + 9.4, RD = 13.4, dome = (a, t) => [Math.sin(a) * RD * Math.cos(t), YD + 8.4 * Math.sin(t), Math.cos(a) * RD * Math.cos(t)]; for (const s of [-1, 1]) { for (let k = 0; k < 2; k++) { const a = ZC[k], b = ZC[k + 1]; rib(c, Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [s * 11.9, y1 + 4 * Math.pow(Math.sin(Math.PI * t), 0.75), lerp(a, b, t)]; }), 0.2); } for (const z of ZC) rib(c, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [s * lerp(11.9, K - 0.4, t), y1 + 4 * Math.pow(t, 0.55), z]; })); for (const z of [-13.6, 4.8]) rib(c, Array.from({ length: 9 }, (_, i) => { const t = i / 8, q = z < 0 ? -1 : 1; return [s * lerp(11.9, 9.4, t), y1 + 4.4 * Math.sin((t * Math.PI) / 2), z + q * t * 0.4]; })); }
  // ceiling with a round opening, and the glass dome with its lotus
  { const n = 64, sq = (a) => { const X = Math.sin(a), Z = Math.cos(a), q = K / Math.max(Math.abs(X), Math.abs(Z)); return [X * q, Z * q]; }; c.add('laceGem', sheet((u, v) => { const a = u * TAU, [X, Z] = sq(a); return [lerp(Math.sin(a) * RD, X, v), YD + 0.02, lerp(Math.cos(a) * RD, Z, v)]; }, n, 1, { up: [0, -1, 0], uv: (u, v) => [u * 84, v * 5] })); c.add('domeGlass', sheet((u, v) => dome(u * TAU, v * 1.5), n, 12, { up: [0, -1, 0] })); }
  for (const t of [0, 0.34, 0.72, 1.12]) c.add('gold', tube(Array.from({ length: 49 }, (_, k) => { const p = dome((k / 48) * TAU, t); return [p[0], p[1] - 0.05, p[2]]; }), t ? 0.13 : 0.34, 6)); for (let k = 0; k < 16; k++) rib(c, Array.from({ length: 12 }, (_, i) => { const p = dome((k / 16) * TAU, (i / 11) * 1.12); return [p[0] * 0.995, p[1] - 0.08, p[2] * 0.995]; }), 0.1);
  for (const [n, t0, t1, w, o] of [[16, 0.36, 0.96, 0.15, 0.5], [8, 0.76, 1.4, 0.3, 0]]) for (let k = 0; k < n; k++) { const a = ((k + o) / n) * TAU; for (const s of [-1, 1]) rib(c, Array.from({ length: 10 }, (_, i) => { const t = i / 9, p = dome(a + s * w * Math.sin(Math.PI * Math.pow(t, 0.8)), lerp(t1, t0, t)); return [p[0], p[1] - 0.1, p[2]]; }), 0.075); }
  c.at(0, YD + 7.9, 0, 0, 1, () => { c.at(0, 0, 0, 0, [1, -1, 1], () => crystalLotus(c, 1.7)); for (const [y, r] of [[-2.6, 0.5], [-3.6, 0.34], [-4.4, 0.2]]) c.add('diamond', lathe([[0.01, -r * 1.5], [r, 0], [0.01, r]], 8), 0, y, 0); c.add(G, tube([[0, 0, 0], [0, -4.4, 0]], 0.04, 5)); });
  // two stairs to the gallery over the entrance
  for (const s of [-1, 1]) { c.at(s * 14.9, F1, -8, Math.PI, 1, () => stairs(c, 3, H1, 19, { cheek: false })); for (const x of [13.4, 16.4]) { for (const f of [-1, 1]) c.add('crystalWall', flatPoly([[-11, 0], [8, 0], [8, 0.05], [-11, H1 - 0.05]], 0, f), s * x, F1, 0, Math.PI / 2); railTo(c, [s * x, F1, -8], [s * x, F2, 11], { s: 1.0, gap: 4.6, solid: false }); w5(s * x - 0.2, s * x + 0.2, -8.2, 11, F1 - 1, F2 + 0.6); } post(PX + s * 13.4, PZ + 11.1, 0.4, PY + F2 - 1, PY + F2 + 3); w5(s * 16.4, s * K, 10.6, 11.2, F2 - 0.4, F2 + 3); }
  railTo(c, [-13.2, F2, 11.15], [13.2, F2, 11.15], { s: 1.0, gap: 4.4 }); w5(-13.4, 13.4, 10.8, 11.4, F2 - 0.4, F2 + 3); for (const s of [-1, 1]) for (const z of [-20, -5, 5, 20]) chandelier(c, s * 21.6, F2 - 0.5, z, 2.8, 0.95);
  // floor: a golden road to the shrine with a lotus of violet glass
  c.zone = 'palinlay'; for (const s of [-1, 1]) { decal(c, 'stripGem', s * 5.4, F1 + 0.034, 10.6, 28, 0.9, Math.PI / 2, [15, 1]); for (const d of [4.85, 5.95]) c.add('goldInlay', box(0.12, 0.012, 28), s * d, F1 + 0.024, 10.6); } decal(c, 'medalGem', 0, F1 + 0.036, 3.4, 8.4, 8.4); decal(c, 'medalGem', 0, F1 + 0.036, 17.6, 7, 7); for (const s of [-1, 1]) for (const z of [-9, 9]) decal(c, 'medalGem', s * 21.6, F1 + 0.036, z, 6, 6);
  shrine(c, R);
  c.zone = 'folk'; for (const [x, z, a, m] of [[-7.4, 1.4, 2.6, 'silkLilac'], [7.2, 0.8, 3.7, 'silkGold'], [21, 8, 0.6, 'silkSky'], [-22, 7, -0.5, 'silkLilac'], [-20.6, 7.6, 2.2, 'silkGold'], [20, -12, 1.2, 'silkLilac']]) person(c, x, F1, z, a, m, 1.13); person(c, -4, F2, 13.2, 3.4, 'silkLilac', 1.13);
}
// At the end of the hall: a glass palace within the palace, on a stair guarded by nagas, where King Sunimmita sits in a crystal lotus
function shrine(c, R) {
  c.zone = 'palin'; const h = 8.4; c.add('opalStone', box(18.4, S - F1, 9.4), 0, F1, -13.1); c.add('floorGold', loft(rectPoly(18.4, 9.4), [[0, S - 0.02], [0, S]], { mode: 'offset', top: true }), 0, 0, -13.1); c.add('gold', loft(rectPoly(18.4, 9.4), [[0.01, S - 0.35], [0.12, S - 0.25], [0.01, S - 0.12]], { mode: 'offset' }), 0, 0, -13.1); c.at(0, F1, -3.4, 0, 1, () => stairs(c, 12, S - F1, 5.05, { cheek: false }));
  c.at(0, S, -12, 0, 1, () => { for (const s of [-1, 1]) { for (const [x, z] of [[3.4, 0], [6.4, 0], [8.4, -1.4]]) c.at(s * x, 0, z, 0, 1, () => glassColumn(c, h, x < 4 ? 0.5 : 0.42, 18)); c.at(s * 4.9, 0, 0, 0, 1, () => bay(c, 2.0, h - 1, { s: 0.4, gem: 'gemRose' })); }
    c.add('gold', loft(rectPoly(14.6, 1.1), [[0, h - 0.1], [0.1, h + 0.1], [0.1, h + 0.5], [0.3, h + 0.8]], { mode: 'offset', top: true, bottom: true })); c.at(0, 0, 0.1, 0, 1, () => { const A = archPts(0, 5.6, 4.4, h - 0.5, 'cusp'); archTrim(c, A, 0.75, 0.3, 'emerald'); }); c.add('glowGem', flatPoly([[-8.4, 0], [8.4, 0], [8.4, h], [-8.4, h]], 0), 0, 0, -4.7);
    c.at(0, h + 0.5, 0, 0, 1, () => { gable(c, { w: 10.4, h: 6.6, z0: -4.6, z1: 1.5, n: 2, step: 1.1, back: false, s: 0.56, cv: 0.62, tear: false, soffit: false }); for (const s of [-1, 1]) c.at(s * 5.4, -0.5, -1.2, 0, 1, () => gable(c, { w: 7.4, h: 4.2, z0: -3, z1: 1.2, n: 1, step: 1, back: false, s: 0.42, cv: 0.62, lod: 1, soffit: false })); }); });
  for (const s of [-1, 1]) { c.at(s * 7.9, F1, -4.6, -s * 0.2, 1, () => c.wear(BEAST, () => risingNaga(c, 0.62, 0.55))); w5(s * 6.2, s * 9.6, -8.6, -2.2, F1 - 1, F1 + 5); w5(s * 6.2, s * 9.2, -8.8, -8.1, S - 1, S + 3); lotusLight(c, s * 6.6, F1, -1.4, 0.95, 1.4, false); post(PX + s * 6.6, PZ - 1.4, 0.7, PY + 1, PY + 6); w5(s * 8.8, s * 11, -K, -8.4, F1 - 1, S + 4); w5(s * 2.9, s * 9, -12.6, -11.4, S - 1, S + 5); lotusLight(c, s * 7.8, S, -9.6, 0.7, 1.0, false); post(PX + s * 7.8, PZ - 9.6, 0.6, PY + S - 1, PY + S + 4); }
  c.at(0, S, -14.4, 0, 1, () => { c.add('gold', lathe([[2.5, 0], [2.5, 0.2], [2.1, 0.35], [2.1, 0.6], [2.4, 0.8]], 36)); c.at(0, 0.8, 0, 0, 1, () => crystalLotus(c, 2.0, [[12, 1.0, 1.2, 0], [12, 0.96, 0.86, 0.5], [10, 0.8, 0.56, 0]])); c.add('silkViolet', loft(circlePoly(1.2, 28), [[1, 1.0], [1.04, 1.9], [0.9, 2.05]], { top: true })); c.at(0, 2.0, 0.1, 0, 2.0, () => king(c, 'light')); c.at(0, 4.0, -1.0, 0, 1, () => { c.add('haloLight', lathe([[1.85, -0.04], [1.96, 0], [1.85, 0.04]], 48), 0, 0, 0, 0, 1, Math.PI / 2); for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; c.add(k % 2 ? G : 'diamond', leaf(0.34, k % 2 ? 1.0 : 0.7, 0.08), Math.sin(a) * 2.1, Math.cos(a) * 2.1, 0, 0, 1, 0, -a); } }); });
  w5(-2.9, 2.9, -K, -11.9, S - 1, S + 6);
}
// The rooms are drawn round the middle of the palace, so everything solid they set down has to move there as well
export function palace(c, R) { const S = MAP.solids, n = S.length; c.at(PX, PY, PZ, 0, 1, () => { hallWalls(c); hall(c, R); vihara(c, R); }); for (const q of S.slice(n)) { q.y0 += PY; q.y1 += PY; if (q.k) { q.x0 += PX; q.x1 += PX; q.z0 += PZ; q.z1 += PZ; } else { q.x += PX; q.z += PZ; } } viharaSolids(); pavilions(c); }

// Beds of pale blossom and two more vimanas on the terrace round the vihara
export function courtyard(c, R) {
  for (const s of [-1, 1]) { c.zone = 'side'; c.at(s * 61, PY, -98, 0, 1, () => prasat(c, 10, { base: 1.8, floors: 3, lod: 0, top: 2.8 })); wall(s * 61 - 7.2, s * 61 + 7.2, -105.2, -90.8, PY - 1, PY + 20);
    const x = s * 63, z = -82, r = 4.8; bedRing(c, { x, y: PY, z, r: r + 0.6 }, 0, TAU - 0.001, 0.4, r, R, { trees: 2, size: 3.2, kinds: ['bloomRose', 'bloomMist'], bushes: 12, solid: true }); post(x, z, r - 0.1, PY - 1, PY + 5); }
}
