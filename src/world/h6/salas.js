// The great halls of the attendant devas. They stand on promontories of the terraces and step down in size from the palace.
import { box, loft, rectPoly } from '../../core/geo.js';
import { post } from '../../core/map.js';
import { HALLS, HF } from './layout.js';
import { MARA } from './skins.js';
import { G, S2, lozenge, rail, pier } from './parts.js';
import { mansion } from './mansion.js';
import { altar } from './vihara.js';
import { harpist } from '../h1/figures.js';
import { musician } from '../figures.js';

export function hall(c, q, middle = null) { // middle: [what stands in the middle instead of the altar, the radius it takes]
  const { W, D, P, m, H0, st } = HF, k = q.size, X = W + m, Z = D + P + m, S = Math.sin(q.ry), C = Math.cos(q.ry), at = (a, b) => [q.x + (C * a + S * b) * k, q.z + (-S * a + C * b) * k], solid = (a, b, r, h) => post(...at(a, b), r * k, q.y - 1, q.y + (H0 + h) * k), lod = q.far ? 1 : 0, w = 3.6; c.zone = 'hall6';
  c.at(q.x, q.y, q.z, q.ry, k, () => {
    const base = rectPoly(2 * X, 2 * Z), ring = (y, t, e = 0) => c.add(G, loft(base, [[e + 0.02, y - t], [e + 0.18, y], [e + 0.02, y + t]], { mode: 'offset' })); c.add('stoneRoyal', loft(base, [[0.35, -1.2], [0.35, 0.18], [0, 0.36], [0, H0 - 0.5], [0.2, H0 - 0.36], [0.2, H0 - 0.02]], { mode: 'offset' })); c.add('floorRoyal', loft(base, [[0.2, H0 - 0.03], [0.2, H0]], { mode: 'offset', top: true })); ring(0.3, 0.12, 0.1); ring(H0 - 0.45, 0.12);
    for (const [a, b, n, ry] of [[X, 0, 7, Math.PI / 2], [-X, 0, 7, -Math.PI / 2]]) c.at(a, 0, b, ry, 1, () => { for (let i = 0; i < n; i++) lozenge(c, 'gemIceBlue', (i - (n - 1) / 2) * 3.2, 1.0, 0.02, 0.4, 0.5); }); for (const f of S2) c.at(0, 0, f * Z, f > 0 ? 0 : Math.PI, 1, () => { for (const s of S2) for (const x of [5.6, 8.6]) lozenge(c, 'gemIceBlue', s * x, 1.0, 0.02, 0.4, 0.5);
      // steps as wide as the porch, on both sides, so that the way leads through the hall
      const n = Math.round((H0 * k) / 0.24); for (let i = 0; i < n; i++) { const h = (H0 * (i + 1)) / n, z = st * (1 - (i + 1) / n), dz = st / n; c.add('stoneRoyal', box(2 * w, h, dz + 0.01), 0, 0, z + dz / 2 - 0.02); if (i % 2) c.add(G, box(2 * w, 0.03, 0.05), 0, h - 0.03, z + dz); }
      const t = 1.15 / k; for (const s of S2) { pier(c, s * (w + 0.3), 0, st + 0.1, 0.9 / k * 1.2, 2.6 / k, { lod: 1 }); rail(c, [s * (w + 0.25), 0.05, st], [s * (w + 0.25), H0, 0.1], { h: t, gap: 9, w: 0.5 / k, lamp: 0, lod: 1 }); rail(c, s > 0 ? [w + 0.25, H0, -0.2] : [-X, H0, -0.2], s > 0 ? [X, H0, -0.2] : [-w - 0.25, H0, -0.2], { h: t, gap: 3.6, w: 0.55 / k, tall: 0.4, lod: 1 }); } });
    for (const s of S2) rail(c, [s * X, H0, s * (Z - 0.2)], [s * X, H0, -s * (Z - 0.2)], { h: 1.15 / k, gap: 4.6, w: 0.55 / k, tall: 0.4, lod: 1, ends: [0, 0] });
    c.at(0, H0, 0, 0, 1, () => mansion(c, { W, D, P, H: 7.0, crown: 11.5, lod, solid, inside: () => { if (middle) middle[0](c); else altar(c, 0, 0, 0, 0.34); if (q.id === 'music') { const z = c.zone; c.zone = 'folk'; for (const [x, a, f] of [[-3.6, 0.5, () => musician(c, 'silkLilac')], [3.6, -0.5, () => harpist(c, 'silkGold')]]) c.at(x, 0, 4.2, a, 1.9 / k, f); c.zone = z; } } })); });
  solid(0, 0, middle ? middle[1] : 2.5, 5); if (q.id === 'music') for (const x of [-3.6, 3.6]) solid(x, 4.2, 0.7, 1.5);
  for (let i = 0; i <= 60; i++) { const t = (i / 30 - 1); for (const s of S2) { solid(s * (X - 0.05), t * Z, 0.3, 1.2); if (Math.abs(t * X) > w + 0.1) solid(t * X, s * (Z - 0.2), 0.3, 1.2); } } for (let i = 0; i <= 10; i++) for (const s of S2) for (const f of S2) solid(s * (w + 0.28), f * (Z + (st * i) / 10), 0.28, 0.6);
}
export function salas(c) { for (const q of HALLS) (q.mara ? c.wear(MARA, () => hall(c, q)) : hall(c, q)); }
