// The way in: entrance terrace with its crimson lotus, the two stone wardens, and the long lotus bridge with the elephant procession.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, rectPoly, circlePoly, flatPoly, ball } from '../../core/geo.js';
import { stairs, arcade, gemStone } from '../thai.js';
import { bush, pad, lotusFlower, rock } from '../grounds.js';
import { balustrade } from '../balustrade.js';
import { gardenTree } from '../trees.js';
import { urn } from '../palace.js';
import { rng, lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { leaf, flower, standard, pedestal, banner, petal } from './extra.js';
import { serpent, F } from '../h1/figures.js';
import { PLAZA, STEPS, CAUSE, ISLE, COURT, BRIDGES, TAU } from './layout.js';
import { warden, parasol, decal, pearls, drop, lotusLamp, G } from './parts.js';

const SILK = ['silk', 'silkRose', 'silk'];
// a marble balustrade between two points on level ground, with walls you cannot pass, crystal lamps and pearl garlands
export function fence(c, x0, z0, x1, z1, y, { s = 1.5, gap = 6, lamp = 1, garland = false, solid = true, ends = [1, 1], big = 0 } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / gap)), P = Array.from({ length: n + 1 }, (_, k) => [(k / n) * L, (k === 0 && !ends[0]) || (k === n && !ends[1]) ? 0.0001 : 1, false]);
  c.at(x0, y, z0, a, 1, () => { balustrade(c, L, () => 0, 0, P, s); for (let k = 0; k <= n; k++) if (P[k][1] > 0.5 && lamp && k % lamp === 0) crystalLamp(c, P[k][0], 1.33 * s, 0, big || s * 0.95); else if (P[k][1] > 0.5) bud(c, P[k][0], 1.33 * s, 0, s);
    if (garland) for (let k = 0; k < n; k++) for (const f of [-1, 1]) for (let q = 0; q < 2; q++) { const d = L / n / 2, u = (k * 2 + q) * d; pearls(c, [u + 0.3, 1.02 * s, f * 0.34 * s], [u + d - 0.3, 1.02 * s, f * 0.34 * s], 0.42 * s, 13); } });
  if (solid) { const m = Math.ceil(L / 0.8); for (let k = 0; k <= m; k++) post(lerp(x0, x1, k / m), lerp(z0, z1, k / m), 0.45, y - 1, y + 3); }
}
const bud = (c, x, y, z, s) => c.add(G, lathe([[0.2, 0], [0.24, 0.05], [0.1, 0.12], [0.2, 0.24], [0.25, 0.4], [0.2, 0.56], [0.09, 0.72], [0.12, 0.78], [0.05, 0.9], [0.004, 1.2]].map(([a, b]) => [a * s, b * s]), 10), x, y, z);
// lotus bud of rosy crystal with a light inside, on a golden cup
export function crystalLamp(c, x, y, z, s = 1) {
  c.at(x, y, z, 0, s, () => { c.add(G, lathe([[0.2, 0], [0.26, 0.05], [0.1, 0.14], [0.13, 0.22], [0.36, 0.36], [0.38, 0.44], [0.26, 0.46]], 14)); for (let k = 0; k < 6; k++) c.at(0, 0.3, 0, k * 1.047, 1, () => c.add(G, leaf(0.26, 0.34, 0.03, 0.08), 0, 0, 0.32));
    for (const [n, L, t, o, m] of [[7, 0.62, 0.5, 0, 'glassPink'], [6, 0.7, 0.2, 0.5, 'glassPink']]) for (let k = 0; k < n; k++) c.at(0, 0.42, 0, ((k + o) / n) * TAU, 1, () => c.add(m, petal(0.4, L, t))); c.add('lamp', lathe([[0.06, 0.42], [0.17, 0.58], [0.12, 0.84], [0.004, 1.05]], 8, false)); });
}

export function terrace(c, R) {
  const { x: X, z0, z1, y } = PLAZA, cz = (z0 + z1) / 2, D = z1 - z0; c.zone = 'sfront';
  c.add('marble', loft(rectPoly(2 * X, D), [[0.5, -4], [0.5, 0.8], [0.2, 1.4], [0.2, y - 2], [0.5, y - 1.5], [0.5, y - 1.0], [0.3, y - 0.8], [0.3, y - 0.05]], { mode: 'offset' }), 0, 0, cz); c.add(G, loft(rectPoly(2 * X, D), [[0.21, y - 2.2], [0.3, y - 2.1], [0.21, y - 2]], { mode: 'offset' }), 0, 0, cz);
  c.add('floor', loft(rectPoly(2 * X, D), [[0.3, y - 0.05], [0.3, y]], { mode: 'offset', top: true }), 0, 0, cz);
  for (const s of [-1, 1]) c.at(s * (X + 0.2), y - 2.4, cz, (s * Math.PI) / 2, 1, () => arcade(c, D, y + 1, 5, 1.2, 'wallStone'));
  c.zone = 'sinlay'; decal(c, 'medalSouth', 0, y + 0.016, 178, 19, 19); for (const s of [-1, 1]) { decal(c, 'strip', s * 11.4, y + 0.013, cz, D - 1, 1.0, Math.PI / 2, [18, 1]); decal(c, 'strip', s * 17.8, y + 0.013, 195, 12, 1.0, 0, [6, 1]); } decal(c, 'medal', 0, y + 0.016, 164, 4.4, 4.4);
  c.zone = 'sfront'; crystalHeart(c, 0, y, 178);
  // steps down to the bridge
  c.at(0, CAUSE.y, STEPS.z1, Math.PI, 1, () => stairs(c, STEPS.w * 2, y - CAUSE.y, STEPS.z0 - STEPS.z1, { cheek: false }));
  // railings; nagas run along the front edge and rear up on both sides of the steps
  fence(c, X, z0, X, z1, y, { garland: true, gap: 6.6 }); fence(c, -X, z1, -X, z0, y, { garland: true, gap: 6.6 }); fence(c, X, z1, -X, z1, y, { garland: true, gap: 6.5 });
  for (const s of [-1, 1]) {
    fence(c, s > 0 ? 9.6 : -X, z0, s > 0 ? X : -9.6, z0, y, { garland: true, gap: 5.5, ends: s > 0 ? [0, 0] : [0, 0] });
    c.at(s * 9.9, y, z0, 0, 1, () => goldPost(c, 1.7, 2.3)); post(s * 9.9, z0, 1.25, 0, y + 5); 
    c.zone = 'naga'; const b = [[22.5, 2.0, 0], [20.8, 2.75, 0], [19, 2.2, 0], [17, 2.9, 0], [15, 2.25, 0], [13.2, 2.5, 0], [11.6, 3.4, 0.1], [10.4, 3.2, 0.25], [9.5, 3.7, 0.2], [9.25, 5.0, 0], [9.9, 6.2, -0.1], [10.4, 7.2, -0.1], [9.9, 8.2, 0], [8.9, 8.7, 0]].map(([p, q, r]) => [s * p, y + q - 0.35, z0 + r]);
    serpent(c, b, 0.62, 'nagaGreen', 1); c.at(b[13][0] + s * 0.25, b[13][1] - 0.1, b[13][2], -s * 1.35, 1.65, () => F.nagaHead(c)); c.zone = 'sfront';
    // sloping golden-edged parapet beside the steps
    c.at(s * (STEPS.w + 0.35), 0, 0, 0, 1, () => { for (const f of [-1, 1]) c.add('column', flatPoly([[z0, 0], [STEPS.z1 - 0.4, 0], [STEPS.z1 - 0.4, CAUSE.y + 1.1], [z0, y + 1.1]].map(([p, q]) => [-p, q]), 0, f), f * 0.34, 0, 0, Math.PI / 2); c.add('carved', sheet((u, v) => [(v - 0.5) * 0.95, lerp(y + 1.12, CAUSE.y + 1.12, u), lerp(z0, STEPS.z1 - 0.5, u)], 1, 1, { up: [0, 1, 0] })); for (const f of [-1, 1]) { c.add(G, tube([[f * 0.46, y + 1.08, z0], [f * 0.46, CAUSE.y + 1.08, STEPS.z1 - 0.5]], 0.05, 5)); c.add(G, tube([[f * 0.36, y + 0.3, z0], [f * 0.36, CAUSE.y + 0.3, STEPS.z1 - 0.5]], 0.03, 5)); } });
    wall(s > 0 ? STEPS.w : -STEPS.w - 0.9, s > 0 ? STEPS.w + 0.9 : -STEPS.w, STEPS.z1 - 0.6, z0, 0, y + 3);
    // wardens on their pedestals, giant silk banners behind them
    c.zone = 'statue'; c.at(s * 19.6, y, 165, 0, 1, () => { grandPedestal(c, 5.6, 4.4); c.at(0, 4.4, 0, -s * 0.95, 4.7, () => warden(c, s)); }); wall(s * 19.6 - 3.1, s * 19.6 + 3.1, 161.9, 168.1, y - 1, y + 14); c.zone = 'sfront';
    greatBanner(c, s * 23.6, y, 171.4, 15, 3.7, -s * 0.42); post(s * 23.6, 171.4, 1.0, y - 1, y + 9); greatBanner(c, s * 23.2, y, 186, 13, 3.2, -s * 0.8); post(s * 23.2, 186, 1.0, y - 1, y + 9);
    for (const [x, z, k] of [[13.4, 171.6, 1.5], [13.4, 185.5, 1.5]]) { c.at(s * x, y, z, 0, 1, () => goldPost(c, 1.0, 1.7)); crystalLamp(c, s * x, y + 1.78, z, k); post(s * x, z, 0.85, y - 1, y + 4); }
    urn(c, s * 21.4, y, 178, 1.6, R); post(s * 21.4, 178, 1.2, y - 1, y + 3);
    // flame-red blossom leaning in over the terrace
    c.zone = 'grove'; for (const [x, z, k, st, d] of [[22.4, 194.6, 3.1, 'lean', s > 0 ? Math.PI : 0], [15.6, 197, 2.2, 'wide', null]]) { c.add('marble', lathe([[2.05, 0], [2.05, 0.2], [1.85, 0.32], [1.85, 0.6], [2.0, 0.7], [2.0, 0.85], [1.7, 0.85], [1.7, 0.6]], 26), s * x, y, z); c.add('grass', { ...loft(circlePoly(1.75, 18), [[1, 0.62], [1, 0.7]], { top: true }) }, s * x, y, z); gardenTree(c, s * x, y + 0.6, z, k, R, 'pink', { rootR: 0.9, style: st, dir: d }); for (let q = 0; q < 6; q++) bush(c, s * x + Math.cos(q) * 1.5, y + 0.6, z + Math.sin(q) * 1.5, 0.6, R, 'pink'); post(s * x, z, 2.2, y - 1, y + 5); }
  }
}
function crystalHeart(c, x, y, z) { c.at(x, y + 0.02, z, 0, 1, () => { c.add('glassPink', loft(circlePoly(0.62, 8), [[1, 0], [0.7, 0.05], [0.2, 0.09]], { top: true })); }); }
export function goldPost(c, w, h) { c.add('gold', loft(rectPoly(w, w), [[0.18, 0], [0.18, 0.28], [0.05, 0.42], [0, 0.55], [0, h - 0.5], [0.06, h - 0.42], [0.02, h - 0.3], [0.16, h - 0.12], [0.16, h + 0.08]], { mode: 'offset', top: true })); for (let q = 0; q < 4; q++) c.at(0, h * 0.5, 0, (q * Math.PI) / 2, 1, () => { c.add('carved', box(w * 0.62, h * 0.42, 0.03), 0, -h * 0.21, w / 2 + 0.005); flower(c, 0, 0, w / 2 + 0.03, w * 0.13, q % 2 ? 'gemRed' : 'gemPink'); }); }
export function grandPedestal(c, w, h) { // veined marble block with golden mouldings and red panels showing a golden lion
  c.add('marble', loft(rectPoly(w, w), [[0.35, 0], [0.35, 0.4], [0.12, 0.62], [0, 0.8], [0, h - 0.9], [0.2, h - 0.6], [0.2, h - 0.24], [0.08, h]], { mode: 'offset', top: true })); for (const [p, q, r] of [[0.5, 0.62, 0.16], [h - 1.0, h - 0.84, 0.14], [h - 0.3, h - 0.18, 0.24]]) c.add(G, loft(rectPoly(w, w), [[r - 0.16, p], [r, (p + q) / 2 - 0.03], [r, (p + q) / 2 + 0.03], [r - 0.16, q]], { mode: 'offset' }));
  for (let q = 0; q < 4; q++) c.at(0, h * 0.47, w / 2 * 0, (q * Math.PI) / 2, 1, () => c.at(0, 0, w / 2, 0, 1, () => { const a = w * 0.34, b = h * 0.24; c.add('velvet', box(2 * a, 2 * b, 0.05), 0, -b, 0); frame(c, a, b, 0.14, 0.08); lionRelief(c, b * 1.5); for (const s of [-1, 1]) { gemStone(c, 'gemRed', s * w * 0.425, 0, 0.02, 0.14); for (const f of [-1, 1]) c.add(G, leaf(0.3, b * 0.8, 0.06), s * w * 0.425, f * 0.2, 0.01, 0, 1, 0, f > 0 ? 0 : Math.PI); } }));
}
export const frame = (c, a, b, t, d) => { for (const s of [-1, 1]) { c.add(G, box(2 * a + 2 * t, t, d), 0, s > 0 ? b : -b - t, 0.02); c.add(G, box(t, 2 * b, d), s * (a + t / 2), -b, 0.02); } };
function lionRelief(c, s) { // small golden singha in relief, side view
  c.at(0, 0, 0.05, 0, [s, s, s * 0.35], () => { const T = (p, r) => c.add(G, tube(p.map(([x, y]) => [x, y, 0]), r, 6)); T([[-0.3, -0.05], [-0.05, 0.02], [0.18, 0.08], [0.24, 0.2]], [0.11, 0.13, 0.13, 0.1]); T([[0.2, 0.16], [0.28, 0.32], [0.4, 0.33]], [0.1, 0.12, 0.06]); for (const [x, y, dx] of [[-0.32, -0.08, -0.04], [-0.2, -0.1, 0.05], [0.12, 0, 0.0], [0.24, 0, 0.1]]) T([[x, y], [x + dx, -0.24], [x + dx * 0.4, -0.38], [x + dx * 0.4 + 0.07, -0.4]], [0.07, 0.05, 0.04, 0.035]); T([[-0.38, 0], [-0.52, 0.12], [-0.44, 0.28], [-0.52, 0.42]], [0.04, 0.035, 0.03, 0.01]); for (let k = 0; k < 7; k++) c.add(G, leaf(0.12, 0.2, 0.05), 0.2 + Math.cos(k * 0.55 + 1.4) * 0.1, 0.26 + Math.sin(k * 0.55 + 1.4) * 0.1, 0.02, 0, 1, 0, k * 0.55 - 0.17); });
}
export function greatBanner(c, x, y, z, h, w, ry) { // tall silk banner edged with pearls
  standard(c, x, y, z, h, w, ry); c.at(x, y, z, ry, 1, () => { const Y = h - 0.8, H = h * 0.5, tip = w * 0.42; for (const f of [-1, 1]) for (const s of [-1, 1]) { pearls(c, [s * w * 0.5, Y - H, 0.26 + f * 0.1], [0, Y - H - tip, 0.26 + f * 0.1], 0.16, 12); for (let k = 0; k < 9; k++) c.add('pearlBead', ball(0.075, 6), s * (w * 0.5 + 0.02), Y - H * (0.86 + k * 0.02), 0.26 + f * 0.1); } drop(c, 0, Y - H - tip - 0.3, 0.26, 1.3); for (const s of [-1, 1]) drop(c, s * w * 0.5, Y - H, 0.26, 0.9); });
}

// ---------- the bridge over the lotus lake
export function causeway(c, R) {
  const { w, z0, z1, y } = CAUSE, L = z0 - z1, mid = (z0 + z1) / 2; c.zone = 'sbridge';
  c.add('floor', loft(rectPoly(2 * w + 0.6, L + 1), [[0, y - 0.5], [0.1, y - 0.4], [0.1, y - 0.12], [0, y]], { mode: 'offset', top: true }), 0, 0, mid); c.add(G, loft(rectPoly(2 * w + 0.6, L + 1), [[0.1, y - 0.3], [0.14, y - 0.26], [0.1, y - 0.22]], { mode: 'offset' }), 0, 0, mid);
  c.at(0, y - 0.45, mid, Math.PI / 2, 1, () => arcade(c, L, y + 2.5, 16, 2 * w - 0.6, 'wallStone'));
  for (let k = 0; k <= 16; k++) for (const s of [-1, 1]) c.at(s * (w + 0.1), 0, z0 - (k * L) / 16, 0, 1, () => { c.add('marble', loft(circlePoly(1.0, 10), [[1.2, -2], [1.2, 0.5], [0.9, 0.9], [0.9, y - 1.1], [1.25, y - 0.7], [1.25, y - 0.45]], { top: true })); c.add(G, lathe([[0.9, y - 1.2], [1.0, y - 1.1], [0.95, y - 1]], 14)); });
  c.zone = 'sinlay'; for (const s of [-1, 1]) decal(c, 'strip', s * (w - 1.5), y + 0.013, mid, L, 0.9, Math.PI / 2, [66, 1]); for (let k = 0; k < 11; k++) { const z = 147.4 - k * 10.6; decal(c, 'medalSouth', 0, y + 0.017, z, 4.6, 4.6); for (const d of [-3.4, 3.4]) { decal(c, 'medal', 0, y + 0.017, z + d, 1.5, 1.5); } }
  c.add('goldInlay', sheet((u, v) => [(v - 0.5) * 0.09, y + 0.012, lerp(z0 - 0.4, z1, u)], 40, 1, { up: [0, 1, 0] }));
  c.zone = 'sbridge';
  // railings open where the side bridges begin
  for (const s of [-1, 1]) { const open = BRIDGES.filter((b) => Math.abs(b.ax - s * (w - 0.6)) < 0.1).map((b) => [b.az, b.w]).sort((a, b) => b[0] - a[0]); let z = z0 - 0.6; for (const [oz, ow] of [...open, [z1 + 1.6, 0]]) { fence(c, s * (w - 0.35), z, s * (w - 0.35), oz + ow + 0.2, y, { gap: 6.4, garland: z > 140 || z > 120 }); z = oz - ow - 0.2; }
    for (let k = 0; k < 9; k++) { const zz = 146 - k * 12.6; if (open.some(([oz, ow]) => Math.abs(oz - zz) < ow + 1.6)) continue; c.at(s * (w + 0.95), y - 0.4, zz, 0, 1, () => c.add('marble', loft(rectPoly(1.8, 1.8), [[-0.5, -1.4], [0, -0.5], [0.05, 0.1], [0.05, 0.36]], { mode: 'offset', top: true }))); standard(c, s * (w + 0.95), y, zz, 9.4, 2.1); } }
  procession(c, R);
}
function person(c, x, y, z, a, m, s = 1.12) { c.at(x, y, z, a, s, () => F.standing(c, m)); post(x, z, 0.45, y - 1, y + 2); }
function procession(c, R) {
  const y = CAUSE.y; c.zone = 'folk';
  for (let k = 0; k < 5; k++) { const z = 137 - k * 19.5, x = -4.4 + (k % 2) * 0.3; c.at(x, y, z, 0.03 * (k % 3 - 1), 1.3, () => dressedElephant(c)); wall(x - 1.35, x + 1.35, z - 2.4, z + 3.9, y - 1, y + 5);
    person(c, x - 2.35, y, z + 1.6, 0.1, 'silk'); person(c, x + 2.3, y, z + 2.6, -0.12, 'silkRed'); person(c, x + 2.2, y, z - 3.4, 0.05, 'silk'); c.at(x + 2.2, y, z - 2.95, 0, 1, () => parasol(c, 4.7, 1.9, { y0: 0.9 })); person(c, x - 2.0, y, z - 4.6, 0, 'silkRed'); if (k % 2) c.at(x - 2.0, y, z - 4.15, 0, 1, () => parasol(c, 3.4, 1.1, { y0: 0.9, tiers: 1 })); }
  for (let k = 0; k < 17; k++) { const z = 149 - k * 6.7 + R() * 2, x = 3.4 + (k % 3) * 1.35 + R() * 0.5, back = k % 4 !== 1; person(c, x, y, z, (back ? Math.PI : 0) + (R() - 0.5) * 0.3, SILK[k % 3], 1.1 + R() * 0.06); if (k % 5 === 2) { person(c, x + 1.1, y, z - 0.7, back ? Math.PI : 0, 'silkRed'); c.at(x + 1.1, y, z - 0.7 + (back ? -0.42 : 0.42), 0, 1, () => parasol(c, 2.7, 1.05, { y0: 0.9, tiers: 1 })); } }
  // travellers on the terrace; one trails a long veil
  const Y = PLAZA.y; person(c, -7.2, Y, 171.5, 2.7, 'silk', 1.15); c.at(-7.2, Y, 171.5, 2.7, 1.15, () => veil(c)); for (const [x, z, a, m] of [[-5.2, 166.4, 3.0, 'silkRed'], [6.4, 168.2, -2.9, 'silk'], [7.7, 167.5, -2.9, 'silk'], [16.2, 189, -1.4, 'silkRose'], [16.4, 187.6, -1.8, 'silkRed'], [-16.8, 190, 1.2, 'silk']]) person(c, x, Y, z, a, m);
}
const veil = (c) => { for (const s of [-1, 1]) c.add('silk', sheet((u, v) => { const t = v; return [s * (0.16 + 0.34 * t * t + (u - 0.5) * (0.14 + 0.5 * t)), 1.25 - 1.18 * Math.min(1, t * 1.25) + 0.03 * Math.sin(u * 9 + t * 5), -0.14 - 0.1 * t - 1.9 * Math.pow(t, 1.8) + 0.05 * Math.sin(u * 8)]; }, 7, 12, { up: [0, 0.3, -1] })); };
export function dressedElephant(c) { // the white elephant under a long red saddlecloth with golden lotus and fringe
  F.elephant(c); const rug = (g, m, z0, z1, y0) => c.add(m, sheet((u, v) => { const a = lerp(-1.95, 1.95, u), z = lerp(z0, z1, v), r = 1 - 0.1 * Math.abs(v - 0.5) * 2, down = Math.max(0, Math.abs(a) - 1.45); return [Math.sin(Math.min(Math.abs(a), 1.57)) * Math.sign(a) * (0.98 + g) * r + 0, 1.98 + Math.cos(Math.min(Math.abs(a), 1.57)) * (0.92 + g) * r - (down > 0 ? down * 1.9 : 0) - y0, z]; }, 22, 4, { up: [0, 1, 0], uv: (u, v) => [u * 2, v * 2] }));
  rug(0.07, 'velvet', -1.05, 0.72, 0); for (const [a, b] of [[-1.13, -1.0], [0.66, 0.79]]) rug(0.095, G, a, b, 0);
  for (const s of [-1, 1]) { c.add(G, box(0.06, 0.1, 1.9), s * 1.08, 1.0, -0.16); for (let k = 0; k < 9; k++) c.add(G, leaf(0.2, 0.3, 0.03), s * 1.09, 1.03, -1.05 + k * 0.22, Math.PI / 2, 1, 0, Math.PI); c.at(s * 1.09, 1.75, -0.16, (s * Math.PI) / 2, 1, () => { flower(c, 0, 0, 0, 0.17, 'gemRed'); for (const f of [0, 1, 2, 3]) c.add(G, leaf(0.2, 0.42, 0.03), 0, 0, 0, 0, 1, 0, f * 1.571 + 0.785); }); }
}
// lotus, islets and rocks in the lake
export function lake(c, R) {
  c.zone = 'lotus'; const P = [], bad = (x, z, r) => Math.abs(x) < CAUSE.w + 2.5 + r && z > 0 || Math.hypot(x, z) < COURT.r + 4 + r || (Math.abs(x) < PLAZA.x + 2 && z > 150) || Object.values(ISLE).some((I) => Math.hypot(x - I.x, z - I.z) < I.r * 1.2 + 3 + r) || P.some(([a, b, q]) => Math.hypot(a - x, b - z) < (q + r) * 0.85) || BRIDGES.some((b) => { const u = (x - b.ax) * b.dx + (z - b.az) * b.dz, v = (x - b.ax) * b.dz - (z - b.az) * b.dx; return u > 0 && u < b.len && Math.abs(v) < b.w + 1; });
  for (let k = 0, t = 0; k < 230 && t < 9000; t++) { const near = k < 150, s = t % 2 ? 1 : -1, x = s * (12 + R() * (near ? 40 : 130)), z = near ? 40 + R() * 130 : -30 + R() * 230, r = 0.7 + R() * 1.4; if (bad(x, z, r)) continue; k++; P.push([x, z, r]); pad(c, x, 0.03, z, r, R); if (k % 3 !== 1) lotusFlower(c, x + r * 0.6, 0, z + r * 0.6, 1.9 + R() * 1.5, R, 0.3 + R() * 0.7); }
  c.zone = 'grove'; for (const [x, z, k] of [[30, 142, 5.5], [-33, 146, 6], [-24, 78, 6.5], [27, 92, 5.5], [-47, 72, 4.5], [44, 44, 5], [-40, 158, 5], [42, 160, 6.5], [-24, 126, 3.6], [23, 118, 3.4]]) { for (let q = 0; q < 6; q++) { const a = q * 1.05 + k; rock(c, x + Math.cos(a) * k * 0.8, 0.1, z + Math.sin(a) * k * 0.8, 1.2 + R() * 1.1, q + k * 9, 0.7); } c.add('grass', { ...loft(circlePoly(k, 16), [[1.05, -0.6], [0.9, 0.5], [0.5, 0.95]], { top: true }) }, x, 0, z); gardenTree(c, x, 0.6, z, k * 0.42, R, 'pink', { rootR: 1, style: k > 5 ? 'wide' : 'mid' }); if (k > 5) gardenTree(c, x + k * 0.5, 0.4, z - k * 0.4, k * 0.26, R, 'leaf', { rootR: 1, style: 'tall' }); for (let q = 0; q < 7; q++) bush(c, x + Math.cos(q * 0.9) * k * 0.7, 0.4, z + Math.sin(q * 0.9) * k * 0.7, 0.7 + R() * 0.6, R, q % 3 ? 'pink' : 'leaf'); }
}
export { person };
