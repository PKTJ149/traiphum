// The round court at the end of the bridge: a three-tiered fountain under a giant lotus of white and gold.
import { box, loft, lathe, tube, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { arcade } from '../thai.js';
import { petalGeo } from '../palace.js';
import { lotusFlower, pad } from '../grounds.js';
import { post } from '../../core/map.js';
import { leaf, flower, standard } from './extra.js';
import { COURT, APRON, FOUNT, BASINS, TIERS, CAUSE, TAU, gapsOf } from './layout.js';
import { decal, decalRound, ringPosts, lotusLamp, pearls, parasol, G } from './parts.js';
import { fence, crystalLamp, goldPost, person } from './front.js';

const CREAM = [1, 0.93, 0.82], WHITE = [1, 0.985, 0.96], GOLD = [1, 0.74, 0.34], ROSE = [1, 0.8, 0.8];
// a great open lotus: rings of white petals with golden hearts. s: about half its width
export function giantLotus(c, s, { glow = true } = {}) {
  c.add('gold', lathe([[0.1, -0.5], [0.34, -0.42], [0.2, -0.28], [0.3, -0.12], [0.62, 0.02], [0.66, 0.1], [0.4, 0.14]].map(([a, b]) => [a * s, b * s]), 28));
  for (const [n, L, t, o, w, a, b] of [[14, 1.06, 1.3, 0, 0.5, GOLD, WHITE], [14, 1.08, 1.0, 0.5, 0.5, GOLD, WHITE], [12, 1.04, 0.72, 0, 0.48, GOLD, WHITE], [10, 0.98, 0.46, 0.5, 0.44, GOLD, CREAM], [8, 0.86, 0.22, 0, 0.38, GOLD, ROSE], [6, 0.72, 0.06, 0.5, 0.32, GOLD, CREAM]])
    for (let k = 0; k < n; k++) c.at(0, 0.06 * s, 0, ((k + o) / n) * TAU, 1, () => { c.at(0, 0, 0.12 * s, 0, 1, () => { c.add('lotusWhite', petalGeo(w * s, L * s, t, a, b, 6, 9)); }); if (t > 0.9) c.add(G, leaf(w * s * 0.5, L * s * 0.45, 0.05 * s, 0.1 * s), 0, 0, 0.34 * s, 0, 1, 1.0 + (t - 1) * 0.7); });
  if (glow) { c.add('lamp', ball(0.2 * s, 16, 1.25), 0, 0.42 * s, 0); for (let k = 0; k < 16; k++) c.at(0, 0.24 * s, 0, (k / 16) * TAU, 1, () => c.add(G, tube([[0, 0, 0.12 * s], [0, 0.2 * s, 0.2 * s], [0, 0.4 * s, 0.22 * s]], 0.012 * s, 4))); }
}
function bowl(c, r, y, y0) { // one tier: carved stem, lotus-petal bowl, golden lip and its own water
  const S = r / 9; c.add('marble', lathe([[r * 0.42, y0 - 0.4], [r * 0.4, y0 + 0.2], [r * 0.36, y - 1.1], [r * 0.6, y - 0.8], [r * 0.86, y - 0.45], [r * 0.97, y - 0.12], [r, y - 0.02], [r, y + 0.1], [r - 0.45, y + 0.12], [r - 0.55, y - 0.15]], 72));
  c.add(G, lathe([[r * 0.985, y - 0.12], [r + 0.07, y - 0.04], [r + 0.07, y + 0.06], [r - 0.02, y + 0.13]], 72)); c.add('water', loft(circlePoly(r - 0.5, 56), [[1, y + 0.02], [1, y + 0.03]], { top: true }));
  const n = Math.round(r * 3.4); for (let k = 0; k < n; k++) c.at(0, y - 1.02, 0, (k / n) * TAU, 1, () => { c.add('marble', leaf((TAU * r * 0.95) / n * 1.1, 0.95, 0.14, 0.22), 0, 0, r * 0.62 + 0.55 * S, 0, 1, 0.9); if (k % 2 === 0) flower(c, 0, 0.62, r * 0.985, 0.17, k % 4 ? 'gemRed' : 'gemPink'); });
}
export function fountain(c) {
  const y = COURT.y, r = FOUNT.r; c.zone = 'scourt'; c.at(0, y, 0, 0, 1, () => {
    for (let k = 0; k < 2; k++) { const q = r + 1.5 - k * 0.75; c.add('marble', lathe([[q, k * 0.2], [q, k * 0.2 + 0.2], [q - 1, k * 0.2 + 0.2]], 96)); c.add(G, lathe([[q + 0.005, k * 0.2 + 0.06], [q + 0.03, k * 0.2 + 0.1], [q + 0.005, k * 0.2 + 0.14]], 96)); }
    c.add('marble', lathe([[r + 0.1, 0.4], [r + 0.1, 0.5], [r - 0.08, 0.62], [r - 0.08, 0.95], [r + 0.2, 1.1], [r + 0.2, 1.24], [r - 0.75, 1.24], [r - 0.75, 0.2]], 96)); c.add(G, lathe([[r + 0.19, 1.08], [r + 0.25, 1.13], [r + 0.19, 1.19]], 96)); c.add(G, lathe([[r - 0.76, 1.23], [r - 0.7, 1.27], [r - 0.62, 1.23]], 96));
    for (let k = 0; k < 48; k++) c.at(0, 0.8, 0, (k / 48) * TAU, 1, () => { if (k % 2) c.add('panelRed', box(1.1, 0.24, 0.05), 0, -0.13, r - 0.09); else flower(c, 0, 0, r - 0.06, 0.2, k % 4 ? 'gemRed' : 'gemPink'); });
    for (let k = 0; k < 12; k++) c.at(0, 1.24, 0, ((k + 0.5) / 12) * TAU, 1, () => crystalLamp(c, 0, 0, r - 0.26, 1.35));
    c.add('water', loft(circlePoly(r - 0.7, 80), [[1, 0.7], [1, 0.75]], { top: true }));
    let y0 = 0.4; for (const [q, h] of TIERS) { bowl(c, q, h, y0); y0 = h; }
    c.add('marble', lathe([[2.4, 4.8], [2.2, 5.3], [1.5, 5.7], [1.9, 6.1], [2.5, 6.35], [2.5, 6.5]], 36)); c.add(G, lathe([[2.45, 6.3], [2.62, 6.38], [2.45, 6.48]], 36));
    c.at(0, 8.1, 0, 0, 1, () => giantLotus(c, 4.5));
    for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU, x = Math.sin(a) * 5.9, z = Math.cos(a) * 5.9; c.at(x, 3.5, z, a, 0.62, () => giantLotus(c, 1.0, { glow: false })); }
  });
  c.zone = 'lotus'; const R = () => 0.5; for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + 0.1, q = 10.9 + (k % 3) * 0.5; pad(c, Math.sin(a) * q, y + 0.78, Math.cos(a) * q, 0.7, R); lotusFlower(c, Math.sin(a + 0.09) * (q + 0.3), y + 0.72, Math.cos(a + 0.09) * (q + 0.3), 1.4, R, 0.12); }
  for (let k = 0; k < 110; k++) { const a = (k / 110) * TAU; post(Math.sin(a) * (r + 1.0), Math.cos(a) * (r + 1.0), 0.6, y - 1, y + 3); }
}
export function court(c, R) {
  const { r, y } = COURT; c.zone = 'scourt';
  c.add('marble', loft(circlePoly(r, 96), [[1.05, -4], [1.05, 0.5], [1.01, 1], [1.01, y - 1.4], [1.03, y - 1.1], [1.03, y - 0.7], [1.0, y - 0.55], [1.0, y - 0.1], [1.015, y - 0.05]])); c.add(G, loft(circlePoly(r, 96), [[1.012, y - 1.55], [1.02, y - 1.48], [1.012, y - 1.4]]));
  c.add('floor', loft(circlePoly(r, 96), [[1.015, y - 0.05], [1.015, y]], { top: true }));
  const D = APRON.z0 - APRON.z1; c.add('floor', loft(rectPoly(2 * APRON.w, D), [[0, y - 0.6], [0.1, y - 0.5], [0.1, y - 0.1], [0, y - 0.002]], { mode: 'offset', top: true }), 0, 0, (APRON.z0 + APRON.z1) / 2); c.at(0, y - 0.5, (APRON.z0 + APRON.z1) / 2, 0, 1, () => arcade(c, 2 * APRON.w, y + 2.5, 9, D - 0.6, 'wallStone'));
  // inlaid rings and rays round the fountain
  c.zone = 'sinlay'; for (const [q, w] of [[17.4, 0.12], [22.6, 0.12], [29.6, 0.16], [31.4, 0.1]]) c.add('goldInlay', lathe([[q + w, y + 0.012], [q, y + 0.012]], 120)); const ring = 26.1; for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; c.at(0, 0, 0, a, 1, () => { decal(c, k % 2 ? 'medal' : 'medalSouth', 0, y + 0.016, ring, k % 2 ? 3.6 : 5.6, k % 2 ? 3.6 : 5.6); }); } for (let k = 0; k < 32; k++) c.at(0, 0, 0, ((k + 0.5) / 32) * TAU, 1, () => c.add('goldInlay', box(0.07, 0.012, 4.8), 0, y, 20));
  decal(c, 'strip', 0, y + 0.014, -27, 74, 1.2, 0, [30, 1]);
  c.zone = 'scourt'; const gaps = [...gapsOf(COURT), [0, (CAUSE.w + 0.3) / r], [Math.PI, 1.28]];
  // carved balustrade in short straight pieces round the edge
  const n = 44, q = r - 0.55; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU, m = (a + b) / 2, open = (t) => gaps.some(([g, w]) => Math.abs(((t - g + Math.PI * 5) % TAU) - Math.PI) < w); if (open(m)) continue; const nxt = open(m + (b - a)); fence(c, Math.sin(a) * q, Math.cos(a) * q, Math.sin(b) * q, Math.cos(b) * q, y, { gap: 9, garland: true, ends: [1, nxt ? 1 : 0], solid: false }); } ringPosts(0, 0, q, y, gaps);
  for (const s of [-1, 1]) { fence(c, s * (APRON.w - 0.4), APRON.z0, s * (APRON.w - 0.4), APRON.z1, y, { gap: 5.2, garland: true }); fence(c, s * 33, APRON.z0 - 0.2, s * (APRON.w - 0.4), APRON.z0 - 0.2, y, { gap: 5, ends: [1, 0] }); }
  for (const [x, z] of BASINS) { c.at(x, y, z, 0, 1, () => { const p = 3.1; c.add('marble', lathe([[p + 0.3, 0], [p + 0.3, 0.2], [p, 0.35], [p, 0.8], [p + 0.24, 0.95], [p + 0.24, 1.1], [p - 0.4, 1.1], [p - 0.4, 0.4]], 48)); c.add(G, lathe([[p + 0.23, 0.95], [p + 0.29, 1.0], [p + 0.23, 1.06]], 48)); c.add('water', loft(circlePoly(p - 0.38, 36), [[1, 0.8], [1, 0.84]], { top: true })); c.add('marble', lathe([[0.7, 0.4], [0.5, 1.2], [0.9, 1.7], [1.1, 1.8]], 24)); c.at(0, 2.35, 0, 0, 1, () => giantLotus(c, 1.55)); for (let k = 0; k < 16; k++) c.at(0, 0.58, 0, (k / 16) * TAU, 1, () => flower(c, 0, 0, p + 0.02, 0.16, 'gemRed')); }); for (let k = 0; k < 24; k++) post(x + Math.sin(k * 0.262) * 3.2, z + Math.cos(k * 0.262) * 3.2, 0.5, y - 1, y + 3); }
  for (const s of [-1, 1]) for (const [x, z, h] of [[11.8, 30.2, 12], [17.6, -25.5, 11], [30.6, -14.5, 11]]) { standard(c, s * x, y, z, h, 2.5, x > 20 ? -s * 0.5 : 0); post(s * x, z, 1.0, y - 1, y + 8); }
  // people of the court
  c.zone = 'folk'; for (const [x, z, a, m, p] of [[-14, 21, 2.6, 'silk'], [-15.4, 20.3, 2.4, 'silkRed'], [14.5, 20.6, -2.5, 'silkRose'], [16, 19.6, -2.3, 'silk', 1], [-21.5, 5, 1.7, 'silkRed'], [-21.3, 3.5, 1.6, 'silk'], [21.6, 6, -1.6, 'silk'], [9.2, -20, 3.1, 'silkRed'], [10.6, -20.4, 3.1, 'silk', 1], [-9.6, -21, 3.0, 'silk'], [-11, -20.6, 3.1, 'silkRose'], [25.5, 9, -1.8, 'silkRed'], [-27, 11, 1.9, 'silk', 1], [4.4, 29, 3.1, 'silk'], [-3.8, 27.8, 3.1, 'silkRose']]) { person(c, x, y, z, a, m); if (p) c.at(x + 0.3, y, z - 0.35, 0, 1, () => parasol(c, 2.7, 1.05, { y0: 0.9, tiers: 1 })); }
}
