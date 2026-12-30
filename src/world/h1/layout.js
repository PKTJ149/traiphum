// Heaven 1 map, placed as in the painting: the lotus quay in front, the golden gate in the middle, the red city front left, the blue city
// front right, the white city back left, the green city back right, and Mount Meru at the centre. Heights are metres; the clouds lie at 4.
import { WalkMap } from '../../core/map.js';
import { MERU, ROAD, STAIR, HEART, TOP, T1, MERUFALLS, RESTS, passes, wayR, wayW, wayY, ring } from './terrain.js';
export { MERU, ROAD, STAIR, HEART, TOP, ring };

export const QUAY = 16, SEA = 4;
export const MAP = new WalkMap({ x: 0, z: 178, y: 16, yaw: 0, pitch: 0.12 }); // under the round pavilion of the quay
export const PLAZA = { x: 0, z: 158, r: 17 }, CAUSE = { z0: 173, z1: 186, w: 6 }, HUB = { x: 0, z: 104, r: 13 };

// A city: centre, height of the palace terrace (y) and of the lower town (f), the turn it faces, which side its gate is on (m)
const city = (id, x, z, y, f, ry, m) => ({ id, x, z, y, f, ry, m, D: y - f, run: (y - f) * 1.66 });
export const CITY = { red: city('red', -132, 40, 22, 16, 0.55, 1), emerald: city('emerald', 196, -190, 36, 30, -0.42, -1), pearl: city('pearl', -196, -190, 36, 30, 0.42, 1), blue: city('blue', 132, 40, 22, 16, -0.55, -1) };
export const T = { w: 44, d: 34, stair: 5.6 }; // palace terrace: half width, half depth, half stair width
export const at = (c, x, z) => { const s = Math.sin(c.ry), k = Math.cos(c.ry); return [c.x + x * k + z * s, c.z - x * s + z * k]; };
export const local = (c, x, z) => { const s = Math.sin(c.ry), k = Math.cos(c.ry), a = x - c.x, b = z - c.z; return [a * k - b * s, a * s + b * k]; };
// Edge of the lower town, seen from the palace: front left, along the front, round the gate, back along the Meru side
const EDGE = [[-66, 60], [-50, 80], [-24, 92], [4, 99], [26.6, 95.2], [37.4, 80.8], [56, 66], [68, 46], [74, 24], [74, -14], [68, -34], [52, -50], [24, -57], [-24, -57], [-56, -50], [-76, -32], [-84, -6], [-84, 22], [-78, 44]];
export const GATE = { x: 32, z: 88, a: 0.93 };
for (const c of Object.values(CITY)) {
  c.foot = T.d + c.run; c.edge = c.m > 0 ? EDGE : EDGE.map(([x, z]) => [-x, z]).reverse(); c.gate = { x: c.m * GATE.x, z: GATE.z, a: c.m * GATE.a };
  c.open = [[c.gate.x, c.gate.z], ...(c.f < 20 ? [[c.m * 74, 2]] : [])]; // where bridges leave the town
  c.fr = () => MAP.frame(c.x, c.y, c.z, c.ry);
}
export const inside = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) r = !r; } return r; };
export const edgeDist = (P, x, z) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[j], [d, e] = P[i], l = (d - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b)) / l)); m = Math.min(m, Math.hypot(x - a - (d - a) * t, z - b - (e - b) * t)); } return m; };

// Bridges: from, to, start and end height, extra rise of the arch, half width
const span = (a, b, y0, y1, rise, w = 3.2) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ax: a[0], az: a[1], bx: b[0], bz: b[1], dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, len, w, h: (u) => y0 + (y1 - y0) * u + rise * Math.sin(Math.PI * u) }; };
const out = (c, k) => at(c, ...c.open[k]), angle = ([x, z]) => Math.atan2(x - MERU.x, z - MERU.z), hubEdge = ([x, z]) => { const l = Math.hypot(x - HUB.x, z - HUB.z); return [HUB.x + ((x - HUB.x) / l) * (HUB.r - 0.8), HUB.z + ((z - HUB.z) / l) * (HUB.r - 0.8)]; };
const { red: R, blue: B, pearl: W, emerald: E } = CITY, rim = ROAD.r + ROAD.w - 0.4;
export const GATES = { front: 0, red: angle(out(R, 1)), blue: angle(out(B, 1)), pearl: angle(out(W, 0)), emerald: angle(out(E, 0)) }; // where the bridges land on the road round Meru
export const BRIDGES = [
  span([0, PLAZA.z - PLAZA.r + 0.8], [0, HUB.z + HUB.r - 0.8], QUAY, QUAY, 0.9, 4.6), span([0, HUB.z - HUB.r + 0.8], ring(0, rim), QUAY, ROAD.y, 1.6, 4.2),
  span(out(R, 0), hubEdge(out(R, 0)), R.f, QUAY, 1.2, 3.6), span(out(B, 0), hubEdge(out(B, 0)), B.f, QUAY, 1.2, 3.6),
  span(out(R, 1), ring(GATES.red, rim), R.f, ROAD.y, 1.4, 3.6), span(out(B, 1), ring(GATES.blue, rim), B.f, ROAD.y, 1.4, 3.6),
  span(out(W, 0), ring(GATES.pearl, rim), W.f, ROAD.y, 1.2, 3.6), span(out(E, 0), ring(GATES.emerald, rim), E.f, ROAD.y, 1.2, 3.6),
];

// ---------- surfaces
MAP.rect(-CAUSE.w, CAUSE.w, CAUSE.z0, CAUSE.z1, QUAY); MAP.disc(PLAZA.x, PLAZA.z, PLAZA.r - 0.5, QUAY); MAP.disc(HUB.x, HUB.z, HUB.r - 0.5, QUAY);
for (const c of Object.values(CITY)) {
  const f = c.fr(), P = c.edge;
  f.rect(-T.w + 0.4, T.w - 0.4, -T.d + 0.4, T.d - 0.3, 0); f.ramp(-T.stair, T.stair, T.d - 0.35, c.foot, 0, -c.D); f.rect(-4.4, 4.4, -15.6, -12.2, 0.32); f.rect(-4.1, 4.1, -15.6, -12.6, 0.64);
  MAP.S.push((x, z) => { const [u, v] = local(c, x, z); return Math.abs(u) > 90 || v > 100 || v < -60 || (Math.abs(u) < T.w - 1 && Math.abs(v) < T.d - 1) || !inside(P, u, v) ? null : c.f; });
}
MAP.S.push((x, z) => (Math.abs(Math.hypot(x - MERU.x, z - MERU.z) - ROAD.r) < ROAD.w ? ROAD.y : null));
MAP.S.push((x, z) => { const r = Math.hypot(x - MERU.x, z - MERU.z); if (r > 73 || r < 17) return null; for (const t of passes(Math.atan2(x - MERU.x, z - MERU.z), T1 + 0.04)) if (Math.abs(r - wayR(Math.min(t, T1))) < wayW(t) - 0.35) return wayY(t); return null; }); // the winding stair
MAP.disc(MERU.x, MERU.z, TOP.r - 0.5, TOP.y); MAP.S.push((x, z) => { const r = Math.hypot(x - MERU.x, z - MERU.z), a = Math.atan2(x - MERU.x, z - MERU.z); return r < TOP.r + 1.2 && r > 17 && a > -0.62 && a < 0.01 ? TOP.y : null; }); // where the last landing of the stair joins the summit
export const PORCH = { quay: { x: 0, z: 179.5, R: 7.2, y: QUAY }, foot: { x: 0, z: MERU.z + ROAD.r + ROAD.w + 7.2, R: 6.2, y: ROAD.y } }; // the round pavilions: at the start, and where the front bridge reaches the mountain
MAP.disc(PORCH.foot.x, PORCH.foot.z, PORCH.foot.R + 1.1, PORCH.foot.y); MAP.disc(PORCH.quay.x, PORCH.quay.z, PORCH.quay.R + 1.1, PORCH.quay.y);
MAP.path(0, MERU.z + STAIR.r0 + 1, 0, MERU.z + STAIR.r1 - 2.6, STAIR.w, (u) => ROAD.y + (STAIR.y - ROAD.y) * Math.max(0, Math.min(1, (u * (STAIR.r0 - STAIR.r1 + 3.6) - 1) / (STAIR.r0 - STAIR.r1)))); MAP.disc(0, MERU.z + HEART.r, HEART.R - 0.5, HEART.y);
for (const b of BRIDGES) MAP.path(b.ax - b.dx * 0.6, b.az - b.dz * 0.6, b.bx + b.dx * 0.6, b.bz + b.dz * 0.6, b.w - 0.45, b.h);

// ---------- waterfalls leaving the towns through their walls: {x, z, yaw, w, pre, steps: [[water height, metres forward], ..., [landing height]]}
export const spouts = (c) => c.edge.map((p, k) => [p, c.edge[(k + 1) % c.edge.length]]).filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 17).map(([p, q], k) => { const t = k % 2 ? 0.36 : 0.62, L = Math.hypot(q[0] - p[0], q[1] - p[1]), x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; return { x, z, a: Math.atan2(-(q[1] - p[1]) / L, (q[0] - p[0]) / L), w: 3.2 + (k % 3) * 1.2 }; }).filter((s) => c.open.every(([x, z]) => Math.hypot(s.x - x, s.z - z) > 12));
export const FALLS = [...MERUFALLS, ...Object.values(CITY).flatMap((c) => spouts(c).map((s) => { const [x, z] = at(c, s.x, s.z); return { x, z, yaw: s.a + c.ry, w: s.w, pre: 0.5, steps: [[c.f - 4.7, 0.5], [c.f - 9, 3.2], [0]] }; }))];

// ---------- places to discover
const p = (c, x, z, dy = 0) => { const [X, Z] = at(c, x, z); return [X, c.y + dy, Z]; }, low = (c, x, z) => p(c, c.m * x, z, -c.D), m = (a, r, y) => { const [x, z] = ring(a, r); return [x, y, z]; };
export const PLACES = [
  { id: 'quay', name: 'Lotus quay', at: [0, QUAY, 160], r: 4, look: [0, 34, 60], text: 'The first heaven begins here, above the clouds. A golden lotus is set into the marble, and four cities stand around Mount Meru, one for each of the Four Great Kings.' },
  { id: 'gate', name: 'Golden gate', at: [0, QUAY, 116.4], r: 3.6, look: [0, QUAY + 13, 109], text: 'Every road of this heaven meets under one golden arch. Go left to the red city, right to the blue city, or straight on to Mount Meru.' },
  { id: 'rgate', name: 'Gate of the South', at: low(R, 25.6, 83.2), r: 3.4, look: p(R, 32, 88, 1), text: 'Gold, ruby and red silk. The gate of the southern city is always open, but nobody passes it unseen.' },
  { id: 'kumbhanda', name: 'Kumbhanda guards', at: p(R, 5.4, 23.4), r: 3, look: p(R, 9.6, 19.6, 5), text: 'Kumbhandas are the heavy-set guardians who serve the king of the South. Each one carries a golden mace taller than you.' },
  { id: 'virulhaka', name: 'King Virulhaka', at: p(R, 0, -6.4), r: 3.6, look: p(R, 0, -14.6, 5.2), text: 'Thao Wirunhok, Great King of the South. He holds a golden club and rules over the kumbhandas. His giant likeness watches over the roofs from the clouds.' },
  { id: 'pavilion', name: 'Water pavilions', at: low(B, -11.4, 66), r: 3.2, look: low(B, -30, 64), text: 'Gandhabbas are the musicians of heaven. They sit in open pavilions on the water, and the whole eastern city was built to listen.' },
  { id: 'dhatarattha', name: 'King Dhatarattha', at: p(B, 0, -9.4), r: 3.2, look: p(B, 0, -14.6, 5.2), text: 'Thao Thatarot, Great King of the East. He carries a lute instead of a weapon and leads the gandhabbas.' },
  { id: 'meru', name: 'Road round Meru', at: m(0, ROAD.r, ROAD.y), r: 3.6, look: [0, 84, MERU.z], text: 'The mountain at the centre of the world. Four bridges reach it, one from every city, and a stair winds up to the summit, where the next heaven begins.' },
  { id: 'heart', name: 'Heart of Meru', at: m(0.055, HEART.r + 6, HEART.y), r: 2.6, look: m(0.09, HEART.r + 10, HEART.y + 3), text: 'Two crystal lotuses burn here without a flame. From this terrace the golden stair winds twice round the mountain, up to the throne hall on the summit.' },
  { id: 'humangate', name: 'Enter the Human World', thai: 'เข้าสู่โลกมนุษย์', go: 'plaza', near: 3.4, land: [...m(0, HEART.r + 1, HEART.y), Math.PI], at: m(0, HEART.r - 5.4, HEART.y), r: 5.6, look: m(0, HEART.r - 10.6, HEART.y + 4), text: 'The golden gate down to the human world.' },
  { id: 'landing', name: 'Winding stair', at: m(RESTS[8].t, wayR(RESTS[8].t), RESTS[8].y), r: 3.4, look: m(RESTS[8].t, 90, RESTS[8].y + 2), text: 'You are half way up. The devas of the mountain live here in their white mansions, and the streams run under your feet to the clouds.' },
  { id: 'skygate', name: 'Enter Tavatimsa Heaven', thai: 'เข้าสู่สวรรค์ชั้นดาวดึงส์', go: 2, near: 3.7, land: [...m(0, 14.6, TOP.y), Math.PI], at: m(0, 0, TOP.y), r: 8.5, look: m(0, 0, TOP.y + 3.6), text: 'The throne hall on the summit of Mount Meru opens to the second heaven.' },
  { id: 'nagapool', name: 'Pool of the white nagas', at: low(W, -11.4, 66), r: 3.2, look: low(W, -36, 64), text: 'The nagas of the western city are as white as shell. They sleep under the lotus and rise when somebody comes to look.' },
  { id: 'fountain', name: 'Fragrant lotus pool', at: p(W, 0, 31.2), r: 2.8, look: p(W, 0, 25.4, 2.4), text: 'Water maidens pour perfumed water around a lotus that never closes. A pearl rests in the open shell beside it.' },
  { id: 'virupakkha', name: 'King Virupakkha', at: p(W, 0, -6.4), r: 3.6, look: p(W, 0, -14.6, 5.2), text: 'Thao Wirupak, Great King of the West and lord of the nagas. He holds a trident, and nagas coil around the columns of his hall.' },
  { id: 'mango', name: 'Golden mango grove', at: low(E, -11.4, 66), r: 3.2, look: low(E, -30, 62), text: 'The mangoes of the northern city ripen into gold. Nobody has to pick them. They fall when a guest is hungry.' },
  { id: 'yaksha', name: 'Yaksha guards', at: p(E, -5.4, 23.4), r: 3, look: p(E, -9.6, 19.6, 5), text: 'Yakshas are fierce to look at and faithful to their king. They lean on their clubs day and night in front of the emerald hall.' },
  { id: 'vessavana', name: 'King Vessavana', at: p(E, 0, -6.4), r: 3.6, look: p(E, 0, -14.6, 5.2), text: 'Thao Wessuwan, Great King of the North and chief of the four. He is the lord of wealth and lifts a jewelled vessel that is never empty.' },
];

const A = (name, o) => ({ name, exp: 1, inside: 0, water: 0.5, wind: 0.5, music: 0.55, echo: 0.25, lamp: 1, ...o }), H = (name, o) => A(name, { inside: 0.72, echo: 0.9, water: 0.15, wind: 0.15, music: 0.85, exp: 0.94, ...o });
export const AREAS = {
  quay: A('Lotus Quay', { wind: 0.35 }), hub: A('Golden Gate', { wind: 0.6 }), bridge: A('Sky Bridge', { wind: 0.85 }), meru: A('Mount Meru', { water: 0.95, wind: 0.7 }), heart: A('Heart of Meru', { water: 0.6, wind: 0.85, music: 0.7 }), stair: A('Winding Stair of Meru', { water: 0.9, wind: 0.85 }), summit: A('Throne Hall of Meru', { water: 0.2, wind: 1, music: 0.85 }),
  red: A('City of the South'), emerald: A('City of the North'), pearl: A('City of the West', { water: 0.9 }), blue: A('City of the East', { music: 0.9 }),
  redHall: H('Hall of King Virulhaka'), emeraldHall: H('Hall of King Vessavana'), pearlHall: H('Hall of King Virupakkha', { water: 0.5 }), blueHall: H('Music Hall of King Dhatarattha', { music: 1 }),
};
export function areaAt(x, y, z) {
  for (const c of Object.values(CITY)) { const [u, v] = local(c, x, z); if (Math.abs(u) < 90 && Math.abs(v) < 100 && inside(c.edge, u, v)) return Math.abs(u) < 16.2 && v > -17 && v < 8 ? c.id + 'Hall' : c.id; }
  const r = Math.hypot(x - MERU.x, z - MERU.z); if (r < 21 && y > TOP.y - 4) return 'summit'; if (Math.hypot(x - MERU.x, z - MERU.z - HEART.r) < HEART.R && y < HEART.y + 3 && y > HEART.y - 2) return 'heart'; if (r < 74 && y > HEART.y - 2) return 'stair'; if (r < 101) return 'meru';
  if (Math.hypot(x - HUB.x, z - HUB.z) < HUB.r) return 'hub'; return z > 140 ? 'quay' : 'bridge';
}

// ---------- where a traveller can go from the opening view: names, where to stand on arrival, and simple boxes that catch the mouse
const nearGate = (b, d) => ({ x: b.ax + b.dx * d, y: b.h(d / b.len), z: b.az + b.dz * d, yaw: Math.atan2(b.dx, b.dz), pitch: 0.12 });
const cityGoal = (c, b, name, thai, color) => { const k = c.f < 20 ? -38 : -62, y = c.y; return { id: c.id, name, thai, color, back: 'Back to the city gate', start: nearGate(b, 12), pin: [c.x, y + 58, c.z], hit: { x: c.x, z: c.z, ry: c.ry, boxes: [[[-80, c.f - 12, -56], [80, c.f + 11, 94]], [[-44, y, -34], [44, y + 26, 30]], [[-12, y, -24], [12, y + 56, 10]], [[c.m * k - 40, y + 8, -116], [c.m * k + 40, y + 88, -74]]] } }; };
const front = BRIDGES[1];
export const GOALS = [
  { ...cityGoal(R, BRIDGES[2], 'City of the South', 'เมืองท้าววิรุฬหก', '#ff4a4a'), world: 'south', about: 'The red city of King Virulhaka, Great King of the South, with ruby roofs, golden palaces, a great arched gate, lotus waters, and islands of scarlet trees.', aboutThai: 'เป็นเมืองสีแดงของท้าววิรุฬหก มหาราชผู้รักษาทิศใต้ มีวิมานทองหลังคาแดง ประตูทองบานใหญ่ สระบัว และหมู่เกาะที่เต็มไปด้วยต้นไม้ดอกสีแดง' }, { ...cityGoal(W, BRIDGES[6], 'City of the West', 'เมืองท้าววิรูปักษ์', '#f4f7ff'), world: 'west', about: 'The white city of King Virupakkha, Great King of the West, with palaces of silver and white marble, a lotus plaza guarded by two giants, turquoise water, and white blossom.', aboutThai: 'เป็นเมืองสีขาวของท้าววิรูปักษ์ มหาราชผู้รักษาทิศตะวันตก มีวิมานเงินและหินอ่อนขาว ลานบัวที่มียักษ์สองตนเฝ้าอยู่ ผืนน้ำสีเทอร์ควอยซ์ และต้นไม้ดอกสีขาว' },
  { id: 'meru', name: 'Mount Meru', thai: 'เขาพระสุเมรุ', color: '#ffc34d', back: 'Back to the foot of Meru', start: { x: 0, y: ROAD.y, z: PORCH.foot.z + 0.6, yaw: 0, pitch: 0.24 }, pin: [0, 196, MERU.z + 8], hit: { x: MERU.x, z: MERU.z, ry: 0, boxes: [[[-104, 4, -104], [104, 40, 104]], [[-66, 40, -66], [66, 96, 66]], [[-42, 96, -42], [42, 218, 42]]] } },
  cityGoal(E, BRIDGES[7], 'City of the North', 'เมืองท้าวเวสสุวรรณ', '#39d08c'), cityGoal(B, BRIDGES[3], 'City of the East', 'เมืองท้าวธตรฐ', '#5f8dff'),
];
