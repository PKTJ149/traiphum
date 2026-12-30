// Golden Mount Meru: one great mountain of gold. A stair winds round it twice to the court on the summit; between the turns stand the mansions of the devas,
// and the streams run down in between, under the stair and under the road, until they reach the clouds.
import { Geo, box, loft, lathe, sheet, circlePoly } from '../../core/geo.js';
import { rail, stairs } from '../thai.js';
import { decal, lotusLamp } from '../palace.js';
import { post } from '../../core/map.js';
import { fbm, rng, lerp, clamp, smooth } from '../../core/util.js';
import { MERU, ROAD, STAIR, HEART, TOP, T0, T1, GHOST, STAIRS, RESTS, LENGTH, MERUFALLS, STREAMS, arcT, wayR, wayW, wayY, ledgeIn, ledgeOut, cliff, height, crossing, ring, turn, TAU } from './terrain.js';
import { GATES, MAP } from './layout.js';
import { crenel, fortWall } from './parts.js';
import { SKIN } from './skins.js';
import { DRESS } from '../west/skins.js';
import { goldGate } from './monuments.js';
import { falls } from '../h6/grounds.js';
import { rock } from '../grounds.js';
import { throneHall } from './throne.js';
import { skyGate } from './skygate.js';
import { petalGeo } from '../palace.js';
import { deities, groves } from './mansions.js';

const { x: X, z: Z } = MERU, G = 'goldPlain';
export function buildMeru(c) {
  const R = rng(77); mountain(c); way(c); road(c, R); court(c); throneHall(c); skyGate(c, heart); deities(c); groves(c);
  c.wear({ rock: 'rockGold', leafTrue: 'leaf', bloomDeep: 'pink', bloomGold: 'bloomWhite', bloomMagnolia: 'bloomWhite' }, () => { falls(c, R, MERUFALLS); boulders(c, R); });
}
// ---------- the rock. Each piece is a grid of points; slopes come from the neighbours, colours from the slope: bright gold on the shelves, deep gold in the clefts
const GOLD = [1.55, 1.18, 0.46], PALE = [1.95, 1.62, 0.84], DEEP = [0.98, 0.62, 0.18];
function skin(c, f, nu, nv, out) { // f(i, j) -> [x, y, z]; out(p): which way is outside
  const g = new Geo(), P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const at = (i, j) => P[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)]; g.c = []; let flip = 0; const n0 = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = at(i + 1, j), b = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [d[0] - e[0], d[1] - e[1], d[2] - e[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, p = at(i, j), o = out(p); n0.push(n.map((q) => q / l)); flip += Math.sign(n[0] * o[0] + n[1] * o[1] + n[2] * o[2]); }
  const s = flip < 0 ? -1 : 1; P.forEach((p, k) => { const n = n0[k].map((q) => q * s); g.vert(...p, ...n, p[0] / 6 + p[2] / 6, p[1] / 6); const t = fbm(p[0] / 7 + 60, p[2] / 7 + p[1] / 9 + 60, 1e6, 3, 3), up = clamp(smooth(0.25, 0.85, n[1] + (t - 0.5) * 0.5), 0, 1), dark = smooth(0.52, 0.3, t); g.c.push(...[0, 1, 2].map((q) => lerp(lerp(GOLD[q], DEEP[q], dark * 0.8), PALE[q], up) * (0.86 + 0.34 * t))); });
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; if (s < 0) g.i.push(a, b, b + 1, a, b + 1, a + 1); else g.i.push(a, a + 1, b + 1, a, b + 1, b); }
  c.add('rockGold', g);
}
const outward = (p) => [p[0] - X, 6, p[2] - Z];
function mountain(c) {
  c.zone = 'meru'; const strips = Math.round((T1 + GHOST - T0) / 0.3), pt = (t, v, cap) => { const [, r, y] = cliff(t, v, cap), [x, z] = ring(t, r); return [x, y, z]; };
  const tall = (t, cap) => cliff(t, 0, cap, true)[2] - cliff(t, 1, cap, true)[2];
  for (const cap of [false, true]) { const a0 = cap ? T1 - TAU : T0, a1 = cap ? T1 : T1 + GHOST, n = Math.round((a1 - a0) / 0.3); for (let k = 0; k < n; k++) { const t0 = lerp(a0, a1, k / n), t1 = lerp(a0, a1, (k + 1) / n), H = Math.max(tall(t0, cap), tall(t1, cap)); if (H < 0.3) continue; skin(c, (u, v) => pt(lerp(t0, t1, u), v, cap), Math.max(8, Math.round(((t1 - t0) * 56) / 1.25)), Math.max(3, Math.ceil(H / 1.3)), outward); } }
  // the ledge itself, a little below the paving; it dips where a stream passes under the way
  for (let k = 0; k < strips; k++) { const t0 = lerp(T0, T1 + GHOST, k / strips), t1 = lerp(T0, T1 + GHOST, (k + 1) / strips); skin(c, (u, v) => { const t = lerp(t0, t1, u), r = lerp(ledgeIn(t), ledgeOut(t) + 0.02, v), y = t > T1 ? TOP.y : wayY(t), [x, z] = ring(t, r), g = crossing(t); return [x, y - lerp(0.5, 0.8, v) - 1.6 * g, z]; }, 14, 5, () => [0, 1, 0]); }
  // the bay in front, inside the road
  skin(c, (u, v) => { const a = lerp(-0.62, 0.62, u), r = lerp(44, 83.6, v), [x, z] = ring(a, r); return [x, height(x, z), z]; }, 58, 34, () => [0, 1, 0]);
  // the foothills outside the road
  const RR = []; for (let r = 82.6; r < 98; r += 0.8) RR.push(r); for (let r = 98; r <= 164; r += 1.6) RR.push(r); const m = 24, na = 17; c.zone = 'merufoot'; for (let k = 0; k < m; k++) skin(c, (u, v) => { const [x, z] = ring(((k + u) / m) * TAU, RR[Math.round(v * (RR.length - 1))]); return [x, height(x, z), z]; }, na, RR.length - 1, () => [0, 1, 0]);
}
// ---------- the winding stair: marble steps with golden edges, level landings with a golden lotus inlaid, a white balustrade on the outside
function way(c) {
  const W = (t) => wayW(t), P = (t, o, y) => { const [x, z] = ring(t, wayR(t) + o); return [x, y, z]; }; c.zone = 'meruway';
  const slab = (s0, s1, y0, y1, n) => { // the paving with its moulded edge; it carries the way over the streams like a bridge
    const T = (u) => arcT(lerp(s0, s1, u)), yy = (u) => lerp(y0, y1, u); for (const q of [-1, 1]) { const side = (m, o0, h0, o1, h1) => c.add(m, sheet((u, v) => P(T(u), q * (W(T(u)) + lerp(o0, o1, v)), yy(u) + lerp(h0, h1, v)), n, 1, { up: [0, 1, 0] })); const wall = (m, o, h0, h1) => c.add(m, sheet((u, v) => P(T(u), q * (W(T(u)) + o), yy(u) + lerp(h0, h1, v)), n, 1, { up: (() => { const a = T(0.5); return [Math.sin(a) * q, 0, Math.cos(a) * q]; })() })); wall('marble', 0.42, -1.05, 0.12); side('marble', -0.18, 0.12, 0.42, 0.12); wall(G, 0.47, -0.62, -0.34); wall(G, 0.46, -1.08, -0.92); }
    c.add('marble', sheet((u, v) => P(T(u), lerp(-1, 1, v) * (W(T(u)) + 0.42), yy(u) - 1.05), n, 1, { up: [0, -1, 0] })); };
  for (const q of RESTS) { const n = Math.max(4, Math.round((q.s1 - q.s0) / 1.4)), T = (u) => arcT(lerp(q.s0, q.s1, u)); slab(q.s0, q.s1, q.y, q.y, n); c.add('floor', sheet((u, v) => P(T(u), lerp(-1, 1, v) * W(T(u)), q.y), n, 2, { up: [0, 1, 0], uv: (u, v) => [lerp(q.s0, q.s1, u), v * 2 * W(q.t)] })); for (const o of [-1, 1]) c.add(G, sheet((u, v) => P(T(u), o * (W(T(u)) - 0.55) + (v - 0.5) * 0.14, q.y + 0.012), n, 1, { up: [0, 1, 0] })); const [x, z] = ring(q.t, wayR(q.t)); if (q.y > HEART.y && q.y < TOP.y) decal(c, 'medal', x, q.y + 0.016, z, W(q.t) * 1.35, W(q.t) * 1.35, q.t); }
  for (const f of STAIRS) { const n = Math.round((f.y1 - f.y0) / 0.19), h = (f.y1 - f.y0) / n; slab(f.s0, f.s1, f.y0, f.y1, 12);
    for (let k = 0; k < n; k++) { const a = arcT(lerp(f.s0, f.s1, k / n)), b = arcT(lerp(f.s0, f.s1, (k + 1) / n)), y = f.y0 + h * (k + 1), w = W(a); c.add('step', sheet((u, v) => P(lerp(a, b, v), lerp(-w, w, u), y), 2, 1, { up: [0, 1, 0], uv: (u, v) => [u * 2 * w, v * 0.4] })); c.add('step', sheet((u, v) => P(a, lerp(-w, w, u), y - h * v), 2, 1, { up: [-Math.cos(a), 0, Math.sin(a)], uv: (u, v) => [u * 2 * w, v * 0.2] })); if (k % 2 === 0) c.add(G, sheet((u, v) => P(lerp(a, b, 0.16 * v), lerp(-w, w, u), y + 0.008), 1, 1, { up: [0, 1, 0] })); } }
  // balustrade
  const seg = 5.4, m = Math.round(LENGTH / seg); let last = null; const pts = [...STAIRS.flatMap((f) => [f.s0, f.s1])]; const S = [3.2]; for (const e of [...pts, LENGTH]) { const a = S[S.length - 1], n = Math.max(1, Math.round((e - a) / seg)); if (e - a < 0.5) continue; for (let i = 1; i <= n; i++) S.push(lerp(a, e, i / n)); } void m; void last;
  S.slice(1).forEach((s, i) => { const a = arcT(S[i]), b = arcT(s), p = P(a, W(a) + 0.12, wayY(a) + 0.1), q = P(b, W(b) + 0.12, wayY(b) + 0.1); rail(c, ...p, ...q, { gap: 2.7, lamp: i % 3 ? 0 : 2, ends: [i === 0 ? 1 : 0, 1], s: 1.05 }); });
  // lotus lamps on the landings, close to the rock
  for (const q of RESTS.slice(1, -1)) for (const u of [0.12, 0.88]) { const t = arcT(lerp(q.s0, q.s1, u)); if (crossing(t) > 0.2) continue; const [x, z] = ring(t, wayR(t) - W(t) - 0.55); lotusLamp(c, x, q.y - 0.3, z, 1.15); post(x, z, 0.7, q.y - 1, q.y + 3); }
}
// ---------- the court on the summit
function court(c) {
  const y = TOP.y, r = TOP.r; c.zone = 'merutop'; c.add('marble', loft(circlePoly(r, 72), [[1.02, y - 2.2], [1.02, y - 0.9], [1.045, y - 0.7]]), X, 0, Z); c.add(G, loft(circlePoly(r, 72), [[1.045, y - 0.7], [1.06, y - 0.5], [1.03, y - 0.3]]), X, 0, Z); c.add('floor', loft(circlePoly(r, 72), [[1.03, y - 0.3], [1.02, y - 0.004]], { top: true }), X, 0, Z);
  const open = [arcT(RESTS[RESTS.length - 1].s0) - T1 + 0.06, 0.02], n = 40; for (let k = 0; k < n; k++) { const a = open[1] + ((TAU + open[0] - open[1]) * k) / n, b = open[1] + ((TAU + open[0] - open[1]) * (k + 1)) / n, p = ring(a, r - 0.2), q = ring(b, r - 0.2); rail(c, p[0], y, p[1], q[0], y, q[1], { gap: 1.6, lamp: k % 4 ? 0 : 1, ends: [1, k === n - 1 ? 1 : 0], s: 1.05 }); for (let i = 0; i < 4; i++) { const [x, z] = ring(lerp(a, b, i / 4), r - 0.2); post(x, z, 0.4, y - 1, y + 3); } }
  { const p = ring(T1 + 0.01, r - 0.4), q = ring(T1 + 0.01, wayR(T1) + wayW(T1) + 0.1); rail(c, p[0], y, p[1], q[0], y, q[1], { gap: 1.8, s: 1.05 }); }
}
// ---------- the road round the foot, the stair and the terrace of the heart
function band(c, mat, r0, r1, a0, a1, y, n, uv) { c.add(mat, sheet((u, v) => { const a = lerp(a0, a1, u), r = lerp(r0, r1, v); return [X + Math.sin(a) * r, y, Z + Math.cos(a) * r]; }, n, 1, { up: [0, 1, 0], uv })); }
function road(c, R) {
  const { r, w, y } = ROAD, A = Math.PI, gates = Object.values(GATES), wet = STREAMS.map((s) => [s.P.find((p) => p.road).a, s.w]); c.zone = 'meru';
  band(c, 'floor', r - w, r + w, -A, A, y, 280, (u, v) => [u * 2 * A * r, v * 2 * w]); band(c, 'strip', r - 1.2, r + 1.2, -A, A, y + 0.014, 280, (u, v) => [u * 112, v]); band(c, 'marble', r - w - 0.3, r + w + 0.3, -A, A, y - 0.85, 280);
  for (const [q, s] of [[r + w - 0.25, 1], [r - w + 0.25, -1]]) { const n = Math.round((2 * A * q) / 5.6); for (let k = 0; k < n; k++) { // walls and battlements on both sides, open at the bridges and at the stair; no wall where a stream comes through
    let a = -A + (k / n) * 2 * A, b = a + (2 * A) / n; const g = (s > 0 ? gates : [0]).find((v) => turn((a + b) / 2, v) * q < 4.3 + 2.8), half = 4.3 / q; if (g !== undefined) { if (a < g - half && b > g - half) b = g - half; else if (a < g + half && b > g + half) a = g + half; else continue; }
    const L = (b - a) * q; if (L < 0.5) continue; const m = (a + b) / 2, [x, z] = ring(m, q), run = wet.some(([v, e]) => turn(m, v) * q < e / 2 + L / 2 + 0.2); c.at(x, y, z, m + (s > 0 ? 0 : Math.PI), 1, () => { crenel(c, L + 0.04, { gap: 1.3, post: 5 }); c.add('marble', box(L + 0.06, 0.9, 0.6), 0, -0.9, 0); if (s > 0 && !run) c.at(0, 0, 0.35, 0, 1, () => fortWall(c, L + 0.1, 4.2, { bay: 5.6, rows: 1 })); }); const e = Math.ceil(L / 0.8); for (let i = 0; i <= e; i++) { const [px, pz] = ring(lerp(a, b, i / e), q); post(px, pz, 0.5, y - 1, y + 3); } } }
  for (let k = 0; k < 26; k++) { const a = -A + ((k + 0.5) / 26) * 2 * A; if (gates.some((g) => turn(a, g) * r < 7)) continue; const [x, z] = ring(a, r + 3.3); lotusLamp(c, x, y, z, 1.25); post(x, z, 0.8, y - 1, y + 3); }
  // a golden gate where every bridge arrives
  c.zone = 'gate'; for (const [id, g] of Object.entries(GATES)) { if (id === 'front') continue; const [x, z] = ring(g, r + w + 0.6), s = 0.78, a = 4.35 / s; c.at(x, y, z, g, s, () => c.wear(DRESS[id], () => goldGate(c, { a, wings: false, gems: ['gem', 'crystal', 'gem', 'glass'] }))); for (const q of [-1, 1]) for (const u of [a + 0.9, a + 1.9]) post(x + Math.cos(g) * q * u * s, z - Math.sin(g) * q * u * s, 1.0, y - 1, y + 10); }
  // stair and terrace
  c.zone = 'meru'; const rise = STAIR.y - y, run = STAIR.r0 - STAIR.r1, z0 = Z + STAIR.r0; c.at(X, y, z0, 0, 1, () => stairs(c, STAIR.w * 2, rise, run, { cheek: true, lamp: 2 })); const f = MAP.frame(X, y, z0, 0); for (const q of [-1, 1]) for (let k = 0; k < 8; k++) f.wall(q > 0 ? STAIR.w : -STAIR.w - 0.8, q > 0 ? STAIR.w + 0.8 : -STAIR.w, -(run / 8) * (k + 1), -(run / 8) * k + (k ? 0 : 0.4), -1, ((k + 1) / 8) * rise + 1.2);
  const hz = Z + HEART.r, H = HEART.R; c.add('marble', loft(circlePoly(H, 48), [[1.02, HEART.y - 7], [1.02, HEART.y - 0.9], [1.05, HEART.y - 0.7]]), X, 0, hz); c.add(G, loft(circlePoly(H, 48), [[1.05, HEART.y - 0.7], [1.07, HEART.y - 0.5], [1.03, HEART.y - 0.3]]), X, 0, hz); c.add('floor', loft(circlePoly(H, 48), [[1.03, HEART.y - 0.3], [1.02, HEART.y]], { top: true }), X, 0, hz); decal(c, 'medal', X, HEART.y + 0.015, hz + 7.4, 8, 8);
  const n = 26, start = Math.atan2(ring(T0, wayR(T0))[0] - X, ring(T0, wayR(T0))[1] - hz); for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU; if (turn(a, 0) * H < 4.4 || turn(a, start) * H < wayW(T0) + 1.6) continue; const L = (TAU * (H - 0.4)) / n; c.at(X + Math.sin(a) * (H - 0.4), HEART.y, hz + Math.cos(a) * (H - 0.4), a, 1, () => crenel(c, L, { gap: 1.2, post: 3 })); for (let i = 0; i < 5; i++) { const b = a + ((i / 5 - 0.5) * TAU) / n; post(X + Math.sin(b) * (H - 0.4), hz + Math.cos(b) * (H - 0.4), 0.5, HEART.y - 1, HEART.y + 3); } }
}
function heart(c) { // the crystal lotus that burns without a flame
  c.at(0, 1.0, 0.2, 0, 1, () => { c.add('gold', lathe([[1.1, 0], [1.15, 0.12], [0.5, 0.4], [0.42, 0.9], [1.0, 1.25], [1.1, 1.4], [0.2, 1.4]], 24)); c.at(0, 1.4, 0, 0, 1.15, () => { for (const [n, L, t, o, m] of [[10, 1.2, 1.05, 0, 'lotusGlow'], [10, 1.15, 0.7, 0.5, 'petalLamp'], [7, 1.0, 0.34, 0, 'lotusGlow']]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.add(m, petalGeo(0.7, L, t, null, null, 3, 5))); }); c.add('lamp', loft(circlePoly(0.34, 6), [[0.05, 1.7], [1, 2.4], [0.8, 3.0], [0.02, 3.8]])); });
}
// boulders along the streams, so that their beds melt into the mountain
function boulders(c, R) {
  MERUFALLS.forEach((f, i) => { c.zone = 'merufoot'; const S = Math.sin(f.yaw), C = Math.cos(f.yaw), k = f.k; for (let j = 0; j + 1 < f.steps.length; j++) { const [y, d, o = 0, q = 1] = f.steps[j], y2 = f.steps[j + 1][0]; for (const s of [-1, 1]) for (let t = 0; t < 2; t++) { const v = (t + R()) / 2, a = o + s * ((f.w * q) / 2 + k * (1.3 + 1.2 * v + R() * 0.5)), e = d - 0.5 * k - R() * k, r = k * (0.7 + R() * 0.9); rock(c, f.x + C * a + S * e, y - (y - y2) * v - 0.2 * k, f.z - S * a + C * e, r, i * 7 + j * 13 + t * 3 + s, 0.9, 8, 5); } } });
}
