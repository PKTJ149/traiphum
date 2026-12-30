// Light for a gate that has few lamps of its own: along its stair, up its front and in its hall. Metres of the gate, like everything in layout.js
import { G, GATES } from './layout.js';
import { glowAt, floodAt } from '../../art/lampfield.js';
const WARM = [1, 0.78, 0.50], SOFT = [1, 0.88, 0.72];
// front: where the light climbs the facade [x, z, reach, strength]; hall: [front, back, strength]; back: middle of the terrace behind
export function light(c, id, M, { front, hall, back, k = 1 }) { const g = GATES.find((q) => q.id === id), { FL, RISE, F, foot } = M; c.at(g.x, G, g.z, g.ry, 1, () => {
    for (const [a, b, y] of FL) { glowAt(c, 0, y + RISE / 2 + 3, (a + b) / 2, { r: 10.5, k: 0.95 * k, col: WARM, halo: 0, low: 3 }); for (const s of [-1, 1]) glowAt(c, s * 15, y + 3, b, { r: 11, k: 0.6 * k, col: WARM, halo: 0, low: 2 }); }
    for (const s of [-1, 0, 1]) glowAt(c, s * 14, 3, foot + 1, { r: 12, k: 0.75 * k, col: WARM, halo: 0, low: 3 });
    for (const [x, z, r, q] of front) for (const s of x ? [-1, 1] : [1]) floodAt(c, s * x, F, z, { r, k: q * k, col: SOFT });
    for (let z = hall[0]; z > hall[1]; z -= 6) glowAt(c, 0, F + 4, z, { r: 13, k: hall[2] * k, col: WARM, halo: 0, low: 3 }); for (const x of [-16, 0, 16]) glowAt(c, x, F + 3, back, { r: 13, k: 0.8 * k, col: WARM, halo: 0, low: 3 }); }); }
