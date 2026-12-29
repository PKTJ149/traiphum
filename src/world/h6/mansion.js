// A large hall on the plan of a cross, used twice: for the attendant halls on the terraces and for the guest houses of the palace.
// Porches with double gables in front and behind, roofs that fall in three steps to both sides, and a tiered spire over the crossing.
// Drawn on a floor at y = 0. W, D: half width and half depth of the hall, P: depth of the porches, H: height of the pillars, crown: height of the spire
import { loft, redentPoly, box, flatPoly } from '../../core/geo.js';
import { G, S2, each4, lozenge, lantern, pillar, archGold, entab, row, roof, skirt, tower } from './parts.js';

export function mansion(c, { W = 9.5, D = 7.5, P = 3.6, H = 6.4, crown = 9.5, lod = 0, inside = null, solid = null } = {}) {
  const u = W / 9.5, s = 0.5 * u, r = 0.4 * u, eh = 1.15 * u, pw = 4.4 * u, zp = D + P, o = { r, eh, s, lod, lampZ: -1.2 * u, lampS: 0.85 * u }, Y = H + eh;
  for (const f of S2) c.at(0, 0, 0, 0, [1, 1, f], () => {
    row(c, [-W, D], [-pw, D], 0, H, 2, { ...o, lamps: 1, ends: [1, 0] }); row(c, [pw, D], [W, D], 0, H, 2, { ...o, lamps: 1, ends: [0, 1] }); row(c, [-pw, zp], [-pw, D], 0, H, 1, { ...o, ends: [0, 1] }); row(c, [pw, D], [pw, zp], 0, H, 1, { ...o, ends: [1, 0] });
    c.at(0, 0, zp, 0, 1, () => { for (const x of S2) { c.at(x * pw, 0, 0, 0, 1, () => pillar(c, H + 0.5 * u, r * 1.2, lod)); c.at(x * pw * 0.62, 0, -0.1 * u, 0, 1, () => pillar(c, H - 1.3 * u, r * 0.7, lod)); c.at(x * pw * 0.81, 0, 0, 0, 1, () => { c.add('panelRoyal', box(pw * 0.32, 1.4 * u, 0.2 * u), 0, H - 1.25 * u, -0.1 * u); lozenge(c, 'gemIceBlue', 0, H - 0.55 * u, 0.03, 0.24 * u, 0.42 * u); }); }
      archGold(c, pw * 1.2, H - 2.4 * u, H + 0.7 * u, H + 1.3 * u, { s: 0.7 * u, lod }); entab(c, 2 * pw + 0.9 * u, H + 1.0 * u, 1.0 * u, 1.0 * u, { s: 0.5 * u, lod }); lantern(c, 0, H + 0.2 * u, -1.4 * u, 1.25 * u, 1.6 * u, lod); });
    c.at(0, Y + 0.95 * u, 0, 0, 1, () => { roof(c, { w: pw + 1.0 * u, h: 6.6 * u, z0: 1.5 * u, z1: zp + 1.0 * u, s, lod, inset: 1.6, chofa: 1.2 }); roof(c, { w: pw + 1.8 * u, h: 9.0 * u, z0: 1.0 * u, z1: zp - 0.9 * u, s, lod: 1, ped: false, chofa: 1.2 }); });
    if (solid) { for (const x of [W, (W + pw) / 2, pw]) for (const q of S2) solid(q * x, f * D, r * 1.8, H * 0.6); for (const q of S2) { solid(q * pw, f * zp, r * 2, H * 0.6); solid(q * pw * 0.62, f * zp, r * 1.4, H * 0.6); } } });
  row(c, [W, D], [W, -D], 0, H, 4, { ...o, lamps: 2, ends: [0, 0] }); row(c, [-W, -D], [-W, D], 0, H, 4, { ...o, lamps: 2, ends: [0, 0] }); if (solid) for (const q of S2) for (const t of [-0.5, 0, 0.5]) solid(q * W, t * D, r * 1.8, H * 0.6);
  // panes with light behind them close the four corners, the middle stays open to the view
  for (const q of S2) for (const f of S2) { c.add('veilRoyal', flatPoly([[0, 0], [W - pw - 1.4 * u, 0], [W - pw - 1.4 * u, H], [0, H]], 0), q > 0 ? pw + 0.4 * u : -W + 1.0 * u, 0, f * (D - 1.9 * u)); }
  skirt(c, [-W + 3.2 * u, W - 3.2 * u, -D + 3.2 * u, D - 3.2 * u], Y + 3.6 * u, [-W - 1.6 * u, W + 1.6 * u, -D - 1.6 * u, D + 1.6 * u], Y + 0.2 * u, { s, lod });
  for (const q of S2) for (const [x, w, y, h] of [[W + 1.1 * u, 4.9, 0.9, 4.6], [W - 1.7 * u, 4.3, 2.7, 5.2], [W - 4.4 * u, 3.7, 4.5, 5.8]]) c.at(0, Y + y * u, 0, (q * Math.PI) / 2, 1, () => roof(c, { w: w * u, h: h * u, z0: 1 * u, z1: x, s: s * 0.94, lod, inset: 1.2, chofa: 1.2 }));
  // the drum over the crossing with a small gable on every side, and the spire
  c.at(0, Y + 6.6 * u, 0, 0, 1, () => { c.add('wallRoyal', loft(redentPoly(1), [[3.9 * u, -5 * u], [3.7 * u, 2.4 * u]])); c.add(G, loft(redentPoly(1), [[3.75 * u, 2.1 * u], [4.1 * u, 2.4 * u], [4.1 * u, 2.6 * u], [3.0 * u, 2.9 * u]])); each4(c, (q) => { if (q % 2) return; c.at(0, 1.2 * u, 0, 0, 1, () => roof(c, { w: 2.8 * u, h: 3.6 * u, z0: 0, z1: 5.2 * u, s: s * 0.8, lod: 1, inset: 1 })); }); c.at(0, 2.7 * u, 0, 0, 1, () => tower(c, [3.0 * u, 2.5 * u, 2.05 * u], crown, { h: 1.55 * u, tiers: 5 })); });
  inside?.(u); if (!inside) lantern(c, 0, Y, 0, 2.0 * u, 2.6 * u, lod);
}
