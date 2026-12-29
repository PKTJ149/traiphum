// Things only the City of the South has: stone wardens, white lions, parasols, the round busabok, and the hills it stands on.
import * as THREE from 'three';
import { E, C, chain } from '../../core/sdf.js';
import { box, loft, lathe, tube, sheet, cutWall, flatPoly, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { gemStone, crown, stairs, arcade, rail } from '../thai.js';
import { petalGeo, archPts, archTrim, lotusLamp, decal, pearls, drop } from '../palace.js';
import { cliff, bush, ringRail, whiteCol } from '../grounds.js';
import { archBridge } from '../bridge.js';
import { gardenTree } from '../trees.js';
import { leaf, flower, gemLite } from '../h1/parts.js';
import { mace, F } from '../h1/figures.js';
import { lerp } from '../../core/util.js';
import { post } from '../../core/map.js';
import { MAP, TAU, gapsOf } from './layout.js';

export const G = 'goldPlain';
const { sculpt, put, mir, chada, face } = F;

// ---------- giant warden of grey stone dressed in gold, about 1.9 tall with the crown, facing +z. side: which hand holds the mace
export function warden(c, side = 1) {
  const y = 1.1, hy = 1.55, g = (x) => x * side, L = [[g(-0.37), 0.97, 0.12], [g(-0.1), 0.9, 0.26]], R = [[g(0.42), 1.0, 0.04], [g(0.47), 1.06, 0.33]];
  c.wear({ dark: 'stoneDark', lip: 'stoneGrey', hair: 'statueGold', goldPlain: 'statueGold', gold: 'statueGold' }, () => {
    put(c, sculpt('warden' + side, [
      ['stoneGrey', [E([0, hy, 0.018], [0.088, 0.115, 0.097]), E([0, hy - 0.058, 0.036], [0.064, 0.054, 0.062]), C([0, hy + 0.012, 0.114], [0, hy - 0.022, 0.125], 0.01, 0.015), ...mir((s) => [E([s * 0.092, hy - 0.005, 0], [0.014, 0.05, 0.026])]), C([0, y + 0.18, 0], [0, y + 0.36, 0.01], 0.068, 0.056), E([0, y + 0.02, 0.005], [0.165, 0.2, 0.115]), E([0, y + 0.14, 0.02], [0.215, 0.12, 0.125]), C([-0.21, y + 0.2, 0], [0.21, y + 0.2, 0], 0.072), E([-0.08, y + 0.13, 0.095], [0.085, 0.06, 0.045]), E([0.08, y + 0.13, 0.095], [0.085, 0.06, 0.045]),
        ...[[L, -side], [R, side]].flatMap(([[el, ha], s]) => [C([s * 0.24, y + 0.19, 0], el, 0.07, 0.054), C(el, ha, 0.053, 0.037), E([ha[0], ha[1] + 0.01, ha[2] + 0.01], [0.046, 0.05, 0.044])])], 0.032, 0.02],
      ['stoneCloth', [C([0, 0.94, 0], [0, 0.5, 0.01], 0.17, 0.185), ...mir((s) => [C([s * 0.1, 0.8, 0.03], [s * 0.12, 0.1, 0.03], 0.12, 0.13), C([s * 0.19, 0.86, -0.02], [s * 0.27, 0.16, -0.08], 0.05, 0.075)]), C([0.0, 0.9, 0.13], [0.01, 0.12, 0.18], 0.045, 0.06), C([-0.07, 0.9, 0.12], [-0.12, 0.12, 0.15], 0.03, 0.045), C([0.08, 0.9, 0.12], [0.13, 0.12, 0.15], 0.03, 0.045), C([0, 0.8, -0.1], [0, 0.12, -0.16], 0.13, 0.17), ...chain([[g(-0.2), y + 0.24, 0.03], [g(-0.02), y + 0.1, 0.13], [g(0.14), y - 0.12, 0.13]], [0.036, 0.04, 0.036])], 0.045, 0.026],
      ['stoneCloth', [...chain([[g(-0.2), 1.3, -0.06], [g(-0.4), 0.95, -0.2], [g(-0.36), 0.55, -0.26], [g(-0.5), 0.2, -0.3]], [0.05, 0.075, 0.06, 0.02]), ...chain([[g(0.2), 0.9, -0.1], [g(0.36), 0.6, -0.2], [g(0.3), 0.3, -0.24], [g(0.42), 0.08, -0.3]], [0.04, 0.06, 0.05, 0.02])], 0.05, 0.026],
      ['statueGold', [E([0, y - 0.17, 0], [0.19, 0.042, 0.155]), E([0, y - 0.25, 0.01], [0.195, 0.022, 0.165]), E([0, 0.09, 0.02], [0.265, 0.03, 0.225]), ...[[0.78, 0.2, 0.17], [0.6, 0.22, 0.19], [0.42, 0.235, 0.2]].flatMap(([h, w, d]) => [...chain([[-w, h + 0.1, 0.05], [-w * 0.55, h, d], [0, h - 0.045, d + 0.03], [w * 0.55, h, d], [w, h + 0.1, 0.05]], [0.012, 0.016, 0.019, 0.016, 0.012])]), ...[L, R].map(([a, b]) => C(a.map((v, i) => v + (b[i] - v) * 0.62), a.map((v, i) => v + (b[i] - v) * 0.86), 0.058, 0.05)), ...mir((s) => [E([s * 0.12, 0.045, 0.17], [0.07, 0.045, 0.13])])], 0.012, 0.018],
    ]));
    face(c, hy, 0.036); c.at(0, hy + 0.05, 0.004, 0, 1.3, () => chada(c, 0, 0));
    for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) c.add('statueGold', leaf(0.17 - k * 0.02, 0.36 - k * 0.055, 0.03, 0.05), s * (0.26 + k * 0.012), y + 0.21 - k * 0.055, 0.0 - k * 0.01, 0, [s, 1, 1], -0.1, -s * (0.5 + k * 0.42)); c.add('statueGold', leaf(0.09, 0.2, 0.02, -0.03), s * 0.1, hy + 0.0, -0.02, 0, 1, -0.2, -s * 0.5); }
    for (const [j, q] of [0.1, 0.135, 0.17].entries()) for (let k = 0; k < 13; k++) { const a = (k / 12 - 0.5) * 3.1; c.add('statueGold', leaf(0.055 + j * 0.008, 0.08, 0.012), Math.sin(a) * (q + 0.03), y + 0.275 - j * 0.042 - Math.cos(a) * 0.012, Math.cos(a) * (q * 0.62 + 0.045) + 0.01, a, 1, -0.5, Math.PI); }
    for (let k = -4; k <= 4; k++) c.add('statueGold', leaf(0.085, 0.24 - Math.abs(k) * 0.02, 0.02), k * 0.044, y - 0.18, 0.15 - k * k * 0.003, k * 0.16, 1, -0.12, Math.PI);
    c.add('statueGold', leaf(0.15, 0.5, 0.03), 0, y - 0.2, 0.185, 0, 1, -0.06, Math.PI);
    for (const [yy, zz, r] of [[y + 0.09, 0.15, 0.036], [y - 0.17, 0.158, 0.034], [hy + 0.105, 0.135, 0.022]]) gemStone(c, 'gemRed', 0, yy, zz, r);
    c.wear({ gem: 'gemRed' }, () => c.at(g(0.47), 0.02, 0.385, 0, 1, () => { c.add('statueGold', tube([[0, 0, 0], [0, 0.9, 0]], 0.036, 10)); c.add('statueGold', lathe([[0.07, 0], [0.08, 0.03], [0.04, 0.09]], 12)); c.at(0, 0.62, 0, 0, 1, () => mace(c, 0.86, 1.0)); }));
  });
}

// ---------- white marble singha in golden armour, sitting up, about 2.4 tall, facing +z
export function singha(c) {
  put(c, sculpt('singha', [
    ['lionWhite', [E([0, 0.78, -0.18], [0.36, 0.4, 0.66]), ...mir((s) => [E([s * 0.27, 0.5, -0.6], [0.24, 0.44, 0.44]), C([s * 0.34, 0.22, -0.3], [s * 0.36, 0.1, 0.12], 0.14, 0.11), E([s * 0.37, 0.09, 0.2], [0.15, 0.1, 0.2]), C([s * 0.24, 1.0, 0.44], [s * 0.27, 0.5, 0.6], 0.18, 0.13), C([s * 0.27, 0.5, 0.6], [s * 0.28, 0.14, 0.62], 0.125, 0.12), E([s * 0.28, 0.1, 0.74], [0.15, 0.105, 0.21])]), E([0, 0.98, 0.32], [0.38, 0.5, 0.4]), C([0, 1.2, 0.36], [0, 1.6, 0.46], 0.36, 0.32)], 0.13, 0.045],
    ['lionWhite', [E([0, 1.74, 0.36], [0.42, 0.46, 0.27]), E([0, 1.76, 0.54], [0.3, 0.29, 0.28]), E([0, 1.64, 0.82], [0.2, 0.13, 0.17]), E([0, 1.48, 0.74], [0.155, 0.055, 0.16]), C([0, 1.86, 0.74], [0, 1.735, 0.97], 0.075, 0.07), ...mir((s) => [E([s * 0.1, 1.645, 0.9], [0.1, 0.085, 0.1]), E([s * 0.15, 1.905, 0.73], [0.12, 0.05, 0.08]), E([s * 0.23, 1.68, 0.62], [0.1, 0.13, 0.14])])], 0.05, 0.026],
    ['lip', [E([0, 1.545, 0.8], [0.13, 0.035, 0.14])], 0.02, 0.025],
    ['pearlBead', mir((s) => [C([s * 0.1, 1.6, 0.93], [s * 0.1, 1.51, 0.94], 0.026, 0.008), C([s * 0.07, 1.5, 0.87], [s * 0.07, 1.57, 0.89], 0.02, 0.006), E([s * 0.125, 1.835, 0.805], [0.05, 0.038, 0.03])]), 0.004, 0.015],
    ['dark', [...mir((s) => [E([s * 0.122, 1.832, 0.832], [0.022, 0.026, 0.014])]), E([0, 1.745, 1.035], [0.06, 0.036, 0.025])], 0.008, 0.012],
    [G, [...mir((s) => [C([s * 0.04, 1.915, 0.82], [s * 0.24, 1.985, 0.7], 0.034, 0.02), C([s * 0.05, 1.6, 1.0], [s * 0.2, 1.6, 0.93], 0.018, 0.012), ...chain([[s * 0.28, 0.33, 0.6], [s * 0.281, 0.36, 0.6]], [0.155, 0.155]), ...chain([[s * 0.35, 0.16, -0.05], [s * 0.35, 0.18, -0.03]], [0.15, 0.15])]), E([0, 0.8, -0.2], [0.385, 0.425, 0.06])], 0.02, 0.03]]));
  put(c, sculpt('singhatail', [['lionWhite', chain([[0, 0.35, -0.98], [0.1, 0.55, -1.3], [0.05, 1.0, -1.42], [-0.08, 1.35, -1.25]], [0.09, 0.075, 0.06, 0.05]), 0.05, 0.03]]));
  for (let k = 0; k < 5; k++) c.add(G, leaf(0.2, 0.62 - k * 0.06, 0.05), -0.08, 1.28, -1.24, k * 1.25, 1, 0.5, 0); c.add(G, leaf(0.26, 0.8, 0.07), -0.08, 1.3, -1.25, 0, 1, 0, 0.1);
  // mane: two rings of golden flames round the face, then collars down the neck
  for (const [n, r, z, h, w, t] of [[17, 0.3, 0.6, 0.34, 0.17, -0.5], [19, 0.36, 0.44, 0.46, 0.2, -0.25], [17, 0.36, 0.26, 0.56, 0.24, -0.1]]) for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n - 0.5) * TAU * 0.86; c.add(G, leaf(w, h, 0.05, 0.06), Math.sin(a) * r, 1.76 + Math.cos(a) * r * 1.02, z, 0, 1, t, -a); }
  for (const [n, r, y, z, h, tl] of [[17, 0.36, 1.44, 0.4, 0.42, 0.35], [15, 0.38, 1.26, 0.36, 0.4, 0.2]]) for (let k = 0; k < n; k++) { const a = (k / n) * TAU; c.at(0, y, z, a, 1, () => c.add(G, leaf(0.17, h, 0.045, 0.1), 0, 0.02, r, 0, 1, tl, Math.PI)); }
  c.add('gold', lathe([[0.36, 0], [0.405, 0.05], [0.4, 0.12], [0.34, 0.16]], 20), 0, 1.16, 0.37); for (let k = -4; k <= 4; k++) c.at(0, 1.18, 0.36, k * 0.27, 1, () => { c.add(G, leaf(0.2, 0.42 - Math.abs(k) * 0.035, 0.05, 0.04), 0, 0, 0.4, 0, 1, -0.05, Math.PI); if (k % 2 === 0) gemLite(c, 'gemRed', 0, 0.05, 0.405, 0.04); });
  gemStone(c, 'gemRed', 0, 0.96, 0.75, 0.09); gemStone(c, 'gemRed', 0, 2.0, 0.79, 0.045); c.at(0, 2.04, 0.56, 0, 1, () => { for (const [x, h, a] of [[0, 0.62, 0], [-0.1, 0.42, 0.35], [0.1, 0.42, -0.35]]) c.add(G, leaf(0.17, h, 0.05), x, 0, 0.05, 0, 1, -0.2, a); });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) c.add(G, leaf(0.2, 0.42, 0.05), s * 0.37, 1.0 - k * 0.02, 0.16 - k * 0.2, s * 1.5708, 1, -0.1, Math.PI + s * 0.5);
}

// ---------- red parasol with a golden fringe; y0: where the pole starts, h: height of the rim, r: radius
export function parasol(c, h, r, { y0 = 0, tiers = 2 } = {}) {
  c.add(G, lathe([[0.05, y0], [0.06, y0 + 0.05], [0.035, y0 + 0.12], [0.032, h + r * 0.5]], 8));
  for (let t = 0; t < tiers; t++) { const q = r * (1 - t * 0.42), y = h + t * r * 0.42, n = 16; c.add('velvet', lathe([[q, 0.04], [q * 0.98, 0.1], [q * 0.72, q * 0.24], [q * 0.4, q * 0.36], [q * 0.06, q * 0.43]], 24, false), 0, y, 0); c.add('velvet', lathe([[0.03, q * 0.38], [q * 0.4, q * 0.32], [q * 0.97, 0.03]], 24, false), 0, y, 0); c.add('gold', lathe([[q * 0.96, -0.1], [q * 1.01, -0.07], [q * 1.01, 0.08], [q * 0.97, 0.12]], 24), 0, y, 0);
    for (let k = 0; k < n; k++) c.at(0, y, 0, (k / n) * TAU, 1, () => { if (k % 2 === 0) c.add(G, tube([[0, 0.09, q], [0, q * 0.25, q * 0.72], [0, q * 0.37, q * 0.4], [0, q * 0.44, q * 0.05]], 0.018, 4)); c.add(G, leaf(q * 0.3, q * 0.24, 0.02), 0, -0.05, q * 1.0, 0, 1, 0, Math.PI); if (k % 2) c.add(G, leaf(q * 0.17, q * 0.24, 0.02, 0.02), 0, q * 0.2, q * 0.8, 0, 1, -1.05); }); }
  c.add(G, lathe([[0.1, 0], [0.13, 0.05], [0.05, 0.13], [0.08, 0.2], [0.03, 0.34], [0.004, 0.75]], 8), 0, h + r * (tiers > 1 ? 0.64 : 0.4), 0);
}

// ---------- round busabok: ring steps, a circle of columns, two flared round roofs of red tiles and a slender golden spire
export function busabok(c, r = 9, { n = 12, h = 5.6, steps = 3, solid = null } = {}) {
  const S = r / 9; for (let k = 0; k < steps; k++) { const q = r + 1.6 + (steps - 1 - k) * 0.75; c.add('marble', lathe([[q, k * 0.32], [q, k * 0.32 + 0.24], [q + 0.06, k * 0.32 + 0.27], [q + 0.06, k * 0.32 + 0.32]], 60)); c.add('floor', loft(circlePoly(q + 0.04, 60), [[1, k * 0.32 + 0.31], [1, k * 0.32 + 0.32]], { top: true })); c.add(G, lathe([[q + 0.005, k * 0.32 + 0.1], [q + 0.03, k * 0.32 + 0.13], [q + 0.005, k * 0.32 + 0.16]], 60)); }
  const y0 = steps * 0.32; decalRound(c, 'medal', y0 + 0.012, r * 0.62);
  c.at(0, y0, 0, 0, 1, () => {
    for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + 0.5) / n) * TAU, 1, () => c.at(0, 0, r - 0.5, 0, 1, () => { // paired white column with golden foot and lotus head
      c.add('column', lathe([[0.42 * S, 0], [0.42 * S, 0.3], [0.32 * S, 0.42]], 14)); c.add('gold', lathe([[0.32 * S, 0.42], [0.4 * S, 0.5], [0.4 * S, 0.7], [0.27 * S, 0.85], [0.33 * S, 0.98], [0.24 * S, 1.2]], 14)); c.add('column', lathe([[0.24 * S, 1.15], [0.22 * S, h * 0.6], [0.2 * S, h - 1]], 14, false)); c.add('gold', lathe([[0.21 * S, h - 1.05], [0.3 * S, h - 0.95], [0.23 * S, h - 0.8], [0.32 * S, h - 0.45], [0.52 * S, h - 0.15], [0.52 * S, h]], 14)); for (let q = 0; q < 6; q++) c.at(0, h - 0.85, 0, q * 1.047, 1, () => c.add(G, leaf(0.24 * S, 0.6, 0.04, 0.16), 0, 0, 0.23 * S)); gemLite(c, 'gem', 0, 0.6, 0.41 * S, 0.09);
    }));
    // cusped golden arches between the columns
    const L = 2 * (r - 0.5) * Math.sin(Math.PI / n), ar = archPts(0, L - 0.7 * S, h - 1.5, h - 0.35, 'cusp'); for (let k = 0; k < n; k++) c.at(0, 0, 0, (k / n) * TAU, 1, () => c.at(0, 0, (r - 0.5) * Math.cos(Math.PI / n), 0, 1, () => { c.add('gold', cutWall([[-L / 2, h - 1.5], ...ar, [L / 2, h - 1.5], [L / 2, h + 0.1], [-L / 2, h + 0.1]], [], 0.2)); archTrim(c, ar, 0.42, 0.12, 'gem'); pearls(c, [-L * 0.42, h - 1.2, 0.2], [L * 0.42, h - 1.2, 0.2], 0.34, 14); }));
    c.add('gold', lathe([[r - 0.9, h], [r - 0.2, h - 0.05], [r, h + 0.1], [r, h + 0.35], [r + 0.25, h + 0.5], [r + 0.25, h + 0.75]], 60)); c.add('mosaic', loft(circlePoly(r - 0.3, 48), [[1, h + 0.05], [1, h + 0.06]], { bottom: true }));
    const ribs = n, roof = (R0, R1, y, H, fl) => { const P = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [R0 + (R1 - R0) * t, y + H * (0.28 * t + 0.72 * Math.pow(t, 1.9))]; });
      c.add('tile', lathe(P, ribs * 5, false)); c.add('coffer', lathe([[R1, y + 0.1], [R0 - 0.05, y - 0.06]], ribs * 2)); c.add('gold', lathe([[R0 - 0.1, y - 0.26], [R0 + 0.06, y - 0.2], [R0 + 0.1, y + 0.08], [R0 - 0.06, y + 0.14]], ribs * 4));
      for (let k = 0; k < ribs * 4; k++) c.at(0, y - 0.12, 0, (k / (ribs * 4)) * TAU, 1, () => c.add(G, leaf(R0 * 0.14, 0.42 * S + 0.1, 0.04), 0, 0, R0 + 0.06, 0, 1, 0, Math.PI));
      for (let k = 0; k < ribs; k++) c.at(0, 0, 0, ((k + 0.5) / ribs) * TAU, 1, () => { c.add(G, tube([[0, y + 0.02, R0 + 0.1], ...P.slice(1).map(([q, w]) => [0, w + 0.08, q])], 0.13 * S, 6)); c.add(G, leaf(0.42 * S, fl, 0.12, 0.34), 0, y + 0.02, R0 - 0.05, 0, 1, 0.28); c.add(G, leaf(0.26 * S, fl * 0.55, 0.08, 0.2), 0, P[4][1], P[4][0], 0, 1, 0.1); }); };
    roof(r + 1.9, r * 0.56, h + 0.75, r * 0.36, 1.5 * S); const y1 = h + 0.75 + r * 0.36;
    c.add('gold', lathe([[r * 0.57, y1 - 0.2], [r * 0.6, y1], [r * 0.54, y1 + 0.2], [r * 0.52, y1 + r * 0.17], [r * 0.58, y1 + r * 0.2], [r * 0.6, y1 + r * 0.24]], 48)); for (let k = 0; k < n * 2; k++) c.at(0, y1 + r * 0.1, 0, (k / (n * 2)) * TAU, 1, () => flower(c, 0, 0, r * 0.53, r * 0.028));
    roof(r * 0.72, r * 0.15, y1 + r * 0.24, r * 0.4, 1.1 * S); const y2 = y1 + r * 0.62; c.add('gold', lathe([[r * 0.18, y2 - 0.2], [r * 0.2, y2], [r * 0.15, y2 + 0.2], [r * 0.15, y2 + r * 0.09], [r * 0.2, y2 + r * 0.12]], 24)); c.at(0, y2 + r * 0.12, 0, 0, 1, () => crown(c, r * 0.2, { H: r * 1.15, tiers: 5, lod: 0, seg: 14 }));
    c.add(G, tube([[0, h, 0], [0, h - 1.5, 0]], 0.05, 5)); c.add('lamp', lathe([[0.1, -0.7], [0.4, -0.35], [0.42, 0], [0.1, 0.3]], 14, false), 0, h - 1.7, 0); for (let k = 0; k < 8; k++) c.at(0, h - 1.7, 0, (k / 8) * TAU, 1, () => c.add(G, leaf(0.28, 0.8, 0.04, 0.08), 0, -0.65, 0.42));
    if (solid) for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * TAU; solid(Math.sin(a) * (r - 0.5), Math.cos(a) * (r - 0.5), 0.45 * S); }
  });
}
export const decalRound = (c, m, y, r) => decal(c, m, 0, y, 0, r * 2, r * 2);

// ---------- hills: rock below, marble rim, paved top. gaps: open directions in the railing
export function hill(c, P, seed, { rails = true, base = -5, gaps = gapsOf(P) } = {}) {
  const { x, z, r, y } = P, N = 44, pts = Array.from({ length: N + 1 }, (_, k) => { const a = -(k / N) * TAU, q = r * (0.985 + 0.03 * Math.sin(a * 5 + seed) + 0.02 * Math.sin(a * 9 + seed * 2)); return [x + Math.sin(-a) * q, z + Math.cos(a) * q]; });
  c.wear({ rock: 'rockWild' }, () => cliff(c, pts, base, y - 0.9, seed * 13 + 5, { bulge: 1.0 + y * 0.07, flare: y > 9 ? 0.32 : 0.2, green: 1.05, max: 260 }));
  c.add('marble', loft(circlePoly(r, 60), [[1.03, y - 1.35], [1.03, y - 1.05], [1.0, y - 0.95], [1.0, y - 0.35], [1.02, y - 0.25], [1.02, y - 0.04]]), x, 0, z); c.add(G, loft(circlePoly(r, 60), [[1.002, y - 0.72], [1.008, y - 0.66], [1.002, y - 0.6]]), x, 0, z);
  const ring = (m, r0, r1, dy, u = 1) => c.add(m, sheet((p, q) => { const a = p * TAU, s = lerp(r0, r1, q); return [x + Math.sin(a) * s, y + dy, z + Math.cos(a) * s]; }, 64, 1, { up: [0, 1, 0], uv: (p, q) => [p * TAU * r1 * u, q * (r1 - r0) * u] }));
  c.add('floor', loft(circlePoly(r, 60), [[1.02, y - 0.04], [1.02, y]], { top: true }), x, 0, z); // the whole top is paved; lawns lie on it in marble borders
  if (rails) { ringRail(c, x, z, r, y, { gaps, posts: Math.round(r * 1.5), lamp: 3, inner: 0.5 }); ringPosts(x, z, r - 0.5, y, gaps); }
  return { gaps, ring };
}
export function ringPosts(x, z, r, y, gaps) { const n = Math.ceil((TAU * r) / 0.75); for (let k = 0; k < n; k++) { const a = (k / n) * TAU; if (gaps.some(([g, w]) => Math.abs(((a - g + Math.PI * 5) % TAU) - Math.PI) < w - 0.04)) continue; post(x + Math.sin(a) * r, z + Math.cos(a) * r, 0.4, y - 1.2, y + 3); } }
// curved lawn with a marble edge, planted with red blossom; a0..a1: directions, r0..r1: distance from the centre
export function lawn(c, x, y, z, a0, a1, r0, r1, R, { trees = 2, size = 2, kinds = ['pink'], solid = true, bushes = 6 } = {}) {
  const n = Math.max(4, Math.ceil(((a1 - a0) * r1) / 1.4)), at = (a, r, h = 0) => [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r], H = 0.5;
  for (const [r, s] of [[r0, -1], [r1, 1]]) { c.add('marble', sheet((u, v) => at(lerp(a0, a1, u), r, v * H), n, 1, { up: [0, 0, 1], uv: (u, v) => [u * (a1 - a0) * r, v * H] })); c.add('marble', sheet((u, v) => at(lerp(a0, a1, u), r - s * v * 0.34, H), n, 1, { up: [0, 1, 0] })); }
  for (const a of [a0, a1]) c.at(...at(a, (r0 + r1) / 2), a, 1, () => c.add('marble', box(0.34, H, r1 - r0)));
  c.wear({}, () => { const g = sheet((u, v) => at(lerp(a0, a1, u), lerp(r0 + 0.3, r1 - 0.3, v), H - 0.06 + 0.22 * Math.sin(v * Math.PI)), n, 3, { up: [0, 1, 0], uv: (u, v) => [u * (a1 - a0) * r1, v * (r1 - r0)] }); c.add('grass', whiteCol(g)); });
  const z0 = c.zone; c.zone = 'grove'; for (let k = 0; k < trees; k++) { const a = lerp(a0, a1, (k + 0.5) / trees), r = lerp(r0, r1, 0.4 + R() * 0.2), [X, , Z] = at(a, r); gardenTree(c, X, y + H, Z, size * (0.85 + R() * 0.35), R, kinds[k % kinds.length], { rootR: 1, style: ['wide', 'mid', 'giant', 'lean'][Math.floor(R() * 4)] }); }
  for (let k = 0; k < bushes; k++) { const [X, , Z] = at(lerp(a0 + 0.06, a1 - 0.06, R()), lerp(r0 + 0.8, r1 - 0.8, R())); bush(c, X, y + H - 0.05, Z, 0.55 + R() * 0.7, R, R() < 0.6 ? 'pink' : 'leaf'); } c.zone = z0;
  if (solid) { const m = Math.ceil(((a1 - a0) * r1) / 0.8); for (let k = 0; k <= m; k++) for (const r of [r0 + 0.2, r1 - 0.2]) { const [X, , Z] = at(lerp(a0, a1, k / m), r); post(X, Z, 0.42, y - 1, y + 3); } const q = Math.ceil((r1 - r0) / 0.8); for (let k = 0; k <= q; k++) for (const a of [a0, a1]) { const [X, , Z] = at(a, lerp(r0, r1, k / q)); post(X, Z, 0.42, y - 1, y + 3); } }
}

// ---------- ways between the islands
export function sideWalls(b, y0 = 1.5, y1 = 2, map = MAP) { const f = map.frame(b.ax, 0, b.az, Math.atan2(-b.dz, b.dx)), m = Math.ceil(b.len / 2); for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const p = b.h(i / m), q = b.h((i + 1) / m); f.wall((i / m) * b.len, ((i + 1) / m) * b.len, s > 0 ? b.w - 0.5 : -b.w, s > 0 ? b.w : -b.w + 0.5, Math.min(p, q) - y0, Math.max(p, q) + y1); } }
export function bridge(c, b, base = -3, map = MAP, { bands = true } = {}) { // map: the walk map of the city the bridge stands in
  const seg = Math.max(2, Math.round(b.len / 13)) * 2; archBridge(c, b, b.h, { n: 32, gems: Math.round(b.len / 5), flowers: Math.round(b.len / 12), posts: Array.from({ length: seg + 1 }, (_, i) => i / seg), s: 1.35 });
  const L = b.len - 1, n = Math.max(2, Math.round(L / 11)), H = Math.max(b.y0, b.y1) - base, top = Math.min(b.y0, b.y1), k = (b.y1 - b.y0) / b.len; // tall arches carry the deck
  c.at(b.ax + (b.dx * b.len) / 2, (b.y0 + b.y1) / 2 - 1.1, b.az + (b.dz * b.len) / 2, Math.atan2(-b.dz, b.dx), 1, () => c.mat(new THREE.Matrix4().set(1, 0, 0, 0, k, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), () => { arcade(c, L, H, n, 2 * b.w - 1.4, 'wallStone'); if (bands) for (let i = 1; i < n; i++) for (const s of [-1, 1]) c.add('goldPlain', loft(rectPoly(0.9, 0.44), [[0.08, -top - 1], [0, -top + 0.4], [0, -1.2], [0.18, -0.8], [0.18, -0.3]], { mode: 'offset', top: true }), -L / 2 + (i * L) / n, 0, s * (b.w - 0.6)); }));
  sideWalls(b, 1.5, 2, map);
}
export function climb(c, b, base = -3, map = MAP) { // broad marble stair on its own arch, with railings
  const rise = b.y1 - b.y0, run = b.len, w = b.w;
  c.at(b.ax, b.y0, b.az, Math.atan2(-b.dx, -b.dz), 1, () => { stairs(c, w * 2 - 0.9, rise, run, { cheek: true, lamp: 2 });
    const H = b.y0 - base, r = run * 0.3, arch = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (k / 12); return [run * 0.52 + Math.cos(a) * r, -H * 0.55 + Math.sin(a) * Math.min(H * 0.5 + rise * 0.22, r)]; });
    c.mat(new THREE.Matrix4().makeRotationY(Math.PI / 2), () => c.add('wallStone', cutWall([[-0.6, -H], [run + 0.8, -H], [run + 0.8, rise - 0.4], [run, rise - 0.4], [0, -0.35], [-0.6, -0.35]], [[[run * 0.52 + r, -H + 0.05], ...arch.slice(), [run * 0.52 - r, -H + 0.05]].reverse()], w * 2 + 0.3))); });
  sideWalls(b, 1.5, 2, map);
}
export { decal, pearls, drop, lotusLamp, rail };
