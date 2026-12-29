// The walking map of a world: surfaces you can stand on and solid things that block you.
// Every heaven owns one WalkMap; the player always uses the one that is switched on with useMap().
import { clamp } from './util.js';

export const EYE = 1.66;
const CELL = 8;

export class WalkMap {
  constructor(start) { this.start = start; this.S = []; this.solids = []; this.grid = null; }
  // Surfaces are functions (x, z) -> height or null.
  rect(x0, x1, z0, z1, y) { this.S.push((x, z) => (x >= x0 && x <= x1 && z >= z0 && z <= z1 ? y : null)); }
  ramp(x0, x1, z0, z1, y0, y1, ax = 'z') {
    this.S.push((x, z) => {
      if (x < x0 || x > x1 || z < Math.min(z0, z1) || z > Math.max(z0, z1)) return null;
      const t = ax === 'z' ? (z - z0) / (z1 - z0) : (x - x0) / (x1 - x0); return y0 + (y1 - y0) * clamp(t, 0, 1);
    });
  }
  disc(cx, cz, r, y) { this.S.push((x, z) => ((x - cx) ** 2 + (z - cz) ** 2 <= r * r ? y : null)); }
  path(ax, az, bx, bz, w, h) {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L;
    this.S.push((x, z) => { const u = (x - ax) * dx + (z - az) * dz, v = (x - ax) * dz - (z - az) * dx; return u < 0 || u > L || Math.abs(v) > w ? null : typeof h === 'function' ? h(u / L) : h; });
  }
  // A place with its own turned axes (a whole city, for example). Returns the same helpers in local coordinates.
  frame(ox, oy, oz, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry), M = this;
    const loc = (x, z) => { const a = x - ox, b = z - oz; return [a * c - b * s, a * s + b * c]; }, out = (x, z) => [ox + x * c + z * s, oz - x * s + z * c];
    const T = new WalkMap(), wrap = (n) => (...a) => { T[n](...a); const f = T.S.pop(); M.S.push((x, z) => { const [u, v] = loc(x, z), h = f(u, v); return h === null ? null : h + oy; }); };
    return { ox, oy, oz, ry, loc, out, rect: wrap('rect'), ramp: wrap('ramp'), disc: wrap('disc'), path: wrap('path'),
      post: (x, z, r, y0 = -5, y1 = 200) => { const [X, Z] = out(x, z); post(X, Z, r, y0 + oy, y1 + oy); },
      wall: (x0, x1, z0, z1, y0 = -5, y1 = 200) => (ry ? M.solids.push({ k: 2, x0, x1, z0, z1, y0: y0 + oy, y1: y1 + oy, ox, oz, c, s, out }) : wall(ox + x0, ox + x1, oz + z0, oz + z1, y0 + oy, y1 + oy)) };
  }
}

let cur = null;
export const useMap = (m) => { cur = m; m.solids.length = 0; m.grid = null; return m; };
export const startOf = () => cur.start;

// Highest surface you could be standing on, given your current height (null = no footing).
export function ground(x, z, y, step = 0.8, drop = 1.6) {
  let best = null;
  for (const f of cur.S) { const h = f(x, z); if (h !== null && h <= y + step && h >= y - drop && (best === null || h > best)) best = h; }
  return best;
}

// ---------- solid things (pillars, walls, trees, statues)
let off = [0, 0, 0]; // set by shifted()
export const post = (x, z, r, y0 = -5, y1 = 200) => cur.solids.push({ k: 0, x: x + off[0], z: z + off[2], r, y0: y0 + off[1], y1: y1 + off[1] });
export const wall = (x0, x1, z0, z1, y0 = -5, y1 = 200) => cur.solids.push({ k: 1, x0: x0 + off[0], x1: x1 + off[0], z0: z0 + off[2], z1: z1 + off[2], y0: y0 + off[1], y1: y1 + off[1] });
// Inside fn every solid thing lands (dx, dy, dz) further on: this is how a finished building gets a twin. Draw it inside c.at(dx, dy, dz, 0, 1, ...) as well
export const shifted = (dx, dy, dz, fn) => { const was = off; off = [was[0] + dx, was[1] + dy, was[2] + dz]; fn(); off = was; };
// Repeats all solid things added since the n-th one, moved along x
export const repeat = (n, dx) => { for (const s of cur.solids.slice(n)) cur.solids.push(s.k === 0 ? { ...s, x: s.x + dx } : { ...s, x0: s.x0 + dx, x1: s.x1 + dx }); };
export const solidCount = () => cur.solids.length;

// Solids are sorted into 8 m squares once, so each step only checks what is close by.
function nearby(x, z) {
  let g = cur.grid;
  if (!g || g.n !== cur.solids.length) {
    g = cur.grid = { n: cur.solids.length, m: new Map() };
    for (const s of cur.solids) {
      let a, b, c, d; if (s.k === 0) [a, b, c, d] = [s.x - s.r, s.x + s.r, s.z - s.r, s.z + s.r]; else if (s.k === 1) [a, b, c, d] = [s.x0, s.x1, s.z0, s.z1];
      else { const P = [[s.x0, s.z0], [s.x1, s.z0], [s.x0, s.z1], [s.x1, s.z1]].map(([p, q]) => s.out(p, q)); a = Math.min(...P.map((p) => p[0])); b = Math.max(...P.map((p) => p[0])); c = Math.min(...P.map((p) => p[1])); d = Math.max(...P.map((p) => p[1])); }
      for (let i = Math.floor((a - 1) / CELL); i <= Math.floor((b + 1) / CELL); i++) for (let j = Math.floor((c - 1) / CELL); j <= Math.floor((d + 1) / CELL); j++) { const k = i * 1000 + j; if (!g.m.has(k)) g.m.set(k, []); g.m.get(k).push(s); }
    }
  }
  return g.m.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || [];
}
// Push a circle out of an upright box. Returns true when it touched.
function pushBox(p, r, s) {
  const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
  if (d > 0) { if (d >= r) return false; p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; return true; }
  const e = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], m = e.indexOf(Math.min(...e));
  if (m === 0) p.x = s.x0 - r; else if (m === 1) p.x = s.x1 + r; else if (m === 2) p.z = s.z0 - r; else p.z = s.z1 + r;
  return true;
}
// Push a circle of radius r out of every solid it overlaps.
export function resolve(p, r, feet) {
  let hit = false; const near = nearby(p.x, p.z);
  for (let it = 0; it < 3; it++) for (const s of near) {
    if (feet > s.y1 - 0.35 || feet + 1.7 < s.y0) continue;
    if (s.k === 0) {
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), R = r + s.r;
      if (d < R) { const q = d || 1e-4; p.x = s.x + (dx / q) * R; p.z = s.z + (dz / q) * R; hit = true; }
    } else if (s.k === 1) hit = pushBox(p, r, s) || hit;
    else { // turned box: work in its own axes, then turn back
      const a = p.x - s.ox, b = p.z - s.oz, q = { x: a * s.c - b * s.s, z: a * s.s + b * s.c };
      if (pushBox(q, r, s)) { [p.x, p.z] = s.out(q.x, q.z); hit = true; }
    }
  }
  return hit;
}
