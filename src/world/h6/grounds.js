// The mountain under the palace: seven terraces of rock with lawns, a stream down the middle, winding stairs, crystal bridges and the road.
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, rectPoly, leaf } from '../../core/geo.js';
import { lerp, clamp, smooth, fbm } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { cliff, rock, whiteCol } from '../grounds.js';
import { vines } from '../h5/parts.js';
import { flowerBush } from '../h5/flora.js';
import { mossy } from '../h5/wild.js';
import { ragged } from '../water.js';
import { royalNaga } from './naga.js';
import { GLASS } from './skins.js';
import { LEVEL, TOP, ROAD, BANK, CH, OUT, DEEP, XK, SW, edge, back, midC, midW, sideC, sideW, pathZ, FLIGHTS, flightY, LINKS, HALLS, HF, PLAT, SIDEX, SIDEZ, GMID, XC, GZ, GW, GSTAIR, K, SMALL, WALK, arch, FALLS, PONDS, inPond, HILLS, nearFlight } from './layout.js';
import { G, S2, TAU, lozenge, horn, dropFinial, cutLamp, archGold, archPts, pier, rail, bigJewel } from './parts.js';

const BACK = -224; // the back of the mountain
const span = (a, b, d) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n)); };
const front = (k, x) => (k === 7 && Math.abs(x) < 63 ? 158 : edge(k, x)); // the rock under the terrace of the palace stands back behind its arches

export function terraces(c, R) {
  for (let k = 1; k <= 7; k++) { const y = LEVEL[k], X = XK[k], low = k === 1 ? -3 : LEVEL[k - 1] - 1, parts = k === 7 ? [[-X, -63.2], [-62.8, 62.8], [63.2, X]] : [[-X, X]];
    for (const [a, b] of parts) { const P = span(a, b, 4).map((x) => [x, front(k, x)]), m = P.length - 1, n = Math.max(1, Math.round((b - a) / 74)), y0 = low; c.zone = y0 === DEEP ? 'hill' : 'wild';
      for (let i = 0; i < n; i++) cliff(c, P.slice(Math.max(0, Math.floor((i * m) / n) - 1), Math.floor(((i + 1) * m) / n) + 2), y0, y - 0.25, 11 * k, /* neighbours overlap, so that no gap opens where the edge bends */ { bulge: 1.6, flare: 0.14, tile: 8, max: 110 });
      // green hanging over every edge
      for (let i = 0; i + 10 <= m; i += 10) { const Q = P.slice(i, i + 11).map(([x, z]) => [x, y + 0.1, z + 0.5]); if (k === 7 && Math.abs(Q[4][0]) < 62) continue; vines(c, Q, R, { len: 6, k: 1.8, step: 0.95, zone: 'grove', dry: true, skip: (x) => FALLS.some((f) => f.lev === k && Math.abs(f.x - x) < f.w * 0.55) }); } }
    if (k < 7) for (const s of S2) { const z1 = front(k, X), Q = span(k < 6 ? edge(6, X) - 16 : 100, z1, 14).map((z) => [s * (X + 3 * Math.sin(z * 0.07 + k)), z]); Q[Q.length - 1][0] = s * X; if (s > 0) Q.reverse(); c.zone = 'hill'; cliff(c, Q, k === 1 ? DEEP : LEVEL[k - 1] - 7, y - 0.25, 5 * k + s, { bulge: 1.6, flare: 0.16, tile: 9, max: 90 }); }
    // lawn on both sides of every stream. v runs from the foot of the cliff behind to the front edge, so its borders follow the bends of the water
    c.zone = 'lawn6'; const strip = (s, x0, x1, n, z0 = null) => c.add('grass', whiteCol(sheet((u, v) => { const x = lerp(x0(v), x1(v), u); return [s * x, y - 0.04, lerp(z0 ?? back(k, x) - 2, edge(k, x) + 0.35, v)]; }, n, 22, { up: [0, 1, 0], uv: (u, v) => [lerp(x0(v), x1(v), u) / 4, v * 13] })));
    const is = (q) => () => q; for (const s of S2) { if (k === 7) { strip(s, is(0), is(62.9), 6, -222); strip(s, is(63.01), is(PLAT.x0 + 0.2), 30, -222); continue; } const L = (v) => sideC(k, v) - SW + 0.9, r = (v) => sideC(k, v) + SW - 0.9; /* it reaches a little under the bank */ if (k === 6) { strip(s, is(CH), is(63.4), 6); strip(s, is(63.6), L, 24); strip(s, r, is(X), 16); } else { strip(s, is(CH), L, 34); strip(s, r, is(X), 16); } }
    if (k < 7) { way(c, k, y); streams(c, k, y, R); } }
  c.zone = 'path6'; const slab = (x, z0, z1, w, y) => { c.add('stoneRoyal', sheet((u, v) => [x + lerp(-w, w, u), y + 0.045, lerp(z0, z1, v)], 1, 4, { up: [0, 1, 0] })); for (const s of S2) c.add(G, sheet((u, v) => [x + s * (w + 0.09) + (u - 0.5) * 0.18, y + 0.07, lerp(z0, z1, v)], 1, 4, { up: [0, 1, 0] })); };
  for (const [x, z0, z1, w, yy] of LINKS) slab(x, z0, z1, w, yy); for (const q of HALLS) { const k = q.size, z = (HF.D + HF.P + HF.m + HF.st) * k; c.at(q.x, q.y, q.z, q.ry, 1, () => { slab(0, -z - 4.6, -z + 0.4, 3.6 * k, 0); }); }
  springs(c, R); c.zone = 'hill'; arms(c, R); cliff(c, [[PLAT.x1, BACK], [-PLAT.x1, BACK]], DEEP, TOP - 0.3, 77, { bulge: 5, flare: 0.1, tile: 14, max: 110 });
}
// The two arms of the summit: tall cliffs on the side of the terraces, in front and outside, and the lawn on top
function arms(c, R) {
  const y = TOP, { x0, x1 } = PLAT, wob = (z) => 1.6 * Math.sin(z * 0.05) + Math.sin(z * 0.13); for (const s of S2) {
    const inner = span(92, PLAT.front(x0), 4).map((z) => [x0 + wob(z), z]), fr = span(x0, x1, 5).map((x) => [x, PLAT.front(x)]), outer = span(PLAT.front(x1), BACK, 14).map((z) => [x1 + 3 * wob(z), z]);
    inner[inner.length - 1][0] = x0; inner.push(fr[1]); fr.unshift(inner[inner.length - 3]); // both cliffs reach round their common corner
    for (const [P, zone, y0, seed] of [[inner, 'wild', 0, 3], [fr, 'hill', DEEP, 5], [outer, 'hill', DEEP, 7]]) { const Q = P.map(([x, z]) => [s * x, z]), m = Q.length - 1, n = Math.max(1, Math.round(m / 18)); if (s < 0) Q.reverse(); c.zone = zone; for (let i = 0; i < n; i++) cliff(c, Q.slice(Math.max(0, Math.floor((i * m) / n) - 1), Math.floor(((i + 1) * m) / n) + 2), y0, y - 0.25, seed + s, { bulge: P === inner ? 2.2 : 3, flare: 0.1, tile: 9, max: 110 });
      if (zone === 'hill' && P === outer) continue; for (let i = 0; i + 8 <= m; i += 8) vines(c, Q.slice(i, i + 9).map(([x, z]) => [x, y + 0.1, z]), R, { len: 9, k: 2.0, step: 1.1, zone: 'grove', dry: true, skip: (x) => P === fr && FALLS.some((f) => f.plat && Math.abs(f.x - x) < f.w * 0.6) }); }
    c.zone = 'lawn6'; c.add('grass', whiteCol(sheet((u, v) => { const x = lerp(x0 - 0.6, x1, u); return [s * x, y - 0.045, lerp(-222, PLAT.front(x) + 0.3, v)]; }, 60, 40, { up: [0, 1, 0], uv: (u, v) => [(u * (x1 - x0)) / 4, v * 160] }))); }
}
// The paved way along a terrace, white stone between two golden lines. It only stops where a bridge takes over
const WAY = 3.2;
function way(c, k, y) {
  c.zone = 'path6'; const B = SMALL.find((b) => b.k === k && b.x > 0), end = OUT + 4; for (const s of S2) for (const [a, b] of [[k % 2 ? 33 : CH + 3, B.x - B.l + 0.6], [B.x + B.l - 0.6, end]]) { const n = Math.ceil((b - a) / 3); for (const [o, w, m, h] of [[0, WAY, 'stoneRoyal', 0.04], [WAY + 0.1, 0.11, G, 0.07], [-WAY - 0.1, 0.11, G, 0.07], [0, 0.07, G, 0.055]]) c.add(m, sheet((u, v) => { const x = lerp(a, b, u), z = pathZ(k, x), d = pathZ(k, x + 0.5) - z, l = Math.hypot(0.5, d), t = o + (v - 0.5) * 2 * w; return [s * (x - (d / l) * t), y + h, z + (0.5 / l) * t]; }, n, 1, { up: [0, 1, 0] }));
    for (let x = a + 6; x < b - 3; x += 12) { const z = pathZ(k, x); c.add(G, lathe([[0.62, 0.05], [0.5, 0.085], [0.0, 0.085]], 4), s * x, y, z); c.add('gemIceBlue', lathe([[0.36, 0.08], [0.24, 0.12], [0.0, 0.13]], 4), s * x, y, z); } } // a cut stone in the middle of the way every twelve metres
}
// ---------- streams: a bed that winds between mossy banks, stones along both shores, water that grows wider where it lands and where it leaves
export const wet = (k, v, side) => (side ? sideW(k, v) + 2.4 * (smooth(0.7, 1, v) + smooth(0.3, 0, v)) : midW(k, v) + 5.4 * (smooth(0.76, 1, v) + smooth(0.24, 0, v)));
export const shore = (k, s, v, o) => { const x = s ? s * (sideC(k, v) + o) : midC(k, v) + o; return [x, lerp(back(k, x) + 0.6, edge(k, x) - 0.4, v)]; }; // s = 0: the middle stream. o: distance from its centre line
function streams(c, k, y, R) {
  for (const s of [0, -1, 1]) { const W = (v) => wet(k, v, s), half = (v, q) => (s ? SW + 0.3 : q < 0 ? CH + 0.5 + midC(k, v) : CH + 0.5 - midC(k, v)), len = edge(k, s * 200) - back(k, s * 200);
    c.zone = 'wild'; mossy(c, sheet((u, v) => { const q = u * 2 - 1, H = half(v, q), o = q * H, w = Math.min(W(v), H - 1.6), a = Math.abs(o), [x, z0] = shore(k, s, v, o), z = v < 0.02 ? z0 - 2.4 : v > 0.98 ? z0 + 0.6 : z0, n = fbm(x * 0.22 + k * 5, z * 0.22, 1e6, 3, k) - 0.5, up = smooth(w - 0.9, w + 1.0, a), e = smooth(H, H - 1.6, a); return [x, y - 0.05 - 1.5 * (1 - up) + up * e * (0.42 + n * 1.5), z]; }, s ? 18 : 40, Math.ceil(len / 2.1), { uv: (u, v) => [u * (s ? 3 : 8), (v * len) / 7] }));
    c.zone = 'water6'; c.add('water', sheet((u, v) => { const [x, z] = shore(k, s, v, (u * 2 - 1) * (W(v) + 1.1)); return [x, y - 0.42, v < 0.02 ? z - 0.6 : v > 0.98 ? z + 0.2 : z]; }, s ? 4 : 8, Math.ceil(len / 3), { up: [0, 1, 0] }));
    // stones
    c.zone = 'wild'; const n = Math.round(len / (s ? 3.2 : 2.1)); for (let i = 0; i < n; i++) for (const q of S2) { const v = (i + 0.2 + 0.6 * R()) / n, r = 0.35 + 1.0 * R() * R() + (s ? 0 : 0.2), [x, z] = shore(k, s, v, q * (W(v) + (R() - 0.35) * 1.1)); rock(c, x, y - 0.4, z, r, i * 3 + k + q, 0.72, r < 0.7 ? 7 : 9, r < 0.7 ? 4 : 6); }
    for (let i = 0; i < (s ? 2 : 6); i++) { const v = 0.14 + 0.74 * R(), [x, z] = shore(k, s, v, (R() - 0.5) * 1.5 * W(v)); rock(c, x, y - 0.65, z, 0.6 + R() * (s ? 0.5 : 1.1), i * 5 + k, 0.7, 9, 6); } }
  for (const p of PONDS) if (p.y === y) pool(c, R, p.x, p.y, p.z, p.rx, p.rz, k, (a) => Math.cos(a) < -0.75);
}
export const pool = (c, R, x0, y, z0, rx, rz, seed, open) => { c.zone = 'water6'; c.add('water', sheet((u, v) => [x0 + Math.sin(u * TAU) * rx * v, y + 0.06, z0 + Math.cos(u * TAU) * rz * v], 26, 2, { up: [0, 1, 0] })); c.zone = 'wild'; const n = Math.round((rx + rz) * 1.25); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.2; if (open(a)) continue; const x = x0 + Math.sin(a) * (rx + 0.4), z = z0 + Math.cos(a) * (rz + 0.4); rock(c, x, y + 0.1, z, 0.7 + R() * 0.8, i * 3 + seed, 0.7, 8, 5); post(x, z, 0.95, y - 1, y + 2); } };
// Where a fall leaves the summit or a terrace without a stream, its water wells up in a small round pool
function springs(c, R) { const done = []; for (const f of FALLS) if (f.lev && f.arm === 0 && !f.mid && (f.lev === 7 || !f.side)) { const x = f.x, y = LEVEL[f.lev]; if (done.some(([a, b]) => a === f.lev && Math.abs(b - x) < 3)) continue; done.push([f.lev, x]); const w = FALLS.filter((q) => q.lev === f.lev && Math.abs(q.x - x) < 11).reduce((m, q) => Math.max(m, Math.abs(q.x - x) + q.w / 2), 0); pool(c, R, x, y, edge(f.lev, x) - 4.6, w + 1.2, 5, f.lev, (a) => Math.cos(a) > 0.62); } }

// ---------- waterfalls. The bed under one arm of water: a channel of rock that follows the ledges and swings from side to side with them
function rill(c, f, seed, far) {
  const { w, k, pre, steps, rag = 0, id = 0 } = f, n = steps.length - 1, at0 = (j) => [steps[j][2] || 0, steps[j][3] || 1, Math.min(j, n - 1)], P = [[-pre - 0.6 * k, steps[0][0] - 0.2 * k, ...at0(0)]]; for (let j = 0; j < n; j++) { const [y, d] = steps[j], y1 = steps[j + 1][0], a = at0(j), b = at0(j + 1), m = [a[0], lerp(a[1], b[1], 0.3), a[2] + 0.5], e = [a[0], lerp(a[1], b[1], 0.5), b[2]]; // the water drops straight down, so its foot lies under its own lip
    P.push([d - 0.35 * k, y - 0.2 * k, ...a], [d + 0.05 * k, y - 0.55 * k, ...a]); if (j < n - 1) P.push([d + 0.02 * k, lerp(y, y1, 0.55), ...m], [d + 0.3 * k, y1 - 0.2 * k, ...e]); else P.push([d + 0.3 * k, lerp(y, y1, 0.5), ...m], [d + 0.7 * k, y1 - 2.5, ...e]); }
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], nv = far ? P.length + 8 : Math.min(40, Math.max(P.length * 2, Math.ceil(T / (0.9 * k)))), nu = far ? 9 : Math.max(10, Math.min(20, Math.ceil((w + 6 * k) / (1.0 * k))));
  const at = (v) => { const s = v * T; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return P[i].map((q, j) => lerp(P[i - 1][j], q, t)); };
  mossy(c, sheet((u, v) => { const [d0, y00, o, q0, led] = at(v), W = w * q0, q = u * 2 - 1, half = W / 2 + (1.5 + 1.5 * Math.min(1, v * 2.2)) * k, x = Math.sign(q) * Math.pow(Math.abs(q), 0.9) * half, b = smooth(W / 2 - 0.15 * k, W / 2 + 1.0 * k, Math.abs(x)), e = smooth(half - 0.9 * k, half, Math.abs(x)), n1 = fbm((x / k) * 0.55 + seed * 3.1, (y00 / k) * 0.5 + seed, 1e6, 3, seed & 31), n2 = fbm((x / k) * 1.5 + seed, ((y00 + d0) / k) * 1.4, 1e6, 3, (seed + 5) & 31), uu = clamp(x / W + 0.5, 0, 1), d = d0 + rag * ragged(uu, led, id), y = y00 + (v > 0.04 && v < 0.96 ? rag * 0.5 * ragged(uu + 3, led, id) : 0);
    return [o + x + (n2 - 0.5) * 0.9 * k * b, y + b * (0.25 + 1.5 * (n1 - 0.25)) * k * (1 - e) + (n2 - 0.5) * 0.3 * k - e * 0.8 * k, lerp(d, -pre * 0.7, e * 0.9) + b * (n1 - 0.3) * 2.6 * k * (1 - e) + (n2 - 0.5) * 0.35 * k]; }, nu, nv, { uv: (u, v) => [(u * (w + 6 * k)) / 7, (v * T) / 7] }));
}
export function falls(c, R, LIST = FALLS) {
  LIST.forEach((f, i) => { const { x, z, yaw, w, k, steps } = f, hill = f.hill !== undefined, far = hill || (Math.abs(f.x) > 175 && !f.tier), seed = i + 3, n = steps.length - 1, S = Math.sin(yaw), C = Math.cos(yaw), W = (a, d) => [x + C * a + S * d, z - S * a + C * d]; c.zone = hill ? 'hill' : 'wild';
    c.at(x, 0, z, yaw, 1, () => { rill(c, f, seed, far); const lump = (a, y, d, r, sd, sy) => rock(c, a, y, d, r, sd, sy, ...(far || r < 0.8 ? [7, 5] : [10, 7]));
      for (let j = 0; j < n; j++) { const [y, d, o = 0, q = 1] = steps[j], h = (w * q) / 2; for (const s of S2) { const r = k * (0.55 + R() * 0.95) * (j ? 1 : 0.75); lump(o + s * (h + r * 0.4 + R() * 0.4 * k), y + 0.05 * k, d - 0.3 * k - R() * 0.6 * k, r, seed * 7 + j * 3 + s, 0.8); if (!far) lump(o + s * (h + k * (1.2 + R())), y - k * (0.5 + R() * 1.6), d + k * (0.1 + R() * 0.6), k * (0.5 + R() * 0.9), seed * 5 + j * 2 + s, 0.95); }
        if (j) { const m = far ? 1 : 1 + Math.floor(w / 7); for (let i2 = 0; i2 < m; i2++) lump(o + (R() - 0.5) * w * q * 0.86, y - 0.05 * k, d - 0.1 * k - R() * 0.7 * k, k * (0.24 + R() * 0.34), seed + j * 11 + i2, 0.95); } } // stones in the lip part the water
      if (!hill) { const [y, d, o = 0, q = 1] = [steps[n][0], steps[n - 1][1], steps[n][2], steps[n][3]]; for (let j = 0; j < (far ? 2 : 4); j++) lump(o + (R() - 0.5) * w * q * 1.5, y - 0.1, d + 1.4 + R() * 3.4, k * (0.35 + R() * 0.55), seed * 3 + j, 0.7); } });
    c.zone = far ? 'fargrove' : 'grove'; for (let j = 0; j < n; j++) for (const s of S2) { const [y, d, o = 0, q = 1] = steps[j]; if (far && (j + s) % 2) continue; const m = far ? 1 : 2; for (let t = 0; t < m; t++) { const [X, Z] = W(o + s * ((w * q) / 2 + k * (0.9 + t * 0.9 + R() * 0.7)), d - k * (0.5 + R() * 0.7)); flowerBush(c, X, y + 0.3 * k - t * 0.6, Z, k * (0.45 + R() * 0.5), R, R() < 0.55 ? 'leaf' : 'bloomWhite'); } if (!far && j) { const [x0, z0] = W(o + s * ((w * q) / 2 + 0.4 * k), d + 0.35 * k), [x1, z1] = W(o + s * ((w * q) / 2 + 2.7 * k), d + 0.35 * k); vines(c, s > 0 ? [[x0, y + 0.25 * k, z0], [x1, y + 0.25 * k, z1]] : [[x1, y + 0.25 * k, z1], [x0, y + 0.25 * k, z0]], R, { len: 2.8 * k, k: k * 0.95, step: 0.7, zone: 'grove', dry: true }); } } });
}

// ---------- the terrace of the palace stands on golden arches over the first pool
export const plaza = (c) => c.wear(GLASS, () => plaza1(c));
function plaza1(c) {
  const y = TOP, X = 62.8, z1 = 181.6; c.zone = 'plaza6'; c.add('floorRoyal', loft(rectPoly(2 * X, 82), [[0, y - 0.05], [0, y]], { mode: 'offset', top: true }), 0, 0, z1 - 41);
  c.zone = 'path6'; const flat = (m, h, f, nu, nv = 1) => c.add(m, sheet(f(h), nu, nv, { up: [0, 1, 0] })), W = PLAT.way; for (const s of S2) { const P = (x) => edge(7, Math.min(x, 230)) - 21, z0 = P(W) - 4.6, z1 = PLAT.front(W) - 12;
    for (const [w, o, m, h] of [[4.6, 0, 'stoneRoyal', 0.03], [0.12, 4.72, G, 0.06], [0.12, -4.72, G, 0.06]]) { flat(m, h, (h) => (u, v) => { const x = lerp(62.8, W - 4.6, u); return [s * x, y + h, P(x) + o + (v - 0.5) * 2 * w]; }, 40); flat(m, h + 0.004, (h) => (u, v) => [s * (W + o + (u - 0.5) * 2 * w), y + h, lerp(38, z1, v)], 1, 30); } // along the edge, then forward on the arm, past the stair of the side palace
    flat('stoneRoyal', 0.035, (h) => (u, v) => [s * lerp(W + 4.6, GMID * K + 11, u), y + h, lerp((GZ + GW + GSTAIR.l) * K - 0.5, (GZ + GW + GSTAIR.l) * K + 8, v)], 4); flat('stoneRoyal', 0.034, (h) => (u, v) => [s * lerp(GMID * K + 11, (XC - 18) * K, u), y + h, lerp((GZ + GW + GSTAIR.l) * K - 0.5, (GZ + GW + GSTAIR.l) * K + 8, v)], 4); flat('stoneRoyal', 0.036, (h) => (u, v) => [s * lerp(W + 4.6, SIDEX - 72 * K, u), y + h, SIDEZ + (v - 0.5) * 88], 1, 4); } c.zone = 'plaza6';
  const band = (a, b, ry, L) => c.at(a, 0, b, ry, 1, () => { c.add('stoneRoyal', box(L, 2.6, 2.4), 0, y - 2.65, -1.2); c.add(G, box(L + 0.3, 0.34, 0.6), 0, y - 2.7, 0.05); c.add('friezeRoyal', box(L, 0.95, 0.3), 0, y - 2.2, 0.05); c.add(G, box(L + 0.5, 0.24, 0.8), 0, y - 1.2, 0.1); c.add('stoneRoyal', box(L + 0.8, 0.6, 1.2), 0, y - 0.9, 0.1); c.add(G, box(L + 0.9, 0.2, 1.3), 0, y - 0.32, 0.1); });
  band(0, z1, 0, 2 * X); for (const s of S2) band(s * X, z1 - 12, (s * Math.PI) / 2, 24);
  const n = 12, w = (2 * X) / n; for (let k = 0; k <= n; k++) { const x = -X + k * w; c.at(x, LEVEL[6] - 1.4, z1 - 1.2, 0, 1, () => { const h = y - LEVEL[6] - 1.4; pierColumn(c, h); if (k < n) c.at(w / 2, 0, 0, 0, 1, () => { archGold(c, w - 2.6, h - 6.4, h - 0.9, h, { s: 1.0 }); }); }); }
  rail(c, [-X, y, z1 - 0.7], [X, y, z1 - 0.7], { h: 1.5, gap: 9, w: 0.8, tall: 0.5, kind: 'lamp', lamp: 2 }); wall(-X, X, z1 - 1.3, z1, y - 1, y + 2.5);
  for (const s of S2) { for (const [a, b] of [[z1 - 0.7, 174.4], [163.6, 137]]) { rail(c, [s * (X - 0.5), y, a], [s * (X - 0.5), y, b], { h: 1.5, gap: 8, w: 0.8, tall: 0.5 }); wall(s * (X - 0.5) - 0.5, s * (X - 0.5) + 0.5, b, a, y - 1, y + 2.5); }
    // railing round the edge of the summit
    const P = [...span(64, PLAT.x0 + 0.6, 9).map((x) => [s * x, y, edge(7, x) - 1.6]), ...span(edge(7, 226) + 8, PLAT.front(226) - 2, 9).map((z) => [s * (PLAT.x0 + 1.4), y, z]), ...span(236, PLAT.x1 - 6, 9.5).map((x) => [s * x, y, PLAT.front(x) - 1.8])]; for (let i = 0; i + 1 < P.length; i++) if (!FALLS.some((f) => (f.plat || (f.lev === 7 && !f.mid)) && Math.abs(f.z - P[i][2]) < 9 && Math.abs(f.x - (P[i][0] + P[i + 1][0]) / 2) < f.w / 2 + 6)) rail(c, P[i], P[i + 1], { h: 1.4, gap: 9, w: 0.75, tall: 0.5, ends: [1, i === P.length - 2 ? 1 : 0] }); }
  c.at(0, y - 2.4, z1 + 0.1, 0, 1, () => bigJewel(c, 1.35)); // the great diamond over the middle arch
  c.zone = 'inlay6'; inlay(c, 0, y + 0.02, 173, 4.6);
}
function pierColumn(c, h) { c.add('stoneRoyal', box(1.9, 2.2, 1.9), 0, 0, 0); c.add(G, box(2.1, 0.3, 2.1), 0, 2.1, 0); c.add('columnRoyal', loft(rectPoly(1.25, 1.25), [[0, 2.3], [0, h - 2.4]], { mode: 'offset' })); c.add('goldCarved', loft(rectPoly(1.25, 1.25), [[0.02, h - 2.8], [0.16, h - 2.5], [0.03, h - 2.2], [0.5, h - 0.4], [0.5, h]], { mode: 'offset' })); lozenge(c, 'gemIceBlue', 0, h * 0.55, 0.62, 0.26, 0.6, 0, 0.6); }
// Golden star with a diamond, set flat into the floor
export function inlay(c, x, y, z, r) {
  c.at(x, y, z, 0, 1, () => { for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k * Math.PI) / 2, 1, () => { const L = k % 2 ? 1.5 : 1; for (const q of S2) c.add('goldGem', flatPoly([[0, r * 0.16], [q * r * 0.17, r * 0.34], [0, r * L]], 0), 0, 0, 0, Math.PI, 1, -Math.PI / 2); c.add('goldGem', sweepBar(archPts(0, r * 0.62, r * 0.36, r * 0.86), r * 0.035, 0.03), 0, 0, 0, Math.PI, 1, -Math.PI / 2); }); for (const [q, m] of [[0.2, 'goldGem'], [0.15, 'gemIceBlue']]) c.add(m, lathe([[r * q, 0.0], [r * q * 0.7, 0.05 + 0.03 / q], [0.01, 0.06 + 0.03 / q]], 4)); c.add('goldGem', lathe([[r * 0.98, 0.0], [r * 1.0, 0.025], [r * 1.03, 0.0]], 48)); });
}

// ---------- winding stairs
export function flights(c, LIST = FLIGHTS) {
  for (const f of LIST) { c.zone = 'flight6'; const N = Math.round((f.y1 - f.y0) / 0.21), at = (u) => { const s = u * f.len; let i = 1; while (i < f.L.length - 1 && f.L[i] < s) i++; const t = (s - f.L[i - 1]) / (f.L[i] - f.L[i - 1]), a = f.P[i - 1], b = f.P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, ease = (u) => { const e = 0.03, p = at(Math.max(0, u - e)), q = at(Math.min(1, u + e)), m = at(u), nx = p[2] + q[2] + m[2], nz = p[3] + q[3] + m[3], l = Math.hypot(nx, nz); return [m[0], m[1], nx / l, nz / l]; };
    const uOf = (k) => 0.03 + (0.8 * k) / N, side = (u, o, y) => { const [x, z, nx, nz] = ease(u); return [x + nx * o, y, z + nz * o]; };
    for (let k = 0; k < N; k++) { const u0 = uOf(k), u1 = uOf(k + 1), y = lerp(f.y0, f.y1, (k + 1) / N), h = (f.y1 - f.y0) / N; c.add('riserRoyal', sheet((u, v) => side(u0, lerp(-f.w, f.w, u), y - h + h * v), 1, 1, {})); c.add('stoneRoyal', sheet((u, v) => side(lerp(u0, u1, v), lerp(-f.w, f.w, u), y), 1, 1, { up: [0, 1, 0] })); if (k % 2) c.add(G, sheet((u, v) => side(u0 + (u1 - u0) * 0.16 * v, lerp(-f.w, f.w, u), y + 0.012), 1, 1, { up: [0, 1, 0] })); }
    c.add('stoneRoyal', sheet((u, v) => side(lerp(0.83, 1, v), lerp(-f.w, f.w, u), f.y1 + 0.03), 1, 4, { up: [0, 1, 0] }));
    const M = 40, top = (u) => flightY(f, u); for (const s of S2) { c.add('stoneRoyal', sheet((u, v) => side(u, s * (f.w + 0.3), lerp(f.y0 - 1.5, top(u) + 0.08, v)), M, 2, {})); c.add('stoneRoyal', sheet((u, v) => side(u, s * (f.w + lerp(-0.3, 0.3, v)), top(u) + 0.08), M, 1, { up: [0, 1, 0] })); for (const [d, w] of [[0.15, 0.16], [1.1, 0.1]]) c.add(G, tube(Array.from({ length: 21 }, (_, i) => { const u = i / 20, y = top(u); return side(u, s * (f.w + 0.34), Math.max(f.y0 + 0.1, y - d)); }), w, 4));
      for (let i = 3; i < 13; i++) { const u = i / 14, y = top(u) - f.y0; if (y < 4) continue; const [x, z, nx, nz] = ease(u); c.at(x + nx * s * (f.w + 0.32), f.y0, z + nz * s * (f.w + 0.32), Math.atan2(nx * s, nz * s), 1, () => { archGold(c, 2.6, y * 0.4, y - 1.6, y - 1.3, { s: 0.5, fill: null, lod: 1 }); lozenge(c, 'gemIceBlue', 0, y * 0.4, 0, 0.34, 0.7); }); }
      const J = 9, U = f.k === 6 ? 0.85 : 0.93; for (let i = 0; i < J; i++) { const ua = (i / J) * U, ub = ((i + 1) / J) * U, a = side(ua, s * f.w, 0), b = side(ub, s * f.w, 0); a[1] = top(ua) + 0.05; b[1] = top(ub) + 0.05; rail(c, a, b, { h: 1.2, gap: 9, w: 0.55, tall: 0.4, lamp: i % 3 === 0 || i === J - 1 ? 1 : 0, ends: [1, i === J - 1 ? 1 : 0], lod: 1 }); }
      for (let i = 0; i <= 150; i++) { const u = (i / 150) * U, p = side(u, s * (f.w - 0.05), 0), y = top(u); post(p[0], p[2], 0.34, f.y0 - 1, y + 2); } }
  }
}

// ---------- arched bridges
export function bridges(c) { c.wear(GLASS, () => small(c)); }
export function small(c, LIST = SMALL) {
  for (const b of LIST) { const big = false, L = b.l, n = 24, yd = (x) => arch(b, b.x + x) - b.y, q = big ? 1 : 0.62, th = big ? 1.5 : 1.0; c.zone = 'bridge'; c.at(b.x, b.y, b.z, 0, 1, () => {
      c.add('floorRoyal', sheet((u, v) => { const x = lerp(-L, L, u); return [x, yd(x) + 0.02, lerp(-b.w, b.w, v)]; }, n, 1, { up: [0, 1, 0] })); const a = L - (big ? 7 : 4.2), under = (x) => -0.6 + (yd(0) - th + 0.6) * Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
      c.add('stoneRoyal', sheet((u, v) => { const x = lerp(-a, a, u); return [x, under(x), lerp(-b.w, b.w, v)]; }, n, 1, { up: [0, -1, 0] }));
      for (const f of S2) c.at(0, 0, f * b.w, f > 0 ? 0 : Math.PI, 1, () => { const T = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(-L, L, i / n); return [x, yd(x)]; }), A = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(-a, a, i / n); return [x, under(x)]; }); c.add('stoneRoyal', cutWall([[-L, -1.6], [-a, -1.6], ...A, [a, -1.6], [L, -1.6], ...T.slice().reverse()], [], 0.5));
        c.add(G, sweepBar(A, 0.36 * q, 0.7)); c.add('friezeRoyal', sweepBar(A.map(([x, y]) => [x * 1.035, y + 0.55 * q]), 0.55 * q, 0.58)); c.add(G, sweepBar(A.map(([x, y]) => [x * 1.07, y + 1.0 * q]), 0.16 * q, 0.68)); c.add(G, sweepBar(T, 0.2 * q, 0.9)); c.add(G, sweepBar(T.map(([x, y]) => [x, y - 0.55 * q]), 0.12 * q, 0.68));
        for (const s of S2) for (let i = 0; i < (big ? 5 : 2); i++) { const x = s * (L - 1.4 - i * 2.4 * q), y = yd(x) * 0.5 - 0.1; lozenge(c, 'gemIceBlue', x, y, 0.26, 0.42 * q, Math.max(0.4, 0.75 * q - i * 0.05)); }
        c.at(0, yd(0) + (big ? 0.2 : -0.1), 0.5, 0, 1, () => bigJewel(c, big ? 1.15 : 0.6)); });
      for (const s of S2) for (let i = 0; i < 6; i++) { const x0 = lerp(-L, L, i / 6), x1 = lerp(-L, L, (i + 1) / 6); rail(c, [x0, yd(x0), s * (b.w - 0.25)], [x1, yd(x1), s * (b.w - 0.25)], { h: big ? 1.35 : 1.15, gap: 12, w: big ? 0.75 : 0.55, tall: 0.45, kind: big ? 'lamp' : 'drop', ends: [1, i === 5 ? 1 : 0] }); } });
    for (let i = 0; i <= 90; i++) { const x = lerp(-L, L, i / 90), y = b.y + yd(x); for (const s of S2) post(b.x + x, b.z + s * (b.w - 0.2), 0.4, y - 1, y + 2); } }
}

// ---------- the road over the pond and the shore at its end
export function road(c) {
  const { w, z0, z1, y } = ROAD, L = z0 - BANK.z1; c.zone = 'road6'; const slab = (W, a, b, e = 0) => c.add('floorRoyal', loft(rectPoly(W, b - a), [[0, y - 0.05], [0, y + e]], { mode: 'offset', top: true }), 0, 0, (a + b) / 2);
  slab(2 * w, BANK.z1 - 0.5, z0); slab(2 * BANK.x1, BANK.land, BANK.z1, 0.004); for (const s of S2) c.add('floorRoyal', loft(rectPoly(BANK.x1 - BANK.x0, BANK.land - 489), [[0, y - 0.05], [0, y + 0.003]], { mode: 'offset', top: true }), (s * (BANK.x0 + BANK.x1)) / 2, 0, (BANK.land + 489) / 2);
  const face = (x, z, ry, l) => c.at(x, 0, z, ry, 1, () => { c.add('stoneRoyal', box(l, 3.0, 1.0), 0, y - 3.05, -0.5); c.add(G, box(l + 0.2, 0.26, 0.5), 0, y - 3.1, 0.05); c.add('friezeRoyal', box(l, 0.8, 0.24), 0, y - 1.5, 0.04); c.add(G, box(l + 0.3, 0.2, 0.6), 0, y - 0.7, 0.08); c.add('stoneRoyal', box(l + 0.5, 0.5, 0.9), 0, y - 0.5, 0.06); c.add(G, box(l + 0.5, 0.14, 1.0), 0, y - 0.2, 0.07); const n = Math.max(1, Math.round(l / 8)), q = l / n; for (let i = 0; i <= n; i++) c.at(-l / 2 + i * q, 0, 0, 0, 1, () => { c.add('stoneRoyal', box(1.7, y + 1, 1.7), 0, -4, 0); c.add(G, box(1.9, 0.3, 1.9), 0, 3.3, 0); lozenge(c, 'gemIceBlue', 0, 1.8, 0.86, 0.34, 0.7); if (i < n) c.at(q / 2, 0, 0, 0, 1, () => { archGold(c, q - 1.7, 1.6, 4.3, 5.0, { s: 0.7 }); lozenge(c, 'gemIceBlue', 0, y - 2.3, 0.02, 0.3, 0.5); }); }); });
  for (const s of S2) { face(s * w, (z0 + BANK.z1) / 2, (s * Math.PI) / 2, L); face((s * (w + BANK.x1)) / 2, BANK.z1, 0, BANK.x1 - w); face(s * BANK.x1, 515, (s * Math.PI) / 2, 34); face(s * BANK.x0, 505, (-s * Math.PI) / 2, 30); } face(0, BANK.land, Math.PI, 2 * BANK.x0);
  // railings: great posts with cut crystals
  const big = { h: 2.0, gap: 9.4, w: 1.1, tall: 0.42, kind: 'lamp', lamp: 1 }; for (const s of S2) { for (const [a, b] of [[z0 - 0.6, 621], [603, BANK.z1]]) rail(c, [s * (w - 0.6), y, a], [s * (w - 0.6), y, b], big); wall(s * (w - 0.6) - 0.6, s * (w - 0.6) + 0.6, BANK.z1 - 0.5, z0, y - 1, y + 3);
    rail(c, [s * (w - 0.6), y, BANK.z1 - 0.6], [s * 51.5, y, BANK.z1 - 0.6], { h: 1.5, gap: 8.6, w: 0.8, tall: 0.5, kind: 'lamp', lamp: 2, ends: [0, 1] }); wall(s > 0 ? w - 1 : -52, s > 0 ? 52 : -w + 1, BANK.z1 - 1.1, BANK.z1, y - 1, y + 3); /* open at the outer end, where the way to the halls begins */ rail(c, [s * (BANK.x1 - 0.6), y, BANK.z1 - 0.6], [s * (BANK.x1 - 0.6), y, 501], { h: 1.5, gap: 8.6, w: 0.8, tall: 0.5, lamp: 1, ends: [0, 1] }); wall(s * BANK.x1 - 1, s * BANK.x1 + 1, 500, BANK.z1, y - 1, y + 3);
    for (const [a, b] of [[BANK.land, 513.4], [502.6, 497]]) { rail(c, [s * (BANK.x0 + 0.5), y, a], [s * (BANK.x0 + 0.5), y, b], { h: 1.4, gap: 7, w: 0.8, tall: 0.5 }); wall(s * (BANK.x0 + 0.5) - 0.4, s * (BANK.x0 + 0.5) + 0.4, b, a, y - 1, y + 3); } }
  rail(c, [-BANK.x0 - 0.5, y, BANK.land + 0.5], [BANK.x0 + 0.5, y, BANK.land + 0.5], { h: 1.4, gap: 8, w: 0.8, tall: 0.5, kind: 'lamp', ends: [0, 0], lamp: 2 }); wall(-BANK.x0 - 0.5, BANK.x0 + 0.5, BANK.land, BANK.land + 1.0, y - 1, y + 3);
  // the two great nagas
  for (const s of S2) c.at(s * (w + 1.8), 0, 612, 0, [s, 1, 1], () => { c.zone = 'road6'; c.add('stoneRoyal', loft(rectPoly(8.4, 17), [[0, -4], [0, y - 0.6], [0.4, y - 0.4], [0.4, y], [0, y + 0.3], [0, y + 3.0], [0.36, y + 3.4], [0.36, y + 3.8]], { mode: 'offset', top: true })); for (const [h, t] of [[y + 0.2, 0.3], [y + 3.2, 0.26]]) c.add(G, loft(rectPoly(8.4, 17), [[0.1, h - t], [0.44, h - t * 0.5], [0.44, h], [0.1, h + t * 0.5]], { mode: 'offset' }));
    for (const [x, z, ry, l] of [[-4.2, 0, -Math.PI / 2, 17], [4.2, 0, Math.PI / 2, 17], [0, 8.5, 0, 8.4], [0, -8.5, Math.PI, 8.4]]) c.at(x, y + 1.7, z, ry, 1, () => { c.add('panelRoyal', flatPoly([[-l / 2 + 0.7, -0.95], [l / 2 - 0.7, -0.95], [l / 2 - 0.7, 0.95], [-l / 2 + 0.7, 0.95]], 0.03)); const m = Math.round(l / 4.2); for (let i = 0; i < m; i++) { const X = (i - (m - 1) / 2) * 4.0; lozenge(c, 'gemIceBlue', X, 0, 0.05, 0.62, 0.86); for (const q of S2) c.add(G, tube([[X + q * 0.9, 0, 0.1], [X + q * 1.4, 0.6, 0.1], [X + q * 1.8, 0.1, 0.1], [X + q * 1.45, -0.35, 0.1]], [0.1, 0.1, 0.07, 0.02], 4)); } });
    for (const x of S2) for (const z of S2) c.at(x * 4.3, 0, z * 8.6, 0, 1, () => { pier(c, 0, y - 0.4, 0, 1.5, 5.4, { fin: 0 }); cutLamp(c, 0, y + 5, 0, 1.5); });
    c.zone = 'naga6'; royalNaga(c, [[2.2, y + 4.4, -7.0], [2.6, y + 5.0, -4.6], [0.8, y + 5.2, -2.4], [-1.6, y + 5.0, -0.4], [-1.8, y + 5.1, 2.2], [0.4, y + 5.2, 4.2], [2.6, y + 6.2, 3.6], [3.0, y + 8.6, 1.6], [1.5, y + 11.2, 0.6], [0.1, y + 13.6, 0.8], [0.5, y + 16.2, 1.2], [0.4, y + 18.0, 1.4], [-1.3, y + 18.6, 2.0]], 1.25, 2.5, [-0.85, 0.52]); });
  for (const s of S2) wall(s * (w + 1.8) - 4.7, s * (w + 1.8) + 4.7, 603, 621, y - 1, y + 9);
  c.zone = 'inlay6'; inlay(c, 0, y + 0.02, 650, 5.2); inlay(c, 0, y + 0.02, 580, 5.2);
}
export { nearFlight, inPond, HILLS, horn, dropFinial, TAU, WALK };
