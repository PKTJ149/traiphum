// Large trees round a gate: in basins beside the way, and giants on an island of earth and rock that floats behind the last terrace.
import { gardenTree, cloud } from '../trees.js';
import { rock } from '../grounds.js';
import { loft, circlePoly, TAU } from './gateparts.js';

const O = { mode: 'offset', top: true }, L = { mode: 'offset', top: false }, S2 = [-1, 1];
// kind: material of the crown ('leaf' is green)
export const grown = (c, kind, x, y, z, s, R, style, dir = null) => gardenTree(c, x, y, z, s, R, kind, { gold: false, rootR: s > 4 ? 1.3 : 0.62, style, dir });
export function basin(c, x, y, z, r, R, { stone = 'gPearlM', flower = 'gBloomW' } = {}) { c.at(x, y, z, 0, 1, () => { const P = circlePoly(r, 8); c.add(stone, loft(P, [[0.14, 0], [0.14, 0.12], [0, 0.22], [0, 0.66], [0.12, 0.78], [0.12, 0.92], [-0.22, 0.92], [-0.22, 0.7]], L)); for (const h of [0.14, 0.84]) c.add('gGold', loft(P, [[0.1, h - 0.04], [0.17, h], [0.1, h + 0.04]], L)); c.add('gLawn', loft(P, [[-0.2, 0.5], [-0.2, 0.76]], O)); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; cloud(c, k % 2 ? flower : 'leaf', Math.sin(a) * r * 0.72, 0.9, Math.cos(a) * r * 0.72, 0.42, 0.34, 9, 0.2, R); } }); }
// top: height of the ground, za: its edge at the terrace. trees: [x, metres behind za, size, style], drawn on both sides
export function treeIsle(c, R, { top, za, kind, flower, trees, W = 46, D = 15.5 }) {
  const was = c.zone, Z = za - D + 1.5; c.zone = 'gisle'; const oval = Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * TAU, n = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9); return [Math.sin(a) * W * n, Math.cos(a) * D * n]; });
  c.at(0, 0, Z, 0, 1, () => { c.add('gLawn', loft(oval, [[1.01, top - 1.4], [1, top - 0.2], [0.9, top]], { top: true })); c.add('gCliff', loft(oval, [[0.12, -46], [0.34, -30], [0.62, -14], [0.86, 0], [0.99, top - 6], [1.02, top - 1.2]], {})); });
  for (let k = 0; k < 34; k++) { const a = ((k + R() * 0.6) / 34) * Math.PI, n = 0.95 + R() * 0.05; rock(c, Math.cos(a) * W * n, top - 0.8, Z - Math.sin(a) * D * n, 1.4 + R() * 2.2, k * 3 + 5, 0.8); }
  for (const s of S2) { for (const [x, d, q, st] of trees) grown(c, kind, s * x, top - 0.1, za - d, q * (0.97 + R() * 0.06), R, st, s > 0 ? 0.3 : Math.PI - 0.3); for (let k = 0; k < 16; k++) cloud(c, R() < 0.5 ? flower : 'leaf', s * (3 + R() * (W - 8)), top + 0.2, za - 3 - R() * 5, 1.2 + R(), 0.8 + R() * 0.5, 16, 0.4, R); } c.zone = was;
}
