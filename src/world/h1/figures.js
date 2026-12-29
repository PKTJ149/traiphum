// The people of the first heaven: four seated kings, giant gate guardians, harpists, water maidens and great serpents.
import * as THREE from 'three';
import { E, C } from '../../core/sdf.js';
import { lathe, leaf, tube, loft, box, ball } from '../../core/geo.js';
import { gemStone } from '../thai.js';
import * as F from '../figures.js';

const { put, sculpt, mir, chada, face, HEAD, arm } = F;

// ---------- weapons, standing upright from y=0
export function sword(c, L = 1.5) {
  c.add('goldPlain', lathe([[0.002, -0.3], [0.035, -0.26], [0.02, -0.2], [0.026, 0], [0.02, 0.06]], 8)); for (const s of [-1, 1]) c.add('goldPlain', leaf(0.09, 0.24, 0.03), 0, 0.05, 0, 0, 1, 0, -s * 1.35); gemStone(c, 'gem', 0, 0.06, 0.03, 0.028);
  c.add('pearlBead', loft([[-0.045, 0], [0, -0.014], [0.045, 0], [0, 0.014]], [[1, 0.06], [0.82, L * 0.35], [1.05, L * 0.7], [0.05, L]])); c.add('goldPlain', box(0.012, L * 0.72, 0.034), 0, 0.06, 0);
}
export function mace(c, L = 1.5, k = 1) {
  c.add('goldPlain', lathe([[0.002, -0.34], [0.04, -0.3], [0.022, -0.22], [0.024, 0], [0.034, 0.02], [0.024, 0.05], [0.022, L * 0.5], [0.04, L * 0.52], [0.024, L * 0.55]].map(([a, b]) => [a * k, b]), 10));
  c.at(0, L * 0.55, 0, 0, k, () => { c.add('gold', lathe([[0.024, 0], [0.1, 0.04], [0.06, 0.09], [0.13, 0.17], [0.15, 0.27], [0.12, 0.38], [0.06, 0.45], [0.09, 0.49], [0.03, 0.56], [0.003, 0.78]], 12)); for (let q = 0; q < 8; q++) c.at(0, 0, 0, q * 0.7854, 1, () => { c.add('goldPlain', leaf(0.09, 0.26, 0.03, -0.1), 0, 0.12, 0.13); if (q % 2 === 0) gemStone(c, 'gem', 0, 0.28, 0.145, 0.03); }); });
}
function trident(c, L) { c.add('goldPlain', lathe([[0.002, -0.34], [0.035, -0.28], [0.02, -0.2], [0.02, L * 0.7], [0.05, L * 0.72], [0.02, L * 0.75]], 8)); serpent(c, Array.from({ length: 15 }, (_, k) => { const t = k / 14; return [Math.sin(t * 13) * 0.045, 0.1 + t * L * 0.62, Math.cos(t * 13) * 0.045]; }), 0.028, 'naga', 0); c.add('pearlBead', ball(0.1, 14), 0, L * 0.84, 0); for (let q = 0; q < 6; q++) c.at(0, L * 0.72, 0, q * 1.047, 1, () => c.add('goldPlain', leaf(0.08, 0.3, 0.02, -0.12), 0, 0, 0.09)); }

const TAU = Math.PI * 2;
function vessel(c) { // the jewelled vessel of the northern king
  c.add('goldBig', lathe([[0.02, 0], [0.1, 0.02], [0.05, 0.09], [0.06, 0.16], [0.17, 0.28], [0.2, 0.42], [0.16, 0.54], [0.09, 0.6], [0.11, 0.64], [0.05, 0.72], [0.07, 0.76], [0.02, 0.92], [0.002, 1.1]], 20)); for (let k = 0; k < 8; k++) c.at(0, 0.4, 0, (k / 8) * TAU, 1, () => gemStone(c, ['gem', 'emerald', 'sapphire', 'aqua'][k % 4], 0, 0, 0.2, 0.045)); for (let k = 0; k < 12; k++) c.at(0, 0.2, 0, (k / 12) * TAU, 1, () => c.add('goldPlain', leaf(0.1, 0.16, 0.02, 0.05), 0, 0, 0.1));
}

// ---------- a king in golden armour, seated with his feet on the ground (about 1.85 units tall)
export function king(c, weapon = 'sword') { // seated cross-legged on the origin, about 1.35 tall with the crown
  const f = 0.46, y = 0.78, hy = 1.235, play = weapon === 'lute', L = play ? [[-0.36, 0.76, 0.12], [-0.12, 0.76, 0.33]] : [[-0.38, 0.78, 0.1], [-0.42, 0.9, 0.34]], R = play ? [[0.38, 0.8, 0.12], [0.4, 0.97, 0.3]] : [[0.38, 0.78, 0.06], [0.4, 0.655, 0.32]];
  c.at(0, -f, 0, 0, 1, () => {
    put(c, sculpt('kingz' + (play ? 'l' : ''), [
      ['skin', [E([0, hy, 0.018], [0.086, 0.11, 0.094]), E([0, hy - 0.056, 0.036], [0.062, 0.052, 0.06]), C([0, hy + 0.012, 0.112], [0, hy - 0.02, 0.122], 0.009, 0.014), C([0, y + 0.2, 0], [0, y + 0.36, 0.012], 0.058, 0.052), ...[L, R].flatMap(([el, ha]) => [C(el, ha, 0.05, 0.036), E([ha[0], ha[1] + 0.01, ha[2] + 0.02], [0.038, 0.046, 0.042])])], 0.03, 0.02],
      ['armour', [C([0, y - 0.2, 0], [0, y + 0.08, 0.005], 0.15, 0.165), E([0, y + 0.13, 0.015], [0.21, 0.13, 0.13]), C([-0.2, y + 0.2, 0], [0.2, y + 0.2, 0], 0.07), E([-0.075, y + 0.14, 0.1], [0.08, 0.065, 0.045]), E([0.075, y + 0.14, 0.1], [0.08, 0.065, 0.045]), C([-0.24, y + 0.19, 0], L[0], 0.075, 0.06), C([0.24, y + 0.19, 0], R[0], 0.075, 0.06)], 0.035, 0.024],
      ['velvet', [E([0, f + 0.1, 0.0], [0.27, 0.12, 0.22]), ...mir((s) => [C([s * 0.12, f + 0.12, 0.05], [s * 0.5, f + 0.095, 0.24], 0.13, 0.1), C([s * 0.5, f + 0.09, 0.25], [s * 0.06, f + 0.075 - s * 0.0, 0.42], 0.1, 0.08)]), E([0, f + 0.035, 0.26], [0.34, 0.04, 0.17])], 0.05, 0.028],
      ['goldPlain', [E([0, y - 0.13, 0.0], [0.185, 0.04, 0.165]), E([0, y + 0.235, 0.02], [0.17, 0.03, 0.12]), ...[[L[0], L[1]], [R[0], R[1]]].map(([a, b]) => C(a.map((v, i) => v + (b[i] - v) * 0.6), a.map((v, i) => v + (b[i] - v) * 0.82), 0.056, 0.052)), ...mir((s) => [E([s * 0.53, f + 0.115, 0.27], [0.085, 0.07, 0.095]), C([s * 0.35, f + 0.085, 0.308], [s * 0.32, f + 0.084, 0.32], 0.1, 0.1), C([s * 0.3, f + 0.112, 0.13], [s * 0.33, f + 0.108, 0.145], 0.126, 0.124)])], 0.015, 0.02]]));
    face(c, hy, 0.034); c.at(0, hy + 0.05, 0.004, 0, 1.22, () => chada(c, 0, 0));
    put(c, sculpt('moust', [['hair', [...mir((s) => [C([s * 0.008, hy - 0.034, 0.118], [s * 0.05, hy - 0.044, 0.092], 0.007, 0.003), C([s * 0.018, hy + 0.036, 0.115], [s * 0.06, hy + 0.046, 0.092], 0.006, 0.003)])], 0.002, 0.007]]));
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.add('goldPlain', leaf(0.16 - k * 0.02, 0.34 - k * 0.06, 0.03, 0.05), s * (0.25 + k * 0.012), y + 0.2 - k * 0.055, 0.02 - k * 0.01, 0, [s, 1, 1], -0.1, -s * (0.55 + k * 0.42)); // flame epaulettes
    for (let k = -3; k <= 3; k++) c.add('goldPlain', leaf(0.09, 0.17 - Math.abs(k) * 0.012, 0.02), k * 0.058, y - 0.11, 0.17 - k * k * 0.006, k * 0.2, 1, -0.75, Math.PI); // short armour skirt
    for (const [w, h, m, z] of [[0.24, 0.27, 'gold', 0.475], [0.15, 0.2, 'gem', 0.49]]) c.add(m, leaf(w, h, 0.02), 0, f + 0.135, z, 0, 1, -0.12, Math.PI); // sash falling over the crossed legs
    for (let k = -4; k <= 4; k++) c.add('goldPlain', leaf(0.055, 0.1, 0.012), k * 0.034, y + 0.225, 0.13 - k * k * 0.0035, k * 0.18, 1, 0, Math.PI);
    gemStone(c, 'gem', 0, y + 0.12, 0.15, 0.036); gemStone(c, 'gem', 0, y - 0.13, 0.168, 0.03); for (const s of [-1, 1]) { gemStone(c, 'gem', s * 0.09, y + 0.15, 0.148, 0.016); gemStone(c, 'gem', s * 0.55, f + 0.12, 0.36, 0.026); } gemStone(c, 'gem', 0, hy + 0.1, 0.13, 0.022);
    if (play) c.at(0.02, -0.12, 0.13, 0, 1, () => F.lute(c, 0.92, 0.2));
    else c.at(-0.42, 0.92, 0.37, 0, 1, () => { if (weapon === 'sword') sword(c, 1.15); else if (weapon === 'light') { c.add('haloLight', lathe([[0.004, -0.09], [0.075, -0.04], [0.09, 0.02], [0.05, 0.1], [0.004, 0.2]], 12, false), 0, 0.1, 0); } else if (weapon === 'mace') mace(c, 1.05, 1.05); else if (weapon === 'vessel') c.at(0, 0.03, 0, 0, 0.6, () => vessel(c)); else trident(c, 1.1); });
  });
}

// ---------- giant guardians: yaksha (green, leaning on a great club) and kumbhanda (brown, big belly, mace on the shoulder)
function ogreHead(c, y, skin) {
  put(c, sculpt('ogre' + skin + y, [
    [skin, [E([0, y, 0.01], [0.115, 0.125, 0.115]), E([0, y - 0.07, 0.05], [0.105, 0.07, 0.085]), E([0, y - 0.018, 0.13], [0.042, 0.034, 0.04]), ...mir((s) => [E([s * 0.05, y + 0.035, 0.105], [0.044, 0.026, 0.026]), E([s * 0.125, y - 0.01, 0], [0.02, 0.07, 0.045]), E([s * 0.075, y - 0.045, 0.1], [0.035, 0.03, 0.03])])], 0.025, 0.018],
    ['pearlBead', [...mir((s) => [E([s * 0.05, y + 0.018, 0.122], [0.027, 0.022, 0.018]), C([s * 0.056, y - 0.092, 0.125], [s * 0.064, y - 0.03, 0.142], 0.013, 0.003)]), C([-0.045, y - 0.075, 0.132], [0.045, y - 0.075, 0.132], 0.009)], 0.003, 0.0085],
    ['dark', mir((s) => [E([s * 0.049, y + 0.017, 0.139], [0.012, 0.013, 0.007])]), 0.002, 0.005],
    ['lip', [C([-0.058, y - 0.074, 0.12], [0.058, y - 0.074, 0.12], 0.018), C([-0.04, y - 0.1, 0.12], [0.04, y - 0.1, 0.12], 0.012)], 0.01, 0.01],
    ['goldPlain', mir((s) => [C([s * 0.016, y + 0.046, 0.134], [s * 0.085, y + 0.075, 0.1], 0.012, 0.008), C([s * 0.085, y + 0.075, 0.1], [s * 0.108, y + 0.11, 0.075], 0.008, 0.003)]), 0.004, 0.0085]]));
  c.at(0, y + 0.075, -0.005, 0, 1.32, () => chada(c, 0, 0)); gemStone(c, 'gem', 0, y + 0.145, 0.142, 0.022);
}
export function guardian(c, kind = 'yaksha') {
  const ya = kind === 'yaksha', skin = ya ? 'skinGreen' : 'skinBrown', y = 1.1, hy = 1.56, bel = ya ? 0 : 0.055;
  const L = ya ? [[-0.36, 0.99, 0.1], [-0.045, 1.0, 0.33]] : [[-0.4, 0.98, 0.05], [-0.34, 1.02, 0.3]], R = ya ? [[0.36, 0.99, 0.1], [0.045, 0.97, 0.33]] : [[0.42, 1.0, -0.02], [0.24, 0.9, 0.14]];
  put(c, sculpt('guard' + kind, [
    [skin, [...[L, R].flatMap(([el, ha]) => [C([Math.sign(el[0]) * 0.25, y + 0.18, 0], el, 0.075, 0.06), C(el, ha, 0.058, 0.044), E(ha, [0.052, 0.05, 0.05])]), C([0, y + 0.18, 0], [0, y + 0.36, 0.01], 0.075, 0.07), ...mir((s) => [C([s * 0.25, 0.46, 0.09], [s * 0.24, 0.12, 0.05], 0.08, 0.06)]), ...(ya ? [] : [E([0, y - 0.06, 0.08], [0.2, 0.17, 0.17])])], 0.035, 0.028],
    ['armour', [C([0, y - 0.16, 0], [0, y + 0.06, 0.01], 0.165 + bel, 0.185), E([0, y + 0.12, 0.015], [0.235, 0.14, 0.145]), C([-0.23, y + 0.2, 0], [0.23, y + 0.2, 0], 0.08), ...mir((s) => [E([s * 0.09, y + 0.12, 0.11], [0.09, 0.07, 0.05]), C([s * 0.25, 0.4, 0.09], [s * 0.245, 0.2, 0.065], 0.092, 0.078), E([s * 0.27, 0.05, 0.1], [0.085, 0.055, 0.17]), C([s * 0.26, y + 0.17, 0], [s * 0.32, y + 0.06, 0.03], 0.09, 0.075), E([s * 0.25, 0.5, 0.1], [0.1, 0.06, 0.1])])].filter((_, i) => ya || i !== 0), 0.035, 0.028],
    ['velvet', [E([0, 0.84, 0.0], [0.24 + bel, 0.12, 0.19 + bel]), ...mir((s) => [C([s * 0.12, 0.82, 0.02], [s * 0.25, 0.54, 0.09], 0.15, 0.115), C([s * 0.24, 0.84, -0.04], [s * 0.36, 0.42, -0.08], 0.05, 0.07)]), C([0, 0.84, 0.18], [0, 0.32, 0.2], 0.075, 0.1), C([0, 0.8, -0.1], [0, 0.3, -0.16], 0.14, 0.18)], 0.05, 0.032],
    ['goldPlain', [E([0, y - 0.2, 0.0], [0.23 + bel, 0.05, 0.19 + bel * 1.3]), E([0, y + 0.235, 0.02], [0.19, 0.035, 0.135]), ...[L, R].map(([a, b]) => C(a.map((v, i) => v + (b[i] - v) * 0.5), a.map((v, i) => v + (b[i] - v) * 0.8), 0.068, 0.06))], 0.02, 0.025]]));
  ogreHead(c, hy, skin);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.add('goldPlain', leaf(0.19 - k * 0.02, 0.4 - k * 0.07, 0.035, 0.05), s * (0.29 + k * 0.012), y + 0.19 - k * 0.06, 0.01, 0, [s, 1, 1], -0.1, -s * (0.6 + k * 0.42));
  for (let k = -3; k <= 3; k++) c.add('goldPlain', leaf(0.11, 0.28 - Math.abs(k) * 0.03, 0.025), k * 0.08, y - 0.2, 0.2 + bel * 1.2 - Math.abs(k) * 0.02, 0, 1, -0.25, Math.PI);
  gemStone(c, 'gem', 0, y + 0.1, 0.165, 0.042); gemStone(c, 'gem', 0, y - 0.2, 0.2 + bel * 1.3, 0.04);
  if (ya) { c.add('gold', lathe([[0.002, -0.0], [0.1, 0.02], [0.115, 0.1], [0.095, 0.16], [0.105, 0.24], [0.08, 0.3], [0.09, 0.42], [0.066, 0.48], [0.072, 0.62], [0.05, 0.68], [0.045, 0.94], [0.07, 0.98], [0.05, 1.03], [0.03, 1.1], [0.002, 1.2]], 12), 0, 0, 0.36); for (const h of [0.1, 0.3, 0.55]) for (let q = 0; q < 4; q++) c.at(0, h, 0.36, q * 1.5708, 1, () => gemStone(c, 'gem', 0, 0, 0.1 - h * 0.05, 0.028)); }
  else c.mat(new THREE.Matrix4().makeTranslation(-0.34, 1.02, 0.31).multiply(new THREE.Matrix4().makeRotationX(-0.16)), () => mace(c, 1.0, 1.4));
}

// ---------- attendants
export function harpist(c, silk = 'silk') {
  F.musician(c, silk, true);
  c.at(0.02, 0.05, 0.34, 0, 1, () => { const f = [[-0.16, 0.1, 0], [-0.3, 0.45, 0], [-0.26, 0.85, 0], [-0.02, 1.0, 0], [0.22, 0.92, 0], [0.3, 1.02, 0]]; c.add('goldPlain', tube(f, [0.03, 0.028, 0.026, 0.026, 0.022, 0.006], 7)); c.add('goldPlain', tube([[-0.16, 0.1, 0], [0.04, 0.45, 0], [0.22, 0.92, 0]], [0.05, 0.036, 0.02], 7)); for (let k = 0; k < 9; k++) { const t = 0.12 + k * 0.095; c.add('pearlBead', tube([[-0.16 + 0.38 * t, 0.1 + 0.82 * t, 0], [-0.29 + 0.44 * t * t, 0.4 + 0.55 * t, 0]], 0.0035, 3)); } });
}
export function maiden(c, silk = 'silkBlue') { // kneeling, pouring fragrant water from a golden urn
  const d = -0.78; put(c, sculpt('kneel' + silk, [[silk, [E([0, 0.13, 0.06], [0.3, 0.14, 0.34]), C([-0.2, 0.11, 0.24], [0.16, 0.11, -0.3], 0.1, 0.08), C([0.2, 0.12, 0.26], [0.3, 0.08, -0.32], 0.1, 0.06), C([0, 0.12, 0], [0, 0.26, 0], 0.16, 0.125)], 0.09, 0.03]]));
  F.upper('mai' + silk, c, 1.1 + d, [[-0.26, 1.02 + d, 0.12], [-0.1, 1.06 + d, 0.36]], [[0.26, 0.98 + d, 0.12], [0.1, 0.98 + d, 0.36]], { silk });
  c.mat(new THREE.Matrix4().makeTranslation(0, 0.27, 0.36).multiply(new THREE.Matrix4().makeRotationX(1.15)), () => c.add('goldPlain', lathe([[0.02, -0.2], [0.09, -0.16], [0.13, -0.04], [0.1, 0.08], [0.05, 0.14], [0.05, 0.2], [0.08, 0.25]], 14)));
  c.add('stream', tube([[0, 0.38, 0.6], [0, 0.34, 0.7], [0, 0.1, 0.78], [0, -0.5, 0.8]], [0.03, 0.035, 0.045, 0.06], 6));
}

// ---------- serpents
// Scaled body along pts with a gold belly and flame fins. axis: fins point away from this x,z line (null = straight up).
export function serpent(c, pts, s = 1, mat = 'naga', fins = 1, axis = null) {
  const V = (a) => new THREE.Vector3(...a), n = pts.length, r = pts.map((_, i) => s * Math.min(1, 0.22 + i * 0.16) * (i > n - 3 ? 0.86 : 1)), curve = new THREE.CatmullRomCurve3(pts.map(V)), m = (n - 1) * 3;
  const P = Array.from({ length: m + 1 }, (_, k) => curve.getPoint(k / m)), rr = P.map((_, k) => { const f = (k / m) * (n - 1), i = Math.min(n - 2, Math.floor(f)); return r[i] + (r[i + 1] - r[i]) * (f - i); });
  c.add(mat, tube(P.map((p) => p.toArray()), rr, 14)); if (!fins) return;
  const out = (p, t) => { const o = axis ? V([p.x - axis[0], 0, p.z - axis[1]]) : V([0, 1, 0]); return o.addScaledVector(t, -o.dot(t)).normalize(); };
  c.add('goldPlain', tube(P.map((p, k) => { const t = curve.getTangent(k / m); return p.clone().addScaledVector(out(p, t), rr[k] * 0.8).toArray(); }), rr.map((q) => q * 0.36), 7));
  const step = Math.max(1, Math.round(1.1 / (curve.getLength() / m / s))); for (let k = step; k < m; k += step) { const p = P[k], t = curve.getTangent(k / m), o = out(p, t), q = V([0, 0, 0]).crossVectors(o, t); c.mat(new THREE.Matrix4().makeBasis(t, o, q).setPosition(p.clone().addScaledVector(o, rr[k] * 0.95)), () => c.add('goldPlain', leaf(rr[k] * 0.95, rr[k] * 1.5, rr[k] * 0.14), 0, 0, 0, 0, 1, 0, 0.4)); }
}
export function risingNaga(c, s = 2.2, belly = 1) { // rears out of the lake in a tall S, tail coiling behind, facing +z
  const b = [[0.6, 1.2, -13.5], [0.2, 2.5, -12.4], [-0.5, 1.7, -10.6], [-0.5, -0.6, -8.8], [0, -0.7, -7.4], [0.5, 1.2, -5.8], [0.4, 1.7, -4.0], [0, 0.2, -2.0], [0, -0.4, 0.2], [0, 0.6, 2.6], [0, 2.6, 3.6], [0, 4.9, 2.9], [0, 6.9, 1.3], [0, 8.8, 0.7], [0, 10.4, 1.6], [0, 11.1, 2.7]].map((v) => v.map((q) => q * s * 0.62)), top = b[b.length - 1];
  serpent(c, b, s * 0.74, 'naga', 1, [0, 400]); // pale gold belly along the same curve, facing forward
  const cv = new THREE.CatmullRomCurve3(b.map((v) => new THREE.Vector3(...v))), n = 26, B = Array.from({ length: n + 1 }, (_, k) => { const u = 0.5 + 0.5 * (k / n), p = cv.getPoint(u), t = cv.getTangent(u); return [p.x, p.y - t.z * s * (0.36 + 0.34 * (1 - belly)), p.z + t.y * s * (0.36 + 0.34 * (1 - belly))]; }); c.add('goldPlain', tube(B, B.map((_, k) => s * 0.52 * belly * Math.min(1, 0.4 + k * 0.12)), 12));
  for (let k = 5; k < n - 1; k++) { const p = B[k], q = B[k + 1], a = Math.atan2(q[2] - p[2], q[1] - p[1]); c.add('gold', lathe([[s * 0.525 * belly, -s * 0.05], [s * 0.57 * belly, 0], [s * 0.525 * belly, s * 0.05]], 14), ...p, 0, 1, a); }
  c.at(top[0], top[1] - 0.12 * s, top[2] - 0.1 * s, 0, s * 1.85, () => F.nagaHead(c));
}
export function gandhabba(c) { // winged musician of the sky, for the flying figures
  F.apsara(c, true); for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const t = k / 6; c.add(r ? 'pearl' : 'goldPlain', leaf(0.2, (1.5 - r * 0.35) * (1 - 0.4 * t), 0.02, -0.1), s * 0.1, 1.28 - t * 0.1, -0.1 + r * 0.03, 0, [s, 1, 1], -0.35, -s * (0.35 + t * 1.3)); }
}
export { F };
