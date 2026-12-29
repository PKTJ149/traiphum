// What makes each city its own: the king's weapon, the shape of the roof, and everything placed around the hall.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, flatPoly, cutWall, rectPoly, circlePoly, ball } from '../../core/geo.js';
import { crown, gemStone } from '../thai.js';
import { lotusLamp, decal, pearls, drop, petalGeo, lantern } from '../palace.js';
import { lotusFlower, pad, whiteCol } from '../grounds.js';

import { lerp } from '../../core/util.js';
import { HALL } from './city.js';
import { leaf, flower, pedestal, standard, pennant, TAU } from './parts.js';
import { guardian, harpist, maiden, serpent, risingNaga, F } from './figures.js';
import { pavilion, jet, mango, flatTop } from './village.js';

const SILK = ['silk', 'silkRose', 'silkBlue'], G2 = 'goldPlain', turnX = (a) => new THREE.Matrix4().makeRotationX(a);
const guards = (c, fr, kind) => { for (const s of [-1, 1]) { c.at(s * 9.6, 0, 19.6, s * 0.06, 1, () => { pedestal(c, 3.6, 1.3); c.at(0, 1.3, -0.1, 0, 3.15, () => guardian(c, kind)); }); fr.wall(s * 9.6 - 1.95, s * 9.6 + 1.95, 17.6, 21.6, -1, 9); } };
const person = (c, fr, x, z, ry, fn, y = 0, r = 0.45) => { c.at(x, y, z, ry, 1, fn); fr.post(x, z, r, y - 1, y + 2); };
const mat = (c, y, r = 0.8) => c.add('velvet', loft(circlePoly(r, 18), [[1, 0], [1, 0.06], [0.94, 0.09]], { top: true }), 0, y, 0);
const crystals = (c, s = 1, n = 9) => { for (let k = 0; k < n; k++) { const a = k * 2.4, q = k ? (0.18 + (k % 3) * 0.09) * s : 0, h = (k ? 0.7 + (k % 4) * 0.22 : 1.7) * s; c.add('glass', loft(circlePoly((k ? 0.11 : 0.19) * s, 6), [[0.85, 0], [1, h * 0.3], [0.85, h * 0.78], [0.02, h]]), Math.sin(a) * q, 0, Math.cos(a) * q, 0, 1, k ? Math.cos(a) * 0.4 : 0, k ? -Math.sin(a) * 0.4 : 0); } };

// ---------- SOUTH, red: the armed city of the kumbhandas
const red = {
  weapon: 'mace', tower: 11, pink: 0.94,
  build(c, fr, C, R) {
    c.zone = 'redfolk'; guards(c, fr, 'kumbhanda');
    c.zone = 'red';
    for (const s of [-1, 1]) { for (const [x, z] of [[14.6, 27.6], [20.6, 27.6]]) { standard(c, s * x, 0, z, 10.5, 2.1); fr.post(s * x, z, 1.0, -1, 9); } pond(c, fr, s * 25.5, 20.4, 4.4, R, 'lamp'); }
    // armoury racks and the drummers in the side wings
    for (const s of [-1, 1]) { c.at(s * 14.6, 0, -2.4, -s * Math.PI / 2, 1, () => rack(c)); fr.wall(s * 14.6 - 0.7, s * 14.6 + 0.7, -4.4, -0.4, -1, 3); for (const [k, z] of [-12.6, -10.6, -8.6].entries()) person(c, fr, s * 13, z, -s * Math.PI / 2, () => { mat(c, 0); c.at(0, 0.08, 0, 0, 1, () => F.musician(c, SILK[k])); }, 0, 0.7); }
    const y = -C.D, m = C.m; c.zone = 'folk'; // soldiers with banners lining the way to the gate, and two more elephants
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = 53.5 + k * 5.2, x = s * (5.4 + (k % 2) * 0.3); if (z > 62 && m * s > 0) continue; person(c, fr, x, z, -s * 1.5708, () => c.wear({ silk: 'velvet' }, () => c.at(0, 0, 0, 0, 1.15, () => F.standing(c, 'silk'))), y); }
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const t = k / 4, x = m * lerp(11, 27, t) - m * s * 2.6, z = lerp(76.8, 85, t) + s * 4.6; person(c, fr, x, z, m * (s > 0 ? 2.7 : -0.45), () => c.wear({ silk: 'velvet' }, () => c.at(0, 0, 0, 0, 1.15, () => F.standing(c, 'silk'))), y); }
    for (const [x, z, a] of [[-12.6, 70, 1.2], [15.5, 66, -0.9]]) { c.at(m * x, y, z, m * a, 1.15, () => F.elephant(c)); fr.post(m * x, z, 2.7, y - 1, y + 4); }
    c.zone = 'red'; for (const [x, z] of [[-7.6, 56], [7.6, 56], [-7.6, 66], [-13.8, 78], [18, 74], [23, 76.6], [14, 85.6], [20, 88.6]]) { standard(c, m * x, y, z, 9.5, 1.9); fr.post(m * x, z, 0.95, y - 1, y + 8); }
    for (const [x, z, r, k] of [[-4.2, -3.6, 1.9, 0], [4.2, -4.6, -2.0, 1], [-4.4, -6.2, 1.6, 2], [4.4, -7.0, -1.5, 0]]) person(c, fr, x, z, r, () => F.standing(c, SILK[k]));
  },
};
function rack(c) { // stand of golden maces and spears
  for (const x of [-1.8, 1.8]) c.add('gold', loft(rectPoly(0.22, 0.5), [[0.08, 0], [0.08, 0.14], [0, 0.22], [0, 1.9], [0.08, 2]], { mode: 'offset', top: true }), x, 0, 0); for (const y of [0.7, 1.6]) c.add('gold', box(3.6, 0.12, 0.16), 0, y, 0.1);
  for (let k = -3; k <= 3; k++) { c.add(G2, tube([[k * 0.48, 0.06, 0.26], [k * 0.48, 2.7, 0.12]], 0.035, 7)); if (k % 2) { c.add('pearlBead', loft([[-0.09, 0], [0, -0.03], [0.09, 0], [0, 0.03]], [[0.5, 2.7], [1, 2.95], [0.02, 3.6]]), k * 0.48, 0, 0.12); gemStone(c, 'gem', k * 0.48, 2.72, 0.16, 0.05); } else c.at(k * 0.48, 2.6, 0.12, 0, 2, () => { c.add('gold', lathe([[0.03, 0], [0.12, 0.08], [0.15, 0.2], [0.1, 0.34], [0.003, 0.55]], 10)); for (let q = 0; q < 6; q++) c.at(0, 0, 0, q * 1.047, 1, () => c.add(G2, leaf(0.08, 0.22, 0.03), 0, 0.08, 0.12)); }); }
}

// ---------- NORTH, emerald: yakshas and the treasury
const emerald = {
  weapon: 'vessel', tower: 11.5, pink: 0.16, tree: mango, treeRate: 0.42, quarter: [['shrine', -57, 53, 0, 5.8], ['hall', -20, 80, 0, 8, 9]], keep: [[-41, 52, 5], [-22, 51, 5], [-42, 66, 5], [-25, 66, 5], [-33, 59.4, 5], [-31.5, 71, 4.4], [-30, 50, 3.4]],
  build(c, fr, C, R) {
    c.zone = 'emeraldfolk'; guards(c, fr, 'yaksha');
    c.zone = 'emerald';
    for (const s of [-1, 1]) { // glowing crystal lotus fountains and crystal trees in the front court
      c.at(s * 25.6, 0, 20.4, 0, 1, () => { basin(c, 3.2, 0.62); lotusOf(c, 'glass', 0.95, 1.7); c.add('lamp', ball(0.4, 12), 0, 1.55, 0); c.add(G2, lathe([[0.9, 0.2], [0.5, 0.5], [0.4, 0.9], [0.8, 1.2], [0.2, 1.25]], 18)); }); fr.post(s * 25.6, 20.4, 3.5, -1, 5);
      crystalTree(c, s * 35, 0, 8.4, 1.5, R); fr.post(s * 35, 8.4, 1.6, -1, 5);
      for (const [x, z] of [[15, 27.6], [19.4, 17.4]]) { c.at(s * x, 0, z, 0, 1, () => { pedestal(c, 1.3, 1.1); c.at(0, 1.1, 0, 0, 1, () => crystals(c, 1.05, 11)); }); fr.post(s * x, z, 1.0, -1, 4); }
    }
    { const y = -C.D, m = C.m; c.zone = 'emeraldland'; // golden mango trees on a lawn, with a pool in the middle
      const lawn = [[-49, 47], [-49, 70], [-28, 83], [-15, 83], [-15, 47]], P = m > 0 ? lawn : lawn.map(([x, z]) => [-x, z]).reverse(); c.add('grass', whiteCol(flatTop(P, y + 0.03), 0.9, 1, 0.8));
      c.zone = 'groveemerald'; for (const [x, z] of [[-41, 52], [-22, 51], [-42, 66], [-25, 66], [-33, 59.4]]) { mango(c, m * x, y, z, R, true); fr.post(m * x, z, 1.1, y - 1, y + 5); }
      c.zone = 'emerald'; for (const [x, z, r] of [[-31.5, 71, 3.6], [-30, 50, 2.6]]) { pond(c, fr, m * x, z, r, R, 'lamp', y); } }
    c.zone = 'emeraldin';
    for (const s of [-1, 1]) { // treasure in both wings
      for (const [x, z, a, k] of [[14.2, -13.4, -0.6, 1.2], [14.3, -5.1, -1.57, 1.3], [14.2, 3.4, -2.2, 1.2]]) { c.at(s * x, 0, z, s * a, k, () => chest(c, R)); fr.post(s * x, z, 1.25 * k, -1, 3); }
      for (const [x, z, r] of [[11.8, -14.2, 1.0], [14.3, -10.6, 1.1], [14.3, 0.9, 1.1]]) { c.at(s * x, 0, z, 0, 1, () => hoard(c, r, R)); fr.post(s * x, z, r * 0.8, -1, 2); }
      c.at(s * 11.8, 0, 6.0, 0, 1, () => { pedestal(c, 1.1, 1.0); c.at(0, 1, 0, 0, 1, () => crystals(c, 0.9, 9)); }); fr.post(s * 11.8, 6.0, 0.9, -1, 3);
      person(c, fr, s * 9.4, -13.2, -s * 0.6, () => F.standing(c, 'silk')); person(c, fr, s * 4.3, -5.4, -s * 1.7, () => F.standing(c, SILK[s > 0 ? 1 : 2]));
      person(c, fr, s * 3.9, 5.2, s > 0 ? -0.4 : 0.4, () => c.at(0, 0, 0, 0, 1.45, () => guardian(c, 'yaksha')), 0, 0.8);
    }
  },
};
const basin = (c, r, h, water = true) => { c.add('marble', lathe([[r * 1.12, 0], [r * 1.12, 0.12], [r * 1.02, 0.22], [r * 1.02, h - 0.2], [r * 1.1, h - 0.1], [r * 1.1, h], [r * 0.94, h], [r * 0.92, 0.1]], 40)); c.add(G2, lathe([[r * 1.105, h - 0.12], [r * 1.125, h - 0.07], [r * 1.105, h - 0.02]], 40)); c.add(G2, lathe([[r * 1.025, 0.24], [r * 1.05, 0.3], [r * 1.025, 0.36]], 40)); const n = Math.round(r * 4); for (let k = 0; k < n; k++) c.at(0, h * 0.62, 0, (k / n) * TAU, 1, () => gemStone(c, 'gem', 0, 0, r * 1.02, 0.09)); if (water) c.add('water', loft(circlePoly(r * 0.94, 40), [[1, h - 0.16]].concat([[1, h - 0.14]]), { top: true })); };
const pond = (c, fr, x, z, r, R, mid, y = 0) => { // round lotus pool with a golden lotus lamp floating in the middle
  c.at(x, y, z, 0, 1, () => { basin(c, r, 0.6); for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.3, q = r * (0.55 + (k % 2) * 0.24); pad(c, Math.sin(a) * q, 0.5, Math.cos(a) * q, 0.62, R); if (k % 2) lotusFlower(c, Math.sin(a + 0.4) * q, 0.48, Math.cos(a + 0.4) * q, 0.75, R, 0.25); } if (mid) c.at(0, 0.45, 0, 0, 1, () => { lotusOf(c, 'petalLamp', 0.9, 0.1); c.add('lamp', ball(0.35, 12), 0, 0.5, 0); }); }); fr.post(x, z, r * 1.12, y - 1, y + 5);
};
const lotusOf = (c, m, s, y, col) => c.at(0, y, 0, 0, s, () => { for (const [n, L, t, o] of [[10, 1.5, 1.05, 0], [10, 1.4, 0.7, 0.5], [7, 1.2, 0.35, 0]]) for (let k = 0; k < n; k++) c.at(0, 0, 0, ((k + o) / n) * TAU, 1, () => c.add(m, petalGeo(0.85, L, t, col?.[0], col?.[1], 4, 6))); });
function chest(c, R) { // open golden chest full of coins and stones, about 1.6 m wide
  c.add('gold', loft(rectPoly(1.6, 0.95), [[0.08, 0], [0.08, 0.1], [0, 0.18], [0.02, 0.62], [0.08, 0.68], [0.08, 0.78]], { mode: 'offset' })); for (const x of [-0.62, 0, 0.62]) c.add(G2, box(0.12, 0.78, 1.02), x, 0, 0); flower(c, 0.31, 0.42, 0.49, 0.12); flower(c, -0.31, 0.42, 0.49, 0.12);
  c.mat(new THREE.Matrix4().makeTranslation(0, 0.78, -0.47).multiply(turnX(-1.15)), () => { c.add('gold', sheet((u, v) => { const a = v * Math.PI; return [(u - 0.5) * 1.7, Math.sin(a) * 0.42, 0.47 - Math.cos(a) * 0.5]; }, 1, 10, { up: [0, 1, 0] })); c.add('velvet', sheet((u, v) => { const a = v * Math.PI; return [(u - 0.5) * 1.64, Math.sin(a) * 0.38, 0.47 - Math.cos(a) * 0.46]; }, 1, 10, { up: [0, -1, 0] })); c.add(G2, tube([[-0.85, 0, 0.0], [-0.85, 0, 0.95], [0.85, 0, 0.95], [0.85, 0, 0.0]], 0.05, 6)); for (const q of [-0.62, 0, 0.62]) c.add(G2, tube(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI; return [q, Math.sin(a) * 0.37, 0.47 - Math.cos(a) * 0.45]; }), 0.035, 5)); for (const s of [-1, 1]) c.add('gold', flatPoly(Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * Math.PI; return [Math.cos(a) * 0.5, Math.sin(a) * 0.42]; }), 0, s), s * 0.85, 0, 0.47, Math.PI / 2); });
  c.at(0, 0.6, 0, 0, [0.72, 0.36, 0.42], () => c.add('gold', ball(1, 14))); scatter(c, 0.62, 0.34, 0.92, 46, R);
}
const scatter = (c, a, b, y, n, R) => { for (let k = 0; k < n; k++) { const t = R() * TAU, q = Math.sqrt(R()), x = Math.cos(t) * q * a, z = Math.sin(t) * q * b, h = y - q * q * (y * 0.22); if (R() < 0.72) c.add(G2, lathe([[0.001, 0], [0.07, 0], [0.07, 0.018], [0.001, 0.018]], 9), x, h, z, 0, 1, (R() - 0.5) * 1.6, (R() - 0.5) * 1.6); else if (R() < 0.6) c.add('gem', loft(circlePoly(0.07, 6), [[0.1, -0.05], [1, 0], [0.6, 0.05]], { top: true }), x, h + 0.03, z, R() * 6, 1, R(), R()); else c.add('pearlBead', ball(0.055, 8), x, h + 0.03, z); } };
function hoard(c, r, R) { c.add('gold', lathe([[r, 0], [r * 0.82, 0.14], [r * 0.5, 0.42], [r * 0.2, 0.62], [0.004, 0.68]].map(([a, b]) => [a, b * r]), 16, false)); for (let k = 0; k < 60; k++) { const t = R() * TAU, q = Math.sqrt(R()) * r, x = Math.cos(t) * q, z = Math.sin(t) * q, y = 0.68 * r * Math.pow(1 - q / r, 0.9); if (R() < 0.75) c.add(G2, lathe([[0.001, 0], [0.09, 0], [0.09, 0.02], [0.001, 0.02]], 9), x, y + 0.03, z, 0, 1, (R() - 0.5) * 1.4, (R() - 0.5) * 1.4); else c.add(R() < 0.6 ? 'gem' : 'glass', loft(circlePoly(0.1, 6), [[0.1, -0.06], [1, 0.02], [0.55, 0.09]], { top: true }), x, y + 0.05, z, R() * 6, 1, R() * 0.8, R() * 0.8); } c.at(r * 0.2, 0.5 * r, 0.1, 0.3, 0.8, () => c.add(G2, lathe([[0.16, 0], [0.18, 0.04], [0.05, 0.12], [0.06, 0.2], [0.26, 0.34], [0.3, 0.56], [0.27, 0.58]], 14))); }
function crystalTree(c, x, y, z, s, R) { // golden trunk, emerald leaves of glass
  c.at(x, y, z, 0, s, () => { c.add('marble', lathe([[1.0, 0], [1.0, 0.14], [0.86, 0.24], [0.86, 0.5], [0.96, 0.6], [0.96, 0.7], [0.7, 0.7]], 20)); c.add('gold', tube([[0, 0.5, 0], [0.12, 1.4, 0.04], [-0.08, 2.4, 0], [0.05, 3.5, 0.06], [0, 4.6, 0]], [0.3, 0.2, 0.16, 0.12, 0.05], 9)); for (let k = 0; k < 15; k++) { const a = k * 2.4, h = 1.7 + (k / 15) * 2.9, L = 1.75 * (1 - k / 21), e = [Math.sin(a) * L, h + 0.7, Math.cos(a) * L]; c.add(G2, tube([[0, h - 0.3, 0], [e[0] * 0.5, h + 0.12, e[2] * 0.5], e], [0.08, 0.05, 0.02], 6)); for (let q = 0; q < 11; q++) { const b = q * 0.9 + k, r = 0.42 + (q % 3) * 0.13; c.add('glass', leaf(0.24, 0.42, 0.05), e[0] + Math.sin(b) * r, e[1] + Math.cos(q * 1.7) * 0.3, e[2] + Math.cos(b) * r, b, 1, 0.9 + (R() - 0.5)); } c.add('gem', ball(0.09, 8), e[0], e[1] - 0.2, e[2]); } });
}

// ---------- WEST, white and silver: nagas, shells and fragrant water
const pearl = {
  weapon: 'naga', tower: 10.5, nagaBody: 'naga', pink: 0.72, lagoon: true, quarter: [], spots: [[-46, 62, 11], [-27, 68, 10], [-24, 56, 5]], columns: true, chandelier: false,
  column(c, s) { // a naga climbs each front pillar and looks out over the court
    const r = 1.5, n = 44, p = Array.from({ length: n }, (_, k) => { const t = k / (n - 1), a = s * (t * TAU * 2.6 + 0.4), q = r + 0.25 * Math.max(0, 0.12 - t) * 8; return [Math.sin(a) * q, 0.4 + t * 8.2, Math.cos(a) * q]; }), e = p[n - 1], a = s * (TAU * 2.6 + 0.4);
    p.push([Math.sin(a + s * 0.5) * (r + 0.35), e[1] + 0.5, Math.cos(a + s * 0.5) * (r + 0.35)]); const f = [s * 0.25, e[1] + 1.1, r + 0.75]; p.push([Math.sin(a + s * 0.9) * (r + 0.6), e[1] + 0.95, Math.cos(a + s * 0.9) * (r + 0.6)], f); serpent(c, p, 0.34, 'naga', 1, [0, 0]); c.at(f[0], f[1] + 0.05, f[2], 0, 1.05, () => F.nagaHead(c));
  },
  ceiling(c) { // ring of light under the dome, mother-of-pearl around it
    const { W, ZF, ZB, H } = HALL, mid = -2.4, circ = Array.from({ length: 48 }, (_, k) => [Math.cos((k / 48) * TAU) * 6.2, Math.sin((k / 48) * TAU) * 6.2]);
    c.mat(new THREE.Matrix4().makeTranslation(0, H - 0.1, 0).multiply(turnX(Math.PI / 2)), () => c.add('wallStone', cutWall([[-W, ZB], [W, ZB], [W, ZF], [-W, ZF]], [circ.map(([a, b]) => [a, b + mid])], 0.3)));
    c.at(0, H - 0.2, mid, 0, 1, () => { c.add('gold', lathe([[6.1, 0.6], [6.1, -0.2], [6.5, -0.5], [6.9, -0.2], [6.8, 0.2]], 64)); c.add('stars', sheet((u, v) => { const a = u * TAU, b = v * 1.5; return [Math.sin(a) * 6.3 * Math.cos(b), 3.6 * Math.sin(b), Math.cos(a) * 6.3 * Math.cos(b)]; }, 48, 10, { up: [0, -1, 0], uv: (u, v) => { const r = 0.5 * Math.cos(v * 1.5); return [0.5 + Math.sin(u * TAU) * r, 0.5 + Math.cos(u * TAU) * r]; } })); for (let k = 0; k < 24; k++) c.at(0, -0.3, 0, (k / 24) * TAU, 1, () => { gemStone(c, 'gem', 0, 0, 6.95, 0.16); drop(c, 0, -0.1, 6.5, 1.2 + (k % 3) * 0.5); }); });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8 + r * 6; k++) { const a = (k / (8 + r * 6)) * TAU, q = 0.5 + r * 0.75; drop(c, Math.sin(a) * q, H + 1.4 - r * 0.5, mid + Math.cos(a) * q, 3.4 - r * 0.8); } c.add(G2, tube([[0, H + 3.4, mid], [0, H + 1, mid]], 0.05, 6)); for (const [q, y] of [[0.5, 1.4], [1.25, 0.9], [2.0, 0.4]]) c.add(G2, tube(Array.from({ length: 33 }, (_, k) => [Math.sin((k / 32) * TAU) * q, H + y, mid + Math.cos((k / 32) * TAU) * q]), 0.06, 6)); c.add('lamp', ball(0.5, 14), 0, H + 0.2, mid);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) c.at(s * 9, H - 0.4, ZB + 2.2 + k * 3.9, 0, 1, () => c.mat(turnX(Math.PI / 2), () => flower(c, 0, 0, 0, 0.5, 'gem', 12)));
  },
  build(c, fr, C, R) {
    { const y = -C.D, m = C.m; c.zone = 'naga'; c.at(m * -46, y - 0.6, 60, m * 0.75, 1, () => risingNaga(c, 1.25)); c.at(m * -27, y - 0.6, 69, m * 0.35, 1, () => risingNaga(c, 1.1)); c.zone = 'pearl'; c.at(m * -24, y + 0.5, 56, 0, 1, () => pavilion(c, 6, 3.8)); c.at(m * -58, y + 0.4, 55, 0, 1, () => jet(c, 6)); c.at(m * -38, y + 0.4, 74, 0, 1, () => jet(c, 5)); } // white nagas in the pool
    c.zone = 'pearl'; const z = 25.4;
    c.at(0, 0, z, 0, 1, () => { basin(c, 3.7, 0.7); c.add('marble', lathe([[1.3, 0.2], [0.8, 0.5], [0.6, 1.0], [1.5, 1.35], [1.7, 1.5], [1.5, 1.55], [0.2, 1.4]], 28)); c.add(G2, lathe([[1.66, 1.42], [1.76, 1.5], [1.62, 1.58]], 28)); lotusOf(c, 'petal', 1.05, 1.5, [[1, 0.95, 0.94], [0.99, 0.62, 0.78]]); c.add('lamp', ball(0.3, 12), 0, 2.2, 0); for (let k = 0; k < 14; k++) c.at(0, 0, 0, (k / 14) * TAU, 1, () => c.add('stream', tube(Array.from({ length: 8 }, (_, q) => { const t = q / 7; return [0, 0.7 + 4.6 * t * (1 - t) * 1.1, 3.3 - 2.0 * t]; }), 0.035, 5))); for (let k = 0; k < 5; k++) pad(c, Math.sin(k * 1.3) * 2.6, 0.58, Math.cos(k * 1.3) * 2.6, 0.42, R); }); fr.post(0, z, 4.15, -1, 6);
    c.zone = 'pearlfolk';
    for (const s of [-1, 1]) {
      for (const [x, zz, a] of [[5.6, z + 2.2, -1.9], [5.6, z - 2.2, -1.2]]) { c.at(s * x, 0, zz, s * a, 1, () => { mat(c, 0, 0.9); c.at(0, 0.5, 0, 0, 1.15, () => maiden(c, 'silkBlue')); c.add('marble', lathe([[0.8, 0], [0.8, 0.1], [0.66, 0.2], [0.66, 0.4], [0.76, 0.5], [0.004, 0.5]], 20)); }); fr.post(s * x, zz, 0.95, -1, 3); }
      // giant open clam with a pearl, set among wave-shaped rocks and a small cascade
      c.zone = 'pearl'; c.at(s * 26, 0, 20.4, -s * 0.35, 1, () => { basin(c, 4.0, 0.62); c.at(0, 0.7, -0.6, 0, 1, () => { c.mat(new THREE.Matrix4().makeTranslation(0, 0.25, -0.7).multiply(turnX(-0.35)), () => shell(c, 1.9)); c.mat(new THREE.Matrix4().makeTranslation(0, 0.1, -0.6).multiply(turnX(1.3)), () => shell(c, 1.8)); c.add('pearlBead', ball(0.62, 24), 0, 0.85, 0.55); c.add('velvet', ball(1, 14), 0, 0.12, 0.5, 0, [1.1, 0.3, 0.9]); }); for (const [x, zz, h, a] of [[-2.3, -1.6, 2.6, 0.5], [2.4, -1.4, 2.1, -0.6], [-1.2, -2.7, 3.2, 0.2], [1.4, -2.7, 2.9, -0.25]]) c.at(x, 0.4, zz, a, 1, () => wave(c, h)); for (const [x, zz] of [[-1.4, 2.2], [1.9, 1.9], [2.6, 0.2]]) { pad(c, x, 0.52, zz, 0.6, R); lotusFlower(c, x + 0.5, 0.5, zz - 0.5, 0.55, R, 0.2); } }); fr.post(s * 26, 20.4, 4.5, -1, 6); c.zone = 'pearlfolk';
      for (const [k, zz] of [-5.2, -2.8].entries()) person(c, fr, s * 13.6, zz, -s * Math.PI / 2, () => { mat(c, 0); c.at(0, 0.08, 0, 0, 1, () => (k ? harpist(c, 'silkBlue') : F.musician(c, 'silk'))); }, 0, 0.7);
      person(c, fr, s * 4.4, -5.6, -s * 1.7, () => F.standing(c, s > 0 ? 'silkBlue' : 'silk')); c.at(s * 13, 0, -11.2, 0, 1, () => { basin(c, 1.7, 0.6); lotusFlower(c, 0, 0.45, 0, 1.3, R, 0.3); }); fr.post(s * 13, -11.2, 1.95, -1, 3);
    }
  },
};
function shell(c, r) { // golden-edged scallop, hinge at the origin, opening upward
  const S = (u, v, d = 0) => { const a = (u - 0.5) * 2.7, rib = Math.cos((u - 0.5) * 2.7 * 11) * 0.045 * v, R = r * (0.12 + 0.88 * v) * (1 + 0.035 * v * Math.cos((u - 0.5) * 2.7 * 11)); return [Math.sin(a) * R, Math.cos(a) * R, r * (0.36 * Math.sin(v * 2.5) + rib) + d]; };
  c.add('pearl', sheet((u, v) => S(u, v), 88, 9, { up: [0, 0, 1] })); c.add('gold', sheet((u, v) => S(u, v, -0.05 * r), 88, 9, { up: [0, 0, -1] })); c.add(G2, tube(Array.from({ length: 89 }, (_, k) => S(k / 88, 1)), 0.035 * r, 6)); for (let k = 1; k < 10; k++) c.add(G2, tube(Array.from({ length: 8 }, (_, i) => S(k / 10, 0.1 + (i / 7) * 0.88, 0.02 * r)), 0.014 * r, 4)); for (const s of [-1, 1]) c.add('gold', leaf(0.5 * r, 0.62 * r, 0.08 * r), s * 0.1 * r, 0, 0.05 * r, 0, 1, 0, -s * 1.9);
}
const wave = (c, h) => { c.add('pearl', sheet((u, v) => { const t = v * 1.0, cu = Math.pow(t, 1.6) * 2.6, r = h * 0.34; return [(u - 0.5) * h * 0.75 * (1 - t * 0.62), h * 0.9 * Math.sin(Math.min(1.7, t * 1.75)), Math.pow(t, 2) * h * 0.55 + Math.sin(cu) * r * 0.2 + Math.cos((u - 0.5) * 3) * 0.25]; }, 10, 12, { up: [0, 0, 1] })); c.add(G2, tube(Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [0, h * 0.9 * Math.sin(Math.min(1.7, t * 1.75)), Math.pow(t, 2) * h * 0.55 + 0.27 + Math.sin(Math.pow(t, 1.6) * 2.6) * h * 0.07]; }), 0.05, 5)); c.add('stream', sheet((u, v) => [(u - 0.5) * h * 0.4 * (1 - v * 0.4), h * 0.9 * Math.sin(Math.min(1.7, v * 1.75)) + 0.02, Math.pow(v, 2) * h * 0.55 + 0.36], 4, 10, { up: [0, 0, 1] })); };

// ---------- EAST, blue: the music hall of the gandhabbas
const blue = {
  weapon: 'lute', tower: 10.5, pink: 0.88, lagoon: true, quarter: [], spots: [[-28, 62, 6], [-46, 60, 6], [-33, 78, 5], [-20, 74, 3], [-37, 70, 3], [-53, 68, 3]], columns: false,
  ceiling(c) { // barrel vault, blue coffers between golden ribs
    const { W, ZF, ZB, H } = HALL, r = 8.6, y0 = H - 3.4, V3 = (u, v, k = 1) => { const a = (v - 0.5) * 2.55; return [Math.sin(a) * r * k, y0 + (Math.cos(a) - Math.cos(1.275)) * 4.75 * k, lerp(ZB + 0.6, ZF - 0.6, u)]; };
    c.add('velvet', sheet((u, v) => V3(u, v), 1, 26, { up: [0, -1, 0], uv: (u, v) => [u * 23, v * 21] })); for (let k = 0; k <= 9; k++) c.add('gold', tube(Array.from({ length: 21 }, (_, i) => V3(k / 9, i / 20, 0.985)), 0.2, 6)); for (let i = 0; i <= 8; i++) c.add('gold', tube([V3(0, i / 8, 0.985), V3(1, i / 8, 0.985)], 0.13, 6));
    for (let k = 0; k < 9; k++) for (let i = 0; i < 8; i++) { const p = V3((k + 0.5) / 9, (i + 0.5) / 8, 0.985), a = ((i + 0.5) / 8 - 0.5) * 2.55; c.mat(new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationZ(-a * 0.72)).multiply(turnX(Math.PI / 2)), () => flower(c, 0, 0, 0, 0.34)); }
    for (const s of [-1, 1]) { c.add('gold', box(0.7, 0.8, ZF - ZB), s * 8.4, y0 - 0.4, (ZF + ZB) / 2); c.add('coffer', box(W - 8.2, 0.2, ZF - ZB), s * (W + 8.2) / 2, y0 + 0.3, (ZF + ZB) / 2); for (let k = 0; k <= 8; k++) c.add('gold', box(W - 8.4, 0.4, 0.36), s * (W + 8.4) / 2, y0 - 0.1, ZB + 0.6 + k * 2.86); }
    for (const z of [ZF - 0.7, ZB + 0.63]) c.add('wallStone', flatPoly([...Array.from({ length: 21 }, (_, i) => { const p = V3(0, i / 20); return [p[0], p[1]]; })], 0, z > 0 ? -1 : 1), 0, 0, z);
  },
  build(c, fr, C, R) {
    { const y = -C.D, m = C.m; for (const [k, [x, zz, w]] of [[-28, 62, 7.6], [-46, 60, 7.6], [-33, 78, 6.2]].entries()) { // music pavilions on the water, with fountains between them
      c.zone = 'blue'; c.at(m * x, y + 0.5, zz, 0, 1, () => pavilion(c, w, w * 0.62)); c.zone = 'folk'; for (let q = 0; q < 4; q++) { const a = q * 1.5708 + 0.6, r = w * 0.24; c.at(m * x + Math.sin(a) * r, y + 1.34, zz + Math.cos(a) * r, a, 1.1, () => (q % 2 ? harpist : F.musician)(c, SILK[(q + k) % 3])); } }
      c.zone = 'blue'; for (const [x, zz, h] of [[-20, 74, 6], [-37, 70, 8], [-53, 68, 6.5], [-37, 53.5, 5]]) c.at(m * x, y + 0.4, zz, 0, 1, () => jet(c, h)); }
    c.zone = 'bluein'; const z = -2.8; // round lotus stage, low enough to step onto from the front
    c.at(0, 0, z, 0, 1, () => { c.add('marble', lathe([[4.3, 0], [4.3, 0.1], [4.05, 0.2], [4.05, 0.42], [4.2, 0.5], [4.2, 0.55], [0.004, 0.55]], 56)); c.add(G2, lathe([[4.21, 0.43], [4.27, 0.48], [4.21, 0.53]], 56)); decal(c, 'medal', 0, 0.565, 0, 8, 8); for (let k = 0; k < 28; k++) c.at(0, 0.3, 0, (k / 28) * TAU, 1, () => { c.add(G2, leaf(0.7, 0.36, 0.06), 0, -0.16, 4.07); gemStone(c, 'gem', 0, 0.0, 4.12, 0.07); }); });
    c.zone = 'bluefolk'; const who = [[0, 1.9, F.musician], [1.05, 2.5, harpist], [-1.05, 2.5, F.musician], [2.1, 2.6, F.musician], [-2.1, 2.6, harpist], [3.14, 2.2, F.musician]];
    for (const [k, [a, q, fn]] of who.entries()) c.at(Math.sin(a + Math.PI) * q, 0.57, z + Math.cos(a + Math.PI) * q, a + (Math.cos(a) < -0.5 ? Math.PI : Math.cos(a) > 0.5 ? 0 : Math.PI * (a > 0 ? 1.4 : 0.6)) * 0 + (Math.sin(a) * -1.1 - a), 1.12, () => { mat(c, 0, 0.75); c.at(0, 0.08, 0, 0, 1, () => fn(c, SILK[k % 3])); }); fr.post(0, z, 4.35, -1, 1.4);
    for (const s of [-1, 1]) { // tiers of blue seats for the listeners
      for (let q = 0; q < 2; q++) { c.add('marble', box(1.3, 0.45 * (q + 1), 13), s * (7.0 + q * 1.3), 0, -4.2); c.add('velvet', box(1.05, 0.14, 12.6), s * (7.0 + q * 1.3), 0.45 * (q + 1), -4.2); c.add(G2, box(0.06, 0.08, 13.02), s * (6.35 + q * 1.3), 0.45 * (q + 1) - 0.1, -4.2); } fr.wall(s > 0 ? 6.3 : -9.0, s > 0 ? 9.0 : -6.3, -10.7, 2.3, -1, 1.7);
      for (const [k, [q, zz]] of [[0, -8.6], [0, -6.4], [1, -5.0], [0, -2.0], [1, -1.0], [1, -9.6]].entries()) c.at(s * (6.9 + q * 1.3), 0.45 * (q + 1) + 0.14, zz, -s * 1.4, 1, () => F.kneeling(c, SILK[(k + (s > 0 ? 1 : 0)) % 3]));
      for (const [k, zz] of [-10.6, -4, 2.8].entries()) { c.at(s * 13.6, 0, zz, -s * Math.PI / 2, 1, () => { mat(c, 0, 0.9); c.at(0, 0.08, 0, 0, 1, () => (k === 1 ? harpist : F.musician)(c, SILK[k])); }); fr.post(s * 13.6, zz, 0.85, -1, 2); }
    }
    c.zone = 'blue';
    for (const s of [-1, 1]) { // bells and pearls across the porch, lily ponds with lantern pavilions in front
      for (let k = 0; k < 4; k++) c.at(s * (4.9 + k * 0.45), 9.9 - (k % 2) * 0.5, 13.5, 0, 1, () => bell(c, 0.36)); c.at(0, 0, 3.0, 0, 0.78, () => drapes(c, s, 13.6));
      c.at(s * 25.6, 0, 20.4, 0, 1, () => { basin(c, 4.1, 0.6); for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, q = 2.5 + (k % 2) * 0.8; pad(c, Math.sin(a) * q, 0.5, Math.cos(a) * q, 0.62, R); if (k % 2) lotusFlower(c, Math.sin(a + 0.4) * q, 0.48, Math.cos(a + 0.4) * q, 0.7, R, 0.25); } kiosk(c); }); fr.post(s * 25.6, 20.4, 4.6, -1, 6);
      c.at(s * 9.6, 0, 19.6, 0, 1, () => { pedestal(c, 2.6, 1.2); c.at(0, 1.2, 0, 0, 2.3, () => c.wear({ skin: 'goldSmooth', silk: 'velvet' }, () => (s > 0 ? harpist : F.musician)(c, 'silk'))); }); fr.wall(s * 9.6 - 1.5, s * 9.6 + 1.5, 18.1, 21.1, -1, 6);
    }
  },
};
const bell = (c, r) => { c.add(G2, tube([[0, 1.6, 0], [0, r, 0]], 0.02, 4)); c.add(G2, lathe([[r * 0.62, -r * 0.7], [r * 0.7, -r * 0.62], [r * 0.5, -r * 0.3], [r * 0.42, r * 0.3], [r * 0.3, r * 0.62], [r * 0.1, r * 0.76], [r * 0.08, r]], 16)); c.add(G2, ball(r * 0.16, 8), 0, -r * 0.8, 0); };
function drapes(c, s, z) { // curtain tied back to the outer column
  c.add('velvet', sheet((u, v) => { const x1 = 5.0, open = v < 0.55 ? lerp(1.0, 0.22, Math.pow(v / 0.55, 0.8)) : lerp(0.22, 0.4, (v - 0.55) / 0.45); return [s * (x1 - u * 3.4 * open), 12.4 - v * 9.6 - u * (1 - v) * 0.6, z - 1.7 + Math.sin(u * 26) * 0.11 * (0.5 + open)]; }, 40, 16, { up: [0, 0, 1] })); c.add(G2, tube([[s * 5.1, 7.1, z - 1.5], [s * 4.6, 6.9, z - 1.45], [s * 4.1, 7.2, z - 1.55]], 0.09, 6)); c.add(G2, lathe([[0.02, -0.7], [0.13, -0.6], [0.07, -0.1], [0.1, 0], [0.02, 0.1]], 8), s * 4.6, 6.8, z - 1.4);
}
const kiosk = (c) => { c.add('marble', lathe([[1.1, 0.1], [1.1, 0.8], [1.2, 0.9], [0.004, 0.9]], 20)); for (let k = 0; k < 6; k++) c.at(0, 0.9, 0, (k / 6) * TAU, 1, () => c.add('gold', lathe([[0.12, 0], [0.07, 0.1], [0.06, 1.7], [0.12, 1.85]], 8), 0, 0, 0.9)); c.add('lamp', lathe([[0.12, 1.0], [0.42, 1.4], [0.38, 1.9], [0.1, 2.3]], 14, false)); c.add('gold', lathe([[1.25, 2.72], [1.3, 2.8], [0.9, 3.0]], 20)); c.at(0, 2.9, 0, 0, 1, () => crown(c, 1.1, { H: 5, tiers: 4 })); };
export const THEMES = { red, emerald, pearl, blue };
