// City of the South: the full-size city of King Virulhaka. Everything lies along one great axis: entrance terrace, lotus bridge,
// fountain court, golden gate, palace. Islands and hills on both sides form a second way round. Metres; the lake lies at 0.
import { WalkMap } from '../../core/map.js';

export const TAU = Math.PI * 2;
export const PLAZA = { x: 26, z0: 160, z1: 200, y: 7 };                     // entrance terrace: half width, front edge, back edge, height
export const STEPS = { w: 9, z0: 160, z1: 153 };                           // steps from the terrace down to the bridge
export const CAUSE = { w: 9, z0: 153, z1: 32, y: 4 };                       // the long bridge: half width, start, end, height
export const COURT = { x: 0, z: 0, r: 34, y: 4 }, APRON = { w: 38, z0: -10, z1: -31 };
export const FOUNT = { r: 13.5 }, BASINS = [[-24.5, -7], [24.5, -7]];
export const T1 = { y: 16, w: 72, z0: -51, z1: -93 }, T2 = { y: 24, w: 66, z0: -93, z1: -194 }; // the two terraces of the palace hill
export const GATE = { z: -59, a: 6.5, s: 1.22 }, PAL = { z: -135, zf: -114, zb: -156, s: 1.3 }; // zf, zb: front and back wall of the great hall
// great stairs: x, half width, foot z, top z, foot y, top y, red carpet?
export const STAIRS = [[0, 8, -31, -51, 4, 16, 0], [-22, 3.6, -31, -51, 4, 16, 1], [22, 3.6, -31, -51, 4, 16, 1], [0, 8, -79, -93, 16, 24, 0], [-33, 3.6, -79, -93, 16, 24, 1], [33, 3.6, -79, -93, 16, 24, 1]];

// round islands and hilltops: x, z, radius, height
export const ISLE = {
  ra: { x: 58, z: 122, r: 15, y: 5 }, rb: { x: 78, z: 66, r: 27, y: 6 }, rc: { x: 104, z: 10, r: 18, y: 12 }, rd: { x: 114, z: -58, r: 27, y: 20 }, re: { x: 140, z: -128, r: 22, y: 32 },
  la: { x: -62, z: 112, r: 22, y: 5 }, lb: { x: -80, z: 46, r: 26, y: 6 }, lc: { x: -108, z: -6, r: 18, y: 12 }, ld: { x: -116, z: -72, r: 26, y: 20 }, le: { x: -143, z: -140, r: 22, y: 32 },
};
const way = (a, b, y0, y1, rise, w) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ax: a[0], az: a[1], bx: b[0], bz: b[1], dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, len, w, h: (u) => y0 + (y1 - y0) * u + rise * Math.sin(Math.PI * u), y0, y1 }; };
const rim = (I, x, z, k = 0.9) => { const l = Math.hypot(x - I.x, z - I.z); return [I.x + ((x - I.x) / l) * (I.r - k), I.z + ((z - I.z) / l) * (I.r - k)]; };
const I = ISLE, link = (a, b, rise, w = 2.8) => way(rim(a, b.x, b.z), rim(b, a.x, a.z), a.y, b.y, rise, w);
// arched marble bridges ...
export const BRIDGES = [
  way([CAUSE.w - 0.6, I.ra.z], rim(I.ra, 0, I.ra.z), 4, 5, 1.6, 2.8), way([CAUSE.w - 0.6, I.rb.z], rim(I.rb, 0, I.rb.z), 4, 6, 2.0, 3.2), link(I.ra, I.rb, 1.0), link(COURT, I.rb, 1.8, 3.2),
  way([-CAUSE.w + 0.6, I.la.z], rim(I.la, 0, I.la.z), 4, 5, 1.6, 3.2), link(I.la, I.lb, 1.1), link(COURT, I.lb, 1.8, 3.2),
  way([T1.w - 0.6, -72], rim(I.rd, T1.w, -70), 16, 20, 1.2, 3.2), way([-T1.w + 0.6, -76], rim(I.ld, -T1.w, -76), 16, 20, 1.2, 3.2),
];
// ... and stairs that climb from one hilltop to the next
export const CLIMBS = [link(I.rb, I.rc, 0, 2.8), link(I.rc, I.rd, 0, 2.8), link(I.rd, I.re, 0, 2.6), link(I.lb, I.lc, 0, 2.8), link(I.lc, I.ld, 0, 2.8), link(I.ld, I.le, 0, 2.6)];
// where bridges and stairs meet an island: directions (0 = +z) that stay open in its railing
export const gapsOf = (P) => [...BRIDGES, ...CLIMBS].flatMap((b) => [[b.ax, b.az], [b.bx, b.bz]].filter(([x, z]) => Math.abs(Math.hypot(x - P.x, z - P.z) - P.r) < 1.6).map(([x, z]) => [Math.atan2(x - P.x, z - P.z), (b.w + 0.15) / P.r]));

// ---------- where you can walk
export const MAP = new WalkMap({ x: 0, z: 189, y: 7, yaw: 0, pitch: 0.03 });
MAP.rect(-PLAZA.x + 0.4, PLAZA.x - 0.4, PLAZA.z0, PLAZA.z1 - 0.4, PLAZA.y); MAP.ramp(-STEPS.w, STEPS.w, STEPS.z1, STEPS.z0 + 0.1, CAUSE.y, PLAZA.y); MAP.rect(-CAUSE.w, CAUSE.w, CAUSE.z1, CAUSE.z0 + 0.1, CAUSE.y);
MAP.disc(0, 0, COURT.r - 0.4, COURT.y); MAP.rect(-APRON.w, APRON.w, APRON.z1 - 0.2, APRON.z0, COURT.y);
for (const [x, w, z0, z1, y0, y1] of STAIRS) MAP.ramp(x - w, x + w, z1 - 0.05, z0 + 0.1, y1, y0);
MAP.rect(-T1.w + 0.4, T1.w - 0.4, T1.z1, T1.z0, T1.y); MAP.rect(-T2.w + 0.4, T2.w - 0.4, T2.z1 + 0.4, T2.z0, T2.y);
for (const P of Object.values(ISLE)) MAP.disc(P.x, P.z, P.r - 0.3, P.y);
export const BUSABOK = 11; for (let k = 0; k < 3; k++) MAP.disc(ISLE.rb.x, ISLE.rb.z, BUSABOK + 1.64 + (2 - k) * 0.75, ISLE.rb.y + (k + 1) * 0.32); // steps of the round pavilion
for (const b of [...BRIDGES, ...CLIMBS]) MAP.path(b.ax - b.dx * 0.5, b.az - b.dz * 0.5, b.bx + b.dx * 0.5, b.bz + b.dz * 0.5, b.w - 0.4, b.h);

// hills and floating islands nobody can walk to: x, y, z, radius
export const HILLS = [[-196, 24, 8, 30], [-190, 40, -92, 34], [-214, 60, -190, 40], [-104, 40, -236, 30], [190, 26, -2, 30], [198, 42, -84, 34], [216, 60, -196, 38], [100, 38, -238, 28]];

// ---------- water: islands spill into the lake, tiers of the fountain spill into its pool
const spill = (P, a, w, mid) => ({ x: P.x + Math.sin(a) * (P.r + 0.2), z: P.z + Math.cos(a) * (P.r + 0.2), yaw: a, w, pre: 0.6, steps: mid ? [[P.y - 1.5, 0.6], [P.y * mid, 2.6], [0]] : [[P.y - 1.4, 0.6], [0]] });
export const TIERS = [[9.2, 2.0, 0.75], [6.9, 3.5, 2.0], [4.7, 5.0, 3.5]]; // radius, lip height, water level below (above the court)
const LAKEFALLS = [spill(I.rb, 0.12, 5.5), spill(I.rb, 0.62, 6.5), spill(I.rb, -0.42, 4.5), spill(I.rb, 1.25, 5), spill(I.la, 0.5, 4), spill(I.lb, 0.35, 5), spill(I.lb, 1.0, 4), spill(I.rc, -1.5, 4.5, 0.5), spill(I.lc, 1.45, 4.5, 0.5), spill(I.rd, -0.75, 6, 0.55), spill(I.ld, 0.7, 6, 0.55), spill(I.rd, 0.3, 4.5, 0.6), spill(I.ld, -0.35, 4.5, 0.6)];
const HILLFALLS = HILLS.flatMap(([x, y, z, r], i) => { const a = Math.atan2(-x, -40 - z); return [-0.5, 0.42].map((o, k) => ({ x: x + Math.sin(a + o) * r, z: z + Math.cos(a + o) * r, yaw: a + o, w: 7 - k * 2 + (i % 3), pre: 0.8, steps: [[y + 0.3, 2.4], [y * 0.5 + 0.9, r * 0.5], [0]] })); });
export const FALLS = [...LAKEFALLS, ...HILLFALLS, spill(I.re, -0.9, 5, 0.6), spill(I.re, 0.2, 5.5, 0.62), spill(I.le, 0.85, 5.5, 0.6), spill(I.le, -0.2, 5, 0.62),
  ...[-1, 1].flatMap((s) => [46, 61].map((x, k) => ({ x: s * x, z: T1.z0 + 0.4, yaw: 0, w: 5 - k, pre: 0.4, steps: [[T1.y - 1.6, 0.5], [8.4, 2.6], [0]] }))),
  ...TIERS.flatMap(([r, y, y1]) => { const n = Math.round(r * 1.9); return Array.from({ length: n }, (_, k) => { const a = (k / n) * TAU; return { x: Math.sin(a) * (r - 0.35), z: Math.cos(a) * (r - 0.35), yaw: a, w: (TAU * r) / n * 1.12, pre: 0.3, steps: [[COURT.y + y + 0.04, 0.42], [COURT.y + y1]] }; }); })];
export const FOAM = LAKEFALLS.map((f) => { const d = f.steps.length > 2 ? 3.6 : 1.6; return [f.x + Math.sin(f.yaw) * d, f.z + Math.cos(f.yaw) * d, f.w * 0.62, 0]; });

export const FAR = [[-330, 60, -150, 34], [-280, 88, -330, 40], [-60, 84, -420, 30], [60, 96, -520, 34], [360, 78, -260, 40], [310, 56, -110, 30], [150, 74, -360, 26], [-400, 50, 60, 34], [400, 48, 60, 34], [-170, 66, -300, 22]];
export const KING = { x: -172, y: 92, z: -392, s: 66 }, MERU = { x: 232, y: 60, z: -430 };

// ---------- places to discover
const on = (P, a, d) => [P.x + Math.sin(a) * d, P.y, P.z + Math.cos(a) * d];
export const PLACES = [
  { id: 'terrace', name: 'Lotus terrace', at: [0, 7, 176], r: 4, look: [0, 26, -58], text: 'Everyone who comes to the City of the South arrives here. A crimson lotus is set into the marble, and the whole city opens in front of it.' },
  { id: 'warden', name: 'Stone wardens', at: [-13.4, 7, 167.5], r: 3.4, look: [-19.6, 15, 165], text: 'Two wardens of grey stone and gold have watched the bridge since the city was founded. Their maces have never been lifted.' },
  { id: 'march', name: 'Elephant procession', at: [1.4, 4, 118], r: 4, look: [-4.6, 8, 116], text: 'White elephants cross the lotus bridge every morning under red parasols, bringing flowers to the king.' },
  { id: 'busabok', name: 'Round pavilion', at: on(ISLE.rb, -1.2, 16.2), r: 3.6, look: [ISLE.rb.x, 13, ISLE.rb.z], text: 'A round busabok with no front and no back, so that nobody who sits here is seated higher than anyone else.' },
  { id: 'guest', name: 'Guest pavilion', at: on(ISLE.la, Math.PI / 2, 11.4), r: 3.4, look: [ISLE.la.x, 9, ISLE.la.z], text: 'Travellers rest here above the water before they are called to the palace. The seats are never empty for long.' },
  { id: 'lotus', name: 'Lotus fountain', at: [0, 4, 18.2], r: 4.4, look: [0, 12, 0], text: 'Water runs down three marble tiers from a lotus that gives its own light. It is said to open a little wider each time a kind deed is done.' },
  { id: 'lion', name: 'White lions', at: [-26, 16, -56], r: 3.6, look: [-34, 21, -56], text: 'Singhas guard every royal stair. These two are carved from a single block of white marble and dressed in gold for the king.' },
  { id: 'gate', name: 'Ruby gate', at: [0, 16, -53.4], r: 2.4, look: [0, 47, -59], text: 'The great arch of the South. The ruby above it is as tall as two people and holds the first light of the day until evening.' },
  { id: 'king', name: 'King Virulhaka', at: [0, 24, -146], r: 5, look: [0, 34, -155], text: 'Thao Wirunhok, Great King of the South, lord of the kumbhandas. He holds a golden mace, and his giant likeness watches over the city from the clouds.' },
  { id: 'garden', name: 'Garden behind the palace', at: [0, 24, -177], r: 4, look: [150, 110, -400], text: 'From the quiet garden behind the hall you can see Mount Meru, ringed with light, where the second heaven begins.' },
  { id: 'west', name: 'Western heights', at: on(ISLE.le, 0.9, 13), r: 4, look: [0, 30, -60], text: 'The highest terrace in the west. The bridge, the fountain, the gate and the palace lie in one straight line below you.' },
  { id: 'east', name: 'Eastern heights', at: on(ISLE.re, -0.9, 13), r: 4, look: [0, 30, -60], text: 'Water leaves this hilltop in two long falls and reaches the lotus lake far below without a sound.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.6, wind: 0.45, music: 0.6, echo: 0.25, lamp: 1, ...o });
export const AREAS = {
  terrace: A('City of the South'), bridge: A('Lotus Bridge', { wind: 0.7 }), court: A('Fountain Court', { water: 1 }), gate: A('Ruby Gate'), royal: A('Royal Terrace', { music: 0.75 }), garden: A('Palace Garden', { water: 0.4, music: 0.5 }),
  hall: A('Hall of King Virulhaka', { inside: 0.72, echo: 0.9, water: 0.15, wind: 0.15, music: 0.85, exp: 0.94 }), round: A('Round Pavilion Island', { water: 0.95 }), guests: A('Guest Island', { water: 0.8, music: 0.8 }), west: A('Western Hills', { water: 0.8, wind: 0.8 }), east: A('Eastern Hills', { water: 0.8, wind: 0.8 }),
};
export function areaAt(x, y, z) {
  if (Math.hypot(x, z) < COURT.r + 0.5 || (y < 6 && Math.abs(x) < APRON.w && z < 0)) return 'court';
  if (Math.abs(x) < 31 && z < PAL.zf && z > PAL.zb) return 'hall'; if (Math.abs(x) < T1.w + 1 && z < -31 && z > -200) return z > -79 ? 'gate' : z < PAL.zb ? 'garden' : 'royal';
  if (Math.abs(x) < 27 && z > 152) return 'terrace'; if (Math.abs(x) < 10 && z > 20) return 'bridge';
  if (x > 0) return z > 96 ? 'guests' : z > 34 ? 'round' : 'east'; return z > 80 ? 'guests' : 'west';
}
