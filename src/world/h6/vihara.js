// The royal palace, drawn after the user's pictures of one building: front elevation, side elevations and two oblique views.
// A lower terrace with jewelled posts, a base storey of golden arches, a stair with two nagas, and on top a long pillared hall: the golden
// portal under two steep gables in the middle, a second storey with a gable of its own, roofs that fall in five steps to both sides, and
// two wings, each with a gable and a spire. Units: 1 = K metres. +z is the front, y = 0 the ground of the summit.
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, rectPoly, redentPoly, circlePoly, leaf } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { PAL, K, TOP, FLANK, stairHalf, stairY, GZ, GW, GSTAIR, GMID, ARM, XC, FRAMES } from './layout.js';
import { pavilion, pavilionSolids, DECK } from './pavilion.js';
import { GLASS, GLASS_ROOF } from './skins.js';
import { royalNaga } from './naga.js';
import { king, F as FIG } from '../h1/figures.js';
import { doorDeva, standing } from '../figures.js';
import { G, S2, TAU, each4, lozenge, horn, dropFinial, lantern, pillar, archGold, archPts, entab, row, roof, skirt, mondop, tower, pier, rail } from './parts.js';

const { F1, F, low, mid, up, ctr, bay } = PAL, SOLID = [], BOX = [];
// What blocks the way, in units of the palace: palPost and palWall for all three palaces at once, onePost and oneWall in one of them only
const spot = (f, x, z) => { const C = Math.round(Math.cos(f.ry)), S = Math.round(Math.sin(f.ry)); return [f.x + (x * C + z * S) * K, f.z + (z * C - x * S) * K]; };
const onePost = (f, x, z, r, y0, y1) => post(...spot(f, x, z), r * K, TOP + y0 * K, TOP + y1 * K), oneWall = (f, x0, x1, z0, z1, y0, y1) => { const [a, b] = spot(f, x0, z0), [p, q] = spot(f, x1, z1); wall(Math.min(a, p), Math.max(a, p), Math.min(b, q), Math.max(b, q), TOP + y0 * K, TOP + y1 * K); };
const palPost = (...a) => { for (const f of FRAMES) onePost(f, ...a); }, palWall = (...a) => { for (const f of FRAMES) oneWall(f, ...a); };
export const inPalace = (c, fn) => c.at(0, TOP, 0, 0, K, fn);
const mirror = (c, fn) => { for (const s of S2) c.at(0, 0, 0, 0, [s, 1, 1], () => fn(s)); };

// Outlines of the two terraces, from the stair to the middle of the back, for x > 0
const LOW = [[17.5, mid[1]], [mid[0], mid[1]], [mid[0], low[1]], [low[0], low[1]], [low[0], low[2]], [0, low[2]]];
const UP = [[9.6, ctr[1]], [ctr[0] - 2, ctr[1]], [ctr[0] - 2, up[1]], [bay[0] - bay[1], up[1]], [bay[0] - bay[1], bay[2]], [bay[0] + bay[1], bay[2]], [bay[0] + bay[1], up[1]], [up[0], up[1]], [up[0], up[2]], [0, up[2]]];
const along = (P, fn) => { for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); fn(a, b, L, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), k); } };

// ---------- lower terrace: crystal panels with one large diamond each between square posts
function lowerTerrace(c) {
  c.zone = 'pbase'; c.add('floorRoyal', loft(rectPoly(2 * low[0], low[1] - low[2]), [[0, F1 - 0.05], [0, F1]], { mode: 'offset', top: true }), 0, 0, (low[1] + low[2]) / 2); c.add('floorRoyal', loft(rectPoly(2 * mid[0], mid[1] - low[1] + 1), [[0, F1 - 0.05], [0, F1 + 0.004]], { mode: 'offset', top: true }), 0, 0, (low[1] + mid[1]) / 2 - 0.5);
  mirror(c, (s) => along(LOW, (a, b, L, ry, k) => c.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ry, 1, () => {
    c.add('stoneRoyal', box(L, F1 - 0.05, 1.2), 0, 0, -0.62); c.add(G, box(L + 0.3, 0.55, 0.5), 0, 0, 0.1); c.add('friezeRoyal', box(L, 0.7, 0.3), 0, 0.6, 0.02); c.add(G, box(L + 0.1, 0.22, 0.4), 0, 1.35, 0.04); c.add(G, box(L + 0.2, 0.3, 0.5), 0, F1 - 1.5, 0.06); c.add('friezeRoyal', box(L, 0.6, 0.34), 0, F1 - 1.18, 0.06); c.add(G, box(L + 0.4, 0.26, 0.62), 0, F1 - 0.56, 0.12); c.add('stoneRoyal', box(L + 0.6, 0.34, 0.9), 0, F1 - 0.3, 0.1);
    const n = Math.max(1, Math.round(L / 13)), w = L / n; for (let i = 0; i < n; i++) c.at(-L / 2 + (i + 0.5) * w, 0, 0.02, 0, 1, () => {
      c.add('panelRoyal', flatPoly([[-w / 2 + 1.6, 1.7], [w / 2 - 1.6, 1.7], [w / 2 - 1.6, F1 - 1.7], [-w / 2 + 1.6, F1 - 1.7]], 0.02)); if (w > 5) lozenge(c, 'gemIceBlue', 0, F1 / 2 + 0.05, 0.02, 1.0, 1.55); const m = Math.max(1, Math.round((w - 5) / 2.3 / 2)); // a golden wave runs through the panels, a jewel hangs in every bow
      for (const q of S2) for (let j = 0; j < m; j++) { const l = (w / 2 - 3.2) / m, x = q * (1.6 + (j + 0.5) * l); c.add(G, tube(Array.from({ length: 9 }, (_, t) => [x + (t / 8 - 0.5) * l, F1 - 2.3 - 1.0 * Math.sin((t / 8) * Math.PI), 0.12]), 0.09, 4)); lozenge(c, 'gemIceBlue', x, F1 * 0.4, 0.02, Math.min(0.55, l * 0.24), 0.9); c.add(G, leaf(0.7, 1.2, 0.1, 0, 1), x + l / 2, F1 - 2.2, 0.12, 0, 1, 0, Math.PI); } });
    const o = { h: 0.74, gap: 6.4, w: 0.6, lamp: 0, ends: [0, 0] }; if (k === 3) { const m = low[1] - L / 2; rail(c, [-L / 2, F1, -0.35], [m - GZ - GW, F1, -0.35], { ...o, ends: [0, 1] }); rail(c, [m - GZ + GW, F1, -0.35], [L / 2, F1, -0.35], { ...o, ends: [1, 0] }); } else rail(c, [-L / 2 + (k === 4 ? 14 : 0), F1, -0.35], [L / 2, F1, -0.35], o); // an opening for the gallery to the guest houses
    for (let i = k ? 0 : 0; i <= n; i++) { if (k === LOW.length - 2 && i === n && s < 0) continue; c.at(-L / 2 + i * w, 0, 0, 0, 1, () => { pier(c, 0, 0, 0.1, 2.5, F1 + 2.2, { fin: 0 }); pier(c, 0, F1 + 2.2, 0.1, 1.7, 1.5, { fin: 1.15, stone: false }); }); }
  })));
}
// ---------- base storey: golden pointed arches with light behind them, a balcony on top
function baseStorey(c) {
  const h = F - F1; c.zone = 'pbase'; const slab = (w, z0, z1, x = 0, e = 0) => { c.add('floorRoyal', loft(rectPoly(w, z1 - z0), [[0, F - 0.05], [0, F + e]], { mode: 'offset', top: true }), x, 0, (z0 + z1) / 2); };
  slab(2 * up[0], up[2], up[1]); slab(2 * ctr[0] - 4, up[1] - 1, ctr[1], 0, 0.004); for (const s of S2) slab(2 * bay[1], up[1] - 1, bay[2], s * bay[0], 0.004);
  mirror(c, (s) => along(UP, (a, b, L, ry, k) => c.at((a[0] + b[0]) / 2, F1, (a[1] + b[1]) / 2, ry, 1, () => {
    const n = Math.max(1, Math.round(L / 6.2)), w = L / n; c.add('wallRoyal', box(L, h - 1.2, 0.5), 0, 0, -1.7); c.add(G, box(L, 0.5, 0.7), 0, 0, -0.1);
    for (let i = 0; i < n; i++) c.at(-L / 2 + (i + 0.5) * w, 0, 0, 0, 1, () => { const g = w - 1.9; c.add('stoneRoyal', cutWall([[-w / 2, 0.02], [w / 2, 0.02], [w / 2, h - 2.4], [-w / 2, h - 2.4]], [[[g / 2, 0.6], [-g / 2, 0.6], ...archPts(0, g, h * 0.48, h - 3.5)]], 1.0), 0, 0, -0.5); const A = archPts(0, g, h * 0.48, h - 3.5); c.add(G, sweepBar(A, 0.34, 0.5), 0, 0, 0.05); c.add(G, sweepBar(archPts(0, g - 1.0, h * 0.44, h - 4.4), 0.1, 0.3), 0, 0, -0.3); c.add(G, leaf(0.8, 1.5, 0.2), 0, h - 3.6, 0.15); for (const q of S2) c.add(G, box(0.24, h * 0.48 - 0.6, 0.5), q * g / 2, 0.6, 0.02);
      c.add(i % 2 ? 'panelRoyal' : 'veilRoyal', flatPoly([[-g / 2, 0.6], [g / 2, 0.6], ...archPts(0, g, h * 0.48, h - 3.5).reverse()], -1.2)); c.add('lampRoyal', lathe([[0.02, 0], [0.34, 0.9], [0.24, 1.5], [0.02, 2.6]], 6), 0, 2.2, -1.0); c.add(G, lathe([[0.7, 0.6], [0.5, 1.0], [0.2, 1.3], [0.4, 1.9], [0.1, 2.2]], 8), 0, 0, -1.0); lozenge(c, 'lampCut', 0, h * 0.62, -1.1, 0.4, 0.8); });
    for (let i = 0; i <= n; i++) c.at(-L / 2 + i * w, 0, 0.1, 0, 1, () => { c.add(G, box(1.5, 0.9, 1.2), 0, 0, -0.2); c.add('columnRoyal', loft(rectPoly(1.05, 0.9), [[0, 0.8], [0, h - 3.2]], { mode: 'offset' })); c.add('goldCarved', loft(rectPoly(1.05, 0.9), [[0.02, h - 3.4], [0.12, h - 3.2], [0.02, h - 3.0], [0.34, h - 2.2]], { mode: 'offset' })); lozenge(c, 'gemIceBlue', 0, h * 0.52, 0.45, 0.24, 0.5, 0, 0.6); });
    c.at(0, h - 2.4, 0, 0, 1, () => { c.add('stoneRoyal', box(L + 0.8, 2.35, 1.8), 0, 0, -0.9); c.add(G, box(L + 0.8, 0.3, 0.5), 0, 0.1, 0.1); c.add('friezeRoyal', box(L + 0.8, 0.75, 0.34), 0, 0.42, 0.1); c.add(G, box(L + 1.2, 0.24, 0.6), 0, 1.2, 0.2); c.add('stoneRoyal', box(L + 1.7, 0.6, 1.0), 0, 1.46, 0.3); c.add(G, box(L + 1.8, 0.2, 1.1), 0, 2.02, 0.3); const m = Math.round(L / 1.1); for (let i = 0; i <= m; i++) c.add(G, leaf(0.6, 0.8, 0.08, 0, 1), -L / 2 + (i * L) / m, 0.12, 0.34, 0, 1, 0, Math.PI); });
    const o = { h: 0.74, gap: 6.2, w: 0.85, tall: 1.0, lamp: 2, ends: [1, k === 8 ? 1 : 0] }; if (k === 7) { const m = up[1] - L / 2; rail(c, [-L / 2, h, -0.2], [m - GZ - GW, h, -0.2], { ...o, ends: [1, 1] }); rail(c, [m - GZ + GW, h, -0.2], [L / 2, h, -0.2], o); } else rail(c, [-L / 2, h, -0.2], [L / 2 - (k === 8 ? 6 : 0), h, -0.2], o); // an opening for the upper gallery
  })));
}
// ---------- the great stair: it widens towards the foot, its balustrades swing out with it
function stair(c) {
  const { foot, top } = PAL, n = 34, dz = (foot - top) / n, dy = F / n, zs = (k) => foot - k * dz; c.zone = 'pbase';
  for (let k = 0; k < n; k++) { const z1 = zs(k), z0 = zs(k + 1), a = stairHalf(z1), b = stairHalf(z0), y = (k + 1) * dy; c.add('riserRoyal', sheet((u, v) => [lerp(-1, 1, u) * a, y - dy + dy * v, z1], 1, 1, { up: [0, 0, 1] })); c.add('stoneRoyal', sheet((u, v) => [lerp(-1, 1, u) * lerp(a, b, v), y, lerp(z1, z0, v)], 1, 1, { up: [0, 1, 0] })); c.add(G, box(2 * a, 0.09, 0.09), 0, y - 0.1, z1 + 0.02); }
  mirror(c, (s) => {
    const P = Array.from({ length: 9 }, (_, i) => { const z = lerp(foot, top, i / 8); return [stairHalf(z) + 0.45, stairY(z), z]; }); // the flank under the balustrade
    c.add('stoneRoyal', sheet((u, v) => { const z = lerp(foot, top, u); return [stairHalf(z) + 0.95, lerp(-0.1, stairY(z) + 0.05, v), z]; }, 20, 1, { up: [1, 0, 0] })); for (const [d, w] of [[0.1, 0.2], [1.3, 0.12]]) c.add(G, tube(Array.from({ length: 21 }, (_, i) => { const z = lerp(foot, top, i / 20); return [stairHalf(z) + 1.02, Math.max(0.1, stairY(z) - d), z]; }), w, 5));
    for (let i = 1; i < 7; i++) { const z = lerp(foot, top, i / 7.4), y = stairY(z); c.at(stairHalf(z) + 0.98, 0, z, Math.PI / 2, 1, () => { if (y > 5) archGold(c, 3.4, y * 0.35, y - 2.4, y - 1.8, { s: 0.7, fill: null }); lozenge(c, 'gemIceBlue', 0, y * 0.42 + 0.3, 0, 0.6, Math.min(1.6, y * 0.16 + 0.4)); }); }
    for (let i = 0; i < 8; i++) rail(c, P[i], P[i + 1], { h: 0.74, gap: 6, w: 0.7, lamp: 0, ends: [i === 0 ? 0 : 1, 0] });
    pier(c, stairHalf(foot) + 1.6, 0, foot + 0.6, 3.6, 6.4, { fin: 0 }); pier(c, stairHalf(foot) + 1.6, 6.4, foot + 0.6, 2.4, 1.2, { fin: 1.1, stone: false }); pier(c, stairHalf(top) + 0.8, F, top - 0.6, 1.6, 2.6, { fin: 1.0 });
  });
  c.add('stoneRoyal', loft(rectPoly(2 * PAL.half[1] + 7, 5), [[0.8, 0], [0.8, 0.12], [0, 0.14], [0, 0.26]], { mode: 'offset', top: true }), 0, 0, foot + 2.0);
}
// The two nagas lie on the balustrades of the stair and rise at its upper third
function nagas(c) {
  c.zone = 'pnaga'; mirror(c, () => { const P = (z, dx, dy, dz = 0) => [stairHalf(z) + 0.5 + dx, stairY(z) + dy, z + dz]; royalNaga(c, [P(71, 0.4, 2.6), P(68, 0.9, 3.4), P(64.5, -0.2, 3.6), P(61, 0.9, 3.3), P(57.5, 0.0, 3.5), P(54.2, 0.8, 3.7), P(51, -0.2, 4.4), P(49.4, -1.7, 6.6, 0.4), P(48.6, -0.6, 9.6, 1.0), P(48, 1.9, 11.9, 1.4), P(47.6, 3.7, 14.4, 1.4), P(47.4, 2.9, 17.0, 1.7), P(47.2, 0.7, 17.9, 2.6)], 1.4, 2.7, [-0.85, 0.52]); });
}
// ---------- the pillared hall
const O1 = { solid: SOLID }, hW = 12.6, hC = 18.6;
function wing(c, s) { // the right one; the left one is its mirror image. Drawn for the front half, then mirrored to the back
  const x0 = 27, x1 = 69, z = 13, g = bay[0], gw = 7.2, zg = 18.4, solid = s > 0 ? SOLID : null; c.zone = 'phall';
  for (const f of S2) c.at(0, 0, 0, 0, [1, 1, f], () => { const q = f > 0 ? solid : null;
    row(c, [x0, z], [g - gw, z], F, hW, 2, { r: 0.74, lamps: 1, solid: q, ends: [0, 1] }); row(c, [g + gw, z], [x1, z], F, hW, 3, { r: 0.74, lamps: 1, solid: q, ends: [1, 0] });
    row(c, [g - gw, zg], [g - gw, z], F, hW, 1, { r: 0.74, ends: [1, 0] }); row(c, [g + gw, z], [g + gw, zg], F, hW, 1, { r: 0.74, ends: [0, 1] });
    // its gable: one tall arch, a steep double roof
    c.at(g, F, zg, 0, 1, () => { for (const x of S2) { pillar(c, hW + 0.4, 0.86); c.at(x * gw, 0, 0, 0, 1, () => pillar(c, hW + 0.6, 0.9)); c.at(x * 4.5, 0, -0.2, 0, 1, () => pillar(c, hW - 2.4, 0.5)); c.at(x * (gw + 4.5) / 2, 0, 0, 0, 1, () => { c.add('panelRoyal', box(gw - 4.9, 2.6, 0.4), 0, hW - 2.3, -0.2); lozenge(c, 'gemIceBlue', 0, hW - 1.0, 0.05, 0.45, 0.8); }); }
      archGold(c, 9, hW - 4.6, hW + 1.6, hW + 3.2, { s: 1.35 }); lantern(c, 0, hW + 0.6, -2.4, 2.5, 3.4); c.add('veilRoyal', flatPoly([[-4.2, 0], [4.2, 0], [4.2, hW], [-4.2, hW]], -4)); altar(c, 0, 0, -3.4, 0.42); });
    c.at(g, F + hW + 3.0, 0, 0, 1, () => { roof(c, { w: 9.0, h: 12.4, z0: 6, z1: zg + 1.6, s: 0.9 }); roof(c, { w: 10.2, h: 16.2, z0: 4, z1: zg - 2.2, s: 0.9, ped: false }); });
    // tall panes behind the pillars, with golden bars and light behind them
    c.add('veilRoyal', flatPoly([[x0 + 2, 0], [x1 - 9, 0], [x1 - 9, hW], [x0 + 2, hW]], 0), 0, F, z - 5.4); for (let k = 0; k <= 9; k++) { const x = lerp(x0 + 2, x1 - 9, k / 9); c.add('columnRoyal', box(0.34, hW, 0.34), x, F, z - 5.4); if (k < 9) c.at(x + (x1 - x0 - 11) / 18, F, z - 5.4, 0, 1, () => archGold(c, (x1 - x0 - 11) / 9 - 0.3, hW - 3.4, hW - 0.8, hW, { s: 0.42, fill: null, lod: 1 })); }
    for (let k = 0; k < 4; k++) c.at(lerp(x0 + 5, x1 - 13, k / 3), F, z - 8.4, 0, 1, () => candle(c, 1));
    skirt(c, [x0 - 2, x1 - 5, 0, z - 5], F + hW + 7.4, [x0 - 2, x1 + 2.2, 0, z + 2.2], F + hW + 2.4, { sides: [0], s: 0.9, horns: 0 });
  });
  row(c, [x1, z], [x1, -z], F, hW, 5, { r: 0.74, lamps: 2, solid }); if (solid) for (const f of S2) for (const x of [g - gw, g + gw]) SOLID.push([x, f * zg, 1.6, F, F + 8]);
  skirt(c, [x0 - 2, x1 - 5, -z + 5, z - 5], F + hW + 7.4, [x0 - 2, x1 + 2.2, -z - 2.2, z + 2.2], F + hW + 2.4, { sides: [1], s: 0.9 }); for (const [x, y] of [[x1 - 4.5, 0]]) for (const f of S2) c.at(x, F, f * 6.4, 0, 1, () => pillar(c, hW + 1, 0.6));
  // three lengths of roof rise from the outer end to the spire, two from the side of the main hall
  const Y = F + hW, E = (sg, x, w, y, h, from, back = false) => c.at(0, y, 0, (sg * Math.PI) / 2, 1, () => roof(c, { w, h, z0: sg > 0 ? from : -from, z1: sg > 0 ? x : -x, s: 0.86, chofa: 1.15 }));
  E(1, 65.5, 8.6, Y + 3.6, 6.6, 44); E(1, 59.4, 7.8, Y + 6.4, 7.4, 44); E(1, 53.4, 6.8, Y + 9.0, 8.2, 44); E(-1, 36.6, 6.8, Y + 9.0, 8.2, 46); E(-1, 31.0, 7.8, Y + 6.4, 7.4, 46); c.at(0, Y + 3.6, 0, Math.PI / 2, 1, () => roof(c, { w: 8.6, h: 6.6, z0: 20, z1: 46, s: 0.86, front: false }));
  c.at(g, Y + 17.8, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[6.0, -8], [5.8, 1]])); tower(c, [5.8, 4.9], 25, { h: 3.6, tiers: 5 }); });
}
function candle(c, q = 1) { c.at(0, 0, 0, 0, q, () => { c.add(G, lathe([[1.1, 0], [1.1, 0.3], [0.7, 0.6], [0.4, 1.2], [0.9, 1.8], [1.0, 2.2], [0.4, 2.6]], 10)); c.add('lampRoyal', lathe([[0.1, 2.5], [0.75, 3.4], [0.5, 4.6], [0.24, 5.6], [0.02, 7.4]], 7)); for (let k = 0; k < 6; k++) c.at(0, 2.2, 0, (k / 6) * TAU, 1, () => c.add('fireRoyal', leaf(0.8, 2.6, 0.2, 0.5), 0, 0, 0.7)); }); }
// The altar of light: golden steps, and on them a flaming tiered tree of gold
export function altar(c, x, y, z, q = 1) {
  c.at(x, y, z, 0, q, () => { const P = redentPoly(1); let h = 0; for (const [w, t] of [[6.2, 1.1], [5.2, 1.0], [4.3, 0.9], [3.5, 0.9]]) { c.add('goldInner', loft(P, [[w, h], [w, h + t * 0.3], [w * 0.95, h + t * 0.42], [w * 0.95, h + t * 0.8], [w, h + t]], { top: true })); for (let k = 0; k < 4; k++) c.at(0, h + t * 0.55, 0, (k * Math.PI) / 2, 1, () => { for (const i of [-1, 0, 1]) lozenge(c, 'lampCut', i * w * 0.45, 0, w * 0.95, 0.22, 0.24); }); h += t; }
    c.add('goldInner', lathe([[2.6, h], [1.5, h + 0.8], [1.1, h + 1.5], [2.3, h + 2.4], [2.6, h + 2.9], [1.2, h + 3.2]], 16)); h += 2.8;
    for (let j = 0; j < 9; j++) { const r = 2.6 * Math.pow(0.82, j), y0 = h + j * 1.02 * Math.pow(0.95, j), n = 16 - j; for (let k = 0; k < n; k++) c.at(0, y0, 0, ((k + (j % 2) * 0.5) / n) * TAU, 1, () => { c.add('goldInner', leaf(0.62 * (0.5 + r * 0.3), 1.9 * (0.4 + r * 0.25), 0.16, 0.6), 0, 0, r * 0.8); if (k % 2) c.add('fireRoyal', leaf(0.45 * (0.5 + r * 0.3), 1.7 * (0.4 + r * 0.25), 0.16, 0.4), 0, 0.3, r * 0.66); }); }
    c.add('fireRoyal', lathe([[1.3, h - 0.2], [1.5, h + 1.2], [0.9, h + 4.2], [0.5, h + 6.8], [0.02, h + 11]], 10)); c.add(G, lathe([[0.5, h + 7], [0.62, h + 7.4], [0.2, h + 8.2], [0.34, h + 8.8], [0.01, h + 12.6]], 8)); });
}
// Inside: a ceiling of crystal between golden beams, a crown of lights, and the king of this heaven on his throne before the light
function hall(c) {
  const z0 = c.zone; c.zone = 'palin'; const Y = F + hC + 1.2; c.add('panelRoyal', sheet((u, v) => [lerp(-26, 26, u), Y + 1.6 * Math.sin(u * Math.PI), lerp(-25, 25.6, v)], 12, 1, { up: [0, -1, 0] })); for (let k = -4; k <= 4; k++) c.add('goldCarved', box(0.6, 0.7, 50), k * 6, Y - 0.3 + 1.6 * Math.cos((k * 6 / 26) * Math.PI / 2), 0); for (let k = -4; k <= 4; k++) c.add(G, box(52, 0.4, 0.6), 0, Y - 0.1, k * 6);
  for (const s of S2) for (const z of [19.4, 11, 2.6, -6, -14.5]) c.at(s * 13.4, F, z, 0, 1, () => { pillar(c, hC, 0.9); }); for (const s of S2) for (const z of [15.2, 6.8, -1.6]) { c.at(s * 13.4, F, z, 0, 1, () => { candle(c, 0.62); }); lantern(c, s * 13.4, Y - 0.6, z, 1.5, 4.6); }
  c.at(0, Y + 0.6, 16.6, 0, 1, () => { c.add(G, box(0.12, 4.4, 0.12), 0, -4.4, 0); for (const [r, y, n] of [[2.6, -5.2, 12], [1.7, -4.4, 8]]) { c.add(G, lathe([[r, y], [r + 0.16, y + 0.12], [r, y + 0.24]], 30)); for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => { c.add('lampRoyal', lathe([[0.02, 0.2], [0.2, 0.5], [0.12, 0.85], [0.01, 1.3]], 6), 0, y + 0.1, r + 0.08); c.add('lampCut', lathe([[0.01, -1.0], [0.16, -0.55], [0.03, 0]], 5), 0, y, r + 0.08); }); } c.add('lampCut', lathe([[0.01, -7.6], [0.6, -6.6], [0.2, -5.6]], 8)); });
  c.zone = 'pking'; c.at(0, F, 13.2, 0, 1, () => { c.add('goldInner', loft(redentPoly(1), [[3.4, 0], [3.4, 0.3], [3.1, 0.42], [3.1, 0.8], [3.4, 1.0]], { top: true })); c.add('goldCarved', loft(redentPoly(1), [[2.5, 1], [2.3, 1.2], [2.0, 1.6], [2.2, 2.3], [2.25, 2.6]], { top: true })); for (const s of S2) lozenge(c, 'gemIceBlue', s * 1.5, 0.6, 3.12, 0.3, 0.3);
    c.at(0, 2.6, 0.5, 0, 3.1, () => king(c, 'sword')); for (let k = -9; k <= 9; k++) { const a = k * 0.17; c.add(G, leaf(0.5, 1.7 - Math.abs(k) * 0.04, 0.12, 0.12), Math.sin(a) * 2.1, 5.4 + Math.cos(a) * 2.1, -1.3, 0, 1, 0, -a); } for (const s of S2) c.at(s * 4.6, 0, 1.2, -s * 0.5, 0.95, () => standing(c, s > 0 ? 'silkGold' : 'silkLilac')); });
  c.zone = z0;
}
function centre(c) {
  const x1 = 27, z1 = 26, xp = 7.9, zp = 31.2, Y = F + hC; c.zone = 'phall';
  mirror(c, (s) => { const q = s > 0 ? SOLID : null; row(c, [11.9, z1], [x1, z1], F, hC, 4, { r: 0.86, lamps: 2, solid: q, s: 1.05 }); row(c, [x1, z1], [x1, 13], F, hC, 3, { r: 0.86, lamps: 2, ends: [0, 1], solid: q, s: 1.05 }); row(c, [x1, -13], [x1, -z1], F, hC, 3, { r: 0.86, lamps: 2, solid: q, s: 1.05 }); row(c, [x1, -z1], [0, -z1], F, hC, 6, { r: 0.86, lamps: 2, ends: [0, s > 0 ? 1 : 0], solid: q, s: 1.05 });
    c.at(x1, F, 0, Math.PI / 2, 1, () => { c.add('wallRoyal', box(26, hC - hW - 2, 0.6), 0, hW + 2, 0); entab(c, 27, hC, 2.4, 2, {}); });
    // the porch: pairs of taller pillars step forward beside the portal
    row(c, [11.9, 29.6], [11.9, z1], F, hC + 0.6, 1, { r: 0.8, ends: [1, 0] }); c.at(xp, F, zp, 0, 1, () => pillar(c, hC + 1.4, 1.05)); if (q) SOLID.push([xp, zp, 1.9, F, F + 9], [11.9, 29.6, 1.6, F, F + 9]);
    c.at((xp + 11.9) / 2, F + hC + 0.4, 30.4, 0, 1, () => { c.add('stoneRoyal', box(6.4, 2.4, 2.4), 0, 0, -1.2); entab(c, 6.2, 0, 2.6, 2.2, {}); archGold(c, 2.6, -4.6, -0.3, 0, { s: 0.7 }); });
    // panes behind the outer pillars
    c.add('veilRoyal', flatPoly([[10.4, 0], [x1 - 3.4, 0], [x1 - 3.4, hC], [10.4, hC]], 0), 0, F, z1 - 4.6); for (let k = 0; k <= 4; k++) c.add('columnRoyal', box(0.36, hC, 0.36), lerp(10.4, x1 - 3.4, k / 4), F, z1 - 4.6); for (const x of [14.6, 21]) c.at(x, F, z1 - 7.4, 0, 1, () => candle(c, 1.35)); });
  // the golden portal: three arches one inside the other, open to the hall
  for (const [k, w, h, z, d, m] of [[0, 12.2, 20.4, 30.6, 1.0, 'goldCarved'], [1, 10.2, 17.8, 29.0, 1.0, 'friezeRoyal'], [2, 8.6, 15.8, 27.2, 1.2, 'goldCarved']]) { const A = archPts(0, w, h * 0.56, h); c.at(0, F, z, 0, 1, () => { const W = 7.6, H = 22.6 - k * 0.8; c.add(m, cutWall([[-W, 0.02], ...[[-w / 2, 0.02]], ...A, [w / 2, 0.02], [W, 0.02], [W, H], [-W, H]], [], d)); c.add(G, sweepBar(A, 0.5, d + 0.5)); c.add(G, sweepBar(archPts(0, w + 1.7, h * 0.56, h + 1.3), 0.16, d + 0.24)); for (const q of S2) { c.add(G, box(0.5, h * 0.56, d + 0.5), q * (w / 2 + 0.22), 0, 0); if (!k) for (let j = 0; j < 5; j++) lozenge(c, j % 2 ? 'lampCut' : 'gemIceBlue', q * (w / 2 + 0.95), 1.8 + j * 2.3, d / 2, 0.32, 0.7); } c.add(G, leaf(1.6, 3.0, 0.4), 0, h + 0.4, d / 2); lozenge(c, 'gemIceBlue', 0, h + 1.5, d / 2 + 0.2, 0.5, 0.95);
      if (!k) for (const q of S2) c.at(q * 5.6, 18.4, d / 2 + 0.04, 0, 1, () => { lozenge(c, 'lampCut', 0, 0.4, 0, 0.55, 1.1); lozenge(c, 'gemIceBlue', q * 0.9, 2.2, 0, 0.34, 0.6); lozenge(c, 'gemIceBlue', -q * 1.5, 2.9, 0, 0.3, 0.5); }); }); }
  { const w = 8.6, h = 15.8, A = [[-w / 2, 0], ...archPts(0, w, h * 0.56, h), [w / 2, 0]]; c.add('goldInner', sheet((u, v) => { const t = u * (A.length - 1), i = Math.min(A.length - 2, Math.floor(t)), f = t - i; return [lerp(A[i][0], A[i + 1][0], f), F + lerp(A[i][1], A[i + 1][1], f), lerp(20.5, 27.2, v)]; }, (A.length - 1) * 2, 1, {})); } // golden lining
  c.at(0, F, zp, 0, 1, () => { c.add('goldCarved', box(2 * xp, 3.0, 1.0), 0, hC + 1.4, -0.5); entab(c, 2 * xp + 2.4, hC + 1.2, 2.8, 2.2, {}); }); lantern(c, 0, F + 19.6, 29.9, 1.7, 1.8);
  for (const q of S2) c.at(q * 6.6, F, 32.4, 0, 1, () => guardian(c)); 
  altar(c, 0, F, PAL.ALTAR, 0.78); // the throne of light, and behind it a golden shell that keeps the light in
  c.add('goldInner', sheet((u, v) => { const a = lerp(-1.75, 1.75, u) + Math.PI, r = 9.4; return [Math.sin(a) * r, F + v * 18.4, PAL.ALTAR + 1 + Math.cos(a) * r]; }, 24, 1, {})); for (let k = 0; k <= 12; k++) { const a = lerp(-1.75, 1.75, k / 12) + Math.PI, r = 9.2; c.at(Math.sin(a) * r, F, PAL.ALTAR + 1 + Math.cos(a) * r, a + Math.PI, 1, () => { c.add('goldCarved', box(0.5, 16, 0.5)); if (k < 12) lozenge(c, 'lampCut', 1.1, 8, 0.2, 0.4, 0.9); }); }
  hall(c);
  // roofs over the front hall
  skirt(c, [-13, 13, 8, 13.6], Y + 9.6, [-x1 - 2.6, x1 + 2.6, 8, z1 + 2.6], Y + 2.5, { sides: [0, 1, 3] }); skirt(c, [-13, 13, -13.6, 8], Y + 9.6, [-x1 - 2.6, x1 + 2.6, -z1 - 2.6, 8], Y + 2.5, { sides: [1, 2, 3] });
  for (const f of S2) c.at(0, Y + 3.6, 0, f > 0 ? 0 : Math.PI, 1, () => { roof(c, { w: 10.6, h: 14.8, z0: 6, z1: f > 0 ? zp + 2.2 : z1 + 3, s: 1.12, chofa: 1.25 }); roof(c, { w: 13.6, h: 21.4, z0: 4, z1: f > 0 ? zp - 1.6 : z1 - 1, s: 1.12, ped: false, chofa: 1.25 }); });
  // second storey with its own gable in front and behind
  c.zone = 'proof'; const y2 = Y + 9.4, h2 = 8.8; mirror(c, () => { for (const f of S2) c.at(0, 0, 0, 0, [1, 1, f], () => { row(c, [6.6, 14.6], [19, 14.6], y2, h2, 5, { r: 0.52, eh: 2.0, lamps: 2, s: 0.9 }); }); row(c, [19, 14.6], [19, -14.6], y2, h2, 8, { r: 0.52, eh: 2.0, lamps: 2, ends: [0, 0], s: 0.9 }); c.add('veilRoyal', flatPoly([[-13, 0], [13, 0], [13, h2], [-13, h2]], 0), 17, y2, 0, Math.PI / 2); }); for (const f of S2) c.add('veilRoyal', flatPoly([[-17, 0], [17, 0], [17, h2], [-17, h2]], 0), 0, y2, f * 12.4);
  skirt(c, [-12, 12, -8, 8], y2 + h2 + 6.4, [-21.2, 21.2, -16.8, 16.8], y2 + h2 + 2.1, { s: 0.95 });
  for (const f of S2) c.at(0, y2 + h2 + 2.6, 0, f > 0 ? 0 : Math.PI, 1, () => { if (f > 0) { roof(c, { w: 8.4, h: 10.6, z0: 2, z1: 20.4, s: 0.98, chofa: 1.2 }); roof(c, { w: 10.2, h: 15.6, z0: 1, z1: 17.4, s: 0.98, ped: false, chofa: 1.2 }); } if (f > 0) c.at(0, -h2 - 2.6, 18.4, 0, 1, () => { for (const x of S2) c.at(x * 6.4, 0, 0, 0, 1, () => pillar(c, h2 + 1.2, 0.62)); archGold(c, 11.4, h2 - 3.6, h2 + 0.6, h2 + 1.6, { s: 1 }); entab(c, 14.4, h2 + 0.8, 2.0, 1.8, { s: 0.9 }); }); });
  // five lengths of roof fall in steps to either side and to the back, each on a row of small arches; in front two short ones rise behind the gables
  const STEP = [[34.5, 13.4, 50.6, 10, 24], [27.4, 11.8, 55.4, 10, 18], [20.8, 10.2, 59.8, 10, 13], [15.4, 8.8, 64.0, 9.8, 8], [11.4, 7.4, 68.2, 9.4, 2]];
  for (const q of [0, 1, 2, 3]) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => STEP.forEach(([z, w, y, h, z0], k) => { if (!q && k < 3) return; c.at(0, y, 0, 0, 1, () => roof(c, { w, h, z0: z0 - 2, z1: q ? z : z + 2, s: 0.98, cv: 0.5, chofa: 1.28 })); if (!q) return;
    const h0 = [8.6, 6.4, 6.0, 5.4, 5.0][k]; row(c, [-w + 1.6, z - 1.4], [w - 1.6, z - 1.4], y - h0 - 1.2, h0 - 0.6, Math.max(3, Math.round(w / 2.4)), { r: 0.42, eh: 1.6, s: 0.8, fill: k > 2 ? null : 'friezeRoyal', lamps: k < 2 ? 2 : 0 }); for (const f of S2) c.at(0, 0, 0, 0, [f, 1, 1], () => row(c, [w - 1.6, z - 1.4], [w - 1.6, z0], y - h0 - 1.2, h0 - 0.6, 3, { r: 0.42, eh: 1.6, s: 0.8, ends: [0, 0] })); c.add('wallRoyal', box(2 * w - 5, h0 - 0.4, 0.3), 0, y - h0 - 1.2, z - 3.4); for (const f of S2) c.add('wallRoyal', box(0.3, h0 - 0.4, z - z0 - 3), f * (w - 3.4), y - h0 - 1.2, (z + z0) / 2 - 1.5); }));
  // the tower: a tall drum that carries the highest spire of all heavens
  c.zone = 'pcrown'; c.at(0, 73, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[9.0, -20], [8.8, 1]])); tower(c, [8.8, 7.5, 6.3], 31, { h: 4.6, tiers: 6 }); });
}
function guardian(c) { // golden deva who guards the portal, before a halo of flames
  c.add('goldCarved', loft(rectPoly(1.9, 1.7), [[0.1, 0], [0.1, 0.3], [0, 0.5], [0, 1.4], [0.14, 1.6]], { mode: 'offset', top: true })); for (const x of [0]) lozenge(c, 'gemIceBlue', x, 0.95, 0.86, 0.3, 0.32);
  c.at(0, 1.6, 0.1, 0, 1.75, () => c.wear({ goldRoyal: 'goldLine' }, () => doorDeva(c))); for (let k = -6; k <= 6; k++) { const a = k * 0.2; c.add(G, leaf(0.42, 1.5 - Math.abs(k) * 0.05, 0.12, 0.1), Math.sin(a) * 0.95, 3.6 + Math.cos(a) * 1.1, -0.5, 0, 1, 0, -a); }
}
// ---------- low rear colonnade with a small pavilion at its end
function annex(c) {
  const x = -52, w = 8.5, z0 = up[2] - 1, z1 = -58, y = F1, h = 10.2; c.zone = 'pannex'; for (const s of S2) row(c, ...(s > 0 ? [[x + w, z0], [x + w, z1]] : [[x - w, z1], [x - w, z0]]), y, h, 5, { r: 0.6, lamps: 1, solid: SOLID, lampZ: -3 });
  c.add('stoneRoyal', loft(rectPoly(2 * w + 3, z0 - z1 + 1), [[0, y + h + 0.4], [0, y + h + 2.4]], { mode: 'offset', top: true, bottom: true }), x, 0, (z0 + z1) / 2); for (const s of S2) rail(c, [x + s * (w + 1), y + h + 2.4, s > 0 ? z0 : z1], [x + s * (w + 1), y + h + 2.4, s > 0 ? z1 : z0], { h: 1.5, gap: 6, lamp: 2, tall: 0.5 });
  c.at(x, y, z1 - 7, 0, 1, () => { const q = 8.4; each4(c, () => { row(c, [-q, q], [q, q], 0, h + 0.6, 3, { r: 0.6, ends: [1, 0], lamps: 2 }); c.at(0, h + 3.4, 0, 0, 1, () => roof(c, { w: 6.4, h: 8.4, z0: 0, z1: q + 2.2, s: 0.8 })); }); skirt(c, [-5, 5, -5, 5], h + 8, [-q - 2.2, q + 2.2, -q - 2.2, q + 2.2], h + 3, { s: 0.85 }); c.at(0, h + 10.6, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[4.6, -4], [4.2, 1]])); mondop(c, 4.2, 20, { drum: 3.6, tiers: 5 }); }); candle(c, 1.2); for (const a of S2) for (const b of S2) SOLID.push([x + a * q, z1 - 7 + b * q, 1.05, y, y + 8]); });
}
// Stairs behind the palace
function flanks(c) {
  c.zone = 'pbase'; for (const [f, l] of [[FLANK.a, S2], [FLANK.b, [1]]]) for (const s of l) c.at(0, 0, 0, 0, [s, 1, 1], () => { const n = Math.round((f.y1 - f.y0) / 0.62), dz = (f.z1 - f.z0) / n, dy = (f.y1 - f.y0) / n, m = (f.x0 + f.x1) / 2, w = f.x1 - f.x0;
    for (let k = 0; k < n; k++) { const z = f.z0 + (k + 0.5) * dz, y = f.y0 + k * dy; c.add('stoneRoyal', box(w, 0.2, dz + 0.02), m, y + dy - 0.2, z); c.add('riserRoyal', box(w, dy, 0.05), m, y, z - dz / 2); c.add(G, box(w, 0.09, 0.09), m, y + dy - 0.1, z - dz / 2 - 0.02); }
    for (const x of [f.x0 - 0.3, f.x1 + 0.3]) { c.add('stoneRoyal', cutWall([[-f.z1, f.y0], [-f.z0, f.y0], [-f.z1, f.y1 - 0.05]], [], 0.7), x, 0, 0, Math.PI / 2); c.add(G, tube([[x, f.y0 + 0.1, f.z0], [x, f.y1, f.z1]], 0.42, 4)); rail(c, [x, f.y0, f.z0], [x, f.y1, f.z1], { h: 1.5, gap: 6, w: 0.8, lamp: 0 }); pier(c, x, f.y0, f.z0 - 0.6, 1.9, 3.4, { fin: 1 }); }
  });
}
function solids() {
  for (const [x, z, r, y0, y1] of SOLID) for (const s of S2) palPost(s * x, z, r, y0 - 1, y1); SOLID.length = 0;
}
// ---------- the arms of the court: covered galleries between the palaces, and a tall pavilion to rest in at the corner
const main = FRAMES[0], O7 = 7.2;
// One gallery along x, L long: open arches below, two rows of pillars and a roof in steps above. open: leave out the middle bay in front, for a stair
// Two floors of arches one above the other. The upper one reaches further, over the lower terrace, to the hall of the palace; end: on which side the palace stands. open: half width of the gap for a stair
function gallery(c, L, end, { open = 0, crown = false } = {}) {
  const h = L / 2, reach = low[0] - up[0], x0 = end < 0 ? -h - reach : -h, x1 = end < 0 ? h : h + reach, l = x1 - x0, mid = (x0 + x1) / 2, deck = DECK.under, HU = 6.6; c.zone = 'court6'; c.add('floorRoyal', box(L + 0.6, 0.06, 2 * GW), 0, F1 - 0.055, 0); c.add('stoneRoyal', box(L, 1.4, 2 * GW), 0, F1 - 1.48, 0);
  c.add('floorRoyal', box(l, 0.06, 2 * GW), mid, F - 0.055, 0); c.add('panelRoyal', box(l, 0.1, 2 * GW - 0.4), mid, deck + 0.02, 0);
  for (const f of S2) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { const o = { r: 0.42, s: 0.55, eh: 1.3, lampZ: -1.6, lampS: 0.9 }, parts = f > 0 && open ? [[-h, -open], [open, h]] : [[-h, h]], X0 = f > 0 ? x0 : -x1, X1 = f > 0 ? x1 : -x0, m = (X0 + X1) / 2;
    for (const [a, b] of parts) { row(c, [a, GW], [b, GW], 0, F1 - 1.5, Math.max(1, Math.round((b - a) / 9)), { r: 0.5, s: 0.6, eh: 1.3, lamps: 1 }); row(c, [a, GW], [b, GW], F1, DECK.h, Math.max(1, Math.round((b - a) / 6.4)), { ...o, r: 0.5, s: 0.62, eh: DECK.e, lamps: 1, lampS: 1.1, ends: [1, 1] }); rail(c, [a, F1, GW], [b, F1, GW], { h: 0.74, gap: 9, w: 0.4, lamp: 0, ends: [0, 0] }); }
    if (f > 0 && open) entab(c, 2 * open, F1 + DECK.h, DECK.e, 1.0, { s: 0.55 }); { const a = X0 < -h ? X0 : h, b = X0 < -h ? -h : X1; if (b - a > 1) c.at((a + b) / 2, F1, GW, 0, 1, () => { archGold(c, b - a - 1, DECK.h - 4.4, DECK.h - 0.4, DECK.h, { s: 0.8 }); entab(c, b - a, DECK.h, DECK.e, 1.0, { s: 0.55 }); }); } // the wide arch over the lower terrace
    c.at(m, deck, GW + 0.3, 0, 1, () => entab(c, l, -0.05, F - deck + 0.06, 1.2, { s: 0.62, lod: 1 })); row(c, [X0, GW], [X1, GW], F, HU, Math.max(2, Math.round(l / 4.6)), { ...o, lamps: 2, ends: [1, 1] }); rail(c, [X0, F, GW], [X1, F, GW], { h: 0.74, gap: 9, w: 0.4, lamp: 0, ends: [0, 0] }); });
  c.at(mid, F + HU + 1.2, 0, Math.PI / 2, 1, () => { roof(c, { w: GW + 1.3, h: 4.3, z0: -l / 2 - 0.6, z1: l / 2 + 0.6, s: 0.5, front: false }); if (l > 40) roof(c, { w: GW + 0.2, h: 5.4, z0: -l * 0.37, z1: l * 0.37, s: 0.5, back: true, ped: false }); });
  if (crown) c.at(0, F + HU + 1.4, 0, 0, 1, () => { for (const f of S2) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { roof(c, { w: 6.0, h: 7.4, z0: 0, z1: GW + 2.6, s: 0.62, chofa: 1.3 }); roof(c, { w: 4.8, h: 8.8, z0: 0, z1: GW + 1.2, s: 0.62, ped: false }); }); c.add('wallRoyal', loft(redentPoly(1), [[3.4, 3], [3.2, 8.6]])); c.at(0, 8.4, 0, 0, 1, () => tower(c, [3.2, 2.7, 2.2], 15, { h: 1.7, tiers: 5 })); });
}
function court(c) {
  const L = XC - ARM.h - low[0]; mirror(c, () => { c.wear(GLASS_ROOF, () => { c.at(GMID, 0, GZ, 0, 1, () => gallery(c, L, -1, { open: GSTAIR.w + 0.3, crown: true })); c.at(XC, 0, GZ + ARM.h + ARM.l / 2, -Math.PI / 2, 1, () => gallery(c, ARM.l, 1)); c.at(XC, 0, GZ, 0, 1, () => pavilion(c)); });
    const n = 36, z0 = GZ + GW, dz = GSTAIR.l / n, dy = F1 / n; c.zone = 'court6'; for (let k = 0; k < n; k++) { const z = z0 + GSTAIR.l - (k + 1) * dz, y = (k + 1) * dy; c.add('riserRoyal', box(2 * GSTAIR.w, y, dz), GMID, 0, z + dz / 2); if (k % 2) c.add(G, box(2 * GSTAIR.w, 0.05, 0.06), GMID, y - 0.05, z + dz + 0.01); } for (const s of S2) { const x = GMID + s * (GSTAIR.w + 0.3); c.add('stoneRoyal', cutWall([[-z0 - GSTAIR.l, 0], [-z0, 0], [-z0, F1]], [], 0.7), x, 0, 0, Math.PI / 2); c.add(G, tube([[x, 0.1, z0 + GSTAIR.l], [x, F1, z0]], 0.36, 4)); rail(c, [x, 0, z0 + GSTAIR.l], [x, F1, z0], { h: 0.74, gap: 5.5, w: 0.5, lamp: 0 }); pier(c, x, 0, z0 + GSTAIR.l + 0.6, 1.5, 3.0, { fin: 1 }); } });
  // what blocks the way
  const solid = (x, z, r, y0, y1) => { for (const s of S2) onePost(main, s * x, z, r, y0, y1); }, line = (x0, z0, x1, z1, skip = null, y = F1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / 0.42); for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), z = lerp(z0, z1, k / n); if (!skip?.(x, z)) solid(x, z, 0.45, y - 0.6, y + 3); } }, a = low[0], b = XC - ARM.h, e = GZ + ARM.h, stairGap = (x) => Math.abs(x - GMID) < GSTAIR.w;
  line(a, GZ + GW, b, GZ + GW, stairGap); line(a, GZ - GW, b, GZ - GW); for (const f of S2) { line(XC + f * GW, e, XC + f * GW, e + ARM.l); const N = Math.round((L / 2 - GSTAIR.w - 0.3) / 9); for (const s of S2) for (let k = 0; k <= N; k++) solid(GMID + s * lerp(GSTAIR.w + 0.3, L / 2, k / N), GZ + GW, 0.9, -1, F1 - 2); const M = Math.round(L / 9); for (let k = 0; k <= M; k++) solid(a + (L * k) / M, GZ - GW, 0.9, -1, F1 - 2); for (const z of [e, e + ARM.l / 2, e + ARM.l]) solid(XC + f * GW, z, 0.9, -1, F1 - 2); }
  for (const f of S2) { line(up[0], GZ + f * GW, b, GZ + f * GW, null, F); line(XC + f * GW, e, XC + f * GW, e + ARM.l + low[0] - up[0], null, F); } pavilionSolids();
  for (let k = 0; k <= 60; k++) for (const s of S2) solid(GMID + s * (GSTAIR.w + 0.3), GZ + GW + (GSTAIR.l * k) / 60, 0.42, -1, F1 * (1 - k / 60) + 2.5);
}
// The side palaces are the great palace itself, copied and turned to face each other. Only the king and his throne stay where they are
export const vihara = (c) => c.wear(GLASS, () => {
  const had = c.mark(); palace(c); for (const f of FRAMES.slice(1)) c.turned(had, f.ry > 0 ? 1 : -1, f.x, f.z, (key) => !/^pking\|/.test(key) && !key.endsWith('~1'));
  inPalace(c, () => court(c)); FRAMES.slice(1).forEach((f) => c.at(f.x, TOP, f.z, f.ry, K, () => { const x = f.x > 0 ? 84.35 : -84.35; c.zone = 'pbase'; rail(c, [x - Math.sign(x) * 0.7, F1, GZ - GW], [x - Math.sign(x) * 0.7, F1, GZ + GW], { h: 0.74, gap: 9, w: 0.6, lamp: 0, ends: [1, 1] }); { const q = Math.sign(x) * (up[0] - 0.2); rail(c, [q, F, GZ - GW], [q, F, GZ + GW], { h: 0.74, gap: 9, w: 0.6, lamp: 0, ends: [1, 1] }); for (let i = -10; i <= 10; i++) onePost(f, q, GZ + (GW * i) / 10, 0.5, F - 0.6, F + 3); } for (let i = -10; i <= 10; i++) onePost(f, x - Math.sign(x) * 0.6, GZ + (GW * i) / 10, 0.45, F1 - 0.6, F1 + 3); })); // no gallery leaves from their far ends
});
function palace(c) {
  SOLID.length = 0; inPalace(c, () => { lowerTerrace(c); baseStorey(c); stair(c); nagas(c); flanks(c); c.zone = 'phall'; mirror(c, (s) => wing(c, s)); centre(c); }); solids(); inPalace(c, () => annex(c)); { const L = SOLID.slice(); SOLID.length = 0; for (const [x, z, r, y0, y1] of L) palPost(x, z, r, y0 - 1, y1); }
  viharaSolids();
}
function viharaSolids() {
  palWall(-low[0], low[0], low[2], low[1], -2, F1 - 0.5); palWall(-mid[0], mid[0], low[1], mid[1], -2, F1 - 0.5); palWall(-up[0], up[0], up[2], up[1], F1 - 1, F - 0.5); palWall(-ctr[0] + 2, ctr[0] - 2, up[1], ctr[1], F1 - 1, F - 0.5); for (const s of S2) palWall(s * bay[0] - bay[1], s * bay[0] + bay[1], up[1], bay[2], F1 - 1, F - 0.5);
  const line = (a, b, y0, y1, r = 0.45, gap = null) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.42); for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); if (gap && gap(x, z)) continue; for (const s of S2) palPost(s * x, z, r, y0, y1); } };
  along(LOW, (a, b) => line(a, b, F1 - 0.6, F1 + 3, 0.5, (x, z) => (z < low[2] + 0.5 && x > FLANK.a.x0 + 0.4 && x < low[0] - 0.4) || (x > low[0] - 1 && Math.abs(z - GZ) < GW - 0.3))); along(UP, (a, b) => line(a, b, F - 0.6, F + 3, 0.5, (x, z) => (z < up[2] + 0.5 && x < FLANK.b.x1 - 0.4) || (x > up[0] - 1 && Math.abs(z - GZ) < GW - 0.3)));
  for (const [f, l] of [[FLANK.a, S2], [FLANK.b, [1]]]) for (let k = 0; k <= 80; k++) { const t = k / 80, z = lerp(f.z0 - 0.6, f.z1, t), y = lerp(f.y0, f.y1, t); for (const s of l) for (const x of [f.x0 - 0.3, f.x1 + 0.3]) palPost(s * x, z, 0.45, f.y0 - 1, y + 2.5); }
  for (let k = 0; k <= 110; k++) { const z = lerp(PAL.foot, PAL.top, k / 110); for (const s of S2) palPost(s * (stairHalf(z) + 0.5), z, 0.5, -1, stairY(z) + 3); } for (const s of S2) { palPost(s * (stairHalf(PAL.foot) + 1.6), PAL.foot + 0.6, 2.6, -1, 8); }
  // the glass rooms in the wings, the panes beside the portal, the portal itself and the throne
  palWall(-5, 5, 0, 10, F - 1, F + 8); palWall(-3.5, 3.5, 9.8, 16.6, F - 1, F + 6); for (let k = 0; k <= 26; k++) { const a = lerp(-1.75, 1.75, k / 26) + Math.PI; palPost(Math.sin(a) * 9.3, PAL.ALTAR + 1 + Math.cos(a) * 9.3, 0.7, F - 1, F + 8); } for (const s of S2) { palPost(s * 4.6, 14.4, 0.4, F - 1, F + 3); for (const z of [19.4, 11, 2.6, -6, -14.5, 15.2, 6.8, -1.6]) palPost(s * 13.4, z, 1.5, F - 1, F + 6); palPost(s * 6.6, 32.4, 1.4, F - 1, F + 6); }
  for (const s of S2) { palWall(s * 28.6, s * 60.6, -8.2, 8.2, F - 1, F + 6); palWall(s * 7.4, s * 24, 21, 21.8, F - 1, F + 6); palWall(s * 4.6, s * 8, 21, 31.2, F - 1, F + 6); }
}
