// The palace of King Virupakkha on its turned axes: the same great building as in the other cities, on two terraces with stairs, elephants and nagas.
import { box, loft, lathe, rectPoly } from '../../core/geo.js';
import { stairs, sala } from '../thai.js';
import { palaceBody, BODY } from '../palace.js';
import { cliff, bush } from '../grounds.js';
import { hall, shrine, stupa } from '../h1/village.js';
import { interior } from '../h1/city.js';
import { THEMES } from '../h1/themes.js';
import { lerp } from '../../core/util.js';
import { crystalLamp, goldPost, grandPedestal, dressedElephant, fence } from '../south/front.js';
import { planter } from '../south/gate.js';
import { lotusLamp } from '../south/parts.js';
import { PAL, P1, P2, FOOT, AVE, PSTAIRS, FR, pal } from './layout.js';
import { slab, retain, nagaRail, inPal, palFence, palPerson, pot, wildTree, decal, G } from './parts.js';

const line = (P) => { const o = []; for (let k = 0; k + 1 < P.length; k++) { const [a, b] = P[k], [d, e] = P[k + 1], n = Math.ceil(Math.hypot(d - a, e - b) / 2); for (let q = 0; q < n; q++) o.push([lerp(a, d, q / n), lerp(b, e, q / n)]); } o.push(P[P.length - 1]); return o; };
const plant = (c, x, y, z, k, R, kind) => { const [X, Z] = pal(x, z); planter(c, X, y, Z, k, R, kind); }, tub = (c, x, y, z, k, R) => { const [X, Z] = pal(x, z); pot(c, X, y, Z, k, R); };
const lampPost = (c, x, y, z, k = 1.4) => { inPal(c, () => { c.at(x, y, z, 0, 1, () => goldPost(c, 0.9, 1.5)); crystalLamp(c, x, y + 1.58, z, k); }); FR.post(x, z, 0.8, y - 1, y + 4); };

export function hillside(c, R) {
  const MID = 14.6; c.zone = 'whill'; inPal(c, () => {
    c.wear({ rock: 'rockWild' }, () => { cliff(c, line([[P1.w, P1.z0], [P1.w, 46], [P2.w, 40], [P2.w, P2.z1], [-P2.w, P2.z1], [-P2.w, 40], [-P1.w, 46], [-P1.w, P1.z0]]), -5, P1.y - 1, 131, { bulge: 2.0, flare: 0.26, green: 1.1, max: 420 }); cliff(c, line([[P2.w, P2.z0], [P2.w, P2.z1], [-P2.w, P2.z1], [-P2.w, P2.z0]]), 5, P2.y - 1, 147, { bulge: 2.0, flare: 0.3, green: 1.15, max: 420 }); });
    slab(c, -P2.w, P2.w, P2.z0, P2.z1, P2.y); slab(c, -P1.w, P1.w, P1.z0, P1.z1 - 1, P1.y); slab(c, -FOOT.w, FOOT.w, FOOT.z0, FOOT.z1 - 1, FOOT.y, { base: 7 }); slab(c, -AVE.w, AVE.w, AVE.z0, AVE.z1, AVE.y, { base: 7 });
    for (const s of [-1, 1]) { const S = (a, b, ...r) => (s > 0 ? retain(c, a, b, ...r) : retain(c, -b, -a, ...r)); S(9.8, P1.w, P1.z0, -2, P1.y); S(9.8, P1.w, P1.z1, P1.y - 0.4, MID); S(9.8, P2.w, P2.z0, MID - 0.6, P2.y); S(9.8, FOOT.w + 0.2, FOOT.z1, 0, 4);
      // planted bed between the two walls
      c.add('grass', { ...box(P1.w - 9.8, 0.4, P1.z1 - P2.z0) }, s * (P1.w + 9.8) / 2, MID - 0.45, (P1.z1 + P2.z0) / 2); c.add('marble', loft(rectPoly(P1.w - 9.8, 0.7), [[0, MID - 0.3], [0.08, MID - 0.2], [0.08, MID + 0.02]], { mode: 'offset', top: true }), s * (P1.w + 9.8) / 2, 0, P1.z1 - 0.35); }
    for (const [x, w, z0, z1, y0, y1] of PSTAIRS) c.at(x, y0, z0, 0, 1, () => stairs(c, w * 2, y1 - y0, z0 - z1, { cheek: true, lamp: 2 }));
  });
  for (const [x, w, z0, z1, y0, y1] of PSTAIRS) for (const s of [-1, 1]) FR.wall(x + s * (w + 0.35) - 0.45, x + s * (w + 0.35) + 0.45, z1, z0 + 0.5, y0 - 1, y1 + 3);
  for (const s of [-1, 1]) {
    c.zone = 'whill'; const e = (a, b) => (s > 0 ? [a, b] : [b, a]), rail = (a, b, z, y, o) => { const [p, q] = e(s * a, s * b); palFence(c, p, z, q, z, y, { garland: true, ...o }); };
    if (s > 0) rail(9.8, P1.w - 0.4, P1.z0 - 0.4, P1.y, { gap: 6.4 }); else { rail(9.8, 32.6, P1.z0 - 0.4, P1.y, { gap: 6 }); rail(39.4, P1.w - 0.4, P1.z0 - 0.4, P1.y, { gap: 5 }); }
    rail(9.8, P2.w - 0.4, P2.z0 - 0.4, P2.y, { gap: 6.6 }); FR.wall(Math.min(s * 9.6, s * P1.w), Math.max(s * 9.6, s * P1.w), P1.z1 - 0.9, P1.z1 + 0.35, P1.y - 1, P1.y + 6);
    palFence(c, s * (P1.w - 0.4), P1.z0 - 0.4, s * (P1.w - 0.4), P1.z1, P1.y, { gap: 5 });
    const [g, h] = s > 0 ? [-14, 6.3] : [16, 3.2]; palFence(c, s * (P2.w - 0.4), P2.z0 - 0.4, s * (P2.w - 0.4), g + h, P2.y, { gap: 6.6 }); palFence(c, s * (P2.w - 0.4), g - h, s * (P2.w - 0.4), P2.z1 + 0.5, P2.y, { gap: 7 });
    // the court at the foot: nagas on the rail, lamps, blossom in marble bowls
    palFence(c, s * 9.9, FOOT.z1 + 0.5, s * (FOOT.w - 0.4), FOOT.z1 + 0.5, 4, { gap: 4.2, lamp: 0 }); nagaRail(c, ...pal(s * 19.4, FOOT.z1 + 0.6), ...pal(s * 10.1, FOOT.z1 + 0.6), 4, 0.86, s * 1.2);
    palFence(c, s * (FOOT.w - 0.4), FOOT.z0 - 0.4, s * (AVE.w + 0.6), FOOT.z0 - 0.4, 4, { gap: 5, garland: true, ends: [1, 0] }); palFence(c, s * (AVE.w - 0.35), FOOT.z0 - 0.4, s * (AVE.w - 0.35), AVE.z0 - 1.2, 4, { gap: 6.2, garland: true });
    if (s < 0) palFence(c, -FOOT.w + 0.4, FOOT.z1 + 0.6, -FOOT.w + 0.4, FOOT.z0 - 0.4, 4, { gap: 5.4, garland: true }); else { palFence(c, FOOT.w - 0.4, FOOT.z1 + 0.6, FOOT.w - 0.4, 87.6, 4, { gap: 4.6, garland: true }); palFence(c, FOOT.w - 0.4, 98.6, FOOT.w - 0.4, FOOT.z0 - 0.4, 4, { gap: 5, garland: true }); }
    tub(c, s * 14.6, 4, 82.4, 1.7, R); tub(c, s * 13.6, 4, 102.6, 1.5, R); lampPost(c, s * 11.2, 4, 81.4, 1.5);
    // white elephants on the middle terrace
    c.zone = 'statue'; inPal(c, () => c.at(s * 21, P1.y, 58.6, 0, 1, () => { grandPedestal(c, 4.8, 1.8); c.at(0, 1.8, -0.3, -s * 0.62, 2.15, () => dressedElephant(c)); })); FR.wall(s * 21 - 2.9, s * 21 + 2.9, 55.6, 61.6, P1.y - 1, P1.y + 10); c.zone = 'whill';
    lampPost(c, s * 11.4, P1.y, 61.6); plant(c, s * 30, P1.y, 57.6, 1.8, R, 'pink'); plant(c, s * 44.4, P1.y, 57.6, 2.2, R, 'pink'); tub(c, s * 13.4, P1.y, 56.6, 1.2, R);
    for (let k = 0; k < 5; k++) { const [X, Z] = pal(s * (14 + k * 7.6), 46.5 + (k % 2) * 3); wildTree(c, X, MID - 0.1, Z, 1.9 + R() * 0.7, R, k % 3 === 2 ? 'leaf' : 'pink'); } c.zone = 'grove'; for (let k = 0; k < 15; k++) { const [X, Z] = pal(s * (12 + R() * 34), 42 + R() * 10); bush(c, X, MID - 0.1, Z, 0.7 + R() * 0.7, R, k % 3 ? 'pink' : 'leaf'); }
  }
  palFence(c, -P2.w + 0.4, P2.z1 + 0.5, 39.2, P2.z1 + 0.5, P2.y, { gap: 7 }); palFence(c, 44.8, P2.z1 + 0.5, P2.w - 0.4, P2.z1 + 0.5, P2.y, { gap: 6 });
  c.zone = 'winlay'; inPal(c, () => { decal(c, 'medalLake', 0, 4.016, 92, 17, 17); for (const s of [-1, 1]) decal(c, 'stripLake', s * (AVE.w - 1.5), 4.013, 124, 35, 0.9, Math.PI / 2, [20, 1]); for (const z of [110, 121, 132]) decal(c, 'medalLake', 0, 4.017, z, 5, 5); decal(c, 'medalLake', 0, P1.y + 0.016, 59, 8, 8); for (const s of [-1, 1]) decal(c, 'medalLake', s * 36, P1.y + 0.016, 59, 5, 5); });
  c.zone = 'folk'; for (const [x, y, z, a, m] of [[-3, 4, 98, 3.0, 'silk'], [-1.8, 4, 97.6, 3.1, 'silkRose'], [4.4, 4, 88, 0.2, 'silk'], [5.6, 4, 116, 3.0, 'silk'], [-4.8, 4, 128, 0.1, 'silkRose'], [-3.6, 4, 128.4, 0, 'silk'], [3, P1.y, 60.6, 3.1, 'silk'], [26, P1.y, 60, -1.2, 'silk'], [-14.5, P1.y, 61.4, 0.6, 'silkRose']]) palPerson(c, x, y, z, a, m, 1.15);
  c.zone = 'whill'; for (const s of [-1, 1]) for (const [x, z, w] of [[70, 28, 9], [73, -8, 8], [71, -44, 9]]) { if (s > 0 && z === -8) continue; const [X, Z] = pal(s * x, z); for (let k = 0; k < 4; k++) wildTree(c, X + (R() - 0.5) * 7, 1.6 + R() * 2, Z + (R() - 0.5) * 9, 2.2 + R() * 1.6, R); }
}

export function palace(c, R) {
  const { zf, zb, s: K } = PAL, y = P2.y, kz = (zf - zb) / (BODY.Zf - BODY.Zb), Z = (z) => (z - BODY.Zf) * kz + zf, Y = (v) => (v - BODY.P) * K + y, S = THEMES.pearl; c.zone = 'wpal';
  const W = (x0, x1, z0, z1, y0, y1) => FR.wall(x0 * K, x1 * K, Z(z0), Z(z1), Y(y0), Y(y1)), Po = (x, z, r, y0, y1) => FR.post(x * K, Z(z), r * K, Y(y0), Y(y1)), sx = K / 0.7, sz = (zf - zb) / 24, fx = (z) => zf + (z - 8) * sz;
  inPal(c, () => {
    c.wear({ opal: 'panel' }, () => c.at(0, y - BODY.P * K, zf - BODY.Zf * kz, 0, [K, K, kz], () => palaceBody(c, { wall: W, post: Po, inside: 'palin' })));
    c.zone = 'palin'; c.at(0, y, zf - 8 * sz, 0, [sx, sx, sz], () => interior(c, null, { post: (x, z, r, a, b) => FR.post(x * sx, fx(z), r * sx, y + a, y + b * sx), wall: (x0, x1, z0, z1, a, b) => FR.wall(x0 * sx, x1 * sx, fx(z0), fx(z1), y + a, y + b * sx) }, { weapon: S.weapon, chandelier: S.chandelier, ceiling: S.ceiling }));
    c.zone = 'winlay'; decal(c, 'medalLake', 0, y + 0.016, 30.6, 11, 11); for (const s of [-1, 1]) { decal(c, 'medalLake', s * 36, y + 0.016, 29, 7, 7); decal(c, 'stripLake', s * 35, y + 0.013, 36.4, 48, 1.1, 0, [28, 1]); } decal(c, 'medalLake', 0, y + 0.016, -42, 13, 13);
    c.zone = 'wpal'; for (const s of [-1, 1]) {
      // guest halls beside the palace and behind it, joined by small open pavilions
      c.at(s * 50, y, 12, 0, 1, () => hall(c, { w: 12, d: 13, cross: true, top: 1.2, lod: 0 })); FR.wall(s * 50 - 7, s * 50 + 7, 4.6, 21, y - 1, y + 14);
      c.at(s * 50, y, -26, -s * Math.PI / 2, 1, () => hall(c, { w: 12, d: 14, cross: true, top: 1.3 })); FR.wall(s * 50 - 9.4, s * 50 + 9.4, -33, -19, y - 1, y + 14);
      c.at(s * 34, y, -48, 0, 1, () => shrine(c, 7)); FR.wall(s * 34 - 4.6, s * 34 + 4.6, -52.6, -43.4, y - 1, y + 14); c.at(s * 14, y, -52, 0, 1, () => stupa(c, 1.5, 11)); FR.post(s * 14, -52, 3, y - 1, y + 10);
    }
  });
  for (const s of [-1, 1]) {
    plant(c, s * 26, y, 30, 2.0, R, 'pink'); plant(c, s * 46, y, 31, 2.3, R, 'pink'); plant(c, s * 57, y, 34, 2.0, R, 'leaf'); tub(c, s * 15, y, 34.4, 1.7, R); tub(c, s * 20.6, y, 24.6, 1.4, R); lampPost(c, s * 10.8, y, 36.6);
    for (const [x, z, k, q] of [[20, -38, 2.6, 'pink'], [44, -44, 2.8, 'pink'], [55, -51, 2.6, 'leaf'], [24, -53, 2.4, 'pink'], [38, -36, 2.1, 'leaf']]) plant(c, s * x, y, z, k, R, q); inPal(c, () => c.at(s * 8.6, y, -42, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.4))); FR.post(s * 8.6, -42, 0.95, y - 1, y + 4);
  }
  c.zone = 'folk'; for (const [x, z, a, m] of [[-5.4, 27, 0.2, 'silkRose'], [5.4, 27, -0.2, 'silk'], [12.4, 31, -1.8, 'silk'], [-20, 21, 1.2, 'silk'], [-31, 33, 1.2, 'silk'], [-32.4, 32.6, 1.2, 'silkRose'], [6, -37, 2.4, 'silk'], [40, 26, -0.6, 'silk']]) palPerson(c, x, y, z, a, m, 1.15);
}
