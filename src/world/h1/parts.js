// Building parts shared by the four cities: fortress walls with golden battlements, towers, great columns, gates, thrones.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, flatPoly, cutWall, rectPoly, redentPoly, circlePoly, ball } from '../../core/geo.js';
import { gemStone, crown, gable, column, windowBay, lampFinial, spire } from '../thai.js';
import { archPts, archTrim, petalGeo, lantern } from '../palace.js';
import * as P from './figures.js';

const RED = redentPoly(1), TAU = 6.28319;
// Soft lotus leaf: broad hips, a drawn-in flame tip and a rounded face. `both` adds the back for leaves seen from two sides.
const LW = [0.66, 0.96, 1, 0.74, 0.4, 0.17, 0.03];
export function leaf(w, h, t = w * 0.25, bend = 0, both = false, nu = 2) {
  const one = (s) => sheet((u, v) => { const x = (u - 0.5) * 2, k = v * 6, i = Math.min(5, Math.floor(k)), q = LW[i] + (LW[i + 1] - LW[i]) * (k - i); return [x * q * w * 0.5, v * h, s * t * (1 - x * x) * (1 - v * 0.75) + bend * v * v]; }, nu, 6, { up: [0, 0, s] });
  const g = one(1); if (both) { const b = one(-1), n = g.p.length / 3; g.p.push(...b.p); g.n.push(...b.n); g.uv.push(...b.uv); g.i.push(...b.i.map((q) => q + n)); }
  return g;
}
// small jewel for repeated ornaments: a plain gold collar with a cut stone, a third of the cost of a full gemStone
export const gemLite = (c, mat, x, y, z, r, ry = 0) => c.at(x, y, z, ry, 1, () => { c.add('goldPlain', lathe([[r * 1.42, 0], [r * 1.36, r * 0.3], [r * 0.98, r * 0.34]], 9), 0, 0, 0, 0, 1, Math.PI / 2); c.add(mat, loft(circlePoly(r, 7), [[1.03, r * 0.2], [0.6, r * 0.62]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); });
export const flower = (c, x, y, z, r, mat = 'gem', n = 8, ry = 0) => c.at(x, y, z, ry, 1, () => { for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = k % 2; c.add('goldPlain', leaf(r * 0.72, r * (b ? 1.15 : 1.6), r * 0.14), Math.sin(a) * r * 0.9, Math.cos(a) * r * 0.9, 0, 0, 1, 0, -a); } (r < 0.3 ? gemLite : gemStone)(c, mat, 0, 0, 0.04, r * 0.8); });

// ---------- fortress wall along x, facing +z, top at y=0, foot at -H
export function fortWall(c, L, H, { bay = 4.4, rows = H > 9 ? 2 : 1 } = {}) {
  c.add('marble', loft(rectPoly(L + 0.3, 1.3), [[0.5, -H - 1.2], [0.5, -H + 0.35], [0.25, -H + 0.6], [0.25, -H + 0.85], [0.05, -H + 1.05]], { mode: 'offset' }), 0, 0, -0.6);
  c.add('goldPlain', loft(rectPoly(L + 0.3, 1.3), [[0.05, -H + 1.05], [0.16, -H + 1.12], [0.16, -H + 1.3], [0, -H + 1.4]], { mode: 'offset' }), 0, 0, -0.6);
  c.add('panel', box(L, H - 1.5, 0.3), 0, -H + 1.2, -0.42);
  c.add('gold', loft(rectPoly(L + 0.2, 1.3), [[-0.1, -1.5], [0.1, -1.35], [0.02, -1.1], [0.14, -0.8], [0.4, -0.45], [0.4, -0.22], [0.3, 0]], { mode: 'offset', top: true }), 0, 0, -0.6);
  const n = Math.max(1, Math.round(L / bay)), w = L / n, h0 = -H + 1.4, h1 = -1.5, hh = (h1 - h0) / rows;
  for (let k = 0; k <= n; k++) { const x = -L / 2 + k * w; c.add('gold', loft(rectPoly(0.62, 0.62), [[0.1, h0], [0.1, h0 + 0.35], [0, h0 + 0.5], [0, h1 - 0.9], [0.1, h1 - 0.75], [0.03, h1 - 0.55], [0.18, h1 - 0.1], [0.18, h1 + 0.1]], { mode: 'offset' }), x, 0, -0.3); c.add('goldPlain', leaf(0.72, 1.5, 0.1), x, h0 + 0.5, 0.06); c.add('goldPlain', leaf(0.62, 1.1, 0.1), x, h1 - 0.7, 0.06, 0, 1, 0, Math.PI); gemStone(c, 'gem', x, (h0 + h1) / 2, 0.02, 0.17); }
  for (let k = 0; k < n; k++) for (let r = 0; r < rows; r++) c.at(-L / 2 + (k + 0.5) * w, h0 + (r + 0.5) * hh, -0.24, 0, 1, () => {
    const a = w / 2 - 0.62, b = hh / 2 - 0.28, q = Math.min(a, b);
    c.add('velvet', box(2 * a, 2 * b, 0.04), 0, -b, 0); c.add('goldPlain', cutWall([[-a, -b], [a, -b], [a, b], [-a, b]], [[[a - 0.13, b - 0.13], [-a + 0.13, b - 0.13], [-a + 0.13, -b + 0.13], [a - 0.13, -b + 0.13]]], 0.16), 0, 0, 0.05);
    flower(c, 0, 0, 0.06, q * 0.27); for (const s of [-1, 1]) { c.add('goldPlain', leaf(q * 0.5, b - q * 0.5, 0.07), 0, s * q * 0.44, 0.05, 0, 1, 0, s > 0 ? 0 : Math.PI); c.add('goldPlain', leaf(q * 0.42, a - q * 0.55, 0.07), s * q * 0.48, 0, 0.05, 0, 1, 0, -s * 1.5708); for (const t of [-1, 1]) c.add('goldPlain', leaf(q * 0.4, q * 0.62, 0.06), s * (a - 0.16), t * (b - 0.16), 0.05, 0, 1, 0, Math.atan2(s, -t) + Math.PI * 0 + (t > 0 ? 0 : 0)); }
  });
}
// golden battlements: a low jewelled parapet crowned with lotus-leaf merlons
export function crenel(c, L, { gap = 1.15, post = 4 } = {}) {
  const n = Math.max(1, Math.round(L / gap)), d = L / n;
  c.add('marble', loft(rectPoly(L, 0.5), [[0.06, 0], [0.06, 0.14], [0, 0.2], [0, 0.66]], { mode: 'offset' })); c.add('goldPlain', loft(rectPoly(L, 0.5), [[0, 0.66], [0.09, 0.72], [0.09, 0.86], [0.02, 0.9]], { mode: 'offset', top: true }));
  for (let k = 0; k < n; k++) { const x = -L / 2 + (k + 0.5) * d; c.add('goldPlain', leaf(d * 0.98, 1.02, 0.2, 0, true), x, 0.86, 0); gemLite(c, 'gem', x, 1.18, 0.1, 0.09); if (k) c.add('goldPlain', leaf(d * 0.4, 0.62, 0.12, 0, true), x - d / 2, 0.86, 0.02); for (const f of [1, -1]) c.add('velvet', box(d * 0.7, 0.28, 0.03), x, 0.3, f * 0.25); }
  if (post) { const m = Math.max(1, Math.round(L / (gap * post))); for (let k = 0; k <= m; k++) c.at(-L / 2 + (k / m) * L, 0, 0, 0, 1, () => { c.add('gold', loft(rectPoly(0.52, 0.52), [[0.1, 0], [0.1, 0.3], [0, 0.42], [0, 1.2], [0.12, 1.36], [0.12, 1.5]], { mode: 'offset', top: true })); c.add('goldPlain', lathe([[0.3, 0], [0.34, 0.08], [0.16, 0.2], [0.24, 0.32], [0.26, 0.5], [0.12, 0.72], [0.16, 0.8], [0.06, 1.05], [0.09, 1.12], [0.003, 2.1]], 8), 0, 1.5, 0); }); }
}
// corner tower: square, jewelled, with a lit window on each face and a slender golden spire
export function tower(c, r, H, h, { spireH = r * 6.2, lit = 'glow' } = {}) {
  const lev = (y0, y1, R, win) => {
    c.add('panel', loft(RED, [[R, y0], [R, y1]])); c.add('goldPlain', loft(RED, [[R * 1.0, y0], [R * 1.08, y0 + 0.12], [R * 1.08, y0 + 0.5], [R * 1.0, y0 + 0.62]])); c.add('gold', loft(RED, [[R, y1 - 1.0], [R * 1.05, y1 - 0.9], [R * 1.02, y1 - 0.7], [R * 1.2, y1 - 0.15], [R * 1.2, y1 + 0.1]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (const s of [-1, 1]) for (const [x, z] of [[0.93, 0.7], [0.7, 0.93]]) if (z > x) c.add('gold', loft(rectPoly(R * 0.14, 0.2), [[0.04, y0 + 0.5], [0, y0 + 0.8], [0, y1 - 1.1], [0.08, y1 - 0.85]], { mode: 'offset' }), s * x * R, 0, z * R); const wy = y0 + (y1 - y0) * 0.16, wh = (y1 - y0) * 0.66; if (win) c.at(0, wy, R * 1.0, 0, 1, () => windowBay(c, R * 0.62, wh, lit)); else flower(c, 0, (y0 + y1) / 2, R * 1.0, Math.min(0.42, R * 0.18)); for (const s of [-1, 1]) flower(c, s * R * 0.47, y0 + (y1 - y0) * 0.5, R * (win ? 1.0 : 1.0), R * 0.07, 'gem', 6); });
  };
  c.add('marble', loft(RED, [[r * 1.24, -H - 1.2], [r * 1.24, -H + 0.5], [r * 1.12, -H + 0.9], [r * 1.04, -H + 1.2]]));
  lev(-H + 1, 0, r, false); lev(0.05, h * 0.62, r * 0.9, true); lev(h * 0.62 + 0.05, h, r * 0.72, true);
  c.at(0, h, 0, 0, 1, () => crown(c, r * 0.98, { H: spireH, tiers: 5 }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) c.at(x * r * 0.86, h * 0.62 + 0.1, z * r * 0.86, 0, 1, () => crown(c, r * 0.24, { H: r * 1.9, tiers: 3, lod: 1 }));
}
// tall round column with jewelled gold bands
export function shaft(c, h, r, { mat = 'shaft', bands = true, seg = 24 } = {}) {
  c.add('marble', lathe([[r * 1.62, 0], [r * 1.62, r * 0.35], [r * 1.45, r * 0.5]], seg)); c.add('gold', lathe([[r * 1.45, r * 0.5], [r * 1.5, r * 0.6], [r * 1.34, r * 0.95], [r * 1.2, r * 1.05], [r * 1.26, r * 1.2], [r * 1.04, r * 1.5]], seg)); c.add(mat, lathe([[r, r * 1.4], [r * 0.97, h * 0.55], [r * 0.87, h - r * 2.6]], seg, false));
  for (let k = 0; k < 8; k++) c.at(0, r * 1.35, 0, (k / 8) * TAU, 1, () => c.add('goldPlain', leaf(r * 0.8, r * (k % 2 ? 1.0 : 1.7), r * 0.1, 0, false, 4), 0, 0, r * 0.99));
  if (bands) for (const [b, bh] of [[h * 0.3, r * 1.1], [h * 0.68, r * 0.8]]) { c.add('gold', lathe([[r * 0.95, b], [r * 1.1, b + 0.08], [r * 1.06, b + 0.16], [r * 1.06, b + bh - 0.16], [r * 1.1, b + bh - 0.08], [r * 0.92, b + bh]], seg)); for (let k = 0; k < 8; k++) c.at(0, b + bh / 2, 0, (k / 8) * TAU, 1, () => gemLite(c, 'gem', 0, 0, r * 1.05, r * 0.2)); for (let k = 0; k < 8; k++) c.at(0, b, 0, ((k + 0.5) / 8) * TAU, 1, () => { c.add('goldPlain', leaf(r * 0.55, r * 0.8, r * 0.08), 0, bh, r * 1.0); c.add('goldPlain', leaf(r * 0.55, r * 0.8, r * 0.08), 0, 0, r * 1.02, 0, 1, 0, Math.PI); }); }
  c.add('gold', lathe([[r * 0.87, h - r * 2.7], [r * 1.04, h - r * 2.5], [r * 0.92, h - r * 2.2], [r * 1.15, h - r * 1.2], [r * 1.65, h - r * 0.5], [r * 1.65, h - r * 0.25], [r * 1.4, h]], seg)); for (let k = 0; k < 10; k++) c.at(0, h - r * 2.3, 0, (k / 10) * TAU, 1, () => c.add('goldPlain', leaf(r * 0.62, r * 1.6, r * 0.1, r * 0.5), 0, 0, r * 0.95));
}
export const pedestal = (c, w, h) => { c.add('marble', loft(rectPoly(w, w), [[0.16, 0], [0.16, 0.2], [0, 0.36], [0, h - 0.4], [0.14, h - 0.24], [0.14, h]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(w, w), [[0.01, h - 0.42], [0.1, h - 0.34], [0.15, h - 0.22], [0.15, h - 0.1]], { mode: 'offset' })); c.add('goldPlain', loft(rectPoly(w, w), [[0.02, 0.34], [0.07, 0.4], [0.02, 0.47]], { mode: 'offset' })); for (let q = 0; q < 4; q++) c.at(0, h * 0.5, 0, (q * Math.PI) / 2, 1, () => { flower(c, 0, 0, w / 2 + 0.01, Math.min(0.2, h * 0.17)); for (const s of [-1, 1]) gemStone(c, 'gem', s * w * 0.34, 0, w / 2 + 0.01, 0.1); }); };
export function banner(c, x, y, z, w, h, ry = 0) { // hanging silk with a gold lotus, tip downwards
  c.at(x, y, z, ry, 1, () => {
    const wave = (u, v) => Math.sin(v * 5 + u * 2.4) * 0.05 * v; c.add('velvet', sheet((u, v) => [(u - 0.5) * w, -v * h - (0.5 - Math.abs(u - 0.5)) * 2 * w * 0.42 * v, wave(u, v)], 6, 8, { up: [0, 0, 1] })); c.add('goldPlain', tube([[-w * 0.6, 0.02, 0], [w * 0.6, 0.02, 0]], 0.05, 7)); for (const s of [-1, 1]) c.add('goldPlain', ball(0.09, 8), s * w * 0.62, 0.02, 0);
    for (const f of [1, -1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { for (const s of [-1, 1]) c.add('goldPlain', sheet((u, v) => [s * (w / 2 - 0.02 - u * 0.09), -v * h, f * wave(0.5 + s * f * 0.48, v) + 0.02], 1, 8, { up: [0, 0, 1] })); for (let k = -2; k <= 2; k++) c.add('goldPlain', leaf(w * 0.17, w * (0.5 - Math.abs(k) * 0.07), 0.02), k * w * 0.05, -h * 0.52, 0.045, 0, 1, 0, -k * 0.5); gemStone(c, 'gem', 0, -h * 0.52, 0.05, w * 0.05); });
    c.add('goldPlain', lathe([[0.002, -0.5], [0.06, -0.3], [0.03, -0.1], [0.07, 0]], 8), 0, -h - w * 0.42, wave(0.5, 1));
  });
}
export function pennant(c, x, y, z, h, ry = 0) { // tall golden pole with a pointed flag
  c.at(x, y, z, ry, 1, () => { c.add('marble', loft(circlePoly(0.42, 8), [[1.15, 0], [1.15, 0.12], [0.9, 0.3], [0.9, 0.5]], { top: true })); c.add('goldPlain', lathe([[0.2, 0.5], [0.1, 0.7], [0.085, h * 0.5], [0.13, h * 0.5 + 0.1], [0.08, h * 0.5 + 0.2], [0.07, h - 0.3], [0.16, h - 0.2], [0.07, h], [0.2, h + 0.25], [0.13, h + 0.5], [0.003, h + 1.5]], 8)); const w = h * 0.3, d = h * 0.34; c.add('velvet', sheet((u, v) => [0.08 + u * w, h - 0.4 - (v * (1 - u) + u * 0.5) * d + Math.sin(u * 6) * 0.08, Math.sin(u * 5 + 1) * 0.22 * u], 8, 4, { up: [0, 0, 1] })); for (const v of [0, 1]) c.add('goldPlain', tube(Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [0.08 + u * w, h - 0.4 - (v * (1 - u) + u * 0.5) * d + Math.sin(u * 6) * 0.08, Math.sin(u * 5 + 1) * 0.22 * u]; }), 0.035, 4)); });
}

// ---------- gate of the forecourt: two towers, a jewelled arch and three golden spires. Opening 6.4 m wide.
export function gate(c, fr, z, y) {
  c.at(0, y, z, 0, 1, () => {
    for (const s of [-1, 1]) c.at(s * 4.7, 0, 0, 0, 1, () => { c.add('marble', loft(RED, [[1.75, 0], [1.75, 0.4], [1.55, 0.7]])); c.add('panel', loft(RED, [[1.4, 0.6], [1.4, 8.4]])); c.add('goldPlain', loft(RED, [[1.4, 0.7], [1.52, 0.82], [1.52, 1.2], [1.4, 1.3]])); c.add('gold', loft(RED, [[1.4, 7.4], [1.5, 7.5], [1.44, 7.8], [1.8, 8.4], [1.8, 8.7]], { top: true })); for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (const x of [-1, 1]) c.add('gold', box(0.2, 6.4, 0.16), x * 0.95, 1.2, 1.36); flower(c, 0, 4.4, 1.42, 0.38); c.add('goldPlain', leaf(1.0, 1.9, 0.12), 0, 1.3, 1.42); c.add('goldPlain', leaf(1.0, 1.9, 0.12), 0, 7.3, 1.42, 0, 1, 0, Math.PI); }); c.at(0, 8.7, 0, 0, 1, () => crown(c, 1.75, { H: 9, tiers: 5 })); });
    const arch = archPts(0, 6.4, 5.6, 8.5, 'cusp'); c.add('panel', cutWall([[-3.4, 5.2], ...arch, [3.4, 5.2], [3.4, 9.6], [-3.4, 9.6]], [], 1.3)); archTrim(c, arch, 0.95, 0.65); c.add('gold', loft(rectPoly(7.4, 1.5), [[0, 9.4], [0.2, 9.6], [0.1, 9.8], [0.4, 10.2], [0.4, 10.4]], { mode: 'offset', top: true }));
    c.at(0, 10.4, 0, 0, 1, () => { gable(c, { w: 8.6, h: 4.4, z0: -1.7, z1: 1.7, n: 2, step: 0.7, s: 0.62, cv: 0.4 }); c.at(0, 3.6, 0, 0, 1, () => crown(c, 1.25, { H: 8.6, tiers: 5 })); });
  });
  for (const s of [-1, 1]) fr.wall(s > 0 ? 3.15 : -6.4, s > 0 ? 6.4 : -3.15, z - 1.6, z + 1.6, y - 1, y + 8);
}

// ---------- throne niche with the king. Origin: centre of the back wall on the floor, facing +z.
export function throne(c, weapon) {
  for (const [w, d, y] of [[8.8, 3.4, 0], [8.2, 3.0, 0.32]]) { c.add('step', box(w, 0.32, d), 0, y, d / 2); c.add('goldPlain', box(w + 0.06, 0.07, d + 0.04), 0, y + 0.2, d / 2); }
  const arch = archPts(0, 8.2, 6.2, 12.3, 'cusp'); c.add('velvet', flatPoly([[4.1, 0.6], [-4.1, 0.6], ...arch].reverse(), 0.06)); archTrim(c, arch, 1.35, 0.35); for (const s of [-1, 1]) { c.add('gold', loft(rectPoly(0.8, 0.8), [[0.2, 0.6], [0.2, 1.1], [0, 1.3], [0, 5.2], [0.12, 5.4], [0.04, 5.7], [0.3, 6.2], [0.3, 6.5]], { mode: 'offset', top: true }), s * 4.5, 0, 0.5); for (const y of [2, 3.3, 4.6]) gemStone(c, 'gem', s * 4.5, y, 0.92, 0.17); }
  // burst of golden rays and flames behind the crown
  c.at(0, 5.35, 0.5, 0, 1, () => { c.add('panel', loft(circlePoly(1.75, 40), [[1, 0], [0.98, 0.04]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); c.add('goldPlain', lathe([[1.72, -0.1], [1.92, -0.05], [1.92, 0.08], [1.72, 0.12]], 40), 0, 0, 0, 0, 1, Math.PI / 2); for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU, L = k % 2 ? 1.0 : 1.6; if (Math.cos(a) > -0.75) c.add('goldPlain', leaf(0.5, L, 0.08), Math.sin(a) * 1.85, Math.cos(a) * 1.85, 0, 0, 1, 0, -a); } for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; gemStone(c, 'gem', Math.sin(a) * 1.82, Math.cos(a) * 1.82, 0.1, 0.08); } });
  // broad lotus throne; golden flames climb behind the king and naga heads guard its corners
  c.at(0, 0.64, 1.45, 0, 1, () => {
    const seat = rectPoly(4.5, 2.3); c.add('gold', loft(seat, [[0.3, 0], [0.3, 0.26], [0.06, 0.42], [0, 0.7], [0.05, 0.95], [0.26, 1.15], [0.26, 1.3]], { mode: 'offset', top: true })); c.add('velvet', loft(seat, [[-0.06, 1.3], [0.06, 1.4], [0.02, 1.52], [-0.12, 1.58]], { mode: 'offset', top: true })); c.add('goldPlain', loft(seat, [[0.03, 1.36], [0.09, 1.42], [0.03, 1.48]], { mode: 'offset' }));
    for (let k = -5; k <= 5; k++) { c.add('goldPlain', leaf(0.46, 0.62, 0.1), k * 0.42, 0.9, 1.16, 0, 1, -0.22, Math.PI); if (k % 2 === 0) flower(c, k * 0.42, 0.68, 1.2, 0.09); }
    for (const s of [-1, 1]) { c.at(s * 2.3, 1.3, 0.95, s * 0.35, 0.5, () => P.F.nagaHead(c)); for (let k = 0; k < 6; k++) c.add('goldPlain', leaf(0.62, 1.35 - k * 0.12, 0.1), s * (2.3 - k * 0.1), 1.4 + k * 0.5, -0.82, 0, 1, 0, -s * (1.05 - k * 0.15)); }
    c.at(0, 1.56, -0.32, 0, 3.6, () => P.king(c, weapon));
  });
}
// tall golden standard with a long hanging banner, seen from both sides
export function standard(c, x, y, z, h, w = 1.9, ry = 0) {
  c.at(x, y, z, ry, 1, () => { pedestal(c, 1.3, 1.3); c.add('goldPlain', lathe([[0.34, 1.3], [0.36, 1.42], [0.16, 1.6], [0.13, 1.9], [0.11, h * 0.5], [0.2, h * 0.5 + 0.1], [0.11, h * 0.5 + 0.22], [0.09, h - 0.5], [0.24, h - 0.36], [0.24, h - 0.2], [0.1, h], [0.3, h + 0.3], [0.2, h + 0.62], [0.07, h + 0.9], [0.003, h + 2.2]], 12)); banner(c, 0, h - 0.8, 0.26, w, h * 0.5); });
}
export { RED, TAU, lantern, lampFinial, spire, column, petalGeo };
