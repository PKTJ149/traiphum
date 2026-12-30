// The throne hall on the summit of Mount Meru: small beside the palaces of the four cities, all of gold, and the same from every side.
// The round door of light to Tavatimsa stands in the middle; you can walk in and out through all four porches.
import { box, loft, redentPoly, rectPoly, circlePoly } from '../../core/geo.js';
import { post } from '../../core/map.js';
import { column, crown, gable, rail } from '../thai.js';
import { decal, lotusLamp } from '../palace.js';
import { MERU, TOP, TAU } from './terrain.js';
import { lightDoor } from './skygate.js';
import { doorTo } from '../../art/doorlight.js';
import { leaf } from './parts.js';
import { SKIN } from './skins.js';

const { x: X, z: Z } = MERU, G = 'goldPlain';
export const THRONE = { h: 10.2, a: 6.4, p: 3.9, z: [7.4, 11.2], door: 0.72, r: 3.1 }; // height of the columns, corners of the hall, half width and depth of a porch
const four = (c, fn) => { for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => fn(q)); };
export function throneHall(c) {
  const y = TOP.y, { h, a, p, z } = THRONE; c.zone = 'merutop'; decal(c, 'medalGate', X, y + 0.016, Z, 30, 30);
  c.at(X, y, Z, 0, 1, () => c.wear({ ...SKIN.gold, marble: 'goldBig', coffer: 'goldBig', silk: 'goldBig' }, () => {
    // columns with redented corners: the hall, then two pairs for every porch
    for (const s of [-1, 1]) for (const t of [-1, 1]) c.at(s * a, 0, t * a, 0, 1, () => { c.add('goldBig', loft(redentPoly(1), [[1.05, 0], [1.05, h]])); c.add(G, loft(redentPoly(1), [[1.3, 0], [1.3, 0.5], [1.08, 1.0], [1.08, 1.4], [1.2, 1.6], [1.06, 1.8]])); c.add('gold', loft(redentPoly(1), [[1.06, h - 2.4], [1.3, h - 1.9], [1.12, h - 1.4], [1.5, h - 0.5], [1.5, h]])); });
    four(c, () => {
      for (const s of [-1, 1]) { for (const d of z) c.at(s * p, 0, d, 0, 1, () => column(c, h, 0.52)); c.at(s * a, 0, a + 1.3, 0, 1, () => column(c, h * 0.86, 0.36)); }
      c.add('goldBig', box(p * 2 + 1.6, 1.1, z[1] - 3), 0, h - 0.1, (z[1] + 4) / 2); c.add('gold', loft(rectPoly(p * 2 + 2, 5.4), [[0, h - 0.5], [0.24, h - 0.3], [0.1, h], [0.46, h + 0.5], [0.46, h + 0.9]], { mode: 'offset' }), 0, 0, z[1] - 2);
      const m = 15; for (let i = 0; i <= m; i++) { const u = (i / m) * 2 - 1; c.add(G, leaf(0.62, 0.7 + 1.5 * u * u, 0.08), u * (p - 0.2), h - 0.4, z[1] + 0.1, 0, 1, 0, Math.PI); } // hanging fringe over the entrance
      for (const s of [-1, 1]) lotusLamp(c, s * (p + 1.7), 0, z[1] + 0.8, 1.15);
      for (const s of [-1, 1]) c.at(0, 0, 0, 0, 1, () => rail(c, s * p, 0.02, z[0] + 0.5, s * p, 0.02, z[1] - 0.5, { gap: 1.6, s: 0.9 }));
    });
    c.add('goldBig', box(a * 2 + 2, 0.8, a * 2 + 2), 0, h + 0.1, 0); c.add('gold', loft(rectPoly(a * 2, a * 2), [[1.0, h - 0.2], [1.4, h], [1.2, h + 0.4], [1.8, h + 0.9], [1.8, h + 1.2]], { mode: 'offset', top: true }));
    // four gables on every side: the large one over the porch, a higher and narrower one behind it
    c.at(0, h + 0.9, 0, 0, 1, () => { for (let q = 0; q < 2; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { gable(c, { w: p * 2 + 4.0, h: 7.4, z0: -z[1] - 1.5, z1: z[1] + 1.5, n: 3, step: 1.7, s: 1 }); c.at(0, 3.6, 0, 0, 1, () => gable(c, { w: p * 2 + 2.2, h: 6.6, z0: -7.6, z1: 7.6, n: 2, step: 1.4, s: 0.9, lod: 1 })); }); });
    for (const s of [-1, 1]) for (const t of [-1, 1]) c.at(s * (a + 0.2), h + 2, t * (a + 0.2), 0, 1, () => crown(c, 1.7, { H: 11, tiers: 5, lod: 1, seg: 10 })); // small spires on the four corners
    c.at(0, h + 1.2, 0, 0, 1, () => { c.add('tile', loft(redentPoly(1), [[8.6, 0], [6.8, 2.2], [5.8, 5.2]])); c.add('gold', loft(redentPoly(1), [[5.8, 5.2], [6.1, 5.7], [5.0, 6.3], [4.9, 8.6], [5.6, 9.2]], { top: true })); c.at(0, 9.0, 0, 0, 1, () => crown(c, 4.9, { H: 31, tiers: 7, lod: 0, seg: 16 })); });
  }));
  c.at(X, y, Z, 0, THRONE.door, () => lightDoor(c, THRONE.r, { light: doorTo(2), both: true, gems: ['emerald', 'crystal', 'gemRed', 'crystal'] }));
  for (const s of [-1, 1]) for (const t of [-1, 1]) { post(X + s * a, Z + t * a, 1.25, y - 1, y + 12); for (const [u, v] of [[p, z[0]], [p, z[1]], [a, a + 1.3], [p, 9.3], [p + 1.7, z[1] + 0.8]]) { const r = u === p ? 0.62 : 0.7; post(X + s * u, Z + t * v, r, y - 1, y + 12); post(X + s * v, Z + t * u, r, y - 1, y + 12); } }
  const n = 14; for (let k = 0; k < n; k++) post(X + Math.sin((k / n) * TAU) * 1.4, Z + Math.cos((k / n) * TAU) * 0.9, 0.9, y - 1, y + 9); // the lotus under the door
}
