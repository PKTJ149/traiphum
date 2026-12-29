// The map: where everything is, where you can stand, and what blocks you.
// Units are metres. +z is toward the arrival terrace, -z is toward the palace.
import { clamp, smooth, fbm } from '../core/util.js';
import { WalkMap } from '../core/map.js';
import { wander, brook } from './h2/streams.js';
export { ground, post, wall } from '../core/map.js';

export const START = { x: 0, z: 69.5, yaw: 0, pitch: 0.12 };
export const Y = { quay: 1.4, garden: 1.4, t1: 9, hall: 15, t2: 16, t3: 26, palace: 29 };

// --- bridge: a gentle sine arch between two banks
export const BR = { ax: -9, az: 49, bx: 12, bz: 31, w: 2.3, rise: 3.5 };
BR.len = Math.hypot(BR.bx - BR.ax, BR.bz - BR.az); BR.dx = (BR.bx - BR.ax) / BR.len; BR.dz = (BR.bz - BR.az) / BR.len;
export const bridgeH = (u) => Y.quay + BR.rise * Math.sin(Math.PI * clamp(u, 0, 1));
export const BR2 = { ax: -35, az: 6.5, bx: -19, bz: 9, w: 1.5, rise: 1.9 };
BR2.len = Math.hypot(BR2.bx - BR2.ax, BR2.bz - BR2.az); BR2.dx = (BR2.bx - BR2.ax) / BR2.len; BR2.dz = (BR2.bz - BR2.az) / BR2.len;

// --- garden island: union of three discs
const GD = [[30, 28, 17.5], [16, 31, 8.5], [24, 39, 9]];
export const TREE = { x: 31, z: 27 };
export function gardenD(x, z) { // >0 inside, metres from the shore
  let d = -1e9; for (const [a, b, r] of GD) { const e = r - Math.hypot(x - a, z - b); const h = Math.max(4 - Math.abs(d - e), 0) / 4; d = Math.max(d, e) + h * h; }
  return d + (fbm(x * 0.22 + 40, z * 0.22 + 40, 1e6, 3, 4) - 0.5) * 1.6;
}
export function gardenH(x, z) {
  const d = gardenD(x, z), m = 1.1 * Math.exp(-((x - TREE.x) ** 2 + (z - TREE.z) ** 2) / 60), n = (fbm(x * 0.15 + 9, z * 0.15 + 9, 1e6, 3, 8) - 0.5) * 0.7 * smooth(2, 7, d);
  const flat = Math.max(smooth(9, 3, Math.hypot(x - 12, z - 31)), smooth(8, 4, Math.hypot(x - 27, z - 13)));
  return Y.garden + (m + n) * (1 - flat) - 2.6 * smooth(0.6, -2.4, d);
}

// ---------- walkable surfaces
// Guest houses: centre x (mirrored left and right) and z; the covered walkway starts at x = from.
// end: the walkway grows out of the wing's end wall at this x
// The twin palace behind the front one: X from the middle to each building, dy and dz how far it is lifted and moved back compared with the front building.
// Everything about it is given in the measures of the front building ("local"), so the same drawing serves all three. court: height of the raised ground, floor: of the halls
export const TWIN = { X: 53, dy: 14, dz: -118, court: Y.t3 + 14, floor: Y.palace + 14, end: 100, back: -112.5, hub: 62.2, hubZ: -77,
  poly: [[-127, -182], [-91, -182], [-79, -166], [-48, -164.8], [48, -164.8], [79, -166], [91, -182], [127, -182], [127, -206], [104, -210], [101, -237], [84, -247], [-84, -247], [-101, -237], [-104, -210], [-127, -206]] };
export const HOUSES = [{ x: 62.2, z: -77, from: 43.2, end: 43.25 }, { x: 62.2, z: -106, from: 39.4 }];
export const MAP = new WalkMap(START), S = MAP.S;
const rect = MAP.rect.bind(MAP), ramp = MAP.ramp.bind(MAP), disc = MAP.disc.bind(MAP), path = MAP.path.bind(MAP);
// ---------- the town on the left: four levels, each with its outline (front edge runs left to right)
const level = (y, front, back) => ({ y, front, poly: [...front, ...back] });
export const TOWN = {
  S: level(15.5, [[-132, -50], [-126, -36], [-104, -29], [-76, -21], [-60, -17], [-51, -20]], [[-49, -46], [-73, -52], [-86, -76], [-131, -66]]),
  A: level(26, [[-129, -60], [-124, -51], [-110, -49.2], [-90, -49.5], [-86, -53]], [[-86, -90], [-128, -90]]),
  B: level(37, [[-138, -96], [-132, -88.5], [-112, -88], [-92, -88], [-88, -92]], [[-88, -128], [-137, -128]]),
  C: level(50, [[-146, -134], [-139, -126.5], [-112, -126], [-88, -126], [-84, -131]], [[-84, -166], [-100, -172], [-120, -172], [-144, -166]]),
};
// ---------- Nandana, the giant floating isle right of the palace: four levels, like the town on the left
export const NAN = {
  P: level(15.5, [[103, -30], [118, -18], [140, -13], [162, -18], [178, -34]], [[180, -62], [102, -62]]),
  Q: level(26, [[101, -55], [112, -47], [134, -43.5], [158, -47], [175, -58]], [[180, -97], [101, -97]]),
  R: level(38, [[107, -94], [120, -86], [164, -86], [174, -95]], [[177, -131], [107, -131]]),
  T: level(51, [[111, -128], [124, -119], [158, -119], [170, -127]], [[172, -156], [150, -168], [126, -166], [111, -155]]),
};
export const NBR = { ax: 73.3, az: -60, bx: 101.6, bz: -60, w: 2.6, rise: 2.6, len: 28.3, dx: 1, dz: 0 }; // the bridge over the clouds that leads there
export const nbrH = (u) => Y.t3 + NBR.rise * Math.sin(Math.PI * clamp(u, 0, 1));
export const NFLIGHTS = [{ x: 122, w: 6.4, z: -29, run: 16, y0: 15.5, y1: 26 }, { x: 146, w: 6.8, z: -70.2, run: 16.6, y0: 26, y1: 38 }, { x: 139, w: 7.2, z: -101, run: 18.8, y0: 38, y1: 51 }]; // stairs climb toward -z
// Rock isles in the air around the palace: x, y, z, radius
export const RIM = 0.74; // the terrace on an isle reaches this far, as a part of the radius of the isle
export const ISLES = [[-228, 66, -256, 30], [-130, 50, -260, 20], [-40, 52, -294, 22], [150, 54, -252, 24], [214, 62, -304, 34], [14, 66, -346, 30], [-268, 58, -96, 32], [232, 32, -52, 20], [-208, 34, 4, 20], [-96, 72, -330, 26], [112, 80, -390, 30]];
export const PEAKS = [[-174, 26, -69, 13], [-199, 50, -150, 17], [-166, 76, -212, 26]]; // the lone peaks behind the town on the left
export const POOLS = [[-58, 1.4, 26, 7], [-62, 1.4, 2, 8], [-52, 1.4, 52, 6.5]]; // three pavilions in the lake: x, y, z, width
// ---------- covered ways. LINKS are new and bring their own deck; COVERS only put a roof over a bridge or a floor that is already there.
// a, b: both ends; w: half the distance between the pillars; h(u): height of the walk from one end (0) to the other (1); far: drawn more simply
export const LINKS = [], COVERS = [];
{
  const way = (list, a, b, o = {}) => { const [ax, ay, az] = a, [bx, by, bz] = b, len = Math.hypot(bx - ax, bz - az), dy = by - ay, steep = !!o.deck && Math.abs(dy) / len > 0.24, rise = o.rise ?? Math.min(2.2, len * 0.045), m = 3.2 / len; // a steep way has a level landing in the middle, under the spire
    const h = o.h || (steep ? (u) => ay + dy * (u < 0.5 - m ? (u / (0.5 - m)) * 0.5 : u > 0.5 + m ? 0.5 + ((u - 0.5 - m) / (0.5 - m)) * 0.5 : 0.5) : (u) => ay + dy * u + rise * Math.sin(Math.PI * u));
    list.push({ ax, ay, az, bx, by, bz, len, w: 1.9, h, steep, towers: len > 66 ? [-len * 0.27, 0, len * 0.27] : [0], ...o }); };
  const toward = ([x, y, z], R, [u, , v]) => { const l = Math.hypot(u - x, v - z); return [x + ((u - x) / l) * R, y, z + ((v - z) / l) * R]; }, isle = (i) => [ISLES[i], ISLES[i][3] * RIM], peak = (i) => [PEAKS[i], PEAKS[i][3] * 0.84];
  const join = ([A, r], [B, q], o) => way(LINKS, toward(A, r - 0.2, B), toward(B, q - 0.2, A), { deck: true, far: true, ...o }), from = (a, [B, q], o) => way(LINKS, a, toward(B, q - 0.2, a), { deck: true, far: true, ...o });
  // over the lake, from pavilion to pavilion
  const pond = (i) => [POOLS[i], POOLS[i][3] * 0.85], great = [[-33, 1.85, 31], 8.8], small = [[-39, 1.85, 6], 5.7], low = { far: false, w: 1.45, rise: 0.8, thin: true, roof: { head: 3.3 } };
  join(great, pond(0), low); join(pond(0), pond(1), low); join(pond(1), small, low); join(pond(0), pond(2), low);
  // from the town on the left to its peaks and the isles beyond; the first one steps over the brook
  way(LINKS, [-116.4, 26, -68.74], [-163.4, 26, -65.92], { deck: true, thin: true, h: (u) => 26 + (u < 0.24 ? 1.05 * Math.sin((Math.PI * u) / 0.24) : 0.02), towers: [5] });
  way(LINKS, [-139.5, 50, -149.22], [-185.4, 50, -146.93], { deck: true, thin: true, rise: 0.02 });
  from([-129, 50, -164.8], peak(2));
  join(peak(2), isle(0)); join(peak(1), isle(6)); join(peak(0), isle(8));
  // the grand stairway from the front building up to the twin palace, and the roofs that lead from its top to the stairs of both buildings
  way(LINKS, [0, Y.palace, -146.4], [0, TWIN.court, -168.4], { deck: true, w: 3.0, bay: 3.2, roof: { head: 4.6, r: 0.26, s: 0.4 } });
  for (const s of [-1, 1]) way(COVERS, [s * 4.4, 0, -170.6], [s * 30, 0, -170.6], { w: 2.2, h: () => TWIN.court, cut: 0 });
  // from the outer arms of the twin palace: each ends in a guest house, and from there ways run forward to the town or to Nandana, and back to an isle
  const hub = TWIN.X + TWIN.hub, hz = TWIN.hubZ + TWIN.dz; way(LINKS, [-hub, TWIN.floor, hz + 7.9], [-hub - 1, 50, -170.2], { deck: true, steep: true, h: (u) => TWIN.floor + (50 - TWIN.floor) * u }); way(LINKS, [hub, TWIN.floor, hz + 7.9], [124.4, 51, -163.4], { deck: true, steep: true, h: (u) => TWIN.floor + (51 - TWIN.floor) * u });
  from([-hub, TWIN.floor, hz - 7.9], isle(1)); from([hub, TWIN.floor, hz - 7.9], isle(3)); from([0, TWIN.court, -245.4], isle(2));
  // behind the palace, and to the isles in the distance
  join(isle(1), isle(2)); from([138, 51, -162.6], isle(3)); join(isle(3), isle(4)); join(isle(2), isle(5)); join(isle(5), isle(9)); join(isle(5), isle(10)); from([158, 26, -81], isle(7));
  // roofs over what is already there: the bridges and causeways of the lake, the bridges to both towns, the ways over the court to them, the stair to the hall of assembly
  way(COVERS, [BR.ax, 0, BR.az], [BR.bx, 0, BR.bz], { w: BR.w - 0.08, h: (u) => bridgeH(u), cut: 0.5 }); way(COVERS, [BR2.ax, 0, BR2.az], [BR2.bx, 0, BR2.bz], { w: BR2.w - 0.08, h: (u) => Y.quay + 0.3 + BR2.rise * Math.sin(Math.PI * u), cut: 0.4, roof: { head: 3.3 } });
  for (const [k, [ax, az, bx, bz]] of [[-4, 62.5, -9.5, 54], [-14, 48.5, -23.5, 42], [-22.5, 42.6, -30, 36.5], [-34, 24, -38.2, 9]].entries()) way(COVERS, [ax, 0, az], [bx, 0, bz], { w: k ? 1.32 : 1.78, h: () => Y.quay, cut: 0.7, roof: { head: 3.3 } });
  way(COVERS, [-73.2, 0, -60], [-86.6, 0, -60], { w: 2.42, h: () => Y.t3 }); way(COVERS, [-84.5, 0, -29], [-75.5, 0, -29], { w: 1.45, h: (u) => 15.5 + 1.25 * Math.sin(Math.PI * u), cut: 0.2, roof: { head: 3.1 } });
  way(COVERS, [NBR.ax, 0, NBR.az], [NBR.bx, 0, NBR.bz], { w: NBR.w - 0.08, h: (u) => nbrH(u), cut: 0.5 });
  for (const s of [-1, 1]) way(COVERS, [s * 50.2, 0, -60], [s * 72.6, 0, -60], { w: 2.3, h: () => Y.t3, towers: [0.8], cut: 0 });
  way(COVERS, [38.8, 0, -9], [51.4, 0, -9], { w: 2.3, h: (u) => Y.t1 + (Y.hall - Y.t1) * clamp((38.8 + u * 12.6 - 41) / 9, 0, 1), cut: 0, towers: [3.4] });
}
// Is this point on a new way, or close beside it? m: extra distance
export const nearLink = (x, z, y, m = 0.55) => LINKS.some((l) => { const dx = (l.bx - l.ax) / l.len, dz = (l.bz - l.az) / l.len, u = (x - l.ax) * dx + (z - l.az) * dz, v = Math.abs((x - l.ax) * dz - (z - l.az) * dx); return u > -1.4 && u < l.len + 1.4 && v < l.w + m && Math.abs(l.h(clamp(u / l.len, 0, 1)) - y) < 2; });
export const nearCover = (x, z, m) => [...LINKS, ...COVERS].some((l) => { const dx = (l.bx - l.ax) / l.len, dz = (l.bz - l.az) / l.len, u = (x - l.ax) * dx + (z - l.az) * dz, v = Math.abs((x - l.ax) * dz - (z - l.az) * dx); return u > -m - 1.5 && u < l.len + m + 1.5 && v < l.w + m; });
// ---------- waterfalls and brooks. Every fall is made of stretches that swing left and right (h2/streams.js); BROOKS carry the water across a terrace to the next one.
export const FALLS = [], BROOKS = [];
export const SPRINGS = [[-121.6, 50, -130, 3.4, 2.8], [161.6, 51, -126.4, 3.2, 2.6], [111.6, 26, -52.6, 3.2, 2.2], [146, 15.5, -20.4, 7, 3.4], [116, 38, -92.6, 2.8, 2.2], [-65, 40, -169, 3.6, 2.4], [65, 40, -169, 3.6, 2.4]]; // round pools where the water wells up: x, y, z, half width, half depth
{
  let n = 3; const fall = (o) => { const f = wander(n++, o); FALLS.push(...f.list); return f.end; }, run = (from, x, z, w, amp) => { BROOKS.push(brook(from[0], from[2], x, z, from[1], w, amp, n)); };
  // the long stream through the town on the left, from its highest level down to the lake
  let e = fall({ x: -121.8, z: -126.2, w: 4.2, y1: 50.1, y0: 37.1, run: 4, arms: [-1], turn: 0.45 }); run(e, -121.6, -88.6, 1.9, 0.9);
  e = fall({ x: -121.6, z: -88.4, w: 4.2, y1: 37.1, y0: 26.1, run: 4, arms: [-1], turn: 0.45 }); run(e, -121.4, -51, 1.9, 0.9);
  e = fall({ x: -121.4, z: -50.8, w: 4, y1: 26.1, y0: 15.6, run: 3.6, arms: [-1], turn: 0.45 }); run(e, -121, -34.8, 1.9, 0.6);
  fall({ x: -121, z: -34.4, w: 5, y1: 15.6, y0: -0.2, run: 7, turn: 0.75 });
  e = fall({ x: -80, z: -66.4, w: 4, y1: 24, y0: 15.6, run: 3, arms: [], turn: 0.35 }); run(e, -80, -22.6, 1.9, 0.6);
  fall({ x: -80, z: -22.2, w: 5, y1: 15.6, y0: -0.2, run: 7, turn: 0.8 }); fall({ x: -62, z: -17.6, w: 4.6, y1: 15.5, y0: -0.2, run: 6.5, turn: 0.7 });
  fall({ x: -136.4, z: -92, yaw: -0.65, w: 5, y1: 36.9, y0: -8, run: 11, k: 1.4 });
  fall({ x: -42.4, z: -43.4, yaw: -0.6, w: 4.2, y1: 15, y0: 2.2, run: 5, turn: 0.5 }); fall({ x: -46.4, z: -4.6, yaw: -0.95, w: 4.6, y1: 7.9, y0: -0.2, run: 5 });
  // over the lower terrace into the lake: broad and narrow ones, never two alike
  fall({ x: -26.4, z: 2, w: 3.2, y1: 8.2, y0: -0.2, run: 0.8, k: 0.65, turn: 0.4, arms: [-1] }); fall({ x: -5.6, z: 2, w: 8.6, y1: 8.3, y0: -0.2, run: 6, turn: 0.5 }); fall({ x: 9.6, z: 2, w: 4.6, y1: 8.3, y0: -0.2, run: 5, turn: 0.8, arms: [1] });
  fall({ x: 37.6, z: 2, w: 4.2, y1: 8.3, y0: -0.2, run: 5, turn: 0.5, arms: [1] }); fall({ x: 56.4, z: 4.8, w: 4, y1: 13.4, y0: -0.2, run: 6, turn: 0.8 }); fall({ x: 77, z: 4.8, w: 5.4, y1: 13.4, y0: -0.2, run: 7, turn: 0.7 });
  // the lone peaks behind the town
  for (const [x, z, yaw, w, y1, y0] of [[-180, -57.4, -0.3, 5, 25.8, -10], [-163.4, -61, 0.5, 3.2, 25.8, -10], [-204, -134, -0.2, 6, 49.8, -8], [-186, -138.6, 0.5, 4, 49.8, -8], [-166, -189.4, 0.25, 6.6, 75.8, 30], [-184, -195, -0.4, 5, 75.8, -6], [-190.6, -208, -1.2, 4.4, 75.8, 30]]) fall({ x, z, yaw, w, y1, y0, run: 11, k: 1.6, far: true, arms: [x < -160 ? 1 : -1] });
  // Nandana: one stream winds through all four levels, others leave its edges and turn to mist
  e = fall({ x: 162, z: -122.6, yaw: 0.35, w: 4.2, y1: 51.1, y0: 38.1, run: 4, arms: [1], turn: 0.4 }); run(e, 169, -91.2, 1.9, 1.1);
  e = fall({ x: 169, z: -90.8, yaw: 0.45, w: 4.2, y1: 38.1, y0: 26.1, run: 4, arms: [1], turn: 0.45 }); run(e, 168, -54.4, 1.9, 1.2);
  e = fall({ x: 168, z: -53.8, yaw: 0.35, w: 4.2, y1: 26.1, y0: 15.6, run: 4, arms: [1], turn: 0.45 }); run(e, 169.4, -26, 1.9, 1.0);
  fall({ x: 169.6, z: -25.4, yaw: 0.6, w: 5, y1: 15.6, y0: -34, run: 5, hang: true, lead: 2.2 });
  e = fall({ x: 110.6, z: -49, yaw: -0.3, w: 3.6, y1: 26.1, y0: 15.6, run: 3.4, arms: [-1], turn: 0.5 }); run(e, 109.6, -25.4, 1.7, 0.9); fall({ x: 109.4, z: -24.8, yaw: -0.5, w: 4.6, y1: 15.6, y0: -30, run: 5, hang: true, lead: 2.2 });
  fall({ x: 146, z: -16.4, yaw: 0.05, w: 9, y1: 15.6, y0: -38, run: 6, hang: true, lead: 2.2 }); fall({ x: 116, z: -89.2, yaw: -0.2, w: 3.4, y1: 38.1, y0: 26, run: 3, arms: [], turn: 0.5 });
  for (const [x, z, yaw, w, y1] of [[107, -113, -1.3, 4, 38], [111, -142, -1.4, 4.6, 51], [177, -112, 1.4, 4.4, 38], [150.6, -167.6, 2.9, 5, 51], [101, -82, -1.3, 3.8, 26]]) fall({ x, z, yaw, w, y1, y0: y1 - 58, run: 6, k: 1.2, hang: true, lead: 2.2 });
  // the far isles
  ISLES.forEach(([x, y, z, r], i) => { const a = Math.atan2(-x, 20 - z); for (const [d, w] of [[0.1, 0.24], [i % 2 ? -0.75 : 0.8, 0.15]]) fall({ x: x + Math.sin(a + d) * r * 0.9, z: z + Math.cos(a + d) * r * 0.9, yaw: a + d, w: r * w, y1: y - 0.45, y0: y - r * 2, run: r * 0.3, k: r / 13, hang: true, far: true, arms: [d > 0 ? 1 : -1] }); });
  // from the raised court of the twin palace, left and right of the front building
  for (const s of [-1, 1]) fall({ x: s * 65, z: -165.2, yaw: s * 0.12, w: 6.4, y1: 39.9, y0: -8, run: 11, k: 1.4, arms: [-1, 1] });
}
{ // where you can walk in the town
  const { S: T1, A: T2, B: T3, C: T4 } = TOWN, poly = (P, y) => S.push((x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on ? y : null; });
  rect(-87.6, -73, -61.8, -58.2, T2.y);
  poly([[-117, -44], [-117, -35.4], [-104, -31], [-83.8, -25.4], [-83.8, -44]], T1.y); poly([[-76.2, -46], [-76.2, -23.4], [-66, -21], [-65.4, -23], [-58.6, -23], [-58.4, -19.4], [-52.6, -22], [-51.2, -44]], T1.y);
  path(-84.6, -29, -75.4, -29, 1.05, (u) => T1.y + 1.25 * Math.sin(Math.PI * u));
  ramp(-99.95, -94.05, -33.5, -49.5, T1.y, T2.y); rect(-117.2, -87.6, -86.6, -51.4, T2.y); rect(-99.95, -94.05, -52, -49.4, T2.y);
  ramp(-106.15, -99.85, -72, -87.6, T2.y, T3.y); rect(-117.2, -89.6, -124.4, -89.4, T3.y); rect(-106.15, -99.85, -90, -87.5, T3.y);
  ramp(-110.45, -103.55, -107, -125.6, T3.y, T4.y); rect(-139, -85.6, -164.6, -127.4, T4.y); rect(-110.45, -103.55, -128, -125.5, T4.y); rect(-119.6, -112.6, -171, -164.2, T4.y);
}
// ---------- polygons: is a point inside, and the same outline moved outward (k > 0) or inward
export const within = (P, x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
export const grown = (P, k) => { const n = P.length, A = P.reduce((a, [x, z], i) => { const [u, v] = P[(i + 1) % n]; return a + x * v - u * z; }, 0) > 0 ? 1 : -1; return P.map(([x, z], i) => { const [a, b] = P[(i + n - 1) % n], [d, e] = P[(i + 1) % n], l = Math.hypot(x - a, z - b), m = Math.hypot(d - x, e - z), nx = (A * (z - b)) / l + (A * (e - z)) / m, nz = (-A * (x - a)) / l - (A * (d - x)) / m, q = Math.hypot(nx, nz) || 1, c = Math.max(0.55, q / 2); return [x + (nx / q) * (k / c), z + (nz / q) * (k / c)]; }); };
{ // where you can walk on Nandana: every level up to its railing, but not under the next one
  const L = [NAN.P, NAN.Q, NAN.R, NAN.T].map((t) => ({ y: t.y, on: grown(t.poly, -1.5), off: grown(t.poly, 2.6) }));
  L.forEach((t, i) => S.push((x, z) => (within(t.on, x, z) && !(L[i + 1] && within(L[i + 1].off, x, z)) ? t.y : null)));
  for (const f of NFLIGHTS) { ramp(f.x - f.w / 2 + 0.05, f.x + f.w / 2 - 0.05, f.z, f.z - f.run, f.y0, f.y1); rect(f.x - f.w / 2 + 0.05, f.x + f.w / 2 - 0.05, f.z - f.run - 3.4, f.z - f.run, f.y1); }
  path(NBR.ax - 0.8, NBR.az, NBR.bx + 1.4, NBR.bz, NBR.w - 0.45, (u) => nbrH((u * (NBR.len + 2.2) - 0.8) / NBR.len));
}
for (const l of LINKS) { const e = 1.2, n = l.len + 2 * e, dx = (l.bx - l.ax) / l.len, dz = (l.bz - l.az) / l.len; path(l.ax - dx * e, l.az - dz * e, l.bx + dx * e, l.bz + dz * e, l.w - 0.42, (u) => l.h(clamp((u * n - e) / l.len, 0, 1))); }
for (const [x, y, z, r] of ISLES) disc(x, z, r * RIM - 0.45, y);
// The pavilion with the gate to the third heaven, in the middle of the largest isle on the right. Its front looks along the bridge you arrive by.
// w: width of the hall, floor: its height above the isle, foot: where the four stairs begin, door: how large the door of light is
export const YGATE = (() => { const i = 4, [x, y, z, r] = ISLES[i], [a, b] = LINKS.flatMap((l) => [[l.ax, l.az], [l.bx, l.bz]]).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0]; return { i, x, y, z, ry: Math.atan2(a - x, b - z), w: r * 0.44, floor: 2, edge: 7.9, foot: 11.1, door: 0.6 }; })();
export const YF = MAP.frame(YGATE.x, YGATE.y, YGATE.z, YGATE.ry); // the pavilion's own axes: z runs from the door toward the bridge
{ const { floor, edge, foot } = YGATE; YF.rect(-edge + 0.4, edge - 0.4, -edge + 0.4, edge - 0.4, floor); for (const q of [-1, 1]) { YF.path(0, q * foot, 0, q * (edge - 0.5), 2.0, (u) => Math.min(1, (u * (foot - edge + 0.5)) / (foot - edge)) * floor); YF.path(q * foot, 0, q * (edge - 0.5), 0, 2.0, (u) => Math.min(1, (u * (foot - edge + 0.5)) / (foot - edge)) * floor); } }
for (const [x, y, z, r] of PEAKS) disc(x, z, r * 0.8, y);
for (const [x, y, z, w] of POOLS) disc(x, z, w * 0.85 - 0.75, y);
disc(0, 68, 7.2, Y.quay);
export const DGATE = { x: 0, z: 81.6, r: 7, dz: 83.4, s: 0.76 }; // the gate down to the first heaven, behind the place where you land. dz: the door, s: its size
disc(DGATE.x, DGATE.z, DGATE.r - 0.8, Y.quay); path(0, 72, 0, 80, 1.7, Y.quay);
export const CAUSE = [[-4, 62.5, -9.5, 54], [-14, 48.5, -23.5, 42], [-22.5, 42.6, -30, 36.5], [-34, 24, -38.2, 9]];
path(...CAUSE[0], 1.5, Y.quay);
disc(-11.5, 51, 4.4, Y.quay);
path(BR.ax - BR.dx, BR.az - BR.dz, BR.bx + BR.dx, BR.bz + BR.dz, BR.w - 0.45, (u) => bridgeH((u * (BR.len + 2) - 1) / BR.len));
S.push((x, z) => (x > 4 && x < 50 && z > 8 && z < 51 && gardenD(x, z) > 1.1 ? gardenH(x, z) : null));
for (const c of CAUSE.slice(1, 3)) path(...c, 1.15, Y.quay);
disc(-33, 31, 8.0, Y.quay + 0.45);
path(...CAUSE[3], 1.1, Y.quay);
disc(-39, 6, 5.0, Y.quay + 0.45);
path(BR2.ax, BR2.az, BR2.bx, BR2.bz, BR2.w - 0.4, (u) => Y.quay + 0.3 + BR2.rise * Math.sin(Math.PI * u));
disc(-17, 9.4, 3.1, Y.quay);
ramp(23.95, 30.05, 15.5, 1.6, Y.garden + 0.2, Y.t1);
rect(-33.4, 41.6, -25.6, 1.7, Y.t1);
disc(-38, -6, 5.5, Y.t1);
ramp(41, 50, -14, -4, Y.t1, Y.hall, 'x');
rect(49.6, 87.4, -21.4, 3.4, Y.hall);
rect(52.6, 85.4, -18.4, 0.4, Y.hall + 0.5);
ramp(-5.6, 5.6, -16.2, -28, Y.t1, Y.t2);
rect(-33.2, 33.2, -52.6, -27.4, Y.t2);
ramp(-4.9, 4.9, -40, -55, Y.t2, Y.t3);
rect(-47.4, 47.4, -163.6, -54.6, Y.t3); rect(-73.4, 73.4, -117.4, -54.6, Y.t3);
// palace platform, great hall, gallery, rear court and shrine
const P = Y.palace; export const GAL = P + 9; export const SHR = P + 4.5;
// the building itself: porch, hall, arches and gallery. The twin palace has the same floors twice, each in a frame of its own
const building = ({ rect, ramp }) => {
  ramp(-4.5, 4.5, -57, -62.8, Y.t3, P);
  rect(-46.3, 46.3, -70.7, -62.7, P); rect(-46.3, 46.3, -84.6, -81.9, P); rect(-46.3, -43.9, -84.6, -62.7, P); rect(43.9, 46.3, -84.6, -62.7, P);
  rect(-3.7, 3.7, -74, -70, P);
  rect(-21.8, 21.8, -103.8, -72.9, P);
  rect(-6.9, 6.9, -107, -103, P); rect(-18.6, -12.4, -107, -103, P); rect(12.4, 18.6, -107, -103, P);
  rect(-39.4, -24, -106, -82, P); rect(24, 39.4, -106, -82, P);
  ramp(-22, -19.6, -101, -83, P, GAL);                    // stair up to the gallery
  rect(-22, -13.9, -83.2, -72.9, GAL); rect(-19.2, -13.9, -103.6, -72.9, GAL);
  rect(-22, 22, -78.2, -72.9, GAL); rect(13.9, 21.8, -103.6, -72.9, GAL);
};
building({ rect, ramp }); rect(-39.4, 39.4, -147, -105.7, P);
{ // the twin palace on its raised court
  const { X, dy, dz, court, end, back, hub, hubZ } = TWIN, m = MAP.frame(0, dy, dz), on = grown(TWIN.poly, -1.2);
  S.push((x, z) => (z < -164 && within(on, x, z) ? court : null));
  for (const s of [-1, 1]) { building(MAP.frame(s * X, dy, dz)); const h = X + hub, a = [end - 6, h - 7]; m.rect(s > 0 ? a[0] : -a[1], s > 0 ? a[1] : -a[0], hubZ - 1.95, hubZ + 1.95, P); m.rect(s * h - 8.1, s * h + 8.1, hubZ - 8.1, hubZ + 8.1, P); m.rect(s > 0 ? X + 24 : -end + 0.6, s > 0 ? end - 0.6 : -X - 24, back, -82, P); m.rect(s > 0 ? X + 43.9 : -end + 0.6, s > 0 ? end - 0.6 : -X - 43.9, -84, -63.9, P); }
  m.rect(-end + 0.6, end - 0.6, back + 0.6, -105.7, P); m.rect(-X + 24, X - 24, -106, -82, P); m.rect(-9.2, 9.2, -84.6, -62.7, P); m.ramp(-2.9, 2.9, -57, -62.8, Y.t3, P); m.ramp(-3.9, 3.9, -118.4, back, Y.t3, P);
}
for (const { x, z, from, end } of HOUSES) for (const s of [-1, 1]) { const x0 = end ? from + 0.7 : from - 1; rect(s * x - 8.1, s * x + 8.1, z - 8.1, z + 8.1, P); rect(s > 0 ? x0 : -x + 7, s > 0 ? x - 7 : -x0, z - 1.95, z + 1.95, P); ramp(s * x - 1.7, s * x + 1.7, z + 14.3, z + 8, Y.t3, P); }
ramp(-6, 6, -109.8, -119.3, P, SHR);                // naga stair
rect(-12.2, 12.2, -140, -119.2, SHR);
