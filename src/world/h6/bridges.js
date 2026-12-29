// The three great bridges over the falling water: a road of glass on a high arch, covered by a roof of glass in the Thai manner. Its roof climbs
// in three steps from both ends to the middle, with a gable at either end and one on each of the four sides in the middle, and there it
// carries a tall spire. On both shores the way goes on for a while between pillars of glass, under a roof of the same kind.
import { box, loft, sheet, sweepBar, rectPoly, redentPoly } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post } from '../../core/map.js';
import { GREAT, SMALL, WALK, BAY, arch } from './layout.js';
import { GLASS_ROOF } from './skins.js';
import { G, S2, each4, lozenge, lantern, pillar, archGold, entab, roof, tower, rail, pier, bigJewel } from './parts.js';

const HEAD = 5.8, r = 0.44, s = 0.5; // height of the pillars over the highest point of their length of roof, their thickness, scale of the ornament
// Two rows of pillars along x at the given places, with arches and a beam. floor: height of the walk at x
export function rows(c, X, w, top, floor, solid, { lamps = true, skip = null, r = 0.44, s = 0.42 } = {}) {
  const a = X[0], b = X[X.length - 1]; for (const f of S2) { X.forEach((x) => { if (skip?.(x)) return; const y = floor(x); c.at(x, y, f * w, 0, 1, () => pillar(c, top - y, r)); solid(x, f * w); }); for (let i = 0; i + 1 < X.length; i++) { const g = X[i + 1] - X[i]; c.at((X[i] + X[i + 1]) / 2, 0, f * w, f > 0 ? 0 : Math.PI, 1, () => archGold(c, g - r * 1.7, top - 1.9, top - 0.25, top, { s })); }
    c.at((a + b) / 2, top, f * w, f > 0 ? 0 : Math.PI, 1, () => c.at(0, 0, 0.45, 0, 1, () => entab(c, b - a + r * 2, 0, 1.15 * (r / 0.44), 0.9 * (r / 0.44), { s, lod: 1, both: true }))); }
  for (const x of [a, b]) c.at(x, top, 0, 0, 1, () => { c.add('stoneRoyal', box(0.6, 0.9, 2 * w), 0, 0.1, 0); c.add(G, box(0.7, 0.16, 2 * w), 0, 0.0, 0); });
  if (lamps) for (let i = 0; i + 1 < X.length; i += 2) lantern(c, (X[i] + X[i + 1]) / 2, top + 0.9, 0, 0.8, 1.5);
}
export const cover = (c, sd, w, y, h, x0, x1, o = {}) => c.at(0, y, 0, (sd * Math.PI) / 2, 1, () => roof(c, { w, h, z0: x0, z1: x1, s, chofa: 1.3, inset: 1.1, ...o }));
function bridge(c, b) {
  const L = b.l, w = b.w - 0.35, n = 34, yd = (x) => arch(b, b.x + x) - b.y, a = L - 5.5, solid = (x, z) => post(b.x + x, b.z + z, r + 0.24, b.y - 2, b.y + 14); c.zone = 'bridge';
  // the road of glass, and in its middle a balcony over the water on either side
  c.add('floorRoyal', sheet((u, v) => { const x = lerp(-L, L, u); return [x, yd(x) + 0.02, lerp(-b.w, b.w, v)]; }, n, 1, { up: [0, 1, 0] })); for (const f of S2) { c.add('floorRoyal', loft(rectPoly(2 * BAY.x + 0.4, BAY.z + 0.3), [[0, b.up - 0.06], [0, b.up + 0.03]], { mode: 'offset', top: true }), 0, 0, f * (b.w + BAY.z / 2)); c.add('stoneRoyal', loft(rectPoly(2 * BAY.x + 0.4, BAY.z + 0.3), [[-1.2, b.up - 1.9], [-0.3, b.up - 1.1], [0, b.up - 0.7], [0, b.up - 0.06]], { mode: 'offset', bottom: true }), 0, 0, f * (b.w + BAY.z / 2)); for (const e of [0.12, 0.7]) c.add(G, loft(rectPoly(2 * BAY.x + 0.4, BAY.z + 0.3), [[0.02, b.up - e - 0.08], [0.1, b.up - e], [0.02, b.up - e + 0.08]], { mode: 'offset' }), 0, 0, f * (b.w + BAY.z / 2)); }
  c.add('stoneRoyal', sheet((u, v) => { const x = lerp(-L, L, u); return [x, yd(x) - 1.0, lerp(-b.w, b.w, v)]; }, n, 1, { up: [0, -1, 0] })); const under = (x) => -2.2 + (b.up - 1.5 + 2.2) * Math.sqrt(Math.max(0, 1 - (x / a) ** 2)), T = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(-L, L, i / n); return [x, yd(x)]; }), A = Array.from({ length: n + 1 }, (_, i) => { const x = -a * Math.cos((i / n) * Math.PI); return [x, under(x)]; });
  for (const f of S2) c.at(0, 0, f * b.w, f > 0 ? 0 : Math.PI, 1, () => { const bar = (P, dy, t, d, m) => c.add(m, sweepBar(P.map(([x, y]) => [x, y + dy]), t, d));
    bar(T, -0.5, 1.0, 0.5, 'stoneRoyal'); bar(T, -0.02, 0.18, 0.9, G); bar(T, -0.5, 0.42, 0.62, 'friezeRoyal'); bar(T, -0.98, 0.16, 0.8, G); bar(A, 0.1, 1.0, 0.9, 'stoneRoyal'); bar(A, -0.42, 0.16, 1.1, G); bar(A, 0.62, 0.14, 1.06, G);
    for (let x = 6.4; x < L - 2; x += 3.1) for (const q of S2) { const y0 = x < a ? under(x) + 0.6 : -2.2, y1 = yd(x) - 1.0; if (y1 - y0 < 0.7) continue; c.add('columnRoyal', box(0.42, y1 - y0, 0.5), q * x, y0, -0.1); if (y1 - y0 > 2.2) { c.at(q * (x + 1.55), 0, 0, 0, 1, () => archGold(c, 2.5, y1 - 1.5, y1 - 0.35, y1, { s: 0.36, lod: 1, fill: null })); lozenge(c, 'gemIceBlue', q * x, (y0 + y1) / 2, 0.2, 0.3, 0.62); } else lozenge(c, 'gemIceBlue', q * x, (y0 + y1) / 2, 0.2, 0.2, 0.34); }
    for (const q of S2) { pier(c, q * a, -3.4, -0.4, 2.4, 3.2, { fin: 0 }); pier(c, q * (L - 0.4), -2.6, -0.7, 2.2, 2.7, { fin: 0 }); } c.at(0, b.up - 1.2, BAY.z + 0.36, 0, 1, () => bigJewel(c, 0.92)); });
  // railings between the pillars
  const P = [L - 0.6, 29.2, 25.2, 21.2, 17.0, 12.8, 9.2, BAY.x], X = [...P.map((x) => -x), ...P.slice().reverse()], o = { h: 1.2, w: 0.5, tall: 0.4, ends: [0, 0], lod: 1, gap: 9, lamp: 0 }; for (const f of S2) { for (let i = 0; i + 1 < X.length; i++) if (X[i + 1] - X[i] < 9) rail(c, [X[i], yd(X[i]), f * w], [X[i + 1], yd(X[i + 1]), f * w], o); const z = f * (b.w + BAY.z - 0.1); rail(c, [-BAY.x, b.up, z], [BAY.x, b.up, z], { ...o, gap: 5, ends: [1, 1], lamp: 1, kind: 'lamp', lod: 0 }); for (const q of S2) rail(c, [q * BAY.x, b.up, f * w], [q * BAY.x, b.up, z], o); }
  for (let i = 0; i <= 170; i++) { const x = lerp(-L, L, i / 170); if (Math.abs(x) > BAY.x) for (const f of S2) post(b.x + x, b.z + f * w, 0.34, b.y - 2, b.y + yd(x) + 2); } for (const f of S2) { for (let i = 0; i <= 24; i++) post(b.x + lerp(-BAY.x, BAY.x, i / 24), b.z + f * (b.w + BAY.z - 0.1), 0.34, b.y - 2, b.y + b.up + 2); for (let i = 0; i <= 6; i++) for (const q of S2) post(b.x + q * BAY.x, b.z + f * lerp(w, b.w + BAY.z, i / 6), 0.34, b.y - 2, b.y + b.up + 2); }
  // three lengths of roof on either side, each higher than the one before
  for (const q of S2) [[[L - 0.6, 29.2, 25.2, 21.2], 6.4], [[21.2, 17.0, 12.8], 6.7], [[12.8, 9.2, BAY.x], 7.0]].forEach(([xs, h], i) => { const e = xs[xs.length - 1], Y = yd(e) + HEAD, V = xs.map((x) => q * x); if (q > 0) V.reverse(); rows(c, V, w, Y, yd, solid, { skip: (x) => Math.abs(Math.abs(x) - e) < 0.1 }); cover(c, q, b.w + 1.1, Y + 1.5, h, e - 1.4, xs[0] + (i ? 1.0 : 2.4), { ped: true }); if (!i) cover(c, q, b.w - 0.2, Y + 1.5 + 2.2, h * 0.9, e - 1.4, xs[0] + 0.6, { ped: false }); });
  // the middle: four gables and the spire
  const Y = b.up + HEAD + 1.7, q0 = BAY.x; for (const x of S2) for (const f of S2) { c.at(x * q0, b.up, f * w, 0, 1, () => pillar(c, Y - b.up, r * 1.25)); solid(x * q0, f * w); c.at(x * q0, b.up, f * (b.w + BAY.z - 0.3), 0, 1, () => pillar(c, Y - b.up, r)); solid(x * q0, f * (b.w + BAY.z - 0.3)); }
  for (const f of S2) c.at(0, Y, f * (b.w + BAY.z - 0.3), f > 0 ? 0 : Math.PI, 1, () => { entab(c, 2 * q0 + 1.4, 0, 1.3, 1.0, { s: 0.5 }); archGold(c, 2 * q0 - 1, -2.6, -0.3, 0, { s: 0.6 }); }); for (const x of S2) c.at(x * q0, Y, 0, (x * Math.PI) / 2, 1, () => { entab(c, 2 * b.w + 2 * BAY.z - 1, 0, 1.3, 1.0, { s: 0.5, lod: 1 }); archGold(c, 2 * w - 1.2, -2.4, -0.3, 0, { s: 0.6 }); });
  each4(c, (q) => { const z1 = q % 2 ? q0 + 3.0 : b.w + BAY.z + 1.4; c.at(0, Y + 1.7, 0, 0, 1, () => { roof(c, { w: q0 + 1.2, h: 7.4, z0: 0, z1, s, chofa: 1.4, inset: 1.2 }); roof(c, { w: q0 + 0.2, h: 10.2, z0: 0, z1: z1 - 1.8, s, chofa: 1.4, ped: false }); }); }); lantern(c, 0, Y + 1, 0, 1.5, 2.2);
  c.at(0, Y + 9.0, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[3.5, -4.2], [3.3, 0.6]])); tower(c, [3.3, 2.8, 2.3], 17, { h: 2.0, tiers: 6 }); });
}
// The covered way on the shore: x0 to x1 on the side sd
function walk(c, b, sd) {
  const w = b.w - 0.35, X = [b.l + 0.8, 39.4, 43.6, 47.8, WALK].map((x) => sd * x), top = 6.4; if (sd < 0) X.reverse(); c.zone = 'walk6'; const m = (sd * (b.l + WALK)) / 2, l = WALK - b.l + 1.4;
  c.add('floorRoyal', box(l, 0.06, 2 * b.w), m, 0.0, 0); for (const f of S2) { c.add(G, box(l, 0.1, 0.16), m, 0.0, f * b.w); }
  rows(c, X, w, top, () => 0, (x, z) => post(b.x + x, b.z + z, r + 0.24, b.y - 2, b.y + 8), {}); cover(c, sd, b.w + 1.0, top + 1.5, 6.2, b.l - 1.0, WALK + 2.0); cover(c, sd, b.w - 0.3, top + 3.4, 5.8, b.l - 0.4, WALK + 0.2, { ped: false });
}
// The bridges over the side streams carry the same roof in a smaller size: two steps to either side, four gables and a golden spire in the middle
function canopy(c, b) {
  const L = b.l, w = b.w - 0.2, yd = (x) => arch(b, b.x + x) - b.y, r = 0.26, s = 0.34, q0 = 3.3, head = 4.0, solid = (x, z) => post(b.x + x, b.z + z, r + 0.2, b.y - 2, b.y + 9), o = { r, s, lamps: false }; c.zone = 'bridge';
  for (const q of S2) [[[L - 0.5, 12.2, 9.0], 4.0], [[9.0, 6.2, q0], 4.3]].forEach(([xs, h], i) => { const e = xs[xs.length - 1], Y = yd(e) + head, V = xs.map((x) => q * x); if (q > 0) V.reverse(); rows(c, V, w, Y, yd, solid, { ...o, skip: (x) => Math.abs(Math.abs(x) - e) < 0.1 }); cover(c, q, b.w + 0.8, Y + 0.9, h, e - 1.0, xs[0] + (i ? 0.7 : 1.7), { s, ped: true }); if (!i) cover(c, q, b.w, Y + 0.9 + 1.4, h * 0.9, e - 1.0, xs[0] + 0.4, { s, ped: false }); lantern(c, q * xs[1], Y + 0.5, 0, 0.62, 1.0); });
  const Y = yd(q0) + head + 1.2; for (const x of S2) for (const f of S2) { c.at(x * q0, yd(q0), f * w, 0, 1, () => pillar(c, Y - yd(q0), r * 1.3)); solid(x * q0, f * w); } for (const f of S2) c.at(0, Y, f * w, f > 0 ? 0 : Math.PI, 1, () => { entab(c, 2 * q0 + 0.9, 0, 0.9, 0.8, { s }); archGold(c, 2 * q0 - 0.8, -1.8, -0.2, 0, { s: 0.42 }); }); for (const x of S2) c.at(x * q0, Y, 0, (x * Math.PI) / 2, 1, () => { entab(c, 2 * w + 0.4, 0, 0.9, 0.8, { s, lod: 1 }); archGold(c, 2 * w - 0.8, -1.7, -0.2, 0, { s: 0.42 }); });
  each4(c, (q) => { const z1 = q % 2 ? q0 + 1.8 : b.w + 1.6; c.at(0, Y + 1.1, 0, 0, 1, () => { roof(c, { w: q0 + 0.9, h: 5.0, z0: 0, z1, s, chofa: 1.3, inset: 0.8 }); roof(c, { w: q0 + 0.1, h: 6.6, z0: 0, z1: z1 - 1.0, s, ped: false }); }); }); lantern(c, 0, Y + 0.5, 0, 0.9, 1.3);
  c.at(0, Y + 6.0, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[2.3, -2.8], [2.1, 0.4]])); tower(c, [2.1, 1.75, 1.45], 11, { h: 1.3, tiers: 5 }); });
}
export function coveredBridges(c) { c.wear(GLASS_ROOF, () => { for (const b of SMALL) c.at(b.x, b.y, b.z, 0, 1, () => canopy(c, b)); }); c.wear(GLASS_ROOF, () => { for (const b of GREAT) c.at(b.x, b.y, b.z, 0, 1, () => { bridge(c, b); for (const s of S2) walk(c, b, s); }); }); }
