// The lotus quay in front, the golden gate in the middle, the bridges, and the cloud cities far away.
import * as THREE from 'three';
import { box, loft, lathe, rectPoly, circlePoly } from '../../core/geo.js';
import { rail, arcade, crown } from '../thai.js';
import { lotusLamp, urn, decal } from '../palace.js';
import { archBridge } from '../bridge.js';
import { disk, island, lotusFlower, pad, bush, whiteCol } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { post, wall } from '../../core/map.js';
import { rng } from '../../core/util.js';
import { QUAY, PLAZA, HUB, CAUSE, BRIDGES, MAP, PORCH, SEA } from './layout.js';
import { roundPavilion } from './pavilion.js';
import { SKIN } from './skins.js';
import { TAU, pedestal, crenel } from './parts.js';
import { goldGate } from './monuments.js';
import { serpent, F } from './figures.js';

export const FAR = [[-330, 66, -400, 20], [-250, 92, -470, 22], [-90, 60, -430, 17], [-150, 104, -500, 15], [110, 62, -420, 18], [180, 100, -490, 16], [270, 84, -450, 22], [350, 70, -380, 20], [-380, 50, -250, 18], [385, 52, -240, 18], [40, 78, -520, 20], [-30, 58, -350, 11], [70, 54, -330, 11]];
const dirTo = (x, z, a, b) => Math.atan2(a - x, b - z);
export function buildGrounds(c) {
  const R = rng(41); quay(c, R); hub(c, R); porches(c);
  for (const [k, b] of BRIDGES.entries()) {
    c.zone = 'bridge'; const seg = Math.max(2, Math.round(b.len / 12)) * 2; archBridge(c, b, b.h, { n: 40, gems: Math.round(b.len / 5), flowers: Math.round(b.len / 11), posts: Array.from({ length: seg + 1 }, (_, i) => i / seg), s: 1.5 });
    // a viaduct of tall arches rising out of the clouds carries the deck
    const ya = b.h(0), yb = b.h(1), L = b.len - 1, n = Math.max(2, Math.round(L / 12)), a = Math.atan2(-b.dz, b.dx), mid = 0.5; c.at(b.ax + b.dx * b.len * mid, (ya + yb) / 2 - 1.25, b.az + b.dz * b.len * mid, a, 1, () => c.mat(new THREE.Matrix4().set(1, 0, 0, 0, (yb - ya) / b.len, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), () => { arcade(c, L, (ya + yb) / 2 + 5, n, 2 * b.w - 1.6, 'wallStone'); for (let i = 1; i < n; i++) for (const s of [-1, 1]) { c.add('goldPlain', loft(rectPoly(1.0, 0.5), [[0.1, -13], [0, -12.4], [0, -1.4], [0.2, -0.9], [0.2, -0.3]], { mode: 'offset', top: true }), -L / 2 + (i * L) / n, 0, s * (b.w - 0.7)); } }));
    const f = MAP.frame(b.ax, 0, b.az, a), m = Math.ceil(b.len / 2); for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const y0 = Math.min(b.h(i / m), b.h((i + 1) / m)), y1 = Math.max(b.h(i / m), b.h((i + 1) / m)); f.wall((i / m) * b.len, ((i + 1) / m) * b.len, s > 0 ? b.w - 0.5 : -b.w, s > 0 ? b.w : -b.w + 0.5, y0 - 1.5, y1 + 2); }
    // visitors on the way
    if (k < 2) { c.zone = 'folk'; for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.1 + R() * 0.03, v = (i % 2 ? 1 : -1) * (1.7 + R() * 1.2), x = b.ax - b.dz * v, z = b.az + b.dz * b.len * u, y = b.h(u); c.at(x, y, z, i % 3 === 0 ? 0.2 : Math.PI + 0.2, 1.12, () => F.standing(c, ['silk', 'silkRose', 'silkBlue'][i % 3])); post(x, z, 0.45, y - 1, y + 2); } }
  }
  c.zone = 'far'; c.wear(SKIN.gold, () => FAR.forEach(([x, y, z, r], i) => island(c, x, y, z, r, 70 + i, R)));
}
function quay(c, R) {
  const y = QUAY, X0 = 74, Z0 = 139, Z1 = 192; c.zone = 'quay';
  // the great platform; both sides are lotus water level with the paving
  c.add('marble', loft(rectPoly(2 * X0, Z1 - Z0), [[0, -4], [0, y - 3], [0.3, y - 2.6], [0.3, y - 1.9], [0, y - 1.6], [0, y - 0.6]], { mode: 'offset', top: true }), 0, 0, (Z0 + Z1) / 2); c.add('gold', loft(rectPoly(2 * X0, Z1 - Z0), [[0.02, y - 1.5], [0.2, y - 1.3], [0.2, y - 0.9], [0.04, y - 0.7]], { mode: 'offset' }), 0, 0, (Z0 + Z1) / 2);
  for (const s of [-1, 1]) c.add('pond', loft(rectPoly(X0 - 8, Z1 - Z0 - 2), [[0, y - 0.36], [0, y - 0.35]], { mode: 'offset', top: true }), s * (X0 + 6) / 2, 0, (Z0 + Z1) / 2);
  const gaps = [[Math.PI, 0.31], [0, 0.42]]; disk(c, PLAZA.x, PLAZA.z, PLAZA.r, y, { gaps, posts: 30, lamp: 3, carved: 1.25 }); ringPosts(PLAZA, PLAZA.r - 0.45, gaps, y);
  c.zone = 'lakedeco'; decal(c, 'medalGate', 0, y + 0.014, PLAZA.z, 25, 25); c.zone = 'quay';
  const L = CAUSE.z1 - CAUSE.z0, w = CAUSE.w * 2, mid = (CAUSE.z0 + CAUSE.z1) / 2; c.add('floor', loft(rectPoly(w, L), [[0.1, y - 0.9], [0.1, y]], { mode: 'offset', top: true }), 0, 0, mid); for (const s of [-1, 1]) { void s; }  
  // golden balustrade along the edge, with tall crystal lotus lamps
  for (const s of [-1, 1]) { c.at(s * (X0 + 8) / 2, y - 0.5, Z0 + 0.5, Math.PI, 1, () => crenel(c, X0 - 8, { gap: 1.4, post: 5 })); c.at(s * (X0 - 0.5), y - 0.5, (Z0 + Z1) / 2, s * Math.PI / 2, 1, () => crenel(c, Z1 - Z0, { gap: 1.4, post: 5 })); for (const [x, z, k] of [[26, 140.5, 2.6], [46, 140.5, 2.6], [66, 140.5, 2.6], [20.5, 168, 1.9], [31, 150, 1.7]]) { c.at(s * x, y - 0.4, z, 0, 1, () => { c.wear(SKIN.gold, () => c.wear({ marble: 'goldBig' }, () => pedestal(c, 1.9 * k * 0.5, 1.5))); lotusLamp(c, 0, 1.5, 0, k * 0.72); }); } }
  // two golden nagas with emerald scales guard the way to the gate
  for (const s of [-1, 1]) { const x = s * 12.4, z = 143.2; c.zone = 'naga'; c.at(x, y - 0.4, z, 0, 1, () => c.wear({ marble: 'goldBig' }, () => pedestal(c, 4.2, 3.4))); post(x, z, 2.9, y - 1, y + 8);
    const b = [[17, 0.6, 3.6], [14.6, 1.6, 3.0], [12, 0.9, 2.2], [9.2, 1.7, 1.4], [6.4, 1.1, 0.7], [3.6, 3.0, 0.1], [1.2, 4.3, 0], [-0.3, 5.2, 0.4], [-0.7, 6.7, 0.5], [0.1, 8.2, 0.2], [0.9, 9.7, 0.2], [0.6, 11.2, 0.8], [-0.4, 12.0, 1.6]].map(([p, q, r]) => [s * p, q, r]);
    c.at(x, y - 0.4, z, 0, 1, () => { serpent(c, b, 1.25, 'naga', 1); c.at(b[12][0], b[12][1] - 0.1, b[12][2] - 0.1, -s * 0.55, 3.0, () => F.nagaHead(c)); }); }
  // lotus, plumeria and pink blossom on both sides
  c.zone = 'lotus'; for (const s of [-1, 1]) { const Pd = []; for (let k = 0, t = 0; k < 74 && t < 2500; t++) { const x = s * (10 + R() * 62), z = 142 + R() * 47, r = 0.8 + R() * 1.1; if (Math.hypot(x, z - PLAZA.z) < PLAZA.r + r + 0.8 || Math.abs(x) < 8 || Pd.some(([a, b, q]) => Math.hypot(a - x, b - z) < (q + r) * 0.8)) continue; k++; Pd.push([x, z, r]); pad(c, x, y - 0.33, z, r, R); if (k % 5 < 3) lotusFlower(c, x + r * 0.6, y - 0.36, z + r * 0.7, 2.0 + R() * 1.7, R, 0.3 + R() * 0.7); } }
  c.zone = 'grove'; for (const s of [-1, 1]) for (const [x, z, k, kind] of [[62, 162, 3.3, 'bloomWhite'], [50, 178, 2.7, 'bloomWhite'], [69, 147, 2.4, 'pink'], [40, 186, 2.2, 'pink'], [70, 182, 2.6, 'pink']]) { c.add('marble', loft(circlePoly(3.1, 20), [[1.05, -1], [1.05, 0.3], [0.94, 0.3]]), s * x, y - 0.4, z); c.add('grass', whiteCol(loft(circlePoly(3.0, 18), [[1, 0.1], [0.9, 0.4]], { top: true })), s * x, y - 0.4, z); gardenTree(c, s * x, y, z, k, R, kind, { rootR: 1, style: kind === 'pink' ? 'mid' : 'wide' }); for (let q = 0; q < 5; q++) bush(c, s * x + Math.cos(q * 1.3) * 2.3, y - 0.1, z + Math.sin(q * 1.3) * 2.3, 0.9 + R() * 0.6, R, 'pink'); }
  c.zone = 'folk'; for (const [x, z, a, m] of [[-9.6, 163, 2.5, 'silk'], [-5.4, 150.6, 2.9, 'silkRose'], [-7.0, 149.8, 3.3, 'silk'], [10.4, 152, -2.7, 'silkBlue'], [-11.8, 156, 2.2, 'silkRose'], [11.6, 164, -2.2, 'silk']]) { c.at(x, y, z, a, 1.12, () => F.standing(c, m)); post(x, z, 0.5, y - 1, y + 2); }
  c.zone = 'quay'; for (const a of [0.95, -0.95, 2.35, -2.35]) { const x = Math.sin(a) * 14.2, z = PLAZA.z + Math.cos(a) * 14.2; urn(c, x, y, z, 1.4, R); post(x, z, 1.0, y - 1, y + 4); }
}
// The round pavilions: one over the first steps on the quay, one on a golden tower where the front bridge reaches Mount Meru
function porches(c) {
  for (const [id, { x, z, R, y }] of Object.entries(PORCH)) { c.zone = id === 'quay' ? 'quay' : 'gate'; const r = R + 1.7; c.add('marble', loft(circlePoly(r, 60), [[1.02, y - 1.6], [1.02, y - 0.5], [1.05, y - 0.35]]), x, 0, z); c.add('goldPlain', loft(circlePoly(r, 60), [[1.05, y - 0.35], [1.06, y - 0.22], [1.02, y - 0.12]]), x, 0, z); c.add('floor', loft(circlePoly(r, 60), [[1.02, y - 0.12], [1.0, y + 0.004]], { top: true }), x, 0, z);
    if (id !== 'quay') { c.add('goldBig', loft(circlePoly(r, 48), [[0.9, SEA - 8], [0.8, y - 9], [0.82, y - 4], [1.0, y - 2.2], [1.02, y - 1.5]]), x, 0, z); }
    roundPavilion(c, x, y, z, { R, h: id === 'quay' ? 7.4 : 6.8 }); const gaps = [[0, 4.6 / r], [Math.PI, 5.2 / r]], n = 30; for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU; if (gaps.some(([g, w]) => Math.abs(((a - g + Math.PI * 3) % TAU) - Math.PI) < w)) continue; const L = (TAU * (r - 0.3)) / n; c.at(x + Math.sin(a) * (r - 0.3), y, z + Math.cos(a) * (r - 0.3), a, 1, () => crenel(c, L, { gap: 0.9, post: 0 })); }
    ringPosts({ x, z }, r - 0.35, gaps, y); }
}
function hub(c, R) { // the golden gate stands on its own tower in the clouds; four bridges meet behind it
  const y = QUAY, { x, z, r } = HUB; c.zone = 'gate'; const gaps = BRIDGES.slice(0, 4).map((b) => { const near = Math.hypot(b.ax - x, b.az - z) < r + 1 ? [b.ax, b.az] : [b.bx, b.bz]; return [dirTo(x, z, ...near), (b.w + 0.5) / r]; });
  disk(c, x, z, r, y, { gaps, posts: 34, lamp: 3, carved: 1.1 }); ringPosts(HUB, r - 0.45, gaps, y); decal(c, 'medalGate', x, y + 0.014, z - 1, 14, 14);
  c.add('goldBig', loft(circlePoly(r * 0.97, 40), [[1.1, -4], [1.1, 1], [1, 2], [1, y - 3.4], [1.08, y - 2.4], [1.08, y - 1.8]]), x, 0, z); for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; c.at(x + Math.sin(a) * r * 0.98, 0, z + Math.cos(a) * r * 0.98, a, 1, () => { c.add('gold', box(0.7, y - 3, 0.6), 0, 0, 0); }); }
  c.wear(SKIN.gold, () => {
    c.at(x, y, z + 6.6, 0, 1, () => goldGate(c, { a: 4.7, wings: false })); for (const s of [-1, 1]) for (const u of [5.3, 6.3, 7.3]) post(x + s * u, z + 6.6, 1.2, y - 1, y + 10);
    // side towers, each on its own pillar
    for (const s of [-1, 1]) for (const [u, dz, q, h, sp] of [[14.6, 5.6, 1.9, 7.6, 11], [19.4, 3.4, 1.6, 4.2, 10], [23.4, 0.6, 1.4, 1.4, 9], [15.4, -7.4, 1.5, 3.6, 10]]) c.at(x + s * u, y, z + dz, 0, 1, () => {
      c.add('goldBig', loft(rectPoly(q * 2, q * 2), [[0.6, -y - 4], [0.6, -y + 2], [0.1, -y + 3], [0.1, -1.4], [0.5, -0.8], [0.5, -0.2], [0, 0.3], [0, h - 0.6], [0.4, h - 0.1], [0.4, h + 0.2]], { mode: 'offset', top: true })); for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k * Math.PI) / 2, 1, () => { c.add('glow', loft([[-0.5, 0], [0.5, 0], [0.5, 1.5], [0, 2.3], [-0.5, 1.5]], [[1, 0], [1, 0.05]], { top: true }), 0, h * 0.25, q + 0.02, 0, [1, 1, 1], Math.PI / 2); c.add('goldPlain', lathe([[0.42, 0], [0.5, 0.06], [0.42, 0.14]], 10), 0, -5, q + 0.12, 0, 1, Math.PI / 2); c.add(['gemRed', 'emerald', 'sapphire', 'aqua'][k], loft(circlePoly(0.42, 7), [[1, 0], [0.6, 0.3]], { top: true }), 0, -5, q + 0.12, 0, 1, Math.PI / 2); }); c.at(0, h + 0.2, 0, 0, 1, () => crown(c, q * 1.25, { H: sp, tiers: 5, lod: 1, seg: 10 })); });
    for (const s of [-1, 1]) { c.at(x + s * 10.6, y - 1.1, z + 6.2, 0, 1, () => { c.add('goldBig', box(6, 3.2, 1.1)); c.at(0, 3.2, 0, 0, 1, () => crenel(c, 6, { gap: 1.2, post: 0 })); }); c.at(x + s * 17, y - 3, z + 4.6, s * 0.43, 1, () => { c.add('goldBig', box(4, 3, 1.1)); c.at(0, 3, 0, 0, 1, () => crenel(c, 4, { gap: 1.2, post: 0 })); }); }
  });
  for (const s of [-1, 1]) for (const [u, v] of [[8.6, -5.6], [9.6, 0.6]]) { lotusLamp(c, x + s * u, y, z + v - (v > 0 ? 5.4 : 0), 1.3); post(x + s * u, z + v - (v > 0 ? 5.4 : 0), 0.85, y - 1, y + 3); }
}
function ringPosts({ x, z }, r, gaps, y) { const n = Math.ceil((TAU * r) / 0.8); for (let k = 0; k < n; k++) { const a = (k / n) * TAU; if (gaps.some(([g, w]) => Math.abs(((a - g + Math.PI * 3) % TAU) - Math.PI) < w - 0.05)) continue; post(x + Math.sin(a) * r, z + Math.cos(a) * r, 0.36, y - 1, y + 3); } }
