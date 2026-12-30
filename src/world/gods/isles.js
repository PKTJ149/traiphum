// What lies behind the eight gates: nothing but cloud, wide and thick, and islands floating in it with crowded white towers on them.
import { fbm } from '../../core/util.js';
import { cloud } from '../trees.js';
import { spireTower, dome, needle, redentPoly } from '../human/parts.js';
import { Geo, box, loft, lathe, sheet, circlePoly } from '../../core/geo.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
// [bearing in degrees from the middle gates (minus is left), distance, height of the ground, radius]
// They hang high enough to see their roots and the cloud below them over the roofs of the gates
const HIGH = [[0, 420, 140, 48], [-20, 620, 208, 38], [23, 560, 172, 34], [-35, 400, 126, 30], [39, 440, 164, 40], [-52, 520, 180, 44], [57, 400, 120, 28], [66, 640, 240, 38], [-70, 380, 132, 32], [-85, 560, 204, 42], [85, 460, 168, 38], [-106, 420, 146, 36], [108, 430, 152, 36], [-130, 520, 170, 40], [132, 500, 160, 40],
  [-9, 900, 268, 32], [12, 920, 306, 30], [31, 880, 300, 30], [-43, 920, 320, 34], [-28, 900, 176, 30], [48, 900, 214, 32], [-61, 880, 262, 32], [76, 900, 170, 34], [-96, 860, 250, 34], [98, 860, 260, 34]];
// one low island behind every gate, to be seen through its door
const LOW = [-90, -64.3, -38.6, -12.9, 12.9, 38.6, 64.3, 90].map((b, i) => [b + [1.6, -1.6, 1.4, -1.6, 1.8, -1.4, 0.8, -1.6][i], 276 + ((i * 37) % 26), 17 + ((i * 7) % 9), 25 + ((i * 5) % 7)]);
export const ISLES = [...HIGH, ...LOW].map(([b, r, y, R], i) => ({ x: Math.sin(b * RAD) * r, y, z: -Math.cos(b * RAD) * r, R, b, r, i, low: i >= HIGH.length }));

// A slim tower of few pieces: most of a crowded city is made of these, the rich ones stand between them
const memo = new Map(), keep = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
function slim(c, r, H) {
  const P = redentPoly(1, 0.62, 0.84); let y = 0, q = r; for (const f of [0.5, 0.3, 0.2]) { const h = H * f; c.add('hTowerP', loft(P, [[q, 0], [q, h]], { top: true }), 0, y, 0); c.add('hTrim', loft(P, [[q, 0], [q * 1.08, 0.4], [q * 1.08, 1.2], [q * 0.8, 1.25]]), 0, y + h - 0.7, 0); y += h; q *= 0.72; }
  c.add('hTrim', loft(P, [[q * 1.1, 0], [q * 0.25, H * 0.13]]), 0, y, 0); c.at(0, y + H * 0.1, 0, 0, 1, () => needle(c, +(q * 0.34).toFixed(1), +(H * 0.3).toFixed(0), 'gGold', 5));
}
// The body of an island: a flat green top and a root of rock that hangs down in ribs and ends in a few points
function rock(c, R, seed) {
  const D = R * 1.3, rim = (a) => R * (0.9 + 0.2 * fbm(Math.sin(a) * 1.6 + 9 + seed, Math.cos(a) * 1.6 + 9, 1e6, 3, seed + 2));
  const at = (a, v) => { const n = fbm(Math.sin(a) * 2.6 + 9, Math.cos(a) * 2.6 + v * 2.2 + seed * 3, 1e6, 5, seed + 5), rib = 1 - Math.abs(Math.sin(a * 4 + seed + n * 5)), ledge = 0.05 * Math.sin(v * 21 + n * 9), w = Math.pow(1 - v, 0.86) * (0.72 + 0.62 * (n - 0.2) + 0.2 * rib * v + ledge) + 0.02 * (1 - v), k = Math.min(1, v * 9); const q = rim(a) * (1 - k) + rim(a) * w * k * 1.08; return [Math.sin(a) * q, -v * D * (0.72 + 0.5 * n + 0.25 * rib * v), Math.cos(a) * q]; };
  c.add('gCliff', sheet((u, v) => at(u * TAU, 1 - v), 72, 30, { uv: (u, v) => [u * R * 0.4, v * D * 0.12] }));
  c.add('gCliff', sheet((u, v) => { const a = u * TAU, q = rim(a) * v; return [Math.sin(a) * q, 1.6 * (1 - v * v), Math.cos(a) * q]; }, 36, 5, { up: [0, 1, 0], uv: (u, v) => [u * R * 0.4, v * 4] })); return rim;
}
export function isles(c, Q) {
  c.zone = 'gfar'; for (const I of ISLES) c.at(I.x, I.y, I.z, 0, 1, () => {
    const rim = rock(c, I.R, I.i + 1), far = I.r > 650, face = -I.b * RAD, spots = [];
    for (let k = 0, n = Math.round(I.R * (far ? 0.34 : 0.62)); k < n; k++) { const a = Q() * TAU, d = 0.92 + Q() * 0.16; cloud(c, Q() < 0.14 ? 'pink' : 'leaf', Math.sin(a) * rim(a) * d, d > 1 ? -3 - Q() * 5 : 1.4, Math.cos(a) * rim(a) * d, 3 + Q() * 3.4, 2.4 + Q() * 3, 16, 1.4, Q, [0.7, 0.84, 0.72]); } // green on the brow, some of it hanging over
    if (!I.i) { c.at(0, 1, 0, 0, 1, () => { spireTower(c, 13, 128, 'hTowerP', { tiers: 5, light: 'hTrimP', fin: 'gGold' }); for (const s of [-1, 1]) for (const [x, r, H] of [[21, 7.5, 92], [35, 5.5, 66]]) c.at(s * x, 0, 3, 0, 1, () => spireTower(c, r, H, 'hTowerP', { tiers: 4, light: 'hTrimP', fin: 'gGold' })); }); for (const x of [-35, -21, 0, 21, 35]) spots.push([x, 2, x ? 9 : 15]); } // the great palace, in the middle between the gates of India and Thailand
    const N = Math.round(I.R * (far ? 0.44 : I.low ? 0.46 : 0.62)), top = I.low ? 46 : I.i ? 48 + I.R * 0.5 : 54;
    for (let k = 0, t = 0; k < N && t < 900; t++) { const a = Q() * TAU, d = Math.sqrt(Q()) * 0.8, r = (k < N * 0.3 ? 4.6 : 3) + Q() * 2, x = Math.sin(a) * d * rim(a), z = Math.cos(a) * d * rim(a); if (spots.some(([X, Z, e]) => Math.hypot(X - x, Z - z) < (e + r) * 0.96)) continue; spots.push([x, z, r]); k++;
      const H = top * (1.12 - 0.72 * d) * (0.66 + Q() * 0.5); c.at(x, 0.6, z, face + (Q() < 0.5 ? 0 : 0.785), 1, () => { const q = Q(); if (q < 0.2 && !far) spireTower(c, r, H * 1.15, 'hTowerP', { tiers: 3, light: 'hTrimP', fin: 'gGold' }); else if (q < 0.32) { c.add('hTowerP', loft(circlePoly(r, 16), [[1, -1], [1, H * 0.4]], { top: true })); c.at(0, H * 0.4, 0, 0, 1, () => dome(c, +(r * 0.94).toFixed(1), { mat: Q() < 0.5 ? 'gMarble' : 'gGold', ribs: 0, seg: 18, tip: r * 1.6 })); } else slim(c, r * 0.94, H); }); }
    // low houses fill the ground between the towers
    for (let k = 0; k < N * 1.6; k++) { const a = Q() * TAU, d = Math.sqrt(Q()) * 0.88, w = 2.4 + Q() * 3; c.add('hTowerP', loft(redentPoly(w, 0.7, 0.86), [[1, 0], [1, 5 + Q() * 11]], { top: true }), Math.sin(a) * d * rim(a), 0.4, Math.cos(a) * d * rim(a), face); }
  });
}
// Heaps of cloud: a wide low sea all round, banks that rise behind the gates, and towers of cloud standing between the islands
export function heaps(add, R) {
  const heap = (b, r, y, h, w, s, n) => { for (let k = 0; k < n; k++) { const t = k / (n - 1), q = (1 - t * 0.75) * w, a = Math.PI - (b * Math.PI) / 180; add(Math.sin(a) * r + (R() - 0.5) * q * 1.8, y + t * h, Math.cos(a) * r + (R() - 0.5) * q, s * (1 - t * 0.45) * (0.85 + R() * 0.3), 1, 0.4); } }; // a tower of cloud: broad below, billowing up
  for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU + R() * 0.1, r = 720 + R() * 160; add(Math.sin(a) * r, 10 + R() * 60, Math.cos(a) * r, 140 + R() * 80, 1, 1); }
  for (let k = 0; k < 44; k++) { const a = Math.PI + (R() - 0.5) * 5, r = 330 + R() * 260; add(Math.sin(a) * r, -10 + R() * 30, Math.cos(a) * r, 56 + R() * 56, 1, 0.7); }
  for (let k = 0; k < 44; k++) { const a = Math.PI + (R() - 0.5) * 3.9, r = 200 + R() * 46; add(Math.sin(a) * r, -14 + R() * 10, Math.cos(a) * r, 22 + R() * 16, 0.92, 0.5); }
  for (let k = 0; k < 56; k++) { const a = R() * TAU, r = 215 + R() * 330, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < 0 && r < 300) continue; if (Math.abs(x) < 90 && z > 0) continue; add(x, -8 + R() * 7, z, 34 + R() * 44, 0.9, 0.7); } // soft heaps lying on the sea to both sides of the stair
  for (const [b, r, h] of [[-77, 290, 84], [-51, 280, 72], [-27, 300, 96], [1, 300, 84], [26, 290, 74], [50, 300, 98], [78, 285, 80], [-100, 300, 80], [102, 300, 86]]) heap(b, r, 6, h, 74, 52, 8); // banks right behind the gates, seen in the gaps between them and over their roofs
  for (const [b, r, h] of [[-9, 640, 180], [12, 660, 150], [-40, 640, 170], [30, 680, 210], [-62, 660, 190], [50, 640, 150], [74, 620, 200], [-96, 640, 190], [98, 620, 160], [-122, 640, 180], [122, 640, 180], [150, 640, 130], [-150, 640, 150]]) heap(b, r, 20, h, 120, 112, 7);
  for (const I of ISLES) for (let k = 0; k < (I.low ? 2 : 3); k++) add(I.x + (R() - 0.5) * I.R * 2, I.y - I.R * (1.1 + R() * 0.5), I.z + (R() - 0.3) * I.R, I.R * (0.7 + R() * 0.4), 0.9, 0.5); // each island rests on a little cloud of its own
}
