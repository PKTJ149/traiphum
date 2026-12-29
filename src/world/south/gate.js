// The palace hill: grand stairs, white lions, the ruby gate with its pointed gable, and the great hall of the king behind it.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, cutWall, flatPoly, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { crown, stairs, gemStone, sala } from '../thai.js';
import { archPts, archTrim, palaceBody, BODY, urn, lantern, chandelier } from '../palace.js';
import { cliff, bush, whiteCol } from '../grounds.js';
import { gardenTree } from '../trees.js';
import { rng, lerp } from '../../core/util.js';
import { post, wall } from '../../core/map.js';
import { hall, shrine, pavilion, stupa } from '../h1/village.js';
import { interior } from '../h1/city.js';
import { leaf, flower, standard, banner } from './extra.js';
import { F } from '../h1/figures.js';
import { T1, T2, GATE, PAL, STAIRS, TAU } from './layout.js';
import { singha, decal, pearls, drop, lotusLamp, G } from './parts.js';
import { fence, crystalLamp, goldPost, grandPedestal, frame, person } from './front.js';
import { giantLotus } from './court.js';

const RED8 = Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * TAU, q = k % 2 ? 0.93 : 1; return [Math.cos(a) * q, Math.sin(a) * q]; });
const tear = (n = 26) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [Math.sin(a) * (1 - 0.42 * Math.cos(a)) * 0.78, Math.cos(a) * 1.15 + 0.35 * Math.pow(Math.max(0, Math.cos(a)), 6)]; }).reverse();
export function dropJewel(c, mat, x, y, z, s, rot = 0) { c.at(x, y, z, 0, s, () => c.mat(new THREE.Matrix4().makeRotationZ(rot), () => { const d = tear().map(([a, b]) => [a, -b]); c.add(G, loft(d, [[1.3, -0.12], [1.3, 0.1], [1.16, 0.26], [1.06, 0.12]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); c.add(mat, loft(d, [[1.06, 0.08], [1.02, 0.26], [0.78, 0.46], [0.36, 0.6]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); })); }
export const lozenge = (c, m, x, y, z, w, h) => { c.add(G, loft([[-w * 0.7, 0], [0, -h * 0.64], [w * 0.7, 0], [0, h * 0.64]], [[1, 0], [1, 0.1], [0.8, 0.16]]), x, y, z, 0, 1, Math.PI / 2); c.add(m, loft([[-w / 2, 0], [0, -h / 2], [w / 2, 0], [0, h / 2]], [[1, 0.08], [0.5, 0.36]], { top: true }), x, y, z, 0, 1, Math.PI / 2); };
export const round = (cx, a, y0, n = 26) => Array.from({ length: n + 1 }, (_, k) => { const t = Math.PI * (1 - k / n); return [cx + Math.cos(t) * a, y0 + Math.sin(t) * a]; }); // half circle, left to right
export const ogee = (w, h, n = 22) => { const fl = (t) => Math.pow(1 - t, 1.35) + 0.3 * Math.sin(t * Math.PI) * (1 - t * 0.55); return [...Array.from({ length: n + 1 }, (_, k) => [w * fl(k / n), h * (k / n)]), ...Array.from({ length: n }, (_, k) => { const t = 1 - (k + 1) / n; return [-w * fl(t), h * t]; })]; };
export const flames = (c, P, z, w, h, every = 1) => P.forEach(([x, y], k) => { if (!k || k === P.length - 1 || k % every) return; const [p, q] = P[k - 1], [r, s] = P[k + 1], a = Math.atan2(s - q, r - p); c.add(G, leaf(w, h, w * 0.2, 0.1), x, y, z, 0, 1, 0, a); });

export function rubyGate(c) { // opening 13 m wide; about 47 m to the tip
  const a = GATE.a, sp = 9.4, top = 18.4;
  const pier = (x, r, h, H, gems, tiers = 5) => c.at(x, 0, 0, 0, 1, () => {
    c.add('marble', loft(RED8, [[r * 1.42, 0], [r * 1.42, 0.5], [r * 1.26, 0.9], [r * 1.26, 1.3], [r * 1.36, 1.55], [r * 1.36, 1.8]], { top: true })); c.add('goldBig', loft(RED8, [[r, 1.7], [r * 0.95, h]])); for (const y of [1.8, h * 0.36, h * 0.68]) c.add(G, loft(RED8, [[r, y], [r * 1.16, y + 0.16], [r * 1.16, y + 0.42], [r * 1.02, y + 0.6]]));
    c.add('gold', loft(RED8, [[r * 0.95, h - 1.9], [r * 1.14, h - 1.6], [r * 1.02, h - 1.2], [r * 1.42, h - 0.4], [r * 1.46, h + 0.2]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, q * Math.PI / 2, 1, () => { gems.forEach((g, k) => { const y = lerp(h * 0.2, h * 0.86, k / Math.max(1, gems.length - 1)); if (k % 2) dropJewel(c, g, 0, y, r * 0.96, r * 0.34); else lozenge(c, g, 0, y, r * 0.96, r * 0.62, r * 1.02); for (const f of [-1, 1]) { c.add(G, leaf(r * 0.3, r * 0.85, 0.14, 0.05), f * r * 0.5, y - r * 0.1, r * 0.9, 0, [f, 1, 1], 0, -f * 0.25); } }); for (let k = -2; k <= 2; k++) c.add(G, leaf(r * 0.34, r * 0.6, 0.12, 0.18), k * r * 0.3, h - 0.5, r * 1.3 - Math.abs(k) * 0.05); });
    c.at(0, h + 0.2, 0, 0, 1, () => crown(c, r * 1.34, { H, tiers, lod: 0, seg: 14 }));
  });
  for (const s of [-1, 1]) {
    pier(s * (a + 2.7), 2.15, top - 0.6, 15.5, ['gemBlue', 'gemPink', 'gemRed'], 6); pier(s * (a + 11.5), 1.65, 13.4, 12.5, ['gemPink', 'gemBlue'], 5); pier(s * (a + 15.6), 1.1, 9.4, 9.5, ['gemRed'], 4);
    // side arch with its own small gable
    const cx = s * (a + 7.35), o = round(cx, 2.45, 7.4); c.add('goldBig', cutWall([[cx - 3.2, 0.4], [cx + 3.2, 0.4], [cx + 3.2, 11.4], [cx - 3.2, 11.4]], [[...o, [cx + 2.45, 0.41], [cx - 2.45, 0.41]].reverse().reverse()], 2.0)); 
    for (const f of [-1, 1]) c.at(cx, 0, 0, f > 0 ? 0 : Math.PI, 1, () => { const p = round(0, 2.65, 7.4, 16); c.add('gold', tube([[-2.65, 1, 1.0], ...p.map(([x, y]) => [x, y, 1.0]), [2.65, 1, 1.0]], 0.24, 8)); flames(c, p, 1.05, 0.5, 0.85); const g = ogee(3.5, 6.6, 12); c.at(0, 11.2, 0, 0, 1, () => { c.add('gold', cutWall(g, [], f > 0 ? 1.6 : 0.02)); flames(c, g.slice().reverse(), 0.75, 0.6, 1.1); dropJewel(c, 'gemPink', 0, 2.1, 0.8, 0.95); }); });
    c.at(cx, 17.2, 0, 0, 1, () => crown(c, 0.62, { H: 5, tiers: 4, lod: 1 }));
    // sloping scrolls that lead down to the outer pier
    const S = Array.from({ length: 15 }, (_, k) => { const t = k / 14; return [s * lerp(a + 11.8, a + 15.6, t), 14.6 - 6 * Math.pow(t, 0.7) + Math.sin(t * 9) * 0.25]; }); c.add('gold', tube(S.map(([x, y]) => [x, y, 0]), S.map((_, k) => 0.55 - k * 0.02), 9)); flames(c, s > 0 ? S.slice().reverse() : S, 0.05, 0.8, 1.5, 2); c.add('goldBig', cutWall(s > 0 ? [[a + 12.4, 0.4], [a + 15, 0.4], [a + 15, 8.6], [a + 12.4, 11.6]] : [[-a - 15, 0.4], [-a - 12.4, 0.4], [-a - 12.4, 11.6], [-a - 15, 8.6]], [], 1.1));
  }
  // main arch: a wall with a round opening, four golden bands stepping inward, inner columns
  const O = round(0, a, sp, 40); c.add('goldBig', cutWall([[-a - 1, 0.4], [-a, 0.4], [-a, sp], ...O.slice(1, -1), [a, sp], [a, 0.4], [a + 1, 0.4], [a + 1, top], [-a - 1, top]], [], 3.4));
  for (const f of [-1, 1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
    for (const [q, z, t, m] of [[a + 0.15, 1.75, 0.34, G], [a + 0.85, 1.85, 0.3, 'gold'], [a + 1.5, 1.8, 0.26, G]]) c.add(m, tube(round(0, q, sp, 36).map(([x, y]) => [x, y, z]), t, 8)); flames(c, round(0, a + 1.7, sp, 30), 1.85, 0.95, 1.5);
    for (let k = 0; k < 17; k++) { const t = Math.PI * ((k + 0.5) / 17), q = a + 1.18; gemStone(c, ['gemRed', 'gemPink', 'gemBlue'][k % 3], Math.cos(t) * q, sp + Math.sin(t) * q, 1.98, 0.26); }
    for (const s of [-1, 1]) { c.at(s * (a - 0.35), 0, 1.25, 0, 1, () => { c.add('column', lathe([[0.85, 0.4], [0.85, 0.9], [0.58, 1.2], [0.55, sp - 1.2]], 20)); c.add('gold', lathe([[0.7, 0.9], [0.78, 1.05], [0.6, 1.4], [0.72, 1.9], [0.58, 2.3]], 20)); c.add('gold', lathe([[0.56, sp - 2.6], [0.7, sp - 2.4], [0.6, sp - 2], [0.95, sp - 0.5], [0.95, sp]], 20)); for (let q = 0; q < 8; q++) c.at(0, sp - 1.8, 0, q * 0.785, 1, () => c.add(G, leaf(0.5, 1.3, 0.08, 0.25), 0, 0, 0.6)); }); lozenge(c, 'gemPink', s * (a - 0.1), top - 2.3, 1.72, 1.5, 2.0); }
    pearls(c, [-a + 0.2, sp + 0.6, 1.2], [0, sp + a - 0.6, 1.2], 1.6, 34); pearls(c, [0, sp + a - 0.6, 1.2], [a - 0.2, sp + 0.6, 1.2], 1.6, 34); drop(c, 0, sp + a - 0.6, 1.2, 2.4);
  });
  c.add('gold', loft(rectPoly(2 * a + 9.4, 4.2), [[0, top - 0.5], [0.3, top - 0.25], [0.12, top], [0.6, top + 0.6], [0.6, top + 1]], { mode: 'offset', top: true, bottom: true })); for (let k = -14; k <= 14; k++) for (const f of [-1, 1]) c.add(G, leaf(0.75, 1.0, 0.1), k * 0.76, top + 0.1, f * 2.7, f > 0 ? 0 : Math.PI, 1, 0, Math.PI);
  // the tall pointed gable
  const w = a + 4.6, h = 18.5; c.at(0, top + 1, 0, 0, 1, () => {
    c.add('gold', cutWall(ogee(w, h), [], 2.2)); c.add('panelRed', cutWall(ogee(w * 0.84, h * 0.84), [], 2.5), 0, 0.2, 0); c.add('goldBig', cutWall(ogee(w * 0.7, h * 0.72), [], 2.9), 0, 0.2, 0);
    for (const f of [-1, 1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
      const E = ogee(w, h, 17); flames(c, E.slice().reverse(), 0.9, 1.25, 2.7); c.add(G, tube(ogee(w * 0.92, h * 0.92, 20).map(([x, y]) => [x, y + 0.1, 1.2]), 0.2, 6)); c.add(G, tube(ogee(w * 0.71, h * 0.73, 20).map(([x, y]) => [x, y + 0.2, 1.42]), 0.22, 6));
      const I = ogee(w * 0.79, h * 0.8, 11); I.forEach(([x, y], k) => { if (k && k < I.length - 1 && k !== 11) gemStone(c, k % 2 ? 'gemPink' : 'gemBlue', x, y + 0.2, 1.36, 0.27); });
      dropJewel(c, 'gemRed', 0, 6.0, 1.42, 2.55); for (let k = 0; k < 18; k++) { const t = (k / 18) * TAU; c.add(G, leaf(1.0, 2.0, 0.2, 0.1), Math.sin(t) * 2.35, 6.0 + Math.cos(t) * 3.35, 1.4, 0, 1, 0, -t); }
      for (const s of [-1, 1]) { dropJewel(c, 'gemPink', s * 5.3, 2.1, 1.42, 1.1); lozenge(c, 'gemBlue', s * 7.4, 1.35, 1.3, 1.1, 1.6); for (let k = 0; k < 7; k++) c.add(G, leaf(0.8, 2.0 - k * 0.16, 0.16, 0.1), s * (3.3 + k * 0.62), 1.2 + Math.sin(k * 1.5) * 0.5 + (6 - k) * 0.42, 1.44, 0, [s, 1, 1], 0, -s * (0.35 + k * 0.2)); }
      lozenge(c, 'gemPink', 0, 11.7, 1.42, 1.3, 2.1);
    });
    c.at(0, h - 1.2, 0, 0, 1, () => crown(c, 1.35, { H: 10.5, tiers: 5, lod: 0, seg: 12 })); for (const s of [-1, 1]) c.at(s * (w - 0.7), 0, 0, 0, 1, () => crown(c, 1.35, { H: 9.5, tiers: 5, lod: 1, seg: 10 }));
  });
}
const gateSolids = () => { const { a, z, s: k } = GATE; for (const s of [-1, 1]) for (const [x, r] of [[a + 0.35, 1.0], [a + 1.6, 1.5], [a + 2.7, 2.8], [a + 4.2, 1.6], [a + 10.4, 1.4], [a + 11.5, 2.2], [a + 13.4, 1.6], [a + 15.6, 1.6]]) post(s * x * k, z, r * k, T1.y - 2, T1.y + 12); };

export function hillside(c, R) {
  // front: marble retaining walls with niches; sides and back: natural rock
  c.zone = 'shill'; const wallFront = (x0, x1, z, y0, y1) => c.at((x0 + x1) / 2, 0, z, 0, 1, () => { const L = x1 - x0, H = y1 - y0, n = Math.max(1, Math.round(L / 5)); c.add('column', box(L, H, 0.6), 0, y0, -0.3); for (const [y, d] of [[y0, 0.5], [y1 - 1.1, 0.35]]) c.add('marble', loft(rectPoly(L, 0.6), [[d, y], [d, y + 0.5], [d - 0.2, y + 0.8]], { mode: 'offset', top: true }), 0, 0, -0.3); c.add(G, box(L, 0.16, 0.1), 0, y1 - 1.35, 0.05);
    for (let k = 0; k < n; k++) c.at(-L / 2 + ((k + 0.5) * L) / n, y0 + 1.1, 0, 0, 1, () => { const w = L / n - 1.1, h = H - 3.2, A = archPts(0, w, h * 0.62, h, 'cusp'); c.add('panelRed', flatPoly([[w / 2, 0], [-w / 2, 0], ...A].reverse(), 0.03)); archTrim(c, A, 0.5, 0.06, 'gem'); for (const s of [-1, 1]) c.add('gold', box(0.24, h * 0.64, 0.2), s * (w / 2 + 0.06), 0, 0.05); c.at(0, h * 0.4, 0.05, 0, 1, () => { flower(c, 0, 0, 0, Math.min(w, h) * 0.13); for (let q = 0; q < 8; q++) c.add(G, leaf(0.4, h * 0.2, 0.06), Math.sin(q * 0.785) * 0.42, Math.cos(q * 0.785) * 0.42, 0, 0, 1, 0, -q * 0.785); }); }); });
  for (const s of [-1, 1]) { const S = (a, b, ...r) => (s > 0 ? wallFront(a, b, ...r) : wallFront(-b, -a, ...r)); S(8.6, 18, T1.z0, 3.5, T1.y); S(26, 41, T1.z0, 0, T1.y); S(41, T1.w, T1.z0, -4, T1.y); S(8.6, 29, T2.z0, T1.y - 0.4, T2.y); S(37, T2.w, T2.z0, T1.y - 0.4, T2.y); }
  const line = (P) => { const o = []; for (let k = 0; k + 1 < P.length; k++) { const [a, b] = P[k], [d, e] = P[k + 1], n = Math.ceil(Math.hypot(d - a, e - b) / 2); for (let q = 0; q < n; q++) o.push([lerp(a, d, q / n), lerp(b, e, q / n)]); } o.push(P[P.length - 1]); return o; };
  c.wear({ rock: 'rockWild' }, () => { cliff(c, line([[T1.w, T1.z0], [T1.w, T1.z1], [T2.w - 1, T1.z1 - 1]]), -5, T1.y - 1, 71, { bulge: 2.2, flare: 0.3, green: 1.1 }); cliff(c, line([[-T2.w + 1, T1.z1 - 1], [-T1.w, T1.z1], [-T1.w, T1.z0]]), -5, T1.y - 1, 83, { bulge: 2.2, flare: 0.3, green: 1.1 }); cliff(c, line([[T2.w, T2.z0], [T2.w, T2.z1], [-T2.w, T2.z1], [-T2.w, T2.z0]]), -5, T2.y - 1, 97, { bulge: 2.6, flare: 0.34, green: 1.1, max: 320 }); });
  const slab = (T, D) => { c.add('marble', loft(rectPoly(2 * T.w, D), [[0.3, T.y - 1.3], [0.3, T.y - 0.9], [0.1, T.y - 0.7], [0.1, T.y - 0.2], [0.25, T.y - 0.05]], { mode: 'offset' }), 0, 0, (T.z0 + T.z1) / 2); c.add('floor', loft(rectPoly(2 * T.w, D), [[0.25, T.y - 0.05], [0.25, T.y]], { mode: 'offset', top: true }), 0, 0, (T.z0 + T.z1) / 2); }; slab(T1, T1.z0 - T1.z1); slab(T2, T2.z0 - T2.z1);
  for (const [x, w, z0, z1, y0, y1, red] of STAIRS) {
    c.at(x, y0, z0, 0, 1, () => stairs(c, w * 2, y1 - y0, z0 - z1, { cheek: true, lamp: 2 })); for (const s of [-1, 1]) wall(x + s * (w + 0.35) - 0.45, x + s * (w + 0.35) + 0.45, z1, z0 + 0.5, y0 - 1, y1 + 3);
    if (red) { const n = Math.round((y1 - y0) / 0.2), d = (z0 - z1) / n; for (let i = 0; i < n; i++) { c.add('velvet', box(w * 1.3, 0.025, d + 0.02), x, y0 + 0.2 * (i + 1), z0 - d * (i + 0.5)); for (const s of [-1, 1]) c.add(G, box(0.18, 0.035, d + 0.02), x + s * w * 0.65, y0 + 0.2 * (i + 1), z0 - d * (i + 0.5)); if (i) c.add('velvet', box(w * 1.3, 0.2, 0.02), x, y0 + 0.2 * i, z0 - d * i + 0.012); } }
    c.zone = 'statue'; if (z0 === -31 && x === 0) for (const s of [-1, 1]) { c.at(s * 13.6, y0, z0 + 3.2, 0, 1, () => { grandPedestal(c, 3.6, 2.6); c.at(0, 2.6, 0, -s * 0.12, 1.9, () => singha(c)); }); wall(s * 13.6 - 2.2, s * 13.6 + 2.2, z0 + 1, z0 + 5.4, y0 - 1, y0 + 9); } c.zone = 'shill';
  }
  for (const [T, xs, z] of [[T1, [8.7, 18, 26, T1.w - 0.4], T1.z0], [T2, [8.7, 29, 37, T2.w - 0.4], T2.z0]]) for (const s of [-1, 1]) { fence(c, s * xs[0], z - 0.35, s * xs[1], z - 0.35, T.y, { gap: 5, garland: true }); fence(c, s * xs[2], z - 0.35, s * xs[3], z - 0.35, T.y, { gap: 6, garland: true }); }
  for (const s of [-1, 1]) { const zb = s > 0 ? -72 : -76; fence(c, s * (T1.w - 0.4), T1.z0 - 0.4, s * (T1.w - 0.4), zb + 3.5, T1.y, { gap: 5 }); fence(c, s * (T1.w - 0.4), zb - 3.5, s * (T1.w - 0.4), T1.z1 + 0.5, T1.y, { gap: 5 }); fence(c, s * (T1.w - 0.4), T1.z1 + 0.5, s * (T2.w - 0.2), T1.z1 + 0.5, T1.y, { gap: 4 }); fence(c, s * (T2.w - 0.4), T2.z0 - 0.4, s * (T2.w - 0.4), T2.z1 + 0.5, T2.y, { gap: 7 }); wall(s > 0 ? T2.w - 0.6 : -T2.w - 0.6, s > 0 ? T2.w + 0.6 : -T2.w + 0.6, T1.z1 - 2, T1.z1 + 0.5, 0, T1.y + 5); } fence(c, -T2.w + 0.4, T2.z1 + 0.5, T2.w - 0.4, T2.z1 + 0.5, T2.y, { gap: 7 });
}
export function gateTerrace(c, R) {
  c.zone = 'gate'; c.at(0, T1.y, GATE.z, 0, GATE.s, () => rubyGate(c)); gateSolids();
  c.zone = 'sinlay'; decal(c, 'medalSouth', 0, T1.y + 0.016, -69.5, 12, 12); for (const s of [-1, 1]) { decal(c, 'strip', s * 9, T1.y + 0.013, -69.5, 17, 1, Math.PI / 2, [8, 1]); decal(c, 'medal', s * 33, T1.y + 0.016, -70, 7, 7); } c.add('velvet', box(4.2, 0.02, 7.2), 0, T1.y, -54.8);
  for (const s of [-1, 1]) {
    c.zone = 'statue'; c.at(s * 34, T1.y, -56.4, 0, 1, () => { grandPedestal(c, 5, 3); c.at(0, 3, 0, -s * 0.18, 2.5, () => singha(c)); }); wall(s * 34 - 2.9, s * 34 + 2.9, -59.3, -53.5, T1.y - 1, T1.y + 11);
    c.zone = 'shill'; for (const [x, z, h] of [[29.6, -54, 13], [43, -55, 12]]) { standard(c, s * x, T1.y, z, h, 2.8, 0); post(s * x, z, 1.0, T1.y - 1, T1.y + 8); }
    c.at(s * 56, T1.y, -66, 0, 1, () => hall(c, { w: 13, d: 14, cross: true, top: 1.25, lod: 0 })); wall(s * 56 - 7.6, s * 56 + 7.6, -73.8, -57.2, T1.y - 1, T1.y + 14); c.at(s * 54, T1.y, -84.5, 0, 1, () => shrine(c, 6.6)); wall(s * 54 - 4.3, s * 54 + 4.3, -88.8, -80.2, T1.y - 1, T1.y + 14);
    for (const [x, z, k, q] of [[21.5, -84.6, 2.2, 'pink'], [40.6, -79, 2.4, 'pink'], [17, -72, 1.7, 'pink'], [66, -86.4, 2.5, 'leaf']]) planter(c, s * x, T1.y, z, k, R, q);
    for (const [x, z] of [[11.4, -78], [24.5, -70]]) { c.at(s * x, T1.y, z, 0, 1, () => goldPost(c, 0.9, 1.5)); crystalLamp(c, s * x, T1.y + 1.58, z, 1.4); post(s * x, z, 0.8, T1.y - 1, T1.y + 4); }
  }
  c.zone = 'folk'; for (const [x, z, a, m] of [[-4.6, -63.5, 0.1, 'silkRed'], [4.6, -63.5, -0.1, 'silkRed'], [-4.6, -53.8, 0.1, 'silk'], [4.6, -53.8, -0.1, 'silk'], [14, -66, -1.2, 'silkRose'], [-15, -74, 1.4, 'silk'], [-16.4, -74.4, 1.4, 'silkRed'], [30, -66, -2.4, 'silk']]) person(c, x, T1.y, z, a, m, 1.15);
}
export function planter(c, x, y, z, k, R, kind = 'pink') { const z0 = c.zone; c.at(x, y, z, 0, 1, () => { c.add('marble', lathe([[1.95, 0], [1.95, 0.18], [1.75, 0.3], [1.75, 0.58], [1.9, 0.68], [1.9, 0.82], [1.6, 0.82], [1.6, 0.6]], 28)); c.add(G, lathe([[1.77, 0.38], [1.83, 0.44], [1.77, 0.5]], 28)); c.add('grass', whiteCol(loft(circlePoly(1.65, 18), [[1, 0.6], [1, 0.7]], { top: true }))); }); c.zone = 'grove'; gardenTree(c, x, y + 0.62, z, k, R, kind, { rootR: 0.95, style: ['mid', 'wide', 'giant'][Math.floor(R() * 3)] }); for (let q = 0; q < 5; q++) bush(c, x + Math.cos(q * 1.26) * 1.3, y + 0.6, z + Math.sin(q * 1.26) * 1.3, 0.55, R, kind === 'leaf' ? 'pink' : kind); c.zone = z0; post(x, z, 2.05, y - 1, y + 5); }

export function palace(c, R) {
  const { zf, zb, s: K } = PAL, y = T2.y, kz = (zf - zb) / (BODY.Zf - BODY.Zb), Z = (z) => (z - BODY.Zf) * kz + zf, Y = (v) => (v - BODY.P) * K + y; c.zone = 'spal';
  const W = (x0, x1, z0, z1, y0, y1) => wall(x0 * K, x1 * K, Z(z0), Z(z1), Y(y0), Y(y1)), Po = (x, z, r, y0, y1) => post(x * K, Z(z), r * K, Y(y0), Y(y1));
  c.wear({ opal: 'panel' }, () => c.at(0, y - BODY.P * K, zf - BODY.Zf * kz, 0, [K, K, kz], () => palaceBody(c, { wall: W, post: Po, inside: 'palin' })));
  // the king's hall, furnished like the smaller one but at full size
  const sx = K / 0.7, sz = (zf - zb) / 24, fx = (z) => zf + (z - 8) * sz; c.zone = 'palin';
  c.at(0, y, zf - 8 * sz, 0, [sx, sx, sz], () => interior(c, null, { post: (x, z, r, a, b) => post(x * sx, fx(z), r * sx, y + a, y + b * sx), wall: (x0, x1, z0, z1, a, b) => wall(x0 * sx, x1 * sx, fx(z0), fx(z1), y + a, y + b * sx) }, { weapon: 'mace' }));
  // forecourt
  c.zone = 'sinlay'; decal(c, 'medalSouth', 0, y + 0.016, -100.5, 9, 9); for (const s of [-1, 1]) decal(c, 'medal', s * 33, y + 0.016, -102, 6.5, 6.5); decal(c, 'medalSouth', 0, y + 0.016, -177, 13, 13);
  c.zone = 'spal'; for (const s of [-1, 1]) {
    for (const [x, z, w, d, o] of [[56, -106, 11, 11, { cross: true, top: 1.2, lod: 0 }], [55.5, -168, 12, 14, { cross: true, top: 1.3 }]]) { c.at(s * x, y, z, z < -120 ? -s * Math.PI / 2 : 0, 1, () => hall(c, { w, d, ...o })); const p = z < -120 ? d : w, q = z < -120 ? w : d; wall(s * x - p / 2 - (z < -120 ? 2 : 1), s * x + p / 2 + (z < -120 ? 2 : 1), z - q / 2 - 1, z + q / 2 + (z < -120 ? 1 : 2.2), y - 1, y + 14); }
    planter(c, s * 24, y, -98, 1.9, R); planter(c, s * 44, y, -98, 2.2, R); for (const [x, z, k, q] of [[15, -168, 2.6, 'pink'], [27, -173, 3.0, 'pink'], [18, -185, 2.6, 'leaf'], [35, -186, 2.4, 'pink'], [40, -167, 2.2, 'leaf']]) planter(c, s * x, y, z, k, R, q);
    c.at(s * 9.2, y, -98.4, 0, 1, () => goldPost(c, 0.9, 1.5)); crystalLamp(c, s * 9.2, y + 1.58, -98.4, 1.4); post(s * 9.2, -98.4, 0.8, y - 1, y + 4); c.at(s * 9, y, -177, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.4)); post(s * 9, -177, 0.95, y - 1, y + 4);
  }
  c.zone = 'folk'; for (const [x, z, a, m] of [[-5.4, -104.5, 0.2, 'silkRed'], [5.4, -104.5, -0.2, 'silkRed'], [12.4, -100, -1.8, 'silk'], [-20, -106, 1.2, 'silkRose'], [-21.5, -106.3, 1.2, 'silk'], [6, -171, 2.4, 'silk']]) person(c, x, y, z, a, m, 1.15);
}
