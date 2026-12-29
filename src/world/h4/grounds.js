// The land round the lake: two terraces of mossy rock, pools and brooks, paved ways, the side stairs, the walk over the water with its arched bridge, and the pavilions on the shore.
import { box, loft, tube, sheet, sweepBar, cutWall, rectPoly, circlePoly, lathe } from '../../core/geo.js';
import { lerp, smooth } from '../../core/util.js';
import { post } from '../../core/map.js';
import { cliff, rock, whiteCol } from '../grounds.js';
import { vines } from '../h5/parts.js';
import { flowerBush } from '../h5/flora.js';
import { falls as cascades, flights, small, pool, inlay } from '../h6/grounds.js';
import { hall } from '../h6/salas.js';
import { G, S2, lozenge } from '../h6/parts.js';
import { LEVEL, COURT, DEEP, XK, BACK, TAU, edge, PLAZA, FALLS, FLIGHTS, SMALL, PONDS, BROOKS, SPRINGS, inSpring, WAYS, WALK, walkZ, walkY, KIOSK, HALLS, inBrook, PAL, PALACES, UPGATE, DGATE } from './layout.js';
import { upGate, upGateR, downGate } from './gates.js';
import { fence, flame, pier, pavilion, rotunda } from './parts.js';

const span = (a, b, d) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n)); };
export function terraces(c, R) {
  for (const k of [1, 2]) { const y = LEVEL[k], X = XK[k], P = span(-X, X, 4).map((x) => [x, edge(k, x)]), m = P.length - 1, n = 9; c.zone = 'wild'; for (let i = 0; i < n; i++) cliff(c, P.slice(Math.max(0, Math.floor((i * m) / n) - 1), Math.floor(((i + 1) * m) / n) + 2), k === 1 ? -3 : LEVEL[1] - 1, y - 0.25, 11 * k + 4, { bulge: 1.7, flare: 0.14, tile: 8, max: 110 });
    for (let i = 0; i + 10 <= m; i += 10) vines(c, P.slice(i, i + 11).map(([x, z]) => [x, y + 0.1, z + 0.5]), R, { len: k === 1 ? 4 : 7, k: 1.8, step: 0.85, zone: 'grove', dry: true, skip: (x) => FALLS.some((f) => f.lev === k && Math.abs(f.x - x) < f.w * 0.55) });
    c.zone = 'lawn4'; for (const s of S2) for (const [a, b] of [[0, 110], [110, 220], [220, X]]) c.add('grass', whiteCol(sheet((u, v) => { const x = lerp(a, b, u), z0 = k === 2 ? BACK - 4 : edge(2, x) - 2; return [s * x, y - 0.04, lerp(z0, edge(k, x) + 0.35, v)]; }, 30, k === 2 ? 40 : 16, { up: [0, 1, 0], uv: (u, v) => [lerp(a, b, u) / 4, v * (k === 2 ? 68 : 15)] })));
    for (const s of S2) { const Q = span(k === 2 ? BACK : edge(2, X) - 6, edge(k, X), 14).map((z) => [s * (X + 3 * Math.sin(z * 0.07 + k)), z]); Q[Q.length - 1][0] = s * X; if (s > 0) Q.reverse(); c.zone = 'hill'; cliff(c, Q, DEEP, y - 0.25, 5 * k + s, { bulge: 1.8, flare: 0.16, tile: 9, max: 90 }); } }
  c.zone = 'hill'; cliff(c, [[XK[2], BACK], [-XK[2], BACK]], DEEP, COURT - 0.3, 77, { bulge: 4, flare: 0.12, tile: 14, max: 110 });
  // paved court before the great stair, with a balustrade along the edge and a stone star in the middle
  c.zone = 'path4'; const z1 = (x) => edge(2, x) - 0.5, w = PLAZA.w; c.add('floorRoyal', sheet((u, v) => { const x = lerp(-w, w, u); return [x, COURT + 0.03, lerp(PAL.zb - 2, z1(x), v)]; }, 22, 6, { up: [0, 1, 0] })); for (const s of S2) { c.add(G, sheet((u, v) => [s * (w + (u - 0.5) * 0.24), COURT + 0.06, lerp(PAL.zb, z1(w), v)], 1, 6, { up: [0, 1, 0] })); }
  for (const s of S2) { const L = span(22.6, w + 1, 8).map((x) => [s * x, COURT, edge(2, x) - 1.0]); if (s < 0) L.reverse(); for (let i = 0; i + 1 < L.length; i++) fence(c, L[i], L[i + 1], { h: 1.35, gap: 9, ends: [1, i + 2 === L.length ? 1 : 0] }); } fence(c, [-22.6, COURT, 98.2], [22.6, COURT, 98.2], { h: 1.35, gap: 7.5 }); for (const s of S2) fence(c, [s * 22.6, COURT, s > 0 ? 98.2 : 105], [s * 22.6, COURT, s > 0 ? 105 : 98.2], { h: 1.35, gap: 9, ends: [0, 0] });
  for (const q of PALACES) if (q.id !== 'front') { const w = 34 * q.K, a = q.z + (q.zb - 2) * q.K, b = q.z + (q.foot + (q.H ? 16 : 13)) * q.K; c.add('floorRoyal', sheet((u, v) => [q.x + lerp(-w, w, u), COURT + 0.026, lerp(a, b, v)], 8, 4, { up: [0, 1, 0] })); for (const f of S2) c.add(G, box(0.24, 0.05, b - a), q.x + f * w, COURT + 0.01, (a + b) / 2); c.add(G, box(2 * w, 0.05, 0.24), q.x, COURT + 0.01, b); } // paved ground at the foot of the other three stairs
  // a band of cut glass under the edge of the court, in front of the pools
  for (const [a, b] of [[-46, -30], [30, 46]]) { const P = span(a, b, 4).map((x) => [x, edge(2, x) + 0.9]); c.zone = 'path4'; for (let i = 0; i + 1 < P.length; i++) { const [p, q] = [P[i], P[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]); c.at((p[0] + q[0]) / 2, COURT, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 1, () => { c.add('stoneRoyal', box(L + 0.1, 3.0, 2.4), 0, -2.95, -0.6); for (const y of [-2.7, -0.2]) c.add(G, box(L + 0.1, 0.12, 2.6), 0, y, -0.6); lozenge(c, 'gemIceBlue', 0, -1.4, 0.65, 0.5, 0.75); }); } }
  c.zone = 'inlay4'; inlay(c, 0, COURT + 0.05, 90, 4.4);
  for (const q of WAYS) way(c, q);
  water(c, R);
}
// A paved way of pearl-grey stone between two golden lines, with a cut stone in the middle every twelve metres
function way(c, { P, w, k }) {
  const y = LEVEL[k], n = P.length - 1, N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); c.zone = 'path4';
  for (const s of S2) { if (s < 0 && P[n][0] === 0) { /* both halves meet behind the palace */ } for (const [o, q, m, h] of [[0, w, 'stoneRoyal', 0.04], [w + 0.1, 0.12, G, 0.07], [-w - 0.1, 0.12, G, 0.07], [0, 0.06, G, 0.055]]) c.add(m, sheet((u, v) => { const i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, x = lerp(P[i][0], P[i + 1][0], t), z = lerp(P[i][1], P[i + 1][1], t), a = lerp(N[i][0], N[i + 1][0], t), b = lerp(N[i][1], N[i + 1][1], t), d = o + (v - 0.5) * 2 * q; return [s * (x + a * d), y + h + (k === 1 && m !== 'stoneRoyal' ? 0.003 : 0), z + b * d]; }, n, 1, { up: [0, 1, 0] }));
    for (let i = 4; i < n; i += 7) { const [x, z] = P[i]; c.add(G, lathe([[0.62, 0.05], [0.5, 0.085], [0.0, 0.085]], 4), s * x, y, z); c.add('gemIceBlue', lathe([[0.36, 0.08], [0.24, 0.12], [0.0, 0.13]], 4), s * x, y, z); } }
}
function water(c, R) {
  for (const [i, p] of PONDS.entries()) pool(c, R, p.x, p.y, p.z, p.rx, p.rz, 5 + i, (a) => Math.cos(a) < -0.6 || BROOKS.some(([x0, z0, x1, z1, w]) => Math.cos(a) > 0.5 && Math.abs(p.x + Math.sin(a) * p.rx - lerp(x0, x1, 0.3)) < w + 0.6));
  SPRINGS.forEach(([x, w, d], i) => pool(c, R, x, COURT, edge(2, x), w, d, 21 + i, (a) => Math.cos(a) > -0.12 || i === 0));
  for (const [x0, z0, x1, z1, w] of BROOKS) { const n = Math.ceil((z1 - z0) / 2), at = (v) => { const z = lerp(z0, z1, v), x = lerp(x0, x1, v); return [x, Math.min(z, edge(1, x) + 0.4)]; }, wid = (v) => w * (0.84 + 0.12 * Math.sin(v * 9 + x0) + 0.2 * smooth(0.75, 1, v)); c.zone = 'water4'; c.add('water', sheet((u, v) => { const [x, z] = at(v); return [x + (u * 2 - 1) * wid(v), LEVEL[1] + 0.065, z]; }, 4, n, { up: [0, 1, 0] }));
    for (let i = 0; i < n * 1.3; i++) for (const s of S2) { const v = (i + 0.2 + 0.6 * R()) / (n * 1.3), [x, z] = at(v), r = 0.45 + R() * R() * 1.0; if (SMALL.some((b) => Math.abs(z - b.z) < b.w + 0.8 && Math.abs(x - b.x) < 14)) continue; c.zone = 'wild'; rock(c, x + s * (wid(v) + 0.2 + R() * 0.7), LEVEL[1], z, r, i * 3 + s, 0.75, 8, 5); if (i % 2) { c.zone = 'grove'; flowerBush(c, x + s * (wid(v) + 1.5 + R()), LEVEL[1] - 0.1, z, 0.6 + R() * 0.7, R, R() < 0.5 ? 'leaf' : 'bloomWhite'); } } }
}
export const falls = (c, R) => cascades(c, R, FALLS);
export const stairs = (c) => { flights(c, FLIGHTS); small(c, SMALL); };
export const halls = (c) => { for (const q of HALLS) { if (q.id === UPGATE.id && q.s === UPGATE.s) c.wear({ glowPane: 'glassFacet' }, () => hall(c, q, [upGate, upGateR])); else hall(c, q); } }; // clear glass instead of lit panes round the gate

// ---------- the walk over the lake, with the arched bridge in the middle
export function causeway(c, R) {
  downGate(c);
  const { w, l, a, b, end, y: Y } = WALK, xs = [...span(-end, -b, 4), ...span(-b, -a, 1).slice(1), ...span(-a, -l, 4).slice(1), ...span(-l, l, 1.5).slice(1), ...span(l, a, 4).slice(1), ...span(a, b, 1).slice(1), ...span(b, end, 4).slice(1)], n = xs.length - 1, at = (u) => { const i = Math.min(n - 1, Math.floor(u * n)); return lerp(xs[i], xs[i + 1], u * n - i); };
  c.zone = 'walk4'; const step = (x) => { const A = Math.abs(x); return A > a && A < b ? lerp(Y, LEVEL[1], (Math.floor(((A - a) / (b - a)) * 24) + 0.5) / 24) : walkY(x); }, deck = (m, o, q, h) => c.add(m, sheet((u, v) => { const x = at(u); return [x, walkY(x) + h, walkZ(x) + o + (v * 2 - 1) * q]; }, n, 1, { up: [0, 1, 0] })); void step;
  deck('stoneRoyal', 0, w, 0.03); deck(G, w - 0.55, 0.06, 0.05); deck(G, -w + 0.55, 0.06, 0.05); for (const s of S2) for (let k = 0; k < 28; k++) { const x = s * lerp(a, b, (k + 0.5) / 28); c.add(G, box(0.06, 0.05, 2 * w - 1.4), x, walkY(x) + 0.01, walkZ(x)); }
  for (const f of S2) { const Z = (x) => walkZ(x) + f * w; c.add('stoneRoyal', sheet((u, v) => { const x = at(u); return [x, walkY(x) + 0.03 - v * 1.1, Z(x) + f * 0.14]; }, n, 1, { up: [0, 0, f] })); for (const d of [0.02, 1.05]) c.add(G, tube(Array.from({ length: n + 1 }, (_, i) => [xs[i], walkY(xs[i]) - d, Z(xs[i]) + f * 0.16]), 0.07, 4));
    // the balustrade: over the arch in short lengths that follow its curve, then along the water
    const B = [...span(0, l, 5.75), 32, 41, 50, 59, 69, 79.2, 88.8, 97, 105, 113]; for (const s of S2) for (let i = 0; i + 1 < B.length; i++) { const p = f > 0 && !i ? DGATE.open : B[i], q = B[i + 1]; /* open in the middle, where the gate down stands */ if (f < 0 && p > 78 && p < 89) continue; const u = [s * p, walkY(p), Z(p) - f * 0.35], v = [s * q, walkY(q), Z(q) - f * 0.35]; fence(c, s > 0 ? u : v, s > 0 ? v : u, { h: 1.35, gap: 4.6, lamp: 9, q: 0, ends: [0, 0], tall: 0.1 }); if (q === l) { pier(c, s * l, Y - 3.6, Z(l) - f * 0.35, 1.9, 6.0); flame(c, s * l, Y + 2.4, Z(l) - f * 0.35, 1.25); } else if (q > l || i === 1) { pier(c, s * q, walkY(q) - 0.05, Z(q) - f * 0.35, 1.0, 1.85); if (i % 2 || i === 1) flame(c, s * q, walkY(q) + 1.8, Z(q) - f * 0.35, 0.72); } }
    if (f > 0) for (const s of S2) pier(c, s * DGATE.open, walkY(DGATE.open) - 0.05, Z(0) - 0.35, 0.9, 1.8); else lozenge(c, G, 0, walkY(0) + 0.5, Z(0) + f * 0.1, 1.0, 1.15, f > 0 ? 0 : Math.PI, 0.5); if (f < 0) lozenge(c, 'gemIceBlue', 0, walkY(0) + 0.5, Z(0) + f * 0.34, 0.64, 0.78, f > 0 ? 0 : Math.PI, 0.5); for (let i = 1; i < 10; i++) for (const s of S2) { const x = s * (l + i * 8.4); lozenge(c, 'gemIceBlue', x, walkY(x) - 0.52, Z(x) + f * 0.16, 0.42, 0.34, f > 0 ? 0 : Math.PI, 0.5); }
    // golden arches under the bridge: a wide one in the middle and a small one on each side
    const A = (x, r, h) => Array.from({ length: 21 }, (_, i) => { const t = Math.PI * (1 - i / 20); return [x + Math.cos(t) * r, -0.6 + Math.sin(t) * h]; }), M = A(0, 13.2, 6.0), low = (x) => walkY(x) - 1.0, up = span(-l, l, 1.5).map((x) => [x, low(x)]), out = [[-l, -1.6], [-19.6, -1.6], ...A(-16.6, 2.2, 3.4), [-13.9, -1.6], ...M, [13.9, -1.6], ...A(16.6, 2.2, 3.4), [19.6, -1.6], [l, -1.6], ...up.reverse()]; c.at(0, 0, Z(0) - f * 0.3, 0, 1, () => c.add('panelRoyal', cutWall(out, [], 0.7))); c.at(0, 0, Z(0) + f * 0.12, 0, 1, () => { for (const q of [M, A(-16.6, 2.2, 3.4), A(16.6, 2.2, 3.4)]) { c.add(G, sweepBar(q, 0.28, 0.4)); } c.add(G, sweepBar(A(0, 14.0, 6.7), 0.1, 0.24)); }); for (let k = -5; k <= 5; k++) if (Math.abs(k) !== 5) { const t = Math.PI / 2 - k * 0.27; lozenge(c, 'gemIceBlue', Math.cos(t) * 13.8, -0.4 + Math.sin(t) * 6.55 , Z(0) + f * 0.2, 0.3, 0.3, f > 0 ? 0 : Math.PI, 0.5); } }
  c.add(G, sheet((u, v) => { const t = Math.PI * (1 - u); return [Math.cos(t) * 13.1, -0.62 + Math.sin(t) * 5.95, walkZ(0) + (v * 2 - 1) * (w - 0.2)]; }, 20, 2, { up: [0, -1, 0] }));
  for (const s of S2) for (let x = 30; x < 92; x += 8.4) for (const f of S2) c.add('stoneRoyal', loft(rectPoly(1.7, 1.5), [[0.3, -4], [0.3, 0.6], [0, 0.9], [0, walkY(x) - 1.6], [0.25, walkY(x) - 1.0]], { mode: 'offset' }), s * x, 0, walkZ(x) + f * (w - 0.9));
  for (let x = -114; x <= 114; x += 1.1) for (const f of S2) if (f > 0 ? Math.abs(x) > DGATE.open - 0.1 : Math.abs(Math.abs(x) - 84) > 4.4) post(x, walkZ(x) + f * (w - 0.3), 0.5, walkY(x) - 1, walkY(x) + 2);
}
// ---------- the two pavilions at the water: one with four gables, hung with silk, the other round
export function kiosks(c) {
  for (const q of KIOSK) { c.zone = 'kiosk4'; const O = circlePoly(1, 16), h = q.h; c.at(q.x, q.y, q.z, 0, 1, () => { c.add('stoneRoyal', loft(O, [[q.r + 1.4, -8], [q.r + 0.8, 0.0], [q.r + 0.8, 0.4], [q.r + 0.2, 0.7], [q.r + 0.2, h - 0.6], [q.r + 0.6, h - 0.4], [q.r + 0.6, h - 0.02]])); c.add('floorRoyal', loft(O, [[q.r + 0.6, h - 0.03], [q.r + 0.6, h]], { top: true })); for (const y of [0.55, h - 0.48]) c.add(G, loft(O, [[q.r + 0.22, y - 0.1], [q.r + 0.4, y], [q.r + 0.22, y + 0.1]])); });
    c.at(q.x, q.y, q.z, q.turn, 1, () => { for (let i = 0; i < 10; i++) { const y = (h * (i + 1)) / 10, z = q.r - 0.4 + 5.6 * (1 - (i + 1) / 10); c.add('stoneRoyal', box(8.4, y, 0.58), 0, 0, z + 0.28); if (i % 2) c.add(G, box(8.4, 0.035, 0.05), 0, y - 0.035, z + 0.57); } c.add('stoneRoyal', box(8.6, 1.1, 3.6), 0, -1.08, q.r + 6.6); for (const s of S2) { fence(c, s > 0 ? [4.5, 0, q.r + 5.4] : [-4.5, h, q.r - 0.4], s > 0 ? [4.5, h, q.r - 0.4] : [-4.5, 0, q.r + 5.4], { h: 1.3, gap: 9 }); }
      const n = 12, g = 4.8 / q.r; for (let i = 0; i < n; i++) { const a = lerp(g, TAU - g, i / n), b = lerp(g, TAU - g, (i + 1) / n), p = (t) => [Math.sin(t) * (q.r - 0.2), h, Math.cos(t) * (q.r - 0.2)]; fence(c, p(a), p(b), { h: 1.3, gap: 9, lamp: i % 3 ? 9 : 1, q: i % 3 ? 0 : 1, ends: [i ? 1 : 0, 0] }); }
      c.at(0, h, 0, 0, 0.75, () => { if (q.s < 0) { pavilion(c); drapes(c); } else rotunda(c); }); });
    const C = Math.cos(q.turn), Q = Math.sin(q.turn), solid = (a, b, r, up = 5) => post(q.x + C * a + Q * b, q.z - Q * a + C * b, r, q.y - 1, q.y + h + up); if (q.s < 0) { for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) solid(a * 4.2, b * 4.2, 0.6); } else for (let k = 0; k < 8; k++) solid(Math.sin((k + 0.5) * TAU / 8) * 5.4, Math.cos((k + 0.5) * TAU / 8) * 5.4, 0.55);
    for (let i = 0; i <= 90; i++) { const g = 4.6 / q.r, t = lerp(g, TAU - g, i / 90); solid(Math.sin(t) * (q.r + 0.1), Math.cos(t) * (q.r + 0.1), 0.5, 2); } for (let i = 0; i < 9; i++) for (const s of S2) solid(s * 4.6, q.r - 0.3 + i * 0.7, 0.4, 1); }
}
// Curtains of silk, gathered at the pillars with a golden cord
function drapes(c) {
  for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k * Math.PI) / 2, 1, () => { for (const s of S2) for (const [x0, x1] of [[5.0, 0.7]]) { c.add('silkVeil', sheet((u, v) => { const g = v < 0.6 ? 1 - Math.pow(v / 0.6, 1.4) * 0.8 : 0.2 + 0.16 * smooth(0.6, 1, v), x = lerp(x0, lerp(x0, x1, g), u); return [s * x, 9.6 - v * 9.3 + (1 - v) * -0.5 * Math.sin(u * Math.PI), 5.4 + 0.22 * Math.sin(u * 22 + v * 2) * (0.35 + v * 0.65)]; }, 26, 14)); c.add(G, lathe([[0.42, -0.1], [0.5, 0], [0.42, 0.1]], 10), s * 4.6, 4.0, 5.4); } });
}
