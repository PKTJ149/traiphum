// Draws what streams.js has planned: the rocks under every waterfall, the brooks between them and the pools where the water wells up.
import { sheet } from '../../core/geo.js';
import { rng } from '../../core/util.js';
import { post } from '../../core/map.js';
import { rock } from '../grounds.js';
import { flowerBush } from '../h5/flora.js';
import { vines } from '../h5/parts.js';
import { falls } from '../h6/grounds.js';
import { FALLS, BROOKS, SPRINGS, NAN, TOWN, NBR, grown, nearLink } from '../layout.js';
import { SAL } from './skins.js';

// A round pool where the water of a fall wells up, with stones round it except where it runs out
function pool(c, R, x0, y, z0, rx, rz, seed) {
  c.zone = 'brook'; c.add('waterBrook', sheet((u, v) => [x0 + Math.sin(u * 6.2832) * rx * v, y + 0.06, z0 + Math.cos(u * 6.2832) * rz * v], 28, 3, { up: [0, 1, 0], uv: (u, v) => [(Math.sin(u * 6.2832) * rx * v) / 2.6, (Math.cos(u * 6.2832) * rz * v) / 2.6] }));
  const n = Math.round((rx + rz) * 1.7); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + R() * 0.2; if (Math.cos(a) > 0.55) continue; const x = x0 + Math.sin(a) * (rx + 0.35), z = z0 + Math.cos(a) * (rz + 0.35); c.zone = 'wild'; rock(c, x, y + 0.05, z, 0.5 + R() * 0.7, i * 3 + seed, 0.72, 9, 6); if (R() < 0.45) { c.zone = 'grove'; flowerBush(c, x + Math.sin(a) * 0.6, y, z + Math.cos(a) * 0.6, 0.45 + R() * 0.4, R, R() < 0.5 ? 'leaf' : R() < 0.5 ? 'pink' : 'bloomWhite'); } post(x, z, 0.95, y - 1, y + 2); }
}
export function streams(c) {
  const R = rng(4242); c.wear(SAL, () => {
    falls(c, R, FALLS.filter((f) => !f.bare)); // `bare` water falls free, without rock
    // the flanks of every bed are piled up with boulders, so that no fall looks like a slab
    c.zone = 'wild'; FALLS.forEach((f, i) => { if (f.bare) return; const S = Math.sin(f.yaw), C = Math.cos(f.yaw), k = f.k, n = f.steps.length - 1; for (let j = 0; j < n; j++) { const [y, d, o = 0, q = 1] = f.steps[j], y2 = f.steps[j + 1][0], m = f.hill ? 2 : Math.min(7, 2 + Math.round(((y - y2) * d) / (7 * k * k))); for (const s of [-1, 1]) for (let t = 0; t < m; t++) { const v = (t + R()) / m, a = o + s * ((f.w * q) / 2 + k * (1.7 + 1.5 * v + R() * 0.5)), e = d * (0.15 + 0.85 * R()) - 0.4 * k, r = k * (0.8 + R() * 1.0), Y = y - (y - y2) * v - 0.2 * k, X = f.x + C * a + S * e, Z = f.z - S * a + C * e; rock(c, X, Y, Z, r, i * 7 + j * 13 + t * 3 + s, 0.9, ...(f.hill ? [7, 5] : [9, 6])); if (!f.hill && R() < 0.4) { c.zone = 'grove'; flowerBush(c, X, Y + r * 0.6, Z, 0.5 + R() * 0.6, R, ['leaf', 'leaf', 'bloomWhite', 'pink'][Math.floor(R() * 4)]); c.zone = 'wild'; } } } });
    // creepers over the edges of the terraces
    const dry = (x, z) => nearLink(x, z, 26, 1) || nearLink(x, z, 50, 1) || FALLS.some((f) => !f.bare && Math.hypot(f.x - x, f.z - z) < f.w * 0.5 + 0.8) || Math.hypot(x - NBR.bx, z - NBR.bz) < 4.5;
    for (const [t, side, len, k] of [[NAN.P, 1, 5.4, 1.3], [NAN.Q, 1, 4.6, 1.2], [NAN.R, 1, 4.6, 1.2], [NAN.T, 1, 4.8, 1.2], [TOWN.S, 0, 5.6, 1.3], [TOWN.A, 0, 4.4, 1.2], [TOWN.B, 0, 4.4, 1.2], [TOWN.C, 0, 4.6, 1.2]]) { const L = grown(t.poly, 0.35), ring = [...L, L[0]].map(([x, z]) => [x, t.y - 0.9, z]), area = L.reduce((a, [x, z], i) => { const [u, v] = L[(i + 1) % L.length]; return a + x * v - u * z; }, 0); vines(c, area < 0 ? ring : ring.reverse(), R, { len, k, step: 1.15, skip: dry, zone: 'vine', dry: true }); }
    for (const [x, y, z, a, b] of SPRINGS) pool(c, R, x, y, z, a, b, Math.round(x));
    BROOKS.forEach((b, i) => { const n = Math.ceil(b.L / 1.1); c.zone = 'brook'; c.add('waterBrook', sheet((u, v) => { const [x, z] = b.at(v), q = (u * 2 - 1) * b.wide(v); return [x + b.nx * q, b.y + 0.06, z + b.nz * q]; }, 4, n, { up: [0, 1, 0], uv: (u, v) => [(u * 2 * b.w) / 2.6, (v * b.L) / 2.6] }));
      for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const v = (k + 0.2 + 0.6 * R()) / n, [x, z] = b.at(v), o = s * (b.wide(v) + 0.1 + R() * 0.35), r = 0.35 + R() * R() * 0.75; c.zone = 'wild'; rock(c, x + b.nx * o, b.y + 0.02, z + b.nz * o, r, i * 31 + k * 3 + s, 0.75, 8, 5);
        if (R() < 0.42) { c.zone = 'grove'; flowerBush(c, x + b.nx * (o + s * 0.5), b.y - 0.05, z + b.nz * (o + s * 0.5), 0.4 + R() * 0.45, R, R() < 0.5 ? 'leaf' : R() < 0.6 ? 'bloomWhite' : 'pink'); } }
      for (let v = 0; v <= 1; v += 1 / n) { const [x, z] = b.at(v); if (Math.hypot(x + 80, z + 29) < 4.4 || nearLink(x, z, b.y + 0.5, 1.6)) continue; /* the little bridge */ post(x, z, b.wide(v) + 0.35, b.y - 1, b.y + 2); } });
    for (const f of FALLS) if (!f.hill && !f.bare && !(f.z < 10 && f.z > 0 && f.x > -31 && f.x < -21)) { /* that one is behind the railing of a bridge */ const S = Math.sin(f.yaw), C = Math.cos(f.yaw); f.steps.forEach(([y, d, a = 0, q = 1], j) => { const e = d + (j === f.steps.length - 1 ? 1.2 : 0); post(f.x + C * a + S * e, f.z - S * a + C * e, (f.w * q) / 2 + 0.9, y - 1, y + 2.4); }); } // nobody walks through the foot of a waterfall
  });
}
