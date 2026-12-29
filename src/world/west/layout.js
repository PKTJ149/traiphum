// City of the West: the full-size white city of King Virupakkha, lord of the nagas. Two axes meet on the round lotus plaza:
// straight ahead the causeway runs over the lake to the crystal arch and the terraced hills; to the left an avenue climbs to the palace.
// Metres; the lake lies at 0.
import { WalkMap } from '../../core/map.js';

export const TAU = Math.PI * 2;
export const FORE = { w: 34, z0: 200, z1: 256, y: 7 }, GREAT = { z: 209 };            // forecourt: half width, lake side, back edge, height; the great gate on it
export const STEPS = { w: 8, z0: 200, z1: 192 };                                    // steps from the forecourt down to the causeway
export const CAUSE = { w: 8, y: 4, a: [192, 121], b: [71, 25] };                     // causeway: half width, height, first and second stretch
export const ROUND = { x: 0, z: 96, r: 26, y: 4 }, COURT = { x: 0, z: 8, r: 18, y: 4 }, ARCH = { z: 8, a: 5.6, s: 1.25 };
export const QUAY = { w: 11, z0: -35, z1: -43, y: 4 };                               // landing under the terraces
export const TA = { x0: -36, x1: 64, z0: -62, z1: -97, y: 14 }, TB = { x0: -30, x1: 66, z0: -117, z1: -166, y: 26 }; // terraces of the hill town
export const RISE = [[0, 7, -43, -62, 4, 14], [0, 7, -97, -117, 14, 26]];            // stairs of the hill town: x, half width, foot z, top z, foot y, top y

// The palace stands on its own turned axes: +z is its front, which looks along the avenue to the round plaza.
export const PAL = { x: -118, z: -19, ry: 0.8, zf: 18, zb: -24, s: 1.3 };
export const P1 = { w: 48, z0: 64, z1: 54, y: 11 }, P2 = { w: 62, z0: 40, z1: -58, y: 18 }, FOOT = { w: 18, z0: 106, z1: 78, y: 4 }, AVE = { w: 8, z0: 141, z1: 105, y: 4 }; // middle terrace, top terrace, court at the foot, avenue
export const PSTAIRS = [[0, 9, 78, 64, 4, 11], [0, 9, 54, 40, 11, 18]];
const S = Math.sin(PAL.ry), K = Math.cos(PAL.ry);
export const pal = (x, z) => [PAL.x + x * K + z * S, PAL.z - x * S + z * K], loc = (x, z) => { const a = x - PAL.x, b = z - PAL.z; return [a * K - b * S, a * S + b * K]; };

// To the right of the palace: a round landing joined to its terrace, and one level higher the court with the silver palace, a hall of two storeys.
export const LAND = { x: -80, z: -79, r: 10, y: 18 }, P3 = { x0: -132, x1: -30, z0: -106, z1: -170, y: 26 };
export const SIL = { x: -80, z: -121, w: 43, d: 42, over: 3, y1: 27, y2: 38, s: 0.8, zf: -12, run: [16, 34], hole: 24, sz: -35, sala: [38.8, 8.4, -5, -35], pitch: 7 }; // front of the lower storey, half width, depth, verandah, both floors, size and front wall of the upper building, inner stairs: from x to x, where the upper floor opens, their middle; corner pavilions

// round islands and hilltops: x, z, radius, height
export const ISLE = {
  ra: { x: 57, z: 130, r: 20, y: 5 }, rb: { x: 48, z: 68, r: 13, y: 5 }, rc: { x: 95, z: 86, r: 20, y: 6 }, rd: { x: 104, z: 30, r: 20, y: 12 }, re: { x: 97, z: -34, r: 18, y: 14 }, rf: { x: 47, z: 20, r: 12, y: 5 },
  la: { x: -50, z: 140, r: 19, y: 5 }, lb: { x: -100, z: 96, r: 20, y: 8 }, lc: { x: -198, z: 62, r: 20, y: 26 },
};
const way = (a, b, y0, y1, rise, w) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ax: a[0], az: a[1], bx: b[0], bz: b[1], dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, len, w, h: (u) => y0 + (y1 - y0) * u + rise * Math.sin(Math.PI * u), y0, y1 }; };
const rim = (I, x, z, k = 0.9) => { const l = Math.hypot(x - I.x, z - I.z); return [I.x + ((x - I.x) / l) * (I.r - k), I.z + ((z - I.z) / l) * (I.r - k)]; };
const I = ISLE, link = (a, b, rise, w = 2.8) => way(rim(a, b.x, b.z), rim(b, a.x, a.z), a.y, b.y, rise, w), from = (p, y, J, rise, w = 2.8) => way(p, rim(J, ...p), y, J.y, rise, w);
export const BRIDGES = [
  from([CAUSE.w - 0.6, I.ra.z], 4, I.ra, 1.8, 3.2), link(ROUND, I.rb, 1.2, 3), link(I.ra, I.rc, 1.4), link(I.rb, I.rc, 1.2), link(COURT, I.rf, 2.0, 3.2), link(I.rf, I.rb, 1.6),
  link(I.rd, I.re, 1.6), from([TA.x1 - 0.6, -72], 14, I.re, 1.4, 3),
  from([-CAUSE.w + 0.6, I.la.z], 4, I.la, 1.6, 3.2), link(I.la, I.lb, 1.2), from(pal(-36, P1.z0 - 0.6), P1.y, I.lb, 0.8, 3), way([QUAY.w * 0, COURT.z - COURT.r + 0.9], [0, QUAY.z0 - 0.8], 4, 4, 1.8, 4.6),
  way([LAND.x + LAND.r - 0.9, LAND.z + 0.6], [TA.x0 + 0.6, -78], LAND.y, TA.y, 1.8, 3.4),
];
export const CLIMBS = [link(I.rc, I.rd, 0), from(pal(-P2.w + 0.6, 16), P2.y, I.lc, 0), way([SIL.x, LAND.z - LAND.r + 0.9], [SIL.x, P3.z0 - 0.4], LAND.y, P3.y, 0, 5.4), way(pal(42, P2.z1 + 0.6), [-124, P3.z0 - 0.4], P2.y, P3.y, 0, 2.6)];
export const LINK = way([SIL.x + SIL.w + SIL.over, SIL.z - 3.5], [TB.x0 + 1.6, SIL.z - 3.5], SIL.y1, TB.y, 0, 2.2); LINK.h = (u) => Math.max(TB.y, SIL.y1 - u * LINK.len / 2.6); // from the silver palace straight on to the upper town
export const ROOFS = [ // ways with a roof from end to end: the way, and where its spires stand
  [way(pal(31.9, -8), rim(LAND, ...pal(31.9, -8), 0.2), P2.y, P2.y, 0, 2.6), [0]], [BRIDGES[12], [0]], [CLIMBS[3], [0]], [LINK, [0]],
];
export const gapsOf = (P) => [...BRIDGES, ...CLIMBS].flatMap((b) => [[b.ax, b.az], [b.bx, b.bz]].filter(([x, z]) => Math.abs(Math.hypot(x - P.x, z - P.z) - P.r) < 1.6).map(([x, z]) => [Math.atan2(x - P.x, z - P.z), (b.w + 0.15) / P.r]));

// The lake promenade: a quarter of a ring from the court at the foot of the palace to the crystal arch.
export const PROM = (() => { const A = pal(FOOT.w - 1.2, 92), B = [COURT.x - Math.cos(0.3) * (COURT.r - 1.2), COURT.z + Math.sin(0.3) * (COURT.r - 1.2)], R = 31, mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]), h = Math.sqrt(R * R - (L * L) / 4), nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L, x = mx + nx * h, z = mz + nz * h; let a0 = Math.atan2(A[0] - x, A[1] - z), a1 = Math.atan2(B[0] - x, B[1] - z); while (a1 - a0 > Math.PI) a1 -= TAU; while (a0 - a1 > Math.PI) a1 += TAU; return { x, z, R, w: 4, a0, a1, y: 4, A, B }; })();
export const prom = (u, d = 0) => { const a = PROM.a0 + (PROM.a1 - PROM.a0) * u; return [PROM.x + Math.sin(a) * (PROM.R + d), PROM.z + Math.cos(a) * (PROM.R + d)]; }; // u: along the promenade, d: towards the hill

// ---------- where you can walk
export const MAP = new WalkMap({ x: 0, z: 246, y: 7, yaw: 0, pitch: 0.09 });
MAP.rect(-FORE.w + 0.4, FORE.w - 0.4, FORE.z0, FORE.z1 - 0.4, FORE.y); MAP.ramp(-STEPS.w, STEPS.w, STEPS.z1, STEPS.z0 + 0.1, 4, FORE.y);
for (const [a, b] of [CAUSE.a, CAUSE.b]) MAP.rect(-CAUSE.w, CAUSE.w, b - 1, a + 0.1, 4);
for (const P of [ROUND, COURT, ...Object.values(ISLE)]) MAP.disc(P.x, P.z, P.r - 0.35, P.y);
MAP.rect(-QUAY.w, QUAY.w, QUAY.z1 - 0.1, QUAY.z0, 4); for (const T of [TA, TB]) MAP.rect(T.x0 + 0.4, T.x1 - 0.4, T.z1, T.z0, T.y);
for (const [x, w, z0, z1, y0, y1] of RISE) MAP.ramp(x - w, x + w, z1 - 0.05, z0 + 0.1, y1, y0);
export const FR = MAP.frame(PAL.x, 0, PAL.z, PAL.ry);
FR.rect(-P2.w + 0.4, P2.w - 0.4, P2.z1 + 0.4, P2.z0, P2.y); FR.rect(-P1.w + 0.4, P1.w - 0.4, P1.z1, P1.z0, P1.y); FR.rect(-FOOT.w, FOOT.w, FOOT.z1, FOOT.z0, 4); FR.rect(-AVE.w, AVE.w, AVE.z1, AVE.z0, 4);
for (const [x, w, z0, z1, y0, y1] of PSTAIRS) FR.ramp(x - w, x + w, z1 - 0.05, z0 + 0.1, y1, y0);
MAP.S.push((x, z) => { const r = Math.hypot(x - PROM.x, z - PROM.z); if (Math.abs(r - PROM.R) > PROM.w) return null; const u = (Math.atan2(x - PROM.x, z - PROM.z) - PROM.a0) / (PROM.a1 - PROM.a0), t = TAU / Math.abs(PROM.a1 - PROM.a0), v = u < -t / 2 ? u + t : u > t / 2 ? u - t : u; return v > -0.03 && v < 1.03 ? PROM.y : null; });
export const KIOSKS = [[I.rb, 7.6, 10], [I.rf, 6.8, 8], [I.la, 8.8, 6]]; // round pavilions you can walk into: island, radius, columns
for (const [P, q] of KIOSKS) for (let k = 0; k < 3; k++) MAP.disc(P.x, P.z, q + 1.64 + (2 - k) * 0.75, P.y + (k + 1) * 0.32);
for (const b of [...BRIDGES, ...CLIMBS]) MAP.path(b.ax - b.dx * 0.5, b.az - b.dz * 0.5, b.bx + b.dx * 0.5, b.bz + b.dz * 0.5, b.w - 0.4, b.h);

MAP.disc(LAND.x, LAND.z, LAND.r - 0.35, LAND.y); MAP.rect(P3.x0 + 0.4, P3.x1 - 0.4, P3.z1 + 0.4, P3.z0, P3.y); MAP.path(LINK.ax, LINK.az, LINK.bx, LINK.bz, LINK.w - 0.3, LINK.h);
{ const { x, z, w, d, over: o, y1, y2, run, hole, sz } = SIL, h = 2.3; MAP.rect(x - w - o, x + w + o, z - d - o, z + o, y1); MAP.ramp(x - 8, x + 8, z + o - 0.05, z + o + 2.4, y1, P3.y); MAP.ramp(x - w - o - 2.4, x - w - o + 0.05, z - 5.6, z - 1.4, P3.y, y1, 'x'); MAP.ramp(x - 4, x + 4, z - d - o - 1.6, z - d - o + 0.05, P3.y, y1);
  for (const s of [-1, 1]) MAP.ramp(Math.min(x + s * run[0], x + s * run[1]), Math.max(x + s * run[0], x + s * run[1]), z + sz - 1.7, z + sz + 1.7, s > 0 ? y1 : y2, s > 0 ? y2 : y1, 'x'); }
export const UPPER = (() => { const { w, d, run, hole, sz } = SIL, h = 1.9; return [[-w, w, sz + h, 0], [-w, w, -d, sz - h], [-hole, hole, sz - h, sz + h], [-w, -run[1], sz - h, sz + h], [run[1], w, sz - h, sz + h]]; })(); // the upper floor in pieces, so that it stays open over the two inner stairs
for (const [a, b, e, f] of UPPER) MAP.rect(SIL.x + a - 0.01, SIL.x + b + 0.01, SIL.z + e - 0.01, SIL.z + f + 0.01, SIL.y2);
for (let k = 0; k < 3; k++) MAP.disc(LAND.x, LAND.z, 5.2 + 1.64 + (2 - k) * 0.75, LAND.y + (k + 1) * 0.32);

// The hill town behind: long shelves of rock with houses, one above the other. [centre angle, half angle, radius, height, houses]
export const HUB = { x: 0, z: -20 };
export const SHELVES = [[2.62, 0.40, 176, 30, 6], [2.02, 0.26, 172, 24, 4], [1.42, 0.22, 184, 16, 3], [3.05, 0.44, 232, 50, 8], [2.28, 0.30, 236, 42, 6], [1.62, 0.26, 244, 32, 5], [-2.62, 0.26, 238, 46, 5], [-1.42, 0.22, 262, 40, 4], [2.86, 0.52, 300, 76, 9], [-2.86, 0.24, 306, 70, 4], [1.95, 0.32, 310, 62, 6]];
export const FAR = [[-340, 66, -110, 34], [-300, 92, -300, 38], [-30, 104, -470, 30], [330, 96, -330, 38], [390, 60, -60, 32], [-410, 52, 80, 34], [400, 48, 110, 34], [230, 110, -480, 30]];
export const KINGS = [['pearl', -118, 104, -372, 62, 0.24], ['emerald', 336, 108, -232, 60, -0.72]], MERU = { x: 146, y: 66, z: -400 };

// ---------- water
const spill = (P, a, w, mid) => ({ x: P.x + Math.sin(a) * (P.r + 0.2), z: P.z + Math.cos(a) * (P.r + 0.2), yaw: a, w, pre: 0.6, steps: mid ? [[P.y - 1.5, 0.6], [P.y * mid, 2.6], [0]] : [[P.y - 1.4, 0.6], [0]] });
const LAKEFALLS = [spill(I.rc, -0.3, 5), spill(I.rc, 0.5, 4.5), spill(I.rd, -1.6, 5.5, 0.5), spill(I.rd, -0.9, 4.5, 0.5), spill(I.re, -0.9, 6, 0.55), spill(I.re, -1.45, 4, 0.5), spill(I.lb, 0.5, 4.5), spill(I.lb, 1.2, 4), spill(I.lc, 0.5, 5, 0.55), spill(I.lc, 1.2, 5, 0.5), spill(I.ra, 0.3, 4)];
const front = (x, z, y, w) => ({ x, z: z + 0.4, yaw: 0, w, pre: 0.4, steps: [[y - 1.6, 0.5], [y * 0.52, 2.4], [0]] }), palFall = (x, z, a, w, y) => { const [X, Z] = pal(x, z); return { x: X, z: Z, yaw: a + PAL.ry, w, pre: 0.5, steps: [[y - 1.6, 0.5], [y * 0.52, 2.6], [0]] }; };
export const ledge = ([a, h, r, y], u, d = 0) => { const b = a + h * u, q = r * (1 + 0.05 * Math.sin(u * 5 + r) + 0.03 * Math.sin(u * 11 + y)) - d; return [HUB.x + Math.sin(b) * q, HUB.z + Math.cos(b) * q, b]; }; // front rim of a shelf, seen from the lake
export const BASE = (s) => (s[2] < 200 ? -6 : s[2] < 280 ? 14 : 34); // where the foot of a shelf disappears behind the row in front
const SHELFFALLS = SHELVES.flatMap((s, i) => { const n = 2 + Math.round((s[1] * s[2]) / 26); return Array.from({ length: n }, (_, k) => { const [x, z, b] = ledge(s, -0.84 + (1.68 * (k + 0.35 + 0.3 * ((i * 7 + k * 3) % 3) / 2)) / n, 0.8); return { x, z, yaw: b + Math.PI, w: 5 + ((i + k * 2) % 4) * 1.7, pre: 3, steps: [[s[3] + 0.5, 3.4], [s[3] - (s[3] - BASE(s)) * 0.42, 6 + (s[3] - BASE(s)) * 0.2], [BASE(s) + 1]] }; }); });
export const FALLS = [...LAKEFALLS, ...SHELFFALLS, front(-24, TA.z0, TA.y, 7), front(26, TA.z0, TA.y, 8), front(46, TA.z0, TA.y, 6), palFall(P2.w + 0.3, 22, Math.PI / 2, 7, P2.y), palFall(P2.w + 0.3, -34, Math.PI / 2, 8, P2.y), palFall(38, P1.z0 + 0.3, 0, 5, P1.y), front(-98, P3.z0, P3.y, 7), front(-62, P3.z0, P3.y, 7.5), front(-45, P3.z0, P3.y, 5),
  ...[[-20, TB.z0], [24, TB.z0], [48, TB.z0]].map(([x, z], k) => ({ x, z: z + 0.4, yaw: 0, w: 6 + k, pre: 0.4, steps: [[TB.y - 1.6, 0.5], [TA.y + 6, 2.4], [TA.y - 1]] }))];
export const FOAM = [...LAKEFALLS, ...FALLS.filter((f) => f.yaw === 0 && f.z > TA.z0 - 1)].map((f) => { const d = f.steps.length > 2 ? 3.6 : 1.6; return [f.x + Math.sin(f.yaw) * d, f.z + Math.cos(f.yaw) * d, f.w * 0.62, 0]; });
export const JETS = [[-19, 43, 1.45], [27, 45, 1.2]]; // lotus fountains in the lake: x, z, size

// ---------- places to discover
const on = (P, a, d) => [P.x + Math.sin(a) * d, P.y, P.z + Math.cos(a) * d], atP = (x, z, y) => { const [X, Z] = pal(x, z); return [X, y, Z]; };
export const PLACES = [
  { id: 'forecourt', name: 'Silver forecourt', at: [0, 7, 232], r: 4.4, look: [0, 24, 209], text: 'The road from Mount Meru ends here. A white lotus is set into the marble, and through the great gate you can already see the crystal arch on the water.' },
  { id: 'elephant', name: 'Gate elephants', at: [-17, 7, 221.5], r: 3.6, look: [-22.5, 14, 216.5], text: 'Two white elephants stand on their pedestals beside the gate. Their silver cloth is changed only once in a heavenly age.' },
  { id: 'naga', name: 'Rising nagas', at: [-5.4, 4, 119.6], r: 3.4, look: [-9.6, 9, 118.6], text: 'The nagas of the west are as white as shell. They rose out of the lake to greet the first king and never went back.' },
  { id: 'plaza', name: 'Great lotus plaza', at: [0, 4, 96], r: 4.6, look: [-90, 34, 2], text: 'The two roads of the city meet on one lotus. Go left to the palace, or straight ahead over the lake to the crystal arch.' },
  { id: 'stair', name: 'Palace stair', at: atP(0, 92, 4), r: 4, look: atP(0, 20, 32), text: 'Two flights of white marble lead up to the hall. The nagas hold the railing, and the elephants watch who comes.' },
  { id: 'king', name: 'King Virupakkha', at: atP(0, -14, 18), r: 5, look: atP(0, -23, 28), text: 'Thao Wirupak, Great King of the West and lord of the nagas. He holds a trident, and nagas coil around the pillars of his hall.' },
  { id: 'giants', name: 'Two giants of the plaza', at: [0, 4, 110.5], r: 3.8, look: [-15.6, 15, 102.4], text: 'They were once at war with the devas. The king of the west gave them his peace and his city to guard, and they have not moved since.' },
  { id: 'silver', name: 'Silver court', at: [SIL.x, P3.y, -110.6], r: 4.4, look: [SIL.x, 64, -138], text: 'One level above the royal terrace. A second palace as white as the first. Its spires have the colour of moonlight on the lake.' },
  { id: 'lotus', name: 'Hall of the White Lotus', at: [SIL.x, SIL.y1, SIL.z - 9.4], r: 4.4, look: [SIL.x, 31, SIL.z - 21], text: 'The lower storey is open to the wind on three sides. Two marble stairs at the back lead up to the great hall.' },
  { id: 'upper', name: 'Upper hall of silver', at: [SIL.x, SIL.y2, SIL.z - 21], r: 4.6, look: [SIL.x, 43, SIL.z - 36], text: 'White pillars, silver beams and a lotus that never closes. From the balcony outside you see the palace, the lake and the hill town at once.' },
  { id: 'prom', name: 'Lake promenade', at: [prom(0.5)[0], 4, prom(0.5)[1]], r: 3.6, look: [-20, 6, 54], text: 'The path bends with the shore, so the arch, the fountain and the pavilions change places with every step you take.' },
  { id: 'arch', name: 'Crystal arch', at: [0, 4, 15.4], r: 3, look: [0, 34, 8], text: 'Its glass was cut from frozen lake water. At night it keeps the light of the day and the boats find their way by it.' },
  { id: 'silk', name: 'Silk pavilion', at: on(ISLE.ra, -Math.PI / 2, 12.6), r: 3.4, look: [ISLE.ra.x, 10, ISLE.ra.z], text: 'Curtains of white silk move although there is no wind. Friends meet here in the evening and listen to the water.' },
  { id: 'falls', name: 'Terrace of falling water', at: [12, 14, -72], r: 4, look: [10, 30, -117], text: 'Every house of the hill town has its own waterfall. The water runs through three terraces before it reaches the lake.' },
  { id: 'crown', name: 'Upper terrace', at: [0, 26, -122], r: 4, look: [0, 16, 60], text: 'Turn around here. The causeway, the arch, the plaza and the great gate lie in one white line below you.' },
  { id: 'look', name: 'Western lookout', at: on(ISLE.lc, 1.9, 13), r: 4, look: [-60, 24, 20], text: 'The highest garden in the west. The palace turns its side to you here, and you can count every tier of its roof.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.65, wind: 0.45, music: 0.6, echo: 0.25, lamp: 1, ...o });
export const AREAS = {
  fore: A('City of the West', { water: 0.45 }), cause: A('Lotus Causeway', { wind: 0.7 }), round: A('Great Lotus Plaza'), avenue: A('Palace Avenue', { music: 0.75 }), palace: A('Royal Terrace', { music: 0.75 }), garden: A('Palace Garden', { water: 0.5, music: 0.5 }),
  silver: A('Silver Palace', { music: 0.8 }), silverhall: A('Silver Palace', { inside: 0.55, echo: 0.75, water: 0.4, wind: 0.2, music: 0.85, exp: 0.98 }), hall: A('Hall of King Virupakkha', { inside: 0.72, echo: 0.9, water: 0.3, wind: 0.15, music: 0.85, exp: 0.94 }), prom: A('Lake Promenade', { water: 0.85 }), arch: A('Crystal Arch', { water: 0.9, wind: 0.6 }), town: A('Hill Town', { water: 1 }), east: A('Lake Pavilions', { water: 0.85, music: 0.8 }), west: A('Western Gardens', { water: 0.8 }),
};
export const inSilver = (x, y, z) => { const u = Math.abs(x - SIL.x), v = z - SIL.z; return y > SIL.y2 - 1 ? u < BODYW && v < SIL.zf && v > SIL.zf - 26 : y > SIL.y1 - 1 && u < SIL.w && v < 0 && v > -SIL.d; };
const BODYW = 18.4;
export function areaAt(x, y, z) {
  if (x > P3.x0 && x < P3.x1 && z < P3.z0 && y > 22) return inSilver(x, y, z) ? 'silverhall' : 'silver';
  const [u, v] = loc(x, z); if (Math.abs(u) < 30 && v < PAL.zf && v > PAL.zb && y > 16) return 'hall'; if (Math.abs(u) < P2.w + 1 && v < 77 && v > -60 && y > 6) return v < PAL.zb ? 'garden' : 'palace';
  if (z > 190) return 'fore'; if (Math.hypot(x, z - ROUND.z) < ROUND.r) return 'round'; if (Math.hypot(x, z - COURT.z) < COURT.r) return 'arch'; if (Math.abs(x) < 10 && z > 20) return 'cause'; if (Math.abs(u) < FOOT.w + 1 && v > 76 && v < 142) return 'avenue';
  if (Math.abs(Math.hypot(x - PROM.x, z - PROM.z) - PROM.R) < PROM.w + 1 && x < 0 && z < 60) return 'prom'; if (z < -9 && x > -76 && x < 78) return 'town'; return x > 0 ? 'east' : 'west';
}
