// The palace exterior: steep layered gables in front, stepped blue-grey roofs with flared
// ends on both sides, and a wide tiered crown (mondop) under the great spire. Heights are metres above the porch floor.
import * as THREE from 'three';
import { box, loft, tube, sheet, sweepBar, leaf, flatPoly, rectPoly, redentPoly } from '../core/geo.js';
import { Y, post as post2, wall as wall2 } from './layout.js';
import { gable, crown, column, windowBay, stairs, rail, gemStone, spire, plinth } from './thai.js';
import { archPts, archTrim } from './palace.js';
import { buildGuestHouses } from './guest.js';

const LIFT = 6; // how much the walls and all upper roofs are raised above the hall
const P = Y.palace, RED = redentPoly(1), MID = -88.25;

// One roof step. The ridge runs left-right (along x), the slope faces the viewer, and the outer end flares.
//   x0..x1 inner and outer end at the ridge, y eave height, h rise, zf front eave, dd depth to the ridge
export function sweepRoof(c, { x0, x1, y, h, zf, dd, splay = 2.6, s = 1, horn = true, rib = 3.6, back = true }) {
  const zr = zf - dd, LAY = [[0, 0.68, 0], [0.6, 1.07, -0.055]];
  const Yt = (t) => y + h * (1 - t) * (1 - 0.58 * t), Xe = (t) => x1 + splay * Math.pow(Math.max(0, t), 1.7), Zt = (t, f) => zr + f * dd * t;
  for (const f of back ? [1, -1] : [1]) for (const [t0, t1, d] of LAY) {
    const dy = d * h, at = (u, t, out = 0) => [x0 + (Xe(t) - x0) * u, Yt(t) + dy + out, Zt(t, f)], T = (v) => t0 + (t1 - t0) * v, line = (u, n = 7) => Array.from({ length: n + 1 }, (_, k) => at(u, T(k / n), 0.06 * s));
    const len = Math.hypot(Yt(t0) - Yt(t1), dd * (t1 - t0));
    c.add('tile', sheet((u, v) => at(u, T(v)), 3, 7, { up: [0, 0.4, f], uv: (u, v) => [u * (x1 - x0 + splay), v * len] }));
    c.add('goldPlain', tube(line(1), 0.27 * s, 6)); c.add('goldPlain', tube(line(0), 0.2 * s, 5));
    const n = Math.max(1, Math.round((x1 - x0) / rib)); for (let k = 1; k < n; k++) c.add('goldPlain', tube(line(k / n), 0.12 * s, 4));
    const a = at(0, t1), b = at(1, t1), W = b[0] - a[0]; // eave beam with a hanging fringe
    c.add('goldPlain', box(W, 0.42 * s, 0.34 * s), a[0] + W / 2, a[1] - 0.24 * s, a[2]);
    const m = Math.floor(W / (0.62 * s)); if (f > 0) for (let k = 0; k <= m; k++) c.add('goldPlain', leaf(0.4 * s, 0.55 * s, 0.05 * s), a[0] + (W * k) / m, a[1] - 0.2 * s, a[2] + 0.1 * s, 0, 1, 0, Math.PI);
    const e = Math.floor(len / (0.85 * s)); if (f > 0) for (let k = 0; k < e; k++) { const q = at(1, T((k + 0.5) / e)); c.add('goldPlain', leaf(0.42 * s, 0.85 * s, 0.08 * s), q[0] + 0.12 * s, q[1] + 0.1 * s, q[2], 0, 1, 0, -0.75); }
    c.add('goldPlain', tube([[b[0] - 0.4 * s, b[1], b[2]], [b[0] + 0.5 * s, b[1], b[2] + f * 0.12 * s], [b[0] + 1.2 * s, b[1] + 0.5 * s, b[2] + f * 0.2 * s], [b[0] + 1.3 * s, b[1] + 1.25 * s, b[2] + f * 0.2 * s], [b[0] + 1.05 * s, b[1] + 1.8 * s, b[2] + f * 0.2 * s], [b[0] + 1.35 * s, b[1] + 2.5 * s, b[2] + f * 0.2 * s]], [0.24, 0.28, 0.23, 0.16, 0.1, 0.015].map((r) => r * s), 6));
  }
  const yr = y + h;
  c.add('goldPlain', box(x1 - x0, 0.5 * s, 0.44 * s), (x0 + x1) / 2, yr - 0.15 * s, zr);
  for (let k = 0, m = Math.floor((x1 - x0) / (1.0 * s)); k < m; k++) c.add('goldPlain', leaf(0.42 * s, 0.7 * s, 0.07 * s), x0 + ((k + 0.5) / m) * (x1 - x0), yr + 0.3 * s, zr);
  if (horn) c.add('goldPlain', tube([[x1 - 0.8 * s, yr, zr], [x1 + 0.4 * s, yr + 0.35 * s, zr], [x1 + 1.35 * s, yr + 1.1 * s, zr], [x1 + 1.55 * s, yr + 2.1 * s, zr], [x1 + 1.05 * s, yr + 2.9 * s, zr], [x1 + 1.0 * s, yr + 3.7 * s, zr], [x1 + 1.5 * s, yr + 4.7 * s, zr]], [0.28, 0.36, 0.36, 0.28, 0.18, 0.11, 0.015].map((r) => r * s), 8));
  // end gable, following the flare
  c.add('lace', sheet((u, v) => [Xe(v) - 0.3 * s, Yt(v) - 0.1, Zt(v, back ? 1 - 2 * u : 1 - u)], 6, 7, { up: [1, 0, 0], uv: (u, v) => [u * dd * 2, v * h] }));
  c.add('gold', box(x1 - x0 + splay * 0.9, 0.3, dd * (back ? 1.96 : 1)), (x0 + x1 + splay * 0.9) / 2, y - 0.35, back ? zr : zr + dd / 2);
}

// A tall bay: opal pilasters with glowing windows between them
function bays(c, xs, z, h, r, rows) {
  for (const x of xs) c.at(x, 0, z, 0, 1, () => column(c, h, r, 1, 'opal'));
  for (let k = 0; k + 1 < xs.length; k++) { const w = Math.abs(xs[k + 1] - xs[k]); for (const [y, H] of rows) c.at((xs[k] + xs[k + 1]) / 2, y, z - r * 0.8, 0, 1, () => windowBay(c, w - r * 3.1, H)); }
}
const cornice = (c, w, d, y, x = 0, z = 0, k = 1) => c.add('gold', loft(rectPoly(w, d), [[-0.2, -1.2 * k], [0.2, -1.0 * k], [0.2, -0.5 * k], [0.7 * k, 0], [0.7 * k, 0.35 * k]], { mode: 'offset', top: true }), x, y, z);
const pinnacle = (c, x, y, z, r, H) => c.at(x, y, z, 0, 1, () => { // small spire on a flared gold foot
  c.add('gold', loft(RED, [[r * 1.75, 0], [r * 1.7, H * 0.18], [r * 1.42, H * 0.34], [r * 1.5, H * 0.4], [r * 1.5, H * 0.48], [r * 1.12, H * 0.72], [r * 1.05, H]]));
  for (let q = 0; q < 4; q++) c.at(0, H * 0.4, 0, (q * Math.PI) / 2, 1, () => { c.add('goldPlain', leaf(r * 1.5, r * 1.9, r * 0.2), 0, 0, r * 1.5); for (const k of [-1, 1]) c.add('goldPlain', leaf(r * 0.7, r * 1.3, r * 0.12), k * r * 1.1, 0, r * 1.4); });
  c.at(0, H, 0, 0, 1, () => crown(c, r * 1.15, { H: r * 11 }));
});

// One storey of the stepped tower under the mondop: mosaic panels in gold frames, a flared roof skirt, spires on the corners.
//   r / d half width and half depth, wh wall height, rh roof rise, r2 / d2 size of the storey above
export function storey(c, { r, d, wh, rh, r2, d2, g }) {
  c.at(0, 0, 0, 0, [r, 1, d], () => {
    c.add('gold', loft(RED, [[1.05, -1.6], [1.05, 0.1], [1.0, 0.3]])); c.add('filigree', loft(RED, [[0.985, 0.2], [0.985, wh]]));
    c.add('gold', loft(RED, [[1.0, wh - 0.5], [1.03, wh - 0.3], [1.1, wh], [1.12, wh + 0.1], [1.12, wh + 0.34], [1.07, wh + 0.42]]));
  });
  c.add('tile', sheetSkirt(r * 1.08, d * 1.1, r2, d2, wh + 0.4, rh));
  c.at(0, wh + rh, 0, 0, [r2, 1, d2], () => c.add('goldPlain', loft(RED, [[1.0, 0.1], [1.06, 0.2], [1.06, 0.5], [1.0, 0.6]])));
  for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => {
    const a = q % 2 ? d : r, e = q % 2 ? r : d, n = Math.max(3, Math.round((a * 1.3) / 1.9)), w = (a * 1.32) / n;
    for (let k = 0; k <= n; k++) c.add('gold', loft(rectPoly(0.34, 0.3), [[0.1, 0.2], [0.1, 0.5], [0, 0.6], [0, wh - 0.8], [0.14, wh - 0.5]], { mode: 'offset', top: true }), -a * 0.66 + k * w, 0, e + 0.05);
    for (let k = 0; k < n; k++) { const x = -a * 0.66 + (k + 0.5) * w; c.add('opal', box(w - 0.62, wh - 1.3, 0.14), x, 0.6, e + 0.02); c.add('goldPlain', leaf(w * 0.7, wh * 0.42, 0.12), x, wh - 1.0, e + 0.12, 0, 1, 0, Math.PI); }
    const m = Math.round(a / 0.55); for (let k = 0; k <= m; k++) { const u = (k / m) * 2 - 1, f = Math.abs(u) > 0.7 ? 0.86 : 1.02; c.add('goldPlain', leaf(0.62, 1.05, 0.1), u * a * 1.02, wh + 0.25, e * 1.1 * f); }
    const L = Math.min(3.4, a * 0.34); c.add('gold', leaf(L * 1.3, L * 1.5, L * 0.18), 0, wh + 0.2, e * 1.1 + 0.05); gemStone(c, 'emerald', 0, wh + 0.2 + L * 0.5, e * 1.1 + L * 0.2, L * 0.13);
  });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    c.add('goldPlain', tube([[x * r * 1.0, wh + 0.5, z * d * 1.0], [x * (r + r2) * 0.48, wh + 0.4 + rh * 0.42, z * (d + d2) * 0.48], [x * r2 * 0.95, wh + rh, z * d2 * 0.95]], 0.16, 5));
    needle(c, x * r * 0.92, wh + 0.3, z * d * 0.92, g); needle(c, x * r * 0.62, wh + 0.4, z * d * 1.0, g * 0.6);
  }
}
const sheetSkirt = (r, d, r2, d2, y, h) => { // sagging roof between two redented outlines
  const g = loft(RED, [[1, 0], [0.8, 0.16], [0.6, 0.36], [0.35, 0.66], [0, 1]]);
  for (let i = 0; i < g.p.length; i += 3) { const v = g.p[i + 1], t = v <= 0.16 ? v / 0.8 : v <= 0.36 ? 0.2 + (v - 0.16) : v <= 0.66 ? 0.4 + (v - 0.36) * 0.8333 : 0.65 + (v - 0.66) * 1.0294, s = 1 - t || 1e-6; const X = g.p[i] / s, Z = g.p[i + 2] / s; g.p[i] = t > 0.999 ? 0 : X * (r + (r2 - r) * t); g.p[i + 2] = t > 0.999 ? 0 : Z * (d + (d2 - d) * t); g.p[i + 1] = y + h * v; }
  return g;
};
const needle = (c, x, y, z, g) => c.at(x, y, z, 0, 1, () => crown(c, g, { H: g * 11 })); // slender corner spire

// Square mosaic pillar: gold lotus foot, pearl mosaic shaft with gold edges, flared capital with an emerald
export function pillar(c, w, h) {
  const sq = rectPoly(w, w), top = h - w * 1.35;
  c.add('gold', loft(sq, [[0.42, 0], [0.42, 0.4], [0.22, 0.55], [0.32, 0.95], [0.12, 1.15], [0.22, 1.5], [0.02, 1.75]].map(([o, y]) => [o * w * 0.6, y]), { mode: 'offset', top: true }));
  c.add('opal', box(w * 0.94, top - 1.6, w * 0.94), 0, 1.6, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) c.add('goldPlain', box(w * 0.13, top - 1.6, w * 0.13), x * w * 0.45, 1.6, z * w * 0.45);
  const n = Math.round((top - 3) / 2.1);
  for (const q of [0, 1, 3]) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => {
    for (let k = 0; k < n; k++) { const y = 3 + k * 2.1; gemStone(c, k % 3 === 1 ? 'emerald' : 'aqua', 0, y, w * 0.47, w * 0.09); for (const f of [0, Math.PI]) c.add('goldPlain', leaf(w * 0.2, w * 0.42, 0.05), 0, y + (f ? -1 : 1) * w * 0.12, w * 0.48, 0, 1, 0, f); }
    gemStone(c, 'emerald', 0, top + w * 0.62, w * 0.6, w * 0.2, 0, Math.PI / 2 + 0.25);
    c.add('goldPlain', leaf(w * 0.9, w * 0.95, 0.12), 0, top + w * 0.08, w * 0.5, 0, 1, 0, Math.PI);
    for (const x of [-1, 1]) c.add('goldPlain', leaf(w * 0.42, w * 0.9, 0.12), x * w * 0.42, top + w * 0.5, w * 0.58);
  });
  c.add('gold', loft(sq, [[0.02, 0], [0.1, 0.1], [0.02, 0.2], [0.05, 0.4], [0.2, 1.0], [0.3, 1.15], [0.3, 1.35]].map(([o, y]) => [o * w, y * w]), { mode: 'offset', top: true }), 0, top, 0);
}

// Warm gold lining on the underside of a gable roof, closed at the back. Returns the height of the lining at x.
export function lining(c, { w, h, y, cv, z0, z1, d = 1 }) {
  const f = (x) => { const t = Math.abs(x) / (w / 2); return y + h * (1 - t) * (1 - cv * t); }, under = (x) => f(x) - (Math.abs(x) > w * 0.24 ? 0.03 + h * 0.066 : 0.5) * d;
  for (const s of [-1, 1]) for (const [a, b] of [[0, w * 0.239], [w * 0.2401, w * 0.54]]) c.add('shade', sheet((u, v) => { const x = s * (a + (b - a) * u); return [x, under(x), z1 + (z0 - z1) * v]; }, 8, 2, { up: [0, -1, 0], uv: (u, v) => [u * (b - a) * 1.7, v * (z1 - z0)] }));
  const back = []; for (let i = -16; i <= 16; i++) { const x = (i / 16) * w * 0.5; back.push([x, under(x)]); }
  c.add('shade', flatPoly([...back.slice().reverse(), [-w / 2, y - 1.5], [w / 2, y - 1.5]], z0 + 0.02, 1));
  return under;
}
// The front porch: tall and open. Nested gables on top, a deep pointed arch between slim mosaic pillars,
// a carved gold pediment with the great emerald, and a second glowing arch inside.
function porch(c) {
  const Z = -64.6, G = { w: 30.4, h: 19.4, y: 18.2, cv: 0.72 }, roofY = (x) => { const t = Math.abs(x) / (G.w / 2); return G.y + G.h * (1 - t) * (1 - G.cv * t); };
  for (const [w, h, y, z1, s] of [[27.6, 20, 27.0, -66.4, 1.3], [29.4, 19.8, 22.6, -63.0, 1.4], [G.w, G.h, G.y, -59.6, 1.5]]) c.at(0, y, 0, 0, 1, () => gable(c, { w, h, z0: -72.4, z1, n: 1, back: false, s, cv: G.cv, ped: false, soffit: false }));
  const under = lining(c, { ...G, z0: -72.2, z1: -59.8 });
  for (const s of [-1, 1]) {
    for (const x of [7.4, 9.8, 12.2, 14.4]) c.add('goldPlain', box(0.24, 0.26, 12.0), s * x, under(x) - 0.3, -65.9);
    c.at(s * 5.95, 0, Z, 0, 1, () => pillar(c, 1.4, 24.8)); for (const q of [0.72, -0.72]) c.add('goldPlain', leaf(1.2, 3.4, 0.22), s * 5.45, 24.7, Z + q, 0, 1, 0, s * 0.12); // the ivory pillars run right up to the roof
    c.add('gold', box(0.5, 0.5, 6.6), s * 5.95, 20.2, -68.4); c.at(s * 9.9, 0, Z, 0, 1, () => pillar(c, 1.15, 17.6));
    c.at(s * 4.86, 0, Z, 0, 1, () => column(c, 15.2, 0.27, 1, 'opal'));
    c.add('gold', box(2.9, 0.4, 0.5), s * 8.1, 17.2, Z); // slim tie, open above and below
    for (const [x, m] of [[7.1, 1], [9.1, -1]]) c.add('goldPlain', leaf(1.3, 2.4, 0.18), s * x, 17.2, Z, 0, 1, 0, Math.PI + s * m * 0.42);
    c.add('goldPlain', leaf(1.1, 2.2, 0.18), s * 10.9, 17.0, Z, 0, 1, 0, s * -0.5);
  }
  // pointed arch between the pillars
  const inner = archPts(0, 9.0, 14.4, 18.7, 'cusp'), og = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; og.push([5.3 * (1 - t), 15.4 + 5.0 * (0.62 * Math.sin((t * Math.PI) / 2) + 0.38 * t * t * t)]); }
  const ogee = [...og.map(([x, y]) => [-x, y]), ...og.slice(0, -1).reverse()];
  const face = [[4.5, 14.4], [5.35, 14.4], [5.35, 20.6], [-5.35, 20.6], [-5.35, 14.4], [-4.5, 14.4], ...inner.filter(([x]) => Math.abs(x) < 4.49)];
  c.at(0, 0, Z, 0, 1, () => {
    c.add('filigree', flatPoly(face, 0.2, 1)); c.add('filigree', flatPoly(face, -0.2, -1)); archTrim(c, inner, 0.9, 0.22, 'aqua');
    c.add('gold', sweepBar(ogee, 0.34, 0.5), 0, 0, 0.3); c.add('goldPlain', sweepBar(ogee.map(([x, y]) => [x * 0.93, y - 0.42]), 0.1, 0.4), 0, 0, 0.3);
    for (const s of [-1, 1]) { diamond(c, 'aqua', s * 4.1, 19.8, 0.36, 0.42); diamond(c, 'aqua', s * 2.7, 18.45, 0.36, 0.3); diamond(c, 'emerald', s * 4.4, 16.5, 0.36, 0.24); }
    c.add('goldPlain', leaf(1.0, 1.9, 0.2), 0, 18.7, 0.36, 0, 1, 0, Math.PI); diamond(c, 'aqua', 0, 18.0, 0.52, 0.36); // hanging drop

    // pediment: carved gold panel set deep under the roof
    const side = (k, y0, y1, w) => Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [k * w * (1 - t) * (1 - 0.3 * t), y0 + (y1 - y0) * t]; });
    const tri = [...side(-1, 21.3, 34.6, 5.0), ...side(1, 21.3, 34.6, 5.0).slice(0, -1).reverse()];
    c.add('filigree', flatPoly(tri.slice().reverse(), 0.12, 1)); c.add('gold', flatPoly(tri.slice().reverse(), -0.05, -1));
    c.add('gold', sweepBar(tri, 0.3, 0.55), 0, 0, 0.2); c.add('goldPlain', sweepBar(tri.map(([x, y]) => [x * 0.86, 21.3 + (y - 21.3) * 0.9 + 0.35]), 0.09, 0.42), 0, 0, 0.2);
    c.add('gold', box(10.6, 0.5, 0.8), 0, 20.6, 0.05); c.add('goldPlain', box(10.6, 0.16, 1.1), 0, 21.08, 0.05);
    for (let i = 0; i <= 18; i++) c.add('goldPlain', leaf(0.5, 0.62, 0.08), (i / 18 - 0.5) * 9.8, 21.2, 0.5);
    const drop = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.28319; return [Math.sin(a) * (1 - 0.42 * Math.cos(a)) * 0.78, Math.cos(a) * 1.15 + 0.35 * Math.pow(Math.max(0, Math.cos(a)), 6)]; }).reverse();
    c.at(0, 25.7, 0.35, 0, 1.42, () => {
      for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; c.add('goldPlain', leaf(0.62, 1.1, 0.12), Math.sin(a) * 1.1, Math.cos(a) * 1.65 + 0.1, -0.05, 0, 1, 0, -a); }
      c.add('gold', loft(drop, [[1.6, -0.1], [1.6, 0.14], [1.34, 0.3], [1.16, 0.16]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2);
      c.add('emerald', loft(drop, [[1.18, 0.1], [1.1, 0.34], [0.86, 0.56], [0.5, 0.68]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2);
    });
    diamond(c, 'aqua', 0, 30.7, 0.3, 0.4); for (const s of [-1, 1]) { diamond(c, 'sapphire', s * 3.1, 22.9, 0.3, 0.5); diamond(c, 'aqua', s * 2.05, 28.4, 0.3, 0.26); diamond(c, 'aqua', s * 4.1, 22.0, 0.3, 0.22); }
  });
  // inner portal: a second arch, lit from inside
  const in2 = archPts(0, 8.2, 12.2, 18.2, 'round'), f2 = [[4.1, 12.2], [5.6, 12.2], [5.6, 20.6], [-5.6, 20.6], [-5.6, 12.2], [-4.1, 12.2], ...in2.filter(([x]) => Math.abs(x) < 4.09)];
  c.at(0, 0, -66.0, 0, 1, () => { c.add('goldGlow', flatPoly(f2, 0.15, 1)); c.add('goldGlow', flatPoly(f2, -0.15, -1)); archTrim(c, in2, 0.8, 0.18, 'emerald'); for (const s of [-1, 1]) c.add('goldGlow', box(0.75, 12.4, 0.6), s * 4.6, 0, 0); });
  c.add('goldGlow', box(13, 0.3, 7.2), 0, 20.6, -68.3); // porch ceiling
  // carved flame frame around the door itself
  const in3 = archPts(0, 9.4, 10.0, 18.6, 'round'); c.at(0, 0, -71.1, 0, 1, () => { c.add('goldGlow', sweepBar(in3, 0.8, 0.4)); for (let i = 2; i < in3.length - 2; i += 2) c.add('goldPlain', leaf(0.8, 1.3, 0.14), in3[i][0], in3[i][1] + 0.5, 0.2, 0, 1, 0, -in3[i][0] * 0.16); });
}
const diamond = (c, m, x, y, z, r) => { c.add('goldPlain', loft([[0, 1.5], [1, 0], [0, -1.5], [-1, 0]].map(([a, b]) => [a * r, b * r]), [[1.35, 0], [1.35, r * 0.3], [1.0, r * 0.45]], { top: true }), x, y, z, 0, 1, Math.PI / 2); c.add(m, loft([[0, 1.5], [1, 0], [0, -1.5], [-1, 0]].map(([a, b]) => [a * r, b * r]), [[0.98, r * 0.3], [0.92, r * 0.55], [0.4, r * 0.85]], { top: true }), x, y, z, 0, 1, Math.PI / 2); };

// alone: only the building itself, for a city that brings its own terrace; wall / post: where its solid parts are registered
export function buildExterior(c, { H, Zf, alone = false, wall = wall2, post = post2 }) {
  if (!alone) { c.zone = 'pal';
  // stair and porch rail
  c.at(0, Y.t3, -57, 0, 1, () => stairs(c, 9.4, 3, 5.9, { lamp: 1 }));
  for (const s of [-1, 1]) wall(s > 0 ? 4.6 : -5.7, s > 0 ? 5.7 : -4.6, -63.4, -56.6, Y.t3, P + 1);
  for (const [a, b] of [[-46.8, -5.7], [5.7, 46.8]]) rail(c, a, P, -63.6, b, P, -63.6, { lamp: 3 });
  }

  c.at(0, P, 0, 0, 1, () => {
    porch(c);

    for (const s of [-1, 1]) c.at(0, 0, 0, 0, [s, 1, 1], () => {
      // low side roofs that sweep down from the porch toward the elephants
      const lean = (u, v) => [11.2 + 9.2 * u, 11.4 - 5.0 * Math.pow(u, 0.62), -71.2 + 7.6 * v];
      c.add('tile', sheet(lean, 8, 2, { up: [0, 1, 0], uv: (u, v) => [v * 7.6, u * 10.5] })); c.add('gold', sheet((u, v) => { const p = lean(u, v); p[1] -= 0.25; return p; }, 8, 1, { up: [0, -1, 0] }));
      for (const v of [0.5, 1]) c.add('goldPlain', tube(Array.from({ length: 9 }, (_, k) => lean(k / 8, v)), v === 1 ? 0.28 : 0.13, 6));
      for (let k = 0; k < 11; k++) { const p = lean((k + 0.5) / 11, 1); c.add('goldPlain', leaf(0.45, 0.85, 0.08), p[0], p[1] + 0.15, p[2], 0, 1, 0, -0.5); }
      c.add('goldPlain', box(0.34, 0.45, 7.7), 20.4, 6.1, -67.4);
      c.add('goldPlain', tube([[20, 6.4, -63.6], [21, 6.5, -63.5], [21.7, 7.1, -63.5], [21.7, 7.9, -63.5], [22, 8.8, -63.5]], [0.28, 0.32, 0.24, 0.14, 0.015], 6));
      for (const [x, z] of [[19.4, -64.6], [14.6, -64.6], [19.4, -69.6]]) c.at(x, 0, z, 0, 1, () => column(c, x > 15 ? 6.2 : 8.2, 0.42, 1, 'opal'));

      // ----- middle block: tall opal bays, then the first pair of flared roofs
      bays(c, [10.9, 14.2, 17.5, 20.8, 24.1], Zf + 1.0, H - 0.5 + LIFT, 0.6, [[1.0, 7.6], [11.2, 7.8], [23.2, 3.9]]);
      c.add('column', box(24.2, LIFT + 0.8, 1.2), 12, 21.8, -72.2); c.add('column', box(24.2, LIFT + 0.8, 1.2), 12, 21.8, -104.3); c.add('column', box(1.2, LIFT + 0.8, 32), 23.4, 21.8, MID);
      c.at(0, LIFT, 0, 0, 1, () => {
      sweepRoof(c, { x0: 13, x1: 20.6, y: 22.6, h: 10.8, zf: -70.0, dd: 7.6, splay: 3.2, s: 1.25 });
      sweepRoof(c, { x0: 19, x1: 24.0, y: 22.2, h: 9.0, zf: -69.8, dd: 7.4, splay: 3.4, s: 1.2 });
      // ----- middle roofs: two full steps climbing to the ridge, front and back. The mondop starts above them.
      for (const f of [1, -1]) c.at(0, 0, -84, 0, [1, 1, f], () => {
        sweepRoof(c, { x0: 9.5, x1: 17.2, y: 27.6, h: 9.2, zf: 12.8, dd: 6.6, splay: 0.9, s: 1.15, horn: false, rib: 3.9 });
        sweepRoof(c, { x0: 0, x1: 11.2, y: 31.6, h: 8.2, zf: 12.4, dd: 6.0, splay: 0.8, s: 1.1, horn: false, rib: 3.8 });
        for (let k = 0; k < 5; k++) { const x = 2.2 + k * 2.1; c.at(x, 28.3, 11.4, 0, 1, () => column(c, 3.6, 0.3, 1, 'opal')); if (k < 4) c.at(x + 1.05, 28.6, 11.1, 0, 1, () => windowBay(c, 1.15, 2.7)); }
      });
      for (let k = 0; k < 9; k++) { const x = 4.2 + k * 1.62; c.at(x, 22.8, -72.9, 0, 1, () => column(c, 4.8, 0.26, 1, 'opal')); if (k < 8) c.at(x + 0.81, 23.2, -73.2, 0, 1, () => windowBay(c, 0.86, 3.6)); }
      c.add('lace', box(0.8, 5.6, 13), 16.6, 27.4, -84); c.add('lace', box(0.8, 5.6, 12), 10.6, 32.4, -84);
      pinnacle(c, 15.6, 36.4, -77.8, 1.05, 2.6); pinnacle(c, 19.6, 33.0, -77.6, 0.95, 2.4); pinnacle(c, 23.2, 30.8, -77.2, 0.85, 2.2);

      });
      // ----- wings: three blocks whose eaves step down gently from the middle roofs (28.2 > 24.8 > 21.6 > 18.4)
      for (const [x, w, h] of [[28.1, 8.6, 24.2], [35.3, 5.9, 21.0], [40.7, 5.0, 17.8]]) { c.add('column', box(w, h, 8.6), x, 0, -77); cornice(c, w, 8.6, h, x, -77); }
      bays(c, [25.2, 28.1, 31.0], -72.3, 23.6, 0.52, [[0.8, 6.8], [9.4, 6.6], [17.2, 4.8]]); bays(c, [33.9, 36.8], -72.4, 20.4, 0.48, [[0.8, 6.8], [9.4, 8.6]]); bays(c, [39.6, 42.4], -72.4, 17.2, 0.46, [[0.8, 6.8], [9.4, 6.0]]);
      for (const [x, h] of [[32.45, 8.6], [38.2, 6.0]]) { c.at(x, 0.8, -72.8, 0, 1, () => windowBay(c, 1.45, 6.8)); c.at(x, 9.4, -72.8, 0, 1, () => windowBay(c, 1.45, h)); }
      c.add('marble', box(19.4, 0.4, 1.5), 33.9, 8.3, -71.9); c.add('gold', box(19.5, 0.22, 1.6), 33.9, 8.05, -71.9); rail(c, 24.6, 8.7, -71.3, 43.4, 8.7, -71.3, { gap: 2.9, s: 0.62 });
      for (const z of [-74.6, -79.4]) for (const y of [0.8, 11.6]) c.at(43.25, y, z, Math.PI / 2, 1, () => windowBay(c, 2.2, 6.4)); for (const x of [27.5, 31, 35.4, 40.6]) c.at(x, 0.8, -81.4, Math.PI, 1, () => windowBay(c, 2.2, 6.8));
      sweepRoof(c, { x0: 22.5, x1: 29.8, y: 24.8, h: 11.6, zf: -70.4, dd: 6.6, splay: 3.2, s: 1.15 });
      sweepRoof(c, { x0: 28.6, x1: 35.4, y: 21.6, h: 11.2, zf: -70.4, dd: 6.4, splay: 3.2, s: 1.1 });
      sweepRoof(c, { x0: 34.2, x1: 40.6, y: 18.4, h: 10.4, zf: -70.2, dd: 6.2, splay: 3.6, s: 1.05 });
      if (!alone) { c.at(43.15, -3, -74.5, 0, 1, () => plinth(c, 7.7, 22, 3, 'marble')); // the terrace under the outer wing
      rail(c, 46.8, 0, -63.6, 46.8, 0, -74.8, { lamp: 3, ends: [0, 1] }); rail(c, 46.8, 0, -79.2, 46.8, 0, -85.2, { lamp: 3, ends: [1, 1] }); rail(c, 46.8, 0, -85.2, 40, 0, -85.2, { lamp: 2, ends: [0, 1] }); }
      // rear roofs of the hall
      c.at(0, LIFT, 0, 0, 1, () => {
      c.at(0, 0, MID, 0, [1, 1, -1], () => { sweepRoof(c, { x0: 8, x1: 20.6, y: 22.6, h: 10.4, zf: 18.2, dd: 7.4, splay: 3.2, s: 1.25 }); sweepRoof(c, { x0: 19, x1: 24, y: 22.2, h: 8.8, zf: 18.2, dd: 7.2, splay: 3.4, s: 1.2 }); });
      c.add('column', box(1.2, 5.2, 9), 22.4, 22.6, MID); cornice(c, 3.4, 9.4, 28, 21.6, MID, 0.8); });
    });
    // walls behind the upper steps
    c.at(0, LIFT, 0, 0, 1, () => {
    c.add('column', box(35, 6, 0.8), 0, 22.6, -73.8); cornice(c, 35.4, 1.0, 27.4, 0, -73.7, 0.6); c.add('column', box(22, 5, 0.6), 0, 27.6, -73.4);
    c.at(0, 22.8, 0, 0, 1, () => gable(c, { w: 24, h: 15, z0: -106.6, z1: -96, n: 2, step: 1.8, front: false, s: 1.3, cv: 0.7 }));
    });

    // ----- the mondop: wide redented tiers that grow straight out of the roofs, up to the great spire
    c.at(0, 37.4 + LIFT, -84, 0, 1, () => {
      storey(c, { r: 12.0, d: 8.2, wh: 4.2, rh: 2.4, r2: 9.4, d2: 7.4, g: 0.9 });
      c.at(0, 6.6, 0, 0, 1, () => storey(c, { r: 9.1, d: 7.3, wh: 2.6, rh: 1.9, r2: 7.0, d2: 6.3, g: 0.8 }));
      c.at(0, 11.1, 0, 0, 1, () => crown(c, 7.7, { H: 50, rz: 6.9 }));
    });
  });

  if (!alone) buildGuestHouses(c);

  // solid parts
  const Z0 = -64.6;
  for (const s of [-1, 1]) {
    wall(s * 5.95 - 1.05, s * 5.95 + 1.05, Z0 - 1.05, Z0 + 1.05, P, P + 20); post(s * 4.86, Z0, 0.42, P, P + 15); post(s * 4.65, -66.0, 0.5, P, P + 12); post(s * 9.9, Z0, 0.95, P, P + 17);
    for (const [x, z] of [[19.4, -64.6], [14.6, -64.6], [19.4, -69.6]]) post(s * x, z, 0.62, P, P + 8);
    for (const x of [10.9, 14.2, 17.5, 20.8, 24.1]) post(s * x, Zf + 1.0, 0.9, P, P + 20);
    wall(s > 0 ? 23 : -43.8, s > 0 ? 43.8 : -23, -81.7, -71.2, P - 1, P + 14); if (!alone) wall(s > 0 ? 39 : -48.1, s > 0 ? 48.1 : -39, -86.6, -63.4, Y.t3, P);
  }
}
