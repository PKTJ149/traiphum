// Mount Meru: green rocky foothills, a cluster of golden crags with temples on their tops, waterfalls everywhere, and the shining summit.
import { Geo, box, loft, lathe, tube, sheet, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { gable, crown, stairs } from '../thai.js';
import { bush } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { decal, petalGeo, lotusLamp } from '../palace.js';
import { post, wall } from '../../core/map.js';
import { fbm, rng, lerp, clamp, smooth } from '../../core/util.js';
import { MERU, ROAD, STAIR, HEART, CRAGS, ROADFALLS, height, ring, turn, TAU } from './terrain.js';
import { GATES, MAP } from './layout.js';
import { crenel, fortWall, shaft, pedestal, flower } from './parts.js';
import { SKIN } from './skins.js';
import { DRESS } from '../west/skins.js';
import { goldGate } from './monuments.js';
import { F } from './figures.js';
import { skyGate } from './skygate.js';

const { x: X, z: Z } = MERU;
export function buildMeru(c) {
  const R = rng(77); c.zone = 'meru'; hills(c); for (const [k, t] of CRAGS.entries()) crag(c, t, k);
  road(c, R); greens(c, R); c.zone = 'meru'; c.wear(SKIN.gold, () => temples(c, R)); skyGate(c, heart);
}
// ---------- natural rock
function hills(c) { // one sheet of rock wrapped round the mountain, coloured by how steep it is
  const na = 460, RR = []; for (let r = 20; r < 82; r += 1.15) RR.push(r); for (let r = 82; r < 98; r += 0.7) RR.push(r); for (let r = 98; r <= 162; r += 1.4) RR.push(r);
  const nr = RR.length, g = new Geo(), col = na + 1, P = [], L = new Float32Array(col * nr); // heights once, then slopes and texture lengths from the neighbours
  for (let j = 0; j < nr; j++) for (let i = 0; i < col; i++) { const [x, z] = ring((i % na) / na * TAU, RR[j]); P.push([x, height(x, z), z]); if (j) { const p = P[(j - 1) * col + i], q = P[j * col + i]; L[j * col + i] = L[(j - 1) * col + i] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); } }
  for (let j = 0; j < nr; j++) for (let i = 0; i < col; i++) { const p = P[j * col + i], a = P[j * col + ((i + 1) % na)], b = P[j * col + ((i + na - 1) % na)], d = P[Math.min(nr - 1, j + 1) * col + i], e = P[Math.max(0, j - 1) * col + i], u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [d[0] - e[0], d[1] - e[1], d[2] - e[2]], n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = (Math.hypot(...n) || 1) * (n[1] < 0 ? -1 : 1); g.vert(...p, n[0] / l, n[1] / l, n[2] / l, (i / na) * 84, L[j * col + i] / 6); }
  for (let j = 0; j + 1 < nr; j++) for (let i = 0; i < na; i++) { const a = j * col + i, b = a + col; g.i.push(a, b, b + 1, a, b + 1, a + 1); }
  g.c = []; for (let k = 0; k < g.p.length; k += 3) { const x = g.p[k], y = g.p[k + 1], z = g.p[k + 2], n = fbm(x / 9 + 40, z / 9 + 40, 1e6, 3, 3), m = clamp(smooth(0.5, 0.78, g.n[k + 1] + (n - 0.5) * 0.5), 0, 1), w = 0.72 + 0.5 * n; g.c.push(lerp(w * 1.0, 0.34, m), lerp(w * 0.98, 0.56 + n * 0.2, m), lerp(w * 1.02, 0.18, m)); }
  c.add('rockWild', g);
}
function crag(c, t, k) { // a tall buttress with vertical ribs; cut back where water falls
  const { x, z, rho, h, cuts } = t, y0 = 26, nu = 52, nv = 26, H = h - y0;
  const f = (u, v) => {
    const a = u * TAU, cx = Math.sin(a), cz = Math.cos(a), top = v > 0.84, w = top ? 1 : v / 0.84, y = y0 + H * w;
    const rib = Math.pow(1 - Math.abs(fbm(cx * 2.1 + k * 5 + 9, cz * 2.1 + y * 0.018 + 9, 1e6, 3, k) * 2 - 1), 1.6), led = fbm(cx * 1.2 + k + 9, y * 0.16 + cz + 9, 1e6, 3, k + 7), fine = fbm(cx * rho * 0.6 + 40, y * 0.5 + cz * rho * 0.6 + 40, 1e6, 3, 4);
    let r = rho * (1.62 - 0.76 * Math.pow(w, 0.85)) * (0.72 + 0.44 * rib + 0.5 * (led - 0.4)) + (fine - 0.5) * 1.2; const cut = cuts.find(([q, cw]) => turn(a, q) * rho < cw * 0.62); if (cut) r = lerp(rho * 0.84, r, smooth(cut[1] * 0.42, cut[1] * 0.62, turn(a, cut[0]) * rho)) ;
    if (!top) return [cx * r, y, cz * r]; const q = (v - 0.84) / 0.16; return [cx * r * (1 - q), y + Math.sin(q * Math.PI * 0.5) * 0.7, cz * r * (1 - q)];
  };
  const g = sheet(f, nu, nv, { uv: (u, v) => [(u * rho * 6.3) / 6, (v * H) / 6] }); let s = 0; for (let i = 0; i < g.p.length; i += 3) s += g.p[i] * g.n[i] + g.p[i + 2] * g.n[i + 2]; if (s < 0) { for (let i = 0; i < g.n.length; i++) g.n[i] *= -1; for (let i = 0; i < g.i.length; i += 3) { const q = g.i[i + 1]; g.i[i + 1] = g.i[i + 2]; g.i[i + 2] = q; } }
  const gold = h > 47; g.c = []; for (let i = 0; i < g.p.length; i += 3) { const n = fbm(g.p[i] * 0.3 + 30 + k, g.p[i + 1] * 0.2 + g.p[i + 2] * 0.3 + 30, 1e6, 3, 6), m = clamp(smooth(0.35, 0.75, g.n[i + 1]) + smooth(0.62, 0.8, n) * 0.5, 0, 1) * (gold ? 0.75 : 1), w = 0.75 + 0.5 * n; if (gold) g.c.push(lerp(w * 1.7, 0.72, m), lerp(w * 1.5, 0.9, m), lerp(w * 1.2, 0.4, m)); else g.c.push(lerp(w * 1.06, 0.36, m), lerp(w, 0.62, m), lerp(w * 0.94, 0.2, m)); }
  c.add(gold ? 'rockGold' : 'rockWild', g, x, 0, z);
}
function greens(c, R) {
  c.zone = 'merugreen'; const slope = (x, z) => Math.hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2;
  for (let k = 0, t = 0; k < 420 && t < 8000; t++) { const a = R() * TAU, r = 47 + R() * 92, [x, z] = ring(a, r), y = height(x, z); if (y < 6 || slope(x, z) > 1.15 || CRAGS.some((q) => Math.hypot(q.x - x, q.z - z) < q.rho * 1.2) || (Math.abs(x) < 13 && z > Z) || Math.hypot(x - X, z - Z - HEART.r) < HEART.R + 5.5 || (Math.abs(r - ROAD.r) < ROAD.w + 2.2 && Math.abs(turn(a, 0)) < ROAD.a + 0.1) || Object.values(GATES).some((g) => r > 86 && turn(a, g) * r < 7)) continue; k++; if (k % 4 === 0) bush(c, x, y - 0.3, z, 1.2 + R() * 1.2, R, R() < 0.35 ? 'pink' : 'leaf'); else gardenTree(c, x, y - 0.4, z, 1.3 + R() * 1.1, R, R() < 0.14 ? 'pink' : 'leaf', { far: true, style: ['mid', 'tall', 'wide', 'lean', 'giant'][k % 5] }); }
  for (const t of CRAGS) if (t.h < 64) for (let k = 0; k < 3; k++) { const a = R() * TAU; gardenTree(c, t.x + Math.sin(a) * t.rho * 0.45, t.h - 0.2, t.z + Math.cos(a) * t.rho * 0.45, 1.0 + R() * 0.6, R, R() < 0.3 ? 'pink' : 'leaf', { far: true, style: 'wide' }); }
}
// ---------- the road, the stair and the terrace of the heart
function band(c, mat, r0, r1, a0, a1, y, n, uv) { c.add(mat, sheet((u, v) => { const a = lerp(a0, a1, u), r = lerp(r0, r1, v); return [X + Math.sin(a) * r, y, Z + Math.cos(a) * r]; }, n, 1, { up: [0, 1, 0], uv })); }
function road(c, R) {
  const { r, w, y, a: A } = ROAD, N = 58, gates = Object.values(GATES); c.zone = 'meru';
  band(c, 'floor', r - w, r + w, -A, A, y, 150, (u, v) => [u * 2 * A * r, v * 2 * w]); band(c, 'strip', r - 1.2, r + 1.2, -A, A, y + 0.014, 150, (u, v) => [u * 64, v]);
  for (const [q, s] of [[r + w - 0.25, 1], [r - w + 0.25, -1]]) { const n = Math.round((2 * A * q) / 5.6); for (let k = 0; k < n; k++) { // walls and battlements on both sides, open at the bridges and at the stair
    let a = -A + (k / n) * 2 * A, b = a + (2 * A) / n; const g = (s > 0 ? gates : [0]).find((v) => turn((a + b) / 2, v) * q < 4.3 + 2.8), half = 4.3 / q; if (g !== undefined) { if (a < g - half && b > g - half) b = g - half; else if (a < g + half && b > g + half) a = g + half; else continue; }
    const L = (b - a) * q; if (L < 0.5) continue; const m = (a + b) / 2, [x, z] = ring(m, q); c.at(x, y, z, m + (s > 0 ? 0 : Math.PI), 1, () => { crenel(c, L + 0.04, { gap: 1.3, post: 5 }); if (s > 0) c.at(0, 0, 0.35, 0, 1, () => fortWall(c, L + 0.1, 4.2, { bay: 5.6, rows: 1 })); }); const e = Math.ceil(L / 0.8); for (let i = 0; i <= e; i++) { const [px, pz] = ring(lerp(a, b, i / e), q); post(px, pz, 0.5, y - 1, y + 3); } } }
  for (const s of [-1, 1]) for (let q = -w; q <= w; q += 0.8) { const [x, z] = ring(s * (A - 0.012), r + q); post(x, z, 0.5, y - 1, y + 3); } for (const s of [-1, 1]) { const [x, z] = ring(s * (A - 0.012), r); c.at(x, y, z, s * A + Math.PI / 2, 1, () => crenel(c, 2 * w, { gap: 1.3 })); }
  for (let k = 0; k < 15; k++) { const a = -A + 0.12 + (k / 14) * (2 * A - 0.24); if (gates.some((g) => turn(a, g) * r < 7)) continue; const [x, z] = ring(a, r + 3.3); lotusLamp(c, x, y, z, 1.25); post(x, z, 0.8, y - 1, y + 3); }
  for (const f of ROADFALLS) c.at(f.x, y - 3.1, f.z, f.yaw, 1, () => c.add('gold', loft(rectPoly(f.w + 0.8, 1.4), [[0, -0.5], [0.16, -0.3], [0.16, 0]], { mode: 'offset', top: true, bottom: true }), 0, 0, -0.5));
  // a golden gate where every bridge arrives
  c.zone = 'gate'; for (const [id, g] of Object.entries(GATES)) { const [x, z] = ring(g, r + w + 0.6), front = id === 'front', s = front ? 0.92 : 0.78, a = 4.35 / s; c.at(x, y, z, g, s, () => c.wear(front ? {} : DRESS[id], () => goldGate(c, { a, wings: false, gems: front ? undefined : ['gem', 'crystal', 'gem', 'glass'] }))); for (const q of [-1, 1]) for (const u of [a + 0.9, a + 1.9]) post(x + Math.cos(g) * q * u * s, z - Math.sin(g) * q * u * s, 1.0, y - 1, y + 10); }
  // stair and terrace
  c.zone = 'meru'; const rise = STAIR.y - y, run = STAIR.r0 - STAIR.r1, z0 = Z + STAIR.r0; c.at(X, y, z0, 0, 1, () => stairs(c, STAIR.w * 2, rise, run, { cheek: true, lamp: 2 })); const f = MAP.frame(X, y, z0, 0); for (const q of [-1, 1]) for (let k = 0; k < 8; k++) f.wall(q > 0 ? STAIR.w : -STAIR.w - 0.8, q > 0 ? STAIR.w + 0.8 : -STAIR.w, -(run / 8) * (k + 1), -(run / 8) * k + (k ? 0 : 0.4), -1, ((k + 1) / 8) * rise + 1.2);
  const hz = Z + HEART.r, H = HEART.R; c.add('marble', loft(circlePoly(H, 48), [[1.02, HEART.y - 9], [1.02, HEART.y - 0.9], [1.05, HEART.y - 0.7]]), X, 0, hz); c.add('goldPlain', loft(circlePoly(H, 48), [[1.05, HEART.y - 0.7], [1.07, HEART.y - 0.5], [1.03, HEART.y - 0.3]]), X, 0, hz); c.add('floor', loft(circlePoly(H, 48), [[1.03, HEART.y - 0.3], [1.02, HEART.y]], { top: true }), X, 0, hz); decal(c, 'medal', X, HEART.y + 0.015, hz + 8.2, 9, 9);
  c.add('floor', box(STAIR.w * 2 + 1.4, 1.6, STAIR.r1 - HEART.r - H + 1.4), X, HEART.y - 1.608, Z + STAIR.r1 - (STAIR.r1 - HEART.r - H + 1.4) / 2); // the landing that joins the straight stair to the round terrace
  const n = 26; for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU; if (turn(a, 0) * H < 4.6) continue; const L = (TAU * (H - 0.4)) / n; c.at(X + Math.sin(a) * (H - 0.4), HEART.y, hz + Math.cos(a) * (H - 0.4), a, 1, () => crenel(c, L, { gap: 1.2, post: 3 })); for (let i = 0; i < 5; i++) { const b = a + ((i / 5 - 0.5) * TAU) / n; post(X + Math.sin(b) * (H - 0.4), hz + Math.cos(b) * (H - 0.4), 0.5, HEART.y - 1, HEART.y + 3); } }
}
function hut(c, w, d, h, { roof = 1, sp = 0 } = {}) { // small golden temple with lit doors
  c.add('goldBig', loft(rectPoly(w * 1.16, d * 1.16), [[0.2, 0], [0.2, 0.3], [0, 0.5], [0, 0.9], [0.14, 1.05]], { mode: 'offset', top: true })); c.add('goldBig', box(w * 0.84, h, d * 0.84), 0, 1, 0); for (const [z, q] of [[1, 0], [-1, 1]]) c.at(0, 1, z * d * 0.43, q * Math.PI, 1, () => { c.add('glow', loft([[-0.8, 0], [0.8, 0], [0.8, h * 0.5], [0, h * 0.78], [-0.8, h * 0.5]], [[1, 0], [1, 0.05]], { top: true }), 0, 0, 0, 0, [w * 0.18, 1, 1], Math.PI / 2 * 0); });
  for (const x of [-1, -0.4, 0.4, 1]) for (const z of [-1, 1]) c.at(x * w * 0.46, 1, z * d * 0.5, 0, 1, () => c.add('goldPlain', lathe([[0.26, 0], [0.18, 0.2], [0.15, h - 0.6], [0.34, h]], 10))); c.add('gold', loft(rectPoly(w * 1.04, d * 1.1), [[-0.2, h + 0.7], [0.2, h + 1], [0.2, h + 1.3]], { mode: 'offset', top: true }));
  c.at(0, h + 1.3, 0, 0, 1, () => { gable(c, { w: w * 1.2, h: w * 0.62 * roof, z0: -d * 0.66, z1: d * 0.66, n: 2, step: d * 0.1, s: Math.min(1, w * 0.1), lod: 1, soffit: false }); if (sp) c.at(0, w * 0.36, 0, 0, 1, () => crown(c, w * 0.26 * sp, { H: w * 1.9 * sp, tiers: 5, lod: 1, seg: 9 })); });
}
function temples(c, R) {
  const on = (x, y, z, a, s, fn) => c.at(x, y, z, a, s, fn);
  // a temple on every crag, and slender golden pinnacles growing out of the rock around it
  CRAGS.forEach((t, k) => { if (!k) return; const a = Math.atan2(t.x - X, t.z - Z), tall = t.h > 62, w = Math.min(7.4, t.rho * 0.78); if (tall || k % 2) on(t.x, t.h - 0.4, t.z, a, 1, () => hut(c, w, w * 0.8, w * 0.62, { sp: 1 })); else on(t.x, t.h - 0.3, t.z, a, 1, () => { c.add('goldBig', loft(circlePoly(1.9, 12), [[1, -1], [1, 1], [0.8, 1.4]], { top: true })); c.at(0, 1.2, 0, 0, 1, () => crown(c, 1.6, { H: 11, tiers: 5, lod: 1, seg: 9 })); });
    const n = tall ? 5 : 2; for (let q = 0; q < n; q++) { const b = a + (q - (n - 1) / 2) * 0.95 + (R() - 0.5) * 0.4; if (t.cuts.some(([g, cw]) => turn(b, g) * t.rho < cw)) continue; const d = t.rho * 0.92, y = t.h - 5 - R() * (tall ? 16 : 6), s = 0.95 + R() * 0.9; on(t.x + Math.sin(b) * d, y, t.z + Math.cos(b) * d, b, s, () => { c.add('goldBig', loft(rectPoly(1.7, 1.7), [[0, -5], [0, 1.8], [0.24, 2.2], [0.24, 2.5]], { mode: 'offset', top: true })); c.add('glow', loft([[-0.36, 0], [0.36, 0], [0.36, 1], [0, 1.5], [-0.36, 1]], [[1, 0], [1, 0.04]], { top: true }), 0, 0.2, 0.86, 0, 1, Math.PI / 2); c.at(0, 2.5, 0, 0, 1, () => crown(c, 1.25, { H: 8.5, tiers: 4, lod: 1, seg: 8 })); }); } });
  // golden shrines among the foothills
  for (let k = 0, t = 0; k < 26 && t < 900; t++) { const a = (R() * 2 - 1) * 2.6, r = 58 + R() * 19, [x, z] = ring(a, r), y = height(x, z); if (Math.abs(x) < 17 && z > Z || Math.hypot(x - X, z - Z - HEART.r) < HEART.R + 4) continue; if (y < 32 || CRAGS.some((q) => Math.hypot(q.x - x, q.z - z) < q.rho + 3)) continue; k++; on(x, y - 1.2, z, a, 0.8 + R() * 0.45, () => (k % 3 ? (c.add('goldBig', loft(rectPoly(2.1, 2.1), [[0.3, -3], [0.3, 0.5], [0, 0.9], [0, 3], [0.3, 3.4]], { mode: 'offset', top: true })), c.at(0, 3.4, 0, 0, 1, () => crown(c, 1.5, { H: 9.5, tiers: 4, lod: 1, seg: 8 }))) : hut(c, 5.4, 4.4, 3.4, { sp: 1 }))); }
  // the summit palace of light
  c.at(X, CRAGS[0].h - 0.5, Z, 0, 1.06, () => {
    c.add('goldBig', loft(rectPoly(12.4, 12.4), [[0.3, -3], [0.3, 0.5], [0, 0.8], [0, 1.6], [0.3, 1.9]], { mode: 'offset', top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 1.9, 0, q * Math.PI / 2, 1, () => c.at(0, 0, 3.6, 0, 1, () => hut(c, 6.4, 5.4, 4.6, { roof: 1.1 }))); for (const x of [-1, 1]) for (const z of [-1, 1]) c.at(x * 5.2, 1.9, z * 5.2, 0, 1, () => { c.add('goldBig', box(2, 4.4, 2)); c.at(0, 4.4, 0, 0, 1, () => crown(c, 1.5, { H: 11, tiers: 5 })); });
    c.add('goldBig', box(6.2, 9.4, 6.2), 0, 1.9, 0); c.at(0, 11, 0, 0, 1, () => crown(c, 4.6, { H: 27, tiers: 8 })); c.add('lamp', ball(0.5, 12), 0, 38.4, 0);
  });
  // rings of light around the summit
  c.zone = 'halo'; for (const [r, y, t, k] of [[30, 163, 0.3, 0.1], [47, 152, 0.24, -0.07], [38, 158, 0.12, 0.04]]) c.add('ring', tube(Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * TAU; return [X + Math.sin(a) * r, y + Math.sin(a + 0.6) * r * k, Z + Math.cos(a) * r]; }), t, 6));
}
function heart(c) { // the crystal lotus that burns without a flame
  c.at(0, 1.0, 0.2, 0, 1, () => { c.add('gold', lathe([[1.1, 0], [1.15, 0.12], [0.5, 0.4], [0.42, 0.9], [1.0, 1.25], [1.1, 1.4], [0.2, 1.4]], 24)); c.at(0, 1.4, 0, 0, 1.15, () => { for (const [n, L, t, o, m] of [[10, 1.2, 1.05, 0, 'lotusGlow'], [10, 1.15, 0.7, 0.5, 'petalLamp'], [7, 1.0, 0.34, 0, 'lotusGlow']]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.add(m, petalGeo(0.7, L, t, null, null, 3, 5))); }); c.add('lamp', loft(circlePoly(0.34, 6), [[0.05, 1.7], [1, 2.4], [0.8, 3.0], [0.02, 3.8]])); });
}
