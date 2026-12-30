// Building blocks of the human world. Fronts face +z and stand on y = 0; every function draws into the Builder c.
import * as THREE from 'three';
import { Geo, box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, circlePoly, rectPoly, redentPoly, ball } from '../../core/geo.js';
import { cloud } from '../trees.js';

const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

// Outline of an opening from its right foot over the top to its left foot. round, or pointed like a flame
export const arch = (w, h, kind = 'round', n = 7) => { const r = w / 2, P = [[r, 0]];
  if (kind === 'flat') return [[r, 0], [r, h], [-r, h], [-r, 0]];
  if (kind === 'round') { for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; P.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } }
  else { const e = r * 0.9, R = r + e, up = Math.sqrt(R * R - e * e), s = h - up, m = Math.acos(e / R); const half = Array.from({ length: n }, (_, k) => { const a = (k / (n - 1)) * m; return [Math.cos(a) * R - e, s + Math.sin(a) * R]; }); P.push(...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])); }
  P.push([-r, 0]); return P; };
const pane = (w, h, kind) => keep(`p${w},${h},${kind}`, () => flatPoly(arch(w, h, kind), 0, 1));

// One bay of a wall: an arched opening with a lit room behind it and a thin golden line round it
export function bay(c, { w, h, ow, oh, oy = 0, kind = 'round', wall = 'hStone', glass = 'hPane', trim = 'hGold', depth = 0.8, sill = true }) {
  const id = [w, h, ow, oh, oy, kind].join();
  c.add(wall, keep('w' + id + depth, () => cutWall([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], [arch(ow, oh, kind).map(([x, y]) => [x, y + oy])], depth)), 0, 0, -depth / 2);
  c.add(glass, pane(ow + 0.1, oh + 0.05, kind), 0, oy, -depth * 0.8);
  if (trim) c.add(trim, keep('t' + id, () => sweepBar(arch(ow + 0.18, oh + 0.09, kind), 0.16, 0.2, 1)), 0, oy, 0.06);
  if (sill && oy > 0.3) c.add('hTrim', box(ow + 0.5, 0.22, 0.5), 0, oy - 0.22, 0.1);
}
const pil = (h, w, d) => keep(`pil${h},${w},${d}`, () => loft(rectPoly(w, d), [[0.12, 0], [0.12, 0.5], [0, 0.62], [0, h - 0.7]], { mode: 'offset' }));
export function pilaster(c, h, w = 0.7, d = 0.5, mat = 'hTrim', cap = 'hGold') { c.add(mat, pil(h, w, d)); c.add(cap, keep(`cap${w},${d}`, () => loft(rectPoly(w, d), [[0, 0], [0.05, 0.1], [0.02, 0.18], [0.16, 0.5], [0.22, 0.54], [0.22, 0.7]], { mode: 'offset', bottom: true })), 0, h - 0.7, 0); }
// Projecting ledge along a front of length L, with a line of light tucked under it
export function ledge(c, L, y, k = 1, mat = 'hTrim', light = 'hWarm') { c.add(mat, box(L + 0.5 * k, 0.34 * k, 0.7 * k), 0, y, 0.1 * k); c.add(mat, box(L + 1.1 * k, 0.26 * k, 1.3 * k), 0, y + 0.34 * k, 0.15 * k); c.add('hGold', box(L + 1.16 * k, 0.09 * k, 1.36 * k), 0, y + 0.6 * k, 0.15 * k); if (light) c.add(light, box(L + 0.1, 0.07, 0.12), 0, y - 0.09, 0.3 * k); }
export function rail(c, L, mat = 'hRail', posts = 5.6) { // balustrade along x, standing on y = 0
  const g = new Geo(); g.quad([-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, 1, 0], [-L / 2, 1, 0], [0, 0, L, 0, L, 1, 0, 1]); c.add(mat, g, 0, 0, 0.07); c.add(mat, g, 0, 0, -0.07);
  c.add('hTrim', box(L, 0.13, 0.34), 0, 1, 0); c.add('hTrim', box(L, 0.1, 0.3), 0, 0, 0); const n = Math.max(1, Math.round(L / posts)); for (let k = 0; k <= n; k++) c.add('hTrim', box(0.42, 1.25, 0.42), -L / 2 + (L * k) / n, 0, 0);
}
export function needle(c, r, h, mat = 'hGold', seg = 8) { c.add(mat, keep(`n${r},${h},${seg}`, () => lathe([[r, 0], [r * 1.15, h * 0.03], [r * 0.5, h * 0.08], [r * 0.62, h * 0.12], [r * 0.3, h * 0.2], [r * 0.42, h * 0.24], [r * 0.16, h * 0.34], [r * 0.2, h * 0.37], [r * 0.07, h * 0.55], [0.01, h]], seg))); }

// ---------- domes
const profile = (r, h, onion, m = 14) => Array.from({ length: m + 1 }, (_, k) => { const t = k / m; if (!onion) return [r * Math.cos((t * Math.PI) / 2), h * Math.sin((t * Math.PI) / 2)]; const b = r * (1 + 0.16 * Math.sin(Math.min(1, t * 2.3) * Math.PI)) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), 0.62); return [Math.max(b, 0.01) * (1 - 0.0 * t), h * t]; });
export function dome(c, r, { h = r, mat = 'hDomeSky', onion = false, ribs = 12, seg = 32, tip = r * 0.75, lantern = true, open = 1 } = {}) {
  const P = profile(r, h, onion); c.add(mat, keep(['d', r, h, onion, seg].join(), () => { const g = new Geo(), n = P.length; for (let j = 0; j < n; j++) { const a = P[Math.max(0, j - 1)], b = P[Math.min(n - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let k = 0; k <= seg; k++) { const q = (k / seg) * Math.PI * 2, s = Math.sin(q), e = Math.cos(q); g.vert(s * P[j][0], P[j][1], e * P[j][0], (s * dy) / l, -dx / l, (e * dy) / l, k / seg, j / (n - 1)); } } for (let j = 0; j < n - 1; j++) for (let k = 0; k < seg; k++) { const a = j * (seg + 1) + k, b = a + seg + 1; g.i.push(a, a + 1, b + 1, a, b + 1, b); } return g; }));
  for (let k = 0; k < ribs; k++) { const a = (k / ribs) * Math.PI * 2; c.add('hGold', keep(['r', r, h, onion].join(), () => tube(P.slice(0, -1).filter((_, j) => j % 2 === 0 || j > 10).map(([x, y]) => [0, y, x * 1.004]), Math.max(0.06, r * 0.013), 4)), 0, 0, 0, a); }
  c.add('hGold', keep('dr' + r, () => lathe([[r * 1.05, -r * 0.05], [r * 1.09, 0], [r * 1.03, r * 0.05], [r, r * 0.055]], seg)));
  if (lantern) { const q = r * 0.15; c.add('hGold', lathe([[q * 1.5, -q * 0.5], [q * 1.6, 0], [q, q * 0.2]], 12), 0, h * 0.985, 0); c.add('hWarm', lathe([[q * 0.8, 0], [q * 0.8, q * 1.6]], 10), 0, h * 0.985 + q * 0.2, 0); for (let k = 0; k < 6; k++) c.add('hGold', box(q * 0.2, q * 1.7, q * 0.2), Math.sin(k * 1.047) * q, h * 0.985 + q * 0.1, Math.cos(k * 1.047) * q, k * 1.047); c.add('hGold', lathe([[q * 1.35, 0], [q * 1.2, q * 0.3], [q * 0.5, q * 1.1], [0.01, q * 1.3]], 12), 0, h * 0.985 + q * 1.75, 0); c.at(0, h * 0.985 + q * 2.8, 0, 0, 1, () => needle(c, q * 0.5, tip)); }
  else c.at(0, h * 0.97, 0, 0, 1, () => needle(c, r * 0.09, tip));
}
// Ring of tall windows with pillars between them; the round wall under a dome
export function drum(c, r, h, n = 16, { wall = 'hStone', glass = 'hPane', kind = 'round', body = 'hTrim', light = 'hWarm' } = {}) {
  c.add(wall, lathe([[r * 0.95, 0], [r * 0.95, h]], n * 2)); const w = (2 * Math.PI * r) / n; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; c.at(Math.sin(a) * r * 0.955, h * 0.12, Math.cos(a) * r * 0.955, a, 1, () => { const g = +(w * 0.5).toFixed(2), t = +(h * 0.74).toFixed(2); c.add(glass, pane(g, t, kind)); c.add('hGold', keep(`dt${g},${t},${kind}`, () => sweepBar(arch(g + 0.12, t + 0.06, kind, 5), w * 0.05, w * 0.05, 1)), 0, 0, 0.04); }); const b = a + Math.PI / n; c.at(Math.sin(b) * r, 0, Math.cos(b) * r, b, 1, () => pilaster(c, h, w * 0.16, w * 0.16, body)); }
  const R = r * 1.02, e = r * 0.02 + 0.12; c.add('hTrim', lathe([[R, 0], [R + e, h * 0.04], [R + e * 1.8, h * 0.05], [R + e * 1.8, h * 0.1], [R * 0.9, h * 0.1]], n * 2), 0, h * 0.97, 0); c.add('hTrim', lathe([[R + e, 0], [R + e, h * 0.05], [R, h * 0.07]], n * 2)); if (light) c.add(light, lathe([[R + e * 0.2, 0], [R + e * 0.2, 0.09]], n * 2), 0, h * 0.95, 0);
}
// A round hall: steps, ring of columns, drum and dome
export function rotunda(c, r, { mat = 'hDomeSky', col = 'hLapis', n = 14, h = r * 0.95, onion = false, wall = 'hStone', glass = 'hPane' } = {}) {
  c.add('hTrim', lathe([[r * 1.22, 0], [r * 1.22, r * 0.05], [r * 1.16, r * 0.05], [r * 1.16, r * 0.1], [0.1, r * 0.1]], 40)); const y = r * 0.1;
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; column(c, Math.sin(a) * r * 1.03, y, Math.cos(a) * r * 1.03, h, r * 0.052, col); } c.at(0, y, 0, 0, 1, () => drum(c, r * 0.8, h, n, { wall, glass, kind: 'pointed' }));
  c.add('hTrim', lathe([[0.5, h], [r * 1.08, h], [r * 1.1, h + r * 0.06], [r * 1.16, h + r * 0.08], [r * 1.16, h + r * 0.14], [r * 0.9, h + r * 0.15]], 40), 0, y, 0); c.add('hWarm', lathe([[r * 1.03, h - 0.12], [r * 1.03, h - 0.02]], 40), 0, y, 0); c.add('hGold', lathe([[r * 1.17, h + r * 0.10], [r * 1.17, h + r * 0.125]], 40), 0, y, 0);
  c.at(0, y + h + r * 0.14, 0, 0, 1, () => { c.add(wall, lathe([[r * 0.9, 0], [r * 0.9, r * 0.12]], 32)); c.at(0, r * 0.12, 0, 0, 1, () => dome(c, +(r * 0.88).toFixed(2), { mat, onion, h: +(r * (onion ? 1.1 : 0.8)).toFixed(2), ribs: n })); });
}
// Round pillar of lapis with a silver flower for a head
export function column(c, x, y, z, h, r, mat = 'hLapis', cap = 'hSilver') { c.add(mat, keep(`c${r},${h}`, () => lathe([[r, h * 0.05], [r * 1.02, h * 0.3], [r * 0.88, h * 0.86]], 12, false)), x, y, z); c.add(cap, keep(`cb${r},${h}`, () => lathe([[r * 1.45, 0], [r * 1.45, h * 0.02], [r * 1.2, h * 0.03], [r * 1.25, h * 0.045], [r * 1.02, h * 0.055]], 12)), x, y, z); c.add(cap, keep(`cc${r},${h}`, () => lathe([[r * 0.95, 0], [r * 1.02, h * 0.01], [r * 0.95, h * 0.02], [r * 1.15, h * 0.07], [r * 1.75, h * 0.125], [r * 1.8, h * 0.14], [0.01, h * 0.14]], 12)), x, y + h * 0.86, z); }
export const crystalGeo = (r, h, n = 6) => keep(`x${r},${h},${n}`, () => { const g = new Geo(), P = [[0.62, 0], [1, 0.16], [0.86, 0.72]]; for (let j = 0; j < 2; j++) for (let k = 0; k < n; k++) { const f = (q, [a, b]) => [Math.sin((q / n) * 6.2832) * a * r, b * h, Math.cos((q / n) * 6.2832) * a * r]; g.quad(f(k, P[j]), f(k + 1, P[j]), f(k + 1, P[j + 1]), f(k, P[j + 1])); } for (let k = 0; k < n; k++) { const f = (q) => [Math.sin((q / n) * 6.2832) * 0.86 * r, 0.72 * h, Math.cos((q / n) * 6.2832) * 0.86 * r]; g.tri(f(k), f(k + 1), [0, h, 0]); } return g; });
export function crystals(c, r, R, mat = 'hCrystal') { c.add(mat, crystalGeo(r, r * 5)); for (let k = 0; k < 7; k++) { const a = k * 0.9 + R() * 0.5, s = 0.35 + R() * 0.45; c.add(mat, crystalGeo(r, r * 5), Math.sin(a) * r * 1.3, 0, Math.cos(a) * r * 1.3, a, s, 0.28 + R() * 0.3); } }
// Lamp post with a crystal between silver leaves
export function lamp(c, x, y, z, h = 5, mat = 'hCrystal') { c.at(x, y, z, 0, 1, () => { c.add('hLapis', loft(rectPoly(0.9, 0.9), [[0, 0], [0, 0.9]], { mode: 'offset', top: true })); c.add('hSilver', box(1.06, 0.12, 1.06), 0, 0.9, 0); c.add('hSilver', keep('lp' + h, () => lathe([[0.2, 0], [0.11, 0.3], [0.09, h - 1.6], [0.3, h - 1.2], [0.42, h - 1.05], [0.2, h - 1]], 8)), 0, 1, 0); c.add(mat, crystalGeo(0.36, 1.5), 0, h, 0); for (let k = 0; k < 4; k++) c.add('hSilver', box(0.05, 1.25, 0.05), Math.sin(k * 1.571 + 0.785) * 0.42, h, Math.cos(k * 1.571 + 0.785) * 0.42); c.add('hSilver', keep('lt', () => lathe([[0.52, 0], [0.4, 0.12], [0.1, 0.5], [0.01, 0.9]], 8)), 0, h + 1.2, 0); }); }
// Long banner on a pole: deep blue with a golden sun
export function banner(c, x, y, z, ry, h = 12, w = 2.2) { c.at(x, y, z, ry, 1, () => { c.add('hGold', lathe([[0.4, 0], [0.4, 0.3], [0.12, 0.6], [0.09, h], [0.22, h + 0.1], [0.01, h + 0.9]], 8)); c.add('hGold', box(w + 0.7, 0.14, 0.14), 0, h - 0.7, 0.25); const L = h * 0.56; for (const s of [1, -1]) { const g = new Geo(), t = s * 0.02; const P = [[-w / 2, 0], [-w / 2, -L], [0, -L - w * 0.5], [w / 2, -L], [w / 2, 0]].map(([a, b]) => [a, b, 0.26 + t]); const f = (...q) => (s > 0 ? g.tri(...q) : g.tri(q[0], q[2], q[1])); f(P[0], P[1], P[3]); f(P[0], P[3], P[4]); f(P[1], P[2], P[3]); c.add('hNavy', g, 0, h - 0.7, 0); } sun(c, 0, h - 0.7 - L * 0.38, 0.29, w * 0.36); sun(c, 0, h - 0.7 - L * 0.38, 0.23, w * 0.36, Math.PI); c.add('hGold', box(w, 0.07, 0.07), 0, h - 0.9 - L * 0.86, 0.26); }); }
export function sun(c, x, y, z, r, ry = 0) { c.at(x, y, z, ry, 1, () => { c.add('hWarm', keep('sd', () => { const g = new Geo(), n = 32; const R = (k) => (k % 2 ? 0.34 : k % 4 ? 0.72 : 1); for (let k = 0; k < n; k++) { const f = (q) => { const a = (q / n) * 6.2832; return [Math.sin(a) * R(q), Math.cos(a) * R(q), 0]; }; g.tri([0, 0, 0], f(k + 1), f(k)); } return g; }), 0, 0, 0, 0, r); }); }

// The golden triangles over the avenue: granite outside, polished gold on the inner faces, light at the foot
export function triangle(c, w, h, b = 3, d = 3.4) { // w: clear width at the foot, h: height inside
  const T = Math.atan2(h, w / 2), k = b / Math.sin(T), kh = b / Math.cos(T); const O = [[w / 2 + k, 0], [0, h + kh], [-w / 2 - k, 0]], I = [[w / 2, 0], [0, h], [-w / 2, 0]], L = Math.hypot(O[0][0], O[1][1]);
  for (const s of [1, -1]) { const p = (q, z) => [q[0] * s, q[1], z], g = new Geo(), e = new Geo(), n = new Geo(), z = d / 2; const Q = (G, a, b2, c2, d2, uv) => (s > 0 ? G.quad(a, b2, c2, d2, uv) : G.quad(b2, a, d2, c2, uv && [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]])); const m = b / 2;
    Q(g, p(I[0], z), p(O[0], z), p(O[1], z), p(I[1], z), [-m, 0, m, 0, m, L, -m, L]); Q(g, p(O[0], -z), p(I[0], -z), p(I[1], -z), p(O[1], -z), [m, 0, -m, 0, -m, L, m, L]); Q(e, p(O[0], z), p(O[0], -z), p(O[1], -z), p(O[1], z)); Q(n, p(I[0], -z), p(I[0], z), p(I[1], z), p(I[1], -z)); c.add('hGrave', g); c.add('hGold', e); c.add('hGold', n);
    c.add('hWarm', tube([[s * (w / 2 + 0.05), 0.4, z + 0.03], [0, h + 0.1, z + 0.03]], 0.09, 4)); c.add('hWarm', tube([[s * (w / 2 + 0.05), 0.4, -z - 0.03], [0, h + 0.1, -z - 0.03]], 0.09, 4));
    c.add('hTrim', box(k * 1.5, 1.4, d * 1.5), s * (w / 2 + k / 2), -0.2, 0); c.add('hGold', box(k * 1.54, 0.16, d * 1.54), s * (w / 2 + k / 2), 1.2, 0); }
  c.at(0, h + kh - 0.4, 0, 0, 1, () => { c.add('hCrystal', crystalGeo(0.8, 3.6)); });
}
export const greens = (c, x, y, z, w, d, R, n = 5, flower = 0.4) => { for (let k = 0; k < n; k++) cloud(c, R() < flower ? (R() < 0.5 ? 'pink' : 'bloomJaca') : 'leaf', x + (R() - 0.5) * w, y, z + (R() - 0.5) * d, 0.9 + R() * 0.8, 0.7 + R() * 0.5, 16, 0.34, R); };

// ---------- towers for the skyline: few pieces, the windows are in the surface
const fins = (c, r, y0, y1, n, off = 0, mat = 'hGold', t = 0.5) => { for (let k = 0; k < n; k++) { const a = ((k + off) / n) * 6.2832; c.add(mat, box(t, y1 - y0, t), Math.sin(a) * r, y0, Math.cos(a) * r, a); } };
export function spireTower(c, r, H, mat = 'hTowerB', { tiers = 4, tip = 0.34, light = 'hWarm', fin = 'hGold', poly = 0 } = {}) { // steps back as it rises, slim points on every corner, a long needle on top
  let y = 0, q = r; const body = H * (1 - tip), P = (s) => (poly ? circlePoly(s, poly) : redentPoly(s, 0.62, 0.84)); for (let k = 0; k < tiers; k++) { const h = body * [0.4, 0.27, 0.19, 0.14, 0.1][k] * (tiers === 3 ? 1.163 : tiers === 5 ? 0.91 : 1), s = q; c.add(mat, loft(P(s), [[1, 0], [1, h]], { top: true }), 0, y, 0);
    c.add('hTrim', loft(P(s), [[1, 0], [1.07, h * 0.01 + 0.3], [1.07, 1.1], [0.9, 1.15]], {}), 0, y + h - 0.6, 0); c.add(light, loft(P(s * 1.012), [[1, 0], [1, 0.22]]), 0, y + h - 1.2, 0);
    for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const a = i * 1.5708, X = Math.cos(a) * s + Math.cos(a + 1.5708) * s * 0.66 * e, Z = Math.sin(a) * s + Math.sin(a + 1.5708) * s * 0.66 * e; if (s < 2.2) continue; c.add('hTrim', box(s * 0.09, h + s * 0.4, s * 0.09), X, y, Z); c.at(X, y + h + s * 0.4, Z, 0, 1, () => needle(c, +(s * 0.07).toFixed(2), +(s * 0.75).toFixed(2), fin, 5)); }
    y += h; q *= 0.74; }
  c.at(0, y, 0, 0, 1, () => { c.add(mat, loft(P(q * 0.9), [[1, 0], [0.62, H * tip * 0.24], [0.2, H * tip * 0.5]], {})); c.at(0, H * tip * 0.46, 0, 0, 1, () => needle(c, q * 0.26, H * tip * 0.56, fin, 6)); }); }
export function podTower(c, r, H, mat = 'hTowerA', light = 'hViolet') { // smooth and swelling, with golden lines that run up and meet at the tip
  const P = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return [r * (0.78 + 0.5 * Math.sin(Math.min(1, t * 1.25) * 2.4)) * Math.pow(1 - Math.pow(t, 3.2), 0.75) + 0.05, H * t]; }); c.add(mat, lathe(P, 16, false)); for (let k = 0; k < 8; k++) c.add('hGold', tube(P.slice(0, -1).map(([a, y]) => [0, y, a * 1.01]), r * 0.035, 3), 0, 0, 0, (k / 8) * 6.2832); for (const j of [3, 6, 8]) c.add(light, lathe([[P[j][0] * 1.03, 0], [P[j][0] * 1.05, 0.5], [P[j][0] * 1.03, 1]], 16), 0, P[j][1], 0); c.at(0, H * 0.985, 0, 0, 1, () => needle(c, r * 0.09, H * 0.2, 'hGold', 5)); }
export function gardenTower(c, r, H, R, mat = 'hTowerA') { // round floors with gardens on their edges
  const n = 4 + Math.floor(R() * 3); let y = 0; for (let k = 0; k < n; k++) { const h = (H / n) * (1.15 - 0.06 * k), s = r * (1 - 0.13 * k); c.add(mat, lathe([[s, 0], [s, h]], 18), 0, y, 0); c.add('hTrim', lathe([[s, 0], [s * 1.16, 0.4], [s * 1.18, 1.2], [s * 0.7, 1.2]], 18), 0, y + h - 1, 0); c.add('hWarm', lathe([[s * 1.1, 0], [s * 1.1, 0.16]], 18), 0, y + h - 1.1, 0); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + R(); cloud(c, 'leaf', Math.sin(a) * s * 1.02, y + h + 0.6, Math.cos(a) * s * 1.02, 2.2 + R() * 1.4, 1.5 + R(), 9, 0.95, R); } y += h; } c.at(0, y, 0, 0, 1, () => dome(c, +(r * 0.42).toFixed(2), { mat: 'hDomeGlass', ribs: 8, seg: 16, tip: r * 1.6, lantern: false })); }
export function slabTower(c, w, d, H, mat = 'hTowerA', light = 'hCyan', R = () => 0.5) { // slim ribs, planted ledges, a stepped crown
  let y = 0, W = w, D = d; for (const f of [0.5, 0.3, 0.2]) { const h = H * f; c.add(mat, loft(rectPoly(W, D), [[0, 0], [0, h]], { mode: 'offset', top: true }), 0, y, 0); const nx = Math.round(W / 3.2), nz = Math.round(D / 3.2); for (let k = 0; k <= nx; k++) for (const s of [-1, 1]) c.add(k % nx ? 'hTrim' : 'hGold', box(k % nx ? 0.28 : 0.6, h + (k % nx ? 1 : 3.4), 0.5), -W / 2 + (k * W) / nx, y, (s * D) / 2); for (let k = 1; k < nz; k++) for (const s of [-1, 1]) c.add('hTrim', box(0.5, h + 1, 0.28), (s * W) / 2, y, -D / 2 + (k * D) / nz);
    y += h; c.add('hTrim', loft(rectPoly(W, D), [[0.2, 0], [1.1, 0.4], [1.1, 1], [-2, 1]], { mode: 'offset' }), 0, y - 0.8, 0); c.add(light, loft(rectPoly(W, D), [[1.14, 0], [1.14, 0.22]], { mode: 'offset' }), 0, y - 0.35, 0); for (let k = 0; k < 6; k++) cloud(c, 'leaf', (R() - 0.5) * W, y + 0.8, (k % 2 ? 1 : -1) * D * 0.46, 2, 1.4, 8, 0.8, R); W *= 0.72; D *= 0.72; }
  c.at(0, y, 0, 0, 1, () => { c.add('hTowerB', loft(rectPoly(W, D), [[0, 0], [0, H * 0.06], [-W * 0.36, H * 0.13]], { mode: 'offset' })); c.at(0, H * 0.12, 0, 0, 1, () => needle(c, W * 0.09, H * 0.24, 'hGold', 6)); }); }
export { box, loft, lathe, tube, sheet, Geo, rectPoly, circlePoly, redentPoly, ball, THREE };
