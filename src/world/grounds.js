// Lake level, terraces, stairs, jewelled bridge, pavilions, assembly hall, far islands.
import * as THREE from 'three';
import { Geo, box, loft, lathe, tube, sheet, leaf, rectPoly, circlePoly, ball, cutWall } from '../core/geo.js';
import { gable, crown, column, windowBay, plinth, rail, railPost, lampFinial, stairs, sala, gemStone, arcade } from './thai.js';
import { downGate } from './h2/heavengate.js';
import { FALLS, ISLES, POOLS, LINKS, DGATE, Y, BR, BR2, bridgeH, CAUSE, TREE, gardenH, gardenD, wall, post } from './layout.js';
import { lotusLamp, urn, foliage, petalGeo, decal, lantern } from './palace.js';
import { rng, fbm, lerp, smooth, clamp } from '../core/util.js';
import * as F from './figures.js';
import { balustrade } from './balustrade.js';
import { archBridge } from './bridge.js';
import { gardenTree, greatCoralTree } from './trees.js';
import { buildTown } from './town.js';

// ---------- rock
export function cliff(c, pts, y0, y1, seed = 1, { bulge = 2.4, flare = 0.25, green = 1, max = 220, tile = 7 } = {}) { // rocky face along a polyline
  const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const T = L[L.length - 1], H = y1 - y0, nu = Math.min(max, Math.ceil(T / 0.75)), nv = Math.min(44, Math.ceil(H / 0.75));
  const at = (u) => { const s = u * T; let k = 1; while (k < L.length - 1 && L[k] < s) k++; const t = clamp((s - L[k - 1]) / (L[k] - L[k - 1]), 0, 1), a = pts[k - 1], b = pts[k], l = L[k] - L[k - 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // average the outward direction around corners so faces do not tear
  const nor = (u) => { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const q = at(clamp(u + (k * 1.2) / T, 0, 1)); x += q[2]; z += q[3]; } const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  const f = (u, v) => {
    const [x, z] = at(u), [nx, nz] = nor(u), s = u * T, y = y0 + v * H, e = smooth(1, 0.86, v);
    const col = Math.pow(1 - Math.abs(fbm(s * 0.16 + seed * 7, y * 0.035 + 5, 1e6, 3, seed) - 0.5) * 2, 2), led = fbm(s * 0.09 + 3, y * 0.42 + seed, 1e6, 4, seed + 3), fine = fbm(s * 0.7, y * 0.7 + 20, 1e6, 4, seed + 6);
    const d = (col * bulge * 1.1 + (led - 0.35) * bulge * 1.6 + (fine - 0.5) * 1.1) * e + (1 - v) * H * flare * 0.35 + 0.1;
    return [x + nx * d, y + (fine - 0.5) * 0.5 * e, z + nz * d];
  };
  const g = sheet(f, nu, nv, { uv: (u, v) => [(u * T) / tile, (v * H) / tile] }); 
  // face outward
  let dot = 0; for (let k = 0; k <= nu; k += 5) { const q = (Math.floor(nv / 2) * (nu + 1) + k) * 3, n = nor(k / nu); dot += g.n[q] * n[0] + g.n[q + 2] * n[1]; }
  if (dot < 0) { for (let k = 0; k < g.n.length; k++) g.n[k] *= -1; for (let k = 0; k < g.i.length; k += 3) { const t = g.i[k + 1]; g.i[k + 1] = g.i[k + 2]; g.i[k + 2] = t; } }
  g.c = []; for (let k = 0; k < g.p.length; k += 3) { const m = clamp(smooth(0.12, 0.6, g.n[k + 1]) * 1.1 + smooth(0.8, 1, (g.p[k + 1] - y0) / H) * 0.55 * fbm(g.p[k] * 0.5, g.p[k + 2] * 0.5 + g.p[k + 1] * 0.5, 1e6, 3, 9), 0, 1) * green, w = 0.8 + 0.35 * fbm(g.p[k] * 0.2, g.p[k + 1] * 0.3, 1e6, 3, 4); g.c.push(lerp(w, 0.42, m), lerp(w * 0.98, 0.68, m), lerp(w, 0.22, m)); }
  c.add('rock', g);
}
export function rock(c, x, y, z, r, seed, sy = 0.75, nu = 12, nv = 8) {
  const g = sheet((u, v) => { const a = u * 6.28319, b = (v - 0.5) * Math.PI, q = Math.cos(b), d = [Math.cos(a) * q, Math.sin(b), Math.sin(a) * q], n = 0.62 + 0.75 * fbm(d[0] * 1.6 + seed + 9, d[1] * 1.6 + d[2] * 1.3 + 9, 1e6, 3, seed | 0); return d.map((t, i) => t * r * n * (i === 1 ? sy : 1)); }, nu, nv, { uv: (u, v) => [u * r * 0.8, v * r * 0.4] });
  let s = 0; for (let k = 0; k < g.p.length; k += 3) s += g.p[k] * g.n[k] + g.p[k + 1] * g.n[k + 1] + g.p[k + 2] * g.n[k + 2]; if (s < 0) { for (let k = 0; k < g.n.length; k++) g.n[k] *= -1; for (let k = 0; k < g.i.length; k += 3) { const t = g.i[k + 1]; g.i[k + 1] = g.i[k + 2]; g.i[k + 2] = t; } }
  g.c = []; for (let k = 0; k < g.n.length; k += 3) { const m = smooth(0.35, 0.85, g.n[k + 1]) * 0.8; g.c.push(lerp(0.95, 0.46, m), lerp(0.94, 0.7, m), lerp(0.95, 0.26, m)); }
  c.add('rock', g, x, y, z);
}
// ---------- trees
export function tree(c, x, y, z, s, R, kind = 'leaf', solid = true, rootR = 1.7, style = 'mid', dir = null) {
  gardenTree(c, x, y, z, s, R, kind, { rootR, far: c.zone === 'far', style, dir });
  if (solid) post(x, z, 0.42 * s + 0.1, y - 1, y + 3 * s);
}
// A natural group: one dominant tree, smaller and stranger ones around it, bushes at the feet.
const MIX = ['tall', 'low', 'lean', 'wide', 'mid', 'low'];
export function grove(c, x, z, r, n, y, R, { solid = true, k = 1, pink = 0.3 } = {}) {
  const yf = typeof y === 'function' ? y : () => y, a0 = R() * 6.28, off = Math.floor(R() * 6);
  for (let q = 0; q < n; q++) {
    const a = a0 + q * 2.4, d = q ? r * (0.55 + 0.45 * R()) : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, st = q ? MIX[(q + off) % 6] : R() < 0.5 ? 'giant' : 'tall';
    const s = k * (q ? { tall: 0.95, low: 0.85, lean: 0.9, wide: 0.95, mid: 0.8 }[st] * (0.8 + R() * 0.45) : 1.35 + R() * 0.5);
    tree(c, px, yf(px, pz), pz, s, R, (q || pink > 0.6) && R() < pink ? 'pink' : 'leaf', solid, 1.5, st, Math.atan2(pz - z, px - x) + (R() - 0.5));
    if (R() < 0.75) { const b = a + 1.2, bx = x + Math.cos(b) * r * 1.05, bz = z + Math.sin(b) * r * 1.05; bush(c, bx, yf(bx, bz) - 0.05, bz, 0.45 + R() * 0.55, R, R() < 0.5 ? 'pink' : 'leaf'); if (solid) post(bx, bz, 0.45, yf(bx, bz) - 1, yf(bx, bz) + 2); }
  }
}
// A marble-edged planting bed on a paved terrace; the tall trees stand at the back, low ones in front.
export function bed(c, x0, x1, z0, z1, y, R, n, { k = 1, pink = 0.32, tall = 1 } = {}) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; wall(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1, y - 0.6, y + 4);
  c.add('marble', loft(rectPoly(w, d), [[0.12, 0], [0.12, 0.12], [0, 0.22], [0, 0.42], [0.1, 0.5], [0.1, 0.6], [-0.18, 0.6]], { mode: 'offset' }), cx, y, cz); c.add('goldPlain', loft(rectPoly(w, d), [[0.01, 0.28], [0.03, 0.31], [0.01, 0.34]], { mode: 'offset' }), cx, y, cz);
  c.add('grass', whiteCol(loft(rectPoly(w, d), [[-0.16, 0.5], [-0.3, 0.56]], { mode: 'offset', top: true })), cx, y, cz);
  const along = w >= d, L = along ? w : d, off = Math.floor(R() * 5), order = tall ? ['giant', 'low', 'tall', 'lean', 'mid', 'wide', 'low'] : ['low', 'wide', 'low', 'lean', 'low'];
  for (let q = 0; q < n; q++) { const u = ((q + 0.5) / n - 0.5) * L + (R() - 0.5) * (L / n) * 0.55, st = order[(q + off) % order.length], back = st === 'tall' || st === 'giant' ? -0.2 : 0.18, v = (along ? d : w) * (back + (R() - 0.5) * 0.12), s = k * { giant: 1.3, tall: 0.95, mid: 0.85, wide: 0.9, lean: 0.85, low: 0.85 }[st] * (0.82 + R() * 0.36);
    tree(c, cx + (along ? u : v), y + 0.5, cz + (along ? v : u), s, R, R() < pink ? 'pink' : 'leaf', false, 0.8, st); }
  for (let q = 0; q < n * 1.5; q++) { const u = (R() - 0.5) * (L - 0.9), v = (R() - 0.5) * ((along ? d : w) - 0.9); bush(c, cx + (along ? u : v), y + 0.45, cz + (along ? v : u), 0.32 + R() * 0.3, R, R() < 0.6 ? 'pink' : 'leaf'); }
}
const planterTree = (c, x, y, z, s, R, kind, style = 'mid', ts = s) => { c.add('marble', loft(circlePoly(0.95 * s, 12), [[1.12, 0], [1.12, 0.12], [1, 0.22], [1, 0.5], [1.1, 0.58], [1.1, 0.68], [0.9, 0.68]], { mode: 'scale' }), x, y, z); c.add('goldPlain', lathe([[0.96 * s, 0.3], [1.0 * s, 0.34], [0.96 * s, 0.38]], 14), x, y, z); c.add('grass', whiteCol(loft(circlePoly(0.9 * s, 12), [[1, 0.5], [1, 0.62]], { top: true })), x, y, z); foliage(c, kind === 'leaf' ? 'pink' : 'leaf', x, y + 0.8, z, 0.8 * s, 0.25, 12, 0.3, R); tree(c, x, y + 0.6, z, ts, R, kind, false, 0.8, style); post(x, z, 1.08 * s, y - 1, y + 5); };
export const whiteCol = (g, r = 1, gg = 1, b = 1) => { g.c = []; for (let k = 0; k < g.p.length / 3; k++) g.c.push(r, gg, b); return g; };
export const bush = (c, x, y, z, r, R, kind = 'pink') => { foliage(c, 'leaf', x, y + r * 0.35, z, r, r * 0.55, Math.round(16 + r * 10), 0.42, R, [0.85, 0.95, 0.85]); foliage(c, kind, x, y + r * 0.5, z, r * 1.02, r * 0.66, Math.round(16 + r * 16), 0.34, R); };

// ---------- the coral blossom tree
function coralTree(c) { c.zone = 'coral'; greatCoralTree(c, TREE.x, gardenH(TREE.x, TREE.z), TREE.z, rng(909)); post(TREE.x, TREE.z, 2.0, 0, 9); }

// ---------- lotus
export function lotusFlower(c, x, y, z, s, R, stem = 0.5) {
  const pink = [[0.98, 0.56 + R() * 0.12, 0.74], [1, 0.9, 0.94]], g0 = [1, 0.93, 0.94];
  c.at(x, y + stem, z, R() * 6.28, s, () => {
    for (const [n, L, t, o] of [[9, 0.62, 1.15, 0], [8, 0.62, 0.78, 0.5], [7, 0.54, 0.45, 0], [5, 0.42, 0.18, 0.5]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * 6.283, 1, () => c.add('petal', petalGeo(0.4, L, t, g0, [pink[0][0], pink[0][1] * (0.9 + t * 0.05), pink[0][2]], 3, 4)));
    c.add('goldPlain', lathe([[0.02, 0.02], [0.1, 0.14], [0.11, 0.17], [0.004, 0.18]], 9), 0, 0, 0);
  });
  if (stem > 0.1) c.add('stem', tube([[x, y - 0.4, z], [x + 0.05, y + stem * 0.5, z], [x, y + stem + 0.02, z]], 0.028 * s + 0.01, 5));
}
export function pad(c, x, y, z, r, R) {
  const a0 = R() * 6.28, w = 0.03 + R() * 0.05, up = R() * 0.12, t = 0.72 + R() * 0.4;
  const g = sheet((u, v) => { const a = a0 + 0.12 + u * (6.283 - 0.24), q = v * r; return [Math.cos(a) * q, up * v * v * v + w * v * Math.sin(a * 5) * 0.5 + 0.02, Math.sin(a) * q]; }, 18, 3, { up: [0, 1, 0], uv: (u, v) => { const a = 0.12 + u * (6.283 - 0.24); return [0.5 + Math.cos(a) * v * 0.5, 0.5 + Math.sin(a) * v * 0.5]; } });
  whiteCol(g, t * (0.9 + R() * 0.25), t, t * 0.9); c.add('pad', g, x, y, z);
}
function lotusField(c, list, R, y = 0) { for (const [cx, cz, r, np, nf, s] of list) { const P = []; for (let k = 0; k < np; k++) { const a = R() * 6.28, q = Math.sqrt(R()) * r, pr = (0.55 + R() * 0.75) * s, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (blocked(x, z) || P.some((o) => Math.hypot(o[0] - x, o[1] - z) < (o[2] + pr) * 0.8)) continue; P.push([x, z, pr]); pad(c, x, y + R() * 0.03, z, pr, R); } for (let k = 0; k < nf; k++) { const a = R() * 6.28, q = Math.sqrt(R()) * r * 0.95, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (!blocked(x, z)) lotusFlower(c, x, y, z, (0.8 + R() * 0.65) * s, R, 0.12 + R() * 0.75 * s); } } }
const seg = (x, z, [a, b, d, e], w) => { const L2 = (d - a) ** 2 + (e - b) ** 2, t = clamp(((x - a) * (d - a) + (z - b) * (e - b)) / L2, 0, 1); return Math.hypot(x - a - (d - a) * t, z - b - (e - b) * t) < w; };
const blocked = (x, z) => gardenD(x, z) > -1.6 || Math.hypot(x, z - 68) < 9 || Math.hypot(x + 11.5, z - 51) < 6.2 || Math.hypot(x + 33, z - 31) < 10 || Math.hypot(x + 39, z - 6) < 7 || Math.hypot(x + 17, z - 9.4) < 4.6 || z < 6.5 || CAUSE.some((s) => seg(x, z, s, 2.6)) || seg(x, z, [BR.ax, BR.az, BR.bx, BR.bz], 3.4) || seg(x, z, [BR2.ax, BR2.az, BR2.bx, BR2.bz], 2.4);

// ---------- bridges
const platform = (c, x, z, r, y, { n = 24, gaps = [], s = 1, lamp = 3, posts = 14, inner = 0.45 } = {}) => {
  c.add('marble', loft(circlePoly(r, n), [[1.0, -1.6], [1.0, y - 0.62], [1.03, y - 0.5], [1.03, y - 0.34]])); c.add('gold', loft(circlePoly(r, n), [[1.03, y - 0.34], [1.05, y - 0.26], [1.03, y - 0.16]])); c.add('floor', loft(circlePoly(r, n), [[1.03, y - 0.16], [1.03, y]], { top: true }));
  const R = r - inner; for (let k = 0; k < posts; k++) { const a = (k / posts) * 6.28319, b = ((k + 1) / posts) * 6.28319, mid = (a + b) / 2; const open = gaps.some(([g, w]) => { let d = Math.abs(((mid - g + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return d < w; }); if (!open) rail(c, x + Math.sin(a) * R, y, z + Math.cos(a) * R, x + Math.sin(b) * R, y, z + Math.cos(b) * R, { s, gap: 99, lamp: k % lamp === 0 ? 1 : 0 }); }
};
const disk = (c, x, z, r, y, o) => { c.at(x, 0, z, 0, 1, () => { const oo = { ...o, posts: 0 }; platform(c, 0, 0, r, y, oo); }); const keep = { ...o }; ringRail(c, x, z, r, y, keep); };
function ringRail(c, x, z, r, y, { gaps = [], s = 1, lamp = 3, posts = 14, inner = 0.45, carved = 0 } = {}) { const R = r - inner; for (let k = 0; k < posts; k++) { const a = (k / posts) * 6.28319, b = ((k + 1) / posts) * 6.28319, mid = (a + b) / 2, open = gaps.some(([g, w]) => Math.abs(((mid - g + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < w); if (carved) { if (open) continue; const ax = x + Math.sin(a) * R, az = z + Math.cos(a) * R, bx = x + Math.sin(b) * R, bz = z + Math.cos(b) * R, L = Math.hypot(bx - ax, bz - az), next = gaps.some(([g, w]) => Math.abs(((b + (b - a) / 2 - g + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < w); c.at(ax, y, az, Math.atan2(-(bz - az), bx - ax), 1, () => balustrade(c, L, () => 0, 0, [[0, 0.86, k % lamp === 0], [L, next ? 0.86 : 0.0001, next && lamp < 50]], carved)); } else if (!open) rail(c, x + Math.sin(a) * R, y, z + Math.cos(a) * R, x + Math.sin(b) * R, y, z + Math.cos(b) * R, { s, gap: 99, lamp: k % lamp === 0 ? 1 : 0 }); } }
const dirTo = (x, z, a, b) => Math.atan2(a - x, b - z);

export function buildGrounds(c) {
  const R = rng(20);
  // ----- lake level
  c.zone = 'lake';
  disk(c, 0, 68, 8, Y.quay, { gaps: [[dirTo(0, 68, -9.5, 54), 0.3], [dirTo(0, 68, 0, 90), 0.3]], posts: 18, lamp: 3, s: 0.86, carved: 0.9 }); disk(c, DGATE.x, DGATE.z, DGATE.r, Y.quay, { gaps: [[dirTo(0, 80, 0, 60), 0.36]], posts: 16, lamp: 3, s: 0.86, carved: 0.9 }); downGate(c); c.zone = 'lake'; c.zone = 'lakedeco'; decal(c, 'medal', 0, Y.quay + 0.014, 68, 7, 7); c.zone = 'lake';
  disk(c, -11.5, 51, 5.3, Y.quay, { gaps: [[dirTo(-11.5, 51, -4, 62.5), 0.42], [dirTo(-11.5, 51, 12, 31), 0.62], [dirTo(-11.5, 51, -23.5, 42), 0.32]], posts: 14, lamp: 2, carved: 0.9 });
  for (const [k, s] of CAUSE.entries()) { const L = Math.hypot(s[2] - s[0], s[3] - s[1]) + 1.6, a = Math.atan2(-(s[3] - s[1]), s[2] - s[0]), w = k ? 2.9 : 3.8; c.at((s[0] + s[2]) / 2, 0, (s[1] + s[3]) / 2, a, 1, () => { c.add('marble', loft(rectPoly(L, w), [[0, 0.55], [0, 1.15], [0.1, 1.24]], { mode: 'offset', bottom: true })); c.add('floor', loft(rectPoly(L, w), [[0.1, 1.24], [0.1, Y.quay - 0.004]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(L, w), [[0.01, 1.0], [0.05, 1.05], [0.01, 1.1]], { mode: 'offset' })); const n = Math.max(2, Math.round(L / 4)); for (let i = 0; i < n; i++) { const X = ((i + 0.5) / n - 0.5) * L; c.add('marble', loft(rectPoly(0.7, w * 0.7), [[0, -1.5], [0, 0.4], [0.2, 0.56]], { mode: 'offset' }), X, 0, 0); } const RL = L - 2.4, m = Math.max(1, Math.round(RL / 3.2)); for (const q of [-1, 1]) c.at(-RL / 2, 0, 0, 0, 1, () => balustrade(c, RL, () => Y.quay, q * (w / 2 + 0.02), Array.from({ length: m + 1 }, (_, i) => [(i / m) * RL, 0.95, i % 2 === 0]), 0.86)); }); }
  c.zone = 'bridge'; archBridge(c, BR, bridgeH, { n: 40, gems: 14, flowers: 5, posts: [0, 0.17, 0.335, 0.5, 0.665, 0.83, 1], s: 1.02 });
  archBridge(c, BR2, (u) => Y.quay + 0.3 + BR2.rise * Math.sin(Math.PI * u), { n: 24, gems: 8, flowers: 3, posts: [0, 0.25, 0.5, 0.75, 1], s: 0.86 }); c.zone = 'lake';
  // water pavilions
  disk(c, -33, 31, 8.8, Y.quay + 0.45, { gaps: [[dirTo(-33, 31, -22.5, 42.6), 0.26], [dirTo(-33, 31, -38.2, 9), 0.26], [dirTo(-33, 31, -58, 26), 0.24]], posts: 20, lamp: 4, carved: 0.9 });
  c.at(-33, Y.quay + 0.45, 31, 0.0, 1, () => sala(c, 10.4, { h: 5.4, s: 0.85, tiers: 5, spireH: 7.5 }));
  { const a = 5.2 - 0.35; for (const x of [-1, -0.36, 0.36, 1]) for (const z of [-1, -0.36, 0.36, 1]) if (Math.abs(x) === 1 || Math.abs(z) === 1) post(-33 + x * a, 31 + z * a, 0.48); wall(-33 - 2.9, -33 + 2.9, 31 - 4.4, 31 - 3.4, 0, 2.7); for (const s of [-1, 1]) wall(-33 + (s > 0 ? 3.4 : -4.4), -33 + (s > 0 ? 4.4 : -3.4), 31 - 2.9, 31 + 2.9, 0, 2.7); }
  c.at(-33, Y.quay + 0.45, 31, 0, 1, () => { c.add('goldPlain', lathe([[0.9, 0], [1, 0.08], [0.5, 0.2], [0.4, 0.5], [0.9, 0.72], [1, 0.8], [0, 0.8]], 20)); c.at(0, 0.8, 0, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.0, 0)); lantern(c, 0, 5.2, 0, 1.2, 1); }); post(-33, 31, 1.1, 0, 5);
  disk(c, -39, 6, 5.7, Y.quay + 0.45, { gaps: [[dirTo(-39, 6, -36, 17), 0.4], [dirTo(-39, 6, -19, 9), 0.4], [dirTo(-39, 6, -62, 2), 0.36]], posts: 14, lamp: 3, carved: 0.9 }); c.at(-39, Y.quay + 0.45, 6, 0, 1, () => sala(c, 6.6, { h: 4.2, s: 0.62, tiers: 4, spireH: 5.4, seats: false })); for (const x of [-1, -0.36, 0.36, 1]) for (const z of [-1, -0.36, 0.36, 1]) if (Math.abs(x) === 1 || Math.abs(z) === 1) post(-39 + x * 2.95, 6 + z * 2.95, 0.3);
  disk(c, -17, 9.4, 3.8, Y.quay, { gaps: [[dirTo(-17, 9.4, -25, 8.4), 0.5]], posts: 10, lamp: 2, carved: 0.86 });
  for (const [x, y, z, w] of POOLS) { const gaps = LINKS.flatMap((l) => [[l.ax, l.az], [l.bx, l.bz]]).filter(([a, b]) => Math.hypot(a - x, b - z) < w).map(([a, b]) => [dirTo(x, z, a, b), 2.0 / (w * 0.85)]); disk(c, x, z, w * 0.85, y, { gaps, posts: 18, lamp: 3 }); c.at(x, y, z, 0.3, 1, () => sala(c, w * 0.86, { h: w * 0.5, s: 0.7, tiers: 5, seats: false, spireH: w * 0.85 })); const q = w * 0.43 - 0.35, C = Math.cos(0.3), S = Math.sin(0.3); for (const u of [-1, -0.36, 0.36, 1]) for (const v of [-1, -0.36, 0.36, 1]) if (Math.abs(u) === 1 || Math.abs(v) === 1) post(x + C * u * q + S * v * q, z - S * u * q + C * v * q, 0.22, 0, 6); }

  // ----- garden island
  c.zone = 'garden';
  { const x0 = 4, x1 = 52, z0 = 8, z1 = 52, n = 96; const g = sheet((u, v) => { const x = lerp(x0, x1, u), z = lerp(z0, z1, v); return [x, gardenH(x, z), z]; }, n, n, { up: [0, 1, 0], uv: (u, v) => [u * 48, v * 44] }); g.c = []; for (let k = 0; k < g.p.length; k += 3) { const d = gardenD(g.p[k], g.p[k + 2]), m = smooth(-0.4, 1.4, d), f = 0.85 + 0.35 * fbm(g.p[k] * 0.4, g.p[k + 2] * 0.4, 1e6, 3, 2); g.c.push(lerp(0.75, f, m), lerp(0.62, f, m), lerp(0.7, f * 0.9, m)); } g.i = g.i.filter((_, i, a) => { const t = i - (i % 3); return [0, 1, 2].some((q) => g.p[a[t + q] * 3 + 1] > -1.2); }); c.add('grass', g); }
  { const pts = []; for (let k = 0; k < 90; k++) { const a = (k / 90) * 6.283, dx = Math.cos(a), dz = Math.sin(a); let r = 30; while (r > 1 && gardenD(27 + dx * r, 30 + dz * r) < 0.1) r -= 0.4; const x = 27 + dx * r, z = 30 + dz * r; if (Math.hypot(x - 12, z - 31) < 4.4 || (x > 21.5 && x < 32.5 && z < 17)) continue; if (R() < 0.82) rock(c, x + (R() - 0.5), 0.15 + R() * 0.45, z + (R() - 0.5), 0.8 + R() * 1.2, k + 1); if (R() < 0.5) { const q = 1.9; bush(c, x - dx * q, gardenH(x - dx * q, z - dz * q) - 0.1, z - dz * q, 0.7 + R() * 0.7, R, 'pink'); post(x - dx * q, z - dz * q, 0.6, 0, 4); } } }
  c.zone = 'garden'; c.at(12.4, 0, 31, Math.atan2(-BR.dz, BR.dx), 1, () => c.add('marble', loft(rectPoly(3.4, 5.6), [[0.2, -1], [0.2, Y.quay - 0.2], [0, Y.quay + 0.01]], { mode: 'offset', top: true })));
  for (const [x, z, r, n] of [[41, 20.4, 3.2, 6], [18.4, 21.6, 2.4, 4], [36, 14, 2.2, 4]]) grove(c, x, z, r, n, gardenH, R, { k: 1.05 });
  for (const [x, z, s, k, st] of [[45.6, 28.4, 1.0, 'pink', 'tall'], [44.4, 33.4, 0.95, 'leaf', 'lean'], [41.4, 37.6, 0.8, 'leaf', 'low'], [37.6, 41.4, 0.8, 'leaf', 'low'], [11.4, 38, 0.8, 'leaf', 'wide']]) tree(c, x, gardenH(x, z), z, s, R, k, true, 1.5, st);
  coralTree(c);
  { // grass blades, lilies and meadow flowers
    const G = new Geo(); G.c = []; for (let k = 0; k < 15000; k++) { const a = R() * 6.28, r = Math.sqrt(R()) * 22, x = 27 + Math.cos(a) * r, z = 31 + Math.sin(a) * r, d = gardenD(x, z); if (d < 0.7 || Math.hypot(x - 12, z - 31) < 3.4 || (x > 22.8 && x < 31.2 && z < 17.2)) continue; const edge = smooth(5, 1, d), h = (0.09 + R() * 0.12) * (1 + edge * 1.7), y = gardenH(x, z) - 0.02, b = R() * 6.28, w = 0.013 + R() * 0.012, bx = Math.cos(b) * w, bz = Math.sin(b) * w, l = 0.06 + R() * 0.1, q = 0.7 + R() * 0.6, lx = Math.cos(b * 3) * l, lz = Math.sin(b * 3) * l, i = G.p.length / 3; G.p.push(x - bx, y, z - bz, x + bx, y, z + bz, x + lx, y + h, z + lz); for (let n = 0; n < 3; n++) { G.n.push(0, 1, 0); G.uv.push(0, 0); } G.c.push(0.2 * q, 0.32 * q, 0.08 * q, 0.2 * q, 0.32 * q, 0.08 * q, 0.52 * q, 0.66 * q, 0.22 * q); G.i.push(i, i + 1, i + 2); } c.add('blade', G);
    const lily = (x, z, s) => { const y = gardenH(x, z), h = (0.35 + R() * 0.35) * s, tilt = R() * 0.5; c.add('stem', tube([[x, y - 0.05, z], [x + 0.03, y + h, z]], 0.012 * s, 3)); for (let k = 0; k < 4; k++) c.add('stem', leaf(0.07 * s, 0.42 * s, 0.004, 0.25), x, y, z, R() * 6.28, 1, 0.35); c.at(x + 0.03, y + h, z, R() * 6.28, s, () => { for (let k = 0; k < 6; k++) c.at(0, 0, 0, (k / 6) * 6.283, 1, () => c.add('blossom', petalGeo(0.12, 0.26, 0.85 + tilt * 0.3, [0.9, 1, 0.6], [1, 1, 0.98], 2, 3))); c.add('goldPlain', ball(0.022, 5), 0, 0.09, 0); }); };
    for (let k = 0; k < 420; k++) { const a = R() * 6.28, r = Math.sqrt(R()) * 22, x = 27 + Math.cos(a) * r, z = 31 + Math.sin(a) * r, d = gardenD(x, z); if (d > 1 && d < 4.2 && Math.hypot(x - 12, z - 31) > 4.2 && !(x > 21.8 && x < 32.2 && z < 18)) lily(x, z, 0.9 + R() * 0.5); }
  }
  // musicians on a silk mat below the tree
  c.zone = 'folk'; const mp = [[23.4, 36.4, 0.7, 0], [25.4, 38.4, 0.15, 1], [28.2, 38.8, -0.25, 2], [30.6, 37.6, -0.75, 1]], mu = ['silk', 'silkRose', 'silkBlue'];
  for (const [i, [x, z, r, m]] of mp.entries()) { const y = gardenH(x, z); c.at(x, y + 0.05, z, r + (i === 0 || i === 3 ? 0.2 : 0), 1, () => { c.add('silk', loft(circlePoly(0.72, 18), [[1, -0.1], [1, 0.03]], { top: true })); if (i === 1 || i === 2) F.musician(c, mu[m]); else F.kneeling(c, mu[m]); }); post(x, z, 0.65, 0, y + 1.5); }
  for (const [x, z, r, m] of [[17.2, 35.6, -1.9, 2], [18.1, 36.2, -2.2, 0]]) { c.at(x, gardenH(x, z), z, r, 1, () => F.standing(c, mu[m])); post(x, z, 0.32, 0, 4); }
  for (const [x, z, r, m] of [[-35.6, 27.35, 0.1, 0], [-34.4, 27.4, -0.1, 1], [-31.6, 27.4, 0, 2]]) c.at(x, Y.quay + 1.07, z, r, 1, () => F.kneeling(c, mu[m]));

  // ----- lower terrace and its cliffs
  c.zone = 'terr'; const slab = (x0, x1, z0, z1, y, h = 1.3) => { c.add('marble', loft(rectPoly(x1 - x0, z1 - z0), [[0, -h], [0, -0.7], [0.18, -0.55], [0.18, -0.42]], { mode: 'offset', bottom: true }), (x0 + x1) / 2, y, (z0 + z1) / 2); c.add('gold', loft(rectPoly(x1 - x0, z1 - z0), [[0.18, -0.42], [0.26, -0.34], [0.18, -0.24]], { mode: 'offset' }), (x0 + x1) / 2, y, (z0 + z1) / 2); c.add('floor', loft(rectPoly(x1 - x0, z1 - z0), [[0.18, -0.24], [0.24, -0.06], [0.24, 0]], { mode: 'offset', top: true }), (x0 + x1) / 2, y, (z0 + z1) / 2); };
  // enamel and gold scroll borders set into the terrace marble
  const inlay = (x0, z0, x1, z1, y, w = 1.1) => { const L = Math.hypot(x1 - x0, z1 - z0); decal(c, 'strip', (x0 + x1) / 2, y + 0.012, (z0 + z1) / 2, L, w, x0 === x1 ? Math.PI / 2 : 0, [Math.round(L / (w * 2)), 1]); };
  inlay(-31.6, 0.2, 40, 0.2, Y.t1); for (const s of [-1, 1]) { inlay(s * 7.4, -0.5, s * 7.4, -13.2, Y.t1); inlay(s * 7.4, -30.3, s * 7.4, -42.2, Y.t2); inlay(s * 31.8, -30.3, s * 31.8, -53, Y.t2); }
  inlay(-31.2, -29.6, 31.2, -29.6, Y.t2); inlay(-71.4, -57, 71.4, -57, Y.t3);
  slab(-34, 42.2, -28.4, 2.4, Y.t1); c.at(-38, Y.t1, -6, 0, 1, () => { c.add('marble', loft(circlePoly(6.2, 24), [[0.97, -1.3], [0.97, -0.7], [1.02, -0.5], [1.02, -0.36]], { bottom: true })); c.add('gold', loft(circlePoly(6.2, 24), [[1.02, -0.36], [1.04, -0.3], [1.02, -0.22]])); c.add('floor', loft(circlePoly(6.2, 24), [[1.02, -0.22], [1.02, 0.004]], { top: true })); });
  ringRail(c, -38, -6, 6.2, Y.t1, { gaps: [[Math.PI / 2, 0.95]], posts: 16, lamp: 3 });
  const o = { lamp: 3 }; rail(c, -34, Y.t1, 1.9, 22.8, Y.t1, 1.9, o); rail(c, 31.2, Y.t1, 1.9, 41.8, Y.t1, 1.9, o); rail(c, -33.8, Y.t1, 1.9, -33.8, Y.t1, -1.4, { ends: [0, 1] }); rail(c, -33.8, Y.t1, -10.6, -33.8, Y.t1, -26.2, {}); rail(c, 41.8, Y.t1, 1.9, 41.8, Y.t1, -3.4, { ends: [0, 1] }); rail(c, 41.8, Y.t1, -14.6, 41.8, Y.t1, -26.2, {}); rail(c, 41.8, Y.t1, -26.2, 34.4, Y.t1, -26.2, { ends: [0, 1] });
  c.at(27, Y.garden + 0.2, 15.6, 0, 1, () => stairs(c, 6.8, Y.t1 - Y.garden - 0.2, 14, { lamp: 2 })); c.add('column', box(6.6, 9, 13), 27, -3.2, 5.4);
  for (const s of [-1, 1]) wall(27 + (s > 0 ? 3.45 : -4.1), 27 + (s > 0 ? 4.1 : -3.45), 2.3, 16.2, 0, 7);
  cliff(c, [[-52, -16], [-45, -2], [-41, 1.5], [-34, 2.2], [-20, 2.4], [0, 2.2], [14, 2.2], [23, 2.0], [31, 2.0], [42, 2.2], [47, 5], [60, 6.5], [88, 6], [96, -8]], -2.5, 7.9, 3, { bulge: 2.1 });
  for (let k = 0; k < 46; k++) { const x = -42 + k * 2.3 + R(), z = 5.2 + R() * 2.6; if ((x > 21 && x < 33) || (Math.abs(x + 17) < 5)) continue; rock(c, x, -0.2 + R() * 0.5, z, 0.8 + R() * 1.7, k + 40); }
  for (let k = 0; k < 40; k++) { const x = -40 + k * 2.1 + R(); if (FALLS.some((f) => !f.bare && f.z < 14 && f.z > -1 && Math.abs(f.x - x) < f.w / 2 + 0.8)) continue; if (x > 21 && x < 33) continue; bush(c, x, 7.0 - R() * 2.2, 3.4 + R() * 0.9, 0.7 + R() * 0.9, R, R() < 0.4 ? 'pink' : 'leaf'); }

  c.zone = 'grove'; const perch = (x, y, z, s, st, dir, kind = 'leaf') => { rock(c, x, y - 0.75 * s, z - 0.9, 1.15 * s, Math.round(x * 3 + 200), 0.7); tree(c, x, y, z, s, R, kind, false, 1.1, st, dir); bush(c, x + 0.9, y - 0.2, z + 0.5, 0.6, R, R() < 0.5 ? 'pink' : 'leaf'); };
  for (const [x, y, z, s, st, k] of [[-37.6, 5.6, 4.2, 1.1, 'lean'], [-31.6, 6.2, 4.4, 1.35, 'tall'], [-28.6, 4.6, 5.4, 0.8, 'low', 'pink'], [-19.8, 5.8, 4.6, 1.0, 'lean'], [-13.4, 5.2, 4.8, 0.9, 'wide', 'pink'], [0.9, 5.6, 4.8, 1.15, 'lean'], [3.4, 4.2, 5.4, 0.7, 'low'], [11.8, 5.4, 4.8, 0.95, 'lean', 'pink'], [19.6, 5.8, 4.8, 1.3, 'tall'], [33.6, 6, 4.8, 1.2, 'tall'], [42.6, 5.6, 5.2, 1.1, 'lean'], [48.4, 7.4, 8, 1.3, 'giant'], [66, 8, 9, 1.2, 'lean'], [84, 8.4, 8.6, 1.4, 'giant']]) perch(x, y, z, s, st, Math.PI / 2 + (R() - 0.5) * 1.2, k);
  for (const [x, y, z, s, st, k] of [[-37.4, 14.6, -22, 1.2, 'lean'], [-37.6, 14.8, -31, 1.4, 'giant'], [-39.2, 14.6, -38, 1.0, 'tall', 'pink'], [-47.6, 14.6, -47.4, 1.3, 'giant'], [-52.4, 14.6, -51.4, 1.0, 'lean'], [-43.6, 7.4, -11, 1.2, 'tall'], [-47, 7.2, -16, 1.1, 'lean', 'pink']]) perch(x, y, z, s, st, Math.PI + (R() - 0.5) * 0.9, k);
  for (const [x, y, z, s, st, k] of [[36.8, 14.6, -33, 1.2, 'giant'], [37, 14.6, -42, 1.0, 'lean', 'pink'], [44.4, 7.6, -25, 1.2, 'tall'], [39.6, 7.6, -31.4, 0.9, 'wide', 'pink'], [41.8, 7.6, -48, 1.3, 'giant']]) perch(x, y, z, s, st, (R() - 0.5) * 0.9, k);
  c.zone = 'terr';
  // ----- stair to the middle terrace, retaining walls
  c.at(0, Y.t1, -16.2, 0, 1, () => stairs(c, 11.4, 7, 11.6, { lamp: 2 })); for (const s of [-1, 1]) wall(s > 0 ? 5.75 : -6.5, s > 0 ? 6.5 : -5.75, -28, -15.6, Y.t1 - 1, Y.t2 + 1);
  slab(-34, 34, -56, -27.4, Y.t2); c.at(0, Y.t1, -27.0, 0, 1, () => { for (const s of [-1, 1]) { c.at(s * 20.4, 6.6, 0, 0, 1, () => arcade(c, 26.6, 6.6, 7, 1.2)); c.add('column', box(27, 6.6, 0.4), s * 20.4, 0, -1.2); for (let k = 0; k < 7; k++) { const x = s * 20.4 + (k - 3) * 3.8; c.add('grass', whiteCol(box(2.6, 0.5, 1.0), 0.8, 0.8, 0.7), x, 0, -0.5); bush(c, x, 0.5, -0.2, 0.9, R, k % 2 ? 'pink' : 'leaf'); } } });
  wall(-34, -5.6, -40, -26.2, Y.t1 - 1, Y.t2 - 0.6); wall(5.6, 34, -40, -26.2, Y.t1 - 1, Y.t2 - 0.6); wall(-5.6, 5.6, -40, -27.7, Y.t1 - 1, Y.t2 - 0.6); const o2 = { lamp: 3 }; for (const s of [-1, 1]) { rail(c, s * 34, Y.t2, -27.8, s * 6.4, Y.t2, -27.8, o2); rail(c, s * 33.7, Y.t2, -27.8, s * 33.7, Y.t2, -53.4, { ends: [0, 1] }); }
  c.at(0, Y.t2, -39.6, 0, 1, () => stairs(c, 10, 10, 15, { lamp: 2 })); for (const s of [-1, 1]) wall(s > 0 ? 5.05 : -5.8, s > 0 ? 5.8 : -5.05, -55, -39, Y.t2 - 1, Y.t3 + 1);
  slab(-48, 48, -165, -54.8, Y.t3, 2);
  for (const s of [-1, 1]) { // the terrace widens under the long wings
    slab(s > 0 ? 47.8 : -74, s > 0 ? 74 : -47.8, -118, -54.8, Y.t3, 2);
    c.at(s * 60.9, Y.t3 - 0.6, -54.4, 0, 1, () => { arcade(c, 26.4, 9.4, 6, 1.4); c.add('column', box(26.6, 9.4, 0.4), 0, -9.4, -1.5); for (let k = 0; k < 6; k++) c.at((k - 2.5) * 4.4, -8.4, -1.28, 0, 1, () => windowBay(c, 1.9, 5.6)); });
    wall(s > 0 ? 48 : -75, s > 0 ? 75 : -48, -118.5, -53.2, Y.t2 - 1, Y.t3 - 0.6);
    rail(c, s * 73.7, Y.t3, -55.2, s * 73.7, Y.t3, -57.2, { ends: [0, 1] }); rail(c, s * 73.7, Y.t3, -62.8, s * 73.7, Y.t3, -117.7, { lamp: 3 }); rail(c, s * 73.7, Y.t3, -117.7, s * 47.7, Y.t3, -117.7, { lamp: 3, ends: [0, 0] });
  }
  cliff(c, [[48.4, -53.8], [74.6, -54.2], [75.6, -60], [75.6, -115], [74, -119], [48, -119.4]], -8, 24.6, 41, { bulge: 2.4, flare: 0.5 }); cliff(c, [[-48, -119.4], [-74, -119], [-75.6, -115], [-75.6, -60], [-74.6, -54.2], [-48.4, -53.8]], -8, 24.6, 43, { bulge: 2.4, flare: 0.5 });
  c.at(0, Y.t2, -54.4, 0, 1, () => { for (const s of [-1, 1]) { c.at(s * 26.8, 9.4, 0, 0, 1, () => arcade(c, 42.2, 9.4, 9, 1.4)); c.add('column', box(42.6, 9.4, 0.4), s * 26.8, 0, -1.5); for (let k = 0; k < 9; k++) { const x = s * 26.8 + (k - 4) * 4.69; c.at(x, 1, -1.28, 0, 1, () => windowBay(c, 1.9, 5.6)); } } });
  wall(-48, -4.9, -164, -53.2, Y.t2 - 1, Y.t3 - 0.6); wall(4.9, 48, -164, -53.2, Y.t2 - 1, Y.t3 - 0.6); wall(-4.9, 4.9, -164, -54.6, Y.t2 - 1, Y.t3 - 0.6);
  for (const s of [-1, 1]) { rail(c, s * 73.7, Y.t3, -55.2, s * 5.9, Y.t3, -55.2, { lamp: 3 }); rail(c, s * 47.7, Y.t3, -117.7, s * 47.7, Y.t3, -164, { ends: [1, 1], lamp: 4 }); } // behind the building the ground rises to the court of the twin palace (h2/twins.js)
  cliff(c, [[-62, -62], [-50, -46], [-37, -41], [-35.4, -28], [-35.4, -17.2]], 4, 15, 12, { bulge: 1.6 }); cliff(c, [[43.4, 1], [43.4, -28.5], [35.4, -29.4], [35.4, -48], [40, -54]], -4, 7.8, 13, { bulge: 1.4 }); cliff(c, [[34.8, -28], [34.8, -55]], 6, 14.8, 15, { bulge: 0.9, flare: 0.1 }); cliff(c, [[34.6, -53.8], [48.6, -54.4], [48.8, -56], [49.8, -90], [50, -166], [0, -167], [-50, -166], [-49.8, -90], [-48.8, -56], [-48.6, -54.4], [-34.6, -53.8]], -8, 24.6, 14, { bulge: 2.6, flare: 0.5 });
  // terraces: trees, lamps, elephants, strolling figures
  for (const s of [-1, 1]) {
    const B = (x0, x1, z0, z1, y, n, o) => bed(c, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, z0, z1, y, R, n, o);
    B(12.6, 22.4, -23.6, -18.4, Y.t1, 5); B(25.6, 32.4, -23.6, -18.4, Y.t1, 4); B(11, 19.6, -4.4, -1.6, Y.t1, 4, { tall: 0, k: 0.9 });
    B(12.6, 20.8, -51.2, -46.4, Y.t2, 4); B(23.2, 30.6, -51.2, -46.4, Y.t2, 4); B(16.6, 29.4, -35.4, -32.4, Y.t2, 5, { tall: 0 });
    for (const [x, y, z, k, q, st, ts] of [[24.6, Y.t3, -58.6, 1.0, 'leaf', 'tall', 1.0], [28.4, Y.t3, -59.8, 0.8, 'pink', 'low', 0.9], [35, Y.t3, -58.8, 1.2, 'leaf', 'giant', 1.3], [39.6, Y.t3, -60, 0.8, 'pink', 'wide', 0.8], [44.2, Y.t3, -58.6, 1.0, 'leaf', 'lean', 1.0], [51.2, Y.t3, -58.8, 1.1, 'pink', 'mid', 1.25], [55, Y.t3, -58.6, 0.8, 'leaf', 'low', 0.9], [69.8, Y.t3, -58.8, 1.15, 'leaf', 'tall', 1.15], [51.4, Y.t3, -92, 1.2, 'pink', 'giant', 1.2], [70.6, Y.t3, -91.6, 1.2, 'leaf', 'tall', 1.2], [43.8, Y.t3, -100, 1.3, 'pink', 'lean', 1.2], [43.8, Y.t3, -112, 1.0, 'leaf', 'low', 1.1], [43.8, Y.t3, -124, 1.3, 'leaf', 'giant', 1.3], [43.6, Y.t3, -136, 1.0, 'pink', 'mid', 1.0], [31, Y.palace, -108.6, 0.95, 'pink', 'wide', 0.9], [14.8, Y.palace, -144, 1.5, 'pink', 'giant', 1.35], [38, Y.palace, -100, 0.9, 'leaf', 'mid', 0.9]]) if (s > 0 || x !== 69.8) planterTree(c, s * x, y, x === 69.8 ? -68 : z, k, R, q, st, ts);
    c.zone = 'terr'; c.at(s * 16.4, Y.t3, -60.1, 0, 1, () => c.add('gold', loft(rectPoly(8.9, 5.7), [[0.2, 0], [0.2, 0.3], [0, 0.5], [0, 1.0], [0.25, 1.2], [0.25, 1.45]], { mode: 'offset', top: true }))); c.at(s * 16.4, Y.t3 + 1.45, -60.1, -s * 1.2, 3.2, () => F.elephant(c)); wall(s * 16.4 - 4.65, s * 16.4 + 4.65, -63.1, -57.05, Y.t3 - 1, Y.t3 + 9);
    c.at(s * 10.6, Y.t2, -37.4, 0, 1, () => c.add('marble', loft(rectPoly(3.2, 4.4), [[0.15, 0], [0.15, 0.2], [0, 0.35], [0, 0.8], [0.15, 0.95], [0.15, 1.1]], { mode: 'offset', top: true }))); c.at(s * 10.6, Y.t2 + 1.1, -37.9, -s * 0.6, 1.15, () => F.elephant(c)); wall(s * 10.6 - 1.8, s * 10.6 + 1.8, -39.8, -35.0, Y.t2 - 1, Y.t2 + 6);
    lotusLamp(c, s * 8, Y.t1, -14.4, 1.15); post(s * 8, -14.4, 0.8, Y.t1, Y.t1 + 3); lotusLamp(c, s * 8.6, Y.t2, -29.6, 1.0); post(s * 8.6, -29.6, 0.7, Y.t2, Y.t2 + 3); urn(c, s * 10.4, Y.t1, -14.6, 1.1); post(s * 10.4, -14.6, 0.85, Y.t1, Y.t1 + 3); lotusLamp(c, s * 7.6, Y.t3, -57.2, 1.1); post(s * 7.6, -57.2, 0.7, Y.t3, Y.t3 + 3);
  }
  c.zone = 'folk'; for (const [x, y, z, r, m] of [[-7, Y.t1, -4, 0.4, 0], [-6.1, Y.t1, -4.3, 0.2, 1], [8, Y.t1, -7, -0.8, 2], [-24, Y.t1, -6, 1.4, 1], [35, Y.t1, -9, 1.5, 0], [-11, Y.t2, -33.5, 0.5, 2], [12, Y.t2, -33, -0.4, 1], [22, Y.t3, -65, 0.3, 0], [-22, Y.t3, -57.6, 0.1, 1], [-23, Y.t3, -57.9, 0.2, 2]]) { c.at(x, y, z, r, 1, () => F.standing(c, mu[m])); post(x, z, 0.32, y, y + 2); }
  // ----- assembly hall on its own cliff
  c.zone = 'sabha'; slab(49.4, 88, -22, 4, Y.hall, 1.5); c.at(41.2, Y.t1, -9, -Math.PI / 2, 1, () => stairs(c, 10.2, 6, 8.8, { lamp: 1 })); wall(41, 50, -4, -3.2, Y.t1 - 1, Y.hall + 1); wall(41, 50, -14.8, -14, Y.t1 - 1, Y.hall + 1); c.add('column', box(9, 14, 10), 45.8, -5.6, -9);
  cliff(c, [[49, -24], [49, -14], [49, -3], [49, 4.4], [60, 4.8], [88.4, 4.6], [89, -22]], 3, 13.6, 31, { bulge: 1.5 }); rail(c, 49.8, Y.hall, 3.7, 87.7, Y.hall, 3.7, { lamp: 3 }); rail(c, 49.8, Y.hall, 3.7, 49.8, Y.hall, -3.4, { ends: [0, 1] }); rail(c, 49.8, Y.hall, -14.6, 49.8, Y.hall, -21.7, {}); rail(c, 49.8, Y.hall, -21.7, 87.7, Y.hall, -21.7, { ends: [0, 1], lamp: 3 }); rail(c, 87.7, Y.hall, 3.7, 87.7, Y.hall, -21.7, { ends: [0, 0] });
  c.at(69, Y.hall, -9, 0, 1, () => {
    c.add('marble', loft(rectPoly(33, 19), [[0.2, 0], [0.2, 0.3], [0.05, 0.44]], { mode: 'offset' })); c.add('floor', loft(rectPoly(33, 19), [[0.05, 0.44], [0.05, 0.5]], { mode: 'offset', top: true })); const h = 9.4;
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const x = -15.6 + k * 3.9; c.at(x, 0.5, s * 8.7, 0, 1, () => column(c, h, 0.42)); post(69 + x, -9 + s * 8.7, 0.7, Y.hall, 40); }
    for (const x of [-15.6, 15.6]) for (const z of [-4.4, 4.4]) { c.at(x, 0.5, z, 0, 1, () => column(c, h, 0.42)); post(69 + x, -9 + z, 0.7, Y.hall, 40); }
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const x = -9.7 + k * 3.9; c.at(x, 0.5, s * 5, 0, 1, () => column(c, h, 0.36, 1)); post(69 + x, -9 + s * 5, 0.6, Y.hall, 40); }
    c.add('goldGlow', box(32, 0.4, 18.6), 0, h + 0.3, 0); c.add('gold', loft(rectPoly(32.4, 18.8), [[-0.2, h - 0.1], [0.2, h + 0.1], [0.2, h + 0.5], [0.5, h + 0.7], [0.5, h + 1.1]], { mode: 'offset', top: true }));
    c.at(0, h + 1.1, 0, Math.PI / 2, 1, () => gable(c, { w: 21, h: 14.5, z0: -18.5, z1: 18.5, n: 3, step: 3.2, s: 1.3 })); c.add('goldGlow', box(0.5, h, 14), 13.4, 0.5, 0); wall(82, 83, -16.4, -1.6, Y.hall, 40);
    for (const x of [-8, 0, 8]) lantern(c, x, h + 0.3, 0, 2.4, 1.6);
    c.at(10.6, 0.5, 0, -Math.PI / 2, 1, () => { let y = 0; for (const [w, d, hh, m] of [[7, 4.4, 0.6, 'gold'], [5.4, 3.4, 0.55, 'goldBig'], [4, 2.6, 0.5, 'gold']]) { c.add(m, loft(rectPoly(w, d), [[0.1, 0], [0.1, hh * 0.25], [-0.06, hh * 0.4], [-0.06, hh * 0.7], [0.1, hh * 0.9], [0.1, hh]], { mode: 'offset', top: true }), 0, y, 0); y += hh; } for (let k = 0; k < 11; k++) { const a = -1.35 + k * 0.27; c.add('goldGlow', leaf(1.1, 3.4, 0.12), Math.sin(a) * 1.5, y + 1.7 + Math.cos(a) * 1.1, -1.15, 0, 1, 0, -a); } c.at(0, y, -0.1, 0, 2.3, () => F.buddha(c)); }); wall(76.8, 82, -12.8, -5.2, Y.hall, 40);
  });
  c.zone = 'folk'; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { if (Math.abs(k - 3) < 1) continue; const x = 60.5 + r * 2.5 + (k % 2) * 0.4, z = -9 + (k - 3) * 1.25; c.at(x, Y.hall + 0.5, z, Math.PI / 2, 1, () => F.kneeling(c, mu[(r + k) % 3])); post(x, z, 0.42, Y.hall, Y.hall + 2); }
  // ----- lotus everywhere on the lake
  c.zone = 'lotus'; const RL = rng(55); lotusField(c, [[-6, 60.5, 6, 26, 7, 1.1], [7, 57, 8, 60, 14, 1.05], [2, 49, 7, 34, 8, 1], [-22, 56, 11, 80, 18, 1.15], [-2, 34, 9, 40, 9, 1], [-18, 33, 9, 50, 11, 1.05], [12, 66, 5, 22, 7, 1.15], [-14, 70, 7, 34, 10, 1.2], [-28, 16, 7, 40, 8, 1], [6, 20, 9, 40, 8, 1], [18, 56, 9, 46, 9, 1.1], [-44, 40, 9, 40, 8, 1.1], [40, 54, 8, 26, 6, 1.1]], RL);
  const by = Y.palace + 0.36; c.zone = 'poollotus'; for (const s of [-1, 1]) for (let k = 0; k < 40; k++) { const x = s * (19 + RL() * 15.6), z = -113.4 - RL() * 28; if (k < 30) pad(c, x, by, z, 0.5 + RL() * 0.7, RL); if (k % 2) lotusFlower(c, x + 0.7, by, z, 0.8 + RL() * 0.5, RL, 0.2 + RL() * 0.5); }
  buildFar(c, R);
}

// ---------- distant world: left cliffs, viaducts, floating islands
function island(c, x, y, z, r, seed, R, kind = 0) {
  c.at(x, y, z, seed * 1.3, 1, () => {
    const g = sheet((u, v) => { const a = u * 6.28319, t = v, q = r * (t < 0.12 ? 1 - (0.12 - t) * 0.6 : Math.pow(1 - (t - 0.12) / 0.88, 0.62)), n = 0.72 + 0.6 * fbm(Math.cos(a) * 2.2 + 9 + seed, Math.sin(a) * 2.2 + t * 3 + 9, 1e6, 4, seed); return [Math.cos(a) * q * n, -t * r * 1.15 * (0.8 + 0.4 * n), Math.sin(a) * q * n]; }, 44, 14, { uv: (u, v) => [(u * r * 6) / 8, (v * r) / 8] });
    let s = 0; for (let k = 0; k < g.p.length; k += 3) s += g.p[k] * g.n[k] + g.p[k + 2] * g.n[k + 2]; if (s < 0) { for (let k = 0; k < g.n.length; k++) g.n[k] *= -1; for (let k = 0; k < g.i.length; k += 3) { const t = g.i[k + 1]; g.i[k + 1] = g.i[k + 2]; g.i[k + 2] = t; } }
    g.c = []; for (let k = 0; k < g.p.length; k += 3) { const m = clamp(smooth(-r * 0.22, 0, g.p[k + 1]) * 0.9, 0, 1); g.c.push(lerp(0.9, 0.42, m), lerp(0.9, 0.66, m), lerp(0.95, 0.24, m)); } c.add('rock', g);
    c.add('grass', whiteCol(loft(circlePoly(r * 1.02, 26), [[1, -0.6], [0.96, 0.05]], { top: true })), 0, 0, 0);
    for (let k = 0; k < 10; k++) { const a = R() * 6.28, q = r * (0.72 + R() * 0.2); foliage(c, R() < 0.35 ? 'pink' : 'leaf', Math.cos(a) * q, r * 0.07, Math.sin(a) * q, r * 0.13, r * 0.09, 16, r * 0.065, R); }
    c.add('marble', loft(circlePoly(r * 0.74, 20), [[1, 0], [1, r * 0.06], [0.9, r * 0.06], [0.9, r * 0.12]], { top: true })); c.add('goldPlain', lathe([[r * 0.75, r * 0.035], [r * 0.765, r * 0.05], [r * 0.75, r * 0.065]], 24));
    c.at(0, r * 0.12, 0, 0, 1, () => { sala(c, r * 0.52, { h: r * 0.24, s: r * 0.045, tiers: 5, open: false, lod: 1, spireH: r * 0.55 }); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28 + 0.6; c.at(Math.cos(a) * r * 0.52, -r * 0.06, Math.sin(a) * r * 0.52, 0, 1, () => { c.add('pearl', loft(rectPoly(r * 0.13, r * 0.13), [[0, 0], [0, r * 0.13]], { mode: 'offset' })); c.at(0, r * 0.13, 0, 0, 1, () => crown(c, r * 0.09, { tiers: 3, spireH: r * 0.3, gab: false })); }); } });
  });
}
function buildFar(c, R) {
  buildTown(c);
}
export { disk, ringRail, island, ISLES };
