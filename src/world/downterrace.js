// The gate down to the heaven below: a round terrace of its own behind the place where you land, with the door of light on it.
// Used by heavens 3, 4 and 6; heaven 5 has a small isle of glass instead.
import { loft, circlePoly, leaf } from '../core/geo.js';
import { lerp } from '../core/util.js';
import { post } from '../core/map.js';
import { G, S2, lozenge } from './h6/parts.js';
import { lightDoor } from './h1/skygate.js';
import { doorTo } from '../art/doorlight.js';

const TAU = Math.PI * 2;
// g, from the layout: x, z, r the terrace, y its height, dz where the door stands, s its size
// W, FL: stone and floor; fence, lamp: how this heaven draws them; lampAt: [sideways, before the middle]; to: number of the heaven below
export function downTerrace(c, g0, { W, FL, fence, lamp, to, gems, zone = 'walk4', lampAt = [4.4, 5.8], studs = 14 }) {
  const { x, z, r, y, dz, s } = g0, O = circlePoly(1, 32), was = c.zone; c.zone = zone;
  c.at(x, 0, z, 0, 1, () => { c.add(W, loft(O, [[r + 1.6, -8], [r + 1.6, 0.5], [r + 0.9, 1.0], [r + 0.5, 1.6], [r, 2.2], [r, y - 1.7], [r + 0.4, y - 1.2], [r + 0.7, y - 0.8], [r + 0.7, y - 0.05]])); c.add(FL, loft(O, [[r + 0.7, y - 0.06], [r + 0.7, y - 0.02]], { top: true })); for (const [e, h] of [[1.5, 0.62], [0.02, 2.3], [0.72, y - 0.78], [0.72, y - 0.16]]) c.add(G, loft(O, [[r + e, h - 0.08], [r + e + 0.12, h], [r + e, h + 0.08]]));
    for (let k = 0; k < studs; k++) c.at(0, (y + 0.4) / 2, 0, ((k + 0.5) / studs) * TAU, 1, () => { lozenge(c, 'gemIceBlue', 0, 0, r + 0.06, 0.62, 0.95); for (const q of S2) c.add(G, leaf(0.6, 1.6, 0.14, 0.1), q * 0.95, -1.3, r + 0.02); });
    const g = 0.34, n = 10, at = (t) => [Math.sin(t) * (r + 0.1), y, Math.cos(t) * (r + 0.1)], a = (i) => lerp(g - Math.PI, Math.PI - g, i / n); for (let i = 0; i < n; i++) fence(c, at(a(i)), at(a(i + 1)), { h: 1.35, gap: 9, lamp: i % 2 ? 9 : 1, q: i % 2 ? 0 : 1, ends: [1, i === n - 1 ? 1 : 0] }); });
  const m = Math.round((r * 60) / 9); for (let i = 0; i <= m; i++) { const t = lerp(0.34 - Math.PI, Math.PI - 0.34, i / m); post(x + Math.sin(t) * (r + 0.1), z + Math.cos(t) * (r + 0.1), 0.6, y - 1, y + 2.2); }
  for (const q of S2) { const X = x + q * lampAt[0], Z = z - lampAt[1]; lamp(c, X, y, Z, 1.2); post(X, Z, 0.65, y - 1, y + 4); }
  c.zone = 'downgate'; c.at(x, y, dz, Math.PI, s, () => lightDoor(c, 3.9, { light: doorTo(to), both: true, gems })); post(x, dz, 5.2 * s, y - 1, y + 11);
  c.zone = was;
}
