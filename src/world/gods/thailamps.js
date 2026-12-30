// Thai lamps: the great chandelier of the glass halls, and the pool the seven-headed nagas spout into.
import { Geo, loft, lathe, tube, leaf, ball, sheet, circlePoly, redentPoly, TAU } from './gateparts.js';
import { glowAt } from '../../art/lampfield.js';

const G = 'gGold', GC = 'gGoldC', ring = (c, n, fn, a0 = 0) => { for (let k = 0; k < n; k++) c.at(0, 0, 0, a0 + (k / n) * TAU, 1, () => fn(k)); };
// A lotus bud with a light in it, about 0.42 high
function bud(c, s) { c.at(0, 0, 0, 0, s, () => { c.add('gLampH', lathe([[0.02, 0.02], [0.13, 0.12], [0.15, 0.22], [0.09, 0.36], [0.005, 0.5]], 8)); for (let k = 0; k < 6; k++) c.add(k % 2 ? 'gCutE' : G, leaf(0.17, 0.36, 0.04, 0.05), Math.sin((k / 6) * TAU) * 0.1, 0, Math.cos((k / 6) * TAU) * 0.1, (k / 6) * TAU, 1, 0.34); c.add(G, lathe([[0.02, -0.12], [0.08, -0.05], [0.14, 0.0], [0.1, 0.05]], 8)); }); }
// A string of cut glass that hangs from a to b
function string(c, a, b, sag, n, r) { const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; c.add(G, tube(Array.from({ length: 9 }, (_, k) => at(k / 8)), 0.007, 3)); for (let k = 1; k < n; k++) c.add('gCrys', ball(r, 5, 1.25), ...at(k / n)); }
// Tassel (uba): a golden bell, three glass drops, a point
function uba(c, l) { c.add(G, lathe([[0.012, 0], [0.05, -0.05], [0.075, -0.12], [0.02, -0.13]], 8)); c.add('gCrys', lathe([[0.004, -0.13], [0.06, -0.13 - l * 0.32], [0.03, -0.13 - l * 0.55], [0.045, -0.13 - l * 0.7], [0.004, -0.13 - l]], 6)); }

// Hangs from y = 0. The widest ring has a radius of 1.2, the point is 3.35 below. Drawn like the spire of a Thai roof: crowns that widen downwards,
// each one with flames of gold, lamps shaped like lotus buds, and strings of cut glass from crown to crown
export function chandelier(c, x, y, z, s, { rod = 0.5, reach = 9 } = {}) {
  c.at(x, y, z, 0, s, () => { const R = redentPoly(1, 0.62, 0.81);
    c.add(G, tube([[0, 0, 0], [0, -rod - 0.05, 0]], 0.022, 6)); for (let k = 1; k < 4; k++) c.add(G, ball(0.05, 8), 0, (-rod * k) / 4, 0); c.at(0, -rod, 0, 0, 1, () => {
      // the little spire on top
      for (const [r, h] of [[0.1, -0.02], [0.15, -0.12], [0.21, -0.24], [0.28, -0.38]]) { c.add(GC, loft(R, [[r * 0.6, h], [r, h - 0.05], [r, h - 0.09], [r * 0.8, h - 0.13]], { top: true, bottom: true })); ring(c, 8, () => c.add(G, leaf(r * 0.42, r * 0.75, 0.02, 0.04), 0, h - 0.07, r * 0.86, 0, 1, 0.3)); }
      c.add(GC, lathe([[0.2, -0.48], [0.1, -0.56], [0.09, -0.9], [0.15, -1.0], [0.08, -1.1], [0.08, -1.6], [0.17, -1.72], [0.1, -1.82], [0.12, -2.05]], 14));
      // three crowns with lamps
      const T = [[0.46, -0.66, 8, 0.74], [0.82, -1.10, 12, 0.86], [1.2, -1.60, 16, 1]];
      T.forEach(([r, h, n, q], i) => { c.add(GC, lathe([[r - 0.13, h - 0.03], [r - 0.10, h - 0.08], [r + 0.02, h - 0.08], [r + 0.03, h + 0.05], [r - 0.04, h + 0.06], [r - 0.12, h + 0.05], [r - 0.13, h - 0.03]], 32)); for (const e of [-0.08, 0.055]) c.add(G, lathe([[r + 0.01, h + e - 0.012], [r + 0.045, h + e], [r + 0.01, h + e + 0.012]], 32));
        ring(c, n, () => { c.at(0, h + 0.14, r + 0.02, 0, q * 0.74, () => bud(c, 1)); c.add('gAqua', ball(0.026, 6), 0, h - 0.01, r + 0.035); c.at(0, h - 0.08, r, 0, 0.72 * q, () => uba(c, 0.42)); });
        ring(c, n, () => { c.add(G, leaf(0.17 * q, 0.34 * q, 0.03, 0.06), 0, h + 0.03, r, 0, 1, 0.42); c.add(G, leaf(0.12 * q, 0.2 * q, 0.02, 0.03), 0, h - 0.05, r + 0.01, 0, 1, Math.PI - 0.25); }, Math.PI / n);
        // arms shaped like a rising naga
        ring(c, i ? 8 : 4, () => c.add(G, tube([[0, h - 0.16, 0.08], [0, h - 0.24, r * 0.35], [0, h - 0.06, r * 0.68], [0, h - 0.1, r * 0.95], [0, h + 0.06, r + 0.1], [0, h + 0.2, r + 0.06]], [0.035, 0.04, 0.034, 0.028, 0.02, 0.006], 6)), Math.PI / 8);
        const [r0, h0] = i ? T[i - 1] : [0.26, -0.4], m = [8, 12, 16][i]; ring(c, m, () => string(c, [0, h0 - (i ? 0.07 : 0.02), r0], [0, h + 0.05, r], 0.1 + 0.02 * i, 9, 0.02)); });
      // garlands under the widest crown, gathered at the lotus below
      ring(c, 16, () => string(c, [0, -1.68, 1.18], [0, -2.12, 0.34], 0.10, 13, 0.024)); ring(c, 16, () => { const a = TAU / 32; string(c, [-Math.sin(a) * 1.21, -1.68, Math.cos(a) * 1.21], [Math.sin(a) * 1.21, -1.68, Math.cos(a) * 1.21], 0.11, 7, 0.022); });
      // an open lotus that looks down, a great bud of light, and the long tassel
      c.add(GC, lathe([[0.36, -2.04], [0.4, -2.1], [0.34, -2.16], [0.12, -2.14]], 24)); for (const [n, l, t, m, o] of [[12, 0.46, 0.85, G, 0], [12, 0.42, 0.8, 'gCutE', 0], [8, 0.42, 0.5, G, 0.5], [8, 0.38, 0.45, 'gCutE', 0.5]]) ring(c, n, () => c.add(m, leaf(0.2, l, 0.04, 0.05), 0, -2.13, 0.16, 0, 1, Math.PI - t), (o * TAU) / n); c.add('gLampH', lathe([[0.02, -2.12], [0.15, -2.2], [0.17, -2.32], [0.08, -2.5], [0.004, -2.58]], 12)); c.add(G, lathe([[0.03, -2.52], [0.06, -2.58], [0.02, -2.64], [0.035, -2.7], [0.004, -2.72]], 8)); c.at(0, -2.66, 0, 0, 0.9, () => uba(c, 0.6)); });
    glowAt(c, 0, -rod - 1.2, 0, { r: reach, k: 1.5, col: [1, 0.76, 0.46], halo: 2.1 }); });
}

// An oval pool in front of a naga: middle at z = Z, half sizes A and B. Rim of cut glass between lines of gold, petals of a lotus round its foot
export const POND = { Z: 6.5, A: 5.4, B: 3.3, water: 0.66 };
export function nagaPond(c) { const { Z, A, B, water } = POND, P = circlePoly(1, 56).map(([x, z]) => [x * A, z * B]), O = { mode: 'offset', top: false };
  c.at(0, 0, Z, 0, 1, () => { c.add('gCutB', loft(P, [[0.35, 0], [0.35, 0.16], [0.1, 0.26], [0.02, 0.7], [0.16, 0.84], [0.16, 0.96], [-0.3, 0.96], [-0.32, 0.4]], O)); for (const [o, y] of [[0.36, 0.13], [0.17, 0.9], [-0.29, 0.93]]) c.add(G, loft(P, [[o - 0.03, y - 0.05], [o + 0.05, y - 0.02], [o + 0.05, y + 0.05], [o - 0.03, y + 0.08]], O));
    c.add('gPondT', sheet((u, v) => { const a = u * TAU, q = 1 - v; return [Math.sin(a) * (A - 0.2) * q, water, Math.cos(a) * (B - 0.2) * q]; }, 40, 1, { up: [0, 1, 0], uv: (u, v) => { const a = u * TAU, q = 1 - v; return [Math.sin(a) * A * q, Math.cos(a) * B * q]; } }));
    for (let k = 0; k < 44; k++) { const a = ((k + 0.5) / 44) * TAU, X = Math.sin(a) * A, Q = Math.cos(a) * B, t = Math.atan2(Math.sin(a) / A, Math.cos(a) / B); c.at(X, 0, Q, t, 1, () => { c.add('gGold', leaf(0.62, 0.62, 0.05, 0.05), 0, 0.2, 0.13, 0, 1, 0.12); c.add('gCutE', leaf(0.46, 0.5, 0.08, 0.05), 0, 0.2, 0.17, 0, 1, 0.12); }); }
    for (const [x, z, s, h] of [[-3.9, 0.9, 1, 0], [3.8, -0.9, 0.8, 1], [-1.2, 2.3, 0.7, 2], [1.7, 2.1, 0.9, 3], [-3.4, -1.3, 0.75, 4]]) c.at(x, water, z, h, s, () => { c.add('gPad', sheet((u, v) => { const a = 0.25 + u * (TAU - 0.5); return [Math.sin(a) * 0.62 * v, 0.03, Math.cos(a) * 0.62 * v]; }, 18, 1, { up: [0, 1, 0] }), 0.35, 0, 0.2); for (const [n, l, t] of [[8, 0.46, 1.0], [6, 0.4, 0.5], [4, 0.32, 0.18]]) ring(c, n, () => c.add('gIvory', leaf(0.22, l, 0.04, 0.2), 0, 0.03, 0.05, 0, 1, t)); c.add(G, ball(0.07, 8), 0, 0.14, 0); }); });
}
