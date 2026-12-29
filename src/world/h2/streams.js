// Water that finds its own way: every fall is broken into stretches that each head somewhere else, over ledges of uneven height, and brooks that wind across the terraces.
// Only numbers here, no drawing, so that layout.js can use it. A stretch has the same form as in h6/cascade.js: steps = [height, how far out, how far sideways, width there compared with w]
import { lerp } from '../../core/util.js';

const rnd = (n) => { const q = Math.sin(n * 91.7 + 17.3) * 43758.5453; return q - Math.floor(q); };
let id = 0;
// x, z: where the water leaves the edge; yaw: which way the edge faces; y1, y0: upper and lower water; run: how far it reaches out; turn: how much the stretches swing from side to side;
// lead: how far the water first runs out over the edge, where the cliff below bulges; arms: thin side streams, -1 left and 1 right; hang: below the rocks the water falls free and dissolves in the clouds
export function wander(seed, { x, z, yaw = 0, w, y1, y0, run = 5, k = 1, arms = [-1, 1], turn = 0.6, hang = false, far = false, lead: L0 = 0 }) {
  const list = [], o = far ? { hill: 1 } : {}, q = (i) => rnd(seed * 13.7 + i), foot = hang ? Math.max(y0, y1 - Math.min((y1 - y0) * 0.3, 5.5 * k)) : y0;
  const stretch = (x, z, yaw, w, y1, y0, run, s, i, lead) => { // two to four ledges that all head the same way
    const h = y1 - y0, m = Math.max(1, Math.min(3, Math.round(h / (3.4 * k)))), S = [[y1, lead, 0, 1]]; let y = y1, d = lead, a = 0;
    for (let j = 1; j < m; j++) { y = y1 - h * (j / m + (q(i + j * 3) - 0.5) * 0.5 / m); d += (run / m) * (0.5 + q(i + j * 5)); a += s * w * (0.12 + 0.22 * q(i + j * 7)); S.push([y, d, a, 0.75 + 0.55 * q(i + j * 11)]); }
    S.push([y0, d, a * 0.85, 1.15]); list.push({ x, z, yaw, w, k, pre: 1.3 * k, steps: S, arm: 0, id: (id += 7), rag: Math.min(1.8, 0.3 + w * 0.12), ...o });
    const e = d + 1.0 * k; return [x + Math.cos(yaw) * a * 0.85 + Math.sin(yaw) * e, z - Math.sin(yaw) * a * 0.85 + Math.cos(yaw) * e];
  };
  const H = y1 - foot, n = H < 5 * k ? 1 : H < 11 * k ? 2 : H < 24 * k ? 3 : 4, W = Array.from({ length: n }, (_, i) => 0.55 + q(i + 40)), sum = W.reduce((a, b) => a + b, 0); let p = [x, z], y = y1, s = q(1) < 0.5 ? -1 : 1, last = yaw;
  for (let i = 0; i < n; i++) { const y2 = i === n - 1 ? foot : y - (H * W[i]) / sum; last = yaw + s * turn * (0.5 + 0.7 * q(i + 2)); p = stretch(p[0], p[1], last, w * (0.8 + 0.4 * q(i + 9)), y, y2, run / n, -s, i * 20, (i ? 1.2 : 1.7) * k + (i ? 0 : L0) + q(i + 5) * 0.7 * k); y = y2; s = -s; }
  const end = [p[0], foot, p[1]];
  if (hang) list.push({ x: p[0], z: p[1], yaw: last, w: w * 0.95, k, pre: 1.4 * k, steps: [[foot, 0.9 * k, 0, 1], [y0, 0.9 * k, 0, 1]], hang: true, bare: true, id: (id += 7), rag: 0.5 });
  arms.forEach((side, j) => { const a = side * w * (0.72 + 0.4 * q(j + 60)), low = H > 6 && q(j + 70) > 0.45 ? H * 0.28 * q(j + 71) : 0, yw = yaw + side * (0.2 + 0.4 * q(j + 62)), u = Math.max(1.1 * Math.min(k, 1.6), w * (0.24 + 0.16 * q(j + 64))); // a side stream may well up a little below the edge
    const b = stretch(x + Math.cos(yaw) * a, z - Math.sin(yaw) * a, yw, u, y1 - low, foot + (hang ? H * 0.3 * q(j + 66) : 0), run * (0.5 + 0.4 * q(j + 68)), -side, 100 + j * 20, 1.5 * k + L0);
    if (hang) list.push({ x: b[0], z: b[1], yaw: yw, w: u, k, pre: 1.2 * k, steps: [[list[list.length - 1].steps.at(-1)[0], 0.6 * k, 0, 1], [y0 + (y1 - y0) * 0.3 * q(j + 67), 0.6 * k, 0, 1]], hang: true, bare: true, id: (id += 7), rag: 0.4 }); });
  return { list, end };
}
// A brook across a terrace: from one point to another at height y, w = half its width, amp = how far it winds
export function brook(x0, z0, x1, z1, y, w, amp = 1, seed = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
  const at = (v) => { const e = Math.sin(Math.PI * Math.min(1, Math.max(0, v))), a = amp * Math.min(1, e * 1.8) * (Math.sin(v * L * 0.32 + seed) * 0.72 + Math.sin(v * L * 0.13 + seed * 2.3) * 0.5); return [lerp(x0, x1, v) + nx * a, lerp(z0, z1, v) + nz * a]; };
  return { L, at, y, w, nx, nz, seed, wide: (v) => w * (0.82 + 0.16 * Math.sin(v * L * 0.41 + seed * 3) + 0.1 * Math.sin(v * L * 0.9 + seed)) };
}
