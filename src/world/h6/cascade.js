// Waterfalls that look grown, not built. steps: [height, how far out the water has run, how far it has wandered sideways, width there compared with w]
import { clamp } from '../../core/util.js';

export const tumble = (x, z, yaw, w, k, steps, o = {}) => ({ x, z, yaw, w, k, pre: 1.2 * k, steps, ...o });
const rnd = (n) => { const q = Math.sin(n * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q); };
// One waterfall: two to four arms that leave the edge at different places and find their own way down over ledges of rock, no two of them alike.
// x: middle, w: width, run: how far it reaches out, y1 and y0: height of the upper and the lower water, front(x): z of the edge. Every world makes its own cascade()
export function cascade(seed = 1) {
  return ({ x, w, run, y1, y0, front, lev, o = {} }) => { const h = y1 - y0, arms = w > 20 ? [[-0.1, 0.5, 1], [0.33, 0.24, 0.72], [-0.44, 0.17, 0.55], [0.5, 0.09, 0.4]] : w > 12 ? [[-0.08, 0.62, 1], [0.38, 0.24, 0.6]] : [[0, 0.85, 1]], flip = seed % 2 ? 1 : -1;
  return arms.map(([at, share, far], i) => { const q = seed++ * 7, n = i ? 2 + Math.floor(rnd(q) * 2) : 4, S = [[y1, 1.0 + rnd(q + 1) * 1.6, 0, 1]]; const cut = i ? Array.from({ length: n }, (_, j) => j / n) : [[0, 0.16, 0.6, 0.82], [0, 0.34, 0.5, 0.86], [0, 0.1, 0.26, 0.72], [0, 0.44, 0.7, 0.84]][q % 4]; let y = y1, d = S[0][1], side = 0; for (let j = 1; j < n; j++) { y = y1 - h * clamp((cut[j] ?? j / n) + (rnd(q + j * 3) - 0.5) * 0.12, 0.08, 0.92); d += (run * far) / n * (0.6 + 0.8 * rnd(q + j * 5)); side += (j % 2 ? 1 : -1) * flip * (i % 2 ? -1 : 1) * w * (0.07 + 0.13 * rnd(q + j * 11)); S.push([y, d, side, 0.72 + 0.62 * rnd(q + j * 13)]); } S.push([y0, d, side * 0.8, 1.15]);
    const X = x + flip * at * w * 0.92; return tumble(X, (o.z ?? front(X)) - 0.6 - i * 0.5, flip * at * -0.22, Math.max(2.2, w * share), i ? 1.15 : 1.5, S, { lev, arm: i, id: q, rag: Math.min(2.2, 0.5 + w * share * 0.11), ...o }); }); };
}
