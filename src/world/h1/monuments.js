// The largest things in this heaven: the golden gates and the giant likenesses of the Four Great Kings.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, cutWall, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { crown, gemStone } from '../thai.js';
import { archPts, archTrim } from '../palace.js';
import { cliff, bush } from '../grounds.js';
import { rng, lerp } from '../../core/util.js';
import { leaf, flower, RED, TAU, banner } from './parts.js';
import { king, guardian, risingNaga, harpist, F } from './figures.js';

const G = 'goldPlain', MIX = ['gemRed', 'emerald', 'sapphire', 'aqua'];
const lozenge = (c, m, x, y, z, w, h) => { c.add(G, loft([[-w * 0.66, 0], [0, -h * 0.62], [w * 0.66, 0], [0, h * 0.62]], [[1, 0], [1, 0.09], [0.82, 0.12]]), x, y, z, 0, 1, Math.PI / 2); c.add(m, loft([[-w / 2, 0], [0, -h / 2], [w / 2, 0], [0, h / 2]], [[1, 0.06], [0.5, 0.3]], { top: true }), x, y, z, 0, 1, Math.PI / 2); };
// Pointed golden gate covered with jewels. The opening is 2a wide; the gate stands across z, open along it.
export function goldGate(c, { a = 3.6, gems = MIX, wings = true, flags = false, lod = 0 } = {}) {
  const Y = 11.2, pier = (x, r, h, sp, rows) => c.at(x, 0, 0, 0, 1, () => {
    c.add('marble', loft(RED, [[r * 1.3, 0], [r * 1.3, 0.34], [r * 1.14, 0.7]])); c.add('goldBig', loft(RED, [[r, 0.6], [r, h]])); c.add(G, loft(RED, [[r, 0.7], [r * 1.12, 0.86], [r * 1.12, 1.4], [r, 1.6]])); c.add('gold', loft(RED, [[r, h - 1.3], [r * 1.1, h - 1.15], [r * 1.02, h - 0.8], [r * 1.3, h - 0.2], [r * 1.3, h + 0.14]], { top: true }));
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (const s of [-1, 1]) c.add('gold', box(r * 0.14, h - 2.6, r * 0.12), s * r * 0.68, 1.5, r * 0.97); for (let k = 0; k < rows; k++) { const y = 2.6 + ((h - 5) * (k + 0.5)) / rows + 0.2; lozenge(c, gems[(k + q) % gems.length], 0, y, r * 0.98, r * 0.7, ((h - 5) / rows) * 0.78); } c.add(G, leaf(r * 0.8, 1.6, 0.12), 0, 1.5, r * 1.0); c.add(G, leaf(r * 0.8, 1.5, 0.12), 0, h - 1.4, r * 1.02, 0, 1, 0, Math.PI); });
    c.at(0, h + 0.14, 0, 0, 1, () => crown(c, r * 1.24, { H: sp, tiers: 5, lod: 1, seg: 10 }));
  });
  for (const s of [-1, 1]) { pier(s * (a + 1.55), 1.5, Y - 0.8, 9.5, 3); if (wings) { pier(s * (a + 6.2), 1.15, 7.4, 8.5, 2); pier(s * (a + 9.6), 0.95, 5.6, 7.5, 2); c.add('goldBig', cutWall([[a + 2.8, 0.4], [a + 9.2, 0.4], [a + 9.2, 4.6], [a + 5.2, 5.6], [a + 2.8, 6.6]].map(([x, y]) => [s * x, y]).sort(() => 0), [], 0.8), 0, 0, 0); for (const f of [-1, 1]) { flower(c, s * (a + 4), 3.4, f * 0.42, 0.62, gems[1], 10, f > 0 ? 0 : Math.PI); flower(c, s * (a + 7.9), 2.8, f * 0.42, 0.45, gems[0], 10, f > 0 ? 0 : Math.PI); } } }
  const arch = archPts(0, 2 * a, 6.2, Y - 0.9, 'cusp'); c.add('goldBig', cutWall([[-a - 0.4, 5.8], ...arch, [a + 0.4, 5.8], [a + 0.4, Y + 0.2], [-a - 0.4, Y + 0.2]], [], 1.6)); archTrim(c, arch, 1.15, 0.8, gems[0]);
  c.add('gold', loft(rectPoly(2 * a + 5.4, 2.6), [[0, Y - 0.4], [0.24, Y - 0.2], [0.1, Y], [0.5, Y + 0.5], [0.5, Y + 0.8]], { mode: 'offset', top: true, bottom: true }));
  // the flame gable: nested pointed leaves, the largest jewels in the middle
  const fl = (t) => Math.pow(1 - t, 1.3) + 0.26 * Math.sin(t * Math.PI) * (1 - t * 0.6), og = (w, h, n = 14) => [...Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [w * fl(t), h * t]; }), ...Array.from({ length: n }, (_, k) => { const t = 1 - (k + 1) / n; return [-w * fl(t), h * t]; })], w0 = a + 1.9, h0 = 10.6;
  c.at(0, Y + 0.8, 0, 0, 1, () => {
    c.add('gold', cutWall(og(w0, h0), [], 1.3)); c.add('goldBig', cutWall(og(w0 * 0.8, h0 * 0.8), [], 1.6), 0, 0.2, 0); c.add('gold', cutWall(og(w0 * 0.58, h0 * 0.6), [], 1.9), 0, 0.3, 0);
    for (const f of [-1, 1]) c.at(0, 0, 0, f > 0 ? 0 : Math.PI, 1, () => {
      const E = og(w0, h0, 11); E.forEach(([x, y], k) => { if (k && k < E.length - 1) { const [p, q] = E[k - 1], [r, s] = E[Math.min(E.length - 1, k + 1)], an = Math.atan2(s - q, r - p); c.add(G, leaf(0.95, k === 11 ? 2.6 : 1.7, 0.2), x, y, 0.5, 0, 1, 0, an + Math.PI); } }); // flames round the edge
      const I = og(w0 * 0.69, h0 * 0.7, 6); I.forEach(([x, y], k) => { if (k > 0 && k < I.length - 1) lozenge(c, gems[k % gems.length], x, y + 0.24, 0.84, 0.75, 1.15); });
      lozenge(c, gems[1], 0, 2.4, 1.02, 2.1, 3.3); lozenge(c, gems[0], 0, 5.7, 0.92, 1.4, 2.2); for (const s of [-1, 1]) { lozenge(c, gems[2 % gems.length], s * 1.9, 1.5, 0.98, 1.1, 1.8); lozenge(c, gems[3 % gems.length], s * 3.0, 0.95, 0.86, 0.6, 0.95); }
    });
    c.at(0, h0 - 0.7, 0, 0, 1, () => crown(c, 0.95, { H: 6.6, tiers: 4, lod: 1, seg: 10 })); for (const s of [-1, 1]) c.at(s * (w0 - 0.5), 0, 0, 0, 1, () => crown(c, 0.9, { H: 5.6, tiers: 4, lod: 1, seg: 8 }));
  });
  if (flags) for (const s of [-1, 1]) banner(c, s * (a + 1.55), 8.6, 1.9, 1.7, 5.6);
}

// ---------- the four giant kings, seated in the clouds behind their cities
const STONE = { armour: 'statue', skin: 'statue', velvet: 'statue', hair: 'goldSmooth', silk: 'statue', silkBlue: 'statue', silkRose: 'statue', skinGreen: 'statueDark', skinBrown: 'statueDark', pearlBead: 'statue', dark: 'goldSmooth', lip: 'statue', naga: 'nagaWhite', goldPlain: 'statueGold', gold: 'statueGold' };
export function giantKing(c, id, S, seed) {
  const R = rng(seed), kingly = { red: 'mace', blue: 'lute', pearl: 'trident', emerald: 'vessel' }[id];
  // seat of rock wrapped in water and cloud
  const N = 40, r = S * 0.56, pts = Array.from({ length: N + 1 }, (_, k) => { const a = -(k / N) * TAU, q = r * (0.92 + 0.12 * Math.sin(a * 3 + seed)); return [Math.sin(-a) * q, Math.cos(a) * q]; });
  c.wear({ rock: 'rockWild' }, () => cliff(c, pts, -26, 0.4, seed, { bulge: 3.2, flare: 0.5, green: 0.9 })); c.add('rock', { ...loft(circlePoly(r * 0.98, 30), [[1, -1], [0.9, 0.6], [0.6, 1.2]], { top: true }), c: null });
  for (let k = 0; k < 16; k++) { const a = R() * TAU; bush(c, Math.sin(a) * r * 0.95, 0.4, Math.cos(a) * r * 0.95, 2 + R() * 2, R, 'leaf'); }
  c.wear(STONE, () => {
    c.at(0, 0.6, 0, 0, S, () => { king(c, kingly);
      // robe falling over the seat in long folds
      for (let k = -9; k <= 9; k++) { const a = k * 0.125; c.add('statue', sheet((u, v) => { const w = (u - 0.5) * 0.105, q = 0.5 + 0.1 * v + 0.012 * Math.sin(u * 9 + k); return [Math.sin(a) * q * 1.12 + w * Math.cos(a), 0.13 - v * (0.24 + 0.05 * Math.cos(k * 1.7)), Math.cos(a) * q * 0.92 - w * Math.sin(a) + 0.02 * Math.cos((u - 0.5) * 3)]; }, 5, 6, { up: [0, 0, 1] })); }
      c.add('statueGold', lathe([[0.44, 0.02], [0.53, 0.04], [0.55, 0.08], [0.5, 0.1]], 40), 0, 0, 0.03, 0, [1.14, 1, 0.94]);
      // jewels cut in gold: a broad collar and a girdle
      const y = 0.32, R3 = [0.1, 0.13, 0.165]; for (const [j, q] of R3.entries()) for (let k = 0; k < 15; k++) { const a = (k / 14 - 0.5) * 3.3; c.add('statueGold', leaf(0.052 + j * 0.008, 0.075, 0.012), Math.sin(a) * (q + 0.03), y + 0.262 - j * 0.045 - Math.cos(a) * 0.012, Math.cos(a) * (q * 0.62 + 0.045) + 0.012, a, 1, -0.5, Math.PI); }
      for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; c.add('statueGold', leaf(0.06, 0.1, 0.014), Math.sin(a) * 0.188, y - 0.11, Math.cos(a) * 0.168, a, 1, -0.2, Math.PI); }
      // halo: a thin double ring with rays
      c.at(0, 0.86, -0.12, 0, 1, () => { for (const [q, t] of [[0.37, 0.008], [0.405, 0.004]]) c.add('ring', tube(Array.from({ length: 65 }, (_, k) => [Math.sin((k / 64) * TAU) * q, Math.cos((k / 64) * TAU) * q, 0]), t, 5)); for (let k = 0; k < 32; k++) { const a = (k / 32) * TAU; c.add('statueGold', leaf(0.03, k % 2 ? 0.05 : 0.085, 0.006), Math.sin(a) * 0.41, Math.cos(a) * 0.41, 0, 0, 1, 0, -a); } }); });
    // companions
    if (id === 'red' || id === 'emerald') for (const [x, z, s, a] of [[-0.95, 0.05, 0.4, 0.3], [0.95, 0.05, 0.4, -0.3], [0.78, -0.42, 0.42, -0.15], [-0.78, -0.42, 0.42, 0.15]]) c.at(x * S, -1.5, z * S, a, S * s, () => guardian(c, id === 'red' ? 'kumbhanda' : 'yaksha'));
    if (id === 'blue') for (const [x, z, s, a, fn] of [[-0.9, 0.1, 0.42, 0.35, harpist], [0.9, 0.1, 0.42, -0.35, F.musician], [-0.74, -0.4, 0.44, 0.1, F.standing]]) c.at(x * S, 0, z * S, a, S * s, () => fn(c, 'silk'));
    if (id === 'pearl') for (const s of [-1, 1]) c.at(s * S * 0.92, -5, 0.1 * S, -s * 0.45, 1, () => risingNaga(c, S * 0.082));
  });
}
