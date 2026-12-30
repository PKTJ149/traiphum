// The round pavilion where a visit begins: a ring of columns under a white roof with four gables, golden claws at the tips, and a tall golden spire.
import { loft, lathe, sheet, tube, circlePoly, redentPoly } from '../../core/geo.js';
import { post } from '../../core/map.js';
import { column, crown, gable } from '../thai.js';
import { decal, lotusLamp } from '../palace.js';
import { leaf, TAU } from './parts.js';
import { SKIN } from './skins.js';

const G = 'goldPlain';
// R: radius of the ring of columns; n: columns, with a gap in front, behind and on both sides
export function roundPavilion(c, x, y, z, { R = 7, h = 7.2, n = 8, lamps = true, ry = 0 } = {}) {
  c.at(x, y, z, ry, 1, () => c.wear({ ...SKIN.gold, tile: 'tileSnow', pearl: 'pearl' }, () => {
    decal(c, 'medalGate', 0, 0.02, 0, R * 1.7, R * 1.7);
    for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU; c.at(Math.sin(a) * R, 0, Math.cos(a) * R, a, 1, () => column(c, h, R * 0.058)); }
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, w = (TAU * R) / n - R * 0.13; c.at(Math.sin(a) * R * 0.985, h - 0.1, Math.cos(a) * R * 0.985, a, 1, () => { const m = 13; for (let i = 0; i <= m; i++) { const u = (i / m) * 2 - 1; c.add(G, leaf(w * 0.11, 0.35 + 1.0 * u * u, 0.06), u * w * 0.5, 0, 0, 0, 1, 0, Math.PI); } }); } // golden fringe between the columns
    const ringOf = (m, P) => c.add(m, loft(circlePoly(1, 60), P)); ringOf('gold', [[R * 0.93, h - 0.1], [R * 1.05, h - 0.1], [R * 1.07, h + 0.25], [R * 1.03, h + 0.45], [R * 1.13, h + 0.85], [R * 1.13, h + 1.05]]); c.add('marble', sheet((u, v) => { const a = u * TAU, r = R * 0.95 * (1 - v) + 0.01; return [Math.sin(a) * r, h - 0.06 + 1.0 * Math.sin((v * Math.PI) / 2), Math.cos(a) * r]; }, 48, 6, { up: [0, -1, 0] })); for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; c.add(G, tube(Array.from({ length: 6 }, (_, i) => { const v = i / 5.4, r = R * 0.95 * (1 - v); return [Math.sin(a) * r, h - 0.1 + 1.0 * Math.sin((v * Math.PI) / 2), Math.cos(a) * r]; }), 0.05, 5)); } for (const v of [0.02, 0.34, 0.66]) { const r = R * 0.95 * (1 - v); c.add(G, tube(Array.from({ length: 49 }, (_, i) => [Math.sin((i / 48) * TAU) * r, h - 0.12 + 1.0 * Math.sin((v * Math.PI) / 2), Math.cos((i / 48) * TAU) * r]), 0.09, 5)); } // the ceiling: a shallow white dome with golden ribs
    c.add('gold', lathe([[0.01, h - 0.2], [0.3, h], [0.7, h + 0.4], [1.0, h + 0.95]], 16)); // lotus boss in its middle
    ringOf('marble', [[R * 1.1, h + 0.95], [R * 1.24, h + 0.74]]); ringOf('tile', [[R * 1.24, h + 0.75], [R * 1.06, h + 1.25], [R * 0.86, h + 2.1], [R * 0.7, h + 3.4]]); ringOf(G, [[R * 1.13, h + 0.8], [R * 1.25, h + 0.72], [R * 1.26, h + 0.86], [R * 1.2, h + 0.95]]);
    for (let k = 0; k < 44; k++) { const a = (k / 44) * TAU; c.add(G, leaf(R * 0.085, R * 0.12, 0.05, 0.08), Math.sin(a) * R * 1.23, h + 0.88, Math.cos(a) * R * 1.23, a); } // small golden leaves on the edge of the roof
    c.at(0, h + 0.9, 0, 0, 1, () => { for (let q = 0; q < 2; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { gable(c, { w: R * 0.98, h: R * 0.66, z0: -R * 1.36, z1: R * 1.36, n: 2, step: R * 0.18, s: R * 0.1, soffit: false }); c.at(0, R * 0.36, 0, 0, 1, () => gable(c, { w: R * 0.78, h: R * 0.58, z0: -R * 0.86, z1: R * 0.86, n: 2, step: R * 0.13, s: R * 0.085, lod: 1, soffit: false })); }); });
    c.at(0, h + 1, 0, 0, 1, () => { const P = redentPoly(1); c.add('tile', loft(P, [[R * 0.72, R * 0.12], [R * 0.56, R * 0.36], [R * 0.47, R * 0.66]])); c.add('gold', loft(P, [[R * 0.47, R * 0.66], [R * 0.51, R * 0.71], [R * 0.42, R * 0.76], [R * 0.41, R * 0.98], [R * 0.47, R * 1.04]], { top: true })); c.at(0, R * 1.02, 0, 0, 1, () => crown(c, R * 0.42, { H: R * 3.3, tiers: 6, lod: 0, seg: 14 })); });
  }));
  for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU + ry; post(x + Math.sin(a) * R, z + Math.cos(a) * R, R * 0.07, y - 1, y + h); }
  if (lamps) for (let k = 0; k < 4; k++) { const a = ((k + 0.5) / 4) * TAU + ry, px = x + Math.sin(a) * R * 0.8, pz = z + Math.cos(a) * R * 0.8; lotusLamp(c, px, y, pz, 0.95); post(px, pz, 0.55, y - 1, y + 3); }
}
