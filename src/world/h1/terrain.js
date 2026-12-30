// The shape of golden Mount Meru: a broad mountain with one ledge that winds round it twice, from the terrace of the heart up to the court on the summit.
// Everything here is plain numbers, so the rock, the stair, the waterfalls and the walking map always agree.
// Angles are measured from the front (+z), positive to the right. Along the ledge the angle simply keeps growing: t = 0.2 at its foot, 4 PI at the top.
import { fbm, rng, lerp, clamp, smooth } from '../../core/util.js';

export const TAU = Math.PI * 2;
export const MERU = { x: 0, z: -100 };
export const ROAD = { r: 88, w: 4.6, y: 24 };                     // the road around the foot: radius, half width, height
export const HEART = { r: 60, R: 14, y: 31 };                     // round terrace in front, the second level
export const STAIR = { w: 3.4, r0: 84, r1: HEART.r + HEART.R - 0.4, y: HEART.y }; // straight stair from the road to that terrace
export const TOP = { r: 19, y: 168 };                             // the court on the summit
export const ring = (a, r) => [MERU.x + Math.sin(a) * r, MERU.z + Math.cos(a) * r];
export const turn = (a, b) => Math.abs(((a - b + Math.PI * 9) % TAU) - Math.PI);
const mod = (a) => ((a % TAU) + TAU) % TAU;
const line = (P, v) => { let k = 1; while (k < P.length - 1 && P[k][0] < v) k++; const [a, b] = P[k - 1], [c, d] = P[k]; return lerp(b, d, smooth(a, c, v) * 0.5 + clamp((v - a) / (c - a), 0, 1) * 0.5); };
const ridge = (x, y, s, o = 4) => { const v = 1 - Math.abs(fbm(x + 90, y + 90, 1e6, o, s) * 2 - 1); return v * v; };

// ---------- the winding way
export const T0 = 0.2, T1 = 2 * TAU, GHOST = 0.32; // it starts at T0 and ends at T1; beyond that the rock of the ledge runs out into the rim of the summit
export const wayR = (t) => line([[0.2, 61], [0.9, 67], [1.8, 67], [3.14, 62], [4.2, 55], [5.2, 45], [5.9, 38], [6.28, 36.6], [7.3, 38.6], [8.3, 37.4], [9.42, 33.4], [10.8, 28], [12.1, 22.4], [12.566, 21.5]], t);
export const wayW = (t) => lerp(4.3, 3.4, clamp(t / T1, 0, 1)); // half width
// Flights of stairs with level landings between them. Everything is laid out by the length of the way
export const FLIGHTS = 17;
const N = 6000, ARC = new Float64Array(N + 1); for (let i = 1; i <= N; i++) { const t = lerp(T0, T1, i / N), d = (T1 - T0) / N; ARC[i] = ARC[i - 1] + Math.hypot(wayR(t) * d, wayR(t) - wayR(t - d)); }
export const LENGTH = ARC[N];
const REST0 = 9, REST1 = 15, RISE = (TOP.y - HEART.y) / FLIGHTS, RUN = RISE / 0.47, REST = (LENGTH - REST0 - REST1 - FLIGHTS * RUN) / (FLIGHTS - 1);
export const arc = (t) => { const f = clamp((t - T0) / (T1 - T0), 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(ARC[i], ARC[i + 1], f - i); };
export const arcT = (s) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (ARC[m] < s) a = m; else b = m; } return lerp(T0, T1, (a + clamp((s - ARC[a]) / (ARC[b] - ARC[a] || 1), 0, 1)) / N); };
export const STAIRS = Array.from({ length: FLIGHTS }, (_, k) => { const s = REST0 + k * (RUN + REST); return { s0: s, s1: s + RUN, y0: HEART.y + k * RISE, y1: HEART.y + (k + 1) * RISE }; });
export const RESTS = Array.from({ length: FLIGHTS + 1 }, (_, k) => { const s0 = k ? STAIRS[k - 1].s1 : 0, s1 = k < FLIGHTS ? STAIRS[k].s0 : LENGTH; return { s0, s1, t: arcT((s0 + s1) / 2), y: HEART.y + k * RISE }; });
export const wayY = (t) => { const s = arc(t); for (const f of STAIRS) { if (s < f.s0) return f.y0; if (s <= f.s1) return lerp(f.y0, f.y1, (s - f.s0) / (f.s1 - f.s0)); } return TOP.y; };
const ledgeIn = (t) => wayR(Math.min(t, T1)) - wayW(t) - 1.7, ledgeOut = (t) => (t <= T1 ? wayR(t) + wayW(t) + 0.7 : lerp(wayR(T1) + wayW(T1) + 0.7, TOP.r + 0.9, smooth(0, GHOST, t - T1)));
export { ledgeIn, ledgeOut };
// every turn of the way that passes this angle
export const passes = (a, end = T1) => { const L = []; for (let t = mod(a); t <= end; t += TAU) if (t >= T0) L.push(t); return L; };

// ---------- the cliffs between the turns. t names the piece of ledge a cliff hangs from (down), or, for the last one, the ledge below the rim of the summit (cap)
const FOOT = ROAD.r - ROAD.w - 0.9;
function footOf(t) { // where the cliff under the ledge at t ends: on the ledge one turn below, at the back of the terrace, or beside the road
  if (t - TAU >= T0) return [ledgeIn(t - TAU), wayY(t - TAU) - 0.5]; const a = t - TAU, back = (a) => HEART.r * Math.cos(a) - Math.sqrt(Math.max(0, HEART.R ** 2 - (HEART.r * Math.sin(a)) ** 2)) - 0.7;
  if (a > -0.225) { const r = back(a), k = smooth(0.1, T0, a); return [lerp(r, ledgeIn(T0), k), HEART.y - 0.5]; } const k = smooth(-0.225, -0.5, a); return [lerp(back(-0.225), FOOT, k), lerp(HEART.y - 0.5, ROAD.y - 0.6, k)];
}
// how far the rock stands out: ribs that run up the mountain, strata with narrow shelves, and small roughness
function rough(a, y) {
  const x = Math.sin(a), z = Math.cos(a), rib = ridge(x * 3.4 + y * 0.012, z * 3.4 - y * 0.009, 5), fine = fbm(x * 21 + 40, z * 21 + y * 0.33 + 40, 1e6, 3, 4) - 0.5, w = y / 11 + 1.6 * fbm(x * 3 + 20, z * 3 + 20, 1e6, 3, 9), q = w - Math.floor(w); // q: 0 at the bottom of a shelf, 1 at its top
  return 5.2 * (rib - 0.42) + 2.6 * fine + 1.9 * (0.62 - Math.pow(q, 0.7)) * smooth(1, 0.93, q);
}
let carve = () => 0; // filled in below, when the streams are known
export function cliff(t, v, cap = false, plain = false) { // -> [angle, radius, height]; v = 0 at the upper edge, 1 at the foot
  const g0 = plain ? 0 : carve(t, 'edge', cap), [r0, y0] = cap ? [TOP.r + 0.9, TOP.y - 0.9] : [ledgeOut(t), (t > T1 ? TOP.y : wayY(t)) - 0.8 - 1.6 * g0], [r1, y1] = cap ? [Math.min(ledgeIn(t), TOP.r + 0.9 + 20), wayY(t) - 0.5] : footOf(t), y = lerp(y0, y1, v), H = y0 - y1, e = smooth(0, Math.min(0.2, 4 / (H + 1)), v) * smooth(1, 1 - Math.min(0.3, 5 / (H + 1)), v) * clamp(H / 14, 0, 1);
  let r = lerp(r0, r1, 0.42 * v + 0.58 * Math.pow(v, 2.3)) + e * rough(t, y); if (!plain && e > 0) r -= e * 2.0 * carve(t, y);
  if (y < HEART.y + 21 && r > HEART.r - 14) { const k = smooth(11, 6.5, Math.abs(turn(t, 0)) * r) * smooth(HEART.y + 20, HEART.y + 13, y); r = lerp(r, HEART.r - 14, k); } return [t, r, y]; // a hollow in the rock behind the gate, for the door of light
}
// The rock face at an angle and a height: its radius and the piece it belongs to (null where there is none)
export function face(a, y, plain = false) {
  const P = passes(a, T1 + GHOST - 0.02), up = P[P.length - 1]; const inCap = up <= T1 && y > wayY(up) - 0.5; if (inCap) { const v = (TOP.y - 0.9 - y) / (TOP.y - 0.4 - wayY(up)); return v < 0 || v > 1 ? null : { t: up, cap: true, v, r: cliff(up, v, true, plain)[1] }; }
  for (const t of P.slice().reverse()) { const y0 = (t > T1 ? TOP.y : wayY(t)) - 0.8, [, y1] = footOf(t); if (y <= y0 && y >= y1) { const v = (y0 - y) / (y0 - y1); return { t, cap: false, v, r: cliff(t, v, false, plain)[1] }; } }
  return null;
}

// ---------- streams. Each one finds its own way: over a shelf, to the left, over the next, to the right, under the stair, under the road and down to the clouds.
// points: angle, radius, height, width and `far` for the part among the foothills
const GAPS = [0, 0.6, -0.6, 1.742, -1.742]; // bridges arrive here
export const near0 = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const outline = [[93, 23], [103, 17], [124, 9], [142, 0], [160, -16]], frontline = [[93, 23], [98, 18], [108, 9], [120, -6], [160, -16]];
export const STREAMS = [];
{ const R = rng(515), rests = RESTS.slice(1, -1), low = rests.filter((q) => q.t < TAU - 0.15), high = rests.filter((q) => q.t >= TAU - 0.15);
  // start height above the first crossing, landings it crosses (from above), angle at the road, width
  const add = (top, cross, base, w, via = []) => { const P = [], S = { w, P, cross: cross.map((q) => q.t) }; let side = R() < 0.5 ? -1 : 1, count = 0;
    const put = (a, r, y, q = 1, o = {}) => P.push({ a, r, y, w: w * q * lerp(0.82, 1.15, R()), ...o });
    const down = (a0, y0, a1, y1) => { // over the shelves of one cliff, swinging from side to side; the drops differ in height
      let y = y0, k = 0; const D = []; while (y > y1 + 3.4) { const h = Math.min(y - y1, 3.2 + 4.8 * R()); y -= h; if (y - y1 < 3) break; D.push(y); } const n = D.length; let sw = 0; D.forEach((h, i) => { if (--count <= 0) { side = -side; count = 1 + Math.floor(R() * 2.4); } sw += side * (2.2 + 3.6 * R()); const f = (i + 1) / (n + 1); sw *= 1 - 0.5 * f * f; const f1 = face(lerp(a0, a1, f), h, true), a = lerp(a0, a1, smooth(0, 1, f)) + (sw * Math.sin(Math.PI * Math.min(1, f * 1.15))) / (f1?.r || 40), q = face(a, h, true); if (q) put(a, q.r - 0.3, h); k++; }); };
    const c0 = cross[0], y00 = c0.y + top, f0 = face(c0.t + side * 0.1, y00, true), a00 = c0.t + side * 0.1; put(a00, f0.r - 0.3, y00, 0.8); let a = a00, y = y00;
    for (const q of cross) { const a1 = q.t; const from = near0(a - a1) + a1; down(from, y, a1, q.y - 1.5); put(a1, ledgeOut(a1) + 0.9, q.y - 1.7, 1); a = a1; y = q.y - 1.7; }
    const b = near0(base - a) + a, front = Math.abs(near0(base)) < 0.45; if (front) { for (const [va, vy] of via) { down(a, y, va, vy); a = va; y = vy; } down(a, y, b, HEART.y - 1.2); const s = Math.sign(near0(base)); [[63, 27.6], [71, 25.0], [78, 22.6]].forEach(([r, h], i) => put(b + s * 0.02 * Math.sin(i * 2), r, h)); } else { down(a, y, b, ROAD.y - 1.6); }
    put(b, ROAD.r + ROAD.w + 1.7, ROAD.y - 2.6, 1.05, { road: true }); let h = ROAD.y - 2.6, r = ROAD.r + ROAD.w + 1.7, an = b, s = R() < 0.5 ? -1 : 1; const L = Math.abs(near0(base)) < 0.45 ? frontline : outline;
    while (h > 1.5 && r < 150) { r += 3.4 + 4 * R(); h = Math.min(h - 1.6 - 1.4 * R(), line(L, r) - 2.2); an += (s * (0.8 + 2.4 * R())) / r; if (R() < 0.55) s = -s; put(an, r, Math.max(h, 0), 1.1, { out: true }); }
    STREAMS.push(S); };
  const nearest = (L, a) => L.slice().sort((p, q) => turn(p.t, a) - turn(q.t, a))[0], free = low.slice();
  // from the rim of the summit all the way down
  for (const [t, base, w, via] of [[TAU - 0.34, -0.345, 7.4, [[-0.12, 92], [-0.55, 68], [-0.38, 50]]], [TAU + 0.42, 0.345, 7.8, [[0.62, 96], [0.27, 70], [0.42, 50]]]]) { const y = wayY(t); add(TOP.y - 6 - y, [{ t, y }], base, w, via); } // two in front, seen from the first step on the quay
  for (const [a, base, w] of [[1.75, 1.28, 4.0], [2.75, 2.5, 4.4], [-2.35, -2.75, 4.2], [-1.45, -1.3, 4.4]]) { const u = nearest(high, a), l = nearest(free, u.t < TAU + 0.4 ? u.t - TAU + 9 : u.t), direct = u.t < TAU + T0 || Math.abs(near0(base)) < 0.45; if (!direct) free.splice(free.indexOf(l), 1); add(Math.min(30, TOP.y - 5 - u.y), direct ? [u] : [u, l], base, w); }
  // and springs lower on the flanks
  for (const [a, base, w, top] of [[0.95, 0.92, 3.6, 34], [2.1, 2.05, 3.4, 38], [-2.0, -2.1, 3.8, 34], [-0.95, -0.95, 3.8, 36], [3.14, 3.2, 3.4, 30]]) { const l = nearest(free, a); if (!l || turn(l.t, a) > 0.5) continue; free.splice(free.indexOf(l), 1); add(top, [l], base, w); }
}
// distance of a stream beside a point on the mountain, along the rock. -> [metres to its middle, its width, height of its water]
const flow = (s, a, y) => { const P = s.P; if (y > P[0].y + 2) return null; let k = 1; while (k < P.length - 1 && P[k].y > y) k++; const p = P[k - 1], q = P[k], f = clamp((p.y - y) / (p.y - q.y || 1), 0, 1); return [lerp(p.a, q.a, f), lerp(p.r, q.r, f), lerp(p.w, q.w, f)]; };
export const wetAt = (a, y, m = 0) => STREAMS.some((s) => { const f = flow(s, a, y); return f && turn(a, f[0]) * f[1] < f[2] / 2 + m; });
export const crossing = (t) => { let g = 0; for (const s of STREAMS) for (const c of s.cross) if (Math.abs(c - t) < 0.5) g = Math.max(g, smooth(s.w / 2 + 2.0, s.w / 2 + 0.7, Math.abs(c - t) * wayR(t))); return g; };
carve = (t, y, cap) => { if (y === 'edge') return cap ? 0 : crossing(t); let g = 0; for (const s of STREAMS) { const f = flow(s, t, y); if (f && y > 20) g = Math.max(g, smooth(f[2] / 2 + 2.6, f[2] / 2 + 0.2, turn(t, f[0]) * f[1])); } return g; };

// ---------- the ground outside the cliffs: the bay in front, the road, and the golden foothills that sink into the clouds
export const PEAKS = [];
{ const R = rng(2024); for (let k = 0; k < 96; k++) { const a = ((k + 0.5) / 96) * TAU + (R() - 0.5) * 0.1, r = 104 + (k % 3) * 14 + R() * 9; if (GAPS.some((g) => turn(a, g) * r < 17) || turn(a, 0) < 0.42) continue; const [x, z] = ring(a, r), side = smooth(0.4, 1.3, turn(a, 0)); if (STREAMS.some((s) => s.P.some((p) => p.out && Math.hypot(ring(p.a, p.r)[0] - x, ring(p.a, p.r)[1] - z) < 9))) continue; PEAKS.push([x, z, lerp(18, 42, side) - (k % 3) * 6 + R() * 14, 13 + R() * 9]); } }
const OUTER = STREAMS.map((s) => s.P.filter((p) => p.out || p.road || (p.r > 60 && p.y < 29)).map((p) => [...ring(p.a, p.r), p.y, p.w]));
export function height(x, z) {
  const dx = x - MERU.x, dz = z - MERU.z, r = Math.hypot(dx, dz), a = Math.atan2(dx, dz), f = Math.abs(a);
  const b = line([[0, 29], [58, 29], [72, 26.5], [82, 23.4], ...outline], r);
  let h = b + (ridge(x / 24, z / 24, 5) - 0.42) * (r < 93 ? 3.2 : 9) + (fbm(x / 6 + 50, z / 6 + 50, 1e6, 3, 8) - 0.5) * (r < 93 ? 2 : 4);
  if (r > 90) PEAKS.forEach(([px, pz, ph, pr], k) => { const d = Math.hypot(x - px, z - pz) / pr; if (d >= 1.25) return; const w = Math.atan2(x - px, z - pz), g = 0.72 + 0.62 * ridge(Math.cos(w) * 1.7 + k * 3, Math.sin(w) * 1.7 + d * 0.8, k, 3); h = Math.max(h, lerp(b - 7, ph, Math.pow(clamp(1 - d / 1.25, 0, 1), 0.86) * g + 0.06)); });
  if (f < 0.42 && r > 93) h = Math.min(h, line([[93, 23], [98, 16 + 6 * ridge(a * 9 + 5, r / 14, 3)], [108, 9], [120, -8]], r)); // the front falls away steeply into the clouds
  for (const g of GAPS) if (r > 92 && turn(a, g) * r < 9) h = Math.min(h, lerp(17, h, smooth(5, 9, turn(a, g) * r)));
  for (const P of OUTER) for (let i = 1; i < P.length; i++) { const [ax, az, ay, aw] = P[i - 1], [bx, bz, by] = P[i], L = (bx - ax) ** 2 + (bz - az) ** 2, u = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L, 0, 1), d = Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u); if (d < aw / 2 + 5) h = lerp(Math.min(h, lerp(ay, by, u) - 1.4), h, smooth(aw / 2 + 0.4, aw / 2 + 5, d)); } // the beds of the streams
  h = Math.min(h, lerp(ROAD.y - 0.5, 60, smooth(ROAD.w + 0.9, ROAD.w + 9, Math.abs(r - ROAD.r)))); if (Math.abs(r - ROAD.r) < ROAD.w + 5 && !OUTER.some((P) => P.some((p) => Math.hypot(p[0] - x, p[1] - z) < 14))) h = lerp(h, ROAD.y - 0.5, smooth(ROAD.w + 5, ROAD.w + 0.9, Math.abs(r - ROAD.r)));
  if (dz > 20 && r < 83) h = lerp(h, HEART.y - 0.6, smooth(HEART.R + 4, HEART.R + 0.8, Math.hypot(dx, dz - HEART.r)));
  if (dz > STAIR.r1 - 2 && dz < STAIR.r0 + 3) { const u = clamp((STAIR.r0 - dz) / (STAIR.r0 - STAIR.r1), 0, 1); h = lerp(h, lerp(ROAD.y, STAIR.y, u) - 1.2, smooth(8, 4.6, Math.abs(dx))); }
  return h;
}

// ---------- the streams as waterfalls: two or three drops that head the same way make one piece. steps: [height, how far out, how far sideways, width there]
export const MERUFALLS = [];
{ let id = 3; for (const s of STREAMS) { const Q = s.P.map((p) => [...ring(p.a, p.r), p]); let i = 0; while (i < Q.length - 1) {
    const [x, z, p] = Q[i]; let j = Math.min(Q.length - 1, i + 2 + (i * 7 + id) % 2); for (let q = i + 1; q < j; q++) if (Q[q][2].out !== Q[q + 1]?.[2].out) { j = q; break; } if (j === i) j = i + 1;
    const [ex, ez] = Q[j], side = (ex - x) * Math.cos(p.a) - (ez - z) * Math.sin(p.a), fwd = Math.max(1.5, (ex - x) * Math.sin(p.a) + (ez - z) * Math.cos(p.a)), yaw = p.a + clamp(Math.atan2(side, fwd + 2.5), -0.75, 0.75), S = Math.sin(yaw), C = Math.cos(yaw), k = p.out || p.road ? 1.25 : 1.15, steps = [[p.y, 0.5, 0, 1]]; let d = 0.5, o = 0;
    for (let q = i + 1; q <= j; q++) { const [qx, qz, w] = Q[q], dd = (qx - x) * S + (qz - z) * C; o = (qx - x) * C - (qz - z) * S; if (q < j) { d = Math.max(d + 0.35, dd); steps.push([w.y, d, o, w.w / p.w]); } else steps.push([w.y, Math.max(d + 0.3, dd), o, w.w / p.w]); }
    MERUFALLS.push({ x, z, yaw, w: p.w, k, pre: i ? 1.3 : 2.4, steps, rag: Math.min(1.3, 0.3 + p.w * 0.12), id: (id += 7), ...(p.out ? { hill: 1 } : {}) }); i = j; } } }
