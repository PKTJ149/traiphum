// The wild side of the glass city: rocks that carry every waterfall from ledge to ledge, basins that overflow, creepers over every edge.
import { loft, lathe, sheet, tube, circlePoly } from '../../core/geo.js';
import { lerp, clamp, smooth, fbm } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { rock as rock0, pad, cliff, whiteCol } from '../grounds.js';
const rock = (c, x, y, z, r, seed, sy = 0.75, nu = r < 0.9 ? 8 : 10, nv = r < 0.9 ? 5 : 7) => rock0(c, x, y, z, r, seed, sy, nu, nv); // small rocks need fewer faces
import { FALLS, BASIN, basinZ, edgeZ, MOUNDS, BANKS, SKYWAYS, WING, onWing, FRONTLINE, RINGS, FAR, HILLS, ISLE, START, COURT, POND, T1, T2, PAVS, PAL, DEEP, TAU, gapsOf, ringAt } from './layout.js';
import { gardenTree, bush, vines, vineRing, bedRing, pondLotus, wisteria, glassColumn, archTrim, archPts, spireOf, G } from './parts.js';

// The bed under one waterfall: a rocky channel that follows the steps of the water, its banks higher than the stream
function bed(c, f, seed, far = false) {
  const { w, k, pre, steps, hang } = f, P = [[-pre - 0.6 * k, steps[0][0] - 0.2 * k]], n = steps.length - 1;
  for (let j = 0; j < n; j++) { const [y, d] = steps[j], y1 = steps[j + 1][0]; P.push([d - 0.35 * k, y - 0.2 * k], [d + 0.05 * k, y - 0.55 * k]); if (j < n - 1) P.push([d + 0.02 * k, lerp(y, y1, 0.55)], [d + 0.3 * k, y1 - 0.2 * k]); }
  const [yl, dl] = steps[n - 1]; if (hang) P.push([dl * 0.72, yl - 1.6 * k], [dl * 0.35, yl - 3.4 * k], [-0.8 * k, yl - 4.6 * k]); else P.push([dl + 0.3 * k, lerp(yl, steps[n][0], 0.5)], [dl + 0.7 * k, steps[n][0] - 2.5]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], nv = far ? P.length + 6 : Math.min(46, Math.max(P.length * 3, Math.ceil(T / (0.95 * k)))), nu = far ? 10 : Math.max(12, Math.min(22, Math.ceil((w + 6 * k) / (0.95 * k))));
  const at = (v) => { const s = v * T; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; };
  const g = sheet((u, v) => { const [d, y] = at(v), q = u * 2 - 1, half = w / 2 + (1.7 + 1.5 * Math.min(1, v * 2.2)) * k, x = Math.sign(q) * Math.pow(Math.abs(q), 0.9) * half, b = smooth(w / 2 - 0.15 * k, w / 2 + 1.0 * k, Math.abs(x)), e = smooth(half - 0.9 * k, half, Math.abs(x)), n1 = fbm((x / k) * 0.55 + seed * 3.1, (y / k) * 0.5 + seed, 1e6, 3, seed & 31), n2 = fbm((x / k) * 1.5 + seed, ((y + d) / k) * 1.4, 1e6, 3, (seed + 5) & 31);
    return [x + (n2 - 0.5) * 0.7 * k * b, y + b * (0.25 + 1.5 * (n1 - 0.25)) * k * (1 - e) + (n2 - 0.5) * 0.3 * k - e * 0.8 * k, lerp(d, -pre * 0.7, e * 0.9) + b * (n1 - 0.35) * 2.0 * k * (1 - e) + (n2 - 0.5) * 0.35 * k]; }, nu, nv, { uv: (u, v) => [(u * (w + 6 * k)) / 7, (v * T) / 7] });
  let up = 0; for (let i = 1; i < g.n.length; i += 3) up += g.n[i] + g.n[i + 1]; if (up < 0) { for (let i = 0; i < g.n.length; i++) g.n[i] *= -1; for (let i = 0; i < g.i.length; i += 3) { const t = g.i[i + 1]; g.i[i + 1] = g.i[i + 2]; g.i[i + 2] = t; } }
  g.c = []; for (let i = 0; i < g.p.length; i += 3) { const wetness = smooth(w / 2 + 0.3 * k, w / 2 - 0.4 * k, Math.abs(g.p[i])), m = clamp(smooth(0.25, 0.75, g.n[i + 1]) * 1.05 + 0.3 * fbm(g.p[i] * 0.4, g.p[i + 1] * 0.4, 1e6, 3, 9), 0, 1) * (1 - 0.8 * wetness), s = (0.86 + 0.3 * fbm(g.p[i] * 0.3, g.p[i + 1] * 0.3, 1e6, 3, 4)) * (1 - 0.34 * wetness); g.c.push(lerp(s, 0.4, m), lerp(s * 0.99, 0.66, m), lerp(s * 1.02, 0.22, m)); }
  c.add('rock', g);
}
// One waterfall with everything that grows and lies around it. far: simple version for the distance
export function cascade(c, f, R, seed, { far = false, zone = 'wild', trees = 2, plants = true } = {}) {
  const { x, z, yaw, w, k, steps } = f, n = steps.length - 1, S = Math.sin(yaw), C = Math.cos(yaw), W = (a, d) => [x + C * a + S * d, z - S * a + C * d]; c.zone = zone;
  const lump = (a, b, d, r, sd, sy) => rock(c, a, b, d, r, sd, sy, ...(far ? [7, 5] : [])); c.at(x, 0, z, yaw, 1, () => { bed(c, f, seed, far); for (let j = 0; j < n; j++) { const [y, d] = steps[j]; for (const s of [-1, 1]) { const r = k * (0.75 + R() * 0.75) * (j ? 1 : 0.8); lump(s * (w / 2 + r * 0.5 + R() * 0.3 * k), y + 0.05 * k, d - 0.4 * k - R() * 0.5 * k, r, seed * 7 + j * 3 + s, 0.8); if (!far || j % 2) lump(s * (w / 2 + k * (1.5 + R())), y - 0.4 * k, d - 0.2 * k, k * (0.7 + R() * 0.8), seed * 5 + j * 2 + s, 0.9); }
    if (j && (!far || j === 1)) lump((R() - 0.5) * w * 0.6, y - 0.1 * k, steps[j - 1][1] + 1.1 * k, k * (0.34 + R() * 0.26), seed + j * 11, 0.9); } });
  if (!plants) return; const leafy = c.zone; c.zone = far ? 'fargrove' : 'grove';
  for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const [y, d] = steps[j], q = far ? 1 : 2; for (let i = 0; i < q; i++) { const [X, Z] = W(s * (w / 2 + k * (1.0 + i * 0.9 + R() * 0.5)), d - k * (0.7 + R() * 0.6)); if (far && (j + s) % 2) continue; bush(c, X, y + 0.35 * k, Z, k * (0.55 + R() * 0.4), R, 'bloomRose'); } }
  for (let t = 0; t < trees; t++) { const s = (t + seed) % 2 ? 1 : -1, j = Math.min(n - 1, t), [y, d] = steps[j], [X, Z] = W(s * (w / 2 + 2.0 * k), d - 0.9 * k); gardenTree(c, X, y + 0.1 * k, Z, k * (0.95 + R() * 0.5), R, 'bloomRose', { rootR: 1, far, style: ['lean', 'wide', 'mid', 'low'][(seed + t) % 4], dir: yaw + s * 0.6 }); }
  c.zone = leafy; for (let j = 0; j < n; j++) for (const s of [-1, 1]) { if (far && (j + s + seed) % 2) continue; const [y, d] = steps[j], a = s * (w / 2 + 0.35 * k), b = s * (w / 2 + 2.9 * k), [x0, z0] = W(Math.min(a, b), d + 0.35 * k), [x1, z1] = W(Math.max(a, b), d + 0.35 * k); vines(c, [[x0, y + 0.25 * k, z0], [x1, y + 0.25 * k, z1]], R, { len: 2.6 * k, k: Math.max(0.9, k * (far ? 1.25 : 0.95)), step: far ? 0.9 : 0.62, zone: far ? 'fargrove' : 'grove', dry: true }); }
}
// Rock with moss on everything that faces upwards
export const mossy = (c, g) => { let up = 0; for (let i = 1; i < g.n.length; i += 3) up += g.n[i]; if (up < 0) { for (let i = 0; i < g.n.length; i++) g.n[i] *= -1; for (let i = 0; i < g.i.length; i += 3) { const t = g.i[i + 1]; g.i[i + 1] = g.i[i + 2]; g.i[i + 2] = t; } } g.c = []; for (let i = 0; i < g.p.length; i += 3) { const m = clamp(smooth(0.3, 0.8, g.n[i + 1]) + 0.35 * fbm(g.p[i] * 0.5, g.p[i + 2] * 0.5, 1e6, 3, 9) - 0.1, 0, 1), s = 0.86 + 0.3 * fbm(g.p[i] * 0.3, g.p[i + 1] * 0.4, 1e6, 3, 4); g.c.push(lerp(s, 0.42, m), lerp(s, 0.7, m), lerp(s * 1.02, 0.22, m)); } c.add('rock', g); };
// A long bank: rises from y0 to the line given by P = [[x, y, z], ...], half as wide as w on each side
export function bank(c, P, w, y0, seed) {
  const n = P.length - 1, at = (u) => { const f = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), -(b[2] - a[2]) / l, (b[0] - a[0]) / l]; }; let L = 0; for (let i = 0; i < n; i++) L += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]);
  mossy(c, sheet((u, v) => { const [x, y, z, nx, nz] = at(u), q = v * 2 - 1, e = Math.pow(Math.abs(q), 2.4), end = Math.pow(Math.abs(u * 2 - 1), 7), f1 = fbm(u * L * 0.45 + seed * 5, q * 1.6 + seed, 1e6, 3, seed & 31) - 0.5, f2 = fbm(u * L * 1.3 + seed, q * 4 + 3, 1e6, 3, (seed + 7) & 31) - 0.5, o = q * w * (0.82 + 0.6 * e) + (f1 * 1.5 + f2 * 0.6) * Math.min(1, Math.abs(q) * 1.6), k = clamp(1 - Math.max(e, end) * 1.06, 0, 1), h = lerp(y0, y, k) + (f1 * 0.7 + f2 * 0.5) * (1 - k * 0.6); return [x + nx * o + f2 * 0.3, h, z + nz * o + f1 * 0.3]; }, Math.min(90, Math.ceil(L / 0.55)), 14, { uv: (u, v) => [(u * L) / 6, v * 1.1] }));
}
// ---------- the long pool on the lower floor that catches the water of the terrace above; its shore is made of rocks and flowers
function basin(c, R) {
  for (const s of [-1, 1]) {
    const X = (u) => s * lerp(BASIN.x0, BASIN.x1, u), P = Array.from({ length: 27 }, (_, i) => { const x = X(i / 26); return [x, T1.y + 0.85, basinZ(x, 1)]; }); c.zone = 'wild';
    c.add('water', sheet((u, v) => { const x = X(u); return [x, T1.y + 0.55, basinZ(x, v)]; }, 26, 1, { up: [0, 1, 0] })); bank(c, P, 0.95, T1.y - 0.15, 5 + s);
    const Y = Array.from({ length: 15 }, (_, i) => { const x = lerp(BASIN.x0 - 0.4, BASIN.x1 + 0.4, i / 14); return [x, edgeZ(x) + 0.55]; }); cliff(c, s > 0 ? Y : Y.map(([x, z]) => [-x, z]).reverse(), T1.y - 0.5, T2.y - 1.25, 13 + s, { bulge: 0.75, flare: 0.34, tile: 6 });
    for (const [x, , z] of P) post(x, z, 1.15, T1.y - 1, T1.y + 5); for (let i = 0; i <= 44; i++) { const x = X(i / 44); post(x, edgeZ(x) + 0.9, 1.1, T1.y - 1, T1.y + 6); }
    for (let i = 0; i < 26; i++) { const x = X((i + R()) / 26), z = basinZ(x, 1); c.zone = 'grove'; if (i % 4 !== 1) bush(c, x, T1.y + 0.8, z + (R() - 0.4) * 0.8, 0.55 + R() * 0.5, R, 'mix'); c.zone = 'wild'; if (i % 3 === 0) rock(c, x + R(), T1.y + 0.4, z + 0.9, 0.5 + R() * 0.6, i * 3 + s, 0.8); }
    for (let i = 0; i < 9; i++) { const x = X(0.1 + 0.8 * R()), z = basinZ(x, 0.62 + R() * 0.24); c.zone = 'lotus'; pad(c, x, T1.y + 0.58, z, 0.6 + R() * 0.5, R); if (i % 2) pondLotus(c, x + 0.2, T1.y + 0.58, z + 0.1, 0.9 + R() * 0.5, R); }
  }
}
// ---------- round pavilion of clear glass: eight columns, pointed arches, a dome with golden ribs and wisteria on its edge
export function dome(c, x, y, z, r, R, { n = 8, lod = 0, zone = 'side' } = {}) {
  const h = r * 1.15, y1 = h + 0.3; c.zone = zone; c.at(x, y, z, 0, 1, () => {
    c.add('opalStone', lathe([[r * 1.34, -0.7], [r * 1.34, -0.05], [r * 1.2, 0], [r * 1.2, 0.26], [r * 1.12, 0.3], [0.05, 0.3]], 40)); for (const [q, e] of [[1.34, -0.1], [1.2, 0.2]]) c.add(G, lathe([[r * q, e - 0.05], [r * q + 0.06, e], [r * q, e + 0.05]], 40));
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, m = a + Math.PI / n, w = 2 * r * Math.sin(Math.PI / n); c.at(Math.sin(a) * r, 0.3, Math.cos(a) * r, a, 1, () => glassColumn(c, h, r * 0.072, 10)); c.at(Math.sin(m) * r * Math.cos(Math.PI / n), 0.3, Math.cos(m) * r * Math.cos(Math.PI / n), m, 1, () => archTrim(c, archPts(0, w - r * 0.18, h * 0.6, h * 0.93, 'cusp'), r * 0.085, 0.05)); }
    c.add('opalStone', lathe([[r * 0.92, y1], [r * 1.08, y1 + r * 0.03], [r * 1.08, y1 + r * 0.12], [r * 1.18, y1 + r * 0.17], [r * 1.18, y1 + r * 0.2], [r * 0.9, y1 + r * 0.24]], 40)); for (const [q, e] of [[1.09, 0.06], [1.19, 0.185]]) c.add(G, lathe([[r * q, y1 + r * (e - 0.018)], [r * (q + 0.02), y1 + r * e], [r * q, y1 + r * (e + 0.018)]], 40));
    const D = (t, k = 1) => [r * 1.06 * Math.cos(t * 1.5) * k, y1 + r * 0.2 + r * 0.8 * Math.sin(t * 1.5) * k]; c.add('deckGlass', sheet((u, v) => { const [q, e] = D(v), a = u * TAU; return [Math.sin(a) * q, e, Math.cos(a) * q]; }, 32, 10, { up: [0, 1, 0] })); for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => c.add(G, tube(Array.from({ length: 9 }, (_, i) => { const [q, e] = D(i / 8, 1.012); return [0, e, q]; }), r * 0.022, 5)));
    c.at(0, y1 + r * 0.98, 0, 0, 1, () => spireOf(c, r * 0.2, { H: r * 1.15, tiers: 4, lod })); });
  wisteria(c, Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return [x + Math.sin(a) * r * 1.17, y + y1 + r * 0.16, z + Math.cos(a) * r * 1.17]; }), R, { len: r * 0.42, k: Math.max(0.8, r * 0.17), kinds: ['bloomRose', 'bloomDeep', 'bloomLilac'], zone: 'grove', fill: 0.6 });
}
// ---------- rocks and banks of flowers in the lotus pond
function shore(c, R) {
  MOUNDS.forEach((m, i) => { const n = 22, P = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU, q = m.r * (1 + 0.08 * Math.sin(a * 3 + i)); return [m.x + Math.sin(a) * q, m.z + Math.cos(a) * q]; }), dry = (a, k = 0.3) => m.falls.every(([b, w]) => Math.cos(a - b) < Math.cos(w / 2 / m.r + k)); c.zone = 'wild'; cliff(c, P, -2, m.y - 0.15, 31 + i, { bulge: 0.9, flare: 0.7, tile: 6 });
    c.add('grass', whiteCol(loft(P.slice(0, n).map(([x, z]) => [x - m.x, -(z - m.z)]).reverse(), [[1.04, m.y - 0.4], [1, m.y - 0.05], [0.6, m.y + 0.15]], { top: true })), m.x, 0, m.z); if (m.dome) dome(c, m.x, m.y + 0.25, m.z, m.dome, R); else { c.zone = 'grove'; gardenTree(c, m.x - 0.6, m.y, m.z - 0.8, 2.5, R, '!magnolia', { rootR: 1, style: 'lean', dir: -0.5, open: true }); }
    for (let k = 0; k < 22; k++) { const a = k * 2.4, low = k % 3 === 0; if (!dry(a, low ? 0.35 : 0.1)) continue; const d = m.r * (low ? 1.22 : 0.92); c.zone = 'grove'; bush(c, m.x + Math.sin(a) * d, low ? m.y * 0.35 : m.y, m.z + Math.cos(a) * d, 0.6 + R() * 0.6, R, 'mix'); }
    for (let k = 0; k < 10; k++) { const a = k * 0.66 + R() * 0.3; c.zone = 'wild'; rock(c, m.x + Math.sin(a) * (m.r * 1.35 + R()), 0.05, m.z + Math.cos(a) * (m.r * 1.35 + R()), 0.5 + R() * 0.8, k * 3 + i, 0.75); } if (m.dome) for (const [a, k] of [[1.3, '!bloomDeep'], [2.5, '!leaf'], [-2.9, '!bloomRose']]) { c.zone = 'grove'; gardenTree(c, m.x + Math.sin(a) * (m.r - 0.4), m.y - 0.1, m.z + Math.cos(a) * (m.r - 0.4), 1.5, R, k, { rootR: 1, style: 'mid', dir: a }); }
    vineRing(c, m.x, m.y, m.z, m.r * 1.03, R, { n: 24, len: m.y * 0.5, k: 0.8, zone: 'grove', skip: (x, z) => !dry(Math.atan2(x - m.x, z - m.z), 0.05) }); });
  BANKS.forEach((b, i) => { const n = b.line.length - 1, at = (t) => { const f = t * n, k = Math.min(n - 1, Math.floor(f)), q = b.line[k], w = b.line[k + 1], l = Math.hypot(w[0] - q[0], w[2] - q[2]); return [lerp(q[0], w[0], f - k), lerp(q[1], w[1], f - k), lerp(q[2], w[2], f - k), -(w[2] - q[2]) / l, (w[0] - q[0]) / l]; }; c.zone = 'wild'; bank(c, b.line, b.w, -1.2, 41 + i * 3); let L = 0; for (let k = 0; k < n; k++) L += Math.hypot(b.line[k + 1][0] - b.line[k][0], b.line[k + 1][2] - b.line[k][2]);
    c.zone = 'grove'; const m = Math.round(L * 2.3); for (let k = 0; k < m; k++) { const [x, y, z, nx, nz] = at(0.03 + (0.94 * (k + R())) / m), o = ((k % 5) / 4 - 0.5) * 2.1 * b.w, e = Math.pow(Math.abs(o) / b.w / 1.25, 2.4); bush(c, x + nx * o, lerp(y, -0.6, e) - 0.15, z + nz * o, 0.55 + R() * 0.75, R, 'mix'); }
    for (const [t, s, k] of b.trees || []) { const [x, y, z] = at(t); gardenTree(c, x, y - 0.1, z, s, R, k, { rootR: 1, style: k === '!leaf' ? 'mid' : 'wide' }); }
    c.zone = 'wild'; for (let k = 0; k < L / 2.2; k++) { const [x, , z, nx, nz] = at((k + R()) / (L / 2.2 + 1)), s = k % 2 ? 1 : -1; rock(c, x + nx * s * b.w * 1.5, 0, z + nz * s * b.w * 1.5, 0.5 + R() * 0.8, k * 7 + i, 0.75); } });
}
// ---------- green hills: three terraces of rock with lawn, big trees and hanging green on every one
function hills(c, R) {
  HILLS.forEach((h, i) => h.tiers.forEach(([r, y], j) => {
    const n = 26, wob = (a) => 1 + 0.07 * Math.sin(a * 3 + i * 2 + j) + 0.05 * Math.sin(a * 5 + i + j * 3), P = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU; return [h.x + Math.sin(a) * r * wob(a), h.z + Math.cos(a) * r * wob(a)]; }), y0 = j ? h.tiers[j - 1][1] - 1 : DEEP - 4, dry = (x, z, m) => h.falls.every(([a, w]) => { const X = x - h.x, Z = z - h.z; return X * Math.sin(a) + Z * Math.cos(a) < 0 || Math.abs(X * Math.cos(a) - Z * Math.sin(a)) > w / 2 + m; });
    c.zone = i < 2 ? 'crag' : 'hill'; cliff(c, P, y0, y - 0.2, i * 5 + j, i < 2 ? { bulge: 2.4, flare: 0.16, tile: 11, max: 130 } : { bulge: 1.5, flare: 0.16, tile: 8, max: 64 }); c.add('grass', whiteCol(loft(P.slice(0, n).map(([x, z]) => [x - h.x, -(z - h.z)]).reverse(), [[1.03, y - 0.5], [1.0, y - 0.05], [0.6, y + 0.35]], { top: true })), h.x, 0, h.z);
    for (const [q, e] of [[1.04, 0], [1.12, 0.4]]) vines(c, P.map(([x, z]) => [h.x + (x - h.x) * q, lerp(y + 0.1, Math.max(y0, -4), e), h.z + (z - h.z) * q]), R, { len: 6.5, k: 1.8, step: 0.8, zone: 'hillgrove', skip: (x, z) => !dry(x, z, 0) });
    c.zone = 'hillgrove'; const near = i === 0, m = j === 2 ? (h.dome ? 4 : 3) : 5; for (let k = 0; k < m; k++) { const a = (k / m) * TAU + i + j * 0.8, d = j === 2 ? r * (h.dome ? 0.8 : 0.45) : (r + h.tiers[j + 1][0]) / 2 + 0.6, X = h.x + Math.sin(a) * d, Z = h.z + Math.cos(a) * d; if (dry(X, Z, 2.4)) gardenTree(c, X, y, Z, (j === 2 ? 3.5 : 2.5) * (0.85 + R() * 0.4), R, 'bloomRose', { rootR: 1, far: !near, style: ['wide', 'mid', 'mid', 'lean'][(k + i + j) % 4], dir: a }); }
    if (j === 2 && h.dome) dome(c, h.x, y + 0.5, h.z, h.dome, R, { lod: 1, zone: 'hill' }); c.zone = 'hillgrove';
    for (let k = 0; k < 16; k++) { const a = R() * TAU, d = r * (0.9 + R() * 0.08), X = h.x + Math.sin(a) * d, Z = h.z + Math.cos(a) * d; if (dry(X, Z, 1)) bush(c, X, y + 0.2, Z, 1.0 + R() * 1.0, R, 'bloomRose'); }
  }));
}
// ---------- round basins one above the other in the lotus pond, every rim overflowing
export function tiers(c, x, z, k, R) {
  const T = [[5.0, 0.95], [3.1, 2.25], [1.55, 3.45]]; c.zone = 'pond'; c.at(x, 0, z, 0, k, () => { T.forEach(([r, h], j) => { const low = j ? T[j - 1][1] - 0.2 : -1.4; c.add('opalStone', lathe([[r * 0.42, low], [r * 0.46, h - 0.95], [r * 0.8, h - 0.6], [r, h - 0.2], [r, h], [r - 0.22, h], [r - 0.3, h - 0.3]], 44)); for (const [q, y] of [[r, h - 0.05], [r * 0.8, h - 0.6]]) c.add(G, lathe([[q, y - 0.08], [q + 0.1, y], [q, y + 0.08]], 44)); c.add('water', loft(circlePoly(r - 0.2, 40), [[1, h - 0.12], [1, h - 0.06]], { top: true }));
      const y1 = j ? T[j - 1][1] - 0.06 : 0.02; for (let q = 0; q < 7; q++) { const a = (q / 7) * TAU + j * 0.4, w = 0.27; c.add('stream', sheet((u, v) => { const b = a + (u - 0.5) * 2 * w, o = r + 0.1 + 0.45 * Math.sqrt(v); return [Math.sin(b) * o, lerp(h + 0.03, y1, v), Math.cos(b) * o]; }, 6, 6, {})); } });
    c.add('stream', lathe([[0.3, 3.4], [0.2, 4.4], [0.42, 4.9], [0.02, 5.2]], 10, false)); });
  c.zone = 'grove'; for (let q = 0; q < 6; q++) { const a = q * 1.05 + 0.5; bush(c, x + Math.sin(a) * 3.9 * k, 0.95 * k, z + Math.cos(a) * 3.9 * k, 0.5 * k + R() * 0.3, R, 'bloomRose'); } vineRing(c, x, 0.98 * k, z, 5.05 * k, R, { n: 26, len: 0.7, k: 0.7, step: 2.2, zone: 'grove', dry: true });
  c.zone = 'wild'; for (let q = 0; q < 6; q++) { const a = q * 1.05 + R(); rock(c, x + Math.sin(a) * 6.1 * k, 0.05, z + Math.cos(a) * 6.1 * k, 0.6 + R() * 0.7, q * 3 + x, 0.7); }
}
export function wilds(c, R) {
  FALLS.forEach((f, i) => { if (f.ring === undefined && !f.isle) cascade(c, f, R, i + 1, { trees: f.hill !== undefined || f.front || f.mound ? 0 : f.hang ? 1 : f.x > 0 === f.z > -30 ? 2 : 1, zone: 'wild', far: f.hill !== undefined }); }); hills(c, R); basin(c, R); shore(c, R);
  // the wall of rock and water between pond and lower floor
  const wetX = (x, m) => FALLS.some((f) => f.front && f.steps[0][0] < T1.y + 1 && Math.abs(f.x - x) < f.w / 2 + m); for (const [i, [x0, x1]] of [[13.2, 65.5], [-65.5, -25.6]].entries()) {
    c.zone = 'wild'; const n = Math.round((x1 - x0) / 4); cliff(c, Array.from({ length: n + 1 }, (_, k) => [lerp(x0, x1, k / n), T1.z0 - 0.4 + (k % 2) * 0.4]), -2.6, T1.y - 1.1, 3 + i, { bulge: 1.0, flare: 0.8, tile: 6 }); const m = Math.round((x1 - x0) * 1.5);
    for (let k = 0; k < m; k++) { const x = lerp(x0, x1, (k + R()) / m), v = k % 3 ? 1 : R(); if (wetX(x, k % 3 ? 0.2 : 0.9)) continue; c.zone = 'grove'; bush(c, x, lerp(0.4, T1.y - 0.9, v), T1.z0 + 0.7 + (1 - v) * 3.6, 0.7 + R() * 0.8, R, 'mix'); if (k % 4 === 0) { c.zone = 'wild'; rock(c, x, 0.1, T1.z0 + 5.4 + R() * 1.5, 0.8 + R(), k + i, 0.8); } } }
  c.zone = 'grove'; for (const [x, k] of [[28.2, '!bloomRose'], [44.9, '!leaf'], [62.6, '!bloomWhite'], [-39.9, '!bloomDeep'], [-55.1, '!leaf']]) gardenTree(c, x, T1.y - 1.2, T1.z0 + 1.6, 1.7, R, k, { rootR: 1, style: 'wide', dir: 0 }); for (const [x, y, k] of [[28.3, 4.5, '!leaf'], [45, 3, '!bloomWhite'], [-39.8, 4, '!leaf'], [-55, 5, '!bloomDeep']]) gardenTree(c, x, y, T1.z0 + 3.4, 1.25, R, k, { rootR: 1, style: 'low', dir: 0 });
  // trees and flowers on the brow of the palace terrace, between the curtains
  for (const s of [-1, 1]) { for (const [x, q, k] of [[15.2, 1.3, '!bloomRose'], [26.0, 1.5, s > 0 ? '!leaf' : '!bloomDeep'], [39.4, 1.7, s > 0 ? '!bloomDeep' : '!leaf'], [50.6, 1.6, '!bloomWhite']]) gardenTree(c, s * x, T2.y - 1.4, edgeZ(x) + 1.5, q, R, k, { rootR: 1, style: 'wide', dir: 0 }); for (let k = 0; k < 40; k++) { const x = lerp(14.6, 51.5, (k + R()) / 40); if (FALLS.some((f) => f.front && f.steps[0][0] > T1.y + 5 && Math.abs(f.x - s * x) < f.w / 2 + 0.2)) continue; bush(c, s * x, T2.y - 0.9, edgeZ(x) + 1.1 + R() * 0.7, 0.6 + R() * 0.6, R, 'mix'); } }
  // garden beds on both floors of the terrace
  for (const s of [-1, 1]) for (const [x, y, z, r, n] of [[45.5, T1.y, 22.4, 2.7, 1], [57.5, T1.y, -8.5, 3.3, 1], [63, T2.y, -57, 3.3, 1]]) { c.zone = 'terr'; bedRing(c, { x: s * x, y, z, r: r + 0.6 }, 0, TAU - 0.001, 0.4, r, R, { trees: n, size: y > T1.y ? 3.3 : 2.5, kinds: ['bloomRose'], bushes: 8, solid: true }); post(s * x, z, r - 0.1, y - 1, y + 5); }
  // wisteria along the curved arcade: over the arches on the side of the court and over its end beside the bridge
  { const w = Array.from({ length: 25 }, (_, i) => onWing(lerp(WING.a1, WING.a0, i / 24), WING.r0 - 0.5, WING.y - 0.1)); wisteria(c, w, R, { len: 2.3, k: 0.9, zone: 'grove', fill: 0.42 }); wisteria(c, [onWing(WING.a1 + 0.02, WING.r1 + 0.5, WING.y), onWing(WING.a1 + 0.02, WING.r0 - 0.6, WING.y)], R, { len: 4.6, k: 1.15, zone: 'grove', fill: 0.95, step: 0.4, kinds: ['bloomLilac'] }); }
  // creepers over the edges. A line is walked so that the outside lies on the right hand
  const line = (P, y, len, o = {}) => vines(c, P.map(([x, z]) => [x, y, z]), R, { len, k: 1.05, step: 0.75, ...o }), e = T2.e, F = FRONTLINE.map(([x, z]) => [x, z + 0.35]);
  line([[-T1.w - 0.3, T1.z1], [-T1.w - 0.3, T1.z0 + 0.3], [-9.9, T1.z0 + 0.3]], T1.y + 0.1, 4.6); line([[9.9, T1.z0 + 0.3], [T1.w + 0.3, T1.z0 + 0.3], [T1.w + 0.3, T1.z1]], T1.y + 0.1, 4.6);
  line([...F.map(([x, z]) => [-x, z]).reverse()], T2.y + 0.1, 3.6); line(F, T2.y + 0.1, 3.6); for (const s of [-1, 1]) { const q = (P) => (s > 0 ? P : P.map(([x, z]) => [-x, z]).reverse()); line(q([[e + 0.35, F[F.length - 1][1]], [e + 0.35, T2.z2]]), T2.y + 0.1, 3.4); line(q([[e, T2.z2 + 0.35], [T2.w + 0.35, T2.z2 + 0.35], [T2.w + 0.35, T2.z1 - 0.35], [0, T2.z1 - 0.35]]), T2.y + 0.1, 5.4, { k: 1.25 }); }
  for (const { dx, dz, r, deck } of PAVS) { vineRing(c, PAL.x + dx, T1.y + 0.1, PAL.z + dz, r + 1.6, R, { n: 24, len: 3.4, k: 1 }); vineRing(c, PAL.x + dx, PAL.y + deck + 0.05, PAL.z + dz, r + 0.75, R, { n: 24, len: 1.5, k: 0.8, step: 1.2 }); }
  for (const P of [...Object.values(ISLE), START]) { const g = gapsOf(P); vineRing(c, P.x, P.y + 0.1, P.z, P.r * 1.03, R, { n: 40, len: 5.2, k: 1.15, skip: (x, z) => g.some(([a, w]) => Math.cos(Math.atan2(x - P.x, z - P.z) - a) > Math.cos(w)) }); }
  vineRing(c, COURT.x, COURT.y + 0.05, COURT.z, COURT.r * 1.02, R, { a0: -0.9, a1: 2.5, n: 30, len: 2.2, k: 0.9, skip: (x) => Math.abs(x) < 14 }); vineRing(c, POND.x, 0.2, POND.z, POND.r + 1.3, R, { a0: -2.6, a1: 2.6, n: 90, len: 5, k: 1.4, zone: 'pondvine' });
}
// The city behind: rock and water between all vimanas, creepers over the viaducts, green on every floating island
export function wildCity(c, R) {
  FALLS.forEach((f, i) => { if (f.ring !== undefined) cascade(c, f, R, i + 1, { far: true, zone: f.ring ? 'far' : 'town', trees: 2 }); if (f.isle) cascade(c, f, R, i + 1, { far: true, zone: 'far', trees: 0 }); });
  RINGS.forEach((g, i) => { const n = 30, k = g[3]; vines(c, Array.from({ length: n + 1 }, (_, q) => { const [x, z] = ringAt(g, 1 - (2 * q) / n, 5.2 * k); return [x, g[1] + 0.1, z]; }), R, { len: 6 * k, k: 1.7 * k, step: 0.8, zone: i ? 'fargrove' : 'grove' }); });
  for (const [x, y, z, r] of FAR) vineRing(c, x, y, z, r * 1.02, R, { n: 30, len: r * 0.42, k: r * 0.085, step: 0.75, zone: 'fargrove' });
}
