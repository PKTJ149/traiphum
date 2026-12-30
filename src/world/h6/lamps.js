// Lamp posts: a pillar of clear glass with a golden foot and head, and on top a kinnari, half woman and half bird, who holds out a
// lantern of diamond on a chain. They stand along every way of this heaven and at both ends of its bridges.
import { box, loft, lathe, tube, leaf, ball, circlePoly } from '../../core/geo.js';
import { post } from '../../core/map.js';
import { sculpt, put, TORSO, HEAD, E, C, chada, chain } from '../figures.js';
import { GLASS } from './skins.js';
import { G, S2, TAU, lozenge } from './parts.js';
import { LEVEL, TOP, ROAD, CH, OUT, K, PAL, GREAT, SMALL, LINKS, HALLS, HF, pathZ, edge, land, nearFlight, nearHall, inPond, WALK, GZ, GW, GMID, GSTAIR, PLAT, SIDEX, SIDEZ } from './layout.js';

// About 1.9 high, looks along +z and holds the lantern in front of her. All in gold, like a jewel
function kinnari(c, dress) { // dress: other materials for her body and every second feather
  const as = (fn) => (dress ? c.wear(dress, fn) : fn()); as(() => put(c, sculpt(dress ? 'kinnariWide' : 'kinnari', [
    ['goldPlain', [...TORSO(1.1), ...HEAD(1.54, 0.02), C([0, 1.0, 0], [0, 0.7, -0.12], 0.125, 0.17), E([0, 0.68, -0.16], [0.18, 0.17, 0.24]), ...S2.flatMap((s) => [C([s * 0.09, 0.66, -0.08], [s * 0.12, 0.4, 0.06], 0.1, 0.05), C([s * 0.12, 0.4, 0.06], [s * 0.11, 0.06, -0.02], 0.042, 0.032), C([s * 0.11, 0.04, -0.06], [s * 0.12, 0.03, 0.12], 0.034, 0.022)]),
      C([-0.17, 1.295, 0], [-0.29, 1.08, 0.08], 0.05, 0.043), C([-0.29, 1.08, 0.08], [-0.12, 1.13, 0.2], 0.043, 0.036), ...(dress ? [C([0.17, 1.295, 0], [0.36, 1.2, 0.08], 0.05, 0.043), C([0.36, 1.2, 0.08], [0.55, 1.4, 0.2], 0.043, 0.034), E([0.57, 1.43, 0.21], [0.045, 0.045, 0.045])] : [C([0.17, 1.295, 0], [0.27, 1.2, 0.2], 0.05, 0.043), C([0.27, 1.2, 0.2], [0.18, 1.4, 0.46], 0.043, 0.036), E([0.18, 1.42, 0.48], [0.036, 0.04, 0.05])])], 0.045, 0.064],
    ['goldCarved', [E([0, 1.315, 0.028], [0.14, 0.026, 0.096]), E([0, 0.945, 0], [0.15, 0.03, 0.12]), ...chain([[0.13, 1.33, 0.02], [0.03, 1.22, 0.12], [-0.11, 1.0, 0.09]], [0.026, 0.028, 0.03])], 0.015, 0.056],
  ])));
  chada(c, 1.6, 0.01);
  if (dress) { const O = circlePoly(1, 14), ring = (r, y, h, z = 0, d = 0.74, x = 0) => c.at(x, y, z, 0, [r, 1, r * d], () => c.add(G, loft(O, [[0.9, 0], [1, h * 0.25], [1, h * 0.75], [0.9, h]]))); // a body of glass needs gold to be seen: girdle, collar, sash, bangles
    ring(0.17, 0.9, 0.075); ring(0.2, 0.8, 0.04, -0.05, 0.9); ring(0.075, 1.42, 0.05, 0.015, 1); ring(0.13, 1.33, 0.035, 0.02); for (let k = -2; k <= 2; k++) c.add('goldCarved', leaf(0.11 - Math.abs(k) * 0.012, 0.42 - Math.abs(k) * 0.07, 0.03, 0.05), k * 0.062, 0.92, 0.125 - Math.abs(k) * 0.018, 0, 1, Math.PI - 0.1, 0); c.add(G, leaf(0.09, 0.17, 0.03), 0, 1.34, 0.11, 0, 1, Math.PI - 0.12); c.add('gemIceBlue', ball(0.028, 8), 0, 0.94, 0.14);
    for (const s of S2) { ring(0.05, 0.12, 0.05, -0.01, 1, s * 0.112); ring(0.06, 0.34, 0.05, 0.05, 1, s * 0.12); c.add(G, leaf(0.09, 0.2, 0.03, 0.1), s * 0.17, 1.33, 0, s * 0.6, 1, 0, -s * 0.7); if (s < 0) c.add(G, ball(0.062, 8), -0.25, 1.17, 0.05, 0, [1, 0.5, 1]); else c.add(G, ball(0.056, 8), 0.5, 1.345, 0.165, 0, [0.7, 1, 1]); } }
  for (const s of S2) for (let r = 0; r < 2; r++) for (let k = 0; k < 6 - r; k++) { const t = k / 5, L = (0.95 - r * 0.3) * (1 - 0.4 * t); as(() => c.add(r ? 'goldCarved' : G, leaf(0.17, L, 0.03, -0.1), s * (0.12 + (1 - t) * 0.08), 1.2 - t * 0.14, -0.08 + r * 0.04, 0, [s, 1, 1], -0.2, -s * (0.25 + t * 1.35))); }
  for (let k = -3; k <= 3; k++) as(() => c.add(k % 2 ? 'goldCarved' : G, leaf(0.2, 1.15 - Math.abs(k) * 0.1, 0.05, 0.34), k * 0.03, 0.66, -0.34, 0, 1, -0.75, k * 0.2)); // the tail stands up like a flame
}
// The lantern: a golden cap, a large cut diamond with a light inside, a drop below
function diamondLantern(c, drop) {
  c.add(G, box(0.022, drop, 0.022), 0, -drop, 0); c.at(0, -drop, 0, 0, 1, () => { c.add(G, lathe([[0.004, 0.2], [0.06, 0.08], [0.22, -0.02], [0.25, -0.07], [0.14, -0.1]], 8)); c.add('lampRoyal', lathe([[0.1, -0.12], [0.15, -0.3], [0.09, -0.52], [0.01, -0.62]], 6)); c.add('lampGlass', lathe([[0.16, -0.09], [0.29, -0.3], [0.2, -0.56], [0.01, -0.84]], 6)); for (let k = 0; k < 6; k++) c.at(0, 0, 0, (k / 6) * TAU, 1, () => c.add(G, tube([[0, -0.08, 0.2], [0, -0.3, 0.3], [0, -0.56, 0.2], [0, -0.84, 0.02]], 0.014, 3))); c.add(G, lathe([[0.03, -0.8], [0.07, -0.9], [0.02, -1.0], [0.04, -1.08], [0.003, -1.26]], 6)); });
}
// h: height of the pillar without the figure
export function lampPost(c, x, y, z, ry = 0, q = 1, solid = true, { zone = 'lamp6', glass = GLASS, dress = null, lantern = dress ? 0.92 : 1, lit = null } = {}) {
  const z0 = c.zone; c.zone = zone; c.at(x, y, z, ry, q, () => { const O = circlePoly(1, 8), h = 4.6;
    c.add('stoneRoyal', loft(O, [[0.62, -0.3], [0.62, 0.16], [0.54, 0.24]], { top: true })); c.add('goldCarved', loft(O, [[0.5, 0.22], [0.52, 0.4], [0.34, 0.56], [0.4, 0.68], [0.22, 0.86]])); for (let k = 0; k < 4; k++) c.at(0, 0.6, 0, (k / 4) * TAU, 1, () => { c.add(G, leaf(0.32, 0.72, 0.07, 0.1), 0, 0, 0.24); lozenge(c, 'gemIceBlue', 0, -0.2, 0.47, 0.1, 0.13); });
    c.wear(glass, () => c.add('columnRoyal', loft(O, [[0.2, 0.84], [0.15, h - 0.7]]))); c.add(G, loft(O, [[0.19, h * 0.5 - 0.1], [0.24, h * 0.5], [0.19, h * 0.5 + 0.1]]));
    c.add('goldCarved', loft(O, [[0.16, h - 0.74], [0.24, h - 0.66], [0.17, h - 0.56], [0.22, h - 0.3], [0.42, h - 0.08], [0.46, h]], { top: true })); for (let k = 0; k < 8; k++) c.at(0, h - 0.6, 0, (k / 8) * TAU, 1, () => c.add(G, leaf(0.17, 0.56, 0.05, 0.16), 0, 0, 0.17)); for (const s of S2) c.add(G, tube([[s * 0.16, h - 0.9, 0], [s * 0.5, h - 1.02, 0], [s * 0.62, h - 0.72, 0], [s * 0.44, h - 0.56, 0], [s * 0.38, h - 0.72, 0]], [0.05, 0.055, 0.045, 0.034, 0.014], 5));
    const K = dress ? 1.36 : 1; c.at(0, h, -0.06, 0, 1.12 * K, () => kinnari(c, dress)); c.at(...(dress ? [0.87, h + 2.18, 0.26] : [0.2, h + 1.6, 0.48]), 0, lantern, () => { diamondLantern(c, 0.34); lit?.(); }); }); // with a dress she holds it out to the side, so that her face is free
  if (solid) post(x, z, 0.62 * q, y - 1, y + 6); c.zone = z0;
}
const HR = HF.W + HF.m;
export function lamps(c) {
  const put1 = (x, y, z, ry, q = 1.15) => lampPost(c, x, y, z, ry, q);
  for (const s of S2) { for (const z of [694, 668, 642, 586, 560]) put1(s * 8.9, ROAD.y, z, -s * Math.PI / 2, 1.25); // the road: they look at each other
    for (const [x, z] of [[14, 529], [36, 529], [58, 529]]) put1(s * x, ROAD.y, z, Math.PI, 1.2);
    // along the ways, now on one side, now on the other; they turn their lantern over the way
    for (let k = 1; k <= 6; k++) { const end = OUT - 4; for (let x = k % 2 ? WALK + 14 : CH + 10, i = 0; x < end; x += 22, i++) { const f = (i + k) % 2 ? 1 : -1, z = pathZ(k, x) + f * 4.3, X = s * x; if (land(X, z) === null || nearFlight(X, z, 1.6) || nearHall(X, z, 1.4) || inPond(X, z, 1.6) || SMALL.some((b) => b.k === k && Math.abs(X - b.x) < b.l + 2) || LINKS.some(([a, z0, z1, w, y]) => y === LEVEL[k] && Math.abs(X - a) < w + 1.2 && z > z0 - 1 && z < z1 + 1) || HALLS.some((q) => q.k === k && f > 0 && Math.abs(X - q.x) < HR * q.size * 0.55)) continue; put1(X, LEVEL[k], z, f > 0 ? Math.PI : 0); } }
    for (const b of SMALL) if (b.x * s > 0) for (const e of S2) put1(b.x + e * (b.l + 1.1), b.y, b.z + (e * s > 0 ? 1 : -1) * (b.w + 0.9), e * s > 0 ? Math.PI : 0, 1.05);
    for (const b of GREAT) for (const f of S2) { if (land(s * (WALK + 2.6), b.z + f * (b.w + 0.9)) !== null || b.k === 1) put1(s * (WALK + 2.4), b.y, b.z + f * (b.w + 1.0), f > 0 ? Math.PI : 0, 1.25); }
    for (const q of HALLS) if (q.s === s) { const S = Math.sin(q.ry), C = Math.cos(q.ry), k = q.size, b = (HF.D + HF.P + HF.m + HF.st) * k + 1.4; for (const e of S2) for (const f of S2) { const a = e * 5.2 * k, X = q.x + C * a + S * f * b, Z = q.z - S * a + C * f * b; if (land(X, Z) !== null && Math.abs(Z - pathZ(q.k, X)) > 3.9 && !nearFlight(X, Z, 1.4) && !inPond(X, Z, 1.4)) put1(X, q.y, Z, q.ry + (f > 0 ? 0 : Math.PI), 1.2); } }
    // the summit: beside the great stair, along the way to the guest houses, and round to the garden
    for (const [x, z] of [[18, 176], [18, 166], [58, 170], [58, 146]]) put1(s * x, TOP, z, -s * Math.PI / 2, 1.5); for (let x = 74, i = 0; x < 216; x += 26, i++) { const f = i % 2 ? 1 : -1, z = edge(7, x) - 21 + f * 6; put1(s * x, TOP, z, f > 0 ? Math.PI : 0, 1.4); }
    for (const e of S2) { put1(s * GMID * K + e * (GSTAIR.w * K + 2.4), TOP, (GZ + GW + GSTAIR.l) * K + 1.6, 0, 1.5); for (const z of [30, 62]) put1(s * (PLAT.way + 6), TOP, SIDEZ + e * z, -s * Math.PI / 2, 1.5); } for (let z = 58, i = 0; z < 438; z += 27, i++) if (Math.abs(z - SIDEZ) > 74) put1(s * (PLAT.way + (i % 2 ? 6 : -4.9)), TOP, z, (i % 2 ? -s : s) * Math.PI / 2, 1.4); }
}
