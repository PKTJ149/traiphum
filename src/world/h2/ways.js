// Covered ways of Tavatimsa: a roof of glass and gold over every bridge and every way between two buildings, with four gables and a tall golden spire in the middle;
// and the isles in the sky that these ways join. Where they run is in layout.js (LINKS, COVERS).
import { box, sheet, loft, rectPoly, circlePoly, redentPoly, leaf, lathe } from '../../core/geo.js';
import { rng, lerp, clamp } from '../../core/util.js';
import { LINKS, COVERS, ISLES, RIM, MAP, YGATE, post } from '../layout.js';
import { crown, rail } from '../thai.js';
import { lotusLamp, decal } from '../palace.js';
import { whiteCol } from '../grounds.js';
import { prasat, chedi } from '../town.js';
import { G, S2, archGold, entab, lantern, pillar, roof } from '../h6/parts.js';
import { crownTree, flowerBush } from '../h5/flora.js';
import { YAMA } from '../h3/skins.js';
import { root } from './nandana.js';
import { openRail } from './rails.js';
import { SAL } from './skins.js';
import { heavenGate } from './heavengate.js';

const TAU = Math.PI * 2, own = (names, to) => Object.fromEntries(names.map((k) => [k, to])), GLASS = { ...YAMA, ...own(['gold', 'goldBig', 'goldRoyal', 'goldCarved', 'friezeRoyal', 'laceGem'], 'gold'), ...own(['goldPlain', 'goldSmooth', 'goldLine', 'goldGem', 'finRoyal', 'bellyRoyal', 'goldInner'], 'goldPlain'), gemIceBlue: 'sapphire', columnRoyal: 'column' }, GILT = { panelRoyal: 'gold', wallRoyal: 'gold' }; // roofs of glass, but the gold and the marble of this heaven
// One covered way along x, from -L to L. floor(x): height of the walk; w: half the distance between the rows of pillars; towers: where the spires stand; lod: 1 for ways far from the palace
// The roof is laid in lengths. Each length lies level and has its own height, so that the roofs climb in steps wherever the walk rises.
export function canopy(c, { L, w, floor, solid, towers = [0], head = 3.7, r = 0.2, s = 0.32, bay = 3.6, over = 0.85, tall = 1, lod = 0 }) {
  const q0 = Math.max(1.75, w * 1.02), h = (w + over) * 1.36, beam = 0.62, T = towers.map((x) => ({ x0: x - q0, x1: x + q0, tower: x })), P = []; let e = -L;
  for (const t of [...T, { x0: L }]) { const gap = t.x0 - e; if (gap > 1.0) { const n = Math.max(1, Math.round(gap / (bay * 2))); for (let i = 0; i < n; i++) P.push({ x0: lerp(e, t.x0, i / n), x1: lerp(e, t.x0, (i + 1) / n) }); } if (t.tower !== undefined) P.push(t); e = t.x1; }
  const high = (p) => Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => floor(lerp(p.x0, p.x1, t)))); for (const p of P) p.Y = high(p) + head;
  P.forEach((p, i) => { if (p.tower !== undefined) p.Y = Math.max(p.Y, P[i - 1]?.Y ?? 0, P[i + 1]?.Y ?? 0) + 0.95; });
  const stand = (x, y, k) => { for (const f of S2) { c.at(x, floor(x), f * w, 0, 1, () => pillar(c, y - floor(x), r * k, lod)); solid?.(x, f * w); } };
  P.forEach((p, i) => { const { x0, x1, Y } = p, A = P[i - 1], B = P[i + 1], l = x1 - x0;
    if (p.tower !== undefined) { const m = (x0 + x1) / 2; stand(x0, Y, 1.3); stand(x1, Y, 1.3);
      c.at(m, 0, 0, 0, 1, () => { for (const f of S2) { c.at(0, Y, f * w, f > 0 ? 0 : Math.PI, 1, () => { entab(c, l + 2.4 * r, 0, beam, 2.4 * r, { s: s * 0.9, lod }); archGold(c, l - 3 * r, -head * 0.36, -0.2, 0, { s, fill: null, lod }); }); c.at(f * q0, Y, 0, (f * Math.PI) / 2, 1, () => { entab(c, 2 * w + 2.4 * r, 0, beam, 2.4 * r, { s: s * 0.9, lod: 1 }); archGold(c, 2 * w - 3 * r, -head * 0.3, -0.2, 0, { s, fill: null, lod }); }); }
        c.wear(GILT, () => { for (let k = 0; k < 4; k++) c.at(0, Y + beam + 0.3 * s, 0, (k * Math.PI) / 2, 1, () => { const z1 = (k % 2 ? q0 : w) + over + 1.2 * s; roof(c, { w: (k % 2 ? w : q0) + over * 0.7, h: h * 1.1, z0: 0, z1, s, chofa: 1.35, lod }); if (!lod) roof(c, { w: (k % 2 ? w : q0) + over * 0.2, h: h * 1.45, z0: 0, z1: z1 - 2 * s, s, chofa: 1.35, ped: false, lod: 1 }); }); });
        if (!lod) lantern(c, 0, Y + beam, 0, 0.75, 1.0); const R = q0 * 0.62, y = Y + beam + h * 1.36; c.at(0, y - 0.05, 0, 0, 1, () => c.add('goldPlain', loft(redentPoly(1), [[R * 1.12, -R * 1.6], [R * 1.04, 0.06]], { top: true }))); c.at(0, y, 0, 0, 1, () => crown(c, R, { tiers: lod ? 5 : 6, H: R * 11 * tall, lod: 1, gab: false })); }); return; }
    const n = Math.max(1, Math.round(l / bay)), low = (q) => !q || (q.tower === undefined && q.Y < Y - 0.05), step = (q) => q && q.tower === undefined && q.Y > Y + 0.05;
    for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n); if (k === 0 && A && (A.tower !== undefined || A.Y >= Y)) continue; if (k === n && B && (B.tower !== undefined || B.Y > Y)) continue; stand(x, Y, 1); }
    for (const f of S2) { for (let k = 0; k < n; k++) c.at(lerp(x0, x1, (k + 0.5) / n), 0, f * w, f > 0 ? 0 : Math.PI, 1, () => archGold(c, l / n - r * 1.8, Y - 1.15, Y - 0.14, Y, { s: s * 0.86, fill: null, lod })); c.at((x0 + x1) / 2, Y, f * (w + 0.22), f > 0 ? 0 : Math.PI, 1, () => entab(c, l + r * 2, 0, beam, 0.44, { s: s * 0.86, lod: 1 })); }
    c.wear(GILT, () => { const front = low(B), back = low(A), y = Y + beam + 0.3 * s, z0 = x0 - (back ? (A ? 0.5 : over + 0.2) : step(A) ? 0 : 0.15), z1 = x1 + (front ? (B ? 0.5 : over + 0.2) : step(B) ? 0 : 0.15); c.at(0, y, 0, Math.PI / 2, 1, () => { roof(c, { w: w + over, h, z0, z1, s, front, back, chofa: 1.3, inset: 0.8, lod: 1 }); if (!lod && (!A || !B) && l > 3) roof(c, { w: w + over * 0.3, h: h * 1.3, z0: A ? z0 : z0 + 1.0, z1: B ? z1 : z1 - 1.0, s, front: !B, back: !A, chofa: 1.3, ped: false, lod: 1 }); }); });
    if (!lod) lantern(c, (x0 + x1) / 2, Y + beam * 0.6, 0, 0.55, 0.8);
  });
}
const along = (l, fn) => c0.at((l.ax + l.bx) / 2, 0, (l.az + l.bz) / 2, Math.atan2(-(l.bz - l.az), l.bx - l.ax), 1, fn); let c0 = null;
const place = (l) => { const dx = (l.bx - l.ax) / l.len, dz = (l.bz - l.az) / l.len, mx = (l.ax + l.bx) / 2, mz = (l.az + l.bz) / 2; return (x, z) => [mx + dx * x - dz * z, mz + dz * x + dx * z]; };

// The deck of a new way: glossy marble with a carved edge, railings of marble, steps where it is steep, and a marble arch underneath
function deck(c, l) {
  const L = l.len / 2, W = l.w + 0.42, H = (x) => l.h(clamp((x + L) / l.len, 0, 1)), n = Math.max(6, Math.ceil(l.len / 1.6)), X = (u) => lerp(-L, L, u), strip = (m, z0, z1, dy) => c.add(m, sheet((u, v) => [X(u), H(X(u)) + dy, lerp(z1, z0, v)], n, 1, { up: [0, 1, 0], uv: (u, v) => [u * l.len, lerp(z0, z1, v)] }));
  if (l.steep) { const m = Math.round(Math.abs(l.h(1) - l.h(0)) / 0.2) + Math.round(6 / 0.32); for (let k = 0; k < m; k++) { const x = X((k + 0.5) / m), d = l.len / m; c.add('step', box(d + 0.03, 0.42, 2 * l.w), x, Math.max(H(x - d / 2), H(x + d / 2)) - 0.4, 0); } } else { strip('hallFloor', -W, W, 0); for (const f of S2) { const z = f * (l.w - 0.34); strip('goldPlain', Math.min(z, z + f * 0.05), Math.max(z, z + f * 0.05), 0.012); } }
  const deep = l.thin ? () => 0.55 : (x) => 0.7 + Math.min(3.4, l.len * 0.07) * Math.pow(Math.abs(x) / L, 3) * (l.steep ? 0.4 : 1), under = (x) => H(x) - 0.3 - deep(x); c.add('marble', sheet((u, v) => [X(u), under(X(u)), lerp(-W, W, v)], n, 1, { up: [0, -1, 0], uv: (u, v) => [u * l.len, v * 2 * W] }));
  for (const f of S2) { const side = (m, a, b, o) => c.add(m, sheet((u, v) => [X(u), lerp(a(X(u)), b(X(u)), v), f * (W + o)], n, 1, { up: [0, 0, f], uv: (u, v) => [u * l.len, v * 0.8] })); side('carved', under, (x) => H(x) + 0.04, 0); side('goldPlain', (x) => H(x) - 0.16, (x) => H(x) - 0.08, 0.02); side('goldPlain', (x) => under(x) + 0.06, (x) => under(x) + 0.12, 0.02);
    const k = Math.max(1, Math.round(l.len / 3.4)); for (let i = 0; i < k; i++) { const a = X(i / k), b = X((i + 1) / k); rail(c, a, H(a), f * l.w, b, H(b), f * l.w, { s: 0.86, gap: 9, ends: [0, 0] }); if (!l.thin) c.add('goldPlain', leaf(0.5, 0.9, 0.12, 0, 1), (a + b) / 2, under((a + b) / 2) + 0.06, f * W, f > 0 ? 0 : Math.PI, 1, 0, Math.PI); } }
}
// The railings are solid, so nobody steps through them, and nobody walks into the low end of a bridge from below
function sides(l, L) {
  const f = MAP.frame((l.ax + l.bx) / 2, 0, (l.az + l.bz) / 2, Math.atan2(-(l.bz - l.az), l.bx - l.ax)), n = Math.ceil((l.len - 1.2) / 1.5), at = (k) => -L + 0.6 + ((l.len - 1.2) * k) / n;
  for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1), y = l.h(clamp(((a + b) / 2 + L) / l.len, 0, 1)); for (const s of S2) f.wall(a, b, s * l.w - 0.08, s * l.w + 0.08, y - 2.2, y + 1.4); }
}
export function ways(c) {
  c0 = c; c.simple = false;
  for (const l of [...LINKS, ...COVERS]) { const put = place(l), L = l.len / 2, own = l.h; c.zone = l.far ? 'skyway' : 'way'; c.simple = !!l.far;
    along(l, () => { if (l.deck) { deck(c, l); sides(l, L); } c.wear(GLASS, () => canopy(c, { L: L - (l.cut ?? 0.3), w: l.w, floor: (x) => own(clamp((x + L) / l.len, 0, 1)), solid: (x, z) => { const [a, b] = put(x, z), y = own(clamp((x + L) / l.len, 0, 1)); post(a, b, 0.3, y - 1.5, y + 3.4); }, towers: l.towers, lod: l.far ? 1 : 0, ...l.roof })); }); }
  c.simple = false;
}
// An isle in the sky: rock below, a marble terrace on it with a shrine in the middle, small chedis, and great trees on the grass outside
export function isles(c) {
  const R = rng(6161); c.simple = true;
  ISLES.forEach(([x, y, z, r], i) => { const Q = RIM * r, gates = LINKS.flatMap((l) => [[l.ax, l.ay, l.az], [l.bx, l.by, l.bz]]).filter(([a, b, d]) => Math.abs(Math.hypot(a - x, d - z) - Q) < 3 && Math.abs(b - y) < 1).map(([a, , d]) => Math.atan2(a - x, d - z)), off = (a) => Math.min(9, ...gates.map((g) => Math.abs(((a - g + Math.PI * 5) % TAU) - Math.PI)));
    c.zone = 'isle'; root(c, x, y - 0.9, z, (a) => r * (0.98 + 0.1 * Math.sin(a * 2 + i) + 0.06 * Math.sin(a * 5 + i * 2)), r * 1.45, 90 + i * 3, [54, 20]);
    c.add('grass', whiteCol(loft(circlePoly(r * 1.04, 30), [[0.98, -1.4], [0.93, -0.45], [0.6, -0.35]], { top: true })), x, y, z);
    c.add('marble', loft(circlePoly(Q + 0.7, 40), [[1, -1.2], [1, -0.4]]), x, y, z); c.add('goldPlain', loft(circlePoly(Q + 0.7, 40), [[1.0, -0.42], [1.006, -0.34], [1.0, -0.26]]), x, y, z); c.add('floor', loft(circlePoly(Q + 0.7, 40), [[1.0, -0.26], [1.0, 0]], { top: true, uvTop: 1 }), x, y, z);
    const n = Math.round((TAU * Q) / 3.2); for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU; openRail(c, x + Math.sin(a) * Q, y, z + Math.cos(a) * Q, x + Math.sin(b) * Q, y, z + Math.cos(b) * Q, { gap: 9, lamp: k % 3 ? 0 : 1, ends: [1, 0] }); }
    if (i === YGATE.i) heavenGate(c); else prasat(c, x, y, z, r * 0.44, { ph: 1.3, tiers: 5 }); const spots = Array.from({ length: 24 }, (_, k) => (k / 24) * TAU + 0.1).sort((a, b) => off(b) - off(a)), took = []; for (const a of spots) { if (took.length === 6 || off(a) < 0.4 || took.some((b) => Math.abs(((a - b + Math.PI * 5) % TAU) - Math.PI) < 0.62)) continue; took.push(a); chedi(c, x + Math.sin(a) * Q * 0.8, y, z + Math.cos(a) * Q * 0.8, r * 0.04, r * 0.42); }
    c.wear(SAL, () => { let m = 0; const kinds = [['bloomWhite', 'leaf', 'bloomGold'], ['bloomGold', 'magnolia', 'bloomWhite'], ['leaf', 'bloomGold', 'bloomWhite']][i % 3]; for (let k = 0; k < 40 && m < 5; k++) { const a = R() * TAU, s = [0.21, 0.16, 0.13, 0.1, 0.08][m] * r * (0.9 + 0.25 * R()); if (off(a) < 0.62) continue; const X = x + Math.sin(a) * r * 0.86, Z = z + Math.cos(a) * r * 0.86; c.zone = 'fargrove'; crownTree(c, X, y - 0.5, Z, s, R, kinds[m % 3], { rootR: 1.1, far: true, style: ['giant', 'wide', 'tall'][m % 3], dir: null }); m++; }
      c.zone = 'grove'; for (let k = 0; k < 12; k++) { const a = R() * TAU; if (off(a) < 0.3) continue; flowerBush(c, x + Math.sin(a) * r * 0.86, y - 0.4, z + Math.cos(a) * r * 0.86, 0.7 + R() * 0.7, R, ['leaf', 'bloomWhite', 'pink', 'bloomGold'][Math.floor(R() * 4)]); } }); });
  c.simple = false;
}
