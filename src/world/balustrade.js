// The carved marble balustrade from the reference painting: vase-shaped marble balusters with fine gold rings,
// a carved arcade set with emeralds, square piers with enamel panels, and glowing lotus lamps on top.
import * as THREE from 'three';
import { box, loft, lathe, leaf, rectPoly, circlePoly, cutWall, sweepBar } from '../core/geo.js';
import { gemStone } from './thai.js';
import { archPts, petalGeo } from './palace.js';

const VASE = lathe([[0.05, 0.19], [0.06, 0.28], [0.098, 0.36], [0.112, 0.43], [0.1, 0.5], [0.06, 0.57], [0.046, 0.62], [0.05, 0.7]], 12);
const GOLD = lathe([[0.066, 0.238], [0.078, 0.25], [0.066, 0.262]], 10);
const FOOT = lathe([[0.096, 0.17], [0.096, 0.215], [0.066, 0.238], [0.058, 0.27]], 12), HEAD = lathe([[0.05, 0.6], [0.056, 0.63], [0.094, 0.67], [0.094, 0.7]], 12);
const CAP = lathe([[0.056, 0.575], [0.071, 0.59], [0.056, 0.605]], 10);

const GEM = loft(circlePoly(0.03, 6), [[1, 0], [1, 0.012], [0.55, 0.026]], { top: true }), RIM = loft(circlePoly(0.03, 8), [[1.45, 0], [1.3, 0.016], [1, 0.012]]);

export function lotusLight(c, y, s = 1) { // open lotus of lit petals on a gold dish
  c.add('goldPlain', lathe([[0.13, 0], [0.2, 0.03], [0.1, 0.09], [0.12, 0.13], [0.3, 0.19], [0.32, 0.22], [0.2, 0.22]].map(([a, b]) => [a * s, b * s]), 16), 0, y, 0);
  c.at(0, y + 0.18 * s, 0, 0, s, () => {
    for (const [n, L, t, o] of [[9, 0.42, 1.0, 0], [8, 0.42, 0.62, 0.5], [6, 0.38, 0.26, 0]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * 6.2832, 1, () => c.add('lotusGlow', petalGeo(0.25, L, t, null, null, 2, 4)));
    c.add('lamp', lathe([[0.1, 0.02], [0.13, 0.12], [0.08, 0.24], [0.004, 0.32]], 10, false));
  });
}

export function pier(c, s = 1, lamp = true) { // square marble pier, enamel panel in a gold frame
  const P = rectPoly(0.5, 0.5);
  c.at(0, 0, 0, 0, s, () => {
    c.add('carved', loft(P, [[0.1, -0.5], [0.1, 0.14], [0.05, 0.2], [0.05, 0.24], [0, 0.29], [0, 1.06], [0.05, 1.13], [0.05, 1.17]], { mode: 'offset' }));
    c.add('goldPlain', loft(P, [[0.055, 0.195], [0.075, 0.215], [0.055, 0.24]], { mode: 'offset' }));
    c.add('carved', loft(P, [[0.05, 1.16], [0.11, 1.21], [0.13, 1.23], [0.13, 1.3], [0.06, 1.33]], { mode: 'offset', top: true })); c.add('goldPlain', loft(P, [[0.052, 1.155], [0.078, 1.172], [0.075, 1.19]], { mode: 'offset' })); c.add('goldPlain', loft(P, [[0.131, 1.255], [0.14, 1.265], [0.131, 1.275]], { mode: 'offset' }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => {
      c.add('goldPlain', cutWall([[-0.18, 0.36], [0.18, 0.36], [0.18, 1.01], [-0.18, 1.01]], [[[0.14, 0.4], [-0.14, 0.4], [-0.14, 0.97], [0.14, 0.97]]], 0.05), 0, 0, 0.255);
      c.add('enamel', box(0.29, 0.58, 0.02), 0, 0.395, 0.248);
      c.at(0, 0.685, 0.255, 0, [1, 1.9, 1], () => gemStone(c, 'sapphire', 0, 0, 0, 0.072));
      for (const f of [1, -1]) { c.add('goldPlain', leaf(0.13, 0.13, 0.02, 0, 1), 0, 0.685 + f * 0.145, 0.262, 0, 1, 0, f > 0 ? 0 : Math.PI); for (const e of [1, -1]) c.add('goldPlain', leaf(0.07, 0.13, 0.015, 0, 1), e * 0.085, 0.685 + f * 0.17, 0.262, 0, 1, 0, (f > 0 ? 0 : Math.PI) + -e * f * 0.5); }
    });
    if (lamp) lotusLight(c, 1.32, 1);
  });
}

// Runs along local x from 0 to L at sideways offset z, following the height h(x). posts: [x, scale, lamp]
export function balustrade(c, L, h, z, posts, s = 1) {
  const place = (x, fn) => { const k = (h(Math.min(L, x + 0.05)) - h(Math.max(0, x - 0.05))) / (Math.min(L, x + 0.05) - Math.max(0, x - 0.05)); c.mat(new THREE.Matrix4().set(1, 0, 0, x, k, 1, 0, h(x), 0, 0, 1, z, 0, 0, 0, 1), () => c.at(0, 0, 0, 0, s, fn)); };
  for (const [x, q, lamp] of posts) if (q > 0.01) c.at(x, h(x), z, 0, q * s, () => pier(c, 1, lamp));
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i][0] + 0.26 * posts[i][1] * s, b = posts[i + 1][0] - 0.26 * posts[i + 1][1] * s, n = Math.max(1, Math.round((b - a) / (0.5 * s))), d = (b - a) / n, D = d / s;
    const arch = cutWall([[-D / 2, 0.68], ...archPts(0, D * 0.8, 0.68, 0.9, 'cusp'), [D / 2, 0.68], [D / 2, 0.95], [-D / 2, 0.95]], [], 0.1);
    const edge = [1, -1].map((f) => sweepBar(archPts(0, D * 0.8, 0.68, 0.9, 'cusp'), 0.02, 0.022, f)), petals = 4;
    for (let k = 0; k < n; k++) place(a + (k + 0.5) * d, () => {
      const w = D + 0.012;
      c.add('carved', loft(rectPoly(w, 0.3), [[0, -0.02], [0, 0.17]], { mode: 'offset', top: true })); c.add('goldPlain', box(w, 0.014, 0.312), 0, 0.142, 0);
      c.add('carved', arch); for (const f of [1, -1]) c.add('goldPlain', edge[f > 0 ? 0 : 1], 0, 0, f * 0.047);
      for (const f of [1, -1]) for (let q = 0; q < petals; q++) c.add('carved', leaf(D / petals * 0.98, 0.1, 0.022, 0, f), ((q + 0.5) / petals - 0.5) * D, 0.03, f * 0.152); // row of carved lotus petals
      c.add('carved', box(w, 0.035, 0.26), 0, 0.94, 0); c.add('carved', box(w, 0.13, 0.38), 0, 0.97, 0); c.add('goldPlain', box(w, 0.013, 0.39), 0, 1.028, 0);
    });
    for (let k = 1; k < n; k++) place(a + k * d, () => {
      c.add('carved', VASE); c.add('carved', FOOT); c.add('carved', HEAD); for (let q = 0; q < 6; q++) c.at(0, 0, 0, q * 1.0472, 1, () => c.add('carved', leaf(0.09, 0.15, 0.014, -0.2, 1), 0, 0.275, 0.074, 0, 1, 0.24)); c.add('goldPlain', GOLD); c.add('goldPlain', CAP);
      for (const f of [1, -1]) c.at(0, 0.82, f * 0.05, f > 0 ? 0 : Math.PI, [1, 1.5, 1], () => { c.add('emerald', GEM, 0, 0, 0.002, 0, 1, Math.PI / 2); c.add('goldPlain', RIM, 0, 0, 0, 0, 1, Math.PI / 2); for (const e of [1, -1]) c.add('carved', leaf(0.07, 0.11, 0.016, 0, 1), e * 0.045, -0.03, 0.004, 0, 1, 0, -e * 0.8); });
    });
  }
}
