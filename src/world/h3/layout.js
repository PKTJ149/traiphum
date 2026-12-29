// Yama, the third heaven. A marble bridge leads from a round terrace in the lake straight to a palace of white marble under roofs of glass.
// The palace is the same on all four sides, with a great stair on each; on both sides of it a mountain rises, and down each of them the water falls over seven great ledges.
// Metres. The lake lies at 0, the entrance is at +z, the axis of the palace is x = 0.
import { WalkMap } from '../../core/map.js';
import { lerp, smooth, clamp } from '../../core/util.js';
import { cascade, tumble } from '../h6/cascade.js';
import { bend, measured, flightY, alongFlight, arch, HF } from '../h6/layout.js';

export { HF };
export const TAU = Math.PI * 2, DEEP = -30;
export const LEVEL = [0, 9, 20], COURT = LEVEL[2];                         // lake, garden at the shore, court
export const XK = [0, 428, 428], OUT = 396, BACK = -372;                   // how far the terraces reach to the sides, how far you can walk, the back of the court

// ---------- the palace. It has axes of its own: the middle is at (0, PZ), y = 0 is the court. One side is described, looking to +z; the other three are the same, turned by a quarter
// A: the floors (ground, first terrace, terraces at the corners, high terrace). H: half width of the ground floor, C: of the core that carries the high terrace.
// Between two corner blocks (from SX to H) every side has an open terrace with a hall and two long stairs. B: outer side of the part of the corner block that reaches up to the high terrace
export const PZ = -75;
export const PAL = { A: [0, 24, 48, 72], H: 126, C: 65, SX: 60, B: 84, foot: 160, half: [12, 19], arcade: 8, lodge: 10, X: 126, Z0: PZ - 126, Z1: PZ + 126 };
export const [A0, A1, A2, A3] = PAL.A;
export const stairHalf = (z) => lerp(PAL.half[0], PAL.half[1], Math.pow(clamp((z - PAL.H) / (PAL.foot - PAL.H), 0, 1), 1.8));
export const stairY = (z) => A1 * clamp((PAL.foot - z) / (PAL.foot - PAL.H - 1), 0, 1);
// The long stair at each side of a front hall: from the first terrace to the highest one, half way up a landing leads to the terrace on the corner
export const CLIMB = { x: 54, w: 4.4, za: 118, zb: PAL.C, m0: 94, m1: 89 };
export const climbY = (z) => { const { za, zb, m0, m1 } = CLIMB; return z > m0 ? lerp(A1, A2, clamp((za - z) / (za - m0), 0, 1)) : z > m1 ? A2 : lerp(A2, A3, clamp((m1 - z) / (m1 - zb), 0, 1)); };
export const TOWER = { x: 104, k: [2.25, 2.75, 2.25] }, NOOK = { x: 72, k: [1.15, 1.55, 1.15] }; // pavilions with a spire on every corner: on the terrace at A2, and on the high terrace behind it
export const FRONT = { z: 82, K: [0.86, 1.36, 1.1] }, CROSS = { K: [1.2, 1.4, 1.2] };  // the four halls on the first terrace, and the cross-shaped hall on top
// From the axes of the palace to the world; q: which side (0 front, 1 right, 2 back, 3 left)
export const TURN = [(x, z) => [x, z], (x, z) => [z, -x], (x, z) => [-x, -z], (x, z) => [-z, x]];
export const palAt = (q, x, z) => { const [a, b] = TURN[q](x, z); return [a, b + PZ]; };

// ---------- front edges of the two terraces
export const edge = (k, x) => { const a = Math.min(428, Math.abs(x)); return k === 2 ? 128 + 2.4 * smooth(30, 60, a) * Math.sin(a * 0.075) + 1.5 * Math.sin(a * 0.16) * smooth(30, 60, a) - 9 * smooth(260, 360, a)
  : 188 + (2.2 * Math.sin(a * 0.09 + 1) + 1.4 * Math.sin(a * 0.21)) * smooth(20, 40, a) + 14 * smooth(100, 150, a) + 26 * smooth(176, 212, a) - 60 * smooth(292, 392, a); };
export const levelAt = (x, z) => (Math.abs(x) > XK[2] ? 0 : z < edge(2, x) ? 2 : z < edge(1, x) ? 1 : 0);

// ---------- the round terrace in the lake, the bridge, and the wide stair from the shore to the court
export const ENTRY = { x: 0, z: 343, r: 24, y: 7 };
export const BRIDGE = { w: 5.2, z0: 320, z1: 186, up: 3.4, spans: 6 };
export const bridgeY = (z) => { const t = clamp((BRIDGE.z0 - z) / (BRIDGE.z0 - BRIDGE.z1), 0, 1); return lerp(ENTRY.y, LEVEL[1], t) + BRIDGE.up * Math.sin(Math.PI * t); };
export const RISE = { w: 13, z0: 160, z1: 134 };                           // the stair on the axis: from the garden up to the court
export const riseY = (z) => lerp(LEVEL[1], COURT, clamp((RISE.z0 - z) / (RISE.z0 - RISE.z1), 0, 1));
export const PLAZA = { w: 136, z0: 40, w1: 17, side: [177, 33], back: [33, PZ - 177] }; // paved court round the palace; w1: half width of the paved landing at the end of the bridge; side, back: the squares before the stairs of the other three sides

// ---------- pavilions at the water, and the halls of the devas
export const DGATE = { x: 0, z: 375.4, r: 9, y: ENTRY.y, dz: 377.4, s: 0.96, open: 0.11 }; // the gate down to the second heaven, on a terrace of its own behind the place where you land. dz: the door, s: its size, open: half of the gap in the railing
export const KIOSK = [-1, 1].map((s) => ({ s, x: s * 128, z: 233, y: 3.4, h: 2.4, r: 14.5, turn: 0 }));
export const PIER = { w: 3.0, z0: 219, z1: 194.5 };                          // short bridge from the shore to each of them
const HALL = [['shore', 1, 248, 177, 2.6, -0.95], ['court', 2, 334, 74, 2.6, -0.95], ['quiet', 2, 214, -254, 2.9, -0.88], ['garden', 2, 106, -318, 2.7, -1.0]];
export const HALLS = [-1, 1].flatMap((s) => HALL.map(([id, k, x, z, size, ry]) => ({ id, s, k, x: s * x, z, y: LEVEL[k], size, ry: s * ry, far: id !== 'shore' })));
export const UPGATE = { ...HALLS.find((q) => q.id === 'quiet' && q.s > 0), door: 1.5 }; // this hall holds the gate up to the fourth heaven
const HR = HF.W + HF.m, HZ = HF.D + HF.P + HF.m + HF.st;
export const nearHall = (x, z, m = 0) => HALLS.some((q) => { const a = x - q.x, b = z - q.z, C = Math.cos(q.ry), S = Math.sin(q.ry); return Math.abs(a * C - b * S) < HR * q.size + m && Math.abs(a * S + b * C) < HZ * q.size + m; });
export const inPalace = (x, z, m = 0) => { const a = Math.abs(x), b = Math.abs(z - PZ), H = PAL.H + 2 + m, F = PAL.foot + 5 + m, w = PAL.half[1] + 6 + m; return (a < H && b < H) || (a < w && b < F) || (b < w && a < F); };

// ---------- the two mountains of the seven falls. Each has axes of its own: a sideways, b towards the visitor; Y: the direction it faces
export const TIER = 17.4, LEDGES = 7;
export const MOUNT = [-1, 1].map((s) => ({ s, x: s * 310, z: -88, Y: -s * 0.44, seed: s > 0 ? 3 : 8 }));
export const mount = (q, a, b) => [q.x + Math.cos(q.Y) * a + Math.sin(q.Y) * b, q.z - Math.sin(q.Y) * a + Math.cos(q.Y) * b];
export const onMount = (q, x, z) => { const u = x - q.x, v = z - q.z, C = Math.cos(q.Y), S = Math.sin(q.Y); return [u * C - v * S, u * S + v * C]; };
// How far ledge j (1 to 7) reaches out in the direction t, measured from the front
export const ledgeR = (q, j, t) => { return 104 - 11.6 * (j - 1) - 2.6 * (j - 1) * Math.cos(t) + 8.5 * Math.sin(t * 2 + j * 0.34 + q.seed) * Math.abs(Math.sin(t * 0.5)) * 1.3 + 3.4 * Math.sin(t * 5 + j * 0.5 + q.seed * 2) + 1.8 * Math.sin(t * 9 + j * 2.3 + q.seed); };
export const ledgeB = (q, j, a) => { let t = 0; for (let i = 0; i < 8; i++) { const r = ledgeR(q, j, t); t = Math.asin(clamp(a / r, -0.98, 0.98)); } return Math.cos(t) * ledgeR(q, j, t); };
export const inMount = (x, z, m = 0) => MOUNT.some((q) => { const [a, b] = onMount(q, x, z); return Math.hypot(a, b) < ledgeR(q, 1, Math.atan2(a, b)) + 3 + m; });
// The middle of the falling water on every ledge, wandering from side to side, and how wide it is there
export const MID = [0, 0, -8, 7, -6, 5, -3, 0], WIDE = [0, 66, 60, 54, 48, 42, 35, 27];
const lakeOf = (q) => { const b = ledgeB(q, 1, 0) + 15, [x, z] = mount(q, 0, b); return { x, z, r: 34 }; };
export const SEAT = { x: 226, z: 52 }; // where you stand to look at the falls, on both sides
export const FOOT = MOUNT.map((q) => ({ ...lakeOf(q), s: q.s, y: COURT }));
export const inFoot = (x, z, m = 0) => FOOT.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + m);

// Two lotus ponds lie in the court, left and right of the way to the great stair
export const BASINS = [-1, 1].map((s) => ({ s, x: s * 74, z: 92, rx: 27, rz: 9.5, y: COURT })), inBasin = (x, z, m = 0) => BASINS.some((p) => ((x - p.x) / (p.rx + m)) ** 2 + ((z - p.z) / (p.rz + m)) ** 2 < 1);
export const inCourt = (x, z, m = 0) => { const a = Math.abs(x); return (a < PLAZA.w + m && z > PAL.Z0 - 11 - m) || (a < PLAZA.side[0] + m && Math.abs(z - PZ) < PLAZA.side[1] + m) || (a < PLAZA.back[0] + m && z > PLAZA.back[1] - m && z < PZ); };
export const BED = [[116, 111, 9.5, 7.6], [119, 72, 10, 8.8], [84, 67, 7.6, 6.2], [46, 68, 7, 5.4], [42, 116, 6.4, 5.0]].flatMap((b) => [[...b], [-b[0], ...b.slice(1)]]), inBed = (x, z, m = 0) => BED.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m); // round beds in the court with great trees: x, z, radius, size of the tree
// ---------- a winding stair on each side joins the garden and the court as well
const LANE = 150; export const FLIGHTS = [-1, 1].map((s) => { const z = edge(2, LANE), e = (x, d) => [s * (LANE + x), z + d]; return measured({ k: 1, w: 4.2, s, P: bend([e(3, 27), e(5, 20), e(1, 12), e(-4, 5), e(-5, -4), e(-6, -12)]) }, LEVEL); });
export const nearFlight = (x, z, m = 0) => FLIGHTS.some((f) => f.P.some(([a, b]) => Math.hypot(a - x, b - z) < f.w + m));
export const WAYS = [{ k: 1, w: 2.8, P: [[17, 174], [34, 170], [56, 169], [84, 168], [118, 172], [146, 172], [172, 178], [185, 186.4], [194, 187.6], [206, 190], [216, 199.5]] }, { k: 1, w: 2.4, P: [[118, 172], [126, 184], [128, 196]] }, { k: 1, w: 2.6, P: [[146, 172], [152, 164], [153, 153]] },
  { k: 2, w: 3.0, P: [[136, 104], [141, 106], [146, 112]] }, { k: 2, w: 3.0, P: [[141, 106], [156, 91], [174, 72], [196, 58], [219, 52]] }, { k: 2, w: 2.8, P: [[156, 91], [182, 85], [204, 83], [232, 83], [262, 92], [286, 98], [301, 98]] }, { k: 2, w: 3.0, P: [[136, 62], [147, 38], [150, 0], [156, -42]] },
  { k: 2, w: 3.0, P: [[156, -108], [152, -150], [156, -196], [168, -214], [181, -227]] }, { k: 2, w: 2.8, P: [[152, -178], [132, -214], [98, -232], [60, -238], [33, -240]] }, { k: 2, w: 2.8, P: [[18, -252], [32, -270], [30, -290], [0, -304]] }, { k: 2, w: 2.8, P: [[32, -270], [50, -284], [71, -298]] }].map((w) => ({ ...w, P: bend(w.P, 30) }));
export const onWay = (x, z, k, m = 0) => { const a = Math.abs(x); return WAYS.some((w) => { if (w.k !== k) return false; for (let i = 0; i + 1 < w.P.length; i++) { const [px, pz] = w.P[i], [qx, qz] = w.P[i + 1], l = Math.hypot(qx - px, qz - pz), t = clamp(((a - px) * (qx - px) + (z - pz) * (qz - pz)) / (l * l || 1), 0, 1); if (Math.hypot(a - lerp(px, qx, t), z - lerp(pz, qz, t)) < w.w + m) return true; } return false; }); };

// ---------- water. The lakes at the foot of the mountains run over the edge of the court; more of it springs beside the stair on the axis
const arms = cascade(5), down = (x, k, w, run, o = {}) => arms({ x, w, run, y1: LEVEL[k] - 0.4, y0: k === 1 ? -5 : LEVEL[1] - 0.35, front: (X) => edge(k, X), lev: k, o });
const POOLS = [[44, 143, 18, 9], [-45, 143, 19, 9], [88, 141, 13, 7], [-90, 141, 14, 7], [192, 143, 17, 8], [-192, 143, 17, 8]];
export const PONDS = POOLS.map(([x, z, rx, rz]) => ({ x, z, rx, rz, y: LEVEL[1] }));
export const inPond = (x, z, m = 0) => PONDS.some((p) => ((x - p.x) / (p.rx + m)) ** 2 + ((z - p.z) / (p.rz + m)) ** 2 < 1);
export const BROOKS = [[44, 144, 47, 189, 6.4], [-45, 144, -49, 189, 6.6], [88, 142, 84, 190, 4.6], [-90, 142, -87, 190, 4.8]].map((b) => [...b, 1]).concat([-1, 1].map((s) => [s * 242, FOOT[0].z + 20, s * 192, 128, 6.5, 2])); // x0, z0, x1, z1, half width, terrace
export const inBrook = (x, z, k, m = 0) => z < edge(k, x) + 1 && BROOKS.some(([a, b, c, d, w, q]) => { if (q !== k) return false; const t = (z - b) / (d - b); return t > -0.06 && t < 1.2 && Math.abs(x - lerp(a, c, t)) < w + m; });
export const HILLS = [-1, 1].flatMap((s) => [{ x: s * 480, z: 60, r: 62, y: 50 }, { x: s * 528, z: -120, r: 84, y: 96 }, { x: s * 476, z: -340, r: 92, y: 118 }, { x: s * 256, z: -486, r: 84, y: 92 }, { x: s * 494, z: 214, r: 54, y: 36 }]);
const hillFall = (h, i) => { const a = Math.atan2(-h.x, 260 - h.z) + (i % 2 ? 0.25 : -0.3) * Math.sign(h.x), r = h.r * 0.62, w = h.r * 0.2; return tumble(h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, a, w, 2.4, [[h.y * 0.9, 3], [h.y * 0.62, 8, w * 0.3], [h.y * 0.34, 13, -w * 0.2], [-12, 13, 0]], { hill: i }); };
// Floating gardens and small cities, as on the horizon of the cover picture: x, y, z, radius
export const ISLES = [[-420, 196, -170, 19], [424, 206, -190, 20], [-236, 206, -430, 17], [240, 196, -450, 18], [-436, 126, 110, 17], [438, 134, 96, 16]];
export const CITIES = [[-380, 150, -420, 56], [392, 166, -450, 58], [-168, 226, -560, 46], [186, 238, -600, 44], [-350, 266, -740, 50]];
const isleFall = ([x, y, z, r], i) => [[-0.3, 0.16], [0.42, 0.11]].map(([t, w], j) => tumble(x + Math.sin(t) * r * 0.93, z + Math.cos(t) * r * 0.93, t, r * w, 1.8, [[y + 0.2, 1.2], [y - r * 0.16, 2.6, r * 0.03], [y - r * (0.8 + 0.2 * j), 2.6, 0]], { isle: i, hang: true }));
// The seven great falls of a mountain. On every ledge one broad curtain, broken once or twice by the rock, so that you can count the seven from far away; two thin arms beside it
const seven = (q) => Array.from({ length: LEDGES }, (_, i) => LEDGES - i).flatMap((j) => { const y1 = COURT + TIER * j - 0.45, y0 = COURT + TIER * (j - 1) - (j > 1 ? 0.5 : 0.35), h = y1 - y0, w = WIDE[j], X = MID[j], f = j % 2 ? 1 : -1, id = j * 7 + q.seed;
  const arm = (at, share, k, cuts, i) => { const W = w * share, x = X + f * at * w, S = [[y1, 1.6 - i * 0.3, 0, 1]]; cuts.forEach(([v, d, o, m]) => S.push([y1 - h * v, d, o * W, m])); const [, d, o] = S[S.length - 1]; S.push([y0, d, o, i ? 1.1 : 1.04]); return tumble(x, ledgeB(q, j, x) - 0.6 - i * 0.5, clamp(x / 160, -0.2, 0.2), W, k, S, { lev: 9, tier: j, s: q.s, arm: i, id: id + i * 5, rag: i ? 0.8 : 1.5 }); };
  const main = [[[0.2, 4.4, 0.05, 1.06]], [[0.3, 5.0, -0.06, 0.96]], [[0.16, 3.6, 0.04, 1.08], [0.66, 6.0, -0.04, 1.0]]][j % 3];
  return [arm(0, 0.66, 1.6, main, 0), arm(0.47, 0.17, 1.1, [[0.34, 3.4, 0.2, 0.8], [0.7, 5.4, -0.15, 1.2]], 1), arm(-0.45, 0.12, 1.0, [[0.5, 4.2, -0.2, 1.1]], 2)].map((g) => { const [x, z] = mount(q, g.x, g.z); return { ...g, x, z, yaw: g.yaw + q.Y, a: MID[j] }; }); });
export const FALLS = [...down(45, 2, 26, 7), ...down(-46, 2, 27, 7), ...down(88, 2, 15, 6), ...down(-90, 2, 16, 6), ...down(48, 1, 16, 5.5), ...down(-50, 1, 17, 5.5), ...down(84, 1, 11, 4.5), ...down(-87, 1, 12, 4.5), ...down(192, 2, 19, 7), ...down(-192, 2, 19, 7), ...down(196, 1, 14, 6), ...down(-196, 1, 14, 6), ...MOUNT.flatMap(seven), ...HILLS.map(hillFall), ...CITIES.flatMap((q, i) => isleFall(q, i))];
BROOKS.push([192, 144, 196, 226, 4.6, 1], [-192, 144, -196, 226, 4.6, 1]);
export const LAKE = { x: 0, z: 300, r: 372 };
export const FOAM = FALLS.filter((f) => f.lev === 1).map((f) => [f.x, f.z + 6, f.w * 0.7, 0]);
export const SPRINGS = [[45, 15, 6], [-46, 15.5, 6], [88, 9, 5], [-90, 9.5, 5]]; // pools at the edge of the court from which the falls leave: x, half width, depth
export const inSpring = (x, z, m = 0) => SPRINGS.some(([a, w, d]) => Math.abs(x - a) < w + m && z > edge(2, a) - d - m && z < edge(2, a) + 6 && ((x - a) / (w + m)) ** 2 + ((z - edge(2, a)) / (d + m)) ** 2 < 1);
// Small bridges carry the ways over the brooks
export const SMALL = [...[[46, 169.5], [-47, 169.5]].map(([x, z]) => ({ x, z, l: 11, w: 2.7, y: LEVEL[1], up: 1.9, k: 1 })), ...[86, -88].map((x) => ({ x, z: 168, l: 9, w: 2.7, y: LEVEL[1], up: 1.7, k: 1 })), ...[-1, 1].map((s) => ({ x: s * 194, z: 187.6, l: 9, w: 2.7, y: LEVEL[1], up: 1.7, k: 1 })), ...[-1, 1].map((s) => ({ x: s * 217.6, z: 83, l: 11.5, w: 2.8, y: COURT, up: 2.0, k: 2 }))];

// ---------- where you can walk
export const START = { x: 0, z: 363.5 };
export const MAP = new WalkMap({ x: START.x, z: START.z, y: ENTRY.y, yaw: 0, pitch: 0.13 });
MAP.disc(ENTRY.x, ENTRY.z, ENTRY.r - 0.8, ENTRY.y); MAP.disc(DGATE.x, DGATE.z, DGATE.r - 0.8, DGATE.y); MAP.rect(-1.9, 1.9, ENTRY.z + 20, DGATE.z - 4, ENTRY.y);
MAP.S.push((x, z) => (Math.abs(x) < BRIDGE.w - 0.4 && z < BRIDGE.z0 + 2 && z > BRIDGE.z1 - 3 ? bridgeY(z) : null));
MAP.S.push((x, z) => (Math.abs(x) < RISE.w - 0.5 && z < RISE.z0 + 0.4 && z > RISE.z1 - 7 ? riseY(z) : null));
const onStair = (x, z) => FLIGHTS.some((f) => { const q = alongFlight(f, x, z); return q && flightY(f, q[0]) < LEVEL[2] - 0.04; }), underStair = (x, z) => FLIGHTS.some((f) => { const q = alongFlight(f, x, z); return q && flightY(f, q[0]) > LEVEL[1] + 0.6; });
export const land = (x, z) => { const a = Math.abs(x); if (a > OUT || z < BACK + 8) return null; const k = levelAt(x, z); if (!k) return null; if (inBrook(x, z, k, 0.8)) return null; if (k === 2) return z > edge(2, x) - 1.4 || inSpring(x, z, 0.7) || inBasin(x, z, 0.9) || inMount(x, z, -1.5) || inFoot(x, z, 0.8) || (z > 100 && onStair(x, z)) ? null : COURT;
  if (z > edge(1, x) - 1.2 || z < edge(2, x) + 2.2 || inPond(x, z, 0.6) || underStair(x, z) || (a < RISE.w + 1 && z < RISE.z0)) return null; return LEVEL[1]; };
MAP.S.push(land);
for (const f of FLIGHTS) MAP.S.push((x, z) => { if (x * f.s < LANE - 14 || x * f.s > LANE + 14 || z < 104 || z > 166) return null; const q = alongFlight(f, x, z); return q ? flightY(f, q[0]) : null; });
for (const b of SMALL) MAP.S.push((x, z) => (Math.abs(x - b.x) < b.l + 0.6 && Math.abs(z - b.z) < b.w - 0.45 ? arch(b, x) : null));
for (const q of HALLS) { const F = MAP.frame(q.x, q.y, q.z, q.ry), k = q.size, X = HR * k, Z = (HF.D + HF.P + HF.m) * k, y = HF.H0 * k; F.rect(-X, X, -Z, Z, y); for (const s of [1, -1]) F.ramp(-3.6 * k, 3.6 * k, s * (Z - 0.05), s * (Z + HF.st * k), y, 0); }
for (const q of KIOSK) { const y = q.y + q.h; MAP.disc(q.x, q.z, q.r - 0.5, y); MAP.ramp(q.x - PIER.w + 0.5, q.x + PIER.w - 0.5, PIER.z1 - 1, PIER.z0 + 1.6, LEVEL[1], y); }
// the palace, the same on all four sides
for (let q = 0; q < 4; q++) { const { H, C, SX, B, foot, lodge } = PAL, F = MAP.frame(0, COURT, PZ, (q * Math.PI) / 2), { x, w, za, zb, m0, m1 } = CLIMB, on = (fn) => MAP.S.push((X, Z) => { const [a, b] = F.loc(X, Z); if (b < 40 || b > foot + 1) return null; const h = fn(a, b); return h === null ? null : h + COURT; });
  on((a, b) => (b > H - 0.8 && b < foot + 0.3 && Math.abs(a) < stairHalf(b) - 0.7 ? stairY(b) : null)); // great stair
  F.rect(-SX - 1, SX + 1, C - 1, H - 0.8, A1); F.rect(-H + 0.8, H - 0.8, H - lodge, H - 0.8, A1);            // terrace with the front hall, and the open gallery round the corners
  F.rect(SX + 0.6, H - 0.8, SX + 0.6, H - 0.8, A2); F.rect(SX - 1, B - 0.8, SX - 1, B - 0.8, A3);              // the corner: its terrace, and the higher part behind it
  on((a, b) => (b < za + 0.3 && b > zb - 1.4 && Math.abs(Math.abs(a) - x) < w - 0.35 ? climbY(b) : null));
  for (const s of [-1, 1]) F.rect(Math.min(s * (x + w - 1), s * (SX + 1.4)), Math.max(s * (x + w - 1), s * (SX + 1.4)), m1 + 0.6, m0 - 0.4, A2); }
MAP.rect(-PAL.C + 0.8, PAL.C - 0.8, PZ - PAL.C + 0.8, PZ + PAL.C - 0.8, COURT + A3);


// ---------- places to discover
const pal = (q, x, y, z) => { const [a, b] = palAt(q, x, z); return [a, COURT + y, b]; }, sala = (id, s) => { const q = HALLS.find((p) => p.id === id && p.s === s); return [q.x + Math.sin(q.ry) * 5.4 * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * 5.4 * q.size]; };
const inHall = (d, h) => { const q = UPGATE; return [q.x + Math.sin(q.ry) * d, q.y + HF.H0 * q.size + h, q.z + Math.cos(q.ry) * d]; };
export const PLACES = [
  { id: 'upgate', name: 'Enter Tusita Heaven', thai: 'เข้าสู่สวรรค์ชั้นดุสิต', go: 4, near: 9.4, round: true, at: inHall(11, 0), r: 8, look: inHall(0, 8), land: [...inHall(15, 0), UPGATE.ry + Math.PI], text: 'The gate of light to the fourth heaven.' },
  { id: 'downgate', name: 'Go down to Tavatimsa', thai: 'ลงสู่สวรรค์ชั้นดาวดึงส์', go: 2, near: 6.4, at: [0, DGATE.y, 370.6], r: 5.5, look: [0, DGATE.y + 5, DGATE.dz], text: 'The gate of light down to the second heaven.' },
  { id: 'entry', name: 'Lotus terrace', at: [0, ENTRY.y, 340], r: 4.4, look: [0, 70, 0], text: 'There is no day and no night in Yama, because the sun and the moon do not climb this high. When the lotus opens the devas call it morning, and when it closes they call it evening.' },
  { id: 'bridge', name: 'Bridge of the lotus lamps', at: [0, bridgeY(253), 253], r: 4.4, look: [0, 80, 0], text: 'The lamps give no heat and never go out. People who lived without quarrel are said to walk over this bridge first.' },
  { id: 'east', name: 'Pavilion at the still water', at: [KIOSK[1].x, KIOSK[1].y + KIOSK[1].h, KIOSK[1].z + 2], r: 4, look: [0, 60, 0], text: 'From this side the whole palace lies upside down in the lake, every golden spire twice.' },
  { id: 'west', name: 'Pavilion of the lotus clock', at: [KIOSK[0].x, KIOSK[0].y + KIOSK[0].h, KIOSK[0].z + 2], r: 4, look: [-128, 4, 250], text: 'Two devas watch the lotus here and tell the others how late it is. They have never once been in a hurry.' },
  { id: 'court', name: 'Court of still marble', at: [0, COURT, 108], r: 5, look: [0, 130, -40], text: 'The floor is white marble, polished until it holds the whole palace like water. Walk slowly, and the reflection walks with you.' },
  { id: 'portal', name: 'Southern portal', at: pal(0, 0, A1, 121), r: 5, look: [0, COURT + 50, -40], text: 'Two nagas with golden crests keep watch along the stair. The palace has four such stairs and no back door, because nobody here is less welcome than anybody else.' },
  { id: 'king', name: 'King Suyama', at: pal(0, 0, A1, 90), r: 5, look: [0, COURT + A1 + 8, -2], text: 'The king of this heaven became its ruler through patience. His name means the one who lives in happiness that does not end.' },
  { id: 'arcade', name: 'Arcade of a hundred lights', at: pal(0, -52, 0, 122), r: 4.4, look: [-90, 30, 70], text: 'Pillars of white marble with heads of gold carry the whole palace. The lights behind them were lit when the first deva moved in.' },
  { id: 'sideE', name: 'Eastern portal', at: pal(1, 0, A1, 121), r: 5, look: [310, 90, -88], text: 'From the stair of the east you look straight at the mountain of the seven falls. In the morning, if there were mornings, the light would come from here.' },
  { id: 'sideN', name: 'Northern portal', at: pal(2, 0, A1, 121), r: 5, look: [0, 40, -330], text: 'The side of the palace that other palaces would call the back. Here it is as fine as the front.' },
  { id: 'sideW', name: 'Western portal', at: pal(3, 0, A1, 121), r: 5, look: [-310, 90, -88], text: 'Whoever climbs one stair is said to have climbed all four, since each of them ends before the same lotus.' },
  { id: 'gallery', name: 'Gallery on the corner', at: pal(0, 110, A1, 121), r: 4.4, look: [260, 60, 10], text: 'An open gallery runs round every corner, so that you can walk once round the whole palace without going down a single step.' },
  { id: 'towerE', name: 'Corner tower of the east', at: pal(0, 121, A2, 121), r: 5, look: [270, 88, 2], text: 'From here you can count the seven falls on the east. The devas say one for every day of a week they do not have.' },
  { id: 'towerW', name: 'Corner tower of the west', at: pal(0, -121, A2, 121), r: 5, look: [-270, 88, 2], text: 'The falls on the west are the quieter ones. The water takes its time on every ledge before it goes on.' },
  { id: 'terrace', name: 'High terrace', at: pal(0, 0, A3, 62), r: 5, look: [0, 40, 260], text: 'Below you lie the roofs of glass, the court, the bridge and the lake. Every lamp that was lit down there can be seen from here.' },
  { id: 'lotus', name: 'Hall of the lotus of time', at: pal(0, 0, A3, 14), r: 6, look: [0, COURT + A3 + 9, PZ], text: 'All the lotus flowers in Yama open and close together with this one. It is the only clock in heaven, and nobody has ever tried to turn it back.' },
  { id: 'fallsE', name: 'Lake of the seven falls, east', at: [SEAT.x, COURT, SEAT.z], r: 5, look: [276, 80, -40], text: 'Seven ledges, one above the other, as high as the palace. The water comes from a spring on top that nobody has ever seen run dry.' },
  { id: 'fallsW', name: 'Lake of the seven falls, west', at: [-SEAT.x, COURT, SEAT.z], r: 5, look: [-276, 80, -40], text: 'If you stand here long enough, you stop hearing the water and begin to hear how quiet it is.' },
  { id: 'music', name: 'Hall of slow music', at: sala('shore', 1), r: 4.4, look: [0, 60, 0], text: 'One piece of music lasts as long as a lotus needs to open. The musicians have never been asked to play faster.' },
  { id: 'garden', name: 'Garden of the white trees', at: [0, COURT, -304], r: 4.6, look: [0, 130, -75], text: 'White trees and green trees stand side by side here, some of them older than the palace. When the wind goes through them the petals fall upwards for a while before they remember.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.6, wind: 0.4, music: 0.8, echo: 0.25, lamp: 1, ...o });
export const AREAS = { lake: A('Yama', { water: 0.7 }), shore: A('Garden at the Shore', { water: 0.9 }), court: A('Court of Still Marble', { water: 0.5 }), wood: A('Garden of the White Trees', { water: 0.4, wind: 0.7 }), falls: A('The Seven Falls', { water: 1 }), arcade: A('Arcade of a Hundred Lights', { inside: 0.1, echo: 0.5, water: 0.3 }), palace: A('Palace of King Suyama', { water: 0.35, music: 0.9 }), hall: A('Throne Hall of King Suyama', { inside: 0.3, echo: 0.8, water: 0.12, wind: 0.08, music: 1 }), tower: A('Towers of the Falls', { water: 0.7, wind: 0.5 }), high: A('High Terrace', { water: 0.3, wind: 0.6, music: 0.9 }), time: A('Hall of the Lotus of Time', { inside: 0.3, echo: 0.8, water: 0.1, wind: 0.1, music: 1 }) };
const sideOf = (x, z) => { const a = Math.abs(x), b = Math.abs(z - PZ); return a > b ? [b, a] : [a, b]; }; // the same place seen from the nearest side: distance from its axis, distance from the middle
export const hallAt = (x, y, z) => { const [a, b] = sideOf(x, z), h = y - COURT; if (h > A3 - 1) return (a < 13 && b < 46) ? 'time' : null; if (h > A1 - 1 && h < A1 + 6) return a < 40 && b > 64 && b < 95 ? 'hall' : null; return null; };
export function areaAt(x, y, z) { const [a, b] = sideOf(x, z), X = Math.abs(x), h = hallAt(x, y, z); if (h) return h; if (y > COURT + A3 - 3) return 'high'; if (y > COURT + A2 - 3) return 'tower'; if (y > COURT + A1 - 3) return a > PAL.SX ? 'tower' : 'palace'; if (y > COURT - 2) return b < PAL.H ? 'arcade' : inFoot(x, z, 26) ? 'falls' : X > 178 || z < PZ - 60 || (X > 137 && Math.abs(z - PZ) > 34) ? 'wood' : 'court'; if (y > LEVEL[1] - 0.6 && z < 232) return 'shore'; return 'lake'; }
