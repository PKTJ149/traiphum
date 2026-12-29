// A railing that stays open wherever a covered way passes through it.
import { rail } from '../thai.js';
import { nearLink } from '../layout.js';

export function openRail(c, x0, y0, z0, x1, y1, z1, o = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.8)), at = (q) => [x0 + ((x1 - x0) * q) / n, y0 + ((y1 - y0) * q) / n, z0 + ((z1 - z0) * q) / n], free = Array.from({ length: n + 1 }, (_, q) => { const [x, y, z] = at(q); return !nearLink(x, z, y); });
  if (free.every(Boolean)) return rail(c, x0, y0, z0, x1, y1, z1, o);
  for (let q = 0; q < n; ) { if (!free[q] || !free[q + 1]) { q++; continue; } let e = q + 1; while (e < n && free[e + 1]) e++; const a = at(q), b = at(e); if (e - q > 1) rail(c, ...a, ...b, { ...o, ends: [q ? 1 : o.ends?.[0] ?? 1, e < n ? 1 : o.ends?.[1] ?? 1] }); q = e; }
}
