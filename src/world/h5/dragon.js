// The two great glass nagas beside the stair: a tall S-shaped body, open jaws, horns, and a mane of clear fins.
import * as THREE from 'three';
import { tube, lathe, leaf } from '../../core/geo.js';
import { E, C } from '../../core/sdf.js';
import { serpent, F } from '../h1/figures.js';

const spike = (c, w, h, x, y, z, ry, rx, rz) => c.add('goldPlain', leaf(w, h, w * 0.14, h * 0.12), x, y, z, ry, 1, rx, rz);
export function dragonHead(c) { // the neck enters at the origin, the head looks along +z; about two units long
  F.put(c, F.sculpt('dragon', [
    ['naga', [E([0, 0.14, 0.02], [0.36, 0.34, 0.46]), C([0, 0.16, 0.3], [0, 0.14, 1.12], 0.27, 0.17), E([0, 0.28, 1.12], [0.17, 0.11, 0.13]), C([0, -0.16, 0.05], [0, -0.5, 0.86], 0.2, 0.085), ...F.mir((s) => [E([s * 0.21, 0.36, 0.4], [0.11, 0.08, 0.22]), E([s * 0.13, 0.05, 1.02], [0.09, 0.09, 0.16]), E([s * 0.27, -0.06, 0.1], [0.14, 0.2, 0.24])])], 0.12, 0.05],
    ['emerald', F.mir((s) => [E([s * 0.27, 0.27, 0.46], [0.055, 0.06, 0.1])]), 0.01, 0.024],
    ['lip', [C([0, -0.12, 0.25], [0, -0.3, 0.78], 0.1, 0.035)], 0.02, 0.035],
    ['pearlBead', F.mir((s) => [C([s * 0.12, 0.0, 1.08], [s * 0.12, -0.2, 1.1], 0.034, 0.006), ...[0.5, 0.68, 0.86].map((z) => C([s * 0.16, 0.0, z], [s * 0.16, -0.12, z + 0.01], 0.026, 0.006)), ...[0.46, 0.64, 0.8].map((z) => C([s * 0.1, -0.2 - z * 0.28, z], [s * 0.1, -0.06 - z * 0.26, z + 0.02], 0.024, 0.006))]), 0.01, 0.02]]));
  for (const s of [-1, 1]) {
    c.add('goldPlain', tube([[s * 0.16, 0.4, 0.05], [s * 0.3, 0.78, -0.2], [s * 0.36, 1.18, -0.3], [s * 0.3, 1.62, -0.62]], [0.1, 0.085, 0.055, 0.008], 7)); c.add('goldPlain', tube([[s * 0.33, 0.9, -0.24], [s * 0.52, 1.14, -0.2], [s * 0.6, 1.4, -0.34]], [0.055, 0.04, 0.006], 6)); // horns with one branch
    c.add('goldPlain', tube([[s * 0.17, 0.2, 1.12], [s * 0.42, 0.26, 1.34], [s * 0.62, 0.02, 1.3], [s * 0.78, 0.1, 1.06]], [0.03, 0.026, 0.018, 0.004], 5)); // whiskers
    for (let k = 0; k < 6; k++) { const a = k / 5; spike(c, 0.34 - a * 0.06, 1.05 - a * 0.42, s * (0.26 + 0.06 * a), 0.32 - a * 0.62, -0.02 + a * 0.12, 0, -0.95 + a * 0.12, -s * (0.35 + a * 1.35)); } // fins behind the cheeks
    for (let k = 0; k < 3; k++) spike(c, 0.16, 0.42 - k * 0.07, s * 0.1, -0.42 + k * 0.04, 0.66 - k * 0.2, 0, 2.5, s * 0.2);
  }
  for (let k = 0; k < 7; k++) spike(c, 0.36 - k * 0.012, 1.02 - Math.abs(k - 2) * 0.09, 0, 0.42 - k * 0.12, 0.2 - k * 0.15, Math.PI / 2, 0, 0.72 + k * 0.17);
}
const BODY = [[6.6, 1.0, -9.4], [7.2, 1.5, -7.4], [6.6, 1.25, -5.2], [4.6, 1.3, -3.2], [2.2, 1.5, -1.2], [0.2, 2.1, 0.9], [-1.3, 3.8, 2.4], [-1.5, 6.0, 2.7], [-0.4, 8.0, 1.6], [0.9, 9.9, 0.1], [1.2, 11.9, -0.9], [0.4, 13.7, -0.5], [-0.3, 14.7, 1.0]];
export function dragon(c, k = 1) { // stands on y = 0; tail to +x and back, head forward and a little to -x
  c.at(0, 0, 0, 0, k, () => {
    serpent(c, BODY, 1.24, 'naga', 1, [0, 400]); const cv = new THREE.CatmullRomCurve3(BODY.map((v) => new THREE.Vector3(...v)));
    for (let q = 0; q < 15; q++) { const u = 0.4 + (0.56 * q) / 14, p = cv.getPoint(u), t = cv.getTangent(u); for (const s of [-1, 1]) { const o = new THREE.Vector3(s, 0, 0).addScaledVector(t, -s * t.x).normalize(), n = new THREE.Vector3().crossVectors(o, t); c.mat(new THREE.Matrix4().makeBasis(t, o, n).setPosition(p.clone().addScaledVector(o, 1.02).addScaledVector(n, 0)), () => c.add('goldPlain', leaf(0.62, 0.95, 0.1, 0.1), 0, 0, 0, 0, 1, 0, 0.8)); } }
    const e = BODY[BODY.length - 1]; c.at(e[0], e[1] + 0.1, e[2] - 0.2, -0.2, 2.75, () => dragonHead(c));
  });
}
