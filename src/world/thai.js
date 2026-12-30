// Thai architectural vocabulary: roofs with chofa and bai raka, redented towers,
// lotus columns, balustrades, pavilions. Each function adds parts to a Builder.
import { spireAt } from '../art/lampfield.js';
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, sweepBar, leaf, flatPoly, rectPoly, redentPoly, circlePoly, ball } from '../core/geo.js';

const RED = redentPoly(1), EDGES = RED.filter(([x, z]) => x > 0 && z > 0).filter(([x, z], k, L) => !L.some(([a, b]) => (a > x + 1e-6 && b >= z - 1e-6) || (a >= x - 1e-6 && b > z + 1e-6)));
const gem = (r, h = 1.35) => loft(circlePoly(r, 6), [[0.05, -r * h], [1, -r * 0.1], [1, r * 0.12], [0.62, r * 0.55]], { top: true });

export function gemStone(c, mat, x, y, z, r, ry = 0, rx = Math.PI / 2) { // faceted jewel in a gold collar, facing +z by default
  c.add('goldPlain', lathe([[r * 1.0, 0], [r * 1.42, 0], [r * 1.42, r * 0.25], [r * 1.12, r * 0.42], [r * 1.0, r * 0.25]], 14), x, y, z, ry, 1, rx);
  c.add(mat, loft(circlePoly(r, 8), [[1.05, 0], [1.05, r * 0.2], [0.62, r * 0.62]], { top: true }), x, y, z, ry, 1, rx);
}

// ---------- spires
const lotusRings = (r, y, n, k, fat) => { const p = []; let R = r, Y0 = y; for (let i = 0; i < n; i++) { const h = R * fat; p.push([R * 0.78, Y0], [R, Y0 + h * 0.25], [R, Y0 + h * 0.5], [R * 0.72, Y0 + h]); Y0 += h; R *= k; } return [p, R, Y0]; };
export const spire = (c, ...o) => gilded(c, () => spireOf(c, ...o));
function spireOf(c, r, h, seg = 12) { // bell, stacked lotus rings, long needle
  const p = [[r * 1.25, 0], [r * 1.25, r * 0.12], [r * 1.02, r * 0.2], [r, r * 0.3], [r * 0.9, r * 0.8], [r * 0.66, r * 1.25], [r * 0.52, r * 1.4], [r * 0.7, r * 1.46], [r * 0.7, r * 1.6]];
  const [q, R, y] = lotusRings(r * 0.56, r * 1.6, 9, 0.86, 0.42);
  const top = [[R * 0.9, y], [R * 0.95, y + (h - y) * 0.1], [R * 0.36, y + (h - y) * 0.62], [R * 0.75, y + (h - y) * 0.64], [R * 0.75, y + (h - y) * 0.67], [R * 0.3, y + (h - y) * 0.69], [R * 0.16, y + (h - y) * 0.88], [R * 0.42, y + (h - y) * 0.9], [R * 0.3, y + (h - y) * 0.94], [0.004, h]];
  c.add('goldPlain', lathe([...p, ...q, ...top], seg));
}
// The classic mondop spire, bottom to top: low stepped roof tiers with deep shadow gaps, a slim four-sided bell,
// ringed lotus cone, then a long needle with small umbrellas. r = half width of the lowest eave, H = total height.
const FAR_PLAN = [[-0.8, 0.9], [0.8, 0.9], [0.9, 0.8], [0.9, -0.8], [0.8, -0.9], [-0.8, -0.9], [-0.9, -0.8], [-0.9, 0.8]];
const CORNERS = [[0.66, 1, 0.12], [0.84, 0.84, Math.PI / 4], [1, 0.66, Math.PI / 2 - 0.12]];
export const crown = (c, r, o) => { let H; gilded(c, () => { H = crownOf(c, r, o); }); if (c.zone !== 'far') spireAt(c, r); return H; };
function crownOf(c, r, { H = r * 6.4, tiers = r > 6 ? 7 : r > 2.4 ? 6 : r > 1.3 ? 5 : r > 0.6 ? 4 : 3, rz = r, lod = r < 1.3 ? 1 : 0, seg = r > 6 ? 20 : r > 2 ? 14 : 7, spireH, gab, petal = 'goldPlain', ring = 'goldPlain' } = {}) { // petal, ring: other materials for the rows of small leaves and the lotus rings
  const far = c.zone === 'far' || c.simple, RP = far ? FAR_PLAN : RED; if (far) seg = 5; // same outline, fewer faces for islands nobody can walk to
  const T = H * 0.35, kz = rz / r, R = (t) => r * (0.24 + 0.76 * Math.pow(1 - t, 1.55)), ys = [0]; // concave profile
  let sum = 0; const hs = Array.from({ length: tiers }, (_, i) => { const h = 1 - (0.42 * i) / tiers; sum += h; return h; }); hs.forEach((h) => ys.push(ys[ys.length - 1] + (h / sum) * T));
  for (let i = 0; i < tiers; i++) {
    const y = ys[i], h = ys[i + 1] - y, e = R(i / tiers), nx = i + 1 < tiers ? R((i + 1) / tiers) : r * 0.2, neck = nx * 0.86, body = i ? e * 0.86 : e * 0.9;
    c.at(0, y, 0, 0, [1, 1, 1 + (kz - 1) * (1 - i / tiers)], () => {
      c.add('coffer', loft(RP, [[body, -0.02 * h], [body, h * 0.34]])); // recessed neck: the dark gap between tiers
      c.add('goldPlain', loft(RP, [[body, h * 0.26], [e * 0.98, h * 0.34], [e, h * 0.38], [e, h * 0.48], [e * 0.975, h * 0.5]]));
      c.add('gold', loft(RP, [[e * 0.975, h * 0.5], [(e * 0.6 + neck * 0.4), h * 0.66], [neck * 1.02, h * 1.0]]));
      const L = Math.min(h * 0.72, e * 0.38); if (far && L < 0.5) return;
      for (let q = 0; q < 4; q++) c.at(0, h * 0.46, 0, (q * Math.PI) / 2, 1, () => {
        for (const [x, z, a] of CORNERS) if (c.simple) { if (a > 0.5 && a < 1) c.add('goldPlain', loft([[-0.5, 0], [0, 0.35], [0.5, 0], [0, -0.35]], [[L * 0.62, -L * 0.1], [L * 0.4, L * 0.55], [0.01, L * 1.2]]), x * e * 0.94, 0, z * e * 0.94, a); } else if (!lod || a > 0.5 && a < 1) c.add('goldPlain', leaf(L * 0.52, L * (lod ? 1.25 : 1.15), L * 0.13, -0.12 * L), x * e * 0.985, 0, z * e * 0.985, a); // upturned corner flames
        const n = lod ? 0 : Math.max(1, Math.round((e * 0.62) / (L * 0.62))); for (let k = 1; k <= n; k++) for (const s of [-1, 1]) c.add(petal, leaf(L * 0.4, L * 0.62, L * 0.1), (s * k * e * 0.6) / (n + 0.4), 0, e * 0.99);
        c.add('goldPlain', leaf(L * 0.95, L * 1.35, L * 0.2), 0, 0, e * 1.0); if (!lod && L > 0.9) gemStone(c, i % 2 ? 'aqua' : 'emerald', 0, L * 0.46, e + L * 0.2, L * 0.12);
      });
    });
  }
  // four-sided bell, sweeping in to a thin neck
  const B = r * 0.215, h1 = H * 0.17, h2 = H * 0.19, h3 = H * 0.29;
  c.at(0, T, 0, 0, 1, () => {
    c.add('goldPlain', loft(RP, [[B * 1.06, -0.02 * h1], [B * 1.12, h1 * 0.03], [B * 1.12, h1 * 0.07], [B * 0.96, h1 * 0.1]]));
    c.add(lod ? 'goldPlain' : 'gold', loft(RP, [[B * 0.96, h1 * 0.1], [B * 0.9, h1 * 0.2], [B * 0.74, h1 * 0.4], [B * 0.6, h1 * 0.62], [B * 0.52, h1 * 0.84]]));
    c.add('goldPlain', loft(RP, [[B * 0.52, h1 * 0.84], [B * 0.7, h1 * 0.87], [B * 0.7, h1 * 0.91], [B * 0.5, h1 * 0.93], [B * 0.6, h1 * 0.96], [B * 0.6, h1]], { top: true }));
  });
  // lotus rings, then the needle
  const p = [], n = lod ? 4 : 9; let rr = B * 0.52, y = T + h1; const dy = h2 / n;
  for (let k = 0; k < n; k++) { p.push([rr * 0.7, y], [rr, y + dy * 0.22], [rr * 0.98, y + dy * 0.5], [rr * 0.66, y + dy * 0.94]); rr *= Math.pow(0.42, 1 / n); y += dy; }
  if (ring !== 'goldPlain') c.add(ring, lathe(p.splice(0), seg));
  const q = rr; p.push([q * 0.8, y], [q * 1.0, y + h3 * 0.06], [q * 0.62, y + h3 * 0.42], [q * 0.8, y + h3 * 0.44], [q * 0.8, y + h3 * 0.46], [q * 0.46, y + h3 * 0.48], [q * 0.3, y + h3 * 0.78], [q * 0.85, y + h3 * 0.795], [q * 0.26, y + h3 * 0.81], [q * 0.62, y + h3 * 0.86], [q * 0.2, y + h3 * 0.872], [q * 0.36, y + h3 * 0.93], [0.004, y + h3]);
  c.add('goldPlain', lathe(p, seg));
  return H;
}

// ---------- gabled roof
const curveY = (t, h, cv = 0.5) => h * (1 - t) * (1 - cv * t); // cv: how strongly the roof sags
const LAY = [[0, 0.57, 0], [0.5, 1.09, -0.05]];
function roofSpan(c, z0, z1, w, h, { s = 1, f = true, b = true, chofa = 1, ped = true, lod = 0, soffit = true, cv = 0.5, tear = false }) {
  const L = z1 - z0, mid = (z0 + z1) / 2, X = (t) => (w / 2) * t, Yl = (t, dy) => curveY(t, h, cv) + dy * h;
  for (const [t0, t1, dy] of LAY) for (const sd of [-1, 1]) {
    const len = Math.hypot(X(t1) - X(t0), Yl(t1, 0) - Yl(t0, 0));
    c.add('tile', sheet((u, v) => { const t = t0 + (t1 - t0) * v; return [sd * X(t), Yl(t, dy), z0 + u * L]; }, 1, lod ? 3 : 6, { up: [0, 1, 0], uv: (u, v) => [u * L, v * len] }));
    c.add('goldPlain', box(0.2 * s, 0.24 * s, L), sd * X(t1), Yl(t1, dy) - 0.15 * s, mid);
    if (!lod && t1 > 1) { const n = Math.floor(L / (0.62 * s)); for (let k = 0; k <= n; k++) c.add('goldPlain', leaf(0.36 * s, 0.5 * s, 0.05 * s), sd * X(t1), Yl(t1, dy) - 0.12 * s, z0 + (k / n) * L, Math.PI / 2, 1, 0, Math.PI); }
  }
  c.add('goldPlain', box(0.34 * s, 0.4 * s, L), 0, h - 0.12 * s, mid);
  if (!lod) { const n = Math.floor(L / (0.9 * s)); for (let k = 1; k < n; k++) c.add('goldPlain', leaf(0.4 * s, 0.62 * s, 0.07 * s), 0, h + 0.22 * s, z0 + (k / n) * L, Math.PI / 2); }
  if (soffit) c.add('mosaic', box(w * 0.98, 0.12, L - 0.3), 0, -0.1 * h * 0.3 - 0.1, mid); // soffit
  for (const [on, z, d] of [[f, z1, 1], [b, z0, -1]]) {
    if (!on) continue;
    c.at(0, 0, z, d > 0 ? 0 : Math.PI, 1, () => {
      for (const sd of [-1, 1]) {
        for (const [t0, t1, dy] of LAY) {
          const n = lod ? 4 : 7, pts = Array.from({ length: n + 1 }, (_, k) => { const t = t0 + ((t1 - t0) * k) / n; return [sd * X(t), Yl(t, dy) - 0.1 * s]; });
          c.add('goldPlain', sweepBar(sd > 0 ? pts : pts.slice().reverse(), 0.42 * s, 0.34 * s));
          const m = Math.max(3, Math.floor(Math.hypot(X(t1) - X(t0), Yl(t1, 0) - Yl(t0, 0)) / (0.62 * s)));
          for (let k = 0; k < m; k += lod ? 2 : 1) { // bai raka: flame fringe riding the gable edge
            const t = t0 + ((t1 - t0) * (k + 0.6)) / m, e = 0.01, a = Math.atan2(Yl(t + e, 0) - Yl(t, 0), X(t + e) - X(t));
            c.add('goldPlain', leaf(0.5 * s, 0.95 * s, 0.09 * s), sd * X(t), Yl(t, dy) + 0.26 * s, 0, 0, sd > 0 ? 1 : [-1, 1, 1], 0, sd * a * 0.62);
          }
          // hang hong: curled finial at each eave tip
          const x = sd * X(t1), y = Yl(t1, dy), q = t1 > 1 ? 1.25 : 0.95;
          c.add('goldPlain', tube([[x - sd * 0.3 * s, y, 0], [x + sd * 0.35 * s * q, y + 0.02 * s, 0], [x + sd * 0.95 * s * q, y + 0.4 * s * q, 0], [x + sd * 1.1 * s * q, y + 1.0 * s * q, 0], [x + sd * 0.86 * s * q, y + 1.45 * s * q, 0], [x + sd * 1.08 * s * q, y + 2.0 * s * q, 0]], [0.22, 0.27, 0.23, 0.17, 0.11, 0.015].map((r) => r * s), lod ? 3 : 6));
        }
      }
      if (chofa) { // chofa: the horn at the ridge
        const q = s * 1.15 * chofa;
        c.add('goldPlain', tube([[0, h - 0.4 * q, -0.3 * q], [0, h + 0.35 * q, 0.18 * q], [0, h + 1.1 * q, 0.62 * q], [0, h + 1.75 * q, 0.52 * q], [0, h + 2.5 * q, 0.2 * q], [0, h + 3.3 * q, 0.22 * q], [0, h + 4.1 * q, 0.62 * q]], [0.26, 0.3, 0.27, 0.2, 0.13, 0.08, 0.012].map((r) => r * q), lod ? 4 : 7));
        c.add('goldPlain', leaf(0.55 * q, 1.0 * q, 0.08 * q), 0, h + 1.15 * q, 0.62 * q, Math.PI / 2, 1, 0, -1.7);
      }
      if (ped) pediment(c, w, h, s, lod, cv, tear, ped === 'frame');
    });
  }
}
function pediment(c, w, h, s, lod, cv, tear, bare = false) { // bare: only the panel, frames and fringe, for gables that bring their own carving
  const pts = [], n = 6, k = 0.985;
  for (let i = n; i >= 0; i--) pts.push([-(w / 2) * (i / n) * k, curveY(i / n, h, cv) * k]);
  for (let i = 1; i <= n; i++) pts.push([(w / 2) * (i / n) * k, curveY(i / n, h, cv) * k]);
  c.add('lace', flatPoly(pts, -0.55 * s)); c.add('lace', flatPoly(pts, -0.6 * s, -1));
  c.add('gold', box(w * 0.99, 0.5 * s, 0.7 * s), 0, -0.28 * s, -0.42 * s);
  const mini = (f, y) => pts.map(([a, b]) => [a * f, b * f + y]);
  for (const [f, y] of [[0.74, h * 0.07], [0.42, h * 0.14]]) { const q = mini(f, y); c.add('goldPlain', sweepBar(q.slice(0, n + 1), 0.16 * s, 0.24 * s), 0, 0, -0.45 * s); c.add('goldPlain', sweepBar(q.slice(n), 0.16 * s, 0.24 * s), 0, 0, -0.45 * s); c.add('goldPlain', box(w * f, 0.15 * s, 0.24 * s), 0, y - 0.06 * s, -0.45 * s); }
  if (lod) return;
  if (!bare) {
  const g = Math.min(w * 0.05, h * 0.085);
  if (tear) { // tall emerald drop in a gold flame frame
    const drop = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.28319, r = Math.sin(a); return [r * (1 - 0.42 * Math.cos(a)) * 0.78, Math.cos(a) * 1.15 + 0.35 * Math.pow(Math.max(0, Math.cos(a)), 6)]; }).reverse();
    c.at(0, h * 0.36, -0.42 * s, 0, 1, () => { c.add('goldPlain', loft(drop, [[1.62, -0.1], [1.62, 0.12], [1.3, 0.3], [1.16, 0.16]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); c.add('emerald', loft(drop, [[1.18, 0.1], [1.12, 0.3], [0.62, 0.66]], { top: true }), 0, 0, 0, 0, 1, Math.PI / 2); });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; c.add('goldPlain', leaf(0.75, 1.5, 0.14), Math.sin(a) * 1.15, h * 0.36 + Math.cos(a) * 1.75, -0.45 * s, 0, 1, 0, -a); }
  } else gemStone(c, 'emerald', 0, h * 0.37, -0.42 * s, g * 1.25);
  if (!tear) for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; c.add('goldPlain', leaf(g * 1.1, g * 2, g * 0.25), Math.sin(a) * g * 1.7, h * 0.37 + Math.cos(a) * g * 1.7, -0.45 * s, 0, 1, 0, -a); }
  if (!tear) for (const sd of [-1, 1]) { gemStone(c, 'aqua', sd * w * 0.17, h * 0.14, -0.42 * s, g * 0.55); gemStone(c, 'sapphire', sd * w * 0.28, h * 0.1, -0.42 * s, g * 0.42); c.add('goldPlain', leaf(g * 1.6, g * 3.2, g * 0.3), sd * w * 0.105, h * 0.1, -0.45 * s, 0, [sd, 1, 1], 0, -sd * 0.35); }
  }
  // hanging fringe under the beam
  const m = Math.floor(w / (0.5 * s)); for (let i = 0; i <= m; i++) { const u = (i / m) * 2 - 1, l = 0.45 + 0.85 * Math.pow(Math.abs(u), 2.2); c.add('goldPlain', leaf(0.46 * s, l * s, 0.06 * s), u * w * 0.48, -0.25 * s, -0.42 * s, 0, 1, 0, Math.PI); }
}
// Telescoping roof: the middle section is highest, each step outward sits lower. Ridge runs along z.
export function gable(c, { w, h, z0, z1, n = 3, step = 1.6, front = true, back = true, s = 1, k = 0.9, lod = 0, chofa = 1, soffit = true, cv = 0.5, ped = true, tear = false }) {
  for (let i = 0; i < n; i++) {
    const j = n - 1 - i, f = Math.pow(k, i);
    c.at(0, -i * 0.12 * s, 0, 0, 1, () => roofSpan(c, z0 + (back ? j * step : 0), z1 - (front ? j * step : 0), w * (1 - i * 0.035), h * f, { s, f: front, b: back, lod, chofa, soffit, cv, ped, tear }));
  }
}

// ---------- columns, windows, plinths, railings
// In the white city everything golden is turned into silver. Spires and columns keep their gold even there.
export const GILT = { gold: 'gold', goldBig: 'goldBig', goldPlain: 'goldPlain', goldSmooth: 'goldSmooth', coffer: 'coffer' }, TOWN = new Set(['tileRed', 'tileGreen', 'tileBlue', 'tileSilver']);
export const gilded = (c, fn) => (c.skin?.goldPlain === 'silverPlain' ? c.wear(GILT, fn) : fn());
export const column = (c, ...o) => gilded(c, () => columnOf(c, ...o));
function columnOf(c, h, r, seg = 0, body = 'pearl') {
  if (TOWN.has(c.skin?.tile)) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [u, v] of EDGES) c.add('goldPlain', box(r * 0.13, h - r * 4.5, r * 0.13), sx * u * r * 0.95, r * 1.1, sz * v * r * 0.95); // golden edges on the redented corners
  const P = RED, b = r * 1.5;
  c.add('goldPlain', loft(P, [[b, 0], [b, r * 0.5], [r * 1.25, r * 0.7], [r * 1.35, r * 0.95], [r * 1.05, r * 1.15]]));
  c.add(body, loft(P, [[r, r * 1.15], [r * 0.9, h - r * 3.4]]));
  c.add('gold', loft(P, [[r * 0.97, h * 0.3], [r * 1.05, h * 0.3 + r * 0.1], [r * 1.05, h * 0.3 + r * 0.8], [r * 0.95, h * 0.3 + r * 0.9]]));
  c.add('goldPlain', loft(P, [[r * 0.92, h - r * 3.4], [r * 1.1, h - r * 3.2], [r * 0.95, h - r * 2.9], [r * 1.15, h - r * 2.1], [r * 1.7, h - r * 0.7], [r * 1.7, h - r * 0.3], [r * 1.45, h]]));
  if (!seg) for (let q = 0; q < 4; q++) c.at(0, h - r * 2.9, 0, (q * Math.PI) / 2, 1, () => c.add('goldPlain', leaf(r * 1.4, r * 2.2, r * 0.18, r * 0.5), 0, 0, r * 1.0));
}
export function windowBay(c, w, h, lit = 'glow') { // glowing opening with a flame-arched crown, facing +z
  c.add(lit, flatPoly([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.72], [0, h * 0.95], [-w / 2, h * 0.72]], 0.02));
  for (const x of [-w * 0.17, w * 0.17]) c.add('goldPlain', box(w * 0.04, h * 0.8, 0.06), x, 0, 0.05);
  for (const y of [0.24, 0.48]) c.add('goldPlain', box(w, h * 0.015, 0.06), 0, h * y, 0.05);
  for (const s of [-1, 1]) c.add('gold', loft(rectPoly(w * 0.16, 0.24), [[0.05, 0], [0.05, 0.2], [0, 0.3], [0, h * 0.7], [0.06, h * 0.73], [0.06, h * 0.78]], { mode: 'offset', top: true }), s * w * 0.58, 0, 0.1);
  c.add('gold', loft(rectPoly(w * 1.35, 0.3), [[0.05, -0.3], [0.1, -0.2], [0.02, -0.02]], { mode: 'offset', top: true }), 0, 0, 0.12);
  c.add('gold', leaf(w * 1.35, h * 0.5, 0.12), 0, h * 0.7, 0.12);
  gemStone(c, 'aqua', 0, h * 0.84, 0.24, w * 0.09);
  for (const s of [-1, 1]) c.add('goldPlain', leaf(w * 0.42, h * 0.3, 0.1), s * w * 0.6, h * 0.76, 0.1, 0, [s, 1, 1], 0, -s * 0.12);
}
export function plinth(c, w, d, h, mat = 'marble', big = false) { // moulded lotus base
  const u = Math.min(h * 0.2, 0.5);
  c.add(mat, loft(rectPoly(w, d), [[u * 1.6, 0], [u * 1.6, u * 0.9], [u * 0.5, u * 1.7], [0, u * 2], [0, h - u * 1.6]], { mode: 'offset' }));
  c.add('gold', loft(rectPoly(w, d), [[0, h - u * 1.6], [u * 0.5, h - u * 1.4], [u * 0.5, h - u * 1.05], [u * 0.1, h - u * 0.95]], { mode: 'offset' }));
  c.add('marble', loft(rectPoly(w, d), [[u * 0.1, h - u * 0.95], [u * 1.2, h - u * 0.4], [u * 1.2, h]], { mode: 'offset' }));
  c.add('floor', loft(rectPoly(w, d), [[u * 1.2, h - 0.001], [u * 1.2, h]], { mode: 'offset', top: true }));
}
const BUD = [[0.12, 0], [0.17, 0.04], [0.17, 0.09], [0.08, 0.14], [0.13, 0.2], [0.19, 0.3], [0.17, 0.4], [0.1, 0.52], [0.04, 0.6], [0.05, 0.63], [0.004, 0.8]];
export function railPost(c, x, y, z, s = 1, lamp = false) {
  c.add('marble', loft(rectPoly(0.34 * s, 0.34 * s), [[0.07, 0], [0.07, 0.16], [0, 0.22], [0, 0.98 * s], [0.06, 1.03 * s], [0.06, 1.12 * s]], { mode: 'offset', top: true }), x, y, z);
  c.add('goldPlain', loft(rectPoly(0.34 * s, 0.34 * s), [[0.012, 0.8 * s], [0.03, 0.82 * s], [0.03, 0.9 * s], [0.012, 0.92 * s]], { mode: 'offset' }), x, y, z);
  if (lamp) lampFinial(c, x, y + 1.12 * s, z, s); else c.add('goldPlain', lathe(BUD.map(([a, b]) => [a * s, b * s]), 9), x, y + 1.12 * s, z);
}
export function lampFinial(c, x, y, z, s = 1) { // crystal lotus lamp
  c.add('goldPlain', lathe([[0.2, 0], [0.3, 0.05], [0.3, 0.12], [0.12, 0.2], [0.24, 0.34], [0.26, 0.4]].map(([a, b]) => [a * s, b * s]), 10), x, y, z);
  c.add('lamp', lathe([[0.2, 0.36], [0.27, 0.52], [0.24, 0.72], [0.12, 0.96], [0.05, 1.08]].map(([a, b]) => [a * s, b * s]), 14, false), x, y, z);
  for (let k = 0; k < 6; k++) c.at(x, y + 0.34 * s, z, (k / 6) * 6.283, 1, () => c.add('goldPlain', leaf(0.2 * s, 0.4 * s, 0.03 * s, 0.05 * s), 0, 0, 0.27 * s));
  c.add('goldPlain', lathe([[0.09, 1.02], [0.12, 1.08], [0.05, 1.16], [0.08, 1.24], [0.004, 1.6]].map(([a, b]) => [a * s, b * s]), 8), x, y, z);
}
// Railing between two points (may slope). `ends` controls the posts at each end.
export function rail(c, x0, y0, z0, x1, y1, z1, { s = 1, gap = 3, lamp = 0, jewel = false, ends = [1, 1] } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / gap)), a = Math.atan2(-(z1 - z0), x1 - x0), dl = L / n, dy = (y1 - y0) / n;
  for (let k = 0; k <= n; k++) if ((k > 0 || ends[0]) && (k < n || ends[1])) railPost(c, x0 + ((x1 - x0) * k) / n, y0 + dy * k, z0 + ((z1 - z0) * k) / n, s, lamp && k % lamp === 0);
  for (let k = 0; k < n; k++) c.at(x0 + ((x1 - x0) * (k + 0.5)) / n, y0 + dy * (k + 0.5), z0 + ((z1 - z0) * (k + 0.5)) / n, a, 1, () => {
    const sh = new THREE.Matrix4().set(1, 0, 0, 0, dy / dl, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); // shear so rails follow stairs
    c.mat(sh, () => {
      c.add('marble', box(dl, 0.18 * s, 0.26 * s)); c.add('marble', box(dl, 0.12 * s, 0.28 * s), 0, 0.84 * s, 0); c.add('goldPlain', box(dl, 0.05 * s, 0.2 * s), 0, 0.78 * s, 0);
      if (jewel) { c.add('mosaic', box(dl - 0.3 * s, 0.6 * s, 0.12 * s), 0, 0.18 * s, 0); for (const f of [1, -1]) gemStone(c, ['emerald', 'sapphire', 'aqua'][k % 3], 0, 0.48 * s, f * 0.07 * s, 0.15 * s, f > 0 ? 0 : Math.PI); }
      else { const m = Math.max(2, Math.round(dl / (0.36 * s))); for (let i = 0; i < m; i++) c.add('marble', loft(rectPoly(0.1 * s, 0.1 * s), [[0.03 * s, 0.17 * s], [-0.012 * s, 0.32 * s], [0.045 * s, 0.5 * s], [-0.012 * s, 0.66 * s], [0.03 * s, 0.8 * s]], { mode: 'offset' }), ((i + 0.5) / m - 0.5) * dl, 0, 0); }
    });
  });
}
export function stairs(c, w, rise, run, { cheek = true, lamp = 0 } = {}) { // climbs from z=0 toward -z
  const n = Math.round(rise / 0.2), h = rise / n, d = run / n;
  for (let i = 0; i < n; i++) { const g = box(w, h * (i + 1) > 1.2 ? 1.2 : h * (i + 1), d + 0.02); c.add('step', g, 0, Math.max(0, h * (i + 1) - 1.2), -d * (i + 0.5)); }
  if (cheek) for (const s of [-1, 1]) {
    const x = s * (w / 2 + 0.35);
    for (const f of [-1, 1]) c.add('marble', flatPoly([[-0.4, -0.3], [run, -0.3], [run, rise], [-0.4, 0]], 0, f), x + f * 0.345, 0, 0, Math.PI / 2);
    c.at(x, 0, 0, 0, 1, () => {
      c.mat(new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, -rise / run, 0, 0, 0, 1, 0, 0, 0, 0, 1), () => c.add('marble', loft(rectPoly(0.7, run + 0.6), [[0, -0.6], [0, 0.1], [0.06, 0.18], [0.06, 0.32]], { mode: 'offset', top: true }), 0, 0, -run / 2 + 0.2));
      rail(c, 0, 0.3, 0.2, 0, rise + 0.3, -run, { gap: 2.6, lamp });
    });
  }
}

// ---------- buildings
// Open square pavilion with a four-gabled roof and tall spire.
export function sala(c, w, { h = 4.6, s = 0.6, tiers = 4, spireH = w * 0.9, open = true, seats = true, lod = 0 } = {}) {
  const a = w / 2 - 0.35, r = w * 0.03 + 0.05;
  if (open) {
    for (const x of [-1, -0.36, 0.36, 1]) for (const z of [-1, -0.36, 0.36, 1]) if (Math.abs(x) === 1 || Math.abs(z) === 1) c.at(x * a, 0, z * a, 0, 1, () => column(c, h, r, lod));
    if (seats) for (const q of [1, 2, 3]) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { c.add('marble', loft(rectPoly(w * 0.52, 0.8), [[0.05, 0], [0, 0.1], [0, 0.4], [0.08, 0.46], [0.08, 0.52]], { mode: 'offset', top: true }), 0, 0, a - 1.0); c.add('silk', box(w * 0.5, 0.12, 0.74), 0, 0.52, a - 1.0); });
  } else {
    c.add('pearl', box(w * 0.8, h, w * 0.8));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { c.at(0, 0.5, w * 0.4, 0, 1, () => windowBay(c, w * 0.2, h * 0.75)); for (const x of [-1, 1]) for (const f of [0.95, 0.45]) c.at(x * a * f, 0, a, 0, 1, () => column(c, h, r, 1)); });
  }
  c.add('mosaic', box(w * 0.98, 0.35, w * 0.98), 0, h - 0.1, 0); c.add('gold', loft(rectPoly(w, w), [[-0.1, h - 0.5], [0.12, h - 0.35], [0.12, h - 0.1], [0.28, h + 0.05], [0.28, h + 0.3]], { mode: 'offset', top: true }));
  if (open && !lod) for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { const m = Math.round(w / 0.42); for (let i = 0; i <= m; i++) { const u = (((i / m) * 3) % 1) * 2 - 1; c.add('goldPlain', leaf(0.4, 0.4 + 0.7 * u * u, 0.05), (i / m - 0.5) * w * 0.94, h - 0.42, a, 0, 1, 0, Math.PI); } });
  c.at(0, h + 0.3, 0, 0, 1, () => {
    const gw = w * 0.62, gh = w * 0.42;
    for (let q = 0; q < 2; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => gable(c, { w: gw, h: gh, z0: -w * 0.6, z1: w * 0.6, n: 2, step: w * 0.1, s, lod }));
    c.add('tile', loft(redentPoly(1), [[w * 0.56, 0], [w * 0.44, w * 0.09], [w * 0.36, w * 0.24]])); c.add('gold', loft(redentPoly(1), [[w * 0.36, w * 0.24], [w * 0.38, w * 0.27], [w * 0.3, w * 0.3], [w * 0.29, w * 0.42]], { top: true }));
    c.at(0, w * 0.4, 0, 0, 1, () => crown(c, w * 0.29, { H: w * 1.75, tiers, lod }));
  });
}
export function arcade(c, L, h, n, d = 1.6, mat = 'marble') { // arched viaduct along x, top at y=0
  const W = L / n, sh = new THREE.Shape(); sh.moveTo(-L / 2, -h); sh.lineTo(L / 2, -h); sh.lineTo(L / 2, 0); sh.lineTo(-L / 2, 0); sh.closePath();
  for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * W, r = W * 0.38, p = new THREE.Path(); p.moveTo(x - r, -h + 0.02); p.lineTo(x + r, -h + 0.02); p.lineTo(x + r, -r - h * 0.12); p.absarc(x, -r - h * 0.12, r, 0, Math.PI, false); p.lineTo(x - r, -h + 0.02); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 8 });
  c.add(mat, { p: Array.from(g.attributes.position.array), n: Array.from(g.attributes.normal.array), uv: Array.from(g.attributes.uv.array), i: Array.from({ length: g.attributes.position.count }, (_, k) => k), c: null }, 0, 0, -d / 2);
  c.add('gold', box(L, 0.18, d + 0.24), 0, -0.24, 0);
}
export { RED, BUD, ball };
