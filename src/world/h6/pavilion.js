// The two great pavilions of glass in the corners of the royal court: eight sides, two storeys, a stair that winds round a crystal of light,
// eight gables and a golden spire. Each storey is joined to the storey of the same height in both palaces beside it, by a gallery of two floors.
// Drawn in units of the palace, origin in the middle of the pavilion on the ground of the summit. Side k looks towards (sin, cos) of k * 45 degrees:
// 0 the gallery to the side palace, 6 the gallery to the great palace, 7 the stair down to the court (seen in the right one, the left one is its mirror image)
import { box, loft, lathe, tube, sheet, flatPoly, rectPoly, redentPoly } from '../../core/geo.js';
import { lerp } from '../../core/util.js';
import { post } from '../../core/map.js';
import { K, TOP, PAL, GZ, GW, XC, OCT, DIAG } from './layout.js';
import { G, S2, TAU, lozenge, horn, lantern, pillar, archGold, entab, row, roof, tower, pier, rail, dropFinial } from './parts.js';

const { F1, F } = PAL, T8 = Math.tan(Math.PI / 8), H1 = 11.2, E1 = 1.3, H2 = 11.2, E2 = 1.7, RH = 0.74;
const { r: R, p: P, hole, a: IN, b: OUT, from, turn, land } = OCT, END = from + turn;
export const DECK = { h: H1, e: E1, under: F1 + H1 + E1 };                  // the lower storey of the galleries has the same height
const sides = (c, fn) => { for (let k = 0; k < 8; k++) c.at(0, 0, 0, (k * Math.PI) / 4, 1, () => fn(k)); };
const ring = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], edge8 = (a, r) => { const q = ((a % (TAU / 8)) + TAU / 8 + TAU / 16) % (TAU / 8) - TAU / 16; return r / Math.cos(q); }; // edge8: how far it is to the wall of an octagon in this direction

// A balustrade of clear glass along any curve
function glassRail(c, pts, every = 4) {
  const up = (h) => pts.map(([x, y, z]) => [x, y + h, z]), n = pts.length - 1, at = (u) => { const i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i; return pts[i].map((v, j) => lerp(v, pts[i + 1][j], t)); };
  c.add('railPane', sheet((u, v) => { const p = at(u); return [p[0], p[1] + lerp(0.12, 0.86, v) * RH, p[2]]; }, n, 1, {})); c.add('stoneRoyal', tube(up(0.06), 0.11, 4)); c.add(G, tube(up(0.15), 0.035, 4)); c.add('stoneRoyal', tube(up(RH * 0.9), 0.09, 5)); c.add(G, tube(up(RH), 0.05, 5));
  pts.forEach(([x, y, z], i) => { if (i % every && i < n) { c.add('railRoyal', lathe([[0.05, 0.12], [0.025, 0.26], [0.055, 0.4], [0.025, 0.54], [0.05, 0.64]], 5), x, y, z); return; } c.add('stoneRoyal', lathe([[0.17, 0], [0.13, 0.12], [0.11, 0.62], [0.17, 0.8], [0.15, 0.94]], 6), x, y, z); c.add(G, lathe([[0.18, 0.78], [0.2, 0.86], [0.12, 0.96], [0.16, 1.06], [0.004, 1.5]], 6), x, y, z); });
}
// ---------- plinth, floors and the open storeys
function storeys(c) {
  const wide = 2 * R * T8; c.zone = 'court6'; sides(c, (k) => {
    c.at(0, 0, R, 0, 1, () => { // the plinth: diamond panels between square posts
      c.add('stoneRoyal', box(wide, F1 - 0.05, 1), 0, 0, -0.5); for (const [Y, t, d] of [[0, 0.5, 0.5], [1.3, 0.2, 0.36], [F1 - 1.4, 0.28, 0.46], [F1 - 0.5, 0.24, 0.6]]) c.add(G, box(wide + 0.2, t, d), 0, Y, 0.06); c.add('friezeRoyal', box(wide, 0.66, 0.3), 0, 0.56, 0.03); c.add('friezeRoyal', box(wide, 0.56, 0.32), 0, F1 - 1.1, 0.05); c.add('stoneRoyal', box(wide + 0.4, 0.32, 0.9), 0, F1 - 0.3, 0.1);
      if (k !== 7) for (const x of S2) c.at(x * 3.05, 0, 0.02, 0, 1, () => { c.add('panelRoyal', flatPoly([[-2.3, 1.65], [2.3, 1.65], [2.3, F1 - 1.6], [-2.3, F1 - 1.6]], 0.02)); lozenge(c, 'gemIceBlue', 0, F1 / 2 + 0.05, 0.02, 0.95, 1.5); }); if (k !== 7) pier(c, 0, 0, 0.05, 1.3, F1 + 0.1, { fin: 0 }); });
    c.at(0, 0, 0, Math.PI / 8, 1, () => { pier(c, 0, 0, R / Math.cos(Math.PI / 8) - 0.2, 2.2, F1 + RH + 0.5, { fin: 0.7 }); pier(c, 0, F, R / Math.cos(Math.PI / 8) - 0.55, 1.2, RH + 0.5, { fin: 0.75 }); });
    // both balustrades, open where a gallery or the stair arrives
    const l = (R - 0.35) * T8 - 0.8, z = R - 0.35, o = { h: RH, gap: 5.5, w: 0.5, lamp: 0, ends: [0, 0] }; for (const [y, gap] of [[F1, k === 7 ? DIAG.w : k % 6 ? 0 : GW], [F, k % 6 ? 0 : GW]]) if (gap) for (const s of S2) rail(c, [s > 0 ? gap : -l, y, z], [s > 0 ? l : -gap, y, z], { ...o, ends: s > 0 ? [1, 0] : [0, 1] }); else rail(c, [-l, y, z], [l, y, z], o);
    // two storeys of golden arches between pillars of glass; panes with golden bars fill the upper part of every opening that is not a way through
    const w = P * T8, gate = (k % 6 === 0); for (const [y, h, e, s] of [[F1, H1, E1, 0.72], [F, H2, E2, 0.86]]) { row(c, [-w, P], [w, P], y, h, 1, { r: 0.72, s, eh: e, lamps: 1, lampZ: -1.8, lampS: 1.3, ends: [1, 0] });
      for (const x of S2) c.at(x * (w - 1.75), y, P - 0.2, 0, 1, () => pillar(c, h - 2.9, 0.34)); if (!gate && !(k === 7 && y === F1)) c.at(0, y, P - 0.45, 0, 1, () => { const g = w - 1.75, y0 = h * 0.6; c.add('veilRoyal', flatPoly([[-g, y0], [g, y0], [g, h - 0.4], [-g, h - 0.4]], 0)); c.add(G, box(2 * g, 0.16, 0.2), 0, y0, 0); for (let i = -2; i <= 2; i++) c.add(G, box(0.1, h * 0.4 - 0.5, 0.14), (i * g) / 2.5, y0, 0); }); }
    // the beam that carries the balcony, and its ceiling
    c.at(0, 0, R + 0.1, 0, 1, () => entab(c, wide + 0.3, DECK.under - 0.1, F - DECK.under + 0.02, 1.3, { s: 0.8 })); for (const x of S2) c.at(x * (w - 0.2), DECK.under - 1.4, P + 0.7, 0, 1, () => { c.add(G, tube([[0, -1.6, 0], [0, -0.4, 0.5], [0, 0.9, 1.7], [0, 1.4, 2.0]], [0.1, 0.22, 0.2, 0.06], 5)); });
  });
  const O = Array.from({ length: 8 }, (_, k) => { const a = TAU / 16 + (k * TAU) / 8, q = R / Math.cos(Math.PI / 8); return [Math.sin(a) * q, Math.cos(a) * q]; }).reverse(); c.add('floorRoyal', loft(O, [[1, F1 - 0.05], [1, F1 + 0.004]], { top: true }));
  const slab = (m, y, dir, r0, r1, a0 = 0, a1 = TAU, n = 64) => c.add(m, sheet((u, v) => { const a = lerp(a0, a1, u); return ring(a, v ? r1(a) : r0, y); }, n, 1, { up: [0, dir, 0] })); // the upper floor is open in the middle, except for the landing of the stair
  slab('floorRoyal', F, 1, hole, (a) => edge8(a, R)); slab('panelRoyal', DECK.under - 0.07, -1, hole, (a) => edge8(a, R)); slab('floorRoyal', F, 1, IN - 0.1, () => hole, END, END + land, 8); slab('panelRoyal', F - 0.9, -1, IN - 0.1, () => hole, END, END + land, 8);
  for (const [r0, r1, y, a0, a1] of [[hole, hole, 0, END + land - TAU, END], [IN - 0.1, IN - 0.1, 1, END, END + land]]) c.add('friezeRoyal', sheet((u, v) => ring(lerp(a0, a1, u), r0, lerp(y ? F - 0.9 : DECK.under, F, v)), 48, 1, {})), [0.02, 0.5, 0.98].forEach((v) => c.add(G, tube(Array.from({ length: 49 }, (_, i) => ring(lerp(a0, a1, i / 48), r1 - 0.04, lerp(y ? F - 0.9 : DECK.under, F, v))), 0.09, 4)));
  for (const r of [10.6, 12.2]) for (const y of [F1, F]) c.add(G, sheet((u, v) => ring(u * TAU, r + v * 0.12, y + 0.02), 64, 1, { up: [0, 1, 0] })); // golden rings in both floors
  for (let k = 0; k < 8; k++) { const a = TAU / 16 + (k * TAU) / 8, [x, , z] = ring(a, OCT.inner, 0); c.at(x, 0, z, a, 1, () => { c.at(0, F1, 0, 0, 1, () => pillar(c, DECK.under - F1, 0.46)); c.at(0, F, 0, 0, 1, () => pillar(c, H2 + E2 + 1.6, 0.46)); }); } // eight slender pillars carry the edge of the opening and the dome
  c.at(0, F + H2 + E2 + 1.4, 0, 0, 1, () => sides(c, () => { const l = OCT.inner * Math.cos(Math.PI / 8), w = l * T8; c.at(0, 0, l, 0, 1, () => { archGold(c, 2 * w - 0.9, -2.6, -0.4, 0, { s: 0.62 }); entab(c, 2 * w + 0.6, -0.1, 1.0, 0.8, { s: 0.5, lod: 1, both: true }); }); }));
}
// ---------- the stair: one turn round the crystal of light, up to the landing that looks towards the great palace
export const helix = (t) => lerp(F1, F, t);
function spiral(c) {
  c.zone = 'court6'; const n = 56, A = (t) => lerp(from, END, t), low = 0.22; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = helix(t1), y0 = helix(t0); c.add('stoneRoyal', sheet((u, v) => ring(A(lerp(t0, t1, v)), lerp(IN, OUT, u), y), 1, 1, { up: [0, 1, 0] })); c.add('riserRoyal', sheet((u, v) => ring(A(t0), lerp(IN, OUT, u), lerp(y0 - 0.02, y, v)), 1, 1, {})); c.add(G, tube([ring(A(t0), IN, y - 0.03), ring(A(t0), OUT, y - 0.03)], 0.035, 3)); }
  const N = 72, curve = (r, dy) => Array.from({ length: N + 1 }, (_, i) => ring(A(i / N), r, helix(i / N) + dy)), belly = (u) => Math.max(F1, helix(u) - 0.85);
  c.add('panelRoyal', sheet((u, v) => ring(A(u), lerp(IN, OUT, v), belly(u)), N, 1, { up: [0, -1, 0] }));
  for (const r of [IN - 0.06, OUT + 0.06]) { c.add('stoneRoyal', sheet((u, v) => ring(A(u), r, lerp(u < low ? F1 : belly(u), helix(u) + 0.3, v)), N * 2, 1, {})); c.add(G, tube(curve(r, 0.3), 0.085, 5)); c.add(G, tube(Array.from({ length: N + 1 }, (_, i) => ring(A(i / N), r, belly(i / N))), 0.085, 5)); c.add('friezeRoyal', tube(curve(r, -0.24), 0.16, 4)); glassRail(c, Array.from({ length: 61 }, (_, i) => ring(A(i / 60), r, helix(i / 60) + 0.28)), 5); }
  c.add('stoneRoyal', sheet((u, v) => ring(A(low), lerp(IN, OUT, u), lerp(F1, belly(low), v)), 1, 1, {})); for (const r of [IN, OUT]) { const [x, , z] = ring(from - 0.05, r, 0); c.at(x, F1, z, from, 1, () => { pier(c, 0, 0, 0, 0.62, 1.5, { fin: 0 }); dropFinial(c, 0, 1.5, 0, 0.66); }); }
  const arc = (r, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => ring(lerp(a0, a1, i / m), r, F)); glassRail(c, arc(hole + 0.15, END + land - TAU, END - 0.02, 60), 5); glassRail(c, arc(IN, END, END + land, 5), 5); glassRail(c, Array.from({ length: 5 }, (_, i) => ring(END + land, lerp(IN, hole + 0.15, i / 4), F)), 4);
}
// The crystal of light: it grows out of a lotus of glass and gold and reaches through the opening to meet the crown of lamps that hangs from the dome
function heart(c) {
  c.zone = 'court6'; c.at(0, F1, 0, 0, 1, () => { c.add('stoneRoyal', lathe([[4.5, 0], [4.5, 0.4], [4.1, 0.6], [4.1, 1.0], [4.4, 1.2], [3.9, 1.35], [0, 1.35]], 32)); for (const [r, y] of [[4.52, 0.4], [4.44, 1.2]]) c.add(G, lathe([[r - 0.05, y - 0.08], [r + 0.06, y], [r - 0.05, y + 0.08]], 32));
    for (const [n, r, h, o, m] of [[18, 3.5, 2.3, 0.7, 'lampCut'], [14, 2.6, 2.9, 0.5, 'goldInner'], [10, 1.8, 3.4, 0.3, 'lampCut']]) for (let k = 0; k < n; k++) c.at(0, 1.2, 0, (k / n) * TAU, 1, () => c.add(m, petal8(r * 0.46, h, o), 0, 0, r));
    const shard = (r, h) => lathe([[r * 0.7, 0], [r, h * 0.3], [r * 0.86, h * 0.7], [0.01, h]], 6); c.add('lampCut', shard(1.05, 13.5), 0, 1.4, 0); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3; c.add('lampCut', shard(0.55, k % 2 ? 6.4 : 8.6), Math.sin(a) * 1.15, 1.4, Math.cos(a) * 1.15, a, 1, 0.13); } for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; c.add('lampRoyal', shard(0.24, 3.4), Math.sin(a) * 2.0, 1.3, Math.cos(a) * 2.0, a, 1, 0.2); } });
  c.at(0, F + 9.6, 0, 0, 1, () => { c.add(G, box(0.14, 13, 0.14), 0, -0.4, 0); for (const [r, y, n] of [[4.2, -1.6, 18], [3.2, 0.2, 14], [2.2, 2.0, 10], [1.3, 3.6, 7]]) { c.add(G, lathe([[r, y], [r + 0.2, y + 0.16], [r, y + 0.34], [r - 0.1, y + 0.16], [r, y]], 36)); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; c.add(G, tube([[Math.sin(a) * r, y + 0.2, Math.cos(a) * r], [Math.sin(a) * r * 0.5, y + 1.5, Math.cos(a) * r * 0.5], [0, y + 2.0, 0]], 0.05, 4)); }
    for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => { c.add('lampRoyal', lathe([[0.02, 0.2], [0.24, 0.6], [0.14, 1.0], [0.01, 1.5]], 6), 0, y + 0.1, r + 0.1); c.add('lampCut', lathe([[0.01, -1.6], [0.22, -0.9], [0.04, 0]], 6), 0, y, r + 0.05); }); } c.add('lampCut', lathe([[0.01, -6.4], [0.75, -4.8], [0.3, -2.6]], 8)); c.add(G, lathe([[0.34, -2.7], [0.6, -2.2], [0.2, -1.6]], 10)); });
}
const petal8 = (w, h, out) => sheet((u, v) => { const q = Math.sin(Math.PI * Math.pow(v, 0.7)) * w * 0.5 + 0.001, x = (u - 0.5) * 2; return [x * q, h * v * (1 - 0.18 * v), out * Math.sin(v * 2.2) * h * 0.45 - Math.abs(x) * q * 0.3]; }, 4, 6, {});
// ---------- roofs: three steps of glass, eight gables, windows of light between them, and the spire
function eave(c, low, y0, high, y1, s) { // low, high: half the width of the octagon at the foot and at the top
  sides(c, () => { const Q = (u, v) => { const r = lerp(high, low, v); return [(2 * u - 1) * r * T8, lerp(y0, y1, Math.pow(1 - v, 1.35)), r]; }, L = 2 * low * T8; c.add('tileRoyal', sheet(Q, 1, 6, { up: [0, 1, 0] })); c.add(G, box(2 * high * T8 + 0.3, 0.4 * s, 0.4 * s), 0, y1 - 0.1, high);
    c.at(0, y0, low, 0, 1, () => { c.add(G, box(L + 0.3 * s, 0.5 * s, 0.5 * s), 0, -0.2 * s, 0); c.add('friezeRoyal', box(L, 0.6 * s, 0.24 * s), 0, -0.8 * s, -0.06 * s); c.add(G, box(L, 0.2 * s, 0.4 * s), 0, -0.98 * s, -0.04 * s); const n = Math.round(L / (1.05 * s)); for (let k = 0; k <= n; k++) c.add(G, flame(0.6 * s, 0.75 * s), -L / 2 + (k * L) / n, -0.9 * s, 0.1 * s, 0, 1, 0, Math.PI); });
    c.add(G, tube([0, 0.33, 0.66, 1].map((v) => { const p = Q(1, v); return [p[0], p[1] + 0.12 * s, p[2]]; }), 0.28 * s, 5)); const a = Math.PI / 8, q = low / Math.cos(a); horn(c, Math.sin(a) * q, y0 + 0.1 * s, Math.cos(a) * q, a - Math.PI / 2, 0.95 * s); });
}
const flame = (w, h) => flatPoly([[-w / 2, 0], [w / 2, 0], [0, h]], 0);
function drum(c, r, y0, y1, n, s) { c.at(0, 0, 0, 0, 1, () => sides(c, () => { const w = r * T8, h = y1 - y0; c.at(0, y0, r, 0, 1, () => { c.add('wallRoyal', box(2 * w, h, 0.3), 0, 0, -0.15); for (let i = 0; i < n; i++) c.at(((i + 0.5) / n - 0.5) * 2 * w, 0, 0.05, 0, 1, () => { const g = (2 * w) / n; archGold(c, g - 0.4 * s, h * 0.52, h * 0.86, h, { s: 0.5 * s, lod: 1, fill: 'friezeRoyal' }); c.add(i % 2 ? 'panelRoyal' : 'lampRoyal', flatPoly([[-g * 0.26, h * 0.12], [g * 0.26, h * 0.12], [g * 0.26, h * 0.52], [0, h * 0.74], [-g * 0.26, h * 0.52]], 0.04)); }); for (let i = 0; i <= n; i++) c.at((i / n - 0.5) * 2 * w, 0, 0.1, 0, 1, () => pillar(c, h, 0.24 * s, 1)); }); })); }
function roofs(c) {
  c.zone = 'court6'; const Y = F + H2 + E2; eave(c, 17.6, Y + 0.3, 11.6, Y + 6.2, 0.9); drum(c, 11.4, Y + 5.8, Y + 11.4, 3, 1.1); eave(c, 13.8, Y + 11.6, 8.4, Y + 16.4, 0.8); drum(c, 8.2, Y + 16.0, Y + 20.4, 2, 1); eave(c, 10.2, Y + 20.6, 6.0, Y + 24.2, 0.68);
  sides(c, (k) => { const big = k % 2 === 0; c.at(0, Y + 1.0, 0, 0, 1, () => { roof(c, big ? { w: 5.9, h: 9.6, z0: 9, z1: 19.8, s: 0.84, chofa: 1.4 } : { w: 4.7, h: 6.4, z0: 10, z1: 18.4, s: 0.66, chofa: 1.25 }); if (big) roof(c, { w: 4.9, h: 11.8, z0: 8, z1: 17.4, s: 0.84, ped: false, chofa: 1.4 }); }); if (big) c.at(0, Y + 12.0, 0, 0, 1, () => { roof(c, { w: 4.3, h: 7.4, z0: 5, z1: 15.2, s: 0.7, chofa: 1.4 }); }); });
  c.at(0, Y + 24.6, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[5.7, -3], [5.5, 0.6]])); tower(c, [5.5, 4.6, 3.8], 28, { h: 3.0, tiers: 6 }); });
  // the dome inside: cut diamond between golden ribs
  const y0 = F + H2 + 0.6, p = (a, t) => ring(a, 13 * Math.cos(t * 1.45), y0 + 11 * Math.sin(t * 1.45)); c.add('panelRoyal', sheet((u, v) => p(u * TAU, v), 48, 10, { up: [0, -1, 0] })); for (let k = 0; k < 16; k++) c.add(G, tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = p((k / 16) * TAU, i / 8); return [x * 0.99, y - 0.06, z * 0.99]; }), k % 2 ? 0.07 : 0.13, 4)); for (const t of [0.3, 0.6, 0.86]) c.add(G, tube(Array.from({ length: 49 }, (_, i) => { const [x, y, z] = p((i / 48) * TAU, t); return [x * 0.99, y - 0.05, z * 0.99]; }), 0.1, 4));
  for (let k = 0; k < 16; k++) for (const [t, q] of [[0.45, 0.5], [0.73, 0.36]]) { const [x, y, z] = p(((k + 0.5) / 16) * TAU, t); c.at(x * 0.97, y - 0.15, z * 0.97, ((k + 0.5) / 16) * TAU + Math.PI, 1, () => lozenge(c, 'lampCut', 0, 0, 0, q, q * 1.7)); }
}
// ---------- the stair to the court
function descent(c) { const { w, l } = DIAG, n = 30, dz = l / n, dy = F1 / n; c.zone = 'court6'; c.at(0, 0, 0, -Math.PI / 4, 1, () => { for (let k = 0; k < n; k++) { const z = R + l - (k + 1) * dz, y = (k + 1) * dy; c.add('riserRoyal', box(2 * w, y, dz), 0, 0, z + dz / 2); if (k % 2) c.add(G, box(2 * w, 0.05, 0.06), 0, y - 0.05, z + dz + 0.01); }
  for (const s of S2) { const x = s * (w + 0.35); c.add('stoneRoyal', sheet((u, v) => [x + s * 0.35, lerp(0, F1 * u, v), R + l * (1 - u)], 8, 1, {})); c.add('stoneRoyal', sheet((u, v) => [x + (v - 0.5) * 0.7, F1 * u + 0.02, R + l * (1 - u)], 1, 1, { up: [0, 1, 0] })); c.add(G, tube([[x + s * 0.36, 0.05, R + l], [x + s * 0.36, F1 - 0.05, R]], 0.14, 4)); rail(c, [x, 0, R + l], [x, F1, R], { h: RH, gap: 5.5, w: 0.5, lamp: 0 }); pier(c, x, 0, R + l + 0.6, 1.5, 3.0, { fin: 1 }); pier(c, x, F1, R - 0.3, 0.9, 1.5, { fin: 0.9 }); }
  for (const s of S2) for (let i = 1; i < 4; i++) { const h = (F1 * i) / 4; c.at(s * (w + 0.72), h * 0.5, R + l * (1 - i / 4), (s * Math.PI) / 2, 1, () => lozenge(c, 'gemIceBlue', 0, 0, 0, 0.34 + 0.08 * i, 0.4 + 0.26 * i)); } }); }

export function pavilion(c) { storeys(c); spiral(c); heart(c); roofs(c); descent(c); }

// What blocks the way, for both pavilions
export function pavilionSolids() {
  const solid = (x, z, r, y0, y1) => { for (const s of S2) post(s * (XC + x) * K, (GZ + z) * K, r * K, TOP + y0 * K, TOP + y1 * K); }, on = (k, x, z) => { const a = (k * Math.PI) / 4; return [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)]; };
  for (let k = 0; k < 8; k++) { const l = (R - 0.4) * T8, n = Math.ceil((2 * l) / 0.42); for (let i = 0; i <= n; i++) { const x = lerp(-l, l, i / n), q = Math.abs(x), [X, Z] = on(k, x, R - 0.4); solid(X, Z, 0.45, -2, F1 - 0.5); if (!(k % 6 === 0 && q < GW - 0.3) && !(k === 7 && q < DIAG.w)) solid(X, Z, 0.45, F1 - 0.6, F1 + 3); if (!(k % 6 === 0 && q < GW - 0.3)) solid(X, Z, 0.45, F - 0.6, F + 3); }
    const w = P * T8; for (const y of [F1, F]) { solid(...on(k, w, P), 1.2, y - 1, y + 8); for (const s of S2) solid(...on(k, s * (w - 1.75), P - 0.2), 0.55, y - 1, y + 6); const a = TAU / 16 + (k * TAU) / 8; solid(Math.sin(a) * OCT.inner, Math.cos(a) * OCT.inner, 0.78, y - 1, y + 7); } }
  for (let i = 0; i <= 60; i++) for (const s of S2) { const t = i / 60; solid(...on(7, s * (DIAG.w + 0.35), R + DIAG.l * (1 - t)), 0.42, -1, F1 * t + 2.5); } for (const s of S2) solid(...on(7, s * (DIAG.w + 0.35), R + DIAG.l + 0.6), 1.0, -1, 4);
  solid(0, 0, 4.7, F1 - 1, F1 + 14); const curl = (r, a, q, y0, y1) => solid(Math.sin(a) * r, Math.cos(a) * r, q, y0, y1); for (let i = 0; i <= 110; i++) { const t = i / 110, y = helix(t); for (const r of [IN - 0.15, OUT + 0.15]) curl(r, lerp(from, END, t), 0.34, y - F1 < 3.2 ? F1 - 1 : y - 0.6, y + 2.5); }
  for (let i = 0; i <= 8; i++) curl(lerp(IN, OUT, i / 8), lerp(from, END, 0.21), 0.3, F1 - 1, F1 + 2.4); for (let i = 0; i <= 130; i++) curl(hole + 0.25, lerp(END + land - TAU, END, i / 130), 0.3, F - 0.6, F + 3); for (let i = 0; i <= 8; i++) { curl(IN - 0.15, lerp(END, END + land, i / 8), 0.34, F - 0.6, F + 3); curl(lerp(IN, hole, i / 8), END + land, 0.34, F - 0.6, F + 3); }
}
