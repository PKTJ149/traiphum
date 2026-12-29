// Nandana, the garden of delight: a giant isle that floats right of the palace, with a town of shrines and halls on four levels, the counterpart of the town on the left.
import { sheet, loft, rectPoly } from '../../core/geo.js';
import { rng, lerp, clamp, smooth, fbm } from '../../core/util.js';
import { NAN, NBR, nbrH, NFLIGHTS, FALLS, grown, nearLink, post } from '../layout.js';
import { cliff } from '../grounds.js';
import { rail } from '../thai.js';
import { lotusLamp, decal } from '../palace.js';
import { archBridge } from '../bridge.js';
import { prasat, vihara, chedi, pavilion, deck, arcadeWall, flight } from '../town.js';
import * as F from '../figures.js';

const { P, Q, R: U, T } = NAN, TAU = Math.PI * 2;
// The stone under a floating isle: a rim that sticks out, then a long uneven root that hangs down into the clouds. at(a): distance of the rim from the middle in direction a
export function root(c, x, y, z, at, depth, seed, [nu, nv] = [110, 34]) {
  const g = sheet((u, v) => { const a = u * TAU, r = at(a), X = Math.sin(a), Z = Math.cos(a), n = fbm(X * 1.9 + seed, Z * 1.9 + v * 2.6 + 7, 1e6, 4, seed & 31) - 0.5, m = fbm(X * 5 + seed * 2, Z * 5 + v * 9, 1e6, 3, (seed + 5) & 31) - 0.5;
    if (v < 0.14) { const t = v / 0.14; return [x + X * r * lerp(0.8, 1.05, t), y - t * t * 5 + m * 1.6 * t, z + Z * r * lerp(0.8, 1.05, t)]; }
    const t = (v - 0.14) / 0.86, q = r * 1.05 * Math.pow(1 - t, 0.66) * (1 + (n * 0.75 + m * 0.25) * Math.min(1, t * 4)), h = 5 + depth * Math.pow(t, 1.12) * (0.86 + 0.55 * (n + 0.2)); return [x + X * q, y - h + m * 5, z + Z * q]; }, nu, nv, { uv: (u, v) => [(u * at(0) * 5) / 9, (v * depth * 1.3) / 9] });
  let out = 0; for (let k = 0; k < g.p.length; k += 3) out += (g.p[k] - x) * g.n[k] + (g.p[k + 2] - z) * g.n[k + 2]; if (out < 0) { for (let k = 0; k < g.n.length; k++) g.n[k] *= -1; for (let k = 0; k < g.i.length; k += 3) [g.i[k + 1], g.i[k + 2]] = [g.i[k + 2], g.i[k + 1]]; }
  g.c = []; for (let k = 0; k < g.p.length; k += 3) { const m = clamp(smooth(0.1, 0.7, g.n[k + 1]) + smooth(y - 26, y, g.p[k + 1]) * 0.75 * fbm(g.p[k] * 0.3, g.p[k + 1] * 0.3 + g.p[k + 2] * 0.3, 1e6, 3, 9), 0, 1), s = 0.82 + 0.34 * fbm(g.p[k] * 0.2, g.p[k + 1] * 0.25, 1e6, 3, 4); g.c.push(lerp(s, 0.42, m), lerp(s, 0.68, m), lerp(s * 1.02, 0.22, m)); }
  c.add('rock', g);
}
const rim = grown([[102, -62], [103, -30], [118, -18], [140, -13], [162, -18], [178, -34], [180, -62], [180, -97], [177, -131], [172, -156], [150, -168], [126, -166], [111, -155], [107, -131], [101, -97]], 1.2), MID = [141, -88];
const reach = (a) => { const X = Math.sin(a), Z = Math.cos(a); let m = 60; for (let i = 0; i < rim.length; i++) { const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % rim.length], ex = bx - ax, ez = bz - az, D = X * ez - Z * ex; if (Math.abs(D) < 1e-6) continue; const t = ((ax - MID[0]) * ez - (az - MID[1]) * ex) / D, s = ((ax - MID[0]) * Z - (az - MID[1]) * X) / D; if (t > 0 && s >= 0 && s <= 1) m = t; } return m; };

export function nandana(c) {
  const R = rng(3107); c.simple = true; c.zone = 'nandana';
  root(c, MID[0], 13, MID[1], (a) => reach(a) * 0.955, 74, 23);
  const wallOf = (t, y0, seed, o) => { const L = t.poly, n = t.front.length; cliff(c, [L[L.length - 1], ...t.front, L[n]], y0, t.y - 1, seed, { bulge: 1.8, flare: 0.22, ...o }); cliff(c, [...L.slice(n), L[0]].slice(0, L.length - n), y0, t.y - 1, seed + 1, { bulge: 2.2, flare: 0.2 }); };
  wallOf(P, 5, 71, { bulge: 1.8, flare: 0.05 }); wallOf(Q, 9, 73); wallOf(U, 12, 75); wallOf(T, 14, 77);
  deck(c, P, 'grass'); for (const t of [Q, U, T]) deck(c, t, 'floor');
  arcadeWall(c, 125.6, 142.2, -85.9, Q.y, U.y); arcadeWall(c, 149.8, 160.4, -85.9, Q.y, U.y); arcadeWall(c, 126.4, 135, -118.9, U.y, T.y); arcadeWall(c, 143, 156, -118.9, U.y, T.y);
  for (const f of NFLIGHTS) flight(c, f.x, f.w, f.z, f.y0, f.y1, f.run);
  c.zone = 'nanbridge'; archBridge(c, NBR, nbrH, { n: 34, gems: 12, flowers: 4, posts: [0, 0.17, 0.335, 0.5, 0.665, 0.83, 1], s: 1.04 });
  c.zone = 'nandana'; for (const [x, z, w, d] of [[122, -26.4, 9, 5]]) c.add('hallFloor', loft(rectPoly(w, d), [[0.1, -0.2], [0.1, 0.03]], { mode: 'offset', top: true }), x, P.y, z);
  for (const [i, t] of [P, Q, U, T].entries()) { // railings, open where a stair, the bridge or water passes
    const L = grown(t.poly, -0.85), up = [P, Q, U, T][i + 1], open = [...NFLIGHTS.filter((f) => f.y1 === t.y).map((f) => [f.x, f.z - f.run, f.w / 2 + 0.6]), ...(t === Q ? [[NBR.bx, NBR.bz, 3.0]] : []), ...FALLS.filter((f) => !f.bare && Math.abs(f.steps[0][0] - t.y) < 0.4).map((f) => [f.x, f.z, f.w / 2 + 0.9])];
    for (let k = 0; k < L.length; k++) { const [ax, az] = L[k], [bx, bz] = L[(k + 1) % L.length], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.7)), ok = (q) => { const x = lerp(ax, bx, q / n), z = lerp(az, bz, q / n); return !nearLink(x, z, t.y) && !open.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) && !(up && z < up.poly[0][1] - 1 && z > -200 && x > up.poly[0][0] - 1 && x < 176 && k >= t.front.length); };
      for (let q = 0; q < n; ) { if (!ok(q) || !ok(q + 1)) { q++; continue; } let e = q + 1; while (e < n && ok(e + 1)) e++; const at = (m) => [lerp(ax, bx, m / n), lerp(az, bz, m / n)], [x0, z0] = at(q), [x1, z1] = at(e); if (e - q > 1 || n < 3) rail(c, x0, t.y, z0, x1, t.y, z1, { lamp: 3, gap: 3.4 }); q = e; } } }

  // lower level: pavilions on the lawn round the spring
  pavilion(c, 133.4, P.y, -31.4, 8.6); pavilion(c, 156.4, P.y, -30.4, 8.0); pavilion(c, 115.4, P.y, -39.4, 6.4); for (const [x, z] of [[127.6, -21.2], [162.6, -39.6], [144.8, -38.4]]) chedi(c, x, P.y, z, 0.9, 8);
  // second level, where the bridge arrives
  prasat(c, 131, Q.y, -70, 9.4); vihara(c, 112.4, Q.y, -78.6, 7.6, 12.6); vihara(c, 159, Q.y, -68.4, 8, 13.4); for (const [x, z, r] of [[140.6, -53.6, 0.9], [117.6, -66, 0.8], [173.4, -66, 0.9], [122.4, -82.4, 0.85]]) chedi(c, x, Q.y, z, r, r * 9);
  // third level
  prasat(c, 122.4, U.y, -105.4, 10, { ph: 1.5 }); vihara(c, 156.2, U.y, -106.4, 7.6, 13); for (const [x, z, r] of [[133, -90.4, 0.9], [113.4, -98, 0.9], [150.6, -92, 0.8], [172, -118, 1]]) chedi(c, x, U.y, z, r, r * 9);
  // the crown of the isle
  prasat(c, 141, T.y, -145.6, 17.4, { ph: 2, tiers: 6 }); vihara(c, 119.6, T.y, -146, 8, 14); vihara(c, 162.4, T.y, -146.6, 8, 14); for (const [x, z] of [[129.6, -132], [152.4, -132], [129, -158.6], [153, -158.6]]) chedi(c, x, T.y, z, 1.15, 11.5); for (const [x, z] of [[116.4, -132.6], [167.6, -134.4]]) chedi(c, x, T.y, z, 1, 10);
  for (const [t, x, z] of [[Q, 127, -48.6], [Q, 117, -50.4], [Q, 141.4, -68], [Q, 150.8, -68], [U, 133.4, -97.4], [U, 144.6, -97.4], [T, 134, -124.4], [T, 144.6, -124.4]]) { lotusLamp(c, x, t.y, z, 0.95); post(x, z, 0.65, t.y - 0.5, t.y + 3); }
  decal(c, 'medal', 126, Q.y + 0.014, -57.6, 8, 8); decal(c, 'medal', 139.2, T.y + 0.014, -128.6, 7.6, 7.6); decal(c, 'medal', 141, U.y + 0.014, -93.4, 6, 6);
  c.simple = false; c.zone = 'folk'; for (const [t, x, z, r, m] of [[Q, 121.4, -57, 1.2, 'silk'], [Q, 122.4, -58.4, 0.6, 'silkRose'], [P, 139.6, -24.6, 0.4, 'silkBlue'], [P, 140.8, -25, 0.1, 'silk'], [T, 135.6, -130.6, 0.8, 'silkRose']]) { c.at(x, t.y, z, r, 1, () => F.standing(c, m)); post(x, z, 0.32, t.y, t.y + 2); }
}
