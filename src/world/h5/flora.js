// Plants of the glass city, shaped after the reference picture: broad crowns of many small leaves that catch the sun on top,
// round flower bushes, and wisteria that hangs in long violet bunches.
import * as THREE from 'three';
import { Geo, tube } from '../../core/geo.js';
import { lerp, clamp } from '../../core/util.js';
import { STYLES, twistedTrunk } from '../trees.js';
import { petalGeo } from '../palace.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), N = V(0, 0, 0), J = V(0, 0, 0), U = V(0, 0, 0), W = V(0, 0, 0);
const sack = () => { const g = new Geo(); g.c = []; return g; };
// One small square picture of leaves or blossom at (x, y, z). n: the way it looks when light falls on it; loose: how far it may tilt from that
function card(g, x, y, z, n, s, col, R, loose = 1.2) {
  J.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(loose).add(n).normalize(); U.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(J).normalize(); W.crossVectors(J, U); const b = g.p.length / 3;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.p.push(x + (U.x * i + W.x * j) * s, y + (U.y * i + W.y * j) * s, z + (U.z * i + W.z * j) * s); g.n.push(n.x, n.y, n.z); g.uv.push((i + 1) / 2, (j + 1) / 2); g.c.push(...col); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
}
const sunny = (q, sh) => [sh * lerp(0.7, 1.22, q), sh * lerp(0.86, 1.06, q), sh * lerp(0.95, 0.66, q)], petal = (q, sh) => [sh * lerp(0.74, 1.0, q), sh * lerp(0.72, 0.97, q), sh * lerp(0.86, 0.97, q)]; // colour from the shaded underside (q = 0) to the sunlit top (q = 1)

// kind: 'leaf', the name of a blossom, or 'magnolia' (a green tree with single large white flowers)
export function crownTree(c, x, y, z, s, R, kind = 'leaf', { rootR = 1.2, far = false, style = 'mid', dir = null, open = false } = {}) { // open: the flowers of a magnolia are modelled petal by petal, for a tree you stand beside
  const Q = STYLES[style], H = s * (4.3 + 1.1 * R()) * lerp(Q.h, 1, 0.4), d = dir ?? R() * TAU, side = V(Math.cos(d), 0, Math.sin(d)), tip = H * Q.lean * (0.5 + 0.3 * R()), sway = s * (0.28 + 0.3 * R()), r0 = 0.15 * s, spine = [], top = 0.44;
  for (let k = 0; k <= 6; k++) { const t = k / 6; spine.push(V(x, y - 0.1 + H * top * t, z).addScaledVector(side, sway * Math.sin(t * 4.6) * (0.3 + 0.7 * t) + tip * Math.pow(t, 1.3))); }
  const at = twistedTrunk(c, 'bark', spine, { r0, r1: 0.085 * s, strands: far ? 2 : 4, turn: 1.6 + R(), rootR: rootR * s * 0.8, roots: far ? 0 : 5, R, seg: far ? 4 : 5 }), fork = at(1);
  const Rx = s * lerp(Q.sp, 1, 0.35) * (2.0 + 0.3 * R()), Ry = s * (style === 'wide' ? 1.55 : 1.95), C = V(x, y + H * 0.78, z).addScaledVector(side, tip * 1.25), green = kind === 'leaf' || kind === 'magnolia', L = sack(), B = green ? L : sack(), F = sack(), n = far ? 8 : 21, tint = 0.92 + R() * 0.16, ph = R() * TAU;
  const paint = (g, p, rx, m, size, dark) => { for (let k = 0; k < m; k++) {
    const a = R() * TAU, h = 1 - 1.45 * Math.pow(R(), 0.85), q = Math.sqrt(Math.max(0, 1 - h * h)), o = 0.72 + 0.34 * R(), dx = Math.cos(a) * q, dz = Math.sin(a) * q, X = p.x + dx * rx * o, Y = p.y + h * rx * 0.6 * o, Z = p.z + dz * rx * o;
    N.set((X - C.x) / Rx, (Y - C.y) / Ry, (Z - C.z) / Rx).normalize().multiplyScalar(0.7).add(J.set(dx, h, dz).multiplyScalar(0.6)); N.y += 0.25; N.normalize(); const t = clamp(0.55 * (h * 0.5 + 0.5) + 0.5 * clamp((Y - C.y + Ry * 0.7) / (Ry * 1.7), 0, 1), 0, 1), sh = lerp(0.3, 1.16, t) * (0.86 + 0.28 * R()) * tint * dark;
    card(g, X, Y, Z, N, size * (0.75 + 0.5 * R()), green || g === L ? sunny(t, sh) : petal(t, Math.min(1.02, sh * 0.9 + 0.08)), R); } };
  const limbs = Array.from({ length: far ? 3 : 5 }, (_, k) => { // the heavy limbs: they leave the trunk one after the other and bend; the thin branches grow from their ends
    const a = ph + (k / (far ? 3 : 5)) * TAU + (R() - 0.5) * 0.7, from = at(0.62 + 0.09 * k), q = Rx * (0.4 + 0.14 * R()), end = V(C.x + Math.cos(a) * q, C.y - Ry * (0.42 - 0.12 * k + 0.1 * R()), C.z + Math.sin(a) * q), mid = from.clone().lerp(end, 0.5).add(V((R() - 0.5) * 0.5 * s, -0.2 * s * R(), (R() - 0.5) * 0.5 * s)); const r = s * 0.095; c.add('bark', tube([from, mid, end], [r * 1.15, r * 0.85, r * 0.5], far ? 3 : 6)); return { mid, end }; });
  for (let k = 0; k < n; k++) { // the crown: rounded clouds on a dome, large ones that touch each other, with branches reaching into every one
    const u = (k + 0.5) / n, el = 1 - 1.42 * u, q = Math.sqrt(Math.max(0, 1 - el * el * 0.92)), a = ph + k * 2.39996, e = 0.86 + 0.24 * R(), p = V(C.x + Math.cos(a) * q * Rx * 0.8 * e, C.y + el * Ry * (el < 0 ? 0.62 : 0.78) * e, C.z + Math.sin(a) * q * Rx * 0.8 * e), rx = s * (far ? 0.9 : 0.6) * (0.74 + 0.52 * R());
    paint(B, p, rx, far ? 12 : 44, (far ? 0.48 : 0.245) * s, 1); if (!green && !far && k % 2) paint(L, p.clone().add(V(0, -rx * 0.25, 0)), rx * 0.9, 9, 0.24 * s, 0.9);
    if (kind === 'magnolia') for (let f = 0; f < (far ? 2 : 8); f++) { const b = R() * TAU, h = 0.1 + 0.8 * R(), w = Math.sqrt(1 - h * h); N.set(Math.cos(b) * w, h, Math.sin(b) * w); if (open) { if (f < 4) c.at(p.x + N.x * rx * 1.04, p.y + N.y * rx * 0.72, p.z + N.z * rx * 1.04, Math.PI / 2 - b, s * (0.8 + 0.4 * R()), () => c.at(0, 0, 0, 0, 1, () => { for (let i = 0; i < 9; i++) c.at(0, 0, 0, (i / 9) * TAU * 2.1, 1, () => c.add('petalWhite', petalGeo(0.13, i < 5 ? 0.23 : 0.17, i < 5 ? 1.15 : 0.5, [1, 0.97, 0.88], [1, 1, 1], 2, 4))); })); continue; } card(F, p.x + N.x * rx * 1.08, p.y + N.y * rx * 0.84, p.z + N.z * rx * 1.08, N, (far ? 0.24 : 0.2) * s, [1.0, 1.0, 0.95], R, 0.8); }
    if (far && k % 2) continue; let g = limbs[0]; for (const l of limbs) if (l.end.distanceToSquared(p) < g.end.distanceToSquared(p)) g = l;
    const r1 = s * 0.042, m = g.end.clone().lerp(p, 0.5).add(V((R() - 0.5) * 0.4 * s, (R() - 0.3) * 0.25 * s, (R() - 0.5) * 0.4 * s)); c.add('bark', tube([g.mid, g.end, m, p], [r1 * 1.3, r1 * 1.15, r1 * 0.8, r1 * 0.3], far ? 3 : 5));
  }
  if (!green) c.add(kind, B); if (L.p.length) c.add('leaf', L); if (F.p.length) c.add('bloomMagnolia', F);
}
// Bush of round flower heads over dark leaves, like hydrangea
export function flowerBush(c, x, y, z, r, R, kind) {
  const L = sack(), B = sack(), leafy = kind === 'leaf', m = Math.round(9 + r * 10); for (let k = 0; k < m; k++) { const a = R() * TAU, h = 0.05 + 0.9 * R(), q = Math.sqrt(1 - h * h), o = leafy ? 1 : 0.92; N.set(Math.cos(a) * q, h + 0.3, Math.sin(a) * q).normalize(); card(L, x + Math.cos(a) * q * r * o, y + h * r * 0.72, z + Math.sin(a) * q * r * o, N, 0.3 * Math.max(0.7, r), sunny(h, lerp(0.62, 1.08, h)), R); }
  if (!leafy) { const n = Math.round(5 + r * 4); for (let k = 0; k < n; k++) { const u = (k + 0.4) / n, h = 1 - 0.86 * u, q = Math.sqrt(1 - h * h), a = k * 2.4 + r * 9, w = r * (0.3 + 0.1 * R()), X = x + Math.cos(a) * q * r * 0.86, Y = y + h * r * 0.78 + 0.1 * r, Z = z + Math.sin(a) * q * r * 0.86; for (let i = 0; i < 5; i++) { const b = R() * TAU, e = R(), f = Math.sqrt(1 - e * e); N.set(Math.cos(b) * f, e + 0.35, Math.sin(b) * f).normalize(); card(B, X + Math.cos(b) * f * w * 0.6, Y + e * w * 0.6, Z + Math.sin(b) * f * w * 0.6, N, w * 0.82, petal(e, lerp(0.86, 1.1, e)), R, 0.5); } } }
  c.add('leaf', L); if (B.p.length) c.add(kind, B);
}
// Wisteria along an edge. pts: [x, y, z], outside on the right hand when walking along it; len: length of the longest bunches
export function wisteria(c, pts, R, { len = 2.6, k = 1, step = 0.55, kinds = ['bloomLilac', 'bloomLilac', 'bloomRose'], zone = 'vine', fill = 0.75 } = {}) {
  const L = sack(), Bs = new Map(), z0 = c.zone; let run = R() * 40;
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, m = Math.max(1, Math.round(l / (step * k)));
    for (let q = 0; q < m; q++) { run += l / m; const w = 0.5 + 0.5 * Math.sin(run * 0.55 / k) * Math.sin(run * 0.21 / k + 1); if (R() > fill + 0.3 * w) continue; const t = (q + R()) / m, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t), o = (0.1 + 0.55 * R()) * k, X = x + nx * o, Z = z + nz * o;
      for (let j = 0; j < 3; j++) { N.set(nx * 0.7, 0.7, nz * 0.7).normalize(); const e = R(); card(L, x + nx * R() * 0.8 * k, y + (0.02 + 0.45 * e) * k, z + nz * R() * 0.8 * k, N, 0.32 * k, sunny(e, 0.75 + 0.35 * e), R); }
      const H = len * k * (0.35 + 0.65 * w) * (0.55 + 0.45 * R()), kind = kinds[Math.floor(Math.abs(Math.sin(run * 0.13)) * kinds.length * 0.999)]; let B = Bs.get(kind); if (!B) Bs.set(kind, (B = sack())); const n = Math.max(3, Math.ceil(H / (0.3 * k)));
      for (let j = 0; j < n; j++) { const v = j / n, s = k * lerp(0.34, 0.12, v), g = 1.06 - 0.22 * v; N.set(nx + (R() - 0.5), 0.35, nz + (R() - 0.5)).normalize(); card(B, X + (R() - 0.5) * 0.18 * k * (1 - v), y - 0.1 * k - H * v, Z + (R() - 0.5) * 0.18 * k * (1 - v), N, s, [g, g, g], R, 0.6); } } }
  c.zone = zone; if (L.p.length) c.add('leaf', L); for (const [kind, B] of Bs) c.add(kind, B); c.zone = z0;
}
