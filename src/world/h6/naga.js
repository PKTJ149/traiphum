// The royal nagas, cut from glass: clear blue scales, a pale belly, a crest of cut diamond along the back, thin rings of gold, and a crowned head with open jaws.
import * as THREE from 'three';
import { tube, lathe, leaf } from '../../core/geo.js';
import { serpent } from '../h1/figures.js';
import { dragonHead } from '../h5/dragon.js';

const V = (a) => new THREE.Vector3(...a), G = 'goldPlain';
// pts: the body from tail to neck; r: its radius; head: size of the head; look: [x, z] direction it faces
export function royalNaga(c, pts, r, head = r * 2.2, look = [0, 1]) {
  serpent(c, pts, r, 'scaleRoyal', 0); const cv = new THREE.CatmullRomCurve3(pts.map(V)), L = cv.getLength(), back = V([0, 1, -0.6]), out = (t) => back.clone().addScaledVector(t, -back.dot(t)).normalize(), n = Math.round((L / r) * 1.0);
  const fr = (u) => { const p = cv.getPointAt(u), t = cv.getTangentAt(u), o = out(t); return { p, t, o, q: new THREE.Vector3().crossVectors(o, t), w: r * Math.min(1, 0.25 + (u * L) / (r * 7)) }; };
  const B = []; for (let k = 2; k <= n; k++) { const f = fr(k / n); B.push(f.p.clone().addScaledVector(f.o, -f.w * 0.42).toArray()); } c.add('bellyRoyal', tube(B, B.map((_, k) => fr((k + 2) / n).w * 0.72), 10)); // belly
  for (let k = 3; k < n; k++) for (const e of [0]) { const f = fr((k + e) / n); c.mat(new THREE.Matrix4().makeBasis(f.q, f.t, f.o.clone().negate()).setPosition(f.p.clone().addScaledVector(f.o, -f.w * 0.42)), () => c.add('goldCarved', lathe([[f.w * 0.72, -f.w * 0.05], [f.w * 0.775, 0], [f.w * 0.72, f.w * 0.05]], 12))); }
  for (let k = 2; k < n * 1.15; k++) { const f = fr(Math.min(0.99, k / (n * 1.15))); c.mat(new THREE.Matrix4().makeBasis(f.t, f.o, f.q).setPosition(f.p.clone().addScaledVector(f.o, f.w * 0.82)), () => { c.add('finRoyal', leaf(f.w * 0.95, f.w * 1.5, f.w * 0.2), 0, 0, 0, 0, 1, 0, 0.55); for (const s of [-1, 1]) c.add('finRoyal', leaf(f.w * 0.5, f.w * 0.7, f.w * 0.12), 0, -f.w * 0.22, s * f.w * 0.5, 0, 1, s * 0.9, 0.5); }); }
  const e = pts[pts.length - 1]; c.at(e[0], e[1] + head * 0.04, e[2], Math.atan2(look[0], look[1]), head, () => { c.wear({ goldPlain: 'finRoyal', goldLine: 'finRoyal' }, () => dragonHead(c)); // a crown of golden flames
    for (let k = 0; k < 5; k++) c.add(G, leaf(0.3 - k * 0.02, 0.95 - Math.abs(k - 1) * 0.16, 0.1, 0.12), 0, 0.42 - k * 0.03, 0.42 - k * 0.2, Math.PI / 2, 1, 0, 0.1 + k * 0.2); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.add(G, leaf(0.26, 0.8 - k * 0.14, 0.08, 0.1), s * 0.16, 0.4, 0.3 - k * 0.2, 0, 1, -0.2, -s * (0.25 + k * 0.2)); c.add('gemIceBlue', lathe([[0.004, -0.12], [0.1, 0], [0.004, 0.16]], 6), 0, 0.5, 0.52); });
}
