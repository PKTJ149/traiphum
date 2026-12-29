// Guest houses: four-gabled reception halls under a tall tiered spire, joined to the palace
// by covered walkways on the same floor level. Positions live in layout.js (HOUSES).
import { box, loft, lathe, leaf, flatPoly, sheet, rectPoly } from '../core/geo.js';
import { Y, HOUSES, post, wall } from './layout.js';
import { gable, crown, column, windowBay, stairs, rail, gemStone, plinth } from './thai.js';
import { archPts, archTrim, lotusLamp, urn, decal } from './palace.js';
import { pillar, storey, lining } from './facade.js';

const P = Y.palace, ROOF = { cv: 0.76, n: 1, back: false, soffit: false };

function house(c) { // local origin: centre of the floor. -x side faces the palace, +z is the front
  const W = 6.0, sq = rectPoly(W * 2, W * 2), arch = archPts(0, 4.6, 5.0, 8.0, 'cusp');
  for (const x of [-1, 1]) for (const z of [-1, 1]) c.at(x * 5.5, 0, z * 5.5, 0, 1, () => pillar(c, 1.05, 9.8));
  for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => {
    const face = [[2.3, 5], [5, 5], [5, 9.6], [-5, 9.6], [-5, 5], [-2.3, 5], ...arch.filter(([x]) => Math.abs(x) < 2.29)];
    c.at(0, 0, 5.6, 0, 1, () => {
      c.add('filigree', flatPoly(face, 0.16, 1)); c.add('filigree', flatPoly(face, -0.16, -1)); archTrim(c, arch, 0.62, 0.18, q % 2 ? 'aqua' : 'emerald');
      for (const s of [-1, 1]) { c.add('column', box(2.7, 5.1, 0.36), s * 3.65, 0, 0); c.at(s * 3.75, 0.7, 0.2, 0, 1, () => windowBay(c, 1.25, 4.2)); c.at(s * 3.75, 0.7, -0.2, Math.PI, 1, () => windowBay(c, 1.25, 4.2)); c.at(s * 2.45, 0, 0, 0, 1, () => column(c, 5.3, 0.24, 1, 'opal')); }
    });
    for (const s of [-1, 1]) c.at(s * 4.7, 0, 8.05, 0, 1, () => pillar(c, 0.72, 9.6)); // porch pillars on every side
    // two nested gables per side, meeting in the middle
    c.at(0, 12.8, 0, 0, 1, () => gable(c, { ...ROOF, w: 11.4, h: 11.2, z0: 0, z1: 7.2, s: 0.95, ped: false }));
    c.at(0, 10.0, 0, 0, 1, () => gable(c, { ...ROOF, w: 13.2, h: 11.2, z0: 0, z1: 9.3, s: 1.0, ped: true, tear: true })); lining(c, { w: 13.2, h: 11.2, y: 10, cv: 0.76, z0: 5.9, z1: 9.0, d: 0.9 });
  });
  c.add('gold', loft(sq, [[-0.3, 9.4], [0.1, 9.6], [0.1, 9.9], [0.35, 10.1], [0.35, 10.4]], { mode: 'offset', top: true })); c.add('mosaic', box(17, 0.2, 9), 0, 9.75, 0); c.add('mosaic', box(9, 0.2, 17), 0, 9.74, 0);
  c.at(0, 22.4, 0, 0, 1, () => { storey(c, { r: 4.7, d: 4.7, wh: 2.7, rh: 1.6, r2: 3.4, d2: 3.4, g: 0.5 }); c.at(0, 4.3, 0, 0, 1, () => crown(c, 3.75, { H: 25 })); });
  // reception room: medallion floor, silk seats around a low gold table, flowers and a lotus lamp
  decal(c, 'medal', 0, 0.014, 0, 7, 7);
  c.add('goldPlain', lathe([[0.2, 0], [0.7, 0.05], [0.3, 0.2], [0.24, 0.4], [0.85, 0.52], [0.9, 0.6], [0.004, 0.62]], 20)); lotusLamp(c, 0, 0.6, 0, 0.8, 0);
  for (let k = 0; k < 4; k++) c.at(0, 0, 0, Math.PI / 4 + (k * Math.PI) / 2, 1, () => { c.add('gold', loft(rectPoly(2.2, 0.9), [[0.04, 0], [0, 0.1], [0, 0.32], [0.08, 0.4]], { mode: 'offset', top: true }), 0, 0, 2.7); c.add(k % 2 ? 'silkRose' : 'silkBlue', loft(rectPoly(2.1, 0.8), [[0, 0.4], [0.04, 0.48], [0.02, 0.58], [-0.1, 0.62]], { mode: 'offset', top: true }), 0, 0, 2.7); });
  for (const [x, z] of [[4.3, 4.3], [-4.3, -4.3], [4.3, -4.3], [-4.3, 4.3]]) urn(c, x, 0, z, 0.8);
}

// Covered walkway along x, from the palace (x0) to the house (x1)
function walkway(c, x0, x1, cols, open) {
  const L = x1 - x0, m = (x0 + x1) / 2;
  c.add('marble', box(L, 0.36, 4.7), m, -0.48, 0); c.add('gold', box(L, 0.14, 4.85), m, -0.24, 0); c.add('floor', box(L, 0.12, 4.75), m, -0.115, 0);
  for (const z of [-2.15, 2.15]) {
    for (const x of cols) { c.at(x, 0, z, 0, 1, () => column(c, 5.6, 0.27, 1, 'opal')); c.at(x, -3, z, 0, 1, () => c.add('column', loft(rectPoly(0.7, 0.7), [[0.12, 0], [0.12, 0.3], [0, 0.45], [0, 2.4], [0.14, 2.6]], { mode: 'offset' }))); }
    for (let k = 0; k + 1 < cols.length; k++) { const w = cols[k + 1] - cols[k], a = archPts(cols[k] + w / 2, w - 0.5, 4.0, 5.2, 'cusp'); c.at(0, 0, z, 0, 1, () => { const f = [[cols[k + 1] - 0.25, 4], [cols[k + 1], 4], [cols[k + 1], 5.7], [cols[k], 5.7], [cols[k], 4], [cols[k] + 0.25, 4], ...a.slice(1, -1)]; c.add('filigree', flatPoly(f, 0.08, 1)); c.add('filigree', flatPoly(f, -0.08, -1)); }); rail(c, cols[k], 0, z, cols[k + 1], 0, z, { s: 0.85, ends: [0, 0] }); }
    c.add('gold', box(L, 0.4, 0.5), m, 5.6, z);
  }
  for (const x of cols) c.add('gold', box(0.3, 0.3, 4.4), x, 5.6, 0); // open above, so that you look up into the glass
  // two-step roof: the half nearest the palace rides higher, like the wings it grows out of
  c.at(m, 5.9, 0, -Math.PI / 2, 1, () => gable(c, { cv: 0.7, n: 1, back: false, front: open, w: 6.2, h: 4.3, z0: -L / 2, z1: L / 2, s: 0.7, soffit: false, ped: open }));
  c.at(x0 + L * 0.27, 7.7, 0, -Math.PI / 2, 1, () => gable(c, { cv: 0.7, n: 1, back: true, front: true, w: 5.0, h: 3.9, z0: -L * 0.22, z1: L * 0.22, s: 0.62, soffit: false, ped: false }));
}

// The walls and pillars of one house, for the walking map
function solidHouse(X, z) {
  const box2 = (x0, x1, z0, z1, y0, y1) => wall(X + x0, X + x1, z + z0, z + z1, y0, y1);
  for (const k of [-1, 1]) {
    for (const f of [-5.6, 5.6]) { box2(k > 0 ? 2.2 : -6.2, k > 0 ? 6.2 : -2.2, f - 0.35, f + 0.35, P, P + 9); box2(f - 0.35, f + 0.35, k > 0 ? 2.2 : -6.2, k > 0 ? 6.2 : -2.2, P, P + 9); }
    for (const f of [-1, 1]) { post(X + k * 4.7, z + f * 8.05, 0.6, P, P + 9); post(X + k * 8.05, z + f * 4.7, 0.6, P, P + 9); post(X + k * 1.95, z + f * 1.95, 1.0, P, P + 2); post(X + k * 4.3, z + f * 4.3, 0.6, P, P + 2); }
  }
  post(X, z, 1.0, P, P + 2);
}
export { house, walkway, solidHouse };

export function buildGuestHouses(c) {
  c.zone = 'pal';
  for (const { x, z, from, end } of HOUSES) for (const s of [-1, 1]) {
    const cols = []; const a = from + (end ? 3.6 : 0.6), b = x - 8.6, n = Math.max(1, Math.round((b - a) / 3)); for (let k = 0; k <= n; k++) cols.push(a + ((b - a) * k) / n);
    c.at(0, 0, 0, 0, [s, 1, 1], () => {
      c.at(x, Y.t3, z, 0, 1, () => plinth(c, 17.2, 17.2, 3, 'marble'));
      c.at(x, P, z, 0, 1, () => {
        house(c);
        for (const [p, q] of [[-8.3, -2.2], [2.2, 8.3]]) { rail(c, p, 0, 8.3, q, 0, 8.3, { lamp: 2 }); rail(c, -8.3, 0, p, -8.3, 0, q, { lamp: 2, ends: p < 0 ? [0, 1] : [1, 0] }); }
        rail(c, -8.3, 0, -8.3, 8.3, 0, -8.3, { lamp: 2 }); rail(c, 8.3, 0, -8.3, 8.3, 0, 8.3, { lamp: 2, ends: [0, 0] });
      });
      c.at(x, Y.t3, z + 14.4, 0, 1, () => stairs(c, 3.6, 3, 5.8, { lamp: 1 }));
      c.at(0, P, z, 0, 1, () => { c.wear({ tile: 'yamaGlass' }, () => walkway(c, from, x - 6.0, cols, !end)); if (end) { c.at(end, 0.1, 0, Math.PI / 2, 1, () => windowBay(c, 2.7, 6.2)); } });
    });
    // solid parts
    const X = s * x, box2 = (x0, x1, z0, z1, y0, y1) => wall(X + x0, X + x1, z + z0, z + z1, y0, y1);
    box2(-9.3, -2.1, -9.3, 9.3, Y.t3 - 1, P); box2(2.1, 9.3, -9.3, 9.3, Y.t3 - 1, P); box2(-2.1, 2.1, -9.3, 8.2, Y.t3 - 1, P);
    for (const k of [-1, 1]) { box2(k > 0 ? 1.9 : -2.6, k > 0 ? 2.6 : -1.9, 8.6, 14.8, Y.t3 - 1, P + 1); for (const q of cols) post(s * q, z + k * 2.15, 0.42, Y.t3 - 1, P + 6); }
    solidHouse(X, z);
  }
}
