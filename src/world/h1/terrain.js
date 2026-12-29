// The shape of Mount Meru: jagged green foothills, golden crags in the middle, and the flat places people walk on.
// Everything is a plain function of (x, z), so the rock, the waterfalls and the walking map always agree.
import { fbm, rng, lerp, clamp, smooth } from '../../core/util.js';

export const TAU = Math.PI * 2;
export const MERU = { x: 0, z: -100 };
export const ROAD = { r: 88, w: 4.6, y: 24, a: 1.86 };           // the road around the foot: radius, half width, height, how far it runs to each side
export const STAIR = { w: 3.4, r0: 84, r1: 64, y: 38 };           // straight stair from the road to the terrace of the heart
export const HEART = { r: 47, R: 16, y: 38 };
export const ring = (a, r) => [MERU.x + Math.sin(a) * r, MERU.z + Math.cos(a) * r]; // angle 0 faces the front, positive to the right
export const turn = (a, b) => Math.abs(((a - b + Math.PI * 9) % TAU) - Math.PI);
const line = (P, v) => { let k = 1; while (k < P.length - 1 && P[k][0] < v) k++; const [a, b] = P[k - 1], [c, d] = P[k]; return lerp(b, d, smooth(a, c, v) * 0.5 + clamp((v - a) / (c - a), 0, 1) * 0.5); };
const ridge = (x, y, s, o = 4) => { const v = 1 - Math.abs(fbm(x + 90, y + 90, 1e6, o, s) * 2 - 1); return v * v; };

// Golden crags: angle, distance from the centre, radius, height of the top. They stand close together like a cluster of stone needles.
const R = rng(2024);
export const CRAGS = [[0, 0, 17, 132]];
for (const [n, r, rho, h, off, skip] of [[6, 17, 11, 111, 0.1, 0], [9, 28, 10.4, 90, 0.35, 0], [13, 38.5, 9, 70, 0.24, 0.3], [15, 49, 7.4, 54, 0.2, 0.42]]) for (let k = 0; k < n; k++) { const a = off + (k / n) * TAU + (R() - 0.5) * 0.24, q = r + (R() - 0.5) * 6; if (skip && turn(a, 0) < skip) continue; CRAGS.push([a, q, rho * (0.78 + R() * 0.5), h + (R() - 0.5) * 18]); }
CRAGS.forEach((t) => { const [x, z] = ring(t[0], t[1]); Object.assign(t, { x, z, rho: t[2], h: t[3], cuts: [] });
  const hz = MERU.z + HEART.r, dx = x - MERU.x || 0.01, dz = z - hz, d = Math.hypot(dx, dz), need = HEART.R + 0.6 + t.rho * 1.34; if (d < need && t !== CRAGS[0]) { t.x += (dx / d) * (need - d); t.z += (dz / d) * (need - d); } }); // the rocks stand back from the terrace of the golden gate

// Foothill peaks: x, z, height, radius
export const PEAKS = [];
const GAPS = [0, 0.6, -0.6, 1.742, -1.742]; // bridges arrive here
for (let k = 0; k < 44; k++) { const a = ((k + 0.5) / 44) * TAU + (R() - 0.5) * 0.12, r = 66 + R() * 9; if (turn(a, 0) * r < 18) continue; const [x, z] = ring(a, r); PEAKS.push([x, z, 40 + R() * 16, 12 + R() * 7]); }
for (let k = 0; k < 84; k++) { const a = ((k + 0.5) / 84) * TAU + (R() - 0.5) * 0.1, r = 103 + (k % 3) * 13 + R() * 9; if (GAPS.some((g) => turn(a, g) * r < 17) || turn(a, 0) < 0.42) continue; const [x, z] = ring(a, r), side = smooth(0.4, 1.3, turn(a, 0)); PEAKS.push([x, z, lerp(16, 38, side) - (k % 3) * 5 + R() * 14, 13 + R() * 9]); }

export function height(x, z) {
  const dx = x - MERU.x, dz = z - MERU.z, r = Math.hypot(dx, dz), a = Math.atan2(dx, dz), f = Math.abs(a);
  const b = line([[0, 46], [36, 45], [54, 36], [70, 29], [82, 25], [94, 23], [103, 17], [124, 9], [142, 0], [160, -16]], r);
  let h = b + (ridge(x / 24, z / 24, 5) - 0.42) * lerp(5, 13, smooth(40, 70, r)) + (fbm(x / 6 + 50, z / 6 + 50, 1e6, 3, 8) - 0.5) * 4;
  PEAKS.forEach(([px, pz, ph, pr], k) => { const d = Math.hypot(x - px, z - pz) / pr; if (d >= 1.25) return; const w = Math.atan2(x - px, z - pz), g = 0.72 + 0.62 * ridge(Math.cos(w) * 1.7 + k * 3, Math.sin(w) * 1.7 + d * 0.8, k, 3); h = Math.max(h, lerp(b - 7, ph, Math.pow(clamp(1 - d / 1.25, 0, 1), 0.86) * g + 0.06)); });
  if (f < 0.42 && r > 93) h = Math.min(h, line([[93, 23], [98, 16 + 6 * ridge(a * 9 + 5, r / 14, 3)], [108, 9], [120, -8]], r)); // the front falls away steeply into the clouds
  for (const g of GAPS) if (r > 92 && turn(a, g) * r < 9) h = Math.min(h, lerp(17, h, smooth(5, 9, turn(a, g) * r)));
  if (f < ROAD.a + 0.1) h = lerp(h, ROAD.y - 0.35, smooth(ROAD.w + 5, ROAD.w + 0.9, Math.abs(r - ROAD.r)));
  if (dz > 20) h = lerp(h, HEART.y - 0.5, smooth(HEART.R + 6, HEART.R + 1.2, Math.hypot(dx, dz - HEART.r)));
  if (dz > 40) { const u = clamp((STAIR.r0 - dz) / (STAIR.r0 - STAIR.r1), 0, 1); if (dz < STAIR.r0 + 3) h = lerp(h, lerp(ROAD.y, STAIR.y, u) - 1.1, smooth(11, 5, Math.abs(dx))); if (dz > STAIR.r1 - 2 && dz < STAIR.r0) h = Math.min(h, lerp(h, lerp(ROAD.y, STAIR.y, u) - 1.2, smooth(8, 4.8, Math.abs(dx)))); }
  return h;
}
// what a waterfall lands on: rock, or the top of a lower crag
const landing = (x, z, top) => Math.max(height(x, z), ...CRAGS.filter((t) => t.h < top - 6 && Math.hypot(x - t.x, z - t.z) < t.rho * 0.9).map((t) => t.h));
export const CRAGFALLS = [];
for (const t of CRAGS) { // water leaves most crags on their outer side; the rock is cut back so it falls free
  const out = t === CRAGS[0] ? [0.28, -0.42, 1.9, -2.1] : R() < 0.8 ? [t[0] + (R() - 0.5) * 0.5] : [];
  for (const a of out) { const w = t.rho * (t === CRAGS[0] ? 0.42 : 0.5), d = t.rho * 0.86, x = t.x + Math.sin(a) * d, z = t.z + Math.cos(a) * d, y = t.h - 1.2, land = landing(x + Math.sin(a) * 2, z + Math.cos(a) * 2, y); if (y - land < 8 || (Math.abs(x) < 17 && z > MERU.z + 30)) continue; t.cuts.push([a, w]); CRAGFALLS.push({ x, z, yaw: a, w, pre: 1.2, steps: [[y, 0.5], [land - 0.5]] }); }
}
export const ROADFALLS = [-0.33, -0.2, -0.105, 0.105, 0.2, 0.33].map((a, k) => { const [x, z] = ring(a, 93.6); return { x, z, yaw: a, w: 3.4 + (k % 3) * 1.1, pre: 1.0, steps: [[ROAD.y - 3.4, 0.4], [ROAD.y - 9, 4.2], [0]] }; });
