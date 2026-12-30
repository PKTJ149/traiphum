// Statues that were scanned from real ones and downloaded. tools/statue.py turns each of them into numbers: corners, directions and the shade in the folds.
import { Geo, tube, TAU } from './gateparts.js';
import lionData from './scan/lion.js';
import angelData from './scan/angel.js';
const DARK = [0.34, 0.30, 0.29], made = new Map();
export function scan(file) { // -> Geo, as high as it was saved, feet at y = 0, facing +z
  if (!made.has(file)) { const { n, m, lo, size, data } = file, raw = Uint8Array.from(atob(data), (q) => q.charCodeAt(0)), g = new Geo(), P = new Uint16Array(raw.buffer, 0, n * 3), N = new Int8Array(raw.buffer, n * 6, n * 3), D = raw.subarray(n * 9, n * 10), tail = raw.slice(n * 10), I = n < 65536 ? new Uint16Array(tail.buffer) : new Uint32Array(tail.buffer);
    const col = new Array(n * 3); for (let k = 0; k < n; k++) { const x = lo[0] + (P[k] / 65535) * size, y = lo[1] + (P[k + n] / 65535) * size, z = lo[2] + (P[k + 2 * n] / 65535) * size; g.vert(x, y, z, N[k] / 127, N[k + n] / 127, N[k + 2 * n] / 127, x + z * 0.6, y); for (let e = 0; e < 3; e++) col[k * 3 + e] = DARK[e] + ((1 - DARK[e]) * D[k]) / 255; }
    for (let k = 0; k < m; k++) g.i.push(I[k]); g.c = col; made.set(file, g); }
  return made.get(file);
}

export const stoneLion = (c, s) => c.add('gStat', scan(lionData), 0, 0, 0, 0, s); // 1 high, on its own base
export function stoneAngel(c) { c.add('gStat', scan(angelData)); // 1.75 high, leaning forward with one hand held out
  c.mat(c.m.clone().identity().makeRotationX(0.45).setPosition(0, 1.525, 0.235), () => { for (const [r, w] of [[0.185, 0.008], [0.155, 0.0035]]) c.add('gGold', tube(Array.from({ length: 49 }, (_, k) => [Math.sin((k / 48) * TAU) * r, Math.cos((k / 48) * TAU) * r, 0]), w, 8)); }); }
