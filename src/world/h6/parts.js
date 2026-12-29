// Pieces of the royal palace: golden pillars and arches, jewelled roofs with curling finials, balustrades with drop-shaped jewels.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, sweepBar, cutWall, flatPoly, rectPoly, redentPoly, circlePoly, leaf } from '../../core/geo.js';
import { crown } from '../thai.js';
import { archPts as arch0 } from '../palace.js';
import { lerp } from '../../core/util.js';

export const G = 'goldPlain', S2 = [-1, 1], TAU = Math.PI * 2;
export const archPts = (x, w, y0, y1) => arch0(x, w, y0, y1, 'point');
export const each4 = (c, fn) => { for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => fn(q)); };
// The same outline moved sideways by d: positive is to the left when walking along it
const shift = (P, d) => P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d]; });

// ---------- jewels
export function lozenge(c, m, x, y, z, w, h, ry = 0, d = 1) { // cut stone standing upright in a golden frame, facing +z
  c.at(x, y, z, ry, 1, () => { const P = (k) => [[0, h * k], [-w * k, 0], [0, -h * k], [w * k, 0]]; c.add(G, loft(P(1.22), [[1, 0], [1, 0.12 * w * d], [0.92, 0.24 * w * d], [0.8, 0.14 * w * d]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); c.add(m, loft(P(1), [[1, 0.1 * w * d], [0.96, 0.3 * w * d], [0.42, 0.62 * w * d]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); });
}
// Curling golden finial, the sign of all royal roofs: swings out, rises, sways back and ends in a thin flame. Grows along +x, five units high at q = 1
export function horn(c, x, y, z, ry, q = 1, lod = 0) {
  c.at(x, y, z, ry, q, () => {
    c.add(G, tube(lod ? [[-0.5, -0.1, 0], [0.9, 0.25, 0], [1.35, 1.5, 0], [0.75, 3.0, 0], [1.25, 5.0, 0]] : [[-0.6, -0.15, 0], [0.35, -0.05, 0], [1.05, 0.4, 0], [1.36, 1.1, 0], [1.2, 1.9, 0], [0.82, 2.7, 0], [0.7, 3.5, 0], [0.95, 4.25, 0], [1.4, 5.0, 0]], lod ? [0.4, 0.5, 0.42, 0.24, 0.01] : [0.4, 0.5, 0.55, 0.48, 0.38, 0.29, 0.2, 0.12, 0.012], lod ? 4 : 7, 0.7));
    if (!lod) for (const [a, b, s, r] of [[1.62, 0.8, 1.1, -0.9], [1.5, 1.7, 0.85, -0.55], [0.55, 2.0, 0.8, 0.9], [0.45, 3.0, 0.7, 0.55], [0.2, 0.35, 0.8, 0.4]]) c.add(G, leaf(0.62 * s, 1.2 * s, 0.2), a - (r < 0 ? 0.55 : -0.15), b - 0.25, 0, 0, 1, 0, r);
  });
}
const DROP = [[0.02, -0.62], [0.3, -0.34], [0.46, 0.02], [0.42, 0.34], [0.24, 0.72], [0.1, 1.04], [0.006, 1.4]];
export function dropFinial(c, x, y, z, q = 1, lod = 0) { // golden cup and flame that holds a blue-white jewel
  c.at(x, y, z, 0, q, () => {
    c.add(G, lathe([[0.42, 0], [0.66, 0.08], [0.66, 0.2], [0.34, 0.32], [0.28, 0.5], [0.5, 0.66], [0.62, 0.86], [0.5, 1.0]], lod ? 6 : 12)); c.add('lampCut', lathe(DROP.slice(0, 5).map(([a, b]) => [a * 1.0, b + 1.5]), 6));
    for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k / 4) * TAU + 0.4, 1, () => c.add(G, tube([[0, 0.95, 0.4], [0, 1.35, 0.56], [0, 1.85, 0.46], [0, 2.4, 0.16], [0, 3.1, 0.01]], [0.1, 0.12, 0.11, 0.1, 0.03], lod ? 3 : 5))); c.add(G, lathe([[0.18, 2.3], [0.2, 2.5], [0.09, 2.9], [0.004, 3.6]], lod ? 4 : 8));
  });
}
export function cutLamp(c, x, y, z, q = 1) { // large cut crystal in a golden cup: the lamps along the road and the bridges
  c.at(x, y, z, 0, q, () => { c.add(G, lathe([[0.3, 0], [0.52, 0.06], [0.52, 0.16], [0.24, 0.28], [0.2, 0.44], [0.46, 0.62], [0.56, 0.8], [0.44, 0.92]], 12)); for (let k = 0; k < 6; k++) c.at(0, 0.7, 0, (k / 6) * TAU, 1, () => c.add(G, leaf(0.34, 0.5, 0.06, 0.1), 0, 0, 0.46)); c.add('lampCut', lathe([[0.02, 0.62], [0.56, 1.36], [0.5, 1.62], [0.004, 2.5]], 6), 0, 0, 0); c.add('lampCut', lathe([[0.0, 1.62], [0.36, 1.68], [0.004, 2.46]], 6), 0, 0, 0, 0.5); });
}
// The large framed diamond that crowns every bridge
export function bigJewel(c, q) { c.at(0, 0, 0, 0, q, () => { lozenge(c, 'panelRoyal', 0, 0.6, 0, 1.25, 2.1); lozenge(c, 'gemIceBlue', 0, 0.6, 0.55, 0.62, 1.1); for (const s of S2) { c.add(G, tube([[s * 1.5, 0.6, 0.1], [s * 2.3, 0.9, 0.1], [s * 2.9, 0.3, 0.1], [s * 2.4, -0.2, 0.1]], [0.2, 0.16, 0.1, 0.03], 5)); for (let k = 0; k < 4; k++) c.add(G, leaf(0.7, 1.3 - k * 0.14, 0.2), s * (0.5 + k * 0.3), 2.2 - k * 0.55, 0.1, 0, 1, 0, -s * (0.35 + k * 0.25)); } c.add(G, leaf(0.9, 2.0, 0.24), 0, 2.4, 0.1); c.add(G, leaf(0.7, 1.4, 0.2), 0, -1.7, 0.1, 0, 1, 0, Math.PI); }); }
// Lantern on a chain: golden cage with a light in it. y: where the chain is fixed, drop: its length
export function lantern(c, x, y, z, q = 1, drop = 1.4, lod = 0) {
  c.at(x, y, z, 0, 1, () => { c.add(G, box(0.05 * q, drop, 0.05 * q), 0, -drop, 0); c.at(0, -drop, 0, 0, q, () => { c.add(G, lathe([[0.02, 0.36], [0.14, 0.1], [0.46, -0.1], [0.52, -0.2], [0.3, -0.24]], lod ? 6 : 10)); c.add('lampRoyal', lathe([[0.3, -0.24], [0.42, -0.6], [0.2, -1.15], [0.02, -1.35]], 6)); c.add(G, lathe([[0.2, -1.1], [0.24, -1.2], [0.06, -1.4], [0.09, -1.6], [0.004, -2.0]], lod ? 4 : 8)); if (!lod) for (let k = 0; k < 6; k++) c.at(0, 0, 0, (k / 6) * TAU, 1, () => c.add(G, tube([[0, -0.2, 0.5], [0, -0.62, 0.47], [0, -1.18, 0.22]], 0.035, 3))); }); });
}

// ---------- pillars and arches
export function pillar(c, h, r, lod = 0) { // golden foot, clear shaft, golden flaring head
  const O = circlePoly(1, 8), b = Math.min(h * 0.13, r * 2.6), k = Math.min(h * 0.14, r * 2.8);
  c.add(G, loft(rectPoly(r * 3.5, r * 3.5), [[0, 0], [0, b * 0.22], [-r * 0.2, b * 0.3], [-r * 0.2, b * 0.46]], { mode: 'offset', top: true })); c.add('goldCarved', loft(O, [[r * 1.42, b * 0.46], [r * 1.42, b * 0.66], [r * 1.14, b * 0.82], [r * 1.28, b * 0.92], [r * 1.04, b]]));
  c.add('columnRoyal', loft(O, [[r, b * 0.95], [r * 0.9, h - k]])); if (!lod) c.add(G, loft(O, [[r * 0.98, h * 0.7], [r * 1.05, h * 0.708], [r * 0.98, h * 0.716]]));
  c.add('goldCarved', loft(O, [[r * 0.92, h - k], [r * 1.12, h - k * 0.94], [r * 0.98, h - k * 0.84], [r * 1.1, h - k * 0.5], [r * 1.5, h - k * 0.14], [r * 1.6, h]])); if (lod) return;
  for (let q = 0; q < 8; q++) c.at(0, h - k * 0.86, 0, (q / 8) * TAU, 1, () => c.add(G, leaf(r * 0.72, k * 0.72, r * 0.12, r * 0.42), 0, 0, r * 0.94));
}
// The golden arch between two pillars, standing on their heads: a cusped line, a finer one inside, a drop in the point. w: clear width
const cusped = (w, y0, y1, n = 7) => { const a = w / 2, P = []; for (let k = -n; k <= n; k++) { const t = Math.abs(k) / n, x = (k / n) * a, lob = 0.11 * (y1 - y0) * Math.abs(Math.sin(t * Math.PI * 2)); P.push([x, lerp(y1, y0, Math.pow(t, 1.5)) - (k && t < 1 ? lob : 0)]); } return P; };
export function archGold(c, w, y0, y1, top, { s = 1, fill = 'friezeRoyal', lod = 0, d = 0.5 } = {}) {
  const A = cusped(w, y0, y1, lod ? 4 : 7), r = A.slice().reverse(); if (fill) c.add(fill, cutWall([[-w / 2, y0], ...A, [w / 2, y0], [w / 2, top], [-w / 2, top]].filter((p, i, L) => !i || p[0] !== L[i - 1][0] || p[1] !== L[i - 1][1]), [], d * 0.5 * s));
  c.add(G, sweepBar(r, 0.24 * s, d * s)); if (!lod) c.add(G, sweepBar(shift(A, -0.42 * s).filter(([x]) => Math.abs(x) < w / 2 - 0.1), 0.1 * s, 0.24 * s));
  c.add(G, leaf(0.7 * s, 1.3 * s, 0.16 * s), 0, y1 - 0.1 * s, d * 0.3 * s); if (!lod) { c.add(G, lathe([[0.03, 0], [0.13, -0.24], [0.05, -0.4], [0.17, -0.66], [0.004, -1.15]].map(([a, b]) => [a * s, b * s]), 6), 0, y1, 0); }
}
// Golden beam with a band of diamonds, along x; z is its front face. Hanging points below, small flames on top
export function entab(c, L, y, h, d, { s = 1, lod = 0, both = false } = {}) {
  const band = (m, e, y0, t, l = 0) => c.add(m, box(L + l * s, h * t, d + 2 * e * s), 0, y + h * y0, -d / 2); band('stoneRoyal', 0.25, -0.025, 0.1); band('stoneRoyal', -0.02, 0.03, 0.94); /* glass underneath: gold that looks down turns brown */ band(G, 0.24, 0, 0.16, 0.3); band('friezeRoyal', 0.13, 0.2, 0.34, 0.1); band(G, 0.38, 0.54, 0.1, 0.5); band('stoneRoyal', 0.48, 0.64, 0.2, 0.7); band(G, 0.66, 0.84, 0.16, 1.0);
  for (const [on, f] of [[true, 1], [both, -1]]) if (on) c.at(0, y, f > 0 ? 0 : -d, f > 0 ? 0 : Math.PI, 1, () => {
    const n = Math.max(1, Math.round(L / (lod ? 2.4 * s : 1.05 * s))); for (let k = 0; k <= n; k++) { const x = -L / 2 + (k * L) / n; c.add(G, leaf(0.62 * s, 0.8 * s, 0.08 * s, 0, 1), x, 0.04 * h, 0.2 * s, 0, 1, 0, Math.PI); if (!lod && k % 4 === 2) lozenge(c, 'gemIceBlue', x, h * 0.37, 0.12 * s, 0.24 * s, 0.32 * s); } });
}
// A row of pillars from a to b ([x, z], outside on the left hand when walking), with arches and beam. n: number of bays; lamps: a lantern in every so many bays
export function row(c, a, b, y, h, n, { r = 0.7, eh = 2.4, lod = 0, lamps = 0, ends = [1, 1], fill = 'friezeRoyal', s = 1, beam = true, solid = null, lampZ = -2.4, lampS = 1.4, veil = 0 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = L / n; c.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1, () => {
    for (let k = 0; k <= n; k++) if ((k || ends[0]) && (k < n || ends[1])) c.at(-L / 2 + k * w, 0, 0, 0, 1, () => pillar(c, h, r, lod));
    for (let k = 0; k < n; k++) c.at(-L / 2 + (k + 0.5) * w, 0, 0, 0, 1, () => { archGold(c, w - r * 1.6, h - Math.min(h * 0.27, w * 0.75), h - 0.35 * s, h, { s: s * 0.8, lod, fill }); if (lamps && k % lamps === 0) lantern(c, 0, h, lampZ, lampS, h * 0.26, lod); if (veil) { c.add('veilRoyal', flatPoly([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], veil)); } });
    if (beam) entab(c, L + r * 2, h, eh, r * 2.6, { s, lod }); });
  if (solid) for (let k = 0; k <= n; k++) solid.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), r * 1.75, y, y + h * 0.6]);
}

// ---------- roofs
const sag = (t, h, cv) => h * (1 - t) * (1 - cv * t);
// One length of roof, its ridge along z from z0 to z1, eaves at y = 0. w: half width, h: height of the ridge. The ends that are seen carry
// jewelled bargeboards between two golden edges, a row of flames, curling finials and a golden field with a diamond
export function roof(c, { w, h, z0, z1, cv = 0.52, s = 1, front = true, back = false, ped = true, lod = 0, stone = 'gemIceBlue', chofa = 1, inset = 1.4, hang = 1, tile = 'tileRoyal' }) {
  const L = z1 - z0, mid = (z0 + z1) / 2, nv = 6, P = (n) => Array.from({ length: n + 1 }, (_, k) => [w * (k / n), sag(k / n, h, cv)]), len = Math.hypot(w, h);
  for (const sd of S2) { c.add(tile, sheet((u, v) => [sd * w * v, sag(v, h, cv), lerp(z0, z1, u)], 1, nv, { up: [0, 1, 0] })); c.add(tile, sheet((u, v) => [sd * w * v, sag(v, h, cv) - 0.3 * s, lerp(z0, z1, u)], 1, 3, { up: [0, -1, 0] }));
    c.add(G, box(0.5 * s, 0.55 * s, L), sd * w, -0.42 * s, mid); c.add('stoneRoyal', box(0.36 * s, 0.5 * s, L), sd * (w - 0.3 * s), -0.86 * s, mid); c.add(G, box(0.5 * s, 0.2 * s, L), sd * (w - 0.25 * s), -1.02 * s, mid);
    if (!lod) { const n = Math.floor(L / (1.0 * s)); for (let k = 0; k <= n; k++) c.add(G, leaf(0.6 * s, 0.7 * s, 0.07 * s, 0, 1), sd * (w + 0.22 * s), -0.3 * s, z0 + ((k + 0.5) / (n + 1)) * L, (sd * Math.PI) / 2, 1, 0, Math.PI); const m = Math.floor(L / (4.2 * s)); for (let k = 0; k < m; k++) c.add(G, leaf(0.8 * s, 1.2 * s, 0.14 * s), sd * w, 0.1 * s, z0 + ((k + 0.5) / m) * L, Math.PI / 2); } }
  c.add(G, box(0.62 * s, 0.7 * s, L), 0, h - 0.2 * s, mid); c.add('friezeRoyal', box(0.4 * s, 0.5 * s, L), 0, h + 0.5 * s, mid); c.add(G, box(0.56 * s, 0.2 * s, L), 0, h + 1.0 * s, mid);
  for (const [on, z, f] of [[front, z1, 1], [back, z0, -1]]) if (on) c.at(0, 0, z, f > 0 ? 0 : Math.PI, 1, () => {
    for (const sd of S2) { const B = P(lod ? 5 : 9).map(([x, y]) => [sd * x, y]), D = (d) => shift(B, sd * d), bar = (d, t, dd, m) => c.add(m, sweepBar(sd > 0 ? D(d).reverse() : D(d), t * s, dd * s));
      bar(-0.35 * s, 0.4, 1.0, G); bar(0.05 * s, 0.95, 0.66, 'friezeRoyal'); bar(1.0 * s, 0.36, 1.1, G); if (!lod) bar(0.42 * s, 0.14, 0.8, G);
      const n = Math.max(4, Math.round(len / ((lod ? 1.9 : 1.05) * s))); for (let k = 1; k < n; k++) { const t = k / n, a = Math.atan2(sag(t + 0.02, h, cv) - sag(t, h, cv), 0.02 * w), q = D(1.25 * s), i = t * (q.length - 1), j = Math.min(q.length - 2, Math.floor(i)), e = i - j; c.add(G, leaf(0.72 * s, 1.35 * s, 0.14 * s), lerp(q[j][0], q[j + 1][0], e), lerp(q[j][1], q[j + 1][1], e), 0, 0, sd > 0 ? 1 : [-1, 1, 1], 0, sd * a * 0.7); }
      if (hang) horn(c, sd * w, 0.1 * s, 0, sd > 0 ? 0 : Math.PI, 0.98 * s * hang, lod); }
    if (chofa) c.at(0, h + 0.7 * s, -0.1 * s, -Math.PI / 2, 1, () => horn(c, 0, 0, 0, 0, 1.12 * s * chofa, lod));
    if (ped) { const Q = P(7).map(([x, y]) => [x * 0.985, y * 0.985]), O = [...Q.slice().reverse().map(([x, y]) => [-x, y]), ...Q.slice(1)]; c.add('panelRoyal', flatPoly(O, -inset * s)); c.add('goldCarved', flatPoly(O, -inset * s - 0.05, -1)); field(c, w, h, cv, -inset * s, s, stone, lod); }
  });
}
// What is carved into the gable field: a tall diamond in a flame, scrolls and smaller stones to both sides
function field(c, w, h, cv, z, s, stone, lod) {
  const r = Math.min(w * 0.13, h * 0.13), y = h * 0.34; lozenge(c, stone, 0, y, z, r, r * 1.75); c.at(0, y, z, 0, 1, () => { for (const [k, t] of [[1.75, 0.13], [2.3, 0.08]]) { const D = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU, q = Math.sin(a); return [q * r * k * (1 - 0.32 * Math.cos(a)), Math.cos(a) * r * k * 1.45 + r * 0.25 * k * Math.pow(Math.max(0, Math.cos(a)), 5)]; }); c.add(G, tube(D.map(([a, b]) => [a, b, 0.1 * s]), r * t, lod ? 3 : 5)); if (lod) break; } });
  // flames of gold climb the whole field and leave the crystal showing between them
  const top = (x) => sag(Math.min(1, Math.abs(x) / w), h, cv), e = (lod ? 1.7 : 1.12) * s, rows = Math.floor((h * 0.86) / e); for (let j = 0; j < rows; j++) { const yy = 0.9 * s + j * e; for (let k = 0; ; k++) { const x = (k + (j % 2) * 0.5) * e * 0.92; if (top(x) < yy + e * 1.25 || x > w) break; for (const q of x ? S2 : [1]) { const dx = q * x, dy = yy - y; if (Math.abs(dx) / (r * 1.9) + Math.abs(dy + r * 0.2) / (r * 3.1) < 1) continue; c.add(G, leaf(e * 0.62, e * 1.3, e * 0.16, e * 0.06), dx, yy, z + 0.02, 0, 1, 0, -q * (x ? 0.55 : 0)); if (!lod && (j + k) % 3 === 0) c.add('lampCut', lathe([[0.004, -0.2 * s], [0.17 * s, 0], [0.004, 0.24 * s]], 4), dx + q * e * 0.4, yy + e * 0.36, z + 0.12 * s); } } }
  if (lod) return; for (const q of S2) { for (const [a, b, k] of [[0.33, 0.06, 1], [0.54, 0.03, 0.72]]) { const x = q * w * a, yy = h * b + 0.5 * s, R = r * 1.35 * k; c.add('goldCarved', tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10, g = t * 5.0 - 0.6; return [x + q * R * (1 - 0.72 * t) * Math.sin(g), yy + R * (0.9 - (1 - 0.72 * t) * Math.cos(g)), z + 0.22 * s]; }), R * 0.13, 4)); lozenge(c, 'gemIceBlue', x, yy + R * 0.9, z + 0.1 * s, r * 0.26 * k, r * 0.4 * k); } }
  const m = Math.floor(w / (0.55 * s)); for (let k = -m; k <= m; k++) c.add(G, leaf(0.6 * s, 0.75 * s, 0.08 * s, 0, 1), (k / m) * w * 0.94, -0.1 * s, z + 0.2 * s, 0, 1, 0, Math.PI); c.add(G, box(2 * w * 0.98, 0.5 * s, 0.5 * s), 0, -0.3 * s, z + 0.1 * s); c.add('friezeRoyal', box(2 * w * 0.96, 0.62 * s, 0.3 * s), 0, 0.2 * s, z + 0.08 * s); c.add(G, box(2 * w * 0.9, 0.18 * s, 0.4 * s), 0, 0.82 * s, z + 0.1 * s);
}
// Lean-to roof between two rectangles [x0, x1, z0, z1]; sides: 0 front, 1 right, 2 back, 3 left
const corners = ([x0, x1, z0, z1]) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
export function skirt(c, r0, y0, r1, y1, { sides = [0, 1, 2, 3], s = 1, lod = 0, horns = 1 } = {}) {
  const I = corners(r0), O = corners(r1), f = (v) => lerp(y1, y0, Math.pow(1 - v, 1.35)); for (const q of sides) {
    const a = I[q], b = I[(q + 1) % 4], d = O[q], e = O[(q + 1) % 4], Q = (u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], e[0], u), v), f(v), lerp(lerp(a[1], b[1], u), lerp(d[1], e[1], u), v)], L = Math.hypot(e[0] - d[0], e[1] - d[1]), ry = Math.atan2(-(e[1] - d[1]), e[0] - d[0]);
    c.add('tileRoyal', sheet(Q, 1, 6, { up: [0, 1, 0] })); c.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ry, 1, () => c.add(G, box(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.4 * s, 0.4 * s), 0, -0.1, 0));
    c.at((d[0] + e[0]) / 2, y1, (d[1] + e[1]) / 2, ry, 1, () => { c.add(G, box(L + 0.4 * s, 0.5 * s, 0.5 * s), 0, -0.2 * s, 0); c.add('friezeRoyal', box(L, 0.6 * s, 0.24 * s), 0, -0.8 * s, -0.06 * s); c.add(G, box(L, 0.2 * s, 0.4 * s), 0, -0.98 * s, -0.04 * s); const n = Math.round(L / ((lod ? 2.2 : 1.05) * s)); for (let k = 0; k <= n; k++) c.add(G, leaf(0.6 * s, 0.75 * s, 0.08 * s, 0, 1), -L / 2 + (k * L) / n, -0.9 * s, 0.1 * s, 0, 1, 0, Math.PI); const m = Math.floor(L / (5 * s)); for (let k = 1; k < m; k++) c.add(G, leaf(0.8 * s, 1.2 * s, 0.14 * s), -L / 2 + (k * L) / m, 0.2 * s, 0); });
    const hip = (u) => c.add(G, tube([0, 0.33, 0.66, 1].map((v) => { const p = Q(u, v); return [p[0], p[1] + 0.12 * s, p[2]]; }), 0.3 * s, 5)); hip(0); if (!sides.includes((q + 1) % 4)) hip(1);
    if (horns) for (const [u, p, w] of [[0, O[q], I[q]], [1, O[(q + 1) % 4], I[(q + 1) % 4]]]) if (!u || !sides.includes((q + 1) % 4)) horn(c, p[0], y1 + 0.1 * s, p[1], Math.atan2(-(p[1] - w[1]), p[0] - w[0]), 0.9 * s * horns, lod);
  }
}
// The agreed slender spire on a tiered crystal drum with a small gable on every side
export function mondop(c, r, H, { drum = r * 0.9, lod = 0, tiers = 6, gables = true } = {}) {
  const P = redentPoly(1); c.add('wallRoyal', loft(P, [[r * 0.98, -0.6 * r], [r * 0.92, drum]])); c.add(G, loft(P, [[r * 1.02, -0.02 * r], [r * 1.12, 0.06 * r], [r * 1.12, 0.14 * r], [r * 1.0, 0.2 * r]])); c.add('friezeRoyal', loft(P, [[r * 0.96, drum * 0.74], [r * 1.0, drum * 0.92]])); c.add(G, loft(P, [[r * 1.0, drum * 0.9], [r * 1.14, drum * 0.96], [r * 1.14, drum * 1.03], [r * 0.8, drum * 1.06]]));
  each4(c, () => { for (const x of [-0.3, 0.3]) c.at(x * r, r * 0.2, r * 0.95, 0, 1, () => { archGold(c, r * 0.5, drum * 0.36, drum * 0.62, drum * 0.7, { s: r * 0.08, lod: 1, fill: null }); c.add('lampRoyal', flatPoly([[-r * 0.1, 0.05 * r], [r * 0.1, 0.05 * r], [r * 0.1, drum * 0.3], [0, drum * 0.46], [-r * 0.1, drum * 0.3]], 0.02)); });
    if (gables) c.at(0, drum * 0.98, 0, 0, 1, () => roof(c, { w: r * 0.72, h: r * 0.98, z0: 0, z1: r * 1.24, s: r * 0.12, lod: 1, cv: 0.5, inset: 0.8 }));
    for (const x of S2) horn(c, x * r * 0.94, drum * 1.02, r * 0.94, x > 0 ? -Math.PI / 4 : -Math.PI * 0.75, r * 0.17, 1); });
  c.at(0, drum * 1.02, 0, 0, 1, () => c.wear({ gold: 'panelRoyal', coffer: 'wallRoyal' }, () => crown(c, r * 0.98, { H, tiers, lod, seg: lod ? 8 : 16 }))); const B = r * 0.98 * 0.222, h1 = H * 0.17; c.add('goldRoyal', loft(P, [[B * 1.02, h1 * 0.08], [B * 0.92, h1 * 0.2], [B * 0.77, h1 * 0.4], [B * 0.63, h1 * 0.62], [B * 0.54, h1 * 0.84]]), 0, drum * 1.02 + H * 0.35, 0);
}

// The great spires: crystal storeys one above the other, each with small windows of light and curling corners, then the slender crown
export function tower(c, R, H, { h = R[0] * 0.55, tiers = 6 } = {}) {
  const P = redentPoly(1); let y = 0; R.forEach((r, i) => { const t = h * (1 - i * 0.12), q = Math.max(2, Math.round(r / 1.7)); c.add('wallRoyal', loft(P, [[r * 0.93, y - (i ? 0.2 : r)], [r * 0.9, y + t]])); c.add(G, loft(P, [[r * 0.94, y - 0.1], [r * 1.04, y + t * 0.05], [r * 1.04, y + t * 0.14], [r * 0.93, y + t * 0.2]]));
    c.add('friezeRoyal', loft(P, [[r * 0.93, y + t * 0.72], [r * 0.98, y + t * 0.88]])); c.add(G, loft(P, [[r * 0.98, y + t * 0.86], [r * 1.12, y + t * 0.94], [r * 1.12, y + t * 1.0], [r * 0.7, y + t * 1.1]]));
    each4(c, () => { for (let k = 0; k < q; k++) c.at((k - (q - 1) / 2) * ((1.5 * r) / q), y + t * 0.18, r * 0.95, 0, 1, () => { const w = (1.2 * r) / q; c.add(G, sweepBar(archPts(0, w, t * 0.3, t * 0.52), w * 0.09, 0.16)); c.add(k % 2 ? 'panelRoyal' : 'lampRoyal', flatPoly([[-w * 0.36, 0.05], [w * 0.36, 0.05], [w * 0.36, t * 0.3], [0, t * 0.46], [-w * 0.36, t * 0.3]], 0.03)); });
      horn(c, r * 0.98, y + t * 1.0, r * 0.98, -Math.PI / 4, r * 0.105, i ? 1 : 0); c.at(0, y + t, r * 1.02, 0, 1, () => { c.add(G, leaf(r * 0.5, r * 0.62, r * 0.09)); lozenge(c, 'gemIceBlue', 0, r * 0.24, r * 0.05, r * 0.07, r * 0.12); for (const x of [-0.45, 0.45]) c.add(G, leaf(r * 0.24, r * 0.36, r * 0.06), x * r, 0, 0); }); }); y += t; });
  const r = R[R.length - 1] * 0.86, B = r * 0.222, h1 = H * 0.17; c.at(0, y, 0, 0, 1, () => { c.wear({ gold: 'panelRoyal', coffer: 'wallRoyal' }, () => crown(c, r, { H, tiers, lod: 0, seg: 16 })); c.add('goldRoyal', loft(P, [[B * 1.02, h1 * 0.08], [B * 0.92, h1 * 0.2], [B * 0.77, h1 * 0.4], [B * 0.63, h1 * 0.62], [B * 0.54, h1 * 0.84]]), 0, H * 0.35, 0); });
}

// ---------- balustrades
export function pier(c, x, y, z, w, h, { lod = 0, fin = 1, stone = true } = {}) { // square crystal post in golden bands with a jewel on every face, carrying a drop finial
  c.at(x, y, z, 0, 1, () => { const P = rectPoly(w, w); c.add(G, loft(P, [[0.16 * w, 0], [0.16 * w, 0.12 * w], [0.05 * w, 0.24 * w], [0, 0.3 * w]], { mode: 'offset' })); c.add('stoneRoyal', loft(P, [[0, 0.28 * w], [0, h - 0.34 * w]], { mode: 'offset' })); c.add(G, loft(P, [[0, h - 0.4 * w], [0.08 * w, h - 0.32 * w], [0.04 * w, h - 0.2 * w], [0.2 * w, h - 0.08 * w], [0.2 * w, h]], { mode: 'offset', top: true }));
    if (stone) each4(c, () => lozenge(c, 'gemIceBlue', 0, h * 0.5, w * 0.5, w * 0.2, Math.min(h * 0.2, w * 0.42), 0, 0.6)); if (fin) dropFinial(c, 0, h, 0, w * 0.62 * fin, lod); });
}
// Crystal balustrade from a to b ([x, y, z]); h: height of the hand rail; gap: distance of the posts; tall: how far they rise above the rail
export function rail(c, a, b, { h = 1.1, gap = 5, w = h * 0.36, tall = 0.25, lamp = 1, ends = [1, 1], lod = 0, kind = 'drop', panel = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.05) return; const n = Math.max(1, Math.round(L / gap)), k = (b[1] - a[1]) / L, ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  c.at(a[0], a[1], a[2], ry, 1, () => {
    c.mat(new THREE.Matrix4().set(1, 0, 0, L / 2, k, 1, 0, (k * L) / 2, 0, 0, 1, 0, 0, 0, 0, 1), () => {
      c.add('stoneRoyal', box(L, h * 0.17, h * 0.3)); c.add(G, box(L, h * 0.035, h * 0.34), 0, h * 0.165, 0); c.add('stoneRoyal', box(L, h * 0.13, h * 0.34), 0, h * 0.87, 0); c.add(G, box(L, h * 0.035, h * 0.38), 0, h * 0.84, 0); c.add(G, box(L, h * 0.03, h * 0.3), 0, h, 0);
      for (let i = 0; i < n; i++) { const x = -L / 2 + ((i + 0.5) * L) / n, l = L / n - w; if (panel) c.add('railPane', flatPoly([[x - l / 2, h * 0.2], [x + l / 2, h * 0.2], [x + l / 2, h * 0.85], [x - l / 2, h * 0.85]], 0)); const m = Math.max(1, Math.round(l / (h * (lod ? 1.5 : 0.62)))), mid = (m - 1) / 2; for (let q = 0; q < m; q++) { const X = x - l / 2 + ((q + 0.5) * l) / m; if (Math.abs(q - mid) > (lod ? 0.6 : 1.1) || m < 4) c.add('railRoyal', loft(circlePoly(h * 0.05, lod ? 4 : 6), [[1.5, h * 0.2], [0.6, h * 0.3], [1.25, h * 0.52], [0.6, h * 0.74], [1.5, h * 0.85]]), X, 0, 0); }
        if (l > h * 1.6) for (const f of lod ? [0] : [0, 1]) { lozenge(c, 'gemIceBlue', x, h * 0.525, 0.01, h * 0.2, h * 0.25, f * Math.PI, 0.7); if (!lod) c.at(x, h * 0.525, 0, f * Math.PI, 1, () => { for (const t of S2) c.add(G, tube([[t * h * 0.27, 0, 0.03 * h], [t * h * 0.42, h * 0.2, 0.03 * h], [t * h * 0.6, h * 0.1, 0.03 * h], [t * h * 0.56, -h * 0.08, 0.03 * h], [t * h * 0.42, -h * 0.03, 0.03 * h]], [0.035 * h, 0.04 * h, 0.034 * h, 0.026 * h, 0.01 * h], 4)); }); } } });
    for (let i = 0; i <= n; i++) if ((i || ends[0]) && (i < n || ends[1])) { const x = (i / n) * L, big = lamp && i % lamp === 0; c.at(x, k * x, 0, 0, 1, () => { pier(c, 0, -0.05, 0, w, h * (big ? 1 + tall : 1.04), { lod, fin: 0, stone: big }); if (big) (kind === 'lamp' ? cutLamp(c, 0, h * (1 + tall), 0, w * 1.15) : dropFinial(c, 0, h * (1 + tall), 0, w * 0.62, lod)); else c.add(G, lathe([[w * 0.4, 0], [w * 0.5, w * 0.2], [w * 0.14, w * 0.5], [0.004, w * 1.1]], 6), 0, h * 1.04, 0); }); }
  });
}
