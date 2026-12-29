// The palace of King Suyama, after the user's picture: white marble under roofs of glass, with golden gables, trim and spires. It is the same on all four sides.
// One side is drawn, looking to +z, and copied three times: an arcade on the ground, a great stair with two nagas, the first terrace with a front hall,
// a long straight stair on each side of the hall up to the high terrace. Every corner carries a tower, and on the high terrace stands a hall in the shape of a cross under the tallest spire.
// Everything is drawn round the middle of the palace with the court at y = 0.
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, rectPoly, redentPoly, leaf } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { PAL, PZ, COURT, A0, A1, A2, A3, CLIMB, climbY, TOWER, NOOK, FRONT, CROSS, stairHalf, stairY, TAU, TURN } from './layout.js';
import { king } from '../h1/figures.js';
import { standing, kneeling } from '../figures.js';
import { G, S2, lozenge, lantern, archPts, entab, roof, skirt, tower, horn } from '../h6/parts.js';
import { flame, pier, fence as net, shaft, gallery, doorways, pavilion } from '../h4/parts.js';
import { royalNaga } from '../h6/naga.js';
import { MARBLED, GILDED } from './skins.js';

const W = 'yamaMarble', FL = 'yamaFloor', { H, C, SX, B, foot, arcade, lodge } = PAL;
// Solid things of one side: posts [x, z, radius, y0, y1] and upright boxes [x0, x1, z0, z1, y0, y1]. Those of the right half stand on the left as well
const POSTS = [], SLABS = []; let live = false;
const dot = (x, z, r, a, b) => { if (live) POSTS.push([x, z, r, a, b]); }, slab = (...q) => { if (live) SLABS.push(q); };
const keep = (k, fn) => { const L = live ? [] : null; fn(L); for (const [x, z, r] of L || []) dot(x, z, r, PAL.A[k] - 1, PAL.A[k] + 9); }; // for building blocks that hand back their pillars
const mirror = (c, fn) => { for (const s of S2) { live = s > 0; c.at(0, 0, 0, 0, [s, 1, 1], () => fn(s)); } live = false; }, corner = (fn) => { live = true; fn(); live = false; };
const gilt = (c, fn) => c.wear(GILDED, fn); // the ground of a gable is gold too
const fence = (c, a, b, o = {}) => { c.wear(MARBLED, () => net(c, a, b, { h: 1.5, gap: 7.4, w: 1.0, lamp: 1, q: 1.05, tall: 0.45, ...o })); if (Math.abs(a[1] - b[1]) < 0.1) slab(Math.min(a[0], b[0]) - 0.4, Math.max(a[0], b[0]) + 0.4, Math.min(a[2], b[2]) - 0.4, Math.max(a[2], b[2]) + 0.4, a[1] - 1, a[1] + 2.4); };
const along = (a, b, c, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); c.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => fn(L)); };

// Edge of a terrace from a to b: a cornice of marble steps with thin golden lines, and the balustrade on top
function rim(c, a, b, y, { ends = [1, 0], rail = true } = {}) {
  along(a, b, c, (L) => { const band = (m, e, h0, h) => c.add(m, box(L + 2 * e, h, 1.6 + e), 0, y + h0, -0.8 + e / 2); band(W, 0.1, -1.75, 0.5); band(W, 0.6, -1.3, 0.5); band(W, 1.1, -0.84, 0.8); for (const [e, h] of [[0.12, -1.34], [0.62, -0.88], [1.12, -0.86], [1.12, -0.16]]) c.add(G, box(L + 2 * e, 0.13, 0.2), 0, y + h, e - 0.06); for (let k = 0, n = Math.round(L / 3.7); k < n; k++) lozenge(c, k % 2 ? 'lampCut' : 'gemIceBlue', -L / 2 + ((k + 0.5) * L) / n, y - 0.42, 1.14, 0.24, 0.2); });
  if (rail) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 0.35, (b[0] - a[0]) / l * 0.35]; fence(c, [a[0] - n[0], y, a[1] + n[1]], [b[0] - n[0], y, b[1] + n[1]], { ends }); }
}
// One storey: slender pillars and arches from a to b, n bays, and the edge of the terrace above them
function storey(c, k, a, b, n, { lod = 0, rail = true, ends = [1, 0], r = 0.92, q = 1.7, edge = true, lamps = 1 } = {}) {
  const y0 = PAL.A[k], h = PAL.A[k + 1] - y0 - 4.0; c.zone = 'phall'; keep(k, (solid) => gallery(c, a, b, y0, h, n, { r, eh: 2.4, s: 0.9, q, lod, ends, lamps, solid, rise: 0.3 })); if (edge) { c.zone = 'pbase'; rim(c, a, b, PAL.A[k + 1], { rail, ends }); }
}
const floor = (c, x0, x1, z0, z1, y, m = FL) => c.add(m, sheet((u, v) => [lerp(x0, x1, u), y, lerp(z0, z1, v)], 1, 1, { up: [0, 1, 0] }));
const ceiling = (c, x0, x1, z0, z1, y, step = 7.4) => { c.add(W, sheet((u, v) => [lerp(x0, x1, u), y, lerp(z0, z1, v)], 1, 1, { up: [0, -1, 0] })); const n = Math.round((x1 - x0) / step), m = Math.round((z1 - z0) / step); for (let k = 1; k < n; k++) c.add(G, box(0.24, 0.22, z1 - z0), lerp(x0, x1, k / n), y - 0.2, (z0 + z1) / 2); for (let k = 1; k < m; k++) c.add(G, box(x1 - x0, 0.18, 0.24), (x0 + x1) / 2, y - 0.2, lerp(z0, z1, k / m)); };
// A wall with doorways full of light
const glow = (c, k, a, b, n, o = {}) => { const y = PAL.A[k], h = PAL.A[k + 1] - y - 1.8; c.zone = 'phall'; doorways(c, a, b, y, h, n, { solid: null, w: 0.56, lod: 1, ...o }); slab(Math.min(a[0], b[0]) - 0.6, Math.max(a[0], b[0]) + 0.6, Math.min(a[1], b[1]) - 0.6, Math.max(a[1], b[1]) + 0.6, y - 1, y + h); };
const lamp = (c, x, y, z, q) => c.at(x, y, z, 0, 1, () => { c.add(G, lathe([[1.0, 0], [1.0, 0.3], [0.6, 0.6], [0.36, 1.4], [0.8, 2.0], [0.9, 2.4]].map((p) => p.map((v) => v * q)), 10)); flame(c, 0, 2.2 * q, 0, q * 1.1); });
// Chandelier: rings of small flames over a drop of cut glass
const chandelier = (c, x, y, z, q, drop, lod = 0) => c.at(x, y - drop, z, 0, q, () => { c.add(G, box(0.12, (drop / q) + 0.5, 0.12), 0, 0, 0); for (const [r, h, n] of lod ? [[2.2, -1.6, 8]] : [[3.0, -2.4, 14], [2.1, -1.2, 10], [1.2, -0.2, 6]]) { c.add(G, lathe([[r, h], [r + 0.18, h + 0.14], [r, h + 0.28]], lod ? 12 : 28)); for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => { flame(c, 0, h + 0.2, r + 0.05, 0.36, 1); if (!lod) c.add('lampCut', lathe([[0.01, -1.1], [0.17, -0.6], [0.03, 0]], 5), 0, h, r + 0.05); }); } c.add('lampCut', lathe([[0.01, -4.6], [0.62, -3.5], [0.24, -2.4]], 8)); });

// ---------- the storeys of one side
function storeys(c) {
  mirror(c, (s) => { const last = s > 0 ? 1 : 0, end = [1, last], g = H - arcade, t = H - lodge; // the pillar on the very corner is drawn once
    // ground: slender pillars all round, behind them an arcade with doorways full of light
    storey(c, 0, [14, H], [H, H], 18, { ends: end, r: 1.02, q: 2.0 }); glow(c, 0, [14, H - 0.6], [14, g], 1); glow(c, 0, [14, g], [g, g], 16); c.zone = 'phall'; ceiling(c, 14, s > 0 ? H : g, g, H, A1 - 2.2); for (const x of [36, 62, 90, 118]) chandelier(c, x, A1 - 2.2, H - 4, 0.95, 2.0, 1);
    c.zone = 'pbase'; floor(c, 0, SX, C - 3, H + 0.1, A1); floor(c, SX, s > 0 ? H : t, t - 1, H + 0.1, A1); c.add(W, box(14, 1.2, 0.8), 7, A1 - 1.24, H - 0.2);
    // first terrace to the corner terraces: an open gallery round the corner, walls with doorways behind it
    storey(c, 1, [0, C], [SX, C], 10, { rail: false, lod: 1, lamps: 3 }); glow(c, 1, [0, C - 2.6], [SX, C - 2.6], 9); storey(c, 1, [SX, C], [SX, H], 10, { rail: false, ends: [1, 0] }); storey(c, 1, [SX, H], [H, H], 11, { ends: end }); glow(c, 1, [SX + 3, C], [SX + 3, t], 8); glow(c, 1, [SX + 3, t], [t, t], 8); c.zone = 'phall'; ceiling(c, SX, s > 0 ? H : t, t, H, A2 - 2.2); for (const x of [73, 97, 120]) chandelier(c, x, A2 - 2.2, H - 5, 1.0, 2.0, 1);
    // to the high terrace
    storey(c, 2, [0, C], [SX, C], 10, { rail: false, lod: 1, lamps: 2, r: 0.85 }); glow(c, 2, [0, C - 2.6], [SX, C - 2.6], 9); storey(c, 2, [SX, C], [SX, B], 3, { ends: [0, 0], r: 0.85 }); storey(c, 2, [SX, B], [B, B], 4, { ends: end, r: 0.85 }); glow(c, 2, [SX + 2.6, C], [SX + 2.6, B - 2.6], 3); glow(c, 2, [SX + 2.6, B - 2.6], [B - 2.6, B - 2.6], 3);
    c.zone = 'pbase'; fence(c, [0, A3, C - 0.35], [CLIMB.x - CLIMB.w - 0.4, A3, C - 0.35], { ends: [s > 0 ? 1 : 0, 1] }); fence(c, [SX + 0.6, A2, B], [SX + 0.6, A2, CLIMB.m1 - 0.5]); fence(c, [SX + 0.6, A2, CLIMB.m0 + 0.5], [SX + 0.6, A2, H - 0.8], { ends: [1, 0] });
    slab(0, g, 0, g, -1, A1 - 2); slab(0, 13.4, g - 1, H, -1, A1 - 2); slab(0, C - 2.4, 0, C - 2.4, A1 - 1, A3 - 1.8); slab(SX + 2.6, t + 0.3, C - 5, t + 0.3, A1 - 1, A2 - 1.8); slab(SX + 2.2, B - 2.2, C - 5, B - 2.2, A2 - 1, A3 - 1.8); });
  corner(() => { c.zone = 'pbase'; floor(c, SX, H + 0.1, SX, H + 0.1, A2); floor(c, SX, B + 0.1, SX, B + 0.1, A3); });
}
// ---------- the great stair with its nagas
function stair(c) {
  const n = 60, zb = H, dz = (foot - zb) / n, dy = A1 / n; c.zone = 'pbase'; for (let k = 0; k < n; k++) { const a = foot - k * dz, b = a - dz, p = stairHalf(a), q = stairHalf(b), y = (k + 1) * dy; c.add('yamaStep', sheet((u, v) => [lerp(-p, p, u), y - dy + dy * v, a], 1, 1, { up: [0, 0, 1] })); c.add(W, sheet((u, v) => [lerp(-1, 1, u) * lerp(p, q, v), y, lerp(a, b, v)], 1, 1, { up: [0, 1, 0] })); if (k % 3 === 2) c.add(G, box(2 * p, 0.035, 0.05), 0, y - 0.04, a + 0.01); }
  mirror(c, () => { const side = (u) => lerp(foot, zb, u), Z = (z) => H + ((z - 44) * (foot - H)) / 43; // the nagas were drawn for a longer stair
    c.add(W, sheet((u, v) => { const z = side(u); return [stairHalf(z) + 2.4, lerp(-0.1, stairY(z) + 1.1, v), z]; }, 24, 1, { up: [1, 0, 0] })); c.add(W, sheet((u, v) => { const z = side(u); return [stairHalf(z) + lerp(-0.1, 2.4, v), stairY(z) + 1.1, z]; }, 24, 1, { up: [0, 1, 0] })); c.add(W, sheet((u, v) => { const z = side(u); return [stairHalf(z) - 0.1, stairY(z) + lerp(-0.4, 1.1, v), z]; }, 24, 1, { up: [-1, 0, 0] }));
    for (const [dx, d, r] of [[2.44, 0.1, 0.13], [2.44, 1.5, 0.09], [-0.12, 0.1, 0.1]]) c.add(G, tube(Array.from({ length: 25 }, (_, i) => { const z = side(i / 24); return [stairHalf(z) + dx, Math.max(0.1, stairY(z) + 1.1 - d), z]; }), r, 4)); for (let i = 1; i < 7; i++) { const z = side(i / 7.2), y = stairY(z); if (y > 3) c.at(stairHalf(z) + 2.42, 0, z, Math.PI / 2, 1, () => lozenge(c, 'gemIceBlue', 0, y * 0.5, 0, 0.8, Math.min(2.0, y * 0.2))); }
    const P = [[45, 1.6, 0], [49, 1.5, 0.5], [53, 2.6, -0.4], [57, 1.6, 0.5], [61, 2.7, -0.4], [65, 1.7, 0.4], [69, 2.2, 0.1], [73, 1.9, 0]].map(([z, h, d]) => [stairHalf(Z(z)) + 1.2 + d, stairY(Z(z)) + h, Z(z)]), e = P[P.length - 1]; for (const [z, y, d] of [[2.6, 1.0, 0.1], [4.8, 4.0, 0.2], [4.2, 8.2, 0.1], [2.2, 11.8, 0], [1.8, 15.4, 0], [3.8, 18.4, 0], [6.0, 19.2, 0]]) P.push([e[0] + 0.5 + d, e[1] + y, e[2] + z]);
    c.zone = 'naga'; royalNaga(c, P, 1.15, 2.9, [-0.12, 1]); c.zone = 'pbase'; const px = stairHalf(foot) + 1.4; pier(c, px, 0, foot + 0.9, 5.0, 6.4, {}); c.add(G, loft(rectPoly(4.0, 4.0), [[0.4, 6.4], [0.5, 6.6], [0, 7.0], [-0.4, 7.4]], { mode: 'offset', top: true }), px, 0, foot + 0.9); lozenge(c, 'gemIceBlue', px, 3.3, foot + 3.5, 1.1, 1.7); flame(c, px, 7.2, foot + 0.9, 2.2);
    pier(c, 13.6, A1, H - 0.2, 2.4, 3.0, {}); flame(c, 13.6, A1 + 3.0, H - 0.2, 1.4); dot(13.6, H - 0.2, 1.7, A1 - 1, A1 + 5); fence(c, [14.8, A1, H - 0.35], [SX, A1, H - 0.35], { ends: [0, 0] }); for (let i = 0; i <= 80; i++) { const z = side(i / 80); dot(stairHalf(z) + 0.9, z, 1.1, -1, stairY(z) + 3); } slab(px - 2.9, px + 2.9, foot - 1.9, foot + 3.9, -1, 7); });
  c.add(W, loft(rectPoly(2 * PAL.half[1] + 14, 7), [[0.8, 0], [0.8, 0.05], [0, 0.06], [0, 0.1]], { mode: 'offset', top: true }), 0, 0, foot + 1.6);
}
// ---------- the two long stairs to the high terrace
function climbs(c) {
  const { x: X, w, za, zb, m0, m1 } = CLIMB, n = 118, Z = Array.from({ length: n + 1 }, (_, k) => lerp(za, zb, k / n)); mirror(c, () => { c.zone = 'pbase';
    for (let k = 0; k < n; k++) { const a = Z[k], b = Z[k + 1], y0 = climbY(a), y = climbY(b); if (y > y0 + 0.01) { c.add('yamaStep', sheet((u, v) => [X + lerp(-w, w, u), lerp(y0, y, v), a], 1, 1, { up: [0, 0, 1] })); if (k % 3 === 2) c.add(G, box(2 * w, 0.03, 0.05), X, y - 0.04, a + 0.01); } c.add(W, sheet((u, v) => [X + lerp(-w, w, u), y, lerp(a, b, v)], 1, 1, { up: [0, 1, 0] })); }
    const low = (z) => Math.max(A1, climbY(z) - 2.0); c.add(W, sheet((u, v) => { const z = lerp(za, zb, u); return [X + lerp(-w, w, v), low(z), z]; }, 40, 1, { up: [0, -1, 0] }));
    for (const f of S2) { const e = f * (w + 0.1); c.add(W, sheet((u, v) => { const z = lerp(za, zb, u); return [X + e, lerp(low(z), climbY(z) + 0.06, v), z]; }, 60, 1, { up: [f, 0, 0] })); for (const d of [0.05, 1.9]) c.add(G, tube(Array.from({ length: 37 }, (_, i) => { const z = lerp(za, zb, i / 36); return [X + e + f * 0.04, Math.max(A1 + 0.1, climbY(z) - d), z]; }), 0.12, 4)); for (let z = za - 5; z > zb + 3; z -= 4) c.at(X + e + f * 0.05, climbY(z) - 0.95, z, (f * Math.PI) / 2, 1, () => lozenge(c, 'gemIceBlue', 0, 0, 0, 0.36, 0.46));
      const p = (z) => [X + f * (w - 0.1), climbY(z), z], o = { h: 1.35, gap: 5.6, w: 0.9, lamp: 1, ends: [1, 1] }, run = (a, b) => (f > 0 ? fence(c, p(b), p(a), o) : fence(c, p(a), p(b), o)); run(za, m0); if (f < 0) run(m0, m1); run(m1, zb);
      // arches carry the stair
      const S = [105, 96, 87, 76]; for (const z of S) c.at(X + f * (w - 1), A1, z, 0, 1, () => shaft(c, climbY(z) - A1 - 1.7, 0.85, 1)); for (let i = 0; i < 3; i++) { const a = S[i], b = S[i + 1], m = (a + b) / 2, l = a - b - 2, h = climbY(a) - A1 - 2.0; c.at(X + e - f * 0.2, A1, m, (f * Math.PI) / 2, 1, () => { c.add(G, sweepBar(archPts(0, l, h * 0.6, h), 0.26, 0.5)); c.add(G, sweepBar(archPts(0, l - 1.2, h * 0.58, h * 0.94), 0.1, 0.3)); }); }
      pier(c, X + f * w, A1, za + 1.4, 2.5, 4.0, {}); flame(c, X + f * w, A1 + 4.0, za + 1.4, 1.7); dot(X + f * w, za + 1.4, 1.8, A1 - 1, A1 + 9); for (let i = 0; i <= 90; i++) { const z = lerp(za, zb, i / 90); if (f > 0 && z < m0 - 0.3 && z > m1 + 0.3) continue; dot(X + f * (w + 0.1), z, 0.5, climbY(z) - 1, climbY(z) + 2.2); } }
    for (let i = 0; i <= 50; i++) { const z = lerp(za - 1, C + 0.6, i / 50), y = Math.min(climbY(z) - 1.6, A1 + 6); if (y > A1) for (const d of [-3.2, -1.6, 0, 1.6, 3.2]) dot(X + d, z, 1.5, A1 - 1, y); } // you cannot walk under them
    const x0 = X + w - 0.4, z = (m0 + m1) / 2, hw = (m0 - m1) / 2 + 0.4; c.add(W, box(SX + 0.6 - x0, 1.6, 2 * hw), (SX + 0.6 + x0) / 2, A2 - 1.58, z); floor(c, x0 + 0.4, SX + 0.8, z - hw, z + hw, A2 + 0.03); }); // from the landing to the corner
}

const archOf = (c, w, h, lod) => { const A = archPts(0, w, h * 0.62, h - 0.6); c.add(W, cutWall([[-w / 2 - 0.02, h * 0.62], ...A, [w / 2 + 0.02, h * 0.62], [w / 2 + 0.02, h], [-w / 2 - 0.02, h]], [], 0.4), 0, 0, -0.5); c.add(G, sweepBar(A, 0.34, 0.9)); if (!lod) c.add(G, sweepBar(archPts(0, w - 1.4, h * 0.6, h * 0.88), 0.12, 0.4)); };
// The golden portal: a pointed arch between the two tallest pillars and two smaller ones behind it, each lit by the next. z: where it stands, w: clear width, H: height, o: half width of the wall
function portal(c, z, w, h, o) {
  c.at(0, 0, z, 0, 1, () => { const A = archPts(0, w, h * 0.56, h * 0.94); c.add('goldCarved', cutWall([[-w / 2 - 1.7, 0.02], [-w / 2, 0.02], ...A, [w / 2, 0.02], [w / 2 + 1.7, 0.02], [w / 2 + 1.7, h + 0.4], [-w / 2 - 1.7, h + 0.4]], [], 1.0)); for (const [P, t, d] of [[A, 0.46, 1.8], [archPts(0, w + 1.6, h * 0.56, h * 0.99), 0.16, 1.5], [archPts(0, w - 1.3, h * 0.54, h * 0.86), 0.16, 1.0]]) c.add(G, sweepBar(P, t, d)); for (const s of S2) { c.add(G, box(0.46, h * 0.56, 1.8), s * (w / 2 + 0.16), 0, 0); for (let j = 0; j < 5; j++) lozenge(c, j % 2 ? 'lampCut' : 'gemIceBlue', s * (w / 2 + 0.95), 1.8 + j * h * 0.12, 0.56, 0.26, 0.6); }
    c.add(G, leaf(1.6, 3.0, 0.4), 0, h * 0.93, 0.8); lozenge(c, 'gemIceBlue', 0, h * 0.985, 1.15, 0.46, 0.84); c.at(0, h, 0.9, 0, 1, () => entab(c, 2 * o + 1.6, 0, 2.5, 3.0, { s: 1.05 })); chandelier(c, 0, h * 0.9, -4, 1.0, 0.8); });
  [[z - 6.4, w * 0.9, h * 0.84, W], [z - 9.6, w * 0.78, h * 0.74, W]].forEach(([zz, g, k, mt]) => c.at(0, 0, zz, 0, 1, () => { const Q = archPts(0, g, k * 0.58, k); c.add(mt, cutWall([[-o, 0.02], [-g / 2, 0.02], ...Q, [g / 2, 0.02], [o, 0.02], [o, h + 0.4], [-o, h + 0.4]], [], 0.7)); for (const [e, t, d] of [[0, 0.4, 1.3], [1.4, 0.14, 1.0]]) { c.add(G, sweepBar(archPts(0, g + e, k * 0.58, k + e * 0.85), t, d)); for (const s of S2) c.add(G, box(t, k * 0.58, d), s * (g / 2 + e / 2 + 0.1), 0, 0); } c.add(G, leaf(1.2, 2.4, 0.32), 0, k + 0.3, 0.6); for (const s of S2) lozenge(c, 'gemIceBlue', s * (g / 2 + 1.9), k * 0.4, 0.74, 0.42, 1.0); }));
}
const jambs = (z, w, o, put) => { for (const [zz, g] of [[z - 6.4, w * 0.9], [z - 9.6, w * 0.78]]) for (let x = g / 2 + 1; x < o; x += 1.4) put(x, zz, 1.0); };
// Marble wall between a roof and the lean-to under it, with a golden line below the eaves
const attic = (c, w, y0, y1, z0, z1) => { c.add(W, box(2 * w - 1.3, y1 - y0, z1 - z0 - 0.6), 0, y0, (z0 + z1) / 2); for (const f of S2) c.at(f * (w - 0.6), y1 - 1.5, (z0 + z1) / 2, (f * Math.PI) / 2, 1, () => { c.add('friezeRoyal', box(z1 - z0 - 0.6, 0.5, 0.26)); c.add(G, box(z1 - z0 - 0.4, 0.16, 0.42), 0, -0.16, 0); }); };

// ---------- the hall on the first terrace: a nave with a tall double gable, wings that step down to both sides, two bays with spires. Drawn round its own middle, then stretched
// Steps of the wings from the middle to the ends. x: outer end, w: half depth, e and r: eaves and ridge, X, Z, y: edge of the lean-to below
const STEP = [{ x: 13, w: 8.4, e: 27, r: 36.6, X: 14.8, Z: 11.8, y: 24 }, { x: 21, w: 9.4, e: 24, r: 33, X: 22.8, Z: 12.8, y: 20.8 }, { x: 28.6, w: 10, e: 21, r: 29.6, X: 30.6, Z: 14, y: 17.6 }, { x: 44, w: 10.6, e: 18, r: 26, X: 47, Z: 15.6, y: 15.6 }, { x: 51, w: 9.2, e: 15.4, r: 21.8, X: 55, Z: 13, y: 12.9 }];
function front(c) {
  const m = { w: 12.6, h: 18.6, e: 20.4, z: 18.4, w2: 10.8, h2: 16.4, e2: 18.2, z2: 22.4 }, b = { x: 37, w: 7.2, h: 11.6, e: 16.2, z: 18.4, R: [2.5, 2.1], y: 25.4, H: 15 }, p = { z: 19.8, h: 15.8, w: 7.6 }, h0 = 13.4, h1 = 10.9, [, , , sd, se] = STEP, xe = se.X - 3, zd = sd.Z - 1.6, ze = se.Z - 1.4, xd = sd.X - 1.6, wz = zd - 6;
  const [kx, , kz] = FRONT.K, put = (x, z, r) => dot(x * kx, z * kz + FRONT.z, r * 0.95, A1 - 1, A1 + 9), hand = (fn) => { const L = live ? [] : null; fn(L); for (const q of L || []) put(...q); };
  c.at(0, A1, FRONT.z, 0, FRONT.K, () => {
    c.zone = 'proof'; gilt(c, () => { STEP.forEach(({ x, w, e, r, X: EX, Z, y }, i) => { const x0 = i ? STEP[i - 1].x - 3.4 : 0; for (const d of S2) c.at(0, e, 0, (d * Math.PI) / 2, 1, () => roof(c, { w, h: r - e, z0: x0, z1: x, s: 0.86, chofa: 1.5, inset: 1.4, cv: 0.5, hang: 1.1 })); skirt(c, [-x + 0.4, x - 0.4, -w - 0.4, w + 0.4], e - 0.8, [-EX, EX, -Z, Z], y, { s: 0.9, sides: [0, 1, 3], horns: i > 2 ? 1.2 : 1 }); });
      c.at(0, m.e, 0, 0, 1, () => roof(c, { w: m.w, h: m.h, z0: 0, z1: m.z, s: 1.25, chofa: 1.2, ped: false, cv: 0.5 })); c.at(0, m.e2, 0, 0, 1, () => roof(c, { w: m.w2, h: m.h2, z0: 9, z1: m.z2, s: 1.2, chofa: 1.25, inset: 1.5, cv: 0.5 }));
      for (const d of S2) c.at(d * b.x, b.e, 0, 0, 1, () => { roof(c, { w: b.w, h: b.h, z0: 0, z1: b.z, s: 0.9, chofa: 1.25, cv: 0.5 }); roof(c, { w: b.w + 0.7, h: b.h + 2.0, z0: 0, z1: b.z - 3.0, s: 0.9, chofa: 1.25, ped: false, cv: 0.5, lod: 1 }); }); });
    for (const { x, w, e, y } of STEP) { c.add(W, box(2 * x - 2, e - y + 2.4, 2 * w - 1.4), 0, y - 2.0, 0); c.at(0, e - 1.0, w - 0.62, 0, 1, () => { c.add('friezeRoyal', box(2 * x - 1.8, 0.6, 0.26)); c.add(G, box(2 * x - 1.6, 0.18, 0.42), 0, -0.16, 0); }); }
    for (const d of S2) c.at(d * b.x, b.y, 0, 0, 1, () => { c.add(W, loft(redentPoly(1), [[b.R[0] * 1.06, -4], [b.R[0], 0.4]])); gilt(c, () => tower(c, b.R, b.H, { h: b.R[0] * 0.62, tiers: 6 })); });
    c.at(0, 35.5, 0, 0, 1, () => { c.add(W, loft(redentPoly(1), [[4.3, -4], [4.0, 0.4]])); gilt(c, () => tower(c, [4.0, 3.4, 2.8], 21, { h: 2.0, tiers: 6 })); });
    mirror(c, () => { c.zone = 'phall'; hand((solid) => { gallery(c, [m.w - 1.6, zd], [xd, zd], 0, h0, 5, { r: 0.85, eh: 2.2, q: 1.5, s: 0.86, solid }); gallery(c, [xd + 1.2, ze], [xe, ze], 0, h1, 1, { r: 0.8, eh: 2.0, q: 1.3, s: 0.82, solid, ends: [0, 1] }); doorways(c, [m.w - 3, wz], [xd, wz], 0, h0 + 2, 5, { solid, open: (i) => i === 1, w: 0.56 }); gallery(c, [xe, -ze + 6], [xe, ze], 0, h1, 3, { r: 0.8, eh: 2.0, q: 1.3, s: 0.82, ends: [0, 0], lod: 1 }); doorways(c, [xd, wz], [xd, -10], 0, h0 + 2, 3, { solid, w: 0.56, lod: 1 }); });
      c.at(b.x, 0, b.z - 1.8, 0, 1, () => { archOf(c, 9.6, b.e - 2.4, 0); entab(c, 2 * b.w + 0.6, b.e - 2.4, 2.4, 2.6, { s: 0.9 }); for (const d of S2) c.at(d * 5.4, 0, 0, 0, 1, () => shaft(c, b.e - 2.4, 0.95)); lantern(c, 0, b.e - 2.6, -1.4, 2.4, 1.8); }); for (const d of S2) put(b.x + d * 5.4, b.z - 1.8, 1.7);
      const z = p.z, e = m.w2 - 0.9; gallery(c, [p.w / 2 + 2.3, z], [e, z], 0, p.h, 1, { r: 1.0, eh: 2.4, q: 1.7, ends: [1, 1] }); gallery(c, [e, z], [e, zd], 0, p.h, 1, { r: 1.0, eh: 2.4, q: 1.7, ends: [0, 1] }); for (const [x, zz] of [[p.w / 2 + 2.3, z], [e, z], [e, zd]]) put(x, zz, 1.7); jambs(z, p.w, 9.2, put);
      for (const x of [p.w / 2 + 5, xd - 10, xd - 2.4]) { c.at(x, 0, -3, 0, 1, () => shaft(c, h0 + 1.6, 0.85, 1)); put(x, -3, 1.4); } for (const x of [21, 34]) chandelier(c, x, h0 + 1.8, -2, 1.0, 1.4, 1); lamp(c, p.w / 2 + 7.4, 0, z - 7, 0.9); put(p.w / 2 + 7.4, z - 7, 1.0); });
    c.zone = 'phall'; ceiling(c, -xd, xd, -15, wz, h0 + 1.9, 6); ceiling(c, -m.w2 + 1.4, m.w2 - 1.4, wz, p.z, p.h + 0.6, 5); portal(c, p.z, p.w, p.h, m.w2 - 1.6); });
}

// ---------- the hall on the high terrace: one arm of the cross. Its roofs climb in four steps from the gable to the middle, so the gables rise behind one another towards the spire
// z0, z1: from where to where, w: half width, e, r: eaves and ridge
const ARM = [[0, 16, 11.4, 37, 50], [11, 23, 11.8, 33, 46], [18, 30, 12.2, 29, 42], [25, 37, 12.6, 25, 38]], EAVE = 16.4;
function arm(c) {
  const [kx, , kz] = CROSS.K, put = (x, z, r) => dot(x * kx, z * kz, r * 1.15, A3 - 1, A3 + 9), hand = (fn) => { const L = live ? [] : null; fn(L); for (const q of L || []) put(...q); }, p = { z: 43.2, w: 9.6, h: 17.6 };
  c.at(0, A3, 0, 0, CROSS.K, () => { c.zone = 'proof';
    gilt(c, () => { ARM.forEach(([z0, z1, w, e, r], i) => { c.at(0, e, 0, 0, 1, () => roof(c, { w, h: r - e, z0, z1, s: 0.95, chofa: 1.45, inset: 1.4, cv: 0.5, hang: 1.15 })); skirt(c, [-w + 0.5, w - 0.5, z0, z1 - 0.6], e - 1.0, [-w - 3.0 - i * 0.2, w + 3.0 + i * 0.2, z0, z1 + 1.8], e - 4.4, { s: 0.85, sides: [0, 1, 3], horns: 1.05 }); });
      skirt(c, [-12.6, 12.6, 14, 38], 21.4, [-17.6, 17.6, 14, 42], EAVE, { s: 0.95, sides: [1, 3], horns: 1.2 });
      c.at(0, 22.4, 0, 0, 1, () => roof(c, { w: 14, h: 17.6, z0: 30, z1: 43, s: 1.3, chofa: 1.25, ped: false, cv: 0.5, hang: 1.15 })); c.at(0, 19.9, 0, 0, 1, () => roof(c, { w: 12, h: 15.6, z0: 34, z1: 46.6, s: 1.2, chofa: 1.3, inset: 1.5, cv: 0.5, hang: 1.15 })); });
    for (const [z0, z1, w, e] of ARM) attic(c, w, e - 5.5, e, z0, z1); attic(c, 13, EAVE - 1.2, 22.4, 12, 41);
    mirror(c, () => { c.zone = 'phall'; hand((solid) => { gallery(c, [15.6, 40], [15.6, 31], 0, EAVE - 2.6, 2, { r: 0.85, eh: 2.0, q: 1.5, s: 0.86, solid }); gallery(c, [11.2, p.z], [11.2, 40], 0, p.h, 1, { r: 0.95, eh: 2.4, s: 0.9, ends: [0, 1], lamps: 9, solid }); gallery(c, [11.2, 40], [15.6, 40], 0, EAVE - 2.6, 1, { r: 0.85, eh: 2.0, s: 0.8, ends: [0, 0], lamps: 9 }); doorways(c, [12, 36.4], [12, 11.4], 0, EAVE, 4, { solid, w: 0.56, lod: 1 }); doorways(c, [12, 36.4], [15.6, 36.4], 0, EAVE, 1, { solid, w: 0.56, lod: 1 }); });
      gallery(c, [p.w / 2 + 2.4, p.z], [11.2, p.z], 0, p.h, 1, { r: 1.0, eh: 2.4, q: 1.7, ends: [1, 1], lamps: 9 }); put(p.w / 2 + 2.4, p.z, 1.8); put(11.2, p.z, 1.8); jambs(p.z, p.w, 11.8, put); for (const z of [28, 20, 12.4]) { c.at(9.6, 0, z, 0, 1, () => shaft(c, EAVE - 0.4, 0.85, 1)); put(9.6, z, 1.4); } slab(12.2 * kx, 33.4 * kx, 12.2 * kx, 33.4 * kx, A3 - 1, A3 + 20); });
    c.zone = 'phall'; ceiling(c, -12, 12, 11.5, 37, EAVE, 6); ceiling(c, -11, 11, 33.6, p.z, p.h + 0.6, 5); for (const z of [18, 28]) chandelier(c, 0, EAVE, z, 1.1, 1.6); portal(c, p.z, p.w, p.h, 11.6); });
}
// Between two arms stands a bay with gables to all sides and a spire of its own
function bay(c) {
  c.at(0, A3, 0, 0, CROSS.K, () => c.at(25, 0, 25, 0, 1, () => { const R = 7.4, h = 15.4, e = h + 2.2; for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k * Math.PI) / 2, 1, () => { const lod = k > 1 ? 1 : 0; c.zone = 'phall'; gallery(c, [-R, R], [R, R], 0, h, 2, { r: 0.85, eh: 2.0, q: 1.5, s: 0.86, ends: [1, 0], lod, lamps: k > 1 ? 9 : 1 }); if (k < 2) doorways(c, [-R + 0.6, R - 2.4], [R - 0.6, R - 2.4], 0, h, 2, { w: 0.6, lod }); c.zone = 'proof'; gilt(c, () => c.at(0, e + 1.4, 0, 0, 1, () => { roof(c, { w: 7.0, h: 11.4, z0: 0, z1: 10.6, s: 0.86, chofa: 1.3, cv: 0.5, lod }); roof(c, { w: 7.8, h: 13.8, z0: 0, z1: 8.2, s: 0.86, chofa: 1.3, ped: false, cv: 0.5, lod: 1 }); })); });
    c.zone = 'proof'; gilt(c, () => skirt(c, [-5, 5, -5, 5], e + 6.4, [-10.2, 10.2, -10.2, 10.2], e + 0.7, { s: 0.85, horns: 1.2 })); c.at(0, e + 12.6, 0, 0, 1, () => { c.add(W, loft(redentPoly(1), [[4.0, -5], [3.7, 0.4]])); gilt(c, () => tower(c, [3.7, 3.1, 2.6], 25, { h: 2.1, tiers: 6 })); }); }));
}
// The great spire over the crossing: a drum of marble with a gable on each side, storeys of marble and gold, then the slender crown
function spire(c) {
  c.zone = 'proof'; c.at(0, A3, 0, 0, CROSS.K, () => { c.add(W, loft(redentPoly(1), [[9.4, 40], [9.0, 53.4]])); for (let k = 0; k < 4; k++) c.at(0, 48.6, 0, (k * Math.PI) / 2, 1, () => gilt(c, () => { roof(c, { w: 7.2, h: 9.6, z0: 0, z1: 12.4, s: 0.85, chofa: 1.4, cv: 0.5 }); roof(c, { w: 8.0, h: 12, z0: 0, z1: 10.2, s: 0.85, chofa: 1.4, cv: 0.5, ped: false, lod: 1 }); }));
    c.at(0, 53.4, 0, 0, 1, () => gilt(c, () => tower(c, [8.8, 7.6, 6.5, 5.5], 72, { h: 4.6, tiers: 7 }))); });
}
// Pavilions with spires on the corner: a great one on the terrace, a smaller one behind it on the high terrace
function corners(c) {
  corner(() => { for (const [q, y] of [[TOWER, A2], [NOOK, A3]]) { c.zone = 'pcorner'; c.at(q.x, y, q.x, 0, q.k, () => gilt(c, () => pavilion(c))); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) dot(q.x + a * 5.6 * q.k[0], q.x + b * 5.6 * q.k[0], 0.95 * q.k[0] * 0.75, y - 1, y + 9); }
    c.at(TOWER.x, A2, TOWER.x, 0, 1, () => { for (const [w, y] of [[3.2, 0], [2.6, 0.5], [2.0, 1.0]]) c.add(W, loft(redentPoly(1), [[w, y], [w * 1.04, y + 0.2], [w, y + 0.5]], { top: true })); c.at(0, 1.5, 0, 0, 1, () => gilt(c, () => tower(c, [1.5, 1.25], 8, { h: 1.2, tiers: 5 }))); }); dot(TOWER.x, TOWER.x, 3.6, A2 - 1, A2 + 9); });
}

// ---------- what stands in the halls
const dais = (c) => { for (const [w, y, h] of [[5.0, 0, 0.5], [4.4, 0.5, 0.5], [3.8, 1.0, 0.5]]) { c.add(W, loft(redentPoly(1), [[w, y], [w, y + h]], { top: true })); c.add(G, loft(redentPoly(1), [[w + 0.01, y + h - 0.16], [w + 0.08, y + h - 0.08], [w + 0.01, y + h]])); } };
const bloom = (c, rings, m) => { for (const [n, r, l, t, y = 0] of rings) for (let k = 0; k < n; k++) c.at(0, y, 0, ((k + t) / n) * TAU, 1, () => c.add(m, leaf(0.95 * (l / 1.7), l, 0.16, 0.3), 0, 0, r, 0, 1, t)); };
const KZ = 76;
function suyama(c) { // the king under a golden parasol of seven tiers
  c.zone = 'pking'; c.at(0, A1, KZ, 0, 1, () => { dais(c); c.add('goldInner', loft(redentPoly(1), [[3.1, 1.5], [3.1, 2.0], [2.6, 2.3], [2.6, 3.4], [3.1, 3.8]], { top: true })); for (let k = 0; k < 4; k++) c.at(0, 2.85, 0, (k * Math.PI) / 2, 1, () => { for (const i of [-1, 0, 1]) lozenge(c, 'gemIceBlue', i * 1.3, 0, 2.6, 0.3, 0.46); }); c.at(0, 4.2, 0.2, 0, 3.4, () => king(c, 'light'));
    c.at(0, 3.6, -1.9, 0, 1, () => { c.add('yamaPane', flatPoly([[-2.4, 0], [2.4, 0], ...archPts(0, 4.8, 4.2, 8.4).reverse()], -0.2)); for (const [e, t, d] of [[0, 0.32, 0.8], [1.0, 0.15, 0.5]]) { c.add(G, sweepBar(archPts(0, 5 + e, 4.2, 8.7 + e), t, d)); for (const s of S2) c.add(G, box(t, 4.2, d), (s * (5 + e)) / 2, 0, 0); } });
    for (let k = 0; k < 7; k++) { const r = 2.4 * Math.pow(0.78, k), y = 12.6 + 0.66 * k * Math.pow(0.97, k); c.at(0, y, -0.9, 0, 1, () => { c.add('goldInner', lathe([[r, -0.36], [r + 0.05, 0], [r * 0.6, 0.26], [0.05, 0.42]], 24)); }); } c.add(G, tube([[0, 4, -1.6], [0, 12.2, -1.6], [0, 12.8, -0.9], [0, 17.4, -0.9]], 0.1, 6));
    for (const s of S2) { c.at(s * 5.6, 0, 1.6, -s * 0.5, 1.2, () => standing(c, s > 0 ? 'silkSky' : 'silkGold')); c.at(s * 4.2, 0, 7.6, Math.PI - s * 0.35, 1.2, () => kneeling(c, 'silkGold')); } });
}
function shrine(c) { // the golden shrine in the three other halls, as in the doorways of the picture
  c.zone = 'pking'; c.at(0, A1, KZ, 0, 1, () => { dais(c); c.add('goldInner', loft(redentPoly(1), [[3.0, 1.5], [3.0, 2.0], [2.5, 2.3], [2.5, 3.2], [2.9, 3.6]], { top: true })); for (const a of S2) for (const b of S2) c.at(a * 2.0, 3.6, b * 2.0, 0, 1, () => shaft(c, 5.4, 0.2, 1)); c.add('goldInner', loft(redentPoly(1), [[2.5, 9.0], [2.9, 9.3], [2.9, 9.7], [2.3, 9.9]], { top: true, bottom: true })); c.at(0, 9.9, 0, 0, 1, () => gilt(c, () => tower(c, [2.3, 1.9, 1.5], 8, { h: 1.2, tiers: 5 }))); flame(c, 0, 3.6, 0, 1.5); for (const a of S2) for (const b of S2) flame(c, a * 4.2, 0.5, b * 4.2, 0.7, 1); });
}
function timeLotus(c) { // the lotus of time in the very middle: gold outside, glowing petals inside, a drop of clear water that holds the hour
  c.zone = 'pking'; c.at(0, A3, 0, 0, 1, () => { dais(c); c.add('goldInner', lathe([[2.4, 1.5], [1.4, 2.2], [1.1, 3.0], [2.0, 3.9]], 20)); bloom(c, [[18, 3.0, 4.6, 1.05, 3.2], [16, 2.5, 4.2, 0.72, 3.4]], 'yamaPetal'); bloom(c, [[14, 1.9, 3.8, 0.42, 3.6], [10, 1.3, 3.2, 0.18, 3.7]], 'yamaLotus'); c.add('gemIceBlue', lathe([[0.02, 5.2], [1.1, 6.0], [1.75, 7.3], [1.5, 8.7], [0.8, 10.0], [0.28, 11.2], [0.01, 12.4]], 10)); for (let k = 0; k < 8; k++) c.at(0, 0, 0, (k / 8) * TAU, 1, () => flame(c, 0, 1.0, 4.3, 0.5, 1)); for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (const s of S2) c.at(s * 3.0, 0, 8.6, Math.PI - s * 0.3, 1.25, () => kneeling(c, q % 2 ? 'silkGold' : 'silkSky')); }); });
}

const solids = (q, P, L) => { const at = TURN[q]; for (const s of S2) { for (const [x, z, r, a, b] of P) { const [X, Z] = at(s * x, z); post(X, Z + PZ, r, COURT + a, COURT + b); } for (const [a, b, p, k, lo, hi] of L) { const [x0, z0] = at(s * a, p), [x1, z1] = at(s * b, k); wall(Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1) + PZ, Math.max(z0, z1) + PZ, COURT + lo, COURT + hi); } } };
export function vihara(c) {
  POSTS.length = SLABS.length = 0; const had = c.mark(); c.at(0, COURT, PZ, 0, 1, () => { storeys(c); stair(c); climbs(c); front(c); arm(c); bay(c); corners(c); }); void A0; void horn;
  c.turned(had, 1, -PZ, PZ); c.turned(had, -1, PZ, PZ); c.turned(had, 2, 0, 2 * PZ); // the three other sides
  c.at(0, COURT, PZ, 0, 1, () => { c.zone = 'pbase'; floor(c, -C - 0.05, C + 0.05, -C - 0.05, C + 0.05, A3); c.zone = 'phall'; c.at(0, A3, 0, 0, CROSS.K, () => ceiling(c, -12, 12, -12, 12, EAVE + 0.01, 6)); spire(c); timeLotus(c); for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => (q ? shrine(c) : suyama(c))); });
  for (let q = 0; q < 4; q++) { solids(q, [...POSTS, [0, KZ, 5.2, A1 - 1, A1 + 9], [4.2, KZ + 7.6, q ? 0 : 0.7, A1 - 1, A1 + 2], [3.0, 8.6, 0.7, A3 - 1, A3 + 2]], SLABS); } post(0, PZ, 5.2, COURT + A3 - 1, COURT + A3 + 9);
}
