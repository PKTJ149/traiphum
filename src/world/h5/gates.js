// The two gates of Nimmanarati: up to the highest heaven at the far edge of the high garden in the west, between the two white elephants,
// and down to Tusita on a small isle behind the first terrace.
import { box, loft, rectPoly } from '../../core/geo.js';
import { post } from '../../core/map.js';
import { lightDoor } from '../h1/skygate.js';
import { dressedElephant } from '../south/front.js';
import { doorTo } from '../../art/doorlight.js';
import { BEAST } from './skins.js';
import { G, islet, lotusLight, vineRing } from './parts.js';
import { DGATE, START, UPGATE, gapsOf } from './layout.js';

export function upGate(c) {
  const { x, y, z, s, beasts } = UPGATE, was = c.zone;
  c.zone = 'upgate'; c.at(x, y, z, Math.PI / 2, s, () => lightDoor(c, 3.9, { light: doorTo(6), both: true, gems: ['gemAmethyst', 'crystal'] })); post(x, z, 5.2 * s, y - 1, y + 12);
  c.zone = 'statue'; for (const [X, Z, a] of beasts) {
    c.at(X, y, Z, a, 1, () => { c.add('opalStone', loft(rectPoly(3.4, 5), [[0.3, 0], [0.3, 0.3], [0, 0.55], [0, 1.0], [0.22, 1.3]], { mode: 'offset', top: true })); c.at(0, 1.3, 0, 0, 1.4, () => c.wear(BEAST, () => dressedElephant(c))); }); post(X, Z, 3.0, y - 1, y + 7); }
  c.zone = was;
}

export function downGate(c, R) {
  const { x, y, z, r, dz, s } = DGATE, was = c.zone, g = gapsOf(DGATE), edge = START.z + START.r; c.zone = 'isle'; islet(c, DGATE, 9, { lamp: 2 });
  c.add('opalStone', box(5.0, 0.9, 1.9), x, y - 0.886, edge); for (const q of [-1, 1]) c.add(G, box(5.0, 0.03, 0.08), x, y + 0.002, edge + q * 0.82); // the step between the terrace and the isle
  for (const q of [-1, 1]) lotusLight(c, x + q * 4.4, y, z - 5.4, 1.3, 1.6);
  c.zone = 'downgate'; c.at(x, y, dz, Math.PI, s, () => lightDoor(c, 3.9, { light: doorTo(4), both: true, gems: ['crystal', 'gemAzure'] })); post(x, dz, 5.2 * s, y - 1, y + 11);
  c.zone = 'vine'; vineRing(c, x, y + 0.1, z, r * 1.03, R, { n: 20, len: 4.4, k: 1.05, skip: (X, Z) => g.some(([a, w]) => Math.cos(Math.atan2(X - x, Z - z) - a) > Math.cos(w)) }); c.zone = was;
}
