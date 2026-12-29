// Pieces the white city uses again and again: terraces, balustrades that follow a curve, nagas, white lotus, pots of blossom.
import { box, loft, lathe, tube, sheet, cutWall, flatPoly, rectPoly, circlePoly } from '../../core/geo.js';
import { petalGeo, archPts, archTrim, decal, pearls } from '../palace.js';
import { bush, whiteCol, pad } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { lerp } from '../../core/util.js';
import { post } from '../../core/map.js';
import { serpent, F } from '../h1/figures.js';
import { leaf, flower } from '../h1/parts.js';
import { G } from '../south/parts.js';
import { fence, person } from '../south/front.js';
import { PAL, TAU, pal } from './layout.js';

export { G };
export const inPal = (c, fn) => c.at(PAL.x, 0, PAL.z, PAL.ry, 1, fn); // draw in the palace's own turned axes
export const palFence = (c, x0, z0, x1, z1, y, o) => fence(c, ...pal(x0, z0), ...pal(x1, z1), y, o);
export const palPerson = (c, x, y, z, a, m, s) => { const [X, Z] = pal(x, z); person(c, X, y, Z, a + PAL.ry, m, s); };

// Paved terrace with a moulded marble edge; base: how deep the wall below it goes
export function slab(c, x0, x1, z0, z1, y, { base = 1.3, floor = true } = {}) {
  const w = x1 - x0, d = Math.abs(z1 - z0), P = rectPoly(w, d), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  c.add('marble', loft(P, [[0.05, y - base], [0.05, y - 1.25], [0.32, y - 1.1], [0.32, y - 0.85], [0.1, y - 0.68], [0.1, y - 0.22], [0.26, y - 0.06]], { mode: 'offset' }), x, 0, z); c.add(G, loft(P, [[0.11, y - 0.5], [0.16, y - 0.45], [0.11, y - 0.4]], { mode: 'offset' }), x, 0, z);
  if (floor) c.add('floor', loft(P, [[0.26, y - 0.06], [0.26, y]], { mode: 'offset', top: true }), x, 0, z);
}
// Marble retaining wall facing +z at height y0..y1, with cusped niches that hold a golden lotus
export function retain(c, x0, x1, z, y0, y1) {
  const L = x1 - x0, H = y1 - y0, n = Math.max(1, Math.round(L / 5.4)); c.at((x0 + x1) / 2, 0, z, 0, 1, () => {
    c.add('column', box(L, H, 0.6), 0, y0, -0.3); for (const [y, d] of [[y0, 0.45], [y1 - 1.0, 0.3]]) c.add('marble', loft(rectPoly(L, 0.6), [[d, y], [d, y + 0.4], [d - 0.2, y + 0.7]], { mode: 'offset', top: true }), 0, 0, -0.3); c.add(G, box(L, 0.12, 0.1), 0, y1 - 1.25, 0.05);
    for (let k = 0; k < n; k++) c.at(-L / 2 + ((k + 0.5) * L) / n, y0 + 0.95, 0, 0, 1, () => { const w = L / n - 1.2, h = H - 2.7; if (h < 1) return; const A = archPts(0, w, h * 0.6, h, 'cusp'); c.add('panelIvory', flatPoly([[w / 2, 0], [-w / 2, 0], ...A].reverse(), 0.03)); archTrim(c, A, 0.42, 0.06, 'gemLake'); for (const s of [-1, 1]) c.add('gold', box(0.18, h * 0.62, 0.16), s * (w / 2 + 0.05), 0, 0.05);
      c.at(0, h * 0.36, 0.06, 0, 1, () => { const q = Math.min(w, h) * 0.3; for (let i = -2; i <= 2; i++) c.add(G, leaf(q * 0.62, q * (1.15 - Math.abs(i) * 0.14), 0.08, 0.04), i * q * 0.16, 0, 0.02 * (3 - Math.abs(i)), 0, 1, 0, -i * 0.42); flower(c, 0, -0.02, 0.06, q * 0.24, 'gemLake'); }); });
  });
}
// Balustrade round a circle or along an arc, left open where a way arrives. gaps: [direction, half angle]
export function ringFence(c, x, z, r, y, gaps, { n = 40, garland = true, lamp = 1, a0 = 0, a1 = TAU, s = 1.5 } = {}) {
  const full = a1 - a0 > TAU - 0.01, open = (t) => gaps.some(([g, w]) => Math.abs((((t - g + Math.PI) % TAU) + TAU) % TAU - Math.PI) < w), at = (a) => [x + Math.sin(a) * r, z + Math.cos(a) * r], st = (a1 - a0) / n; 
  for (let k = 0; k < n; k++) { const a = a0 + k * st, m = a + st / 2; if (open(m)) continue; const last = full ? open(m + st) : k === n - 1 || open(m + st); fence(c, ...at(a), ...at(a + st), y, { gap: 9, garland, lamp, s, ends: [1, last ? 1 : 0], solid: false }); }
  const m = Math.ceil((Math.abs(a1 - a0) * r) / 0.75); for (let k = 0; k <= m; k++) { const a = lerp(a0, a1, k / m); if (!gaps.some(([g, w]) => Math.abs((((a - g + Math.PI) % TAU) + TAU) % TAU - Math.PI) < w - 0.03)) post(...at(a), 0.42, y - 1.2, y + 3); }
}
// White naga lying along a balustrade from its tail (x0, z0) to its head (x1, z1), where it rears up and looks ahead. k: size
export function nagaRail(c, x0, z0, x1, z1, y, k = 1, turn = 0) {
  const L = Math.hypot(x1 - x0, z1 - z0), Q = [[0, 1.9], [1.5, 2.5], [3.3, 1.95], [5.4, 2.9], [7.5, 1.95], [9.3, 2.35], [10.9, 3.3], [12.0, 3.1], [12.9, 3.7], [13.2, 5.0], [12.6, 6.3], [12.2, 7.3], [12.7, 8.3], [13.7, 8.8]], z = c.zone; c.zone = 'naga';
  c.at(x0, y, z0, Math.atan2(-(z1 - z0), x1 - x0), 1, () => { const p = Q.map(([a, b], i) => { const f = i > 6 ? L - (13.4 - a) * k : (a / 13.4) * L; return [Math.min(f, L + 0.4 * k), 1.5 + (b - 1.5) * k, i > 6 ? 0 : 0.18 * Math.sin(i * 1.7) * k]; }), e = p[p.length - 1];
    serpent(c, p, 0.6 * k, 'naga', 1); c.at(e[0] - 0.25 * k, e[1] - 0.1 * k, e[2], Math.PI / 2 + turn, 1.65 * k, () => F.nagaHead(c)); }); c.zone = z;
}
// Open white water lily with a golden heart
export function whiteLotus(c, x, y, z, s, R, stem = 0.4) {
  const A = [1, 0.985, 0.95], B = [0.98, 0.93, 0.9], a = R() * TAU; c.at(x, y + stem, z, a, s, () => { for (const [n, L, t, o] of [[9, 0.66, 1.18, 0], [8, 0.64, 0.8, 0.5], [7, 0.55, 0.46, 0], [5, 0.42, 0.18, 0.5]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.add('petal', petalGeo(0.4, L, t, B, A, 3, 4))); c.add('goldPlain', lathe([[0.02, 0.02], [0.1, 0.14], [0.11, 0.17], [0.004, 0.18]], 9)); });
  if (stem > 0.1) c.add('stem', tube([[x, y - 0.4, z], [x + 0.05, y + stem * 0.5, z], [x, y + stem + 0.02, z]], 0.028 * s + 0.01, 5));
}
export const lily = (c, x, y, z, r, R, s) => { pad(c, x, y + 0.03, z, r, R); if (s) whiteLotus(c, x + r * 0.45, y, z + r * 0.45, s, R, 0.25 + R() * 0.5); };
// Marble lotus bowl on a golden foot, full of white blossom
export function pot(c, x, y, z, k, R, solid = true) {
  const z0 = c.zone; c.at(x, y, z, 0, k, () => { c.add('gold', lathe([[0.62, 0], [0.62, 0.12], [0.36, 0.24], [0.3, 0.4], [0.5, 0.5]], 18)); c.add('marble', lathe([[0.4, 0.5], [0.82, 0.72], [1.02, 1.05], [1.0, 1.3], [1.12, 1.42], [1.12, 1.5], [0.86, 1.5], [0.8, 1.3]], 24)); c.add(G, lathe([[1.1, 1.4], [1.16, 1.46], [1.1, 1.52]], 24)); for (let q = 0; q < 10; q++) c.at(0, 0.56, 0, (q / 10) * TAU, 1, () => { c.add('marble', leaf(0.62, 0.95, 0.1, 0.12), 0, 0, 0.56, 0, 1, 0.5); if (q % 2) c.add(G, leaf(0.2, 0.5, 0.06, 0.06), 0, 0.02, 0.64, 0, 1, 0.5); }); });
  c.zone = 'grove'; for (const [a, b, q] of [[0, 0, 1.0], [0.55, 0.2, 0.72], [-0.5, 0.3, 0.7], [0.05, -0.55, 0.72]]) bush(c, x + a * k, y + 1.45 * k + q * 0.1, z + b * k, q * k, R, 'pink'); c.zone = z0; if (solid) post(x, z, 0.95 * k, y - 1, y + 4);
}
// Tree in a bed of its own, for places nobody can reach
export const wildTree = (c, x, y, z, k, R, kind = R() < 0.62 ? 'pink' : 'leaf') => { const z0 = c.zone; c.zone = 'grove'; gardenTree(c, x, y, z, k, R, kind, { rootR: 1, far: true, style: ['mid', 'wide', 'giant', 'lean', 'tall'][Math.floor(R() * 5)] }); c.zone = z0; };
export { decal, pearls, flower, leaf, whiteCol, cutWall, circlePoly };
