// The way in: terrace of the first wish, the curved glass bridge, the court in the pond, the great stair and the two arcaded terraces.
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, rectPoly, circlePoly } from '../../core/geo.js';
import * as THREE from 'three';
import { stairs } from '../thai.js';
import { BEAST } from './skins.js';
import { lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { dragon } from './dragon.js';
import { dressedElephant } from '../south/front.js';
import { START, COURT, APRON, T1, T2, STAIRS, EXIT, FRONTLINE, PAVS, PAL, edgeZ, WING, SALAS, ARC, arc, arcY, BRIDGES, TAU, gapsOf } from './layout.js';
import { downGate } from './gates.js';
import { G, decal, pearls, fence, person, ringFence, islet, crystals, lotusLight, arcadeFront, railTo, lozenge, bedRing, flowerBowl, gemStone, slab, leaf, starLamp, archPts, archTrim, cornice, glassColumn } from './parts.js';

const JEWEL = ['emerald', 'gemAmethyst', 'gemAzure', 'gemRose'];
export function start(c, R) {
  c.zone = 'start'; islet(c, START, 1, { lamp: 2 }); const { x, z, y, r } = START;
  c.zone = 'inlay'; decal(c, 'medalGem', x, y + 0.016, z + 2, 13, 13); for (const q of [16.2, 17.0]) c.add('goldInlay', lathe([[q + 0.14, y + 0.012], [q, y + 0.012]], 90), x, 0, z);
  c.zone = 'start'; bedRing(c, START, 0.5, 1.5, r - 6.2, r - 1.6, R, { trees: 2, size: 1.9, kinds: ['bloomRose', 'bloomMist'], bushes: 12 }); bedRing(c, START, -1.5, -0.5, r - 6.2, r - 1.6, R, { trees: 2, size: 1.9, kinds: ['bloomMist', 'bloomRose'], bushes: 12 });
  for (const [a, d, k] of [[2.55, 19.4, 1.25], [-2.6, 19.4, 1.25], [2.2, 15.4, 1.0], [-2.25, 15.4, 1.0]]) flowerBowl(c, x + Math.sin(a) * d, y, z + Math.cos(a) * d, k, R, k > 1.1 ? 'bloomRose' : 'bloomPearl');
  for (const s of [-1, 1]) { const X = s * 13.6, Z = z + 9; c.at(X, y, Z, 0, 1, () => crystals(c, 9, 7.5, R)); post(X, Z, 2.2, y - 1, y + 8); lotusLight(c, s * 9.4, y, z - 9.5, 1.5, 1.7); }
  downGate(c, R);
}
// Deck, arches and railings of the curved bridge; u runs along it, d across it
const along = (d, h, u0 = -0.012, u1 = 1.012) => (u, v) => { const t = lerp(u0, u1, u), [x, z] = arc(t, typeof d === 'function' ? d(v) : d); return [x, typeof h === 'function' ? h(Math.min(1, Math.max(0, t)), v) : h, z]; };
const atSala = (u, s) => SALAS.some((q) => q.s === s && Math.abs(q.u - u) < q.half + 0.012);
export function bridge(c, R) {
  const { w, len } = ARC, n = 56, spans = 8, st = 1 / spans; c.zone = 'bridge';
  c.add('deckGlass', sheet(along((v) => lerp(-w - 0.15, w + 0.15, v), (u) => arcY(u)), n, 3, { up: [0, 1, 0], uv: (u, v) => [u * len, v * 2 * w] }));
  const under = (u) => { const k = Math.min(0.999, Math.max(0, u)) * spans, t = Math.abs((k % 1) - 0.5) * 2, r = 1 - 0.13; return arcY(u) - 1.25 - (t > r ? 7.6 : 6.4 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(t / r, 2.2))))); };
  for (let k = 0; k <= 40; k++) { const u = k / 40, [x, z, a] = arc(u); c.at(x, arcY(u) - 0.34, z, a, 1, () => c.add(k % 5 ? 'opalRail' : G, box(2 * w, k % 5 ? 0.2 : 0.09, k % 5 ? 0.24 : 0.12))); } // slim glass ribs carry the clear deck
  for (const s of [-1, 1]) {
    c.add('crystalWall', sheet(along(s * (w + 0.1), (u, v) => lerp(under(u), arcY(u) - 0.1, v)), 144, 1, {})); c.add('opalStone', sheet(along((v) => s * (w + 0.32 - v * 0.04), (u, v) => lerp(arcY(u) + 0.02, arcY(u) - 0.55, v)), n, 1, {})); c.add('opalStone', sheet(along((v) => s * lerp(w - 0.05, w + 0.32, v), (u) => arcY(u) + 0.02), n, 1, { up: [0, 1, 0] }));
    const line = (d, h, r, m = n) => c.add(G, tube(Array.from({ length: m + 1 }, (_, k) => { const u = k / m, [x, z] = arc(u, s * d); return [x, h(u), z]; }), r, 5)); line(w + 0.33, (u) => arcY(u) - 0.1, 0.07); line(w + 0.33, (u) => arcY(u) - 0.5, 0.07); line(w + 0.14, (u) => under(u) + 0.06, 0.13, 160);
    for (let k = 0; k < spans; k++) { const u = (k + 0.5) * st, [x, z, a] = arc(u, s * (w + 0.16)); c.at(x, arcY(u) - 0.9, z, a + (s > 0 ? 0 : Math.PI), 1, () => { c.add('gold', leaf(1.5, 1.9, 0.16), 0, -1.1, 0); gemStone(c, JEWEL[k % 4], 0, 0, 0.14, 0.24); }); }
    // balustrade in short straight lengths, a crystal lotus on every pier
    for (let k = 0; k < 24; k++) { const u0 = 0.012 + (0.976 * k) / 24, u1 = 0.012 + (0.976 * (k + 1)) / 24; if (atSala((u0 + u1) / 2, s)) continue; const [ax, az] = arc(u0, s * (w - 0.42)), [bx, bz] = arc(u1, s * (w - 0.42)); railTo(c, [ax, arcY(u0), az], [bx, arcY(u1), bz], { s: 1.12, gap: 4, ends: [k % 3 ? 1 : 0, (k + 1) % 3 ? 0 : 0] }); }
    for (let k = 0; k <= spans; k++) { const u = 0.012 + 0.976 * k * st, [x, z] = arc(u, s * (w - 0.42)); if (atSala(u, s)) continue; lotusLight(c, x, arcY(u), z, k % 2 ? 1.0 : 1.3, 1.75, true); }
  }
  for (let k = 0; k <= spans; k++) { const u = k * st, [x, z, a] = arc(u), y = arcY(u) - 1.2; c.at(x, 0, z, a, 1, () => { const P = rectPoly(2 * w + 0.7, 2.6), y0 = z > 140 ? -34 : -3; c.add('crystalWall', loft(P, [[0, y0], [0, y - 5.4]], { mode: 'offset' })); c.add('opalStone', loft(P, [[0.02, y - 6.4], [0.24, y - 6.1], [0.12, y - 5.7], [0.36, y - 5.1], [0.36, y - 4.9]], { mode: 'offset', top: true })); for (const q of [6.1, 5.0]) c.add(G, loft(P, [[0.26, y - q - 0.05], [0.4, y - q], [0.26, y - q + 0.05]], { mode: 'offset' })); if (y0 > -10) c.add('opalStone', loft(P, [[0.7, -1], [0.7, 0.35], [0.4, 0.6], [0.05, 0.9]], { mode: 'offset', top: true })); for (const s of [-1, 1]) c.add('columnCrystal', box(0.5, y - y0, 0.5), s * (w + 0.36), y0, 0); }); }
  c.zone = 'inlay'; for (const s of [-1, 1]) { c.add('stripGem', sheet(along((v) => s * lerp(s > 0 ? 2.5 : 3.7, s > 0 ? 3.7 : 2.5, v), (u) => arcY(u) + 0.014), n, 1, { up: [0, 1, 0], uv: (u, v) => [u * Math.round(len / 2.4), v] })); for (const d of [2.4, 3.8]) c.add('goldInlay', sheet(along((v) => s * d + (v - 0.5) * 0.14, (u) => arcY(u) + 0.02), n, 1, { up: [0, 1, 0] })); }
  c.zone = 'bridge'; for (let k = 0; k < 7; k++) { const u = (k + 0.7) / 7.4, [x, z, a] = arc(u); if (k % 2) lozenge(c, 'gemAzure', x, arcY(u) - 0.008, z, 0.5, 0.8, a + Math.PI / 2); else lozenge(c, 'emerald', x, arcY(u) - 0.008, z, 0.95, 1.5, a + Math.PI / 2); }
}
export function court(c, R) {
  const { x, z, y, r } = COURT; c.zone = 'court'; c.add('opalStone', loft(circlePoly(r, 72), [[1.07, -3], [1.07, 0.4], [1.03, 0.8], [1.03, y - 1.3], [1.06, y - 1.0], [1.06, y - 0.4], [1.02, y - 0.1], [1.02, y - 0.02]]), x, 0, z); c.add('floorGlass', loft(circlePoly(r, 72), [[1.02, y - 0.02], [1.02, y]], { top: true }), x, 0, z); for (const [q, h] of [[1.034, 0.95], [1.064, y - 1.0], [1.064, y - 0.4]]) c.add(G, lathe([[r * q, h - 0.07], [r * q + 0.08, h], [r * q, h + 0.07]], 72), x, 0, z);
  for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; c.at(x + Math.sin(a) * r * 1.03, 1.6, z + Math.cos(a) * r * 1.03, a, 1, () => (k % 2 ? c.add(G, leaf(0.9, 1.2, 0.12), 0, -0.4, 0.02) : gemStone(c, JEWEL[(k / 2) % 4], 0, 0, 0.02, 0.24))); }
  c.zone = 'inlay'; c.add('stripGem', sheet((u, v) => { const a = u * TAU, q = lerp(10.6, 12, v); return [x + Math.sin(a) * q, y + 0.014, z + Math.cos(a) * q]; }, 72, 1, { up: [0, 1, 0], uv: (u, v) => [u * 26, v] })); for (const q of [10.4, 12.1]) c.add('goldInlay', lathe([[q + 0.16, y + 0.012], [q, y + 0.012]], 90), x, 0, z);
  c.zone = 'court'; const half = Math.asin((APRON.w + 0.2) / r); ringFence(c, x, z, r - 0.55, y, [...gapsOf(COURT), [Math.PI, half]], { n: 28, garland: true, a0: WING.a1 + 0.02, a1: WING.a0 + TAU - 0.02 });
  bedRing(c, COURT, 1.05, 2.05, r - 5.4, r - 1.5, R, { trees: 1, size: 1.75, kinds: ['!bloomWhite'], bushes: 10 });
  // apron in front of the stair
  slab(c, -APRON.w, APRON.w, APRON.z1, APRON.z0, y); c.add('opalStone', box(2 * APRON.w + 0.5, y - 0.05 + 2, APRON.z0 - APRON.z1), 0, -2, (APRON.z0 + APRON.z1) / 2); for (const s of [-1, 1]) { fence(c, s * (APRON.w - 0.4), 47.6, s * (APRON.w - 0.4), APRON.z1 + 0.6, y, { gap: 7, ends: [0, 1] }); wall(s > 0 ? 9.2 : -APRON.w, s > 0 ? APRON.w : -9.2, APRON.z1 - 1.2, APRON.z1 + 0.4, 3, 8); }
  for (const s of [-1, 1]) { flowerBowl(c, s * 9.4, y, 84.4, 1.05, R, 'bloomRose'); }
  c.zone = 'folk'; for (const [px, pz, a, m] of [[-14.4, 61, 2.4, 'silkLilac'], [-13.2, 60, -2.2, 'silkGold'], [12, 77, 0.4, 'silkSky']]) person(c, px, y, pz, a, m, 1.13);
}
export function ascent(c, R) { // the one great stair, straight from the court to the porch, with its nagas and lamps
  const [x, w, z0, z1, y0, y1] = STAIRS[0], m = (y1 - y0) / (z0 - z1), H = (z) => y0 + (z0 - z) * m, X = w + 0.35, n = Math.round((y1 - y0) / 0.2), d = (z0 - z1) / n, h = (y1 - y0) / n;
  c.zone = 'stair'; c.at(x, y0, z0, 0, 1, () => stairs(c, 2 * w, y1 - y0, z0 - z1, { cheek: false }));
  for (const s of [-1, 1]) {
    for (const [a, b] of [[z0 + 0.3, EXIT[1]], [EXIT[0], z1]]) { const L = a - b; c.mat(new THREE.Matrix4().set(1, 0, 0, s * X, 0, 1, -m, H(a), 0, 0, 1, a, 0, 0, 0, 1), () => { c.add('opalStone', box(0.8, 1.7, L), 0, -1.4, -L / 2); for (const e of [-1, 1]) for (const q of [0.24, -0.5, -1.36]) c.add(G, box(0.06, 0.07, L), e * 0.4, q, -L / 2); const q = Math.round(L / 3); for (let k = 0; k < q; k++) for (const e of [-1, 1]) c.add(k % 2 ? 'gemAzure' : 'emerald', leaf(0.3, 0.44, 0.08), e * 0.42, -0.3, -((k + 0.5) * L) / q, (e * Math.PI) / 2); });
      railTo(c, [s * X, H(a - 0.3) + 0.28, a - 0.3], [s * X, H(b + 0.4) + 0.28, b + 0.4], { s: 1.25, gap: 4.6, lamp: 1, solid: false }); wall(s * X - 0.45, s * X + 0.45, b, a, Math.min(H(a), T1.y) - 1, H(b) + 3); }
    for (const z of [21, 15, 9, 3]) { const q = H(z) - T1.y - 1.3; if (q > 1.5) c.at(s * (w - 0.6), T1.y, z, 0, 1, () => glassColumn(c, q, 0.5, 10)); }
    lotusLight(c, s * (X + 0.7), y0, z0 + 0.6, 1.5, 1.7); lotusLight(c, s * (X + 0.5), y1, z1 - 1.1, 1.3, 1.7);
  }
  c.zone = 'inlay'; for (const s of [-1, 1]) for (const e of [2.3, 7.6]) for (let k = 0; k < n; k++) c.add('goldInlay', sheet((u, v) => [x + s * e + (u - 0.5) * 0.14, y0 + h * (k + 1) + 0.012, z0 - d * (k + 1 - v)], 1, 1, { up: [0, 1, 0] }));
  c.zone = 'stair'; for (let k = 1; k < n; k += 3) { const q = k % 2 ? 0.3 : 0.42, P = (r) => [[0, r * 1.5], [r, 0], [0, -r * 1.5], [-r, 0]]; for (const [M, r, t] of [[G, q * 1.3, 0.05], [k % 2 ? 'gemAzure' : 'emerald', q, 0.12]]) c.add(M, loft(P(r), [[1, 0], [0.5, t]], { top: true }), x, y0 + h * k + 0.05, z0 - d * (k - 1) + 0.02, 0, 1, Math.atan2(h, d)); }
  quatrefoil(c, 0, COURT.y, 53.4, 1.15);
  c.zone = 'naga'; for (const s of [-1, 1]) { c.at(s * 15.2, T1.y, 9.4, 0, [s, 1, 1], () => c.wear(BEAST, () => dragon(c, 1.08))); wall(s > 0 ? 12.4 : -18, s > 0 ? 18 : -12.4, 6, 14.4, T1.y - 1, T1.y + 6); wall(s > 0 ? 17 : -24.6, s > 0 ? 24.6 : -17, -2, 6.4, T1.y - 1, T1.y + 5); }
}
// Open arcade along a line of corner points [x, z], seen from its right-hand side when you walk along it backwards: slim columns, pointed arches, star lamps
export function openArcade(c, P, y0, y1, { pitch = 7, r = 0.52, lamp = 1 } = {}) {
  const H = y1 - y0 - 0.95; let q = 0; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / pitch)), w = L / n; c.at((ax + bx) / 2, y0, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), 1, () => {
    for (let k = 0; k <= n; k++) if (k < n || i === P.length - 2) c.at(-L / 2 + k * w, 0, 0, 0, 1, () => glassColumn(c, H, r, 10));
    for (let k = 0; k < n; k++, q++) c.at(-L / 2 + (k + 0.5) * w, 0, 0, 0, 1, () => { const A = archPts(0, w - 2 * r - 0.3, H * 0.6, H * 0.94, 'point'); c.add('crystalWall', cutWall([[-w / 2, H * 0.6], ...A, [w / 2, H * 0.6], [w / 2, H], [-w / 2, H]], [], 0.42)); archTrim(c, A, 0.5, 0.22, q % 2 ? 'gemAzure' : 'emerald'); if (lamp && q % 2 === 0) starLamp(c, 0, H * 0.92, -0.9, 1.5, H * 0.14); });
    c.at(0, H + 0.95, 0, 0, 1, () => cornice(c, L + 0.3, 0, 0.28)); }); }
}
const mirror = (P) => P.map(([x, z]) => [-x, z]).reverse();
// Under both terraces: tall clear columns, a ceiling of cut glass and nothing else, so that sky and clouds show through from side to side
function undercroft(c) {
  const z0 = c.zone; c.zone = 'under'; const roof = (x0, x1, za, zb, y) => c.add('laceGem', sheet((u, v) => [lerp(x0, x1, u), y - 0.98, lerp(za, typeof zb === 'function' ? zb(lerp(x0, x1, u)) : zb, v)], typeof zb === 'function' ? 24 : 1, 1, { up: [0, -1, 0] }));
  roof(-T1.w, -9.7, T1.z1, T1.z0, T1.y); roof(9.7, T1.w, T1.z1, T1.z0, T1.y); roof(-T2.w, T2.w, T2.z1, T2.z2, T2.y); roof(-T2.e, T2.e, T2.z2, edgeZ, T2.y);
  const col = (x, z, y) => { const h = y - 0.98 + 26; c.at(x, -26, z, 0, 1, () => { c.add('columnCrystal', loft(circlePoly(0.8, 8), [[1, 0], [0.92, h - 2.4]])); c.add('opalStone', loft(circlePoly(0.8, 8), [[0.92, h - 2.4], [1.1, h - 1.6], [2.1, h - 0.3], [2.1, h]])); for (const [q, r] of [[h - 2.4, 0.86], [h - 0.35, 1.72], [11.4, 0.9]]) c.add(G, lathe([[r - 0.08, q - 0.1], [r + 0.06, q], [r - 0.08, q + 0.1]], 10)); }); };
  for (const s of [-1, 1]) for (const x of [18, 32, 46, 60]) for (const z of [18, -4]) col(s * x, z, T1.y);
  for (let i = -4; i <= 4; i++) for (let k = 0; k < 7; k++) { const x = i * 15.4, z = -14 - k * 14.6; if (z > T2.z2 && Math.abs(x) > T2.e - 2) continue; if (z > T1.z1) { c.at(x, T1.y, z, 0, 1, () => glassColumn(c, T2.y - T1.y - 0.98, 0.66, 12)); post(x, z, 1.2, T1.y - 1, T1.y + 7); } else col(x, z, T2.y); if ((i + k) % 2 === 0) starLamp(c, x + 7.7, T2.y - 1, z - 7.3, 2.2, 3); if (i < 4 && (z < T2.z2 || Math.abs(x + 7.7) < 40)) c.at(x + 7.7, T2.y - 1, z, 0, 1, () => { const A = archPts(0, 14, -5.4, -0.5, 'point'); c.add(G, sweepBar(A, 0.09, 0.26)); }); } c.zone = z0;
}
// The flower of four golden petals round a green stone that marks the middle of the way
export function quatrefoil(c, x, y, z, k) {
  const P = (r) => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU, q = Math.abs(Math.cos(2 * a)), l = Math.abs(Math.cos(a)) > 0.707 ? 1.5 : 1; return [Math.sin(a) * r * (0.42 + 0.58 * Math.pow(q, 1.6)) * (Math.abs(Math.sin(a)) > 0.707 ? 1.55 : 1), Math.cos(a) * r * (0.42 + 0.58 * Math.pow(q, 1.6)) * l * 0.8]; }).reverse(), ring = (r0, r1, h) => { const A = P(r0), B = P(r1); return sheet((u, v) => { const i = Math.round(u * 48) % 48; return [lerp(A[i][0], B[i][0], v), h, lerp(A[i][1], B[i][1], v)]; }, 48, 1, { up: [0, 1, 0] }); };
  c.at(x, y, z, 0, k, () => { c.add(G, ring(3.05, 2.8, 0.03)); c.add(G, ring(2.45, 2.32, 0.03)); c.add('opalRail', ring(2.8, 2.45, 0.022)); }); lozenge(c, 'emerald', x, y, z, 1.0 * k, 0.62 * k);
}
export function terraces(c, R) {
  c.zone = 'terr'; const y1 = T1.y, y2 = T2.y, e = T2.e, zc = edgeZ(e), RIGHT = [...FRONTLINE, [e, T2.z2]], Lk = PAL.z + PAVS[0].dz; // Lk: middle line of the links to the pavilions
  // the palace terrace: a curved front on open arches above the lower floor, and the wide part behind it
  openArcade(c, RIGHT, y1, y2); openArcade(c, mirror(RIGHT), y1, y2);
  c.add('floorGlass', sheet((u, v) => { const x = lerp(-e, e, u); return [x, y2, lerp(edgeZ(x) + 0.2, T2.z2, v)]; }, 48, 1, { up: [0, 1, 0], uv: (u, v) => [u * 2 * e, v * 32] })); slab(c, -T2.w, T2.w, T2.z1, T2.z2, y2); slab(c, -9.6, 9.6, 0, T1.z1, y1); c.add('opalStone', box(18.6, 0.9, 0.5), 0, y2 - 0.95, -0.2);
  for (const s of [-1, 1]) {
    const X1 = s * (T1.w - 0.5), X2 = s * (T2.w - 0.5), XE = s * (e - 0.5), f = (x0, z0, x1, z1, y, o) => fence(c, x0, z0, x1, z1, y, { gap: 6, ...o }), g = BRIDGES.find((q) => Math.abs(q.ax - s * (T1.w - 0.6)) < 0.1 && q.az === 12), h = BRIDGES.find((q) => Math.abs(q.ax - s * (T2.w - 0.6)) < 0.1 && q.az < 0), lo = (a) => Math.min(s * a[0], s * a[1]), hi = (a) => Math.max(s * a[0], s * a[1]);
    // lower floor
    arcadeFront(c, lo([9.7, T1.w]), hi([9.7, T1.w]), T1.z0, -1, y1); c.at(s * T1.w, 0, (T1.z0 + T1.z1) / 2, (s * Math.PI) / 2, 1, () => arcadeFront(c, -27, 27, 0, -1, y1)); slab(c, lo([9.4, T1.w]), hi([9.4, T1.w]), T1.z1, T1.z0, y1);
    if (s > 0) f(10.4, T1.z0 - 0.5, X1, T1.z0 - 0.5, y1, { ends: [1, 1] }); else { f(-10.4, T1.z0 - 0.5, WING.link.x1, T1.z0 - 0.5, y1, { ends: [1, 1] }); f(WING.link.x0, T1.z0 - 0.5, X1, T1.z0 - 0.5, y1, {}); } f(X1, T1.z0 - 0.5, X1, 12 + g.w, y1, { ends: [0, 1] }); f(X1, 12 - g.w, X1, Lk + 8.6, y1, { ends: [1, 1] }); f(0, T1.z1 + 0.5, X1, T1.z1 + 0.5, y1, { gap: 9, ends: [0, 1] });
    // wide part of the palace terrace
    for (const [a, b] of [[-3, 9.4], [9.4, y2]]) { c.at(s * T2.w, 0, (T2.z2 + T2.z1) / 2, (s * Math.PI) / 2, 1, () => arcadeFront(c, -38, 38, 0, a, b, { pitch: 9 })); arcadeFront(c, lo([e, T2.w]), hi([e, T2.w]), T2.z2, a, b, { pitch: 9 }); }
    // railings of the palace terrace
    const Q = FRONTLINE.map(([x, z], k) => [s * (x - (k ? 0.45 * (k / 7) : -0.7)), z - 0.55]); for (let k = 0; k + 1 < Q.length; k++) f(...Q[k], ...Q[k + 1], y2, { gap: 7, ends: [1, 0] }); f(XE, zc - 0.55, XE, Lk + 2.6, y2, { ends: [1, 1] }); f(XE, Lk - 2.6, XE, T2.z2 - 0.5, y2, { ends: [1, 0] }); f(XE, T2.z2 - 0.5, X2, T2.z2 - 0.5, y2, { ends: [1, 0] }); f(X2, T2.z2 - 0.5, X2, h.az + h.w, y2, { ends: [1, 1] }); f(X2, h.az - h.w, X2, T2.z1 + 0.5, y2); f(0, T2.z1 + 0.5, X2, T2.z1 + 0.5, y2, { gap: 9, ends: [0, 0] });
    c.zone = 'inlay'; decal(c, 'stripGem', s * 37, y1 + 0.013, 23.4, 53, 1.5, 0, [18, 1]); decal(c, 'medalGem', s * 41, y1 + 0.016, 15.5, 8, 8); for (const x of [8.2, 8.7]) c.add('goldInlay', box(0.1, 0.012, 17), s * x, y2 + 0.012, -9); c.zone = 'terr';
  }
  c.at(0, 0, T2.z1, Math.PI, 1, () => { for (const [a, b] of [[-3, 9.4], [9.4, y2]]) arcadeFront(c, -T2.w, T2.w, 0, a, b, { pitch: 9 }); }); undercroft(c);
  // white elephants that carry crystal lotus, on the lower floor
  c.zone = 'statue'; for (const s of [-1, 1]) { c.at(s * 24.6, y1, 17, -s * 0.35, 1, () => { c.add('opalStone', loft(rectPoly(3.2, 4.6), [[0.3, 0], [0.3, 0.3], [0, 0.55], [0, 1.0], [0.22, 1.3]], { mode: 'offset', top: true })); c.at(0, 1.3, 0, 0, 1.25, () => c.wear(BEAST, () => dressedElephant(c))); }); post(s * 24.6, 17, 2.8, y1 - 1, y1 + 6); }
  c.zone = 'folk'; for (const [px, py, pz, a, m] of [[31, y1, 17, 0.6, 'silkLilac'], [32.4, y1, 17.6, -0.9, 'silkGold'], [-36, y1, 21, 0.2, 'silkSky'], [-12, y2, -11, 0.8, 'silkGold'], [44, y2, -16, 0.3, 'silkLilac']]) person(c, px, py, pz, a, m, 1.13);
}
