// Shared by all eight gates: the platform with its steps, the glowing view in the opening, curved roofs, domes, and small ornaments.
import { post } from '../../core/map.js';
import { Geo, box, loft, lathe, tube, sheet, leaf, ball, cutWall, sweepBar, flatPoly, rectPoly, circlePoly, redentPoly } from '../../core/geo.js';
import { G, GATES, metres } from './layout.js';
export { Geo, box, loft, lathe, tube, sheet, leaf, ball, cutWall, sweepBar, flatPoly, rectPoly, circlePoly, redentPoly };
export const TAU = Math.PI * 2;
const O = (top = true) => ({ mode: 'offset', top });

// Light that falls on the ground from a door or a fire
export const spill = (c, a, b = a) => c.add('gSpill', sheet((u, v) => [(u - 0.5) * 2 * a, 0, (v - 0.5) * 2 * b], 1, 1, { up: [0, 1, 0] }));
// draw(c, stand) builds a gate in real metres on the ground of the square: x to the right, y up, z towards the middle. stand(x, z, r) makes something solid there; foot: z of its first step
export function gate(c, id, draw, { foot = 28 } = {}) {
  const g = GATES.find((q) => q.id === id); c.zone = 'civ'; c.gate = id;
  { const [X, Z] = metres(g, 0, foot + 4); c.at(X, G + 0.08, Z, g.ry, 1, () => spill(c, 15, 11)); }
  c.at(g.x, G, g.z, g.ry, 1, () => draw(c, (x, z, r) => post(...metres(g, x, z), r)));
}
export const view = (c, id, w, h, z, y = 0) => c.add('gView' + id, sheet((u, v) => [(u - 0.5) * w, v * h, 0], 1, 1, { up: [0, 0, 1] }), 0, y, z);
// A window W x H (foot at 0) on the wide painting; r = [u0, v0, u1, v1] is the part of the painting it shows
export const pane = (c, W, H, z, r) => c.add('gRange', sheet((u, v) => [(u - 0.5) * W, v * H, 0], 1, 1, { up: [0, 0, 1], uv: (u, v) => [r[0] + (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * v] }), 0, 0, z);
export const archway = (w, h, kind = 'round', n = 14) => { const r = w / 2; if (kind === 'flat') return [[r, 0], [r, h], [-r, h], [-r, 0]]; const P = [[r, 0]];
  if (kind === 'round') for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; P.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); }
  else if (kind === 'foil') { const f = 9, s = h - r * 1.25; for (let k = 0; k < f; k++) for (let j = 0; j <= 5; j++) { const a = ((k + j / 5) / f) * Math.PI, q = r * (0.93 + 0.09 * Math.sin((j / 5) * Math.PI)); P.push([Math.cos(a) * q, s + Math.sin(a) * q * 1.25]); } }
  else { const e = r * 0.85, R = r + e, up = Math.sqrt(R * R - e * e), s = h - up, m = Math.acos(e / R), L = []; for (let k = 0; k <= n; k++) { const a = (k / n) * m; L.push([Math.cos(a) * R - e, s + Math.sin(a) * R]); } P.push(...L, ...L.slice(0, -1).reverse().map(([x, y]) => [-x, y])); }
  P.push([-r, 0]); return P; };
// A wall W x H with an opening, and frames round it: [material, distance outwards, thickness, depth]
export function wallGate(c, { W, H, w, h, kind, mat, z, d = 3, frames = [['gGold', 0.3, 0.3, 0.5]] }) { c.add(mat, cutWall([[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], [archway(w, h, kind)], d), 0, 0, z - d / 2); for (const [m, o, t, q] of frames) c.add(m, sweepBar(archway(w + o * 2, h + o, kind), t, q), 0, 0, z + q / 2 - 0.05); }

// Roof with four curved sides whose corners rise. w, d: size at the eaves; h: height; top: length of the ridge
export function hipRoof(c, w, d, h, { mat, trim = 'gGold', under = 'gRed', lift = h * 0.35, top = Math.max(0, w - d), bow = 1.7, ridge = 0.35, flat = 0, tail = 1, fat = 0.35 } = {}) { // flat: half depth of an open top, for roofs with a storey above
  const W = w / 2, D = d / 2, T = top / 2 + flat; const P = (side, u, v) => { const e = side ? [D, W] : [W, D], t = side ? [flat, T] : [T, flat]; const a = u * (e[0] + (t[0] - e[0]) * v), b = e[1] + (t[1] - e[1]) * v, y = h * Math.pow(v, bow) + lift * Math.pow(Math.abs(u), 5) * (1 - v) * (1 - v); return side ? [b, y, a] : [a, y, b]; };
  for (const side of [0, 1]) for (const s of [1, -1]) c.at(0, 0, 0, s > 0 ? 0 : Math.PI, 1, () => { const L = side ? d : w, S = Math.hypot(h, side ? W - T : D - flat); c.add(mat, sheet((u, v) => P(side, u * 2 - 1, v), 20, 9, { up: [0, 1, 0], uv: (u, v) => [(u - 0.5) * L, v * S] })); c.add(under, sheet((u, v) => { const q = P(side, u * 2 - 1, v * 0.5); return [q[0], q[1] - fat * 1.1 - v * 0.2, q[2]]; }, 20, 2, { up: [0, -1, 0], uv: (u, v) => [(u - 0.5) * L, v * S * 0.5] }));
    const eave = Array.from({ length: 25 }, (_, k) => P(side, (k / 24) * 2 - 1, 0)); c.add(trim, tube(eave.map(([x, y, z]) => [x, y - fat * 0.45, z]), fat, 5)); });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const Q = Array.from({ length: 9 }, (_, k) => { const [x, y, z] = P(0, 1, k / 8); return [sx * x, y + ridge * 0.5, sz * z]; }); if (tail) { const [x, y, z] = Q[0]; Q.unshift([x + sx * 0.5 * tail, y + 0.45 * tail, z + sz * 0.5 * tail], [x + sx * 0.25 * tail, y + 0.12 * tail, z + sz * 0.25 * tail]); } c.add(trim, tube(Q, Q.map((_, k) => ridge * (tail && k === 0 ? 0.35 : 1)), 6)); }
  if (!flat) { c.add(trim, box(top + ridge * 2, ridge * 2.6, ridge * 2.4), 0, h - ridge * 0.4, 0); }
}
// Onion dome in painted stripes; coordinates are the angle and the way up, as the painted skins want them
export function onion(c, r, mat, { neck = 'gBrick', tip = 1 } = {}) { const P = [[0.74, 0], [0.86, 0.1], [1.0, 0.32], [1.06, 0.56], [1.02, 0.82], [0.88, 1.1], [0.66, 1.38], [0.42, 1.62], [0.24, 1.84], [0.12, 2.08], [0.05, 2.34], [0.03, 2.5]], g = new Geo(), seg = 40, n = P.length; for (let j = 0; j < n; j++) { const a = P[Math.max(0, j - 1)], b = P[Math.min(n - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (let k = 0; k <= seg; k++) { const q = (k / seg) * TAU, s = Math.sin(q), e = Math.cos(q); g.vert(s * P[j][0] * r, P[j][1] * r, e * P[j][0] * r, (s * dy) / l, -dx / l, (e * dy) / l, k / seg, j / (n - 1)); } } for (let j = 0; j < n - 1; j++) for (let k = 0; k < seg; k++) { const a = j * (seg + 1) + k, b = a + seg + 1; g.i.push(a, a + 1, b + 1, a, b + 1, b); } c.add(mat, g);
  c.add('gGold', lathe([[r * 0.72, -r * 0.12], [r * 0.84, -r * 0.06], [r * 0.84, 0.02 * r], [r * 0.74, r * 0.05]], 32)); c.add('gGold', lathe([[r * 0.05, 0], [r * 0.14, r * 0.1], [r * 0.05, r * 0.2], [r * 0.025, r * 0.3], [r * 0.02, r * 0.7 * tip], [r * 0.06, r * 0.76 * tip], [0.01, r * 1.0 * tip]], 10), 0, r * 2.46, 0); }
export const ringOf = (c, n, r, fn, a0 = 0) => { for (let k = 0; k < n; k++) c.at(0, 0, 0, a0 + (k / n) * TAU, 1, () => c.at(0, 0, r, 0, 1, () => fn(k))); };
