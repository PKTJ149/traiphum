// Tusita, the fourth heaven. A clear lake under a palace of glass with roofs of silver. From the bridge in the middle a balustraded walk leads
// to the shore on either side, there a stair climbs to the court, and from the middle of the court the great stair goes up to the vihara.
// Metres. The lake lies at 0, the entrance is at +z, the palace stands round x = 0, z = 0.
import { WalkMap } from '../../core/map.js';
import { lerp, smooth, clamp } from '../../core/util.js';
import { cascade, tumble } from '../h6/cascade.js';
import { bend, measured, flightY, alongFlight, arch, HF } from '../h6/layout.js';

export { HF };
export const TAU = Math.PI * 2, DEEP = -30;
export const LEVEL = [0, 9, 24], COURT = LEVEL[2];                         // lake, shore terrace, court
export const XK = [0, 316, 316], OUT = 298, BACK = -294;                   // how far the terraces reach to the sides, how far you can walk, the back of the court

// ---------- the vihara, measured from the user's front elevation. y = 0 is the court, +z the front
export const PAL = { F: 14.4, W: 95, z0: -38, z1: 30, bay: 40, zb: 46, foot: 77, half: [15.6, 27.5] }; // F: floor; W: half width of the platform, z0, z1: its back and front; bay, zb: the part in the middle that steps forward; foot: end of the great stair, half: its half width at the top and at the foot
export const FLOOR = COURT + PAL.F;
// Four palaces of the same form. Each is drawn in units of its own and built K times as large round x, z: the front one, a larger one behind it with a hall
// under its main floor, and one on each side. F: height of the platform; H: height of the hall under the main floor; g: how much wider the platform then is
const palace = (o) => { const q = { x: 0, z: 0, K: 1, F: PAL.F, H: 0, g: 0, ...o }, { g } = q; Object.assign(q, { U: q.F + q.H, W: PAL.W + g, z0: PAL.z0 - g, z1: PAL.z1 + (g ? g + 2 : 0), bay: PAL.bay + g, zb: PAL.zb + g }); q.foot = q.zb + (q.run ?? PAL.foot - PAL.zb); q.low = COURT + q.F * q.K; q.floor = COURT + q.U * q.K; return q; };
export const SIDEX = 203, REARZ = -189, REAR = palace({ id: 'rear', z: REARZ, K: 1.35, H: 25, g: 10 }), FRONT = palace({ id: 'front' });
export const SIDES = [-1, 1].map((s) => palace({ id: s > 0 ? 'east' : 'west', s, x: s * SIDEX, K: 0.76, F: PAL.F / 0.76, run: 38 })), PALACES = [FRONT, REAR, ...SIDES];
export const stairHalf = (q, z) => lerp(PAL.half[0], PAL.half[1], Math.pow(clamp((z - q.zb) / (q.foot - q.zb), 0, 1), 1.9));
export const stairY = (q, z) => q.F * clamp((q.foot - z) / (q.foot - q.zb), 0, 1);
export const own = (q, x, z) => [(x - q.x) / q.K, (z - q.z) / q.K];
// The covered wings between the front palace and those at its sides: from x0 to x1, mirrored, with an open pavilion in the middle; you can walk under them
export const WING = { x0: PAL.W, x1: SIDEX - PAL.W * 0.76, z: -1, w: 5.5, mid: 0, r: 8.2 }; WING.mid = (WING.x0 + WING.x1) / 2;
// The pair of stairs from the platform of the rear palace to its main floor, in its own units: from x0 up to x1, along the front, both mirrored
export const CLIMB = { x0: 92, x1: 41, z: 35, w: 3.6 };
export const climbY = (x) => lerp(REAR.F, REAR.U, clamp((CLIMB.x0 - x) / (CLIMB.x0 - CLIMB.x1 - 1), 0, 1));

// ---------- front edges of the two terraces
export const edge = (k, x) => { const a = Math.min(340, Math.abs(x)); return k === 2 ? 106 + 2.4 * smooth(50, 80, a) * Math.sin(a * 0.075) + 1.5 * Math.sin(a * 0.16) * smooth(50, 80, a) - 12 * smooth(190, 274, a)
  : 141 + 2.2 * Math.sin(a * 0.09 + 1) + 1.4 * Math.sin(a * 0.21) + 58 * smooth(105, 124, a) - 22 * smooth(215, 274, a); };
export const levelAt = (x, z) => (Math.abs(x) > XK[2] ? 0 : z < edge(2, x) ? 2 : z < edge(1, x) ? 1 : 0);

// ---------- the way over the lake: the arched bridge, the walk to both sides, and the steps up to the shore
export const WALK = { w: 3.7, y: 3.4, l: 23, up: 4.2, a: 95, b: 115, end: 124 };  // l: half length of the bridge; a, b: from and to where the steps climb
export const walkZ = (x) => 206 - 22 * smooth(34, 112, Math.abs(x));
export const walkY = (x) => { const a = Math.abs(x); return a < WALK.l ? WALK.y + WALK.up * Math.pow(Math.cos(((a / WALK.l) * Math.PI) / 2), 1.25) : lerp(WALK.y, LEVEL[1], clamp((a - WALK.a) / (WALK.b - WALK.a), 0, 1)); };

// ---------- the pavilions at the water, and the large halls of the devas
export const KIOSK = [-1, 1].map((s) => ({ s, x: s * 84, z: walkZ(84) - WALK.w - 5.0 - 9.5, y: WALK.y, h: 2.4, r: 9.5, turn: 0 })); // turn: where its steps point, here straight to the walk
const HALL = [['shore', 1, 224, 140, 1.7, -0.2], ['court', 2, 194, -84, 1.75, -0.6], ['garden', 2, 252, -130, 1.8, -0.6], ['quiet', 2, 196, -190, 1.75, -1.1]];
export const HALLS = [-1, 1].flatMap((s) => HALL.map(([id, k, x, z, size, ry]) => ({ id, s, k, x: s * x, z, y: LEVEL[k], size, ry: s * ry, far: id !== 'shore' })));
const HR = HF.W + HF.m, HZ = HF.D + HF.P + HF.m + HF.st;
export const UPGATE = { ...HALLS.find((q) => q.id === 'garden' && q.s > 0), door: 1.08 }; // this hall holds the gate up to the fifth heaven
export const nearHall = (x, z, m = 0) => HALLS.some((q) => { const a = x - q.x, b = z - q.z, C = Math.cos(q.ry), S = Math.sin(q.ry); return Math.abs(a * C - b * S) < HR * q.size + m && Math.abs(a * S + b * C) < HZ * q.size + m; });
export const nearKiosk = (x, z, m = 0) => KIOSK.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + m || (Math.abs((x - q.x) * Math.cos(q.turn) - (z - q.z) * Math.sin(q.turn)) < 5 + m && (x - q.x) * Math.sin(q.turn) + (z - q.z) * Math.cos(q.turn) > 0 && Math.hypot(x - q.x, z - q.z) < q.r + 10 + m));
export const inWing = (x, z, m = 0) => { const a = Math.abs(x); return a > WING.x0 - 1 && a < WING.x1 + 1 && Math.abs(z - WING.z) < WING.w + 1 + m; };
export const inPalace = (x, z, m = 0) => inWing(x, z, m) || PALACES.some((q) => { const [u, v] = own(q, x, z), a = Math.abs(u), n = m / q.K; return (a < q.W + n && v > q.z0 - n && v < q.z1 + n) || (a < q.bay + n && v > 0 && v < q.zb + n) || (a < 33 + n && v > 0 && v < q.foot + 5 + n); });

// ---------- the stairs at the sides, from the shore up to the court
const LANE = 134; export const FLIGHTS = [-1, 1].map((s) => { const z = edge(2, LANE), e = (x, d) => [s * (LANE + x), z + d]; return measured({ k: 1, w: 4.6, s, P: bend([e(3, 28), e(5, 21), e(1, 13), e(-4, 5), e(-5, -4), e(-6, -12)]) }, LEVEL); });
export const nearFlight = (x, z, m = 0) => FLIGHTS.some((f) => f.P.some(([a, b]) => Math.hypot(a - x, b - z) < f.w + m));
// Paved ways: lines of points [x, z] with their half width; every one is mirrored
export const WAYS = [{ k: 1, w: 2.2, P: [[138, 150], [124, 141], [112, 133], [104, 131.4], [70, 131.4], [42, 131.4], [34, 131]] }, { k: 1, w: 3.7, P: [[121, 184], [130, 177], [137, 166], [138, 150], [137, 132]] }, { k: 1, w: 2.8, P: [[138, 150], [150, 149], [170, 150.6], [192, 152], [206, 160], [216, 170]] }, { k: 2, w: 3.9, P: [[128, 96], [118, 92.5], [100, 92], [70, 93], [40, 94]] }, { k: 2, w: 3.0, P: [[118, 92.5], [113.5, 76], [113, 44], [113, 0], [113, -30], [104, -47], [72, -53.6], [34, -54], [0, -54]] }, { k: 2, w: 3.0, P: [[128, 96], [148, 90], [172, 77], [203, 72]] }, { k: 2, w: 2.6, P: [[113, -30], [132, -48], [156, -55], [180, -61]] }, { k: 2, w: 2.6, P: [[156, -55], [152, -92], [153, -130], [158, -164], [170, -178]] }, { k: 2, w: 2.4, P: [[180, -61], [210, -60], [226, -80], [236, -106]] }, { k: 2, w: 2.6, P: [[158, -164], [156, -226], [140, -262], [70, -270], [0, -270]] }].map((w) => ({ ...w, P: bend(w.P, 30) }));
export const onWay = (x, z, k, m = 0) => { const a = Math.abs(x); return WAYS.some((w) => { if (w.k !== k) return false; for (let i = 0; i + 1 < w.P.length; i++) { const [px, pz] = w.P[i], [qx, qz] = w.P[i + 1], l = Math.hypot(qx - px, qz - pz), t = clamp(((a - px) * (qx - px) + (z - pz) * (qz - pz)) / (l * l || 1), 0, 1); if (Math.hypot(a - lerp(px, qx, t), z - lerp(pz, qz, t)) < w.w + m) return true; } return false; }); };
export const PLAZA = { w: 44, z0: 66 };                                    // paved court at the foot of the great stair, up to the edge

// ---------- water. Everything springs from pools at the edge of the court, falls into the ponds of the shore terrace and from there into the lake
const arms = cascade(3), down = (x, k, w, run, o = {}) => arms({ x, w, run, y1: LEVEL[k] - 0.4, y0: k === 1 ? -5 : LEVEL[1] - 0.35, front: (X) => edge(k, X), lev: k, o });
const POOLS = [[0, 119, 27, 9], [59, 117.5, 15, 6.4], [-57, 118, 16, 6], [93, 117, 11, 5.6], [-94, 116.5, 12, 5.8]];
export const PONDS = POOLS.map(([x, z, rx, rz]) => ({ x, z, rx, rz, y: LEVEL[1] }));
export const inPond = (x, z, m = 0) => PONDS.some((p) => ((x - p.x) / (p.rx + m)) ** 2 + ((z - p.z) / (p.rz + m)) ** 2 < 1);
export const BROOKS = [[-9, 118, -13, 142, 8], [17, 118, 22, 142, 5.4], [59, 118, 62, 142, 6], [-57, 118, -53, 142, 5.8], [94, 117, 90, 142, 4.4], [-93, 117, -97, 142, 4.8]]; // streams from the ponds to the edge: x0, z0, x1, z1, half width
export const inBrook = (x, z, m = 0) => z < edge(1, x) + 1 && BROOKS.some(([a, b, c, d, w]) => { const t = (z - b) / (d - b); return t > -0.1 && t < 1.2 && Math.abs(x - lerp(a, c, t)) < w + m; });
export const HILLS = [-1, 1].flatMap((s) => [{ x: s * 378, z: 64, r: 58, y: 44 }, { x: s * 422, z: -60, r: 72, y: 74 }, { x: s * 396, z: -215, r: 84, y: 98 }, { x: s * 515, z: -270, r: 96, y: 132 }, { x: s * 232, z: -404, r: 82, y: 86 }, { x: s * 432, z: 196, r: 54, y: 36 }]);
const hillFall = (h, i) => { const a = Math.atan2(-h.x, 260 - h.z) + (i % 2 ? 0.25 : -0.3) * Math.sign(h.x), r = h.r * 0.62, w = h.r * 0.2; return tumble(h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, a, w, 2.4, [[h.y * 0.9, 3], [h.y * 0.62, 8, w * 0.3], [h.y * 0.34, 13, -w * 0.2], [-12, 13, 0]], { hill: i }); };
// Floating gardens with a pavilion and a glowing crystal under them, and further away whole cities on rocks: x, y, z, radius
export const ISLES = [[-306, 112, -96, 21], [312, 104, -112, 23], [-232, 148, -190, 15], [226, 142, -214, 16], [-376, 104, 60, 17], [384, 122, 30, 15]];
export const CITIES = [[-372, 96, -370, 58], [385, 112, -430, 60], [-150, 206, -600, 44], [196, 226, -620, 46]], BODHI = [-250, 160, -470, 50];
const isleFall = ([x, y, z, r], i, k = 1) => [[-0.3, 0.16], [0.42, 0.11]].map(([t, w], j) => tumble(x + Math.sin(t) * r * 0.93, z + Math.cos(t) * r * 0.93, t, r * w * k, 1.8, [[y + 0.2, 1.2], [y - r * 0.16, 2.6, r * 0.03], [y - r * (0.8 + 0.2 * j), 2.6, 0]], { isle: i, hang: true }));
export const FALLS = [...down(-2, 2, 50, 10, { mid: 1 }), ...down(57, 2, 17, 7), ...down(-55, 2, 19, 7), ...down(94, 2, 12, 6), ...down(-95, 2, 13, 6), ...down(-12, 1, 26, 6, { mid: 1 }), ...down(22, 1, 13, 5, { mid: 1 }), ...down(63, 1, 15, 5.5), ...down(-52, 1, 14, 5.5), ...down(90, 1, 10, 4.5), ...down(-97, 1, 11, 4.5),
  ...down(179, 2, 14, 6), ...down(-177, 2, 15, 6), ...down(183, 1, 13, 6), ...down(-182, 1, 13, 6), ...HILLS.map(hillFall), ...[...CITIES, BODHI].flatMap((q, i) => isleFall(q, i))];
export const SIDEPONDS = [-1, 1].map((s) => ({ x: s * 178, z: edge(2, 178) + 9, rx: 12, rz: 6.5, y: LEVEL[1] })); PONDS.push(...SIDEPONDS); BROOKS.push([178, 114, 182, 198, 4.2], [-178, 114, -182, 198, 4.2]);
export const LAKE = { x: 0, z: 270, r: 340 };
export const FOAM = FALLS.filter((f) => f.lev === 1).map((f) => [f.x, f.z + 6, f.w * 0.7, 0]);
// Pools at the edge of the court from which the falls leave: x, half width, depth
export const SPRINGS = [[-2, 28, 7], [57, 11, 5], [-55, 12, 5], [94, 8.5, 5], [-95, 9, 5], [179, 9, 5.5], [-177, 9.5, 5.5]];
export const inSpring = (x, z, m = 0) => SPRINGS.some(([a, w, d]) => Math.abs(x - a) < w + m && z > edge(2, a) - d - m && z < edge(2, a) + 6 && ((x - a) / (w + m)) ** 2 + ((z - edge(2, a)) / (d + m)) ** 2 < 1);
// Small bridges carry the way of the shore over the two side brooks
export const SMALL = [...[-1, 1].map((s) => ({ x: s * 180, z: 150.6, l: 9, w: 3.3, y: LEVEL[1], up: 1.9, k: 1 })), ...[60.6, -55, 92, -95].map((x) => ({ x, z: 131.4, l: 10, w: 2.5, y: LEVEL[1], up: 1.7, k: 1 }))];

// ---------- where you can walk
export const START = { x: 0, z: walkZ(0) + 0.6 };
export const DGATE = { x: 0, z: 218.6, r: 9, y: WALK.y + WALK.up, dz: 220.6, s: 0.96, open: 2.9 }; // the gate down to the third heaven, on a round terrace behind the crown of the bridge. dz: the door, s: its size, open: half of the gap in the balustrade
export const MAP = new WalkMap({ x: START.x, z: START.z, y: WALK.y + WALK.up, yaw: 0, pitch: 0.1 });
MAP.S.push((x, z) => { const a = Math.abs(x); return a < WALK.end + 3 && Math.abs(z - walkZ(x)) < WALK.w - 0.4 ? walkY(x) : null; });
const onStair = (x, z) => FLIGHTS.some((f) => { const q = alongFlight(f, x, z); return q && flightY(f, q[0]) < LEVEL[2] - 0.04; }), underStair = (x, z) => FLIGHTS.some((f) => { const q = alongFlight(f, x, z); return q && flightY(f, q[0]) > LEVEL[1] + 0.6; });
export const land = (x, z) => { const a = Math.abs(x); if (a > OUT || z < BACK + 8) return null; const k = levelAt(x, z); if (!k) return null; if (k === 2) return z > edge(2, x) - 1.4 || inSpring(x, z, 0.7) || (z > 80 && onStair(x, z)) ? null : LEVEL[2];
  if (z > edge(1, x) - 1.2 || z < edge(2, x) + 2.2 || inPond(x, z, 0.6) || inBrook(x, z, 0.8) || underStair(x, z)) return null; return LEVEL[1]; };
MAP.disc(DGATE.x, DGATE.z, DGATE.r - 0.8, DGATE.y); MAP.rect(-1.9, 1.9, walkZ(0) + 2, DGATE.z - 5, DGATE.y);
MAP.S.push(land);
for (const f of FLIGHTS) MAP.S.push((x, z) => { if (x * f.s < LANE - 14 || x * f.s > LANE + 14 || z < 80 || z > 142) return null; const q = alongFlight(f, x, z); return q ? flightY(f, q[0]) : null; });
for (const b of SMALL) MAP.S.push((x, z) => (Math.abs(x - b.x) < b.l + 0.6 && Math.abs(z - b.z) < b.w - 0.45 ? arch(b, x) : null));
for (const q of HALLS) { const F = MAP.frame(q.x, q.y, q.z, q.ry), k = q.size, X = HR * k, Z = (HF.D + HF.P + HF.m) * k, y = HF.H0 * k; F.rect(-X, X, -Z, Z, y); for (const s of [1, -1]) F.ramp(-3.6 * k, 3.6 * k, s * (Z - 0.05), s * (Z + HF.st * k), y, 0); }
for (const q of KIOSK) { MAP.disc(q.x, q.z, q.r - 0.5, q.y + q.h); const F = MAP.frame(q.x, q.y, q.z, q.turn); F.ramp(-4, 4, q.r - 1.6, q.r + 5.2, q.h, 0); F.rect(-4, 4, q.r + 5.0, q.r + 8.4, 0); }
for (const q of PALACES) { const { K, F, U, H, W, z0, z1, bay, zb, foot } = q, M = { rect: (a, b, c, d, y) => MAP.rect(q.x + a * K, q.x + b * K, q.z + c * K, q.z + d * K, COURT + y * K) }; M.rect(-W + 0.6, W - 0.6, z0 + 0.6, z1 - 0.6, F); M.rect(-bay + 0.6, bay - 0.6, z1 - 1, zb - 0.4, F);
  MAP.S.push((x, z) => { const [u, v] = own(q, x, z); return v > zb - 0.6 && v < foot + 0.3 && Math.abs(u) < stairHalf(q, v) - 0.6 ? COURT + stairY(q, v) * K : null; });
  if (H) { const p = PAL; M.rect(-p.W + 0.6, p.W - 0.6, p.z0 + 0.6, p.z1 - 0.6, U); M.rect(-p.bay + 0.2, p.bay - 0.2, p.z1 - 1, p.zb - 0.6, U); MAP.S.push((x, z) => { const [u, v] = own(q, x, z), a = Math.abs(u); return a > CLIMB.x1 - 1.6 && a < CLIMB.x0 + 0.2 && Math.abs(v - CLIMB.z) < CLIMB.w - 0.3 ? COURT + climbY(a) * K : null; }); } }
for (const s of [-1, 1]) { const { x0, x1, z, w, mid, r } = WING, a = s > 0 ? [x0, x1] : [-x1, -x0]; MAP.rect(a[0] - 1.5, a[1] + 1.5, z - w + 0.6, z + w - 0.6, FLOOR); MAP.rect(s * mid - r + 0.6, s * mid + r - 0.6, z - r + 0.6, z + r - 0.6, FLOOR); }

// ---------- places to discover
const pal = (x, z) => [x, FLOOR, z], at = (q, x, z) => [q.x + x * q.K, q.floor, q.z + z * q.K], sala = (id, s) => { const q = HALLS.find((p) => p.id === id && p.s === s); return [q.x + Math.sin(q.ry) * 5.4 * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * 5.4 * q.size]; };
const inHall = (d, h) => { const q = UPGATE; return [q.x + Math.sin(q.ry) * d, q.y + HF.H0 * q.size + h, q.z + Math.cos(q.ry) * d]; };
export const PLACES = [
  { id: 'downgate', name: 'Go down to Yama', thai: 'ลงสู่สวรรค์ชั้นยามา', go: 3, near: 6.4, at: [0, DGATE.y, 213.8], r: 5.5, look: [0, DGATE.y + 5, DGATE.dz], text: 'The gate of light down to the third heaven.' },
  { id: 'upgate', name: 'Enter Nimmanarati Heaven', thai: 'เข้าสู่สวรรค์ชั้นนิมมานรดี', go: 5, near: 7.2, round: true, at: inHall(8.6, 0), r: 7, look: inHall(0, 6), land: [...inHall(11, 0), UPGATE.ry + Math.PI], text: 'The gate of light to the fifth heaven.' },
  { id: 'bridge', name: 'Bridge over the still lake', at: [0, WALK.y + WALK.up, walkZ(0)], r: 4.4, look: [0, 60, 0], text: 'Tusita means the contented ones. The lake hardly moves, and the golden lamps of the palace stand in it like a second heaven below the first.' },
  { id: 'west', name: 'Pavilion of the white blossoms', at: [KIOSK[0].x, KIOSK[0].y + KIOSK[0].h, KIOSK[0].z + 2], r: 4, look: [0, 34, 60], text: 'The devas sit here in the morning and thread garlands. No flower is ever picked: the tree lets go of those that are ready.' },
  { id: 'east', name: 'Pavilion of quiet talk', at: [KIOSK[1].x, KIOSK[1].y + KIOSK[1].h, KIOSK[1].z + 2], r: 4, look: [0, 34, 60], text: 'Two devas speak about kindness, softly enough that you can still hear the water. Whoever joins them is given the better seat.' },
  { id: 'falls', name: 'Pond under the falls', at: [38, LEVEL[1], 131], r: 4.2, look: [0, 16, 106], text: 'The water comes down as it likes, over moss and stone, and rests in the pond before it goes on to the lake.' },
  { id: 'court', name: 'Court of the great stair', at: [0, COURT, 94], r: 4.6, look: [0, 70, 0], text: 'From here you see how the roofs of silver climb from both sides to the golden spire. The stair opens towards you like two arms.' },
  { id: 'wood', name: 'Under the giant trees', at: [152, COURT, -100], r: 4.2, look: [190, 50, -140], text: 'Trees that have stood here since the last Buddha was born. The shade under them is said to be the most peaceful place in all six heavens.' },
  { id: 'portal', name: 'Golden portal', at: pal(0, 39), r: 5, look: [0, FLOOR + 15, 0], text: 'Arches of gold, one inside the other, and a light behind them that is always a little like early morning.' },
  { id: 'king', name: 'The Bodhisattva of Tusita', at: pal(0, 9.5), r: 5, look: [0, FLOOR + 7.4, -8], text: 'Every future Buddha spends his last life but one in this heaven. He waits here, teaches the devas, and looks down to the world of people until the time has come.' },
  { id: 'gallery', name: 'Gallery of lanterns', at: pal(48, 22), r: 4.4, look: [30, 10, 200], text: 'Between the pillars hang lanterns of cut crystal. At dusk they are lit by nothing but the good wishes of those who walk past.' },
  { id: 'corner', name: 'Pavilion on the corner', at: pal(-84, 17), r: 4.4, look: [-190, FLOOR + 50, -50], text: 'From here you see the floating gardens. The crystal under each of them is what remains of a promise that was kept.' },
  { id: 'music', name: 'Hall of gentle music', at: sala('court', 1), r: 4.4, look: [0, 60, 0], text: 'The strings are so quiet that you first take them for the wind in the leaves.' },
  { id: 'wing', name: 'Pavilion between the palaces', at: [WING.mid, FLOOR, 2.6], r: 4.4, look: [WING.mid + 20, 40, 110], text: 'The wings join the palace in the middle to the ones at its sides, so that friends can visit each other without ever stepping out of the light.' },
  { id: 'lotus', name: 'Hall of the golden lotus', at: at(SIDES[1], 0, 9), r: 5, look: [SIDEX, FLOOR + 6, -4], text: 'A lotus of gold opens round a drop of clear water. It is said to hold every kind word that was ever spoken here.' },
  { id: 'tree', name: 'Hall of the golden tree', at: at(SIDES[0], 0, 9), r: 5, look: [-SIDEX, FLOOR + 7, -4], text: 'This tree sheds one golden leaf whenever somebody on earth forgives. The floor is never empty for long.' },
  { id: 'between', name: 'Court between the palaces', at: [0, COURT, -53], r: 4.6, look: [0, 110, REARZ], text: 'In front of you rises the higher palace, one hall above the other. Its stairs climb from both sides to the middle, as stairs in Tusita like to do.' },
  { id: 'chedi', name: 'Hall of the crystal chedi', at: [0, REAR.low, REARZ + 14 * REAR.K], r: 5, look: [0, REAR.low + 12, REARZ], text: 'Under the great hall stands a chedi of glass and gold. The devas walk round it three times before they go up.' },
  { id: 'throne', name: 'King Santusita', at: [0, REAR.floor, REARZ + 9.5 * REAR.K], r: 6, look: [0, REAR.floor + 10, REARZ - 8], text: 'The king of this heaven became its ruler by giving gladly and wanting little. That is what his name means: the well contented.' },
  { id: 'balcony', name: 'High balcony', at: [0, REAR.floor, REARZ + 43.4 * REAR.K], r: 5, look: [0, 70, 0], text: 'Silver roofs, golden spires and the still lake behind them. Nothing in Tusita stands higher than this balcony, and nobody here is in a hurry to leave it.' },
  { id: 'garden', name: 'Garden behind the palaces', at: [0, COURT, -270], r: 4.6, look: [BODHI[0], BODHI[1] + 20, BODHI[2]], text: 'Far out stands the shining bodhi tree. A tree of the same kind grows on earth, and under it the last step will be taken.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.6, wind: 0.4, music: 0.8, echo: 0.25, lamp: 1, ...o });
export const AREAS = { lake: A('Tusita', { water: 0.7 }), shore: A('Shore of the White Blossoms', { water: 0.9 }), falls: A('Pond under the Falls', { water: 1 }), court: A('Court of the Great Stair', { water: 0.6 }), wood: A('Grove of the Contented', { water: 0.3, wind: 0.7 }), palace: A('Dusit Maha Prasat', { water: 0.3, music: 0.9 }), east: A('Palace of the Golden Lotus', { water: 0.3, music: 0.9 }), west: A('Palace of the Golden Tree', { water: 0.3, music: 0.9 }), rear: A('Palace of King Santusita', { water: 0.15, wind: 0.5, music: 0.9 }), low: A('Hall of the Crystal Chedi', { inside: 0.35, echo: 0.8, water: 0.05, wind: 0.05, music: 1 }), between: A('Court between the Palaces', { water: 0.2, wind: 0.5 }), hall: A('Hall of the Bodhisattva', { inside: 0.35, echo: 0.8, water: 0.12, wind: 0.08, music: 1 }) };
// In which of the four halls you stand, if any: the palace and whether it is the hall under its main floor
export const hallAt = (x, y, z) => { for (const q of PALACES) { const [u, v] = own(q, x, z); if (Math.abs(u) < 26 && v < 32 && v > -30) { if (y > q.floor - 1) return [q, 0]; if (q.H && y > q.low - 1 && y < q.floor - 6) return [q, 1]; } } return null; };
export function areaAt(x, y, z) { const a = Math.abs(x), h = hallAt(x, y, z); if (h) return h[1] ? 'low' : 'hall'; if (y > FLOOR - 1) return z < -60 ? 'rear' : a < WING.mid ? 'palace' : x > 0 ? 'east' : 'west'; if (y > COURT - 2) return a < 90 && z < -36 && z > -90 ? 'between' : a > 100 || z < -40 ? 'wood' : 'court'; if (y > LEVEL[1] - 1) return a < 104 ? 'falls' : 'shore'; return 'lake'; }
