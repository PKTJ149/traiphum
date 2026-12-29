// Paranimmitavasavatti, the sixth and highest heaven. A straight road crosses a turquoise pond to a mountain of seven terraces; water runs
// down its middle from terrace to terrace, and the royal palace stands on top, higher than everything else in all six heavens.
// Metres. The pond lies at 0, the entrance is at +z.
import { WalkMap, ground } from '../../core/map.js';
import { lerp, smooth, clamp } from '../../core/util.js';
import { cascade, tumble } from './cascade.js';

export const TAU = Math.PI * 2, DEEP = -40;
export const LEVEL = [0, 8, 22, 37, 53, 69, 85, 102], TOP = LEVEL[7];    // pond, then the seven terraces
export const ENTRY = { w: 52, z0: 700, z1: 792, y: 8, z: 716, k: 1.7 };              // the court in front of the crystal road: half width, ends, height; z: the great gate, k: its size
export const DGATE = { x: 0, z: 804.5, r: 12.5, y: ENTRY.y, dz: 807.2, s: 1.35, open: 4.4 };  // the gate down to the fifth heaven, on a round terrace behind the court. dz: the door, s: its size, open: half of the gap in the railing
export const START = { x: 0, z: 780 }, ROAD = { w: 11, z0: 700, z1: 534, y: 8 };
export const CH = 26, OUT = 219;                              // half width of the bed of the middle stream; how far to the sides you can walk: on the terraces between the two arms of the summit
export const XK = [0, 300, 232, 232, 232, 232, 232, 232];                 // how far each terrace reaches to the sides

// ---------- the palace. It is drawn in units of its own and built K times as large: 1 unit = K metres. Origin: foot of the main spire, +z is the front
export const K = 2.2;
export const PAL = { F1: 8, F: 22.5, low: [84, 46, -76], mid: [44, 51], up: [72, 24, -32], ctr: [37, 37], bay: [45, 11, 28], foot: 73, top: 37, half: [8.6, 20], ALTAR: 5 }; // F1, F: the two floors; low: half width, front and back of the lower terrace, mid: its middle part; up, ctr, bay: the same for the upper one; foot, top: the great stair in z, half: its half width at the top and at the foot
export const stairHalf = (z) => { const t = clamp((z - PAL.top) / (PAL.foot - PAL.top), 0, 1); return lerp(PAL.half[0], PAL.half[1], Math.pow(t, 1.9)); };
export const stairY = (z) => PAL.F * clamp((PAL.foot - z) / (PAL.foot - PAL.top), 0, 1);
export const FLANK = { a: { x0: 70, x1: 84, z0: -91, z1: -76, y0: 0, y1: 8 }, b: { x0: -6, x1: 6, z0: -60, z1: -32, y0: 8, y1: 22.5 } }; // stairs behind the palace: ground to lower terrace at both corners, garden to the hall in the middle
export const inPal = (x, z) => [x / K, z / K];

// ---------- the royal court, open to the front like a U. The palace stands at its closed end; from both its sides a covered gallery leads to a tall
// resting pavilion in the corner, and there the court turns forward to a palace of the same form and size that faces inwards.
export const GZ = -1.4, GW = 4.4, ARM = { h: 16, l: 10 };                  // in units of the palace. GZ, GW: middle and half width of the galleries; h: half width of a corner pavilion, l: length of the second gallery
// The corner pavilions (pavilion.js) have eight sides. r, p: half width of the floors and of the outer pillars; inner: distance of the inner pillars; hole: the round opening in the upper floor;
// a, b: inner and outer edge of the winding stair, which starts at the angle `from` (0 is +z, towards +x), turns by `turn` and ends in a landing `land` wide. DIAG: the stair down to the court
export const OCT = { r: ARM.h, p: 13.2, inner: 9.9, hole: 8.8, a: 5.6, b: 8.5, from: -0.35, turn: 5.03, land: 0.38 }, DIAG = { w: 4, l: 12 }, eight = (a, b) => Math.max(Math.abs(a), Math.abs(b), (Math.abs(a) + Math.abs(b)) * Math.SQRT1_2);
export const SIDEX = 402, SIDEZ = (GZ + ARM.h + ARM.l + PAL.low[0]) * K, XC = SIDEX / K - GZ; // middle of the side palaces in metres; XC: the corner pavilions, in units
export const FRAMES = [{ x: 0, z: 0, ry: 0 }, { x: SIDEX, z: SIDEZ, ry: -Math.PI / 2 }, { x: -SIDEX, z: SIDEZ, ry: Math.PI / 2 }]; // the three palaces
export const GMID = (PAL.low[0] + XC - ARM.h) / 2, GSTAIR = { w: 4.6, l: 15 }; // a stair climbs from the court to the middle of the first gallery
// The summit reaches forward on both sides of the terraces and carries the side palaces
export const PLAT = { x0: 224, x1: 640, way: 233, front: (a) => 456 + 5 * Math.sin(a * 0.045) + 3 * Math.sin(a * 0.11 + 1) };
export const onPlat = (x, z) => { const a = Math.abs(x); return a > PLAT.x0 && a < PLAT.x1 && z < PLAT.front(a); };
export const toFrame = (f, x, z) => { const a = (x - f.x) / K, b = (z - f.z) / K, C = Math.cos(f.ry), S = Math.sin(f.ry); return [a * C - b * S, a * S + b * C]; };
export const built = (x, z, m = 0) => { const q = m / K, a = Math.abs(x) / K, b = z / K; if (Math.abs(b - GZ) < GW + 1 + q && a > 80 && a < XC) return true; if (Math.abs(a - XC) < ARM.h + 1 + q && Math.abs(b - GZ) < ARM.h + 1 + q) return true; if (Math.abs(a - XC) < GW + 1 + q && b > GZ && b < 30) return true; if (Math.abs(a - GMID) < GSTAIR.w + 1 + q && b > GZ && b < GZ + GW + GSTAIR.l + 3 + q) return true; if (a > GMID && a < XC && b > (a > 138 ? 4 : 15) - q && b < 26 + q) return true; /* the lawn before the corner pavilion stays open */ { const u = (XC - a + b - GZ) * Math.SQRT1_2, v = (XC - a - b + GZ) * Math.SQRT1_2; if (u > 0 && u < ARM.h + DIAG.l + 4 + q && Math.abs(v) < DIAG.w + 2 + q) return true; }
  return FRAMES.some((f) => { const [u, v] = toFrame(f, x, z); return (Math.abs(u) < 86 + q && v > -94 - q && v < 53 + q) || (Math.abs(u) < 23 + q && v > 0 && v < 78 + q); }); };

// ---------- attendant halls: id, terrace, x (mirrored), size, way they face. Every hall stands on a promontory of its own that pushes the edge of its terrace outwards
const HALL = [['pond', 1, 100, 2.4, 0.16], ['grove', 1, 164, 2.15, 0.3], ['lotus', 2, 100, 2.28, 0.1], ['far2', 2, 163, 2.25, 0.26], ['music', 3, 169, 2.1, 0.22], ['scent', 4, 100, 2.28, 0.08], ['far4', 4, 163, 2.25, 0.2], ['jewel', 5, 169, 2.12, 0.2]];
export const HF = { W: 9.5, D: 7.5, P: 3.0, m: 1.4, H0: 2.0, st: 2.6 };    // plan of a hall of size 1: half width, half depth, porch, margin of the base, height of the floor, length of the steps
const HR = HF.W + HF.m, HZ = HF.D + HF.P + HF.m + HF.st;                  // half of the ground it takes: sideways, and from the middle to the foot of its steps

// ---------- the seven terraces: front edge of terrace k at x. Worked out from the top down on a grid of 1 m, so that every terrace leaves room for what stands on it
const Z0 = [0, 500, 444, 390, 336, 284, 232, 182], LANE = [0, 58, 142, 58, 142, 58]; // LANE: where the stair from terrace k to k + 1 climbs
const path6 = (a) => lerp(215, 200, smooth(120, 140, a));
const more = (a, x, k) => (x > 150 && a < x && k % 2 && k > 1 ? 5 : 0);                        // the outer promontories are wide enough for the stair beside the hall
const E = (() => { const T = [], n = 441; T[7] = Array.from({ length: n }, (_, a) => (a < 63 ? 182 : 136) - 10 * smooth(150, 205, a) - 24 * smooth(230, 400, a) + (a > 70 ? 2.5 * Math.sin(a * 0.09) : 0));
  for (let k = 6; k > 0; k--) { const up = (a) => (k === 6 ? path6(a) - 9.5 : T[k + 1][Math.max(0, Math.min(n - 1, a))]);
    let L = Array.from({ length: n }, (_, a) => { const calm = smooth(44, 74, a); return Z0[k] + (k === 6 ? 24 : 58) * Math.pow(smooth(60, 300, a), 1.2) + calm * (6 * Math.sin(a * 0.052 + k * 2.1) + 4 * Math.sin(a * 0.117 + k * 1.3)); });
    for (const [, q, x, S] of HALL) if (q === k) { const r = HR * S + 5; let m = 0; for (let a = Math.floor(x - HR * S); a <= x + HR * S; a++) { m = Math.max(m, up(a)); if (k % 2) for (let d = 2; d < 40; d += 2) m = Math.max(m, up(a + d) - (a < 84 ? 1.6 : 3.4) * d); } const z = m + 14 + 2 * HZ * S + 6; L = L.map((v, a) => Math.max(v, lerp(v, z, smooth(r + (a < x ? 8 : 20) + more(a, x, k), r + more(a, x, k), Math.abs(a - x))))); }
    if (k % 2) L = L.map((v, a) => { if (a < (k === 1 ? 53 : 47) || a > 130) return v; let q = v; for (let d = 0; d < 40; d += 2) q = Math.max(q, up(a + d) + 20 - (a < 84 ? 1.6 : 3.4) * d); return q; }); // room for the way that swings round a promontory
    L = L.map((v, a) => Math.max(v, up(a) + (k === 6 ? 14 : 26))); for (let j = 0; j < 5; j++) L = L.map((v, a) => (a < 44 ? v : (L[a - 2] + L[a - 1] + v + L[Math.min(n - 1, a + 1)] + L[Math.min(n - 1, a + 2)]) / 5)); T[k] = L; }
  return T; })();
export const edge = (k, x) => { const a = Math.min(439.9, Math.abs(x)); if (k === 7 && a < 64) return a < 63 ? 182 : 136; if (k > 1 && a > 232) return PLAT.front(a); const i = Math.floor(a); return lerp(E[k][i], E[k][i + 1], a - i); };
const beside = (a, x, r, f) => smooth(r + f, r, Math.abs(a - x));
export const GREAT = [1, 3, 5].map((k) => ({ x: 0, z: k === 1 ? 508 : Z0[k + 1] + 31, l: 34, w: 5.6, y: LEVEL[k], up: 7, k })), WALK = 52, BAY = { x: 5, z: 2.6 }; // the three covered bridges; their colonnade goes on along the terrace as far as WALK, BAY is the balcony in their middle
export const pathZ = (k, x) => { const a = Math.abs(x); if (k === 6) return path6(a); const z = edge(k + 1, a) + 9.5 + (k % 2 ? 0 : 21.5 * beside(a, LANE[k], 8, 9)), g = GREAT.find((b) => b.k === k); if (g) { let q = lerp(g.z, z, smooth(66, 88, a)); if (a > 44 && a < 130) for (let d = 0; d < 40; d += 2) q = Math.max(q, edge(k + 1, a + d) + 9 - (a < 84 ? 1.6 : 3.4) * d); return q; } return /* it swings out in time to get round the next promontory */ lerp(Z0[k + 1] + 14, z, smooth(44, 60, a)); }; // middle of the paved way on terrace k
export const levelAt = (x, z) => { const a = Math.abs(x); if (onPlat(x, z)) return 7; for (let k = 7; k > 0; k--) if (a < XK[k] && z < edge(k, x)) return k; return 0; };

// ---------- streams. A stream winds over every terrace, v = 0 at the foot of the cliff behind and 1 at the front edge. The falls leave each terrace somewhere else
const MX = [0, 5, -8, 7, -9, 8, -7, 0], SX = [0, 204, 200, 204, 199, 204, 203, 156];
export const back = (k, x) => (k === 6 && Math.abs(x) < 63.5 ? 158 : k === 7 ? 60 : edge(k + 1, x));
const wind = (a, b, v, k, q) => lerp(a, b, smooth(0.06, 0.9, v)) + q * Math.sin(v * 8.5 + k * 1.7) * Math.sin(Math.PI * clamp(v, 0, 1));
export const midC = (k, v) => wind(MX[Math.min(7, k + 1)], MX[k], v, k, 3.4), midW = (k, v) => 9.5 + 2.4 * Math.sin(v * 7 + k * 2.3) + 1.4 * Math.sin(v * 17 + k);
export const sideC = (k, v) => wind(SX[Math.min(7, k + 1)], SX[k], v, k, k === 6 ? 7 : 3), sideW = (k, v) => 5.2 + 1.2 * Math.sin(v * 8 + k * 1.9), SW = 9.6; // SW: half width of the bed of a side stream
export const alongV = (k, x, z) => { const b = back(k, x); return (z - b) / (edge(k, x) - b); };
// Waterfalls beside the streams: [x, width, terrace they leave]; those on the summit end in a small pond, the lowest in the lake, the far ones out of reach
const EXTRA = [[78, 18, 7], [116, 20, 7], [74, 9, 1], [139, 15, 1]];
export const PONDS = [-1, 1].flatMap((s) => EXTRA.filter((e) => e[2] > 1).map(([x, w, k]) => ({ x: s * x, z: edge(k, x) + 8.5, rx: w * 0.6 + 2, rz: 8, y: LEVEL[k - 1] })));
export const inPond = (x, z, m = 0) => PONDS.some((p) => ((x - p.x) / (p.rx + m)) ** 2 + ((z - p.z) / (p.rz + m)) ** 2 < 1);

// ---------- stairs that swing up from terrace to terrace, mirrored on both sides. Points [x, z], from the foot to the top
export const bend = (P, n = 22) => { const out = [], q = [P[0], ...P, P[P.length - 1]]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n / (P.length - 1); j++) { const t = j / (n / (P.length - 1)), [a, b, c, d] = [q[i], q[i + 1], q[i + 2], q[i + 3]], f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } out.push(P[P.length - 1]); return out; };
export const measured = (f, Y) => { const L = [0]; for (let i = 1; i < f.P.length; i++) L.push(L[i - 1] + Math.hypot(f.P[i][0] - f.P[i - 1][0], f.P[i][1] - f.P[i - 1][1])); return { ...f, L, len: L[L.length - 1], y0: Y[f.k], y1: Y[f.k + 1] }; };
export const FLIGHTS = [-1, 1].flatMap((s) => [...[1, 2, 3, 4, 5].map((k) => { const l = LANE[k], z = edge(k + 1, l), e = (x, d) => [s * (l + x), z + d]; return { k, w: 4.2, P: bend([e(2, 27), e(4, 20), e(1, 12), e(-3, 4), e(-2, -4), e(0, -11)]) }; }),
  { k: 6, w: 4.2, P: bend([[s * 114, 209], [s * 99, 205], [s * 85, 196], [s * 73, 184], [s * 61, 173], [s * 52, 169]]) }]).map((f) => measured(f, LEVEL));
export const flightY = (f, u) => lerp(f.y0, f.y1, clamp((u - 0.03) / 0.8, 0, 1)); // it reaches the upper terrace a little before its end
export const alongFlight = (f, x, z) => { let best = null; for (let i = 0; i + 1 < f.P.length; i++) { const [ax, az] = f.P[i], [bx, bz] = f.P[i + 1], l = f.L[i + 1] - f.L[i], dx = (bx - ax) / l, dz = (bz - az) / l, u = clamp((x - ax) * dx + (z - az) * dz, -0.3, l + 0.3), d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d < f.w && (!best || d < best[1])) best = [(f.L[i] + u) / f.len, d]; } return best; };
export const nearFlight = (x, z, m = 0) => FLIGHTS.some((f) => f.P.some(([a, b]) => Math.hypot(a - x, b - z) < f.w + m));
// Paved links between the end of a stair and the way of its terrace: [x, z0, z1, half width, y]
export const LINKS = [-1, 1].flatMap((s) => [1, 2, 3, 4, 5].flatMap((k) => { const l = LANE[k], z = edge(k + 1, l); return [[s * l, pathZ(k + 1, l) - 1, z - 8, 3.4, LEVEL[k + 1]], [s * (l + 2), z + 25, Math.max(z + 27, pathZ(k, l) + 1), 3.6, LEVEL[k]]]; }));

// ---------- bridges: x, z, half length, half width, height at the ends, rise. Small ones carry the way over the side streams
const cross = (k) => { let a = SX[k], v = 0.3; for (let i = 0; i < 30; i++) { v = alongV(k, a, pathZ(k, a)); a = lerp(a, sideC(k, v), 0.6); } return a; };
export const SMALL = [-1, 1].flatMap((s) => [1, 2, 3, 4, 5, 6].map((k) => { const a = cross(k); return { x: s * a, z: pathZ(k, a), l: SW + 6, w: 3.4, y: LEVEL[k], up: 2.8, k }; }));
export const arch = (b, x) => b.y + b.up * Math.pow(Math.cos((clamp((x - b.x) / b.l, -1, 1) * Math.PI) / 2), 1.3);
export const BANK = { x0: CH + 5, x1: 62, z0: 497, z1: 532, land: 520 };               // paved shore on both sides of the first bridge, joined to the end of the road

export const HALLS = [-1, 1].flatMap((s) => HALL.map(([id, k, x, size, ry]) => { const z = Math.max(...[-1, -0.5, 0, 0.5, 1].map((t) => pathZ(k, x + t * HR * size))) + 4.5 + HZ * size; return { id, s, k, x: s * x, z, y: LEVEL[k], size, ry: -s * ry * 0.35, far: /^far|grove/.test(id), mara: s < 0 && ['far4', 'far2'].includes(id) }; }));
export const nearHall = (x, z, m = 0) => HALLS.some((q) => { const a = x - q.x, b = z - q.z, C = Math.cos(q.ry), S = Math.sin(q.ry); return Math.abs(a * C - b * S) < HR * q.size + m && Math.abs(a * S + b * C) < HZ * q.size + m; });

// ---------- where you can walk
export const MAP = new WalkMap({ x: 0, z: START.z, y: ROAD.y, yaw: 0, pitch: 0.12 });
MAP.rect(-ROAD.w, ROAD.w, ROAD.z1 - 8, ROAD.z0 + 1, ROAD.y); MAP.disc(DGATE.x, DGATE.z, DGATE.r - 0.8, DGATE.y); MAP.rect(-3.2, 3.2, ENTRY.z1 - 2, DGATE.z - 7, DGATE.y); MAP.rect(-ENTRY.w + 0.4, ENTRY.w - 0.4, ENTRY.z0, ENTRY.z1 - 0.4, ENTRY.y); MAP.rect(-BANK.x1, BANK.x1, BANK.land + 0.6, BANK.z1, ROAD.y); for (const s of [-1, 1]) MAP.rect(s > 0 ? BANK.x0 : -BANK.x1, s > 0 ? BANK.x1 : -BANK.x0, 490, BANK.z1 - 0.8, ROAD.y);
const wetAt = (x, z, k) => { const a = Math.abs(x); if (k < 7 && a < CH + 0.6) return true; if (k < 7) { const v = alongV(k, x, z); if (Math.abs(a - sideC(k, v)) < SW + 0.4) return true; } return inPond(x, z, 0.5); };
const onStair = (x, z, k) => { for (const f of FLIGHTS) { if (f.k !== k - 1 || f.P[0][0] * x < 0) continue; const q = alongFlight(f, x, z); if (q && flightY(f, q[0]) < LEVEL[k] - 0.04) return true; } return false; }; // the last steps are cut into the edge of the upper terrace
const underStair = (x, z, k) => { if (k > 6) return false; for (const f of FLIGHTS) { if (f.k !== k || f.P[0][0] * x < 0 || Math.abs(x - f.P[11][0]) > 34 || z > f.P[0][1] + 5) continue; const q = alongFlight(f, x, z); if (q && flightY(f, q[0]) > LEVEL[k] + 0.6) return true; } return false; };
export const land = (x, z) => { const a = Math.abs(x); if (z < -212) return null; const k = levelAt(x, z); if (k > 1 && z > edge(k, x) - 14 && a < 150 && onStair(x, z, k)) return null; if (!k || (k < 7 && a > OUT)) return null; if (k === 7 && z > edge(7, Math.min(a, 231)) - 1.0) return a > PLAT.x0 + 1.8 && a < PLAT.x1 - 6 && z < PLAT.front(a) - 2 ? TOP : null; if (k === 7) return a < PLAT.x1 - 6 && !inPond(x, z, 0.5) ? TOP : null; if (z > edge(k, x) - 1.0 || wetAt(x, z, k) || underStair(x, z, k) || (k < 6 && a > XK[k] - 4)) return null; if (k < 7 && z < edge(k + 1, x) + (k === 6 ? 1.4 : 2.4)) return null; return LEVEL[k]; };
MAP.S.push(land);
for (const f of FLIGHTS) { const b = [1e9, -1e9, 1e9, -1e9]; for (const [x, z] of f.P) { b[0] = Math.min(b[0], x - 5); b[1] = Math.max(b[1], x + 5); b[2] = Math.min(b[2], z - 5); b[3] = Math.max(b[3], z + 5); } MAP.S.push((x, z) => { if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) return null; const q = alongFlight(f, x, z); return q ? flightY(f, q[0]) : null; }); }
for (const b of [...GREAT, ...SMALL]) MAP.S.push((x, z) => (Math.abs(x - b.x) < b.l + 0.6 && Math.abs(z - b.z) < b.w - 0.45 ? arch(b, x) : null));
for (const q of HALLS) { const F = MAP.frame(q.x, q.y, q.z, q.ry), k = q.size, X = HR * k, Z = (HF.D + HF.P + HF.m) * k, y = HF.H0 * k; F.rect(-X, X, -Z, Z, y); for (const s of [1, -1]) F.ramp(-3.6 * k, 3.6 * k, s * (Z - 0.05), s * (Z + HF.st * k), y, 0); }
for (const b of GREAT) MAP.rect(-BAY.x + 0.3, BAY.x - 0.3, b.z - b.w - BAY.z + 0.3, b.z + b.w + BAY.z - 0.3, b.y + b.up);
for (const f of FRAMES) { const { F1, F, low, mid, up, ctr, bay } = PAL, T = MAP.frame(f.x, TOP, f.z, f.ry), pr = (x0, x1, z0, z1, y) => T.rect(x0 * K, x1 * K, z0 * K, z1 * K, y * K); pr(-low[0], low[0], low[2], low[1], F1); pr(-mid[0], mid[0], low[1] - 1, mid[1], F1); pr(-up[0], up[0], up[2], up[1], F); pr(-ctr[0], ctr[0], up[1] - 1, ctr[1], F); for (const s of [-1, 1]) pr(s * bay[0] - bay[1], s * bay[0] + bay[1], up[1] - 1, bay[2], F);
  MAP.S.push((x, z) => { const [a, b] = toFrame(f, x, z); return b > PAL.top - 0.3 && b < PAL.foot + 0.3 && Math.abs(a) < stairHalf(b) - 0.5 ? TOP + stairY(b) * K : null; });
  for (const [q, l] of [[FLANK.a, [1, -1]], [FLANK.b, [1]]]) for (const s of l) T.ramp((s > 0 ? q.x0 : -q.x1) * K, (s > 0 ? q.x1 : -q.x0) * K, q.z0 * K, q.z1 * K + 0.1, q.y0 * K, q.y1 * K); }
for (const s of [-1, 1]) { const y = TOP + PAL.F1 * K, R = (x0, x1, z0, z1) => MAP.rect(Math.min(s * x0, s * x1) * K, Math.max(s * x0, s * x1) * K, z0 * K, z1 * K, y); R(PAL.low[0] - 1, XC - ARM.h + 1, GZ - GW, GZ + GW); R(XC - GW, XC + GW, GZ + ARM.h - 1, GZ + ARM.h + ARM.l + 1);
  MAP.ramp((s * GMID - GSTAIR.w) * K, (s * GMID + GSTAIR.w) * K, (GZ + GW - 0.1) * K, (GZ + GW + GSTAIR.l) * K, y, TOP);
  // the upper floor of the galleries reaches over the lower terraces to the halls
  const U = (x0, x1, z0, z1) => MAP.rect(Math.min(s * x0, s * x1) * K, Math.max(s * x0, s * x1) * K, z0 * K, z1 * K, TOP + PAL.F * K); U(PAL.up[0] - 1, XC - ARM.h + 1, GZ - GW, GZ + GW); U(XC - GW, XC + GW, GZ + ARM.h - 1, GZ + ARM.h + ARM.l + PAL.low[0] - PAL.up[0] + 1); }
{ // the corner pavilions: two floors, the stair that winds up between them, and the one down to the court. a, b: from the middle of the pavilion, a points away from the palace
  const { F1, F } = PAL, own = (fn) => MAP.S.push((x, z) => { const a = Math.abs(x) / K - XC, b = z / K - GZ; if (a < -30 || a > 17 || b < -17 || b > 30) return null; const y = fn(a, b); return y === null ? null : TOP + y * K; }), past = (a, b) => { const t = (Math.atan2(a, b) - OCT.from) % TAU; return t < 0 ? t + TAU : t; };
  own((a, b) => (eight(a, b) < OCT.r ? F1 : null)); own((a, b) => { if (eight(a, b) > OCT.r) return null; const r = Math.hypot(a, b); if (r >= OCT.hole) return F; const t = past(a, b); return r > OCT.a && t >= OCT.turn && t <= OCT.turn + OCT.land ? F : null; });
  own((a, b) => { const r = Math.hypot(a, b), t = past(a, b); return r > OCT.a - 0.1 && r < OCT.b + 0.35 && t <= OCT.turn ? lerp(F1, F, t / OCT.turn) : null; }); own((a, b) => { const u = (b - a) * Math.SQRT1_2, v = (a + b) * Math.SQRT1_2; return Math.abs(v) < DIAG.w && u > OCT.r - 0.2 && u < OCT.r + DIAG.l + 0.1 ? F1 * clamp((OCT.r + DIAG.l - u) / DIAG.l, 0, 1) : null; }); }

// ---------- water: how a fall finds its way down is worked out in cascade.js
const fallArms = cascade(), down = (x, k, w, run, o = {}) => fallArms({ x, w, run, y1: LEVEL[k] - 0.4, y0: LEVEL[k - 1] - (k === 1 ? 8 : 0.35), front: (X) => edge(k, X), lev: k, o });
export const HILLS = [-1, 1].flatMap((s) => [{ x: s * 372, z: 548, r: 44, y: 40 }, { x: s * 740, z: 430, r: 74, y: 92 }, { x: s * 770, z: 270, r: 84, y: 132 }, { x: s * 780, z: 90, r: 88, y: 158 }, { x: s * 780, z: -100, r: 94, y: 176 }, { x: s * 700, z: -290, r: 98, y: 186 }, { x: s * 300, z: -300, r: 76, y: 124 }, { x: s * 480, z: -330, r: 92, y: 168 }]);
const hillFall = (h, i) => { const a = Math.atan2(-h.x, 420 - h.z) + (i % 2 ? 0.25 : -0.3) * Math.sign(h.x), r = h.r * 0.62, w = h.r * 0.2; return tumble(h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, a, w, 2.6, [[h.y * 0.9, 3], [h.y * 0.62, 8, w * 0.3], [h.y * 0.34, 13, -w * 0.2], [DEEP, 13, 0]], { hill: i }); };
export const FALLS = [...down(0, 7, 34, 9, { mid: 1, z: 160 }), ...[6, 5, 4, 3, 2, 1].flatMap((k) => down(MX[k], k, 30, k === 1 ? 7 : 11, { mid: 1 })), ...[-1, 1].flatMap((s) => [...[7, 6, 5, 4, 3, 2, 1].flatMap((k) => down(s * SX[k], k, 14, k === 1 ? 5 : 8, { side: 1 })), ...EXTRA.flatMap(([x, w, k]) => down(s * x, k, w, 5.5))]), ...HILLS.map(hillFall),
  ...[-1, 1].flatMap((s) => [[286, 13], [352, 20], [470, 24]].map(([x, w], i) => tumble(s * x, PLAT.front(x) - 0.8, 0, w, 2.0, [[TOP - 0.4, 1.6, 0, 1], [TOP - 16, 5, w * 0.16, 0.86], [TOP - 47, 9, -w * 0.14, 1.12], [TOP - 66, 14, w * 0.2, 0.8], [-6, 15, w * 0.1, 1.3]], { plat: 1, id: 5 + i * 3 + s, rag: 1.8 })))]; // the last ones: high falls from the front of the two arms
export const POOL = { x: 0, z: 600, r: 330 };
export const FOAM = FALLS.filter((f) => f.lev === 1).map((f) => [f.x, f.z + 7, f.w * 0.62, 0]);

export const GIANT = { x: -80, z: 224 };                                   // the great silver tree
// ---------- places to discover
const sala = (id, s = 1, d = 5.4) => { const q = HALLS.find((p) => p.id === id && p.s === s); return [q.x + Math.sin(q.ry) * d * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * d * q.size]; }, palAt = (x, z, y) => [x * K, TOP + y * K, z * K];
export const PLACES = [
  { id: 'downgate', name: 'Go down to Nimmanarati', thai: 'ลงสู่สวรรค์ชั้นนิมมานรดี', go: 5, near: 8.8, at: [0, DGATE.y, 797.6], r: 7, look: [0, DGATE.y + 6.6, DGATE.dz], text: 'The gate of light down to the fifth heaven.' },
  { id: 'entrance', name: 'Gate of the highest heaven', at: [0, 8, 748], r: 5, look: [0, 40, 700], text: 'White elephants and glass nagas keep watch here, though nobody has ever come with bad intentions. Through the arch you already see where the road leads: to the last palace of the world of the senses.' },
  { id: 'road', name: 'Road of cut crystal', at: [0, 8, 640], r: 4.6, look: [0, 150, 0], text: 'Everything here was made by others. The devas of this heaven only have to wish, and other devas create it for them. That is what the name of this world means.' },
  { id: 'naga', name: 'The two great nagas', at: [0, 8, 604], r: 4.6, look: [18, 18, 612], text: 'Every scale is cut from clear glass, and the light runs down their bodies like water. They look at each other, so whoever passes between them is seen by both.' },
  { id: 'bridge1', name: 'Bridge of the first diamond', at: [0, LEVEL[1] + GREAT[0].up, 508], r: 3.6, look: [0, 60, 380], text: 'From here you see all seven falls one above the other. The same water passes every terrace before it rests in the pond.' },
  { id: 'lotus', name: 'Pavilion of the white lotus', at: sala('lotus'), r: 4, look: [0, 30, 470], text: 'White lotus open here in the evening and close at dawn. The water carries their scent down to the road.' },
  { id: 'music', name: 'Pavilion of heavenly music', at: sala('music'), r: 4, look: [0, 100, 100], text: 'Nobody plays for an audience here. The instruments know the wish of whoever listens, and begin on their own.' },
  { id: 'bridge2', name: 'Bridge of the second diamond', at: [0, LEVEL[3] + GREAT[1].up, GREAT[1].z], r: 3.6, look: [0, 20, 640], text: 'Look back. The road, the pond and the two nagas lie under you, and the forest hills float in the mist on both sides.' },
  { id: 'scent', name: 'Pavilion of a thousand scents', at: sala('scent', -1), r: 4, look: [0, 60, 330], text: 'Magnolia, sandalwood and rain on warm stone. The scent changes with every visitor, because everyone remembers something different.' },
  { id: 'tree', name: 'The great silver tree', at: [-92, LEVEL[6], 215], r: 4.4, look: [GIANT.x, LEVEL[6] + 14, GIANT.z], text: 'All silver trees of this heaven grew from its seeds, and the glass ones from the dew on its leaves.' },
  { id: 'bridge3', name: 'Bridge of the third diamond', at: [0, LEVEL[5] + GREAT[2].up, GREAT[2].z], r: 3.6, look: [0, 150, 0], text: 'The last bridge. From the next terrace on there is only the palace.' },
  { id: 'jewel', name: 'Jewel terrace', at: sala('jewel'), r: 4, look: [0, 170, 0], text: 'Every railing in this heaven carries a diamond, and no two of them are cut alike.' },
  { id: 'mara', name: 'The realm of Mara', at: sala('far4', -1), r: 4.4, look: [0, 150, 0], text: 'This heaven has two lords. The west side belongs to Mara, who rules here in splendour as well. His pavilions are cut from dark amethyst, and they stand lower than the palace, like everything else.' },
  { id: 'plaza', name: 'Terrace of the seventh fall', at: [0, TOP, 170], r: 4.6, look: [0, 200, 60], text: 'The water springs from under your feet. Ahead rises the great stair with its two nagas, and above it the largest palace of all six heavens.' },
  { id: 'gate', name: 'Golden portal', at: palAt(0, 35, 22.5), r: 5, look: palAt(0, 34, 0), text: 'Three golden arches, one inside the other. The light behind them comes from the jewel throne and has never gone out.' },
  { id: 'king', name: 'King Vasavatti', at: palAt(0, 19.4, 22.5), r: 5, look: palAt(0, 27, 12), text: 'Thao Paranimmita Vasavatti, lord of the devas who delight in what others create for them. He sits in the highest palace of the world of the senses. Above this place there is no more wishing.' },
  { id: 'balcony', name: 'Jewelled balcony', at: palAt(45, 25.5, 22.5), r: 4.6, look: [60, 20, 560], text: 'The whole heaven lies under you: seven terraces, seven falls, trees of silver and glass, golden roofs and the road you came by.' },
  { id: 'corner', name: 'Crystal pavilion of the court', at: palAt(XC - 8.4, GZ + 8.4, 8), r: 4.6, look: palAt(XC, GZ, 22), text: 'Eight sides of glass, two storeys, and in the middle a crystal that carries the light from floor to floor. All ways of the court meet here: to the king\'s own house, to the house of his guests, and down to the lawn.' },
  { id: 'corner2', name: 'Upper floor of the crystal pavilion', at: palAt(-(XC - 10.2), GZ + 10.2, 22.5), r: 4.6, look: [0, 170, 0], text: 'From up here you walk straight into the halls of both palaces, on a floor of glass high above the court. The stair winds once round the light and is said to take as long as one good thought.' },
  { id: 'court', name: 'Western palace of the court', at: [-(SIDEX - 35 * K), TOP + 22.5 * K, SIDEZ], r: 5, look: [0, 130, SIDEZ], text: 'Two palaces like the great one stand on either side and look at each other across the falling water. Together the three hold the whole mountain in their arms.' },
  { id: 'garden', name: 'Floating garden of the palace', at: palAt(0, -67, 8), r: 5, look: palAt(0, 11, -100), text: 'A quiet garden behind the palace, where the devas of the court meet. Beyond the railing there is only light and cloud.' },
];
const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.6, wind: 0.5, music: 0.75, echo: 0.25, lamp: 1, ...o });
export const AREAS = {
  road: A('Paranimmitavasavatti', { water: 0.6, wind: 0.6 }), shore: A('Shore of the White Lotus', { water: 1 }), low: A('Terraces of the Falling Water', { water: 1 }), high: A('Gardens of the Attendant Devas', { water: 0.85, music: 0.85 }), mara: A('Realm of Mara', { water: 0.6, wind: 0.8, music: 0.6 }),
  plaza: A('Terrace of the Seventh Fall', { water: 0.7 }), palace: A('Royal Palace', { water: 0.3, music: 0.9, wind: 0.7 }), hall: A('Hall of King Vasavatti', { inside: 0.42, echo: 0.9, water: 0.12, wind: 0.08, music: 1 }), garden: A('Floating Garden', { water: 0.35, music: 0.85 }),
};
export function areaAt(x, y, z) {
  const [a, b] = inPal(x, z), h = (y - TOP) / K; if (h > 20 && Math.abs(a) < 24 && Math.abs(b) < 24) return 'hall'; if (h > 5 && b < -33 && Math.abs(a) < 90) return 'garden'; if (h > 2) return 'palace'; if (y > TOP - 2) return 'plaza';
  if (x < -138 && (y > 50 ? y < 66 : y > 20 && y < 34)) return 'mara'; if (y > 45) return 'high'; if (y > 14) return 'low'; return z < 531 ? 'shore' : 'road';
}
