// The wild slopes beside the stairs of China and Japan: rocks, pools and falls that jump down from ledge to ledge, and the trees that grow between them.
// Everything here is drawn in the metres of a gate (x to the right, y up, z towards the square), once for each side (s = -1 or 1).
import * as THREE from 'three';
import { fbm, lerp, clamp, smooth } from '../../core/util.js';
import { post } from '../../core/map.js';
import { cloud, twistedTrunk, gardenTree } from '../trees.js';
import { rock } from '../grounds.js';
import { sheet, tube, box, cutWall, TAU } from './gateparts.js';
import { G, GATES, THAI, RAVINE, metres } from './layout.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), { x: XC, half, z0, lips, basin, end, top, in: IN, out } = RAVINE, { F, foot, w, FL, RISE, STEP, tread, land } = THAI;
export const S2 = [-1, 1];
const water = (z, j = 0) => { for (const [a, y] of lips) if (z < a + j) return y; return basin; };
const ramp = (z) => F * clamp((foot - z) / (foot - THAI.top), 0, 1);

// Height of the ground at (|x|, z). crags: [x, z, how much higher, radius] for single high rocks
export const slope = (seed, crags = []) => { const n = (x, z, f, o, k) => fbm(x * f + 50 + seed * 7, z * f + 50, 1e6, o, seed + k); return (x, z) => {
  const d = Math.abs(x - XC), L = water(z, (n(x, z, 0.35, 3, 1) - 0.5) * 6 * smooth(half - 0.4, half + 2.5, d)), b = smooth(half - 0.5, half + 1.1, d + (n(x, z, 0.6, 3, 3) - 0.5) * 1.4), r = ramp(z);
  let h = lerp(L - 0.8, lerp(L, r, 0.4) + 0.3 + 3.4 * (n(x, z, 0.24, 5, 5) - 0.33) + 0.9 * Math.abs(n(x, z, 0.8, 3, 8) - 0.5), b);
  h += smooth(z0 + 0.6, z0 - 1.6, z) * 1.5; for (const [cx, cz, up, cr] of crags) { const q = Math.hypot(x - cx, z - cz) / cr + (n(x, z, 0.55, 4, 11) - 0.5) * 1.3; h += up * smooth(1, 0.35, q) * (0.66 + 0.66 * n(x, z, 0.8, 4, 13)); }
  h = Math.min(h, r + 0.45 + 12 * smooth(IN + 0.5, IN + 3.4, x)); if (z < 12) h = Math.min(h, F - 0.15 + 9 * smooth(24.5, 26.5, x));
  return lerp(-0.7, h, Math.pow(smooth(0, 3.0, out(z) - x + (n(x, z, 0.5, 3, 15) - 0.5) * 2) * smooth(0, 2.6, end - z + (n(x, z, 0.5, 3, 17) - 0.5) * 2), 0.5)); }; };

export function ravine(c, s, { seed, crags = [], pond, stone, R }) {
  const H = slope(seed, crags), nx = 56, nz = 120, at = (u, v) => { const z = end - v * (end - top); return [lerp(IN, out(z), u), z]; };
  c.add(stone, sheet((u, v) => { const [x, z] = at(s > 0 ? u : 1 - u, v); return [s * x, H(x, z), z]; }, nx, nz, { up: [0, 1, 0], uv: (u, v) => { const [x, z] = at(u, v); return [x * 0.13, (z - H(x, z)) * 0.13]; } }));
  let from = z0; for (const [z, y] of [...lips, [end - 0.6, basin]]) { const a = from - 0.4, D = z - a; c.add(pond, sheet((u, v) => [s * (XC + (u - 0.5) * 2 * (half + 2.2)), y - 0.07, a + v * D], 2, 2, { up: [0, 1, 0], uv: (u, v) => [u * 12, v * D] })); from = z; }
  // stones: on the lips beside the water, along the banks, and heavy ones at the bottom
  c.wear({ rock: stone }, () => { const put = (x, z, r, up = 0) => rock(c, s * x, Math.max(H(x, z), -0.2) + up, z, r, seed * 5 + x + z, 0.72 + R() * 0.3, 14, 9);
    for (const [z] of lips) { for (const e of S2) { put(XC + e * (half + 0.5), z - 0.5, 1.5 + R() * 0.5, 0.2); put(XC + e * (half + 1.8), z - 1.7, 1.3 + R() * 0.7); put(XC + e * (half - 0.4), z + 1.0, 0.9 + R() * 0.4); } for (let k = 0; k < 3; k++) put(XC + (R() - 0.5) * 2 * half * 0.9, z + 1.6 + R() * 1.0, 0.5 + R() * 0.45, 0.35); }
    for (const e of [-2.6, -0.8, 1.1, 2.8]) put(XC + e, z0 - 0.7, 1.35 + R() * 0.5, 0.1); for (let k = 0; k < 9; k++) put(lerp(11.6, 23, k / 8), end - 1.1 - R() * 1.4, 1.0 + R() * 1.1, 0.2); for (let k = 0; k < 16; k++) { const z = lerp(13, 39, R()), e = R() < 0.5 ? -1 : 1; put(clamp(XC + e * (half + 1 + R() * 4), 11.8, out(z) - 1.4), z, 0.7 + R() * 1.0, 0.1); } });
  // nobody walks in here
  const g = GATES.find((q) => q.id === c.gate); const go = (xa, za, xb, zb) => { const D = Math.hypot(xb - xa, zb - za), n = Math.ceil(D / 0.9); for (let i = 0; i <= n; i++) { const [X, Z] = metres(g, s * (xa + ((xb - xa) * i) / n), za + ((zb - za) * i) / n); post(X, Z, 0.9, G - 2, G + 4); } }; go(IN, end + 0.3, out(end), end + 0.3); go(out(end), end, out(24), 24); go(out(24), 24, out(11), 11);
  return H;
}

// Gnarled pine: a trunk that leans and turns back, and level pads of needles. s: about a fifth of its height; dir: the way it leans
export function pine(c, x, y, z, s, R, dir = R() * TAU, needles = 'leafPine') {
  const sx = Math.cos(dir), sz = Math.sin(dir), H = 4.6 * s, bend = [0, 0.55, 1.35, 1.25, 0.5, 0.75, 1.5], spine = bend.map((b, k) => V(x + sx * b * s + (R() - 0.5) * 0.25 * s, y - 0.2 * s + (H * k) / 6, z + sz * b * s + (R() - 0.5) * 0.25 * s));
  const at = twistedTrunk(c, 'bark', spine, { r0: 0.25 * s, r1: 0.07 * s, strands: 3, turn: 3, rootR: 1.7 * s, roots: 6, R }), pad = (p, r) => { cloud(c, needles, p.x, p.y, p.z, r, r * 0.27, Math.round(46 * clamp(r / s, 0.7, 1.6)), 0.30 * s, R, [0.95, 1, 0.92]); };
  let a = dir + 2.4; for (let k = 0; k < 7; k++) { const t = 0.42 + k * 0.085, p = at(t), l = s * lerp(2.5, 1.0, k / 6) * (0.8 + R() * 0.4), o = V(Math.cos(a), 0, Math.sin(a)); a += 2.5 + (R() - 0.5) * 0.8; const e = p.clone().addScaledVector(o, l).add(V(0, s * (0.15 + 0.25 * R()), 0)), m = p.clone().addScaledVector(o, l * 0.5).add(V(0, -s * 0.12, 0)); c.add('bark', tube([p, m, e], [0.11 * s, 0.08 * s, 0.03 * s], 5)); const r = s * lerp(1.45, 0.95, k / 6) * (0.85 + R() * 0.3); pad(e, r); if (k % 2 === 0) pad(m.clone().add(V((R() - 0.5) * s * 0.6, s * 0.42, (R() - 0.5) * s * 0.6)), r * 0.65); }
  const p = at(1); pad(p, 1.25 * s); pad(p.clone().add(V(-sx * 0.6 * s, 0.45 * s, -sz * 0.6 * s)), 0.8 * s);
}
export const maple = (c, x, y, z, s, R, style = 'wide', kind = 'leafMaple') => c.wear({ leaf: kind }, () => gardenTree(c, x, y, z, s, R, 'leafMaple', { gold: false, rootR: 1.3, style }));
export const cherry = (c, x, y, z, s, R, style = 'giant', dir = null) => c.wear({ leaf: 'bloomCherryD' }, () => gardenTree(c, x, y, z, s, R, 'bloomCherry', { gold: false, rootR: 1.5, style, dir }));
export const shrub = (c, x, y, z, r, R, m) => cloud(c, m, x, y + r * 0.2, z, r, r * 0.62, Math.round(12 + r * 12), 0.24 + r * 0.12, R);

// The solid body of the stair under flights from..to, with room for an arch [z of its middle, half width, height]
export const under = (c, m, from, to, W, arch = null) => { const P = []; let y = FL[from][2]; const back = to === 3 ? THAI.top - 0.5 : FL[to][1] - land; P.push([back, 0], [FL[from][0], 0]); for (let k = from; k <= to; k++) { const [a] = FL[k]; for (let i = 0; i < 8; i++) { P.push([a - i * tread, y + STEP], [a - (i + 1) * tread, y + STEP]); y += STEP; } if (k < 3) P.push([a - 8 * tread - land, y]); } P.push([back, y]);
  const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-4), holes = []; if (arch) { const [z, r, h] = arch; holes.push(Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * Math.PI; return [z + Math.cos(a) * r, 0.02 + Math.sin(a) * h]; })); } c.at(0, 0, 0, -Math.PI / 2, 1, () => c.add(m, cutWall(Q.map(([z, h]) => [z, h - 0.012]), holes, 2 * W))); };
// One flight's eight treads; runner: a strip of another material down the middle
export const treads = (c, k, m, W, { nose = null, runner = null, half: H = 2.2 } = {}) => { const [a, , y] = FL[k]; for (let i = 0; i < 8; i++) { const Y = y + (i + 1) * STEP, z = a - i * tread; c.add(m, box(2 * W, 0.09, tread + 0.05), 0, Y - 0.085, z - tread / 2 + 0.03); if (nose) c.add(nose, box(2 * W, 0.045, 0.05), 0, Y - 0.05, z + 0.055); if (runner) { c.add(runner, box(2 * H, 0.03, tread + 0.05), 0, Y - 0.012, z - tread / 2 + 0.035); c.add(runner, box(2 * H, STEP, 0.05), 0, Y - STEP, z + 0.045); } } };
