// Pieces that belong to Tusita alone: pillars with a crown of golden flames at the foot, balustrades filled with a golden net over cut glass, flame lamps, golden doorways.
import * as THREE from 'three';
import { box, loft, lathe, tube, cutWall, flatPoly, rectPoly, redentPoly, circlePoly, sweepBar, leaf } from '../../core/geo.js';
import { G, S2, TAU, archPts, archGold, each4, entab, lantern, lozenge, roof, skirt, tower, horn } from '../h6/parts.js';
import { lerp } from '../../core/util.js';

// Lamp in the shape of a flame: golden cup, a drop of glowing crystal, golden petals that hold it. About three units high at q = 1
export function flame(c, x, y, z, q = 1, lod = 0) {
  c.at(x, y, z, 0, q, () => { c.add(G, lathe([[0.62, 0], [0.74, 0.08], [0.74, 0.2], [0.4, 0.34], [0.34, 0.5], [0.6, 0.72], [0.74, 0.98], [0.62, 1.08]], lod ? 6 : 12)); c.add('lampWarm', lathe([[0.3, 0.9], [0.66, 1.3], [0.72, 1.62], [0.5, 2.1], [0.22, 2.55], [0.006, 3.1]], lod ? 5 : 8));
    const n = lod ? 4 : 6; for (let k = 0; k < n; k++) c.at(0, 0.86, 0, (k / n) * TAU, 1, () => { c.add(G, leaf(0.5, 0.95, 0.12, 0.16), 0, 0, 0.66); if (!lod) c.add(G, tube([[0, 0.2, 0.62], [0, 0.75, 0.76], [0, 1.25, 0.56], [0, 1.75, 0.25]], [0.05, 0.06, 0.05, 0.012], 4)); }); });
}
// Square post of cut glass between golden bands, a stone on every face
export function pier(c, x, y, z, w, h, { lod = 0, lamp = 0, d = w } = {}) {
  c.at(x, y, z, 0, 1, () => { const P = rectPoly(w, d); c.add('stoneRoyal', loft(P, [[0.2 * w, 0], [0.2 * w, 0.14 * w], [0.05 * w, 0.26 * w], [0, 0.3 * w]], { mode: 'offset' })); c.add('columnRoyal', loft(P, [[0, 0.28 * w], [0, h - 0.4 * w]], { mode: 'offset' })); for (const e of lod ? [] : [0.3 * w, h - 0.62 * w]) c.add(G, loft(P, [[0.01, e], [0.06 * w, e + 0.05 * w], [0.01, e + 0.1 * w]], { mode: 'offset' }));
    c.add('stoneRoyal', loft(P, [[0, h - 0.42 * w], [0.1 * w, h - 0.34 * w], [0.1 * w, h - 0.2 * w], [0.22 * w, h - 0.1 * w], [0.22 * w, h]], { mode: 'offset', top: true })); c.add(G, loft(P, [[0.23 * w, h - 0.09 * w], [0.25 * w, h - 0.05 * w], [0.23 * w, h - 0.01 * w]], { mode: 'offset' }));
    if (h > w * 1.1) each4(c, (k) => lozenge(c, 'gemIceBlue', 0, h * 0.48, (k % 2 ? w : d) / 2, w * 0.17, Math.min(h * 0.2, w * 0.36), 0, 0.6)); if (lamp) flame(c, 0, h, 0, w * 0.62 * lamp, lod); });
}
// Golden lines crossing each other in front of a pane from x0 to x1, y0 to y1
export function net(c, x0, x1, y0, y1, cell, t, z = 0, m = G) {
  const H = y1 - y0, W = x1 - x0, n = Math.max(1, Math.round(W / cell)), dx = W / n; for (const s of S2) for (let k = -Math.ceil(H / dx) - 1; k <= n + Math.ceil(H / dx); k++) { let a = k * dx, b = a + s * H * 0.72, u0 = 0, u1 = 1; const f = (v) => { const u = (v - a) / (b - a); return u; }; const p = Math.min(f(0), f(W)), q = Math.max(f(0), f(W)); u0 = Math.max(0, p); u1 = Math.min(1, q); if (u1 - u0 < 0.04) continue; c.add(m, tube([[x0 + lerp(a, b, u0), y0 + H * u0, z], [x0 + lerp(a, b, u1), y0 + H * u1, z]], t, 3)); }
}
// Balustrade from a to b ([x, y, z]): cut glass under a golden net, a turquoise stone in the middle of every panel, posts that carry a flame
export function fence(c, a, b, { h = 1.35, gap = 6, w = h * 0.5, lamp = 1, lod = 0, ends = [1, 1], tall = 0.35, q = 1 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.1) return; const n = Math.max(1, Math.round(L / gap)), k = (b[1] - a[1]) / L;
  c.at(a[0], a[1], a[2], Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 1, () => {
    c.mat(new THREE.Matrix4().set(1, 0, 0, L / 2, k, 1, 0, (k * L) / 2, 0, 0, 1, 0, 0, 0, 0, 1), () => { c.add('stoneRoyal', box(L, h * 0.2, h * 0.32)); c.add('stoneRoyal', box(L, h * 0.15, h * 0.36), 0, h * 0.86, 0); for (const [y, t, d] of [[0.19, 0.035, 0.36], [0.83, 0.035, 0.4], [1.0, 0.03, 0.3]]) c.add(G, box(L, h * t, h * d), 0, h * y, 0);
      for (let i = 0; i < n; i++) { const l = L / n - w, x = -L / 2 + ((i + 0.5) * L) / n, x0 = x - l / 2, x1 = x + l / 2; if (l < 0.3) continue; c.add('panelRoyal', box(l, h * 0.62, h * 0.09), x, h * 0.22, 0);
        for (const f of lod ? [0] : S2) net(c, x0, x1, h * 0.24, h * 0.82, h * (lod ? 1.2 : 0.62), h * 0.016, f * h * 0.055); const m = lod ? 1 : Math.max(1, 2 * Math.floor(l / (h * 2.6)) + 1); for (let j = 0; j < m; j++) { const X = x + ((j - (m - 1) / 2) * l) / m, big = j === (m - 1) / 2 ? 1 : 0.62; for (const f of [0, 1]) lozenge(c, 'gemIceBlue', X, h * 0.53, f ? -h * 0.05 : h * 0.05, h * 0.15 * big, h * 0.22 * big, f * Math.PI, 0.7); } } });
    for (let i = 0; i <= n; i++) if ((i || ends[0]) && (i < n || ends[1])) { const x = (i / n) * L, on = lamp && i % lamp === 0; pier(c, x, k * x - 0.06, 0, w, h * (on ? 1 + tall : 1.06), { lod, lamp: on ? q : 0 }); } });
}
// The tall pillars: a base of pearl-grey glass, a crown of golden flames, an eight-sided shaft, a golden head with a stone
export function shaft(c, h, r, lod = 0) {
  const O = circlePoly(1, 8), b = r * 1.1, k = r * 3.4; c.add('stoneRoyal', loft(rectPoly(r * 3.1, r * 3.1), [[0, 0], [0, b * 0.5], [-r * 0.16, b * 0.62], [-r * 0.16, b]], { mode: 'offset', top: true })); c.add('goldCarved', loft(O, [[r * 1.36, b], [r * 1.4, b + r * 0.24], [r * 1.12, b + r * 0.4], [r * 1.24, b + r * 0.6], [r * 1.02, b + r * 0.8]]));
  c.add('columnRoyal', loft(O, [[r, b + r * 0.7], [r * 0.9, h - k]])); c.add('goldCarved', loft(O, [[r * 0.92, h - k], [r * 1.1, h - k * 0.95], [r * 0.96, h - k * 0.86], [r * 1.04, h - k * 0.5], [r * 1.42, h - k * 0.16], [r * 1.55, h - k * 0.08], [r * 1.55, h]]));
  const n = lod ? 4 : 8; for (let q = 0; q < n * 1.5; q++) c.at(0, 0, 0, (q / (n * 1.5)) * TAU, 1, () => { const u = q % 3 ? 1 : 1.5; c.add(G, leaf(r * 0.62, r * u, r * 0.07, 0.02), 0, b + r * 0.42, r * 1.16, 0, 1, 0.12); if (!lod) lozenge(c, 'lampCut', 0, b + r * 0.72, r * 1.24, r * 0.1, r * 0.16, 0, 0.6); }); for (let q = 0; q < n; q++) c.at(0, 0, 0, (q / n) * TAU, 1, () => { if (!lod) c.add(G, leaf(r * 0.72, k * 0.6, r * 0.12, r * 0.36), 0, h - k * 0.86, r * 0.94); }); each4(c, () => lozenge(c, 'gemIceBlue', 0, h - k * 0.42, r * 1.2, r * 0.26, r * 0.5, 0, 0.6));
}
// Row of these pillars from a to b ([x, z], outside on the left hand when walking), golden arches between them and a lantern of light in every bay
export function gallery(c, a, b, y, h, n, { r = 1, eh = 2.4, s = 1, lod = 0, ends = [1, 1], lamps = 1, solid = null, beam = true, d = -1.4, q = 1.5, rise = 0.3 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = L / n; c.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => { for (let k = 0; k <= n; k++) if ((k || ends[0]) && (k < n || ends[1])) c.at(-L / 2 + k * w, 0, 0, 0, 1, () => shaft(c, h, r, lod));
    for (let k = 0; k < n; k++) c.at(-L / 2 + (k + 0.5) * w, 0, 0, 0, 1, () => { archGold(c, w - r * 1.7, h - Math.min(h * rise, w * 0.9), h - 0.4 * s, h, { s: s * 0.85, lod, fill: 'spandrel' }); if (lamps && k % lamps === 0) lantern(c, 0, h - 0.2, d, q, h * 0.12, lod); }); if (beam) entab(c, L + r * 2.2, h, eh, r * 2.7, { s, lod }); });
  if (solid) for (let k = 0; k <= n; k++) solid.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), r * 1.6]);
}
// Wall of clear glass behind the pillars with golden pointed doorways, one inside the other. open(k): a doorway you can walk through; the others hold a pane of warm light
export function doorways(c, a, b, y, h, n, { open = () => false, s = 1, lod = 0, solid = null, w = 0.5 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), l = L / n; c.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => { for (let k = 0; k < n; k++) c.at(-L / 2 + (k + 0.5) * l, 0, 0, 0, 1, () => { const g = l * w, H = Math.min(h * 0.72, g * 3.4), A = archPts(0, g, H * 0.66, H), B = archPts(0, g + 1.1 * s, H * 0.68, H + 1.2 * s);
      c.add('wallAmber', cutWall([[-l / 2, 0.02], [-g / 2, 0.02], ...A, [g / 2, 0.02], [l / 2, 0.02], [l / 2, h], [-l / 2, h]], [], 0.3)); for (const [P, t, d] of [[A, 0.34, 0.8], [B, 0.16, 0.6]]) { c.add(G, sweepBar(P, t * s, d * s)); const x = Math.abs(P[0][0]), y1 = P[0][1]; for (const q of S2) c.add(G, box(t * s, y1, d * s), q * x, 0, 0); }
      if (!lod) { const C = archPts(0, g * 0.62, H * 0.5, H * 0.76); c.add(G, sweepBar(C, 0.12 * s, 0.4 * s), 0, 0, -0.5); for (const q of S2) c.add(G, box(0.12 * s, C[0][1], 0.4 * s), q * g * 0.31, 0, -0.5); lozenge(c, 'gemIceBlue', 0, H + 1.9 * s, 0.35, 0.26 * s, 0.5 * s); } c.add(G, leaf(0.9 * s, 1.7 * s, 0.2 * s), 0, H + 1.0 * s, 0.3);
      c.add('glowPane', flatPoly([[-g / 2, 0.05], [g / 2, 0.05], ...A.slice().reverse()], -0.6)); }); });
  if (solid) for (let k = 0; k < n; k++) for (let j = 0; j < 9; j++) { const u = (k + (j + 0.5) / 9) / n, m = Math.abs((j + 0.5) / 9 - 0.5) * 2; if (!open(k) || m > w * 1.02) solid.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.max(0.3, l / 17)]); }
}
// Open pavilion with four gables and a spire, eleven metres between its corner pillars; the floor is at 0 and the tip about 38 metres up
export function pavilion(c, { lod = 0, r = 0.56, lamp = 1 } = {}) {
  const p = 5.6, h = 10.4; each4(c, () => { gallery(c, [-p, p], [p, p], 0, h, 2, { r, eh: 1.5, s: 0.62, ends: [1, 0], q: 1.0, lamps: 9, lod }); c.at(0, h + 1.4, 0, 0, 1, () => { roof(c, { w: 4.7, h: 6.6, z0: 0, z1: 7.7, s: 0.66, chofa: 1.3, inset: 1.1, lod }); roof(c, { w: 5.3, h: 8.4, z0: 0, z1: 6.0, s: 0.66, chofa: 1.3, ped: false, lod: 1 }); }); });
  skirt(c, [-3.4, 3.4, -3.4, 3.4], h + 4.8, [-7.2, 7.2, -7.2, 7.2], h + 1.0, { s: 0.66, horns: 1.2, lod }); c.at(0, h + 7.4, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[3.4, -3], [3.2, 0.4]])); tower(c, [3.2, 2.7, 2.25], 17.5, { h: 2.0, tiers: 6 }); }); if (lamp) lantern(c, 0, h + 1, 0, 1.9, 2.4, lod);
}
// Round pavilion: eight pillars, a tent-shaped roof of silver in two steps with golden ribs and curling corners, a small spire
export function rotunda(c, { lod = 0 } = {}) {
  const R = 7.2, h = 9.6, n = 8, P = circlePoly(1, 8), a0 = Math.PI / 8, at = (k, r) => [Math.sin(a0 + (k / n) * TAU) * r, Math.cos(a0 + (k / n) * TAU) * r]; for (let k = 0; k < n; k++) gallery(c, at(k + 1, R).map((v) => v), at(k, R), 0, h, 1, { r: 0.5, eh: 1.4, s: 0.6, ends: [1, 0], q: 0.9, d: 0, lamps: k % 2 ? 9 : 1, lod, rise: 0.34 });
  const curve = (r0, r1, y0, H) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [r0 + (r1 - r0) * t, y0 + H * Math.pow(t, 1.75)]; }), O = Array.from({ length: 8 }, (_, k) => at(k, 1)); void P;
  for (const [r0, r1, y0, H] of [[10.4, 4.6, h + 0.9, 4.6], [6.4, 1.7, h + 4.9, 6.2]]) { const C = curve(r0, r1, y0, H); c.add('tileRoyal', loft(O, C)); c.add('goldCarved', loft(O, [[r0 - 0.5, y0 - 0.5], [r0 + 0.08, y0 - 0.42], [r0 + 0.08, y0 + 0.05], [r0 - 0.6, y0 + 0.12]])); c.add('panelRoyal', loft(O, [[r0 - 0.6, y0 - 0.4], [r1, y0 + 0.4]]));
    for (let k = 0; k < n; k++) { c.add(G, tube(C.map(([r, y]) => { const [x, z] = at(k, r); return [x, y + 0.1, z]; }), 0.15, 5)); const [x, z] = at(k, r0 - 0.1); horn(c, x, y0 - 0.1, z, a0 + (k / n) * TAU - Math.PI / 2, 0.42 * (r0 / 8), lod); } }
  c.at(0, h + 10.6, 0, 0, 1, () => tower(c, [1.75, 1.4], 11, { h: 1.3, tiers: 5 })); lantern(c, 0, h + 0.6, 0, 1.9, 2.2, lod);
}
