// Both sides of the axis: islands with gardens and guest halls, the round pavilion, hills with waterfalls, the king in the clouds and far Meru.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, rectPoly, circlePoly } from '../../core/geo.js';
import { crown, arcade, spire } from '../thai.js';
import { cliff, bush, island, lotusFlower, pad } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { urn } from '../palace.js';
import { rng, lerp } from '../../core/util.js';
import { fbm } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { hall, shrine, pavilion, stupa } from '../h1/village.js';
import { giantKing } from '../h1/monuments.js';
import { F } from '../h1/figures.js';
import { leaf, flower, standard } from './extra.js';
import { ISLE, BRIDGES, CLIMBS, HILLS, FAR, KING, MERU, BUSABOK, TAU } from './layout.js';
import { busabok, hill, lawn, bridge, climb, decal, lotusLamp, pearls, G } from './parts.js';
import { person, crystalLamp, goldPost } from './front.js';
import { giantLotus } from './court.js';

export const sector = (gaps, r, keep = 0.12) => { // open arcs between the ways that arrive on an island
  const g = gaps.map(([a, w]) => [((a % TAU) + TAU) % TAU, w + keep + 1.6 / r]).sort((a, b) => a[0] - b[0]), out = []; if (!g.length) return [[0, TAU * 0.97]];
  for (let k = 0; k < g.length; k++) { const a = g[k][0] + g[k][1], n = g[(k + 1) % g.length], b = n[0] - n[1] + (k + 1 === g.length ? TAU : 0); if (b - a > 0.25) out.push([a, b]); } return out;
};
export const boxIn = (P, x, z, a, w, d, h) => { const n = Math.ceil(Math.max(w, d) / 1.2); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { if (i && j && i < n && j < n) continue; const u = (i / n - 0.5) * w, v = (j / n - 0.5) * d; post(x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v, 0.75, P.y - 1, P.y + h); } };
export function garden(c, P, gaps, R, { depth = 5.4, trees = 3, size = 2.1 } = {}) { for (const [a, b] of sector(gaps, P.r)) { const n = Math.max(1, Math.round(((b - a) * P.r) / 17)); for (let k = 0; k < n; k++) { const e = 0.09, p = lerp(a, b, k / n) + (k ? e : 0), q = lerp(a, b, (k + 1) / n) - (k < n - 1 ? e : 0); if (q - p > 0.2) lawn(c, P.x, P.y, P.z, p, q, P.r - 1.5 - depth, P.r - 1.5, R, { trees: Math.min(trees, Math.max(1, Math.round(((q - p) * P.r) / 5.5))), size, kinds: k % 3 === 1 ? ['leaf', 'pink'] : ['pink', 'pink', 'leaf'], bushes: 7 }); } } }
export const seated = (c, P, list) => { c.zone = 'folk'; for (const [x, dy, z, a, m, kind] of list) c.at(P.x + x, P.y + dy, P.z + z, a, 1.12, () => (kind ? F[kind](c, m) : F.kneeling(c, m))); };

export function ways(c) { c.zone = 'bridge'; for (const b of BRIDGES) bridge(c, b); for (const b of CLIMBS) climb(c, b); }
export function eastSide(c, R) {
  const I = ISLE; let g;
  c.zone = 'isle'; g = hill(c, I.rb, 3).gaps; c.at(I.rb.x, I.rb.y, I.rb.z, 0, 1, () => busabok(c, BUSABOK, { solid: (x, z, r) => post(I.rb.x + x, I.rb.z + z, r, I.rb.y - 1, I.rb.y + 7) })); garden(c, I.rb, g, R, { depth: 5.6, trees: 1, size: 1.25 });
  c.zone = 'isle'; c.at(I.rb.x, I.rb.y + 0.96, I.rb.z, 0, 1, () => { c.add('gold', lathe([[2.2, 0], [2.2, 0.2], [1.9, 0.4], [1.9, 0.6], [2.1, 0.8]], 32)); c.add('velvet', lathe([[2.05, 0.8], [2.0, 0.92], [0.01, 0.94]], 32)); }); post(I.rb.x, I.rb.z, 2.5, I.rb.y - 1, I.rb.y + 5);
  seated(c, I.rb, [[0, 1.88, 0.9, 0, 'silkRed', 'musician'], [-1.0, 1.88, -0.4, -2.2, 'silk', 'musician'], [1.0, 1.88, -0.4, 2.2, 'silkRose', 'musician'], [6, 0.96, 3, -2.0, 'silk'], [-6, 0.96, 3, 2.0, 'silkRed'], [-5, 0.96, -5, 0.8, 'silk'], [5, 0.96, -5, -0.8, 'silkRose']]);
  c.zone = 'isle'; g = hill(c, I.ra, 5).gaps; c.at(I.ra.x, I.ra.y, I.ra.z, -Math.PI / 2, 1, () => pavilion(c, 9)); boxIn(I.ra, I.ra.x, I.ra.z, 0, 9.6, 9.6, 9); garden(c, I.ra, g, R, { depth: 3.0, trees: 2, size: 1.5 }); seated(c, I.ra, [[-1.6, 0.8, 0.6, -1.4, 'silk'], [-1.4, 0.8, -1.4, -1.7, 'silkRed'], [1.6, 0.8, 0, -1.57, 'silkRose', 'musician']]);
  c.zone = 'isle'; g = hill(c, I.rc, 7).gaps; c.at(I.rc.x, I.rc.y, I.rc.z, -0.9, 1, () => hall(c, { w: 9, d: 9, cross: true, top: 1.3, lod: 0 })); boxIn(I.rc, I.rc.x, I.rc.z, -0.9, 10.4, 11.4, 12); garden(c, I.rc, g, R, { depth: 3.6, trees: 2, size: 1.8 });
  c.zone = 'isle'; g = hill(c, I.rd, 9).gaps; c.at(I.rd.x, I.rd.y, I.rd.z, -0.9, 1, () => hall(c, { w: 14, d: 15, cross: true, top: 1.35, lod: 0 })); boxIn(I.rd, I.rd.x, I.rd.z, -0.9, 15.6, 17.4, 14); garden(c, I.rd, g, R, { depth: 5.8, trees: 3, size: 2.3 });
  c.zone = 'isle'; g = hill(c, I.re, 11).gaps; const k = [I.re.x + 3.5, I.re.z - 3]; c.at(k[0], I.re.y, k[1], -0.9, 1, () => hall(c, { w: 10, d: 11, cross: true, top: 1.35 })); boxIn(I.re, ...k, -0.9, 11.6, 13.2, 12); garden(c, I.re, [...g, [-0.9, 0.45]], R, { depth: 4, trees: 2, size: 2.2 }); lookout(c, I.re, -0.9);
}
export const lookout = (c, P, a) => { c.zone = 'isle'; for (const s of [-1, 1]) { const b = a + s * 0.36, x = P.x + Math.sin(b) * (P.r - 3), z = P.z + Math.cos(b) * (P.r - 3); c.at(x, P.y, z, a, 1, () => goldPost(c, 0.9, 1.5)); crystalLamp(c, x, P.y + 1.58, z, 1.4); post(x, z, 0.8, P.y - 1, P.y + 4); } };
export function westSide(c, R) {
  const I = ISLE; let g;
  c.zone = 'isle'; g = hill(c, I.la, 13).gaps; c.at(I.la.x, I.la.y, I.la.z, Math.PI / 2, 1, () => pavilion(c, 12, 6.6)); boxIn(I.la, I.la.x, I.la.z, 0, 12.6, 12.6, 9); garden(c, I.la, g, R, { depth: 4.6, trees: 2, size: 1.4 });
  seated(c, I.la, [[2.8, 0.8, 2.6, 1.5, 'silkRed'], [2.8, 0.8, 0.6, 1.57, 'silk'], [2.8, 0.8, -1.6, 1.6, 'silkRose'], [-1.2, 0.8, 0, 1.57, 'silk', 'musician'], [-1.6, 0.8, 2.4, 1.4, 'silkRed', 'musician'], [-1.6, 0.8, -2.4, 1.7, 'silkRose', 'musician']]);
  c.zone = 'isle'; g = hill(c, I.lb, 15).gaps; c.at(I.lb.x, I.lb.y, I.lb.z, 0.9, 1, () => hall(c, { w: 15, d: 15, cross: true, top: 1.4, lod: 0 })); boxIn(I.lb, I.lb.x, I.lb.z, 0.9, 16.8, 17.4, 14); garden(c, I.lb, g, R, { depth: 5.2, trees: 2, size: 1.7 });
  c.zone = 'isle'; g = hill(c, I.lc, 17).gaps; c.at(I.lc.x, I.lc.y, I.lc.z, 0.9, 1, () => shrine(c, 7.4)); boxIn(I.lc, I.lc.x, I.lc.z, 0.9, 8.6, 8.6, 12); garden(c, I.lc, g, R, { depth: 3.8, trees: 2, size: 1.8 });
  c.zone = 'isle'; g = hill(c, I.ld, 19).gaps; c.at(I.ld.x, I.ld.y, I.ld.z, 0.9, 1, () => hall(c, { w: 13, d: 15, cross: true, top: 1.35, lod: 0 })); boxIn(I.ld, I.ld.x, I.ld.z, 0.9, 14.6, 17.4, 14); garden(c, I.ld, g, R, { depth: 5.4, trees: 3, size: 2.3 });
  c.zone = 'isle'; g = hill(c, I.le, 21).gaps; const k = [I.le.x - 3.5, I.le.z - 3]; c.at(k[0], I.le.y, k[1], 0.9, 1, () => hall(c, { w: 10, d: 11, cross: true, top: 1.35 })); boxIn(I.le, ...k, 0.9, 11.6, 13.2, 12); garden(c, I.le, [...g, [0.9, 0.45]], R, { depth: 4, trees: 2, size: 2.2 }); lookout(c, I.le, 0.9);
}
// green cliffs with small temples that close the view on both sides
export function farHills(c, R) {
  c.zone = 'far'; for (const [i, [x, y, z, r]] of HILLS.entries()) {
    const edge = (k0, y0, y1, sd) => { const N = 36, pts = Array.from({ length: N + 1 }, (_, k) => { const a = (k / N) * TAU, q = r * k0 * (0.86 + 0.22 * fbm(Math.cos(a) * 1.7 + 9 + sd, Math.sin(a) * 1.7 + 9, 1e6, 3, sd + 2)); return [x + Math.sin(a) * q, z + Math.cos(a) * q]; }); // two green shelves, one above the other
      c.wear({ rock: 'rockWild' }, () => cliff(c, pts, y0, y1, 40 + sd, { bulge: 3.6, flare: 0.42, green: 1.35, max: 90 })); c.add('grass', white(loft(circlePoly(r * k0 * 0.99, 26), [[1, y1 - 1.5], [0.86, y1 + 0.7], [0.5, y1 + 1.8]], { top: true })), x, 0, z); };
    edge(1.42, -6, y * 0.5, i + 20); edge(0.94, y * 0.45, y, i); for (let k = 0; k < 14; k++) { const a = R() * TAU, q = r * (1.08 + R() * 0.22); gardenTree(c, x + Math.cos(a) * q, y * 0.5, z + Math.sin(a) * q, 2.2 + R() * 1.8, R, k % 3 ? 'pink' : 'leaf', { far: true, style: ['mid', 'wide', 'low'][k % 3] }); }
    const face = Math.atan2(-x, -60 - z); c.at(x, y + 1.4, z, face, 1, () => hall(c, { w: 13, d: 14, cross: true, top: 1.4 })); for (const s of [-1, 1]) c.at(x + Math.cos(face) * s * 15, y + 0.2, z - Math.sin(face) * s * 15, face, 1, () => (i % 2 ? shrine(c, 6) : stupa(c, 1.8, 12)));
    for (let k = 0; k < 12; k++) { const a = R() * TAU, q = r * (0.55 + R() * 0.35); gardenTree(c, x + Math.cos(a) * q, y - 0.2, z + Math.sin(a) * q, 2.6 + R() * 2.4, R, k % 3 ? 'pink' : 'leaf', { far: true, style: ['mid', 'wide', 'tall'][k % 3] }); }
  }
  FAR.forEach(([x, y, z, r], i) => island(c, x, y, z, r, i + 2, R));
  c.zone = 'statue'; c.at(KING.x, KING.y, KING.z, 0.34, 1, () => giantKing(c, 'red', KING.s, 77));
  mountain(c);
}
const white = (g) => { g.c = []; for (let k = 0; k < g.p.length / 3; k++) g.c.push(1, 1, 1); return g; };
export function mountain(c, { x, y, z } = MERU) { // Mount Meru far away: a tall peak, a few golden temples on its ledges, thin rings of light, white falls
  const H = 250, r0 = 132; c.zone = 'far'; c.at(x, y - 60, z, 0, 1, () => {
    const rad = (t) => r0 * (0.62 * Math.pow(1 - t, 1.9) + 0.38 * Math.pow(1 - t, 0.9)) + 2, dir = (a, v) => { const n = fbm(Math.sin(a) * 2.4 + 9, Math.cos(a) * 2.4 + v * 4 + 9, 1e6, 5, 5), rg = 1 - Math.abs(Math.sin(a * 4.5 + n * 6 + v * 2)); return [rad(v) * (0.62 + 0.5 * n + 0.26 * rg * (1 - v * 0.5)), v * H * (0.94 + 0.12 * n)]; };
    const g = sheet((u, v) => { const a = u * TAU, [q, h] = dir(a, v); return [Math.sin(a) * q, h, Math.cos(a) * q]; }, 150, 60, { uv: (u, v) => [u * 30, v * 20] }); g.c = []; for (let k = 0; k < g.p.length; k += 3) { const m = Math.pow(Math.max(0, g.n[k + 1]), 0.7) * (1 - g.p[k + 1] / H) * 1.7, q = Math.min(1, m); g.c.push(lerp(1.0, 0.44, q), lerp(1.0, 0.72, q), lerp(1.08, 0.3, q)); } c.add('rockWild', g);
    for (const [h, k, t] of [[112, 1.3, 0.55], [150, 1.4, 0.45], [186, 1.7, 0.4]]) c.add('ring', tube(Array.from({ length: 73 }, (_, q) => { const a = (q / 72) * TAU, R = rad(h / H) * k + 6; return [Math.sin(a) * R, h + Math.sin(a + h) * 5, Math.cos(a) * R]; }), t, 5));
    for (const [a, v, s] of [[-1.0, 0.22, 1.9], [-0.35, 0.3, 2.1], [0.3, 0.2, 1.8], [-0.75, 0.44, 1.5], [0.1, 0.48, 1.6], [-0.35, 0.62, 1.3], [0.75, 0.36, 1.6]]) { const [q, h] = dir(a, v); c.at(Math.sin(a) * (q + 1), h, Math.cos(a) * (q + 1), a, s, () => { c.wear({ rock: 'rockWild' }, () => c.add('rockWild', white(lathe([[0.5, -11], [4, -7], [7.4, -1.4], [7.6, 0], [0.1, 0.1]], 14)))); hall(c, { w: 8, d: 8, cross: true, top: 1.5 }); }); }
    for (const [a, v0, v1, w] of [[-0.62, 0.42, 0.06, 5], [0.0, 0.3, 0.05, 4.4], [-0.1, 0.6, 0.36, 3.4], [0.52, 0.34, 0.05, 4], [-1.25, 0.3, 0.05, 4]]) c.add('stream', sheet((u, t) => { const v = lerp(v0, v1, t), [q, h] = dir(a, v), b = a + ((u - 0.5) * w * (1 + t * 0.6)) / q; return [Math.sin(b) * (q + 5.5), h + 1, Math.cos(b) * (q + 5.5)]; }, 3, 24, {}));
    for (const [a, d, hh, rr] of [[-1.25, 96, 104, 52], [0.85, 100, 118, 56], [-0.5, 112, 66, 42], [0.25, 116, 74, 44], [1.6, 90, 90, 50], [-2.0, 90, 96, 50]]) { const q = sheet((u, v) => { const b = u * TAU, n = fbm(Math.sin(b) * 2.2 + 9 + d, Math.cos(b) * 2.2 + v * 4 + 9, 1e6, 4, hh), w = (rr * Math.pow(1 - v, 1.25) + 1) * (0.55 + 0.9 * n); return [Math.sin(a) * d + Math.sin(b) * w, v * hh * (0.85 + 0.3 * n), Math.cos(a) * d + Math.cos(b) * w]; }, 54, 24, { uv: (u, v) => [u * 14, v * 9] }); q.c = []; for (let k = 0; k < q.p.length; k += 3) { const m = Math.min(1, Math.pow(Math.max(0, q.n[k + 1]), 0.7) * 1.5); q.c.push(lerp(1.0, 0.42, m), lerp(1.0, 0.72, m), lerp(1.06, 0.28, m)); } c.add('rockWild', q); } // lower peaks gathered round the great one
    c.at(0, H * 0.985, 0, -0.5, 1, () => { c.add('gold', loft(circlePoly(8, 24), [[1.1, -5], [1.1, 0], [1, 0.6]], { top: true })); hall(c, { w: 12, d: 12, cross: true, top: 2.8 }); });
  });
}
