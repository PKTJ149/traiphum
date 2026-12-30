// The light of many lamps for the price of one: every lamp of a world is painted once into a map seen from above, and the finishing pass
// (core/post.js) looks up there how much lamp light falls on each point. A hundred lamps cost exactly as much as one.
// While a world is being built, lamps are reported with glowAt(), and light that climbs a facade or a statue from below with floodAt().
import * as THREE from 'three';

export const LAMPS = [], FLOODS = [], SPIRES = [];
export const forgetLamps = () => { LAMPS.length = FLOODS.length = SPIRES.length = 0; };
const v = new THREE.Vector3(), size = (c) => { const e = c.m.elements; return Math.hypot(e[0], e[1], e[2]); };
// low: a lamp on a tall post lights what lies this far below it. r: how far the light reaches (metres), k: strength, halo: size of the soft shine round the lamp itself (0: none)
export function glowAt(c, x, y, z, { r = 10, k = 1, col = [1, 0.70, 0.38], halo = 1.6, grow = true, low = 0 } = {}) { const s = grow ? size(c) : 1; v.set(x, y, z).applyMatrix4(c.m); LAMPS.push({ x: v.x, y: v.y, z: v.z, low, r: r * s, k, col, halo: halo * s }); }
// light from below: starts at height y and fades upwards
export function floodAt(c, x, y, z, { r = 12, k = 1, col = [1, 0.84, 0.62] } = {}) { v.set(x, y, z).applyMatrix4(c.m); FLOODS.push({ x: v.x, y: v.y, z: v.z, r, k, col }); }

// Every golden spire asks for a soft light from below (world/thai.js). Only worlds that do not report their own lamps use it.
export function spireAt(c, r) { v.set(0, 0, 0).applyMatrix4(c.m); const s = size(c) * r; if (s > 0.7) SPIRES.push({ x: v.x, y: v.y - s, z: v.z, r: s * 2.6 + 1, k: 0.62, col: [1, 0.80, 0.52] }); }

// Worlds that do not report their lamps one by one: find everything that is made of lamp glass, gather what stands close together into one lamp, and note where it shines.
// Lit windows and doors count as weak lamps. -> the box that holds them all, or null
const SHINES = { lamp: [1, 1], lotusGlow: [0.5, 1], petalLamp: [0.6, 1], glow: [0.5, 1], lampRoyal: [1, 1], lampWarm: [1, 1], lampCut: [0.7, 0], glowGem: [0.6, 1], glowPane: [0.5, 1], lampMoon: [1, 0], petalMoon: [0.6, 0], glowMoon: [0.5, 0] }, WARM = [1, 0.70, 0.38], COOL = [0.80, 0.86, 1.05];
export function findLamps(parts, cell = 5) { // parts: Builder.b, the pieces of the world by 'zone|material#...'
  const at = new Map(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [key, L] of parts) { const [zone, rest] = key.split('|'), S = SHINES[rest.split('#')[0]]; if (!S || /^(far|sky|halo)/.test(zone)) continue;
    for (const { p } of L) { const m = p.length / 3; let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i += 3) { x += p[i]; y += p[i + 1]; z += p[i + 2]; } x /= m; y /= m; z /= m; const id = `${Math.round(x / cell)},${Math.round(y / 7)},${Math.round(z / cell)}`; let q = at.get(id); if (!q) at.set(id, (q = { x: 0, y: 1e9, z: 0, n: 0, k: 0, warm: 0 })); q.x += x; q.y = Math.min(q.y, y); q.z += z; q.n++; q.k = Math.max(q.k, S[0]); q.warm += S[1]; } }
  const all = [...at.values()].map((q) => ({ ...q, x: q.x / q.n, z: q.z / q.n })), near = new Map(); for (const q of all) { const id = `${Math.floor(q.x / 12)},${Math.floor(q.z / 12)}`; near.set(id, (near.get(id) || 0) + q.k); }
  for (const q of all) { const crowd = near.get(`${Math.floor(q.x / 12)},${Math.floor(q.z / 12)}`); LAMPS.push({ x: q.x, y: q.y, z: q.z, low: 2.2, r: 13, k: (1.15 * q.k) / Math.max(1, crowd / 2.4), col: q.warm / q.n > 0.5 ? WARM : COOL, halo: 0 }); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); } // where lamps stand close together each gives a little less
  const roofs = new Map(); for (const q of SPIRES) { const id = `${Math.round(q.x / 7)},${Math.round(q.z / 7)}`, b = roofs.get(id); if (!b || b.r < q.r) roofs.set(id, q); } FLOODS.push(...roofs.values()); // one light for a cluster of spires
  return all.length ? [(x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 16] : null;
}

// box: [x, z of the middle, half its width]
export function lampField([cx, cz, half], n = 512) {
  const paint = (list, soft) => { const a = new Float32Array(n * n * 4), sum = new Float32Array(n * n), px = (2 * half) / n;
    for (const { x, y: top, low = 0, z, r, k, col } of list) { const y = top - low; const u = (x - cx + half) / px, w = (z - cz + half) / px, R = r / px; for (let j = Math.max(0, Math.floor(w - R)); j <= Math.min(n - 1, w + R); j++) for (let i = Math.max(0, Math.floor(u - R)); i <= Math.min(n - 1, u + R); i++) { const d = Math.hypot(i + 0.5 - u, j + 0.5 - w) / R; if (d >= 1) continue; const f = k * (soft ? Math.min(1, (1 - d) * 3) : (1 - d * d) ** 2 * (0.45 + 0.55 / (1 + d * d * 7))), q = j * n + i; for (let e = 0; e < 3; e++) a[q * 4 + e] += f * col[e]; a[q * 4 + 3] += f * y; sum[q] += f; } }
    const near = list.length ? list.reduce((s, l) => s + l.y - (l.low || 0), 0) / list.length : 0; for (let q = 0; q < n * n; q++) a[q * 4 + 3] = sum[q] > 1e-5 ? a[q * 4 + 3] / sum[q] : near;
    const h = new Uint16Array(a.length); for (let q = 0; q < a.length; q++) h[q] = THREE.DataUtils.toHalfFloat(a[q]); const t = new THREE.DataTexture(h, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  return { box: [cx, cz, half], lamps: paint(LAMPS, false), floods: paint(FLOODS, true) };
}
