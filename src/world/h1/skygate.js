// The way down to the human world: a great golden gate on the second level of Mount Meru, a short path under its arch, and a round door of light.
// (Until the mountain was rebuilt this was the way up to Tavatimsa; that door now stands in the throne hall on the summit, see throne.js.)
import { box, loft, lathe, tube, sheet, circlePoly, rectPoly } from '../../core/geo.js';
import { post, wall } from '../../core/map.js';
import { decal, lotusLamp, petalGeo } from '../palace.js';
import { MERU, HEART, TAU } from './terrain.js';
import { leaf, pedestal, gemLite } from './parts.js';
import { rubyGate } from '../south/gate.js';
import { F } from './figures.js';
import { floodAt } from '../../art/lampfield.js';
import { doorTo } from '../../art/doorlight.js';

export const SKY = { gate: HEART.r - 4, door: HEART.r - 10.6, s: 0.5, r: 3.0 }; // distances from the middle of the mountain, size of the gate, radius of the door
const G = 'goldPlain', y = HEART.y, X = MERU.x, Z = MERU.z;

// The door of light on its open lotus, 5.2 wide to each side. both: light on the back as well, for a door you can walk round
export function lightDoor(c, r, { light = doorTo(2), both = false, gems = ['gemBlue', 'emerald', 'crystal', 'gemRed'] } = {}) {
  c.add('marble', loft(circlePoly(5.2, 40), [[1, 0], [1, 0.16], [0.97, 0.2], [0.86, 0.2], [0.86, 0.38], [0.83, 0.42]], { top: true })); for (const [k, h] of [[1.005, 0.13], [0.865, 0.35]]) c.add(G, tube(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * TAU; return [Math.sin(a) * 5.2 * k, h, Math.cos(a) * 5.2 * k]; }), 0.05, 6));
  for (const [n, L, t, o] of [[18, 2.0, 1.15, 0], [18, 1.6, 0.75, 0.5]]) for (let k = 0; k < n; k++) c.at(0, 0.42, 0, ((k + o) / n) * TAU, [1.5, 1, 0.62], () => c.add('petalLamp', petalGeo(0.9, L, t, null, null, 3, 5), 0, 0, 2.0));
  c.at(0, 0.9 + r, 0, 0, 1, () => {
    const disc = (R, z, m, back) => c.add(m, sheet((u, v) => { const a = u * TAU * (back ? -1 : 1), q = Math.max(0.001, 1 - v) * R; return [Math.sin(a) * q, Math.cos(a) * q, z]; }, 56, 8, { uv: (u, v) => [0.5 + Math.sin(u * TAU) * (1 - v) * 0.5, 0.5 + Math.cos(u * TAU) * (1 - v) * 0.5], up: [0, 0, back ? -1 : 1] }));
    disc(r, 0.1, light, false); if (both) disc(r, -0.1, light, true); else disc(r + 0.3, -0.35, 'goldBig', true);
    const ringAt = (R, z, t, m) => c.add(m, tube(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * TAU; return [Math.sin(a) * R, Math.cos(a) * R, z]; }), t, 9)); ringAt(r + 0.1, 0.12, 0.2, G); ringAt(r + 0.5, 0, 0.36, 'gold'); ringAt(r + 0.95, 0.05, 0.15, G);
    for (let k = 0; k < 40; k++) { const a = ((k + 0.5) / 40) * TAU; if (Math.cos(a) < -0.86) continue; const h = 1.15 + 0.85 * Math.pow(Math.max(0, Math.cos(a)), 3); c.add(G, leaf(0.62, h, 0.14, 0.1), Math.sin(a) * (r + 0.95), Math.cos(a) * (r + 0.95), 0.05, 0, 1, 0, -a); } // flames all round, longest on top
    for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; gemLite(c, gems[k % gems.length], Math.sin(a) * (r + 0.5), Math.cos(a) * (r + 0.5), 0.36, 0.13); }
  });
}

export function skyGate(c, heart) {
  const { gate, door, s, r } = SKY, gz = Z + gate, dz = Z + door;
  c.zone = 'skygate'; c.at(X, y, gz, 0, s, () => c.wear({ panelRed: 'panelBlue', gemRed: 'emerald', gemPink: 'sapphire', gemBlue: 'aqua' }, () => rubyGate(c)));
  for (const q of [-1, 1]) { for (const [u, p] of [[9.2, 2.7], [18, 2.1], [22.1, 1.5]]) post(X + q * u * s, gz, p * s, y - 1, y + 12); wall(X + (q > 0 ? 18 : -22) * s, X + (q > 0 ? 22 : -18) * s, gz - 0.6, gz + 0.6, y - 1, y + 9); }
  floodAt(c, X, y, gz + 5, { r: 19, k: 0.85 }); // light from below at night
  // the path under the arch
  c.zone = 'skypath'; for (const q of [-1, 1]) decal(c, 'strip', X + q * 3.3, y + 0.014, Z + HEART.r - 0.5, 17, 0.8, Math.PI / 2, [10, 1]);
  for (const q of [-1, 1]) for (const d of [HEART.r - 7.4, HEART.r + 1.6]) { lotusLamp(c, X + q * 4.6, y, Z + d, 1.3); post(X + q * 4.6, Z + d, 0.7, y - 1, y + 3); }
  // the door of light, standing on an open lotus
  c.at(X, y, dz, 0, 1, () => lightDoor(c, r, { light: doorTo('plaza') }));
  wall(X - 5, X + 5, dz - 3, dz + 0.9, y - 1, y + 9);
  // crystal lotuses and winged guardians on both sides of the gate
  c.zone = 'skypath'; for (const q of [-1, 1]) {
    c.at(X + q * 6.3, y, Z + HEART.r + 10, -q * 0.25, 1, () => { pedestal(c, 1.7, 1.0); heart(c); }); post(X + q * 6.3, Z + HEART.r + 10, 1.5, y - 1, y + 5);
    c.at(X + q * 9.6, y, Z + HEART.r + 6.4, -q * 0.3, 1, () => { pedestal(c, 1.4, 1.3); c.at(0, 1.3, 0, 0, 1.9, () => F.winged(c)); }); post(X + q * 9.6, Z + HEART.r + 6.4, 1.3, y - 1, y + 6);
  }
}
