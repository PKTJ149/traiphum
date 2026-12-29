// Nimmanarati, the fifth heaven: a glass city above the clouds. From the round terrace a curved glass bridge leads over the
// lotus pond to the great stair; two arcaded terraces carry the main vimana, and rows of glass vimanas rise behind it.
// Metres. The pond lies at 0; everything outside it stands in or floats above the clouds.
import { WalkMap } from '../../core/map.js';
import { lerp, smooth } from '../../core/util.js';

export const TAU = Math.PI * 2, DEEP = -34;                              // DEEP: where piers and rock vanish in the clouds
export const POND = { x: 18, z: 70, r: 78 };
export const START = { x: 0, z: 186, r: 24, y: 8 }, COURT = { x: 0, z: 66, r: 24, y: 4 }, APRON = { w: 13, z0: 47, z1: 41 };
// T1 is the lower floor of clear glass, T2 the palace terrace that stands on arches above it. e: half width of its curved front part, z2: where it widens to w
export const T1 = { w: 66, z0: 28, z1: -26, y: 13 }, T2 = { w: 72, z0: 0, z1: -108, y: 24, e: 52, z2: -32 };
export const STAIRS = [[0, 9, 48, 0, 4, 24]];                            // one single flight: x, half width, foot z, top z, foot y, top y
export const EXIT = [24.7, 27.3];                                        // where the stair passes the lower floor and its railing stays open, from z to z
const BOW = 13, FLAT = 9.7;                                              // the terrace front curves back from the stair to its corners
export const edgeZ = (x) => { const t = Math.min(1, Math.max(0, (Math.abs(x) - FLAT) / (T2.e - FLAT))); return -BOW * (1 - Math.sqrt(1 - Math.min(0.97, t * t * 0.97))) ; };
export const onT2 = (x, z, k = 0.4) => { const a = Math.abs(x); return z > T2.z1 + k && (z < T2.z2 - k ? a < T2.w - k : a < T2.e - k && z < (a < FLAT ? T2.z0 + 0.1 : edgeZ(a) - k)); };
export const FRONTLINE = Array.from({ length: 8 }, (_, k) => { const a = (k / 7) * 1.42, x = FLAT + ((T2.e - FLAT) * Math.sin(a)) / Math.sin(1.42); return [x, edgeZ(x)]; }); // corner points of the curved arcade, for x > 0

// The curved bridge from the terrace to the court: an arc round (x, z)
export const ARC = (() => { const A = [6, 164.2], B = [2, 87.6], R = 54, w = 5.6, L = Math.hypot(B[0] - A[0], B[1] - A[1]), h = Math.sqrt(R * R - (L * L) / 4), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, x = mx + h * Math.abs(B[1] - A[1]) / L, z = mz + (h * (B[0] - A[0])) / L; let a0 = Math.atan2(A[0] - x, A[1] - z), a1 = Math.atan2(B[0] - x, B[1] - z); while (a1 - a0 > Math.PI) a1 -= TAU; while (a0 - a1 > Math.PI) a1 += TAU; return { x, z, R, w, a0, a1, A, B, len: Math.abs(a1 - a0) * R }; })();
export const arcY = (u) => lerp(START.y, COURT.y, smooth(0.06, 0.94, u)), arc = (u, d = 0) => { const a = ARC.a0 + (ARC.a1 - ARC.a0) * u; return [ARC.x + Math.sin(a) * (ARC.R + d), ARC.z + Math.cos(a) * (ARC.R + d), a]; }; // u: along the bridge, d: outwards from the middle line

export const ISLE = {
  mk: { x: -50, z: 168, r: 16, y: 8 }, ea: { x: 64, z: 158, r: 16, y: 7 }, eb: { x: 114, z: 108, r: 19, y: 8 }, ec: { x: 114, z: 46, r: 16, y: 13 }, ed: { x: 142, z: -42, r: 20, y: 25 },
  wa: { x: -72, z: 114, r: 17, y: 24 }, wb: { x: -104, z: 58, r: 18, y: 18 }, wc: { x: -152, z: -34, r: 19, y: 26 },
};
// Things that take shape out of light. off: how many seconds they are apart; y0, y1: from the ground to the tip
export const SITES = [{ off: 9, y0: 8.4, y1: 33 }, { off: 24, y0: 7.3, y1: 24 }, { off: 39, y0: 18.4, y1: 31 }];

const way = (a, b, y0, y1, rise, w) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ax: a[0], az: a[1], bx: b[0], bz: b[1], dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, len, w, h: (u) => y0 + (y1 - y0) * u + rise * Math.sin(Math.PI * u), y0, y1 }; };
const rim = (I, x, z, k = 0.9) => { const l = Math.hypot(x - I.x, z - I.z); return [I.x + ((x - I.x) / l) * (I.r - k), I.z + ((z - I.z) / l) * (I.r - k)]; };
const I = ISLE, link = (a, b, rise, w = 2.8) => way(rim(a, b.x, b.z), rim(b, a.x, a.z), a.y, b.y, rise, w), from = (p, y, J, rise, w = 2.8) => way(p, rim(J, ...p), y, J.y, rise, w);
// Two-storey arcade that curves round the west side of the court; its roof is a garden on the level of the first terrace
export const WING = { r0: 25.4, r1: 33.4, a0: -2.52, a1: -0.98, y: T1.y, link: { x0: -24.4, x1: -16.2, z1: 45 } }, onWing = (a, r, y = 0) => [COURT.x + Math.sin(a) * r, y, COURT.z + Math.cos(a) * r];
// Two open pavilions beside the curved bridge: u along it, s = 1 on the outer (west) side, -1 on the inner (pond) side
export const SALAS = [{ u: 0.26, s: 1 }, { u: 0.66, s: 1 }].map((q) => { const d = q.s * (ARC.w + 6.6), [x, z, a] = arc(q.u, d); return { ...q, x, z, y: arcY(q.u), ry: a + (q.s > 0 ? 0 : Math.PI), w: 6.4, d: 6.9, half: 5.0 / ARC.len }; }); // ry: +z of the pavilion points away from the bridge
export const BRIDGES = [link(START, I.mk, 1.0, 3), link(START, I.ea, 1.0, 3), link(I.ea, I.eb, 1.6), link(I.eb, I.ec, 1.2), from([T1.w - 0.6, 12], T1.y, I.ec, 2.0, 3), link(I.wa, I.wb, 1.0), from([-T1.w + 0.6, 12], T1.y, I.wb, 2.0, 3), from([-T2.w + 0.6, -44], T2.y, I.wc, 1.0, 4.4), from([T2.w - 0.6, -42], T2.y, I.ed, 1.6, 3.4)];
export const gapsOf = (P) => [...BRIDGES.flatMap((b) => [[b.ax, b.az, b.w], [b.bx, b.bz, b.w]]), [0, START.z + START.r, 2.7], [...ARC.A, ARC.w + 0.2], [...ARC.B, ARC.w + 0.2]].filter(([x, z]) => Math.abs(Math.hypot(x - P.x, z - P.z) - P.r) < 3).map(([x, z, w]) => [Math.atan2(x - P.x, z - P.z), (w + 0.15) / P.r]);

// The main vimana. Heights count from the top terrace; F1 and F2 are its two floors, W and D half its width and depth.
export const PAL = { x: 0, y: T2.y, z: -62, F1: 0.6, F2: 12.6, F3: 23.2, F4: 35, A1: [46, 42, 40], A2: [38, 30, 32], B: [52, -11, 36], P: 13, SP: 10, W: 26, D: 26, core: 17, S: 3.0 }; // A1, A2: half width, front and back of the two lower storeys; B: the balcony behind widens to this; P, SP: how far the front porch and the side porches step out
// Pavilions beside it, measured from its middle
export const PAVS = [-1, 1].map((s) => ({ s, dx: s * 74, dz: 43, r: 11.5, deck: 6.2, b: 5.2, bz: 40.6 })); // eight-sided. r: from the middle to a side, deck: height of the upper floor, b: half width of the mondop on it, bz: middle line of the upper bridge
export const upBridge = (u) => lerp(PAL.F2, PAVS[0].deck, smooth(0, 1, u)) + 0.9 * Math.sin(Math.PI * u); // from the balcony down to the pavilion

// ---------- where you can walk
export const DGATE = { x: 0, z: 218.8, r: 9, y: START.y, dz: 220.6, s: 0.96 }; // the gate down to the fourth heaven, on a small isle behind the first terrace. dz: the door, s: its size
export const MAP = new WalkMap({ x: 0, z: 203, y: 8, yaw: 0, pitch: 0.12 });
for (const P of [START, COURT, DGATE, ...Object.values(ISLE)]) MAP.disc(P.x, P.z, P.r - 0.35, P.y); MAP.rect(-2.2, 2.2, START.z + START.r - 1, DGATE.z - 6, START.y);
MAP.rect(-APRON.w, APRON.w, APRON.z1, APRON.z0, COURT.y);
MAP.S.push((x, z) => { const r = Math.hypot(x - ARC.x, z - ARC.z); if (Math.abs(r - ARC.R) > ARC.w) return null; const t = TAU / Math.abs(ARC.a1 - ARC.a0); let u = (Math.atan2(x - ARC.x, z - ARC.z) - ARC.a0) / (ARC.a1 - ARC.a0); if (u < -t / 2) u += t; else if (u > t / 2) u -= t; return u > -0.03 && u < 1.03 ? arcY(Math.min(1, Math.max(0, u))) : null; });
for (const s of [-1, 1]) MAP.rect(s > 0 ? 8.9 : -T1.w + 0.4, s > 0 ? T1.w - 0.4 : -8.9, T1.z1 + 0.4, T1.z0, T1.y); MAP.rect(-9, 9, T1.z1 + 0.4, -0.6, T1.y); MAP.S.push((x, z) => (onT2(x, z) ? T2.y : null));
for (const [x, w, z0, z1, y0, y1] of STAIRS) MAP.ramp(x - w, x + w, z1 - 0.05, z0 + 0.1, y1, y0);
for (const b of BRIDGES) MAP.path(b.ax - b.dx * 0.5, b.az - b.dz * 0.5, b.bx + b.dx * 0.5, b.bz + b.dz * 0.5, b.w - 0.4, b.h);
export const FR = MAP.frame(PAL.x, PAL.y, PAL.z, 0); FR.S8 = (cx, cz, r, y) => MAP.S.push((x, z) => { const a = Math.abs(x - PAL.x - cx), b = Math.abs(z - PAL.z - cz); return a < r && b < r && a + b < r * 1.4142 ? PAL.y + y : null; }); // floor with eight sides
{ const { F1, F2, A1: [X, Z, Q], B, P, SP, core: K } = PAL; FR.rect(-X - 1.2, X + 1.2, -Q - 1.2, Z + 1.2, F1); FR.rect(-11.4, 11.4, Z, Z + P + 1.2, F1);
  FR.rect(-9, 9, -K, -8.4, PAL.S); FR.ramp(-6, 6, -8.5, -3.4, PAL.S, F1); FR.rect(-K + 0.4, K - 0.4, 11, K, F2);
  for (const [x0, x1, z0, z1] of [[-X - 0.5, X + 0.5, K - 0.6, Z + 0.5], [-X - 0.5, X + 0.5, -Q - 0.5, -K + 0.4], [K - 0.4, X + 0.5, -Q, Z], [-X - 0.5, -K + 0.4, -Q, Z], [-B[0], B[0], -B[2], -K + 0.4], [K, B[0], -B[2], B[1]], [-B[0], -K, -B[2], B[1]]]) FR.rect(x0, x1, z0, z1, F2);
  for (const s of [-1, 1]) { FR.rect(s > 0 ? X : -X - SP - 1, s > 0 ? X + SP + 1 : -X, -8.8, 8.8, F1); FR.ramp(s > 0 ? 13.4 : -16.4, s > 0 ? 16.4 : -13.4, -8, 11.05, F1, F2); }
  for (const { s, dx, dz, r, deck, bz } of PAVS) { for (const [q, y] of [[r + 0.4, T1.y - T2.y], [r - 0.5, 0], [r - 0.5, deck]]) FR.S8(dx, dz, q, y); const u = [s * (T2.e - 1), dx - s * (r - 0.8)].sort((m, n) => m - n); FR.rect(u[0], u[1], dz - 2.4, dz + 2.4, 0); FR.path(s * (X + 0.2), bz, dx - s * (r - 0.6), bz, 1.9, upBridge); } }
{ const inArc = (x, z, r0, r1, a0, a1) => { const X = x - COURT.x, Z = z - COURT.z, q = Math.hypot(X, Z), a = Math.atan2(X, Z); return q > r0 && q < r1 && a > a0 && a < a1; }, L = WING.link;
  MAP.S.push((x, z) => (inArc(x, z, 23, WING.r1 - 0.3, WING.a0, WING.a1) ? COURT.y : null)); MAP.S.push((x, z) => (inArc(x, z, WING.r0, WING.r1, WING.a0, WING.a1) || (x > L.x0 && x < L.x1 && z > T1.z0 - 1 && z < L.z1) ? WING.y : null)); }
for (const q of SALAS) MAP.frame(q.x, q.y, q.z, q.ry).rect(-q.w, q.w, -q.d - 0.6, q.d, 0);
export const KIOSK = { ...I.eb, q: 8 }; for (let k = 0; k < 3; k++) MAP.disc(KIOSK.x, KIOSK.z, KIOSK.q + 1.64 + (2 - k) * 0.75, KIOSK.y + (k + 1) * 0.32); // round glass pavilion you can walk into

// ---------- the city behind: rings of glass vimanas on arcaded viaducts. [radius, height, how many, size, half angle], round (0, HUB)
export const HUB = -30, RINGS = [[128, 26, 11, 0.95, 1.36], [178, 42, 13, 1.15, 1.3], [240, 62, 15, 1.5, 1.22], [316, 90, 17, 1.95, 1.2], [408, 124, 19, 2.55, 1.18]];
export const ringAt = ([r, , , , h], u, d = 0) => { const a = Math.PI + h * u, q = r - d; return [Math.sin(a) * q, HUB + Math.cos(a) * q, a]; }; // u from -1 to 1; d: towards the palace
export const FAR = [[-96, 62, 96, 17], [-150, 86, 46, 22], [-190, 66, 120, 20], [96, 150, -90, 14], [168, 92, 40, 24], [196, 62, 130, 22], [-236, 112, -60, 28], [252, 118, -70, 30], [-84, 124, -44, 15], [150, 40, 178, 16], [-140, 38, 196, 16], [-300, 80, 60, 26], [310, 84, 70, 26], [-132, 108, -18, 12], [176, 108, -14, 12]];
export const SKYWAYS = [[0, 1], [1, 2], [2, 10], [4, 5], [5, 9], [8, 13], [3, 14], [14, 4]]; // which floating islands are joined by a bridge

// ---------- water
// Water never comes out of a wall here: it springs between rocks and tumbles down from ledge to ledge. steps: [height, how far out it has run];
// k: size of the rocks, hang: the rocks cling to the rim of an island and the last fall drops freely
const tumble = (x, z, yaw, w, k, steps, o = {}) => ({ x, z, yaw, w, k, pre: 1.1 * k, steps, ...o });
const FRONT = [[-60.5, 7], [-47.5, 12], [-32, 13], [20.5, 11], [36, 14], [54.5, 13]];          // the long wall of water between pond and lower floor: middle and width of every curtain
export const slope = (x) => Math.atan2((edgeZ(x - 0.5) - edgeZ(x + 0.5)), 1); // which way the curved front of the palace terrace faces at x
const BROW = [-1, 1].flatMap((s) => [[20, 8.5], [32.5, 11.5], [45, 9.5]].map(([x, w]) => [s * x, w])); // the curtains that fall from the palace terrace
export const BASIN = { x0: 14.6, x1: 51.4, d: (u) => 1.2 + 7.0 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.32) }; // the long pool under them: from x0 to x1 on both sides, d: how far it reaches from the terrace
export const basinZ = (x, v) => edgeZ(x) + 0.4 + v * BASIN.d((Math.abs(x) - BASIN.x0) / (BASIN.x1 - BASIN.x0));
export const MOUNDS = [{ x: 39.5, z: 50.5, r: 7.6, y: 5.8, dome: 5.0, falls: [[-0.72, 5], [0.35, 4], [-1.9, 4]] }, { x: -23.5, z: 97, r: 4.3, y: 3.5, falls: [[1.45, 3.4], [2.7, 2.4]] }]; // rocks in the lotus pond: one carries the round glass pavilion, one a tree beside the bridge
// Green hills on both sides of the palace and behind it. tiers: [radius, height] from the lowest to the top; falls: [direction, width]
export const HILLS = [{ x: 108, z: -2, tiers: [[17.5, 31], [13, 54], [8.6, 78]], falls: [[-0.72, 14], [0.75, 8], [-2.0, 9]], dome: 5.6 }, { x: -112, z: 6, tiers: [[16, 24], [12, 42], [7.6, 60]], falls: [[0.75, 11], [-0.7, 7], [2.1, 7]], dome: 0 }, ...[-1, 1].flatMap((s) => [{ x: s * 95, z: -84, tiers: [[14.5, 13], [10.5, 26], [6.6, 39]], falls: [[s * 0.15, 8]] }, { x: s * 58, z: -127, tiers: [[17, 30], [12.6, 46], [8.2, 61]], falls: [[s * 0.5, 9], [-s * 0.55, 6]] }, { x: s * 101, z: -118, tiers: [[19, 40], [14, 57], [9, 73]], falls: [[-s * 0.05, 11], [-s * 1.2, 7]] }])];
const RIMFALLS = Array.from({ length: 15 }, (_, k) => { const a = -1.75 + k * 0.29 + (k % 3) * 0.05; return tumble(POND.x + Math.sin(a) * (POND.r + 0.6), POND.z + Math.cos(a) * (POND.r + 0.6), a, 6 + (k % 4) * 2.2, 1.25, [[0.05, 1.4], [-3.4, 3.4], [-8 - (k % 3) * 1.4, 5.2], [DEEP - 8]], { hang: true }); });
const drop = (P, a, w) => tumble(P.x + Math.sin(a) * (P.r + 0.2), P.z + Math.cos(a) * (P.r + 0.2), a, w, 1, [[P.y - 0.25, 1.1], [P.y - 2.9, 2.3], [P.y - 6.4, 3.3], [DEEP - 6]], { hang: true });
export const FALLS = [...FRONT.map(([x, w]) => tumble(x, T1.z0 + 0.7, 0, w, 1.2, [[T1.y - 0.3, 1.2], [T1.y - 7.6, 3.6], [0]], { front: true })), ...BROW.map(([x, w]) => tumble(x, edgeZ(x) + 0.7, slope(x), w, 1.0, [[T2.y - 0.3, 1.1], [T2.y - 6.4, 2.6], [T1.y + 0.55]], { front: true })),
  ...MOUNDS.flatMap((m) => m.falls.map(([a, w]) => tumble(m.x + Math.sin(a) * (m.r - 0.4), m.z + Math.cos(a) * (m.r - 0.4), a, w, 0.7, [[m.y - 0.2, 0.9], [m.y * 0.46, 2.1], [0]], { mound: true }))), ...RIMFALLS,
  ...[-1, 1].flatMap((s) => [-60, -76, -92].map((z, k) => tumble(s * (T2.w + 0.7), z, (s * Math.PI) / 2, 9.5 + k * 1.5, 1.3, [[T2.y - 0.3, 1.4], [T2.y - 5, 3.2], [T2.y - 10.5, 5.2], [T2.y - 17, 7.2], [DEEP - 6]]))),
  drop(I.mk, -2.2, 7), drop(I.wa, -1.9, 8), drop(I.wa, 2.4, 6), drop(I.wb, -1.2, 8), drop(I.wc, 0.6, 9), drop(I.wc, -0.6, 7), drop(I.ea, 0.7, 7), drop(I.eb, 1.2, 9), drop(I.eb, 0.3, 6), drop(I.ec, 1.3, 7), drop(I.ed, 0.2, 9), drop(I.ed, 1.0, 7),
  ...HILLS.flatMap((h, i) => h.falls.map(([a, w]) => { const [t3, t2, t1] = h.tiers.slice().reverse(), r = t3[0] - 0.6; return tumble(h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, a, w, 1.7, [[t3[1] + 0.1, 1.7], [t2[1] + 0.15, t2[0] - r + 1.6], [t1[1] + 0.15, t1[0] - r + 1.8], [DEEP - 6]], { hill: i }); })),
  ...RINGS.flatMap((g, i) => Array.from({ length: g[2] - 1 }, (_, k) => { const [x, z, a] = ringAt(g, -1 + (2 * (k + 0.5)) / (g[2] - 1), 5 * g[3] + 0.3), q = g[3], y = g[1]; return tumble(x, z, a + Math.PI, (8.5 + ((k * 5 + i) % 3) * 2) * q, q, [[y - 0.6, 2.2 * q], [y - (6 + (k % 3)) * q, 4.6 * q], [y - (13 + (k % 2) * 2) * q, 7 * q], [y - 23 * q, 9.6 * q], [Math.min(DEEP, y - 40 * q)]], { ring: i }); })),
  ...FAR.flatMap(([x, y, z, r], i) => [[0.1, 0.44], [-0.8, 0.26], [0.95, 0.24]].map(([d, w]) => { const a = Math.atan2(-x, 20 - z) + d + (i % 3) * 0.12, k = r * 0.05; return tumble(x + Math.sin(a) * r * 0.98, z + Math.cos(a) * r * 0.98, a, r * w, k, [[y - 0.03 * r, 1.0 * k], [y - 0.24 * r, 2.3 * k], [y - 0.5 * r, 3.4 * k], [y - 2.3 * r]], { hang: true, isle: true }); }))];
export const FOAM = [...FRONT.map(([x, w]) => [x, T1.z0 + 6.2, w * 0.62, 0]), ...MOUNDS.flatMap((m) => m.falls.map(([a, w]) => [m.x + Math.sin(a) * (m.r + 2.6), m.z + Math.cos(a) * (m.r + 2.6), w * 0.6, 0])), [58, 96, 5, 0]];
export const JET = { x: 58, z: 96, r: 7.4 };                             // crystal fountain in the pond

// Banks of rock and flowers that rise out of the pond beside the curved bridge and round the court. line: points [x, height of the top, z]
const rise = (n, fn) => Array.from({ length: n + 1 }, (_, k) => fn(k / n));
export const BANKS = [
  { w: 2.3, line: rise(8, (t) => { const u = lerp(0.79, 0.955, t), [x, z] = arc(u, ARC.w + 2.5); return [x, arcY(u) - 0.5 - 1.4 * Math.pow(1 - t, 3), z]; }) },
  { w: 2.3, line: rise(10, (t) => { const u = lerp(0.72, 0.955, t), [x, z] = arc(u, -ARC.w - 2.5); return [x, arcY(u) - 0.5 - 1.6 * Math.pow(1 - t, 3), z]; }) },
  { w: 3.0, trees: [[0.27, 1.2, '!bloomDeep'], [0.86, 1.9, '!bloomWhite'], [0.985, 1.7, '!leaf']], line: rise(18, (t) => { const a = lerp(0.42, 2.2, t); return [COURT.x + Math.sin(a) * (COURT.r + 2.9), 3.5, COURT.z + Math.cos(a) * (COURT.r + 2.9)]; }) },
  { w: 2.0, line: rise(6, (t) => { const a = lerp(-0.34, -0.86, t); return [COURT.x + Math.sin(a) * (COURT.r + 2.2), 3.5, COURT.z + Math.cos(a) * (COURT.r + 2.2)]; }) },
];

// ---------- places to discover
const on = (P, a, d) => [P.x + Math.sin(a) * d, P.y, P.z + Math.cos(a) * d];
// The gate up to the sixth heaven stands at the far edge of the highest garden in the west. s: its size, beasts: the elephants beside it (x, z, turn)
export const UPGATE = { x: I.wc.x - 8.2, y: I.wc.y, z: I.wc.z, s: 1.12, beasts: [-1, 1].map((q) => [I.wc.x - 2.4, I.wc.z + q * 10.8, Math.PI / 2 + q * 0.3]) };
export const PLACES = [
  { id: 'downgate', name: 'Go down to Tusita', thai: 'ลงสู่สวรรค์ชั้นดุสิต', go: 4, near: 6.4, at: [0, DGATE.y, 213.8], r: 5.5, look: [0, DGATE.y + 5, DGATE.dz], text: 'The gate of light down to the fourth heaven.' },
  { id: 'upgate', name: 'Enter Paranimmitavasavatti Heaven', thai: 'เข้าสู่สวรรค์ชั้นปรนิมมิตวสวัตดี', go: 6, near: 7.4, round: true, at: [UPGATE.x + 8.8, UPGATE.y, UPGATE.z], r: 7, look: [UPGATE.x, UPGATE.y + 6, UPGATE.z], land: [UPGATE.x + 11, UPGATE.y, UPGATE.z, -Math.PI / 2], text: 'The gate of light to the highest heaven.' },
  { id: 'terrace', name: 'Terrace of the first wish', at: [0, 8, 190], r: 4.4, look: [0, 60, -56], text: 'Everything in front of you was wished for. The bridge, the pond and the glass palace began as a thought, and took shape in light.' },
  { id: 'vimana', name: 'A vimana taking shape', at: on(I.mk, 1.35, 11.6), r: 3.6, look: [I.mk.x, 17, I.mk.z], text: 'Two devas are building a home with their hands alone. Wait a little: it grows from its steps to its spire, stays as long as it pleases them, and returns to light.' },
  { id: 'bridge', name: 'Curved glass bridge', at: [...arc(0.5).slice(0, 1), arcY(0.5), arc(0.5)[1]], r: 3.6, look: [58, 6, 96], text: 'The bridge is one single piece of glass. It bends so that you see the pond first, and the palace last.' },
  { id: 'court', name: 'Lotus fountain court', at: [0, 4, 78], r: 4.2, look: [0, 9, 64], text: 'The lotus is one crystal, opened petal by petal. The arcade beside it curves up to a garden that grows on its own roof.' },
  { id: 'roof', name: 'Roof garden', at: onWing(-1.75, 29.4, 13), r: 4, look: [0, 8, 66], text: 'Blossom trees on a glass roof. Look down: devas walk through the arcade under your feet.' },
  { id: 'street', name: 'Pavilion on the glass road', at: [SALAS[1].x, SALAS[1].y, SALAS[1].z], r: 4.4, look: [0, 40, -30], text: 'Devas rest here beside the water. Blue diamond tiles cover the roof, and every one of them is a different blue.' },
  { id: 'loggia', name: 'Crystal loggia', at: on(I.wa, 1.9, 11), r: 4, look: [10, 24, -10], text: 'The best view in this heaven. The curved bridge, the lotus pond and the palace lie under you like a drawing somebody has just finished.' },
  { id: 'arcade', name: 'Terrace of falling water', at: [30, 13, 14], r: 4, look: [40, 22, 0], text: 'Behind the water the terrace stands on arches of crystal. The light that falls through them never has the same colour twice.' },
  { id: 'throne', name: 'King Sunimmita', at: [0, T2.y + PAL.S, -71.6], r: 3.4, look: [0, T2.y + 7.2, -77], text: 'Thao Sunimmita, king of the devas who delight in creation. He holds no weapon. In his hands lies a drop of light, and whatever he thinks of grows out of it.' },
  { id: 'gallery', name: 'Crystal balcony', at: [21, T2.y + PAL.F2, -23.4], r: 3.4, look: [0, 4, 120], text: 'From here the whole wish lies open: the stair, the pond, the curved bridge and the terrace where you began.' },
  { id: 'tree', name: 'Golden tree of wishes', at: on(I.ea, -1.2, 11), r: 3.6, look: [I.ea.x, 15, I.ea.z], text: 'A garden begins with one tree. Its trunk is poured from light, and the blossoms open last.' },
  { id: 'lotus', name: 'Pavilion of the lotus pond', at: on(I.eb, -1.1, 14.4), r: 3.6, look: [58, 6, 96], text: 'Devas come here to bathe among the lotus. The petals are as clear as glass, and still they smell of flowers.' },
  { id: 'coral', name: 'Garden of coral and crystal', at: on(I.ec, 0.4, 6), r: 3.6, look: [I.ec.x + 9, 15, I.ec.z - 6], text: 'Someone once wished for the bottom of the sea, high above the clouds. Coral and crystal have grown side by side here ever since.' },
  { id: 'chariot', name: 'Chariot of the sky', at: on(I.wb, 1.2, 12.4), r: 3.6, look: [I.wb.x, 18, I.wb.z], text: 'When a deva wants to travel, the chariot comes first and the journey second. This one is being thought of right now.' },
  { id: 'halo', name: 'Tree with the halo', at: on(I.ed, -1.3, 12), r: 4, look: [I.ed.x, 36, I.ed.z], text: 'The oldest wish in this heaven. The deva who made it wished for shade that gives light.' },
  { id: 'lookout', name: 'Elephant viaduct', at: on(I.wc, 1.0, 9), r: 4, look: [0, 60, -56], text: 'White elephants stand along the way to this garden. From its far side you see row behind row of glass vimanas, one for every deva who ever wished for a home.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.6, wind: 0.5, music: 0.7, echo: 0.25, lamp: 1, ...o });
export const AREAS = {
  start: A('Nimmanarati', { water: 0.5, wind: 0.7 }), bridge: A('Curved Glass Bridge', { water: 0.8, wind: 0.65 }), court: A('Court of the Great Stair', { water: 0.95 }), terrace: A('Terrace of Falling Water', { water: 1 }), palace: A('Palace Terrace', { water: 0.4, music: 0.8 }),
  roof: A('Roof Garden of the Court', { water: 0.8, wind: 0.6, music: 0.8 }), loggia: A('Crystal Loggia', { wind: 0.75, water: 0.5 }),
  hall: A('Glass Hall of King Sunimmita', { inside: 0.5, echo: 0.85, water: 0.2, wind: 0.1, music: 0.95 }), balcony: A('Crystal Balcony', { wind: 0.8, water: 0.35 }), east: A('Wishing Gardens', { water: 0.7, music: 0.8 }), west: A('Gardens of Creation', { water: 0.7, music: 0.8 }),
};
export function areaAt(x, y, z) {
  const v = z - PAL.z; if (y > T2.y + 5.6 && Math.abs(x) < 88 && v > -44 && v < 58) return Math.abs(x) < PAL.core && Math.abs(v) < PAL.core ? 'hall' : 'balcony'; if (y > T2.y && Math.abs(x) < PAL.W && Math.abs(v) < PAL.D) return 'hall';
  if (y > 20 && Math.abs(x) < 88 && z < 2) return 'palace'; if (Math.abs(x) < 88 && z < 29 && z > -36 && y > 10) return 'terrace'; if (Math.hypot(x, z - START.z) < START.r) return 'start'; if ((Math.hypot(x, z - COURT.z) < COURT.r + 9 && y < 9) || (Math.abs(x) < 14 && z < 60)) return 'court';
  if (Math.abs(Math.hypot(x - ARC.x, z - ARC.z) - ARC.R) < ARC.w + 1 && x < 10) return 'bridge'; if (Math.hypot(x - I.wa.x, z - I.wa.z) < I.wa.r) return 'loggia'; if (y > 11 && Math.hypot(x, z - COURT.z) < 36 && x < 0) return 'roof'; return x > 0 ? 'east' : 'west';
}
