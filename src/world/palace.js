// The grand palace: exterior massing, the open great hall, its gallery, and the shrine behind it.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, sweepBar, leaf, flatPoly, cutWall, rectPoly, circlePoly, ball } from '../core/geo.js';
import { gable, crown, spire, column, windowBay, plinth, rail, railPost, lampFinial, stairs, sala, gemStone, gilded, RED } from './thai.js';
import { Y, GAL, SHR, wall, post } from './layout.js';
import { rng, lerp } from '../core/util.js';
import { buildExterior } from './facade.js';
import { openRail } from './h2/rails.js';
import * as F from './figures.js';

const P = Y.palace;

// ---------- arch outlines (left spring -> crown -> right spring)
const qb = (a, b, c, n) => Array.from({ length: n }, (_, i) => { const t = i / n; return [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]]; });
const half = {
  cusp: [...qb([-1, 0], [-1, 0.5], [-0.52, 0.47], 7), ...qb([-0.52, 0.47], [-0.5, 0.86], [-0.17, 0.86], 7), ...qb([-0.17, 0.86], [-0.04, 0.88], [0, 1], 4)],
  point: [...qb([-1, 0], [-1, 0.6], [-0.5, 0.82], 8), ...qb([-0.5, 0.82], [-0.14, 0.93], [0, 1], 5)], // plain pointed arch
  round: [...qb([-1, 0], [-0.98, 0.62], [-0.45, 0.82], 8), ...qb([-0.45, 0.82], [-0.1, 0.9], [0, 1], 6)],
};
export function archPts(cx, w, y0, y1, kind = 'round') { const h = half[kind], q = [...h, [0, 1], ...h.slice().reverse().map(([x, y]) => [-x, y])]; return q.map(([x, y]) => [cx + (x * w) / 2, y0 + y * (y1 - y0)]); }
export function archTrim(c, pts, s, z, jewel = 'emerald') {
  for (const f of [1, -1]) c.at(0, 0, f * z, f > 0 ? 0 : Math.PI, f > 0 ? 1 : 1, () => {
    const q = f > 0 ? pts : pts.map(([x, y]) => [-x, y]).reverse();
    c.add('gold', sweepBar(q, 0.42 * s, 0.22 * s)); c.add('goldPlain', sweepBar(q, 0.13 * s, 0.4 * s));
    for (let i = 1; i < q.length - 1; i += 1) { const a = q[i - 1], b = q[i + 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]); if (i === (q.length - 1) / 2) continue; c.add('goldPlain', leaf(0.42 * s, 0.62 * s, 0.07 * s), q[i][0] - Math.sin(an) * 0.36 * s, q[i][1] + Math.cos(an) * 0.36 * s, 0, 0, 1, 0, an); }
    const t = q[(q.length - 1) / 2]; c.add('gold', leaf(1.5 * s, 2.1 * s, 0.16 * s), t[0], t[1] + 0.1 * s, 0.02); gemStone(c, jewel, t[0], t[1] + 0.85 * s, 0.18 * s, 0.28 * s);
  });
}
// A run of wall with arched openings: holes = [{x, w, y0 (floor), ys (spring), y1 (peak), kind}]
function arcadeWall(c, x0, x1, h, holes, d = 1.2, mat = 'column', s = 1) {
  const H = holes.map((o) => [[o.x + o.w / 2, o.y0 + 0.01], [o.x - o.w / 2, o.y0 + 0.01], ...archPts(o.x, o.w, o.ys, o.y1, o.kind)]);
  c.add(mat, cutWall([[x0, 0], [x1, 0], [x1, h], [x0, h]], H, d));
  for (const o of holes) {
    archTrim(c, archPts(o.x, o.w, o.ys, o.y1, o.kind), o.s || s, d / 2, o.gem);
    for (const sd of [-1, 1]) c.add('goldPlain', loft(rectPoly(0.5 * s, d + 0.1), [[0, o.ys - 1.1 * s], [0.1, o.ys - 0.95 * s], [0.02, o.ys - 0.8 * s], [0.08, o.ys - 0.35 * s], [0.24, o.ys - 0.1 * s], [0.24, o.ys]], { mode: 'offset', top: true, bottom: true }), o.x + sd * (o.w / 2 + 0.05), 0, 0);
  }
}

// ---------- furnishings
export function lotusLamp(c, x, y, z, s = 1, ped = 1) { // glowing lotus on a jewelled pedestal
  c.at(x, y, z, 0, 1, () => {
    if (ped) {
      c.add('marble', loft(rectPoly(0.8 * s, 0.8 * s), [[0.14, 0], [0.14, 0.14 * s], [0.02, 0.24 * s], [0, 0.3 * s], [0, ped * s], [0.12, (ped + 0.1) * s], [0.12, (ped + 0.2) * s]], { mode: 'offset', top: true }));
      c.add('goldPlain', loft(rectPoly(0.8 * s, 0.8 * s), [[0.02, 0.28 * s], [0.05, 0.32 * s], [0.02, 0.36 * s]], { mode: 'offset' })); c.add('goldPlain', loft(rectPoly(0.8 * s, 0.8 * s), [[0.02, (ped - 0.06) * s], [0.07, (ped + 0.0) * s], [0.14, (ped + 0.1) * s], [0.14, (ped + 0.14) * s]], { mode: 'offset' }));
      for (let q = 0; q < 4; q++) c.at(0, (0.36 + (ped - 0.42) / 2) * s, 0, (q * Math.PI) / 2, 1, () => { c.add('goldPlain', loft(circlePoly(0.27 * s, 4), [[1, 0], [1, 0.02]], { top: true }), 0, 0, 0.4 * s, 0, [1, 1, 1], Math.PI / 2); gemStone(c, q % 2 ? 'sapphire' : 'emerald', 0, 0, 0.42 * s, 0.09 * s); });
      ped = (ped + 0.2) * s;
    }
    c.at(0, ped, 0, 0, s, () => {
      c.add('goldPlain', lathe([[0.3, 0], [0.34, 0.05], [0.12, 0.12], [0.16, 0.2], [0.42, 0.34], [0.45, 0.4], [0.3, 0.42]], 16));
      for (const [n, L, ti, off] of [[9, 0.52, 0.62, 0], [8, 0.52, 0.34, 0.5], [6, 0.44, 0.12, 0]]) for (let k = 0; k < n; k++) c.at(0, 0.38, 0, ((k + off) / n) * 6.2832, 1, () => c.add('petalLamp', petalGeo(0.34, L, ti)));
      c.add('lamp', ball(0.13, 8), 0, 0.5, 0);
    });
  });
}
export function petalGeo(w, L, tilt, c0, c1, nu = 4, nv = 6) { // one curved lotus petal rising from the origin, leaning +z
  const a0 = Math.min(1.75, tilt * 1.5 + 0.12), da = tilt * 0.35 - a0;
  const g = sheet((u, v) => { const x = (u - 0.5) * 2, wd = w * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(0.99, 0.14 + 0.85 * Math.pow(v, 1.25))), 0.7), a = a0 + da * v, cup = 0.42 * wd * x * x; const y = (L * (Math.sin(a) - Math.sin(a0))) / da, z = 0.03 + (L * (Math.cos(a0) - Math.cos(a))) / da; return [x * wd, y + cup * Math.sin(a), z - cup * Math.cos(a)]; }, nu, nv, { up: [0, 0.4, 1] });
  if (c0) { g.c = []; for (let k = 0; k < g.p.length / 3; k++) { const v = Math.pow(Math.floor(k / (nu + 1)) / nv, 1.2); g.c.push(...[0, 1, 2].map((q) => lerp(c0[q], c1[q], v))); } }
  return g;
}
export function urn(c, x, y, z, s = 1, R = rng(x * 31 + z)) { // gold vase of pink blossoms
  c.add('gold', lathe([[0.42, 0], [0.46, 0.06], [0.3, 0.14], [0.22, 0.26], [0.3, 0.34], [0.62, 0.62], [0.68, 0.86], [0.6, 1.04], [0.56, 1.1], [0.7, 1.18], [0.7, 1.24], [0.5, 1.24]].map(([a, b]) => [a * s, b * s]), 18), x, y, z);
  foliage(c, 'pink', x, y + 1.62 * s, z, 0.86 * s, 0.6 * s, 64, 0.4 * s, R); foliage(c, 'leaf', x, y + 1.36 * s, z, 0.88 * s, 0.34 * s, 22, 0.4 * s, R);
}
// Cloud of leaf/flower cards with normals pointing outward, so it shades like a soft volume.
export function foliage(c, mat, x, y, z, rx, ry, n, size, R, tint = [1, 1, 1]) {
  const g = sheet(() => [0, 0, 0], 1, 1); g.p = []; g.n = []; g.uv = []; g.i = []; g.c = [];
  for (let k = 0; k < n; k++) {
    const a = R() * 6.283, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), r = Math.pow(R(), 0.35) * 0.92, N = [Math.cos(a) * q, u, Math.sin(a) * q], o = [N[0] * r * rx, N[1] * r * ry, N[2] * r * rx];
    const e = new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28), U = new THREE.Vector3(1, 0, 0).applyEuler(e), V = new THREE.Vector3(0, 1, 0).applyEuler(e), s = size * (0.7 + R() * 0.6), b = g.p.length / 3, sh = (0.62 + 0.38 * (N[1] * 0.5 + 0.5)) * (0.7 + 0.3 * r) * (0.9 + R() * 0.2);
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.p.push(o[0] + (U.x * i + V.x * j) * s, o[1] + (U.y * i + V.y * j) * s, o[2] + (U.z * i + V.z * j) * s); const l = Math.hypot(N[0], N[1] + 0.35, N[2]); g.n.push(N[0] / l, (N[1] + 0.35) / l, N[2] / l); g.uv.push((i + 1) / 2, (j + 1) / 2); g.c.push(sh * tint[0], sh * tint[1], sh * tint[2]); }
    g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  c.add(mat, g, x, y, z);
}
function pearls(c, a, b, sag, n = 22) { // garland between two points
  for (let k = 0; k <= n; k++) { const t = k / n; c.add('pearlBead', ball(k % 6 === 3 ? 0.13 : 0.085, 6), lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)); }
}
function drop(c, x, y, z, L) { for (let k = 0; k < L / 0.2; k++) c.add('pearlBead', ball(0.06, 6), x, y - k * 0.2, z); c.add('crystal', lathe([[0.01, -0.42], [0.1, -0.26], [0.03, 0]], 6), x, y - L, z); }
export function lantern(c, x, y, z, L, s = 1) {
  c.add('goldPlain', tube([[x, y, z], [x, y - L, z]], 0.025, 5));
  c.add('goldPlain', lathe([[0.02, 0.5], [0.12, 0.4], [0.3, 0.24], [0.36, 0.18], [0.3, 0.16]].map(([a, b]) => [a * s, b * s]).reverse(), 8), x, y - L, z);
  c.add('lamp', lathe([[0.16, -0.5], [0.3, -0.3], [0.32, -0.05], [0.26, 0.16]].map(([a, b]) => [a * s, b * s]), 8), x, y - L, z);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; c.add('goldPlain', tube([[0.16, -0.5], [0.31, -0.3], [0.33, -0.05], [0.28, 0.18]].map(([r, h]) => [x + Math.sin(a) * r * s, y - L + h * s, z + Math.cos(a) * r * s]), 0.018 * s, 4)); }
  c.add('goldPlain', lathe([[0.004, -0.95], [0.05, -0.8], [0.03, -0.72], [0.12, -0.6], [0.18, -0.5]].map(([a, b]) => [a * s, b * s]), 8), x, y - L, z);
}
function chandelier(c, x, y, z, L, s = 1) {
  c.add('goldPlain', tube([[x, y, z], [x, y - L, z]], 0.04, 5)); c.add('goldPlain', lathe([[0.02, -1.0], [0.16, -0.8], [0.06, -0.5], [0.2, -0.2], [0.08, 0.3], [0.14, 0.5], [0.03, 0.9]].map(([a, b]) => [a * s, b * s]), 10), x, y - L, z);
  for (const [r, h, n] of [[1.3, -0.35, 12], [0.8, 0.25, 8]]) { c.add('goldPlain', lathe([[r * s, (h - 0.05) * s], [(r + 0.06) * s, h * s], [r * s, (h + 0.05) * s], [(r - 0.06) * s, h * s], [r * s, (h - 0.05) * s]], 24), x, y - L, z);
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, X = x + Math.sin(a) * r * s, Z = z + Math.cos(a) * r * s, Y0 = y - L + h * s; c.add('goldPlain', tube([[x, Y0 - 0.1 * s, z], [lerp(x, X, 0.6), Y0 - 0.32 * s, lerp(z, Z, 0.6)], [X, Y0, Z]], 0.025 * s, 4)); c.add('lamp', lathe([[0.05, 0], [0.09, 0.12], [0.05, 0.24], [0.005, 0.36]].map(([p, q]) => [p * s, q * s]), 6), X, Y0 + 0.05 * s, Z); c.add('crystal', lathe([[0.005, -0.4], [0.06, -0.28], [0.02, -0.06]].map(([p, q]) => [p * s, q * s]), 5), X, Y0, Z); } }
}
const greatColumn = (c, ...o) => gilded(c, () => greatColumnOf(c, ...o));
function greatColumnOf(c, x, z, h, face, solid = post) { // colossal round marble column with jewelled bands and a winged guardian
  c.at(x, P, z, 0, 1, () => {
    const r = 1.35, cs = Array.from({ length: 1 }, () => 0);
    c.add('column', lathe([[r * 1.55, 0], [r * 1.55, 0.35], [r * 1.42, 0.45], [r * 1.42, 0.9], [r * 1.25, 1.1], [r * 1.12, 1.3]], 28)); c.add('column', lathe([[r, 1.3], [r * 0.98, h * 0.5], [r * 0.9, h - 2.4]], 32, false));
    c.add('goldPlain', lathe([[r * 1.12, 1.25], [r * 1.24, 1.34], [r * 1.18, 1.42], [r * 1.18, 1.86], [r * 1.24, 1.94], [r * 1.1, 2.04]], 28));
    for (let k = 0; k < 12; k++) c.at(0, 1.64, 0, (k / 12) * 6.283, 1, () => { c.add('emerald', loft(circlePoly(0.22, 4), [[1, 0], [0.5, 0.09]], { top: true }), 0, 0, r * 1.17, 0, [1.25, 1, 1], Math.PI / 2); });
    for (let k = 0; k < 8; k++) c.at(0, 1.98, 0, (k / 8) * 6.283, 1, () => { const big = k % 2 === 0; c.add('gold', leaf(big ? 1.15 : 0.8, big ? 2.1 : 1.1, 0.12), 0, 0, r * 1.05); if (big) gemStone(c, 'sapphire', 0, 0.72, r * 1.05 + 0.12, 0.19); });
    const b = h * 0.62;
    c.add('gold', lathe([[r * 0.98, b], [r * 1.16, b + 0.12], [r * 1.1, b + 0.22], [r * 1.1, b + 1.1], [r * 1.18, b + 1.2], [r * 1.24, b + 1.42], [r * 1.0, b + 1.5]], 28));
    for (let k = 0; k < 12; k++) c.at(0, b, 0, (k / 12) * 6.283, 1, () => { c.add(k % 3 ? 'emerald' : 'aqua', loft(circlePoly(0.28, 4), [[1, 0], [0.5, 0.1]], { top: true }), 0, 0.66, r * 1.09, 0, [1.05, 1, 1], Math.PI / 2); c.add('goldPlain', leaf(0.5, 0.85, 0.07), 0, 0.1, r * 1.08, 0, 1, 0, Math.PI); c.add('goldPlain', leaf(0.46, 0.6, 0.06), 0, 1.4, r * 1.12); });
    c.add('gold', lathe([[r * 0.9, h - 2.4], [r * 1.05, h - 2.25], [r * 0.95, h - 2.0], [r * 1.1, h - 1.2], [r * 1.5, h - 0.4], [r * 1.5, h]], 24));
    if (face !== undefined) c.at(Math.sin(face) * r * 1.28, b + 1.42, Math.cos(face) * r * 1.28, face, 2.1, () => F.winged(c));
  });
  solid(x, z, 2.0, P - 1, P + 3); solid(x, z, 1.45, P + 3, P + 30);
}
function doorLeaf(c, w, h) { // carved golden door, hinge at x=0, opening toward +x, face +z
  for (const f of [1, -1]) c.at(w / 2, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
    c.add('door', box(w - 0.3, h - 0.3, 0.16), 0, 0.15, 0.02);
    for (const s of [-1, 1]) c.add('gold', box(0.3, h, 0.36), s * (w / 2 - 0.15), 0, 0.02);
    for (const [y, H] of [[0, 0.9], [h - 0.4, 0.4]]) c.add('gold', box(w, H, 0.36), 0, y, 0.02);
    c.at(0, h * 0.2, 0.12, 0, h * 0.2, () => F.doorDeva(c));
    gemStone(c, 'emerald', 0, h * 0.8, 0.16, w * 0.13); gemStone(c, 'sapphire', 0, h * 0.145, 0.16, w * 0.1);
    for (let k = 0; k < 9; k++) c.add('goldPlain', leaf(w * 0.3, h * 0.085, 0.07, 0.1), Math.sin((k / 9) * 6.283) * w * 0.2, h * 0.145 + Math.cos((k / 9) * 6.283) * w * 0.2, 0.12, 0, 1, 0, -(k / 9) * 6.283);
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const y = h * (0.12 + k * 0.077); c.add('goldPlain', leaf(w * 0.17, h * 0.1, 0.05, 0.12), s * w * (0.36 - 0.03 * Math.sin(k * 2.2)), y, 0.12, 0, [s, 1, 1], 0, s * (k % 2 ? 0.75 : -0.2)); if (k > 6) c.add('goldPlain', leaf(w * 0.15, h * 0.08, 0.05, 0.1), s * w * 0.2, y, 0.12, 0, [s, 1, 1], 0, s * 0.5 * (k % 2 ? 1 : -1)); }
  });
}
export function decal(c, mat, x, y, z, w, d, ry = 0, rep = [1, 1]) {
  const g = sheet((u, v) => [(u - 0.5) * w, 0, (0.5 - v) * d], 1, 1, { up: [0, 1, 0], uv: (u, v) => [u * rep[0], v * rep[1]] }); c.add(mat, g, x, y, z, ry);
}
const strip = (c, x, z, L, along, w = 1.7, y = P) => decal(c, 'strip', x, y + 0.012, z, L, w, along === 'z' ? Math.PI / 2 : 0, [Math.round(L / (w * 2)), 1]);

// ---------- exterior + hall
// twin: only the building with its hall, for the two that stand behind; h2/twins.js gives them their own ground
export function buildPalace(c, twin = false) {
  const H = 22, Zf = -72, Zb = -104.5, W = 23, top = P + H;
  c.zone = 'pal';
  if (!twin) { c.at(0, Y.t3, -105.5, 0, 1, () => plinth(c, 80, 84, 3, 'marble')); wall(-41, 41, -149, -63.4, Y.t3, P); }

  // front wall with the great door, side arcades, rear triple arch
  c.at(0, P, Zf, 0, 1, () => arcadeWall(c, -W - 0.6, W + 0.6, H, [{ x: 0, w: 8, y0: 0, ys: 8.2, y1: 13, kind: 'cusp', s: 1.35 }], 1.4));
  wall(-24, -4, Zf - 0.8, Zf + 0.8, P - 1, 90); wall(4, 24, Zf - 0.8, Zf + 0.8, P - 1, 90); wall(-24, 24, Zf - 0.8, Zf + 0.8, GAL - 1, 90);
  const bays = [-0.36, -0.12, 0.12, 0.36].map((f) => f * 32.5);
  for (const s of [-1, 1]) {
    c.at(s * W, P, (Zf + Zb) / 2, (s * Math.PI) / 2, 1, () => arcadeWall(c, -16.2, 16.2, H, bays.flatMap((x) => [{ x, w: 5.6, y0: 0, ys: 4.8, y1: 7.7, s: 0.75, gem: 'aqua' }, { x, w: 5.6, y0: 9, ys: 15.2, y1: 19, s: 0.85 }]), 1.2));
    wall(s > 0 ? W - 0.7 : -W - 0.8, s > 0 ? W + 0.8 : -W + 0.7, Zb - 0.6, Zf, P - 1, 90);
    for (const x of bays) { const z = (Zf + Zb) / 2 - s * x; c.at(0, 0, 0, 0, 1, () => { rail(c, s * W, P, z - 2.7, s * W, P, z + 2.7, { ends: [0, 0], gap: 6 }); rail(c, s * W, GAL, z - 2.7, s * W, GAL, z + 2.7, { ends: [0, 0], gap: 6 }); }); }
  }
  c.at(0, P, Zb, 0, 1, () => arcadeWall(c, -W - 0.6, W + 0.6, H, [{ x: 0, w: 14.6, y0: 0, ys: 10.5, y1: 18.6, kind: 'cusp', s: 1.3 }, { x: -15.5, w: 7.2, y0: 0, ys: 7.5, y1: 12.5, kind: 'cusp' }, { x: 15.5, w: 7.2, y0: 0, ys: 7.5, y1: 12.5, kind: 'cusp' }, ...[-1, 1].map((s) => ({ x: s * 15.5, w: 5.6, y0: 14.6, ys: 17, y1: 19.4, s: 0.8, gem: 'sapphire' }))], 1.3));
  for (const [a, b] of [[-24, -19.1], [-11.9, -7.3], [7.3, 11.9], [19.1, 24]]) wall(a, b, Zb - 0.7, Zb + 0.7, P - 1, 90);
  wall(-24, 24, Zb - 0.7, Zb + 0.7, GAL - 1, 90);

  // great door leaves (opened outward) and their guardians
  c.zone = 'hall';
  for (const s of [-1, 1]) {
    c.at(s * 4.1, P, Zf + 0.9, s > 0 ? -0.7 : Math.PI + 0.7, [1, 1, s > 0 ? 1 : -1], () => c.at(0, 0, 0, 0, 1, () => doorLeaf(c, 3.9, 10.6)));
    const dx = Math.cos(0.7) * 3.9, dz = Math.sin(0.7) * 3.9; for (let k = 0; k < 6; k++) post(s * (4.1 + (dx * k) / 5), Zf + 0.9 + (dz * k) / 5, 0.32, P, P + 11);
    c.at(s * 8.6, P, Zf + 1.9, 0, 1, () => {}); greatColumn(c, s * 9.6, Zf + 2.4, 13, 0);
    urn(c, s * 8.5, P, Zf + 7.2, 1.0); post(s * 8.5, Zf + 7.2, 0.75, P, P + 3); lotusLamp(c, s * 12.6, P, Zf + 7.6, 0.95); post(s * 12.6, Zf + 7.6, 0.65, P, P + 3);
  }
  buildExterior(c, { H, Zf, alone: twin });
  roofDeck(c, top);
  buildHall(c, { H, Zf, Zb, W, top });
  if (!twin) buildShrine(c);
}
// eave beam and roof deck of the hall, open in the middle for the dome
function roofDeck(c, top) {
  c.at(0, top, -88.25, 0, 1, () => c.add('gold', loft(rectPoly(47.2, 33.6), [[-0.4, -1.4], [0.3, -1.1], [0.3, -0.5], [1.1, 0.1], [1.1, 0.8]], { mode: 'offset' })));
  c.mat(new THREE.Matrix4().makeTranslation(0, top + 0.7, -88.25).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), () => c.add('gold', cutWall([[-24, -17.2], [24, -17.2], [24, 17.2], [-24, 17.2]], [Array.from({ length: 36 }, (_, k) => [Math.cos((k / 36) * 6.28319) * 10.8, Math.sin((k / 36) * 6.28319) * 10.8])], 0.2)));
}

// The great building of Tavatimsa on its own, so each city of the first heaven can raise the same one in its own colours.
// Same measurements as buildPalace; the caller moves and scales it. The back wall is closed, to hold a king's niche.
export const BODY = { P, H: 22, W: 23, Zf: -72, Zb: -104.5, bays: [-0.36, -0.12, 0.12, 0.36].map((f) => f * 32.5) };
export function palaceBody(c, { wall, post, inside }) {
  const { H, W, Zf, Zb, bays } = BODY, mid = (Zf + Zb) / 2;
  c.at(0, P, Zf, 0, 1, () => arcadeWall(c, -W - 0.6, W + 0.6, H, [{ x: 0, w: 8, y0: 0, ys: 8.2, y1: 13, kind: 'cusp', s: 1.35 }], 1.4));
  for (const s of [-1, 1]) {
    wall(s > 0 ? 4 : -24, s > 0 ? 24 : -4, Zf - 0.8, Zf + 0.8, P - 1, 90);
    c.at(s * W, P, mid, (s * Math.PI) / 2, 1, () => arcadeWall(c, -16.2, 16.2, H, bays.flatMap((x) => [{ x, w: 5.6, y0: 0, ys: 4.8, y1: 7.7, s: 0.75, gem: 'aqua' }, { x, w: 5.6, y0: 9, ys: 15.2, y1: 19, s: 0.85 }]), 1.2));
    const x0 = s > 0 ? W - 0.7 : -W - 0.8, x1 = s > 0 ? W + 0.8 : -W + 0.7; let z = Zb - 0.6; for (const q of bays.slice(0, 3)) { wall(x0, x1, z, mid + q - 2.75, P - 1, 90); z = mid + q + 2.75; } wall(x0, x1, z, Zf, P - 1, 90); // three arches lead outside, the fourth meets the wing
    c.add('mosaic', box(0.3, 8, 6), s * (W + 0.45), P, mid + bays[3]);
  }
  c.add('column', box(2 * W + 1.2, H, 1.3), 0, P, Zb); wall(-24, 24, Zb - 0.7, Zb + 0.7, P - 1, 90);
  buildExterior(c, { H, Zf, alone: true, wall, post }); roofDeck(c, P + H);
  c.zone = inside;
  for (const s of [-1, 1]) {
    c.at(s * 4.1, P, Zf + 0.9, s > 0 ? -0.7 : Math.PI + 0.7, [1, 1, s > 0 ? 1 : -1], () => doorLeaf(c, 3.9, 10.6));
    const dx = Math.cos(0.7) * 3.9, dz = Math.sin(0.7) * 3.9; for (let k = 0; k < 6; k++) post(s * (4.1 + (dx * k) / 5), Zf + 0.9 + (dz * k) / 5, 0.32, P, P + 11);
    greatColumn(c, s * 9.6, Zf + 2.4, 13, 0, post);
  }
}

function buildHall(c, { Zf, Zb, W, top }) {
  c.zone = 'hallfloor';
  decal(c, 'hallFloor', 0, P + 0.006, (Zf + Zb) / 2, 2 * W + 1, 34, 0, [47, 34]); decal(c, 'hallFloor', 0, P + 0.006, -67.2, 24, 8.4, 0, [24, 8.4]); decal(c, 'hallFloor', 0, P + 0.006, -108, 78, 4.6, 0, [78, 4.6]);
  c.zone = 'halldeco';
  decal(c, 'medal', 0, P + 0.014, -88, 13, 13); decal(c, 'medal', 0, P + 0.014, -67.6, 5.2, 5.2);
  for (const s of [-1, 1]) { strip(c, s * 8.6, -88, 26, 'z'); decal(c, 'medal', s * 18, P + 0.014, -80, 3, 3); decal(c, 'medal', s * 18, P + 0.014, -92, 3, 3); strip(c, s * 21.1, -88.5, 28, 'z', 1.0); }
  strip(c, 0, -75.8, 15.5, 'x'); strip(c, 0, -100.2, 15.5, 'x');
  c.zone = 'hall';
  // gilded panels and pilasters so the walls are never blank
  const frame = (x, y, z, w, h, ry) => c.at(x, P + y, z, ry, 1, () => { for (const [q, t, d] of [[0, 0.16, 0.12], [0.42, 0.07, 0.08]]) { for (const s of [-1, 1]) c.add('goldPlain', box(t, h - 2 * q, d), s * (w / 2 - q), q, 0.04); for (const Y1 of [q, h - q]) c.add('goldPlain', box(w - 2 * q + t, t, d), 0, Y1 - t / 2, 0.04); } const q = Math.min(w, h) * 0.15; for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.28319, b = k % 2; c.add('goldPlain', leaf(q * (b ? 0.5 : 0.75), q * (b ? 0.8 : 1.35), 0.07), Math.sin(a) * q * 0.8, h / 2 + Math.cos(a) * q * 0.8, 0.05, 0, 1, 0, -a); } gemStone(c, 'emerald', 0, h / 2, 0.08, q * 0.55); });
  for (const s of [-1, 1]) {
    for (const [z, ry] of [[Zb + 0.68, 0], [Zf - 0.75, Math.PI]]) { c.at(s * 9.7, P, z, ry, 1, () => { c.add('column', box(1.5, 20, 0.5)); c.add('gold', loft(rectPoly(1.5, 0.5), [[0.06, 0], [0.12, 0.3], [0.04, 0.5], [0.04, 1.4], [0.12, 1.6], [0, 1.8]], { mode: 'offset' })); c.add('gold', loft(rectPoly(1.5, 0.5), [[0, 18], [0.1, 18.3], [0.05, 18.6], [0.4, 19.8], [0.4, 20]], { mode: 'offset' })); c.add('goldPlain', box(0.12, 16.2, 0.08), -0.5, 1.8, 0.26); c.add('goldPlain', box(0.12, 16.2, 0.08), 0.5, 1.8, 0.26); }); }
    frame(s * 6.6, 15.4, Zb + 0.66, 3.6, 4.4, 0); frame(s * 7, 10.6, Zf - 0.72, 3.4, 8, Math.PI); frame(s * 16, 1, Zf - 0.72, 5, 6.6, Math.PI); frame(s * 16, 10.4, Zf - 0.72, 6, 8.6, Math.PI);
  }
  // colossal columns
  for (const s of [-1, 1]) for (const [k, z] of [-79.5, -88.3, -97].entries()) {
    greatColumn(c, s * 13.2, z, 22, k === 1 ? undefined : -s * Math.PI / 2 + (s > 0 ? 0.5 : -0.5) * (k === 0 ? -1 : 1));
    lotusLamp(c, s * 10.6, P, z + 3.2, 0.95); post(s * 10.6, z + 3.2, 0.65, P, P + 3);
    urn(c, s * 10.5, P, z - 3.3, 1.05); post(s * 10.5, z - 3.3, 0.8, P, P + 3);
  }
  // coffered ceiling with the starry glass dome
  const circ = Array.from({ length: 48 }, (_, k) => [Math.cos((k / 48) * 6.28319) * 10.6, Math.sin((k / 48) * 6.28319) * 10.6]);
  c.mat(new THREE.Matrix4().makeTranslation(0, top - 0.9, -88.25).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), () => c.add('coffer', cutWall([[-W, -16], [W, -16], [W, 16], [-W, 16]], [circ], 0.5)));
  for (let k = -5; k <= 5; k++) for (const s of [-1, 1]) c.add('coffer', box(11.6, 0.8, 0.5), s * 17.2, top - 1.9, -88.25 + k * 3.1);
  for (const s of [-1, 1]) for (const x of [12.2, 17, 21.6]) c.add('gold', box(0.8, 1.1, 32), s * x, top - 2.2, -88.25);
  for (const z of [-73.6, -76.6, -100, -103]) c.add('gold', box(26, 0.9, 0.7), 0, top - 2.0, z);
  c.at(0, top - 1.15, -88.25, 0, 1, () => {
    c.add('gold', lathe([[10.5, 0], [11.9, -0.5], [12.1, -1.5], [11.4, -1.9], [10.9, -1.5], [10.5, -1.1], [10.3, 0.4]].reverse(), 64)); c.add('mosaic', lathe([[10.42, 0.2], [10.5, -1.1]], 64));
    const dome = sheet((u, v) => { const a = u * 6.28319, r = 10.4 * Math.cos(v * 1.45), y = 5.2 * Math.sin(v * 1.45); return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 56, 12, { up: [0, -1, 0], uv: (u, v) => { const r = 0.5 * Math.cos(v * 1.45); return [0.5 + Math.sin(u * 6.28319) * r, 0.5 + Math.cos(u * 6.28319) * r]; } }); c.add('stars', dome);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.28319; c.add('goldPlain', tube(Array.from({ length: 9 }, (_, i) => { const v = (i / 8) * 1.42; return [Math.sin(a) * 10.35 * Math.cos(v), 5.15 * Math.sin(v), Math.cos(a) * 10.35 * Math.cos(v)]; }), [0.24, 0.2, 0.18, 0.17, 0.16, 0.15, 0.14, 0.12, 0.1], 6));
      c.at(0, -0.9, 0, a, 1, () => { gemStone(c, ['emerald', 'sapphire', 'aqua'][k % 3], 0, 0.1, -11.0, 0.3); c.add('gold', leaf(1.5, 1.7, 0.14), 0, 1.0, -10.3); c.add('goldPlain', leaf(0.9, 1.4, 0.1), 0, -0.7, -11.5, 0, 1, 0, Math.PI); });
      c.at(0, -0.9, 0, a + 0.19635, 1, () => { c.add('goldPlain', leaf(0.95, 1.1, 0.1), 0, 1.0, -10.3); c.add('goldPlain', leaf(0.6, 0.9, 0.08), 0, -0.7, -11.5, 0, 1, 0, Math.PI); }); }
    c.add('goldPlain', tube([[0, 5, 0], [0, 0.6, 0]], 0.1, 6)); c.add('goldPlain', lathe([[0.05, -2.2], [0.3, -1.6], [0.14, -1.2], [0.8, -0.5], [1.1, 0.1], [0.4, 0.3], [0.1, 0.8]], 18));
    for (const [n, L, ti, off] of [[10, 2.5, 1.02, 0], [10, 2.4, 0.7, 0.5], [8, 2.1, 0.36, 0]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + off) / n) * 6.2832, 1, () => c.add('petalLamp', petalGeo(1.25, L, ti))); c.add('lamp', ball(0.55, 12), 0, 0.8, 0);
    gemStone(c, 'emerald', 0, -1.5, 0.24, 0.26); gemStone(c, 'emerald', 0, -1.5, -0.24, 0.26, Math.PI);
  });
  // pearl garlands and chandeliers
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[-79.5, -88.3], [-88.3, -97]]) { pearls(c, [s * 11.7, top - 3, z0 - 1.4], [s * 11.7, top - 3, (z0 + z1) / 2], 2.2, 18); pearls(c, [s * 11.7, top - 3, (z0 + z1) / 2], [s * 11.7, top - 3, z1 + 1.4], 2.2, 18); drop(c, s * 11.7, top - 3, (z0 + z1) / 2, 3); }
    pearls(c, [s * 12, top - 3, -76.6], [s * 6, top - 3, -76.6], 2, 20); pearls(c, [s * 6, top - 3, -76.6], [0, top - 3, -76.6], 2, 20); pearls(c, [s * 12, top - 3, -100], [s * 6.5, top - 3, -100], 1.8, 18); drop(c, s * 6.3, top - 3, -100, 2.4); drop(c, s * 6, top - 3, -76.6, 2.6);
    for (const z of [-84, -92.6]) chandelier(c, s * 17.4, top - 2.2, z, 4.5, 1.15);
    for (const z of [-76, -81.5, -87, -92.5, -98]) lantern(c, s * 17.2, GAL - 0.6, z, 1.6, 0.95);
  }
  // gallery: slab, beams and railings
  const slab = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0; c.add('gold', loft(rectPoly(w, d), [[0, -0.62], [0.12, -0.5], [0.12, -0.12]], { mode: 'offset', bottom: true }), (x0 + x1) / 2, GAL, (z0 + z1) / 2); c.add('floor', loft(rectPoly(w, d), [[0.12, -0.12], [0.16, 0]], { mode: 'offset', top: true }), (x0 + x1) / 2, GAL, (z0 + z1) / 2); };
  slab(-19.3, -13.2, Zb + 0.6, -72.7); slab(-22.4, -19.3, -83, -72.7); slab(13.2, 22.4, Zb + 0.6, -72.7); slab(-13.2, 13.2, -78.5, -72.7);
  const rl = (a, b, d, e, o) => rail(c, a, GAL, b, d, GAL, e, { gap: 2.9, ...o });
  for (const s of [-1, 1]) for (const [a, b] of [[-81.2, -86.6], [-90, -95.3], [-98.7, -103.7]]) rl(s * 13.3, a, s * 13.3, b, { lamp: 1 });
  rl(-13.2, -78.4, 13.2, -78.4, { lamp: 2, jewel: true }); rl(-19.3, -84, -19.3, -103.8, {}); wall(-19.55, -19.2, -103.9, -83.6, GAL - 0.3, GAL + 2); wall(-22.5, 22.5, -104, -103.5, GAL - 1, GAL + 3);
  wall(-12, 12, -78.75, -78.25, GAL - 0.5, GAL + 2); for (const s of [-1, 1]) wall(s > 0 ? 13.05 : -13.6, s > 0 ? 13.6 : -13.05, -103.8, -80.5, GAL - 0.5, GAL + 2);
  // stair to the gallery
  c.at(-20.8, P, -101, Math.PI, 1, () => stairs(c, 2.3, 9, 18, { cheek: false }));
  c.at(-19.5, P, -101, 0, 1, () => { rail(c, 0, 0.1, 0, 0, 9, 18, { gap: 3 }); });
  c.mat(new THREE.Matrix4().set(1, 0, 0, -20.85, 0, 1, 0.5, P + 4.5, 0, 0, 1, -92, 0, 0, 0, 1), () => c.add('column', box(2.6, 0.5, 18), 0, -0.95, 0));
  for (let k = 0; k < 9; k++) { const z = -101 + k * 2; wall(-19.65, -19.35, z, z + 2, P + k, P + k + 2.4); if (k < 5) wall(-22.4, -19.4, z + 0.6, z + 2, P - 1, P + k + 0.35 - (k ? 0 : 0.6)); }

  // people
  c.zone = 'folk';
  for (const [x, z, r, m] of [[-6.4, -84, 2.2, 0], [-5.5, -84.6, 2.2, 1], [6.6, -94, -2.8, 2], [7.4, -93.4, -2.8, 0], [17.5, -86, 0.2, 1], [18.4, -86.2, 0.1, 2], [-17, -96, 2.9, 0], [5.4, -70.2, -0.3, 1], [-5.4, -70.2, 0.3, 2]]) { c.at(x, P, z, r, 1, () => F.standing(c, ['silk', 'silkRose', 'silkBlue'][m])); post(x, z, 0.3, P, P + 2); }
  for (const [x, z, r, m] of [[16, -90, -1.6, 1], [15.8, -76, -0.9, 0], [-9, -75.6, 3.1, 2]]) { c.at(x, GAL, z, r, 1, () => F.standing(c, ['silk', 'silkRose', 'silkBlue'][m])); post(x, z, 0.3, GAL, GAL + 2); }
}

// ---------- rear court: naga stair, golden shrine, lotus pools
export const POOLS = [[-36, -17.5, -143, -112], [17.5, 36, -143, -112]];
function buildShrine(c) {
  c.zone = 'shrine';
  const Zs = -110;
  c.at(0, P, -130, 0, 1, () => { plinth(c, 26, 21.4, 4.5, 'column'); }); wall(-13.6, 13.6, -141.4, -119.4, P - 1, SHR);
  c.at(0, P, Zs, 0, 1, () => stairs(c, 12, 4.5, 9.4, { cheek: false }));
  for (const s of [-1, 1]) {
    c.mat(new THREE.Matrix4().set(1, 0, 0, s * 6.7, 0, 1, -4.5 / 9.4, P + 2.25, 0, 0, 1, -114.7, 0, 0, 0, 1), () => c.add('column', loft(rectPoly(1.3, 9.8), [[0, -4], [0, 0], [0.08, 0.1], [0.08, 0.3]], { mode: 'offset', top: true })));
    wall(s > 0 ? 6.05 : -7.4, s > 0 ? 7.4 : -6.05, -120, -106.5, P - 1, P + 8);
    // naga: tail at the top, body down the rail, neck rearing up from a gold pedestal
    const X = s * 6.75, body = [];
    body.push([X + s * 4.6, SHR + 0.75, -119.2], [X + s * 3.2, SHR + 0.62, -119.4], [X + s * 1.4, SHR + 0.75, -119.6]);
    for (let k = 0; k <= 9; k++) { const t = k / 9, z = -119.2 + t * 9.6; body.push([X + s * Math.sin(t * 9) * 0.22, SHR - t * 4.5 + 0.75 + Math.sin(t * 12.5) * 0.28, z]); }
    body.push([X, P + 1.55, -108.7], [X, P + 1.7, -107.4], [X, P + 2.1, -106.6], [X, P + 2.9, -106.5], [X, P + 3.7, -107.0], [X, P + 4.6, -107.35], [X, P + 5.35, -107.0]);
    F.naga(c, new THREE.CatmullRomCurve3(body.map((p) => new THREE.Vector3(...p))).getPoints(54).map((p) => p.toArray()), 1.0);
    c.at(X, P + 5.4, -106.95, 0, 1.25, () => F.nagaHead(c));
    c.add('gold', loft(rectPoly(2.5, 4.4), [[0.2, 0], [0.2, 0.25], [0, 0.45], [0, 1.0], [0.25, 1.2], [0.25, 1.4]], { mode: 'offset', top: true }), X, P, -107.5); gemStone(c, 'emerald', X, P + 0.72, -105.25, 0.2);
    lotusLamp(c, s * 9.6, P, -107.4, 1.05); post(s * 9.6, -107.4, 0.7, P, P + 3); urn(c, s * 11.8, P, -108.6, 1.15); post(s * 11.8, -108.6, 0.85, P, P + 3);
    lotusLamp(c, s * 8.6, SHR, -121, 0.9); post(s * 8.6, -121, 0.6, SHR, SHR + 3); urn(c, s * 11, SHR, -121.4, 0.95); post(s * 11, -121.4, 0.7, SHR, SHR + 3);
    rail(c, s * 12.6, SHR, -120, s * 12.6, SHR, -140, { lamp: 2 }); rail(c, s * 8, SHR, -119.9, s * 12.6, SHR, -119.9, { ends: [0, 0] });
  }
  rail(c, -12.6, SHR, -140.2, 12.6, SHR, -140.2, { lamp: 2 }); decal(c, 'medal', 0, SHR + 0.012, -122.4, 3.6, 3.6);
  // golden pavilion
  c.at(0, SHR, -131, 0, 1, () => {
    const h = 6.4;
    for (const x of [-5.4, -2.9, 2.9, 5.4]) for (const z of [-6, -2, 2, 6]) if (Math.abs(x) > 5 || Math.abs(z) > 5) { c.at(x, 0, z, 0, 1, () => column(c, h, 0.32)); post(x, -131 + z, 0.55, SHR, SHR + 7); }
    c.add('goldGlow', box(12, 0.4, 13.2), 0, h - 0.1, 0); c.add('gold', loft(rectPoly(12, 13.2), [[-0.1, h - 0.5], [0.15, h - 0.3], [0.15, h - 0.05], [0.4, h + 0.15], [0.4, h + 0.4]], { mode: 'offset', top: true }));
    c.at(0, h + 0.4, 0, 0, 1, () => { gable(c, { w: 9.4, h: 7.2, z0: -8.2, z1: 8.6, n: 3, step: 1.4, s: 0.95 }); c.at(0, 0, -0.4, Math.PI / 2, 1, () => gable(c, { w: 7.6, h: 5.4, z0: -8.4, z1: 8.4, n: 3, step: 1.4, s: 0.8 })); c.add('pearl', loft(RED, [[2.3, 3], [2.3, 7.4]]), 0, 0, -0.4); c.at(0, 7.3, -0.4, 0, 1, () => crown(c, 2.5, { tiers: 5, spireH: 7.5 })); });
    c.add('coffer', cutWall([[-3.6, 0], [3.6, 0], [3.6, h], [-3.6, h]], [], 0.3), 0, 0, -4.4); wall(-3.6, 3.6, -136.4, -130.6, SHR, SHR + 8);
    // tiered altar and the image
    let y = 0; for (const [w, d, hh, m] of [[6, 4.6, 0.55, 'gold'], [4.9, 3.7, 0.5, 'goldBig'], [3.9, 3, 0.45, 'gold'], [3.1, 2.5, 0.35, 'goldPlain']]) { c.add(m, loft(rectPoly(w, d), [[0.1, 0], [0.1, hh * 0.2], [-0.06, hh * 0.35], [-0.06, hh * 0.65], [0.1, hh * 0.85], [0.1, hh]], { mode: 'offset', top: true }), 0, y, -2.0); y += hh; }
    for (let k = 0; k < 18; k++) c.at(0, y - 0.05, -2, (k / 18) * 6.283, 1, () => c.add('goldPlain', leaf(0.5, 0.42, 0.06, 0.2), 0, 0, 1.2));
    c.at(0, y, -2.1, 0, 2.05, () => F.buddha(c));
    // radiant aureole
    for (const [s, m, z] of [[1, 'gold', -3.55], [0.85, 'halo', -3.47]]) { const pts = archPts(0, 4.6 * s, y + 1.2 * s, y + 4.9 * s, 'round'); c.add(m, flatPoly([[1.4 * s, y - 0.3], ...pts.slice().reverse(), [-1.4 * s, y - 0.3]], z)); if (m === 'halo') { const q = c.last; q.uv = q.uv.map((t, i) => (i % 2 ? (t - y - 2.3) / 7.4 + 0.5 : t / 7.4 + 0.5)); } }
    archPts(0, 4.7, y + 1.2, y + 5, 'round').forEach(([X, Y1], i, a) => { if (i % 1) return; const p = a[Math.max(0, i - 1)], q = a[Math.min(a.length - 1, i + 1)], an = Math.atan2(q[1] - p[1], q[0] - p[0]); c.add('goldPlain', leaf(0.42, 0.75, 0.07), X, Y1, -3.5, 0, 1, 0, an); });
    for (const s of [-1, 1]) { // curtains and offerings
      const cu = sheet((u, v) => { const gather = Math.pow(Math.sin(Math.min(1, v * 1.35) * 1.57), 1.5), w = lerp(2.5, 0.45, gather) * (v > 0.72 ? lerp(1, 1.9, (v - 0.72) / 0.28) : 1); return [s * (2.75 - u * w), h - 0.5 - v * (h - 0.6), 5.85 + 0.09 * Math.sin(u * 26) * (1 - 0.3 * v)]; }, 30, 14, { up: [0, 0, 1] }); c.add('curtain', cu); c.add('goldPlain', lathe([[0.3, -0.09], [0.34, 0], [0.3, 0.09]], 12), s * 2.5, h - 0.5 - 0.72 * (h - 0.6), 5.85, 0, [1, 1, 0.7]);
      lotusLamp(c, s * 2.6, 0, 1.6, 0.62, 0.8); lotusLamp(c, s * 1.7, 0, 1.9, 0.4, 0.7);
    }
  });
  // lotus pools (water surfaces are added by the water system)
  for (const [x0, x1, z0, z1] of POOLS) {
    c.add('pool', loft(rectPoly(x1 - x0, z1 - z0), [[0, 0], [0, 0.35]], { mode: 'offset', top: true }), (x0 + x1) / 2, P, (z0 + z1) / 2); wall(x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5, P - 1, P + 1.3);
    const o = { jewel: true, lamp: 1, gap: 4.6 }; rail(c, x0, P, z1, x1, P, z1, o); rail(c, x0, P, z0, x1, P, z0, o); rail(c, x0, P, z1, x0, P, z0, { ...o, ends: [0, 0] }); rail(c, x1, P, z1, x1, P, z0, { ...o, ends: [0, 0] });
  }
  openRail(c, -40, P, -147.6, 40, P, -147.6, { lamp: 2 }); for (const s of [-1, 1]) { rail(c, s * 40, P, -85.2, s * 40, P, -103.8, { lamp: 3, ends: [0, 1] }); rail(c, s * 40, P, -108.2, s * 40, P, -147.6, { lamp: 3, ends: [1, 0] }); }
  c.zone = 'folk';
  for (const [x, z, r, m] of [[-2.2, -125, 3.14, 0], [2.2, -125, 3.14, 1], [-3.4, -124, 3.0, 2]]) { c.at(x, SHR, z, r, 1, () => F.kneeling(c, ['silk', 'silkRose', 'silkBlue'][m])); post(x, z, 0.4, SHR, SHR + 1.4); }
  for (const [x, z, r, m] of [[9.6, -111, -2.4, 0], [10.4, -110.6, -2.5, 1], [-10.6, -112, 2.4, 2]]) { c.at(x, P, z, r, 1, () => F.standing(c, ['silk', 'silkRose', 'silkBlue'][m])); post(x, z, 0.3, P, P + 2); }
}
export { arcadeWall, pearls, drop, chandelier, doorLeaf, greatColumn };
