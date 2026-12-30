// The stair of white marble that the gates of Persia and of Greece and Rome share: four flights of eight steps, landings with lamps on both sides, and the terraces beside it.
import { box, loft, sheet, rectPoly, circlePoly } from './gateparts.js';
import { under, treads } from './ravine.js';
import { railing, climb, urn, line, panel } from './gate-england.js';
import { glowAt } from '../../art/lampfield.js';
import { THAI } from './layout.js';

const S2 = [-1, 1], H2 = Math.PI / 2, O = { mode: 'offset', top: true }, L = { mode: 'offset' }, { FL, RISE, F, MID: MY, land, run, w, top: z2 } = THAI;
export const WHITE = { gCream: 'gWht', gCreamB: 'gWhtB', gCreamC: 'gWhtC', gCreamD: 'gWht', gCreamG: 'gWhtG', gMarble: 'gWht', gPearlM: 'gWht', gPearlC: 'gWhtC', gPearlD: 'gWht', gArab: 'gWhtG', gLattC: 'gLattG' };
export const pedestal = (c, x, y, z, W = 1.35, h = 1.55) => { c.add('gCream', loft(rectPoly(W, W), [[0.1, 0], [0, 0.25], [0, h - 0.15], [0.12, h]], O), x, y, z); c.add('gGold', line(rectPoly(W, W), h - 0.4, 0.12, 0.06), x, y, z); };
// M: measures of the gate. lamp(c, x, y, z): draws the lamp of this gate standing on a pedestal. wall(c, len, h): what decorates the wall of a terrace (along x, looking at +z)
export function stairway(c, solid, M, { lamp, wall }) {
  const { x1, z1, x2, end, W2 = x2, ZW = -1 } = M, X = w + 0.55, posts = (xa, za, xb, zb, r = 0.5) => { const n = Math.ceil(Math.hypot(xb - xa, zb - za) / 0.8); for (let k = 0; k <= n; k++) solid(xa + ((xb - xa) * k) / n, za + ((zb - za) * k) / n, r); };
  under(c, 'gCreamB', 0, 3, w + 0.9); for (let k = 0; k < 4; k++) treads(c, k, 'gCreamD', w, { nose: 'gGold' });
  for (let k = 0; k < 3; k++) { const y = FL[k][2] + RISE, z = FL[k][1] - land / 2; c.add('gCreamD', box(2 * w + 1.8, 0.08, land + 0.1), 0, y - 0.075, z); c.add('gGold', loft(circlePoly(1.3, 8), [[0.93, 0], [1, 0], [1, 0.012], [0.93, 0.012]]), 0, y + 0.004, z); for (const q of [0, Math.PI / 4]) c.add('gGold', loft(rectPoly(1.5, 1.5), [[-0.07, 0], [0, 0], [0, 0.01], [-0.07, 0.01]], L), 0, y + 0.004, z, q); }
  const slab = (W, a, b, y) => { const P = rectPoly(2 * W - 0.5, b - a - 0.5); c.at(0, 0, (a + b) / 2, 0, 1, () => { c.add('gCreamB', loft(P, [[0.3, 0], [0.3, 0.9], [0, 1.2], [0, y - 0.6]], L)); c.add('gGold', line(P, y - 0.75, 0.14, 0.1)); c.add('gCream', loft(P, [[0, y - 0.6], [0.3, y - 0.4], [0.3, y]], O)); }); }, face = (x, y, z, ry, len, h) => c.at(x, y, z, ry, 1, () => wall(c, len, h));
  slab(x1, z2 - 1, z1, MY); slab(x2, W2 > x2 ? ZW - 1 : end, z2, F); if (W2 > x2) slab(W2, end, ZW, F - 0.006); const m = (w + 1.4 + x1) / 2;
  for (const s of S2) { face(s * m, 0, z1 - 0.25, 0, x1 - w - 2.4, MY); face(s * (x1 - 0.25), 0, (z1 + z2) / 2, s * H2, z1 - z2 - 1, MY); face(s * (w + 1.4 + x2) / 2, MY, z2 - 0.25, 0, x2 - w - 2.4, F - MY); { const a = W2 > x2 ? ZW : end; face(s * (x2 - 0.25), 0, (z2 + a) / 2, s * H2, z2 - a - 0.8, F); if (W2 > x2) face(s * (W2 - 0.25), 0, (end + ZW) / 2, s * H2, ZW - end - 0.8, F); }
    const rail = (xa, za, xb, zb, y) => { const D = Math.hypot(xb - xa, zb - za); c.at(s * (xa + xb) / 2, y, (za + zb) / 2, xa === xb ? H2 : 0, 1, () => railing(c, D, 0, 1.1)); posts(s * xa, za, s * xb, zb); };
    rail(w + 1.2, z1 - 0.55, x1 - 0.5, z1 - 0.55, MY); rail(x1 - 0.55, z1 - 0.5, x1 - 0.55, z2, MY); rail(w + 1.2, z2 - 0.55, x2 - 0.5, z2 - 0.55, F); { const a = W2 > x2 ? ZW : end; rail(x2 - 0.55, z2 - 0.5, x2 - 0.55, a, F); if (W2 > x2) { rail(x2 - 0.3, ZW - 0.55, W2 - 0.5, ZW - 0.55, F); rail(W2 - 0.55, ZW, W2 - 0.55, end, F); } rail(0, end + 0.55, W2 - 0.5, end + 0.55, F); }
    // corners of the terraces: lamps
    for (const [x, y, z] of [[x1 - 0.55, MY, z1 - 0.55], [x2 - 0.55, F, z2 - 0.55], [16.8, MY, z1 - 0.55], [W2 - 0.55, F, end + 0.55], [W2 / 2, F, end + 0.55]]) { pedestal(c, s * x, y, z); lamp(c, s * x, y + 1.55, z, 0.9); }
    FL.forEach(([a, b, y], k) => { c.at(s * X, y, (a + b) / 2, H2, 1, () => climb(c, run, RISE, 1.1)); posts(s * X, a, s * X, b); if (k !== 1 && k < 3) { c.at(s * X, y + RISE, b - land / 2, H2, 1, () => railing(c, land - 1, 0, 1.1)); posts(s * X, b, s * X, b - land); }
      // a lamp at the foot of the stair, on every landing and at the top; urns on the posts between
      for (const [z, h, lit] of [[a + (k === 2 ? -0.25 : 0.35), y, true], [b + (k === 1 ? 0.25 : -0.35), y + RISE, k === 3]]) { pedestal(c, s * X, h - 0.05, z); solid(s * X, z, 0.8); if (lit) lamp(c, s * X, h + 1.5, z, 1); else urn(c, s * X, h + 1.5, z, 0.8); } }); }
  FL.forEach(([a, b, y]) => glowAt(c, 0, y + 4, (a + b) / 2, { r: 9.5, k: 0.75, col: [1, 0.76, 0.46], halo: 0, low: 2.5 })); // the light of the lamps meets in the middle of the stair
  // own ground behind the edge of the square
  c.add('gCreamB', loft(rectPoly(2 * W2 - 1, -end - 27), [[0, 0.0], [0, -9], [-6, -34], [-14, -60]].reverse(), O), 0, 0, (end - 27) / 2);
  c.add('gCreamD', sheet((u, v) => [(u - 0.5) * 17, F + 0.02, z2 - 0.2 - v * (z2 + 4.6)], 1, 1, { up: [0, 1, 0] })); for (const s of S2) c.add('gGold', box(0.14, 0.012, z2 + 4.4), s * 8.3, F + 0.02, (z2 - 5) / 2);
}
export const panelWall = (c, len, h) => { const n = Math.max(1, Math.round(len / 4.4)), d = len / n; for (let k = 0; k < n; k++) panel(c, -len / 2 + (k + 0.5) * d, 1.6, 0, d - 1.7, h - 2.9, 'gCreamG'); for (let k = 0; k <= n; k++) c.add('gCreamD', box(0.8, h - 1.4, 0.4), -len / 2 + k * d, 0.8, 0); };
