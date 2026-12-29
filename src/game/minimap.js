// The small round map while walking. The world is a photograph from straight above; you are the arrow, and the same side always stays up.
import { MAPS } from '../maps/index.js';
const FILES = import.meta.glob('../maps/*.webp', { eager: true, query: '?url', import: 'default' });

export function miniMap($, onOpen) {
  const el = $('map'), land = el.querySelector('div'), img = land.querySelector('img'), me = el.querySelector('svg'); let M = null, marks = [], open = false, big = 0, last = '';
  const toggle = (v = !open) => { if (v === open) return; open = v; el.setAttribute('aria-expanded', v); el.setAttribute('aria-label', v ? 'Close the map' : 'Open the map of the whole place'); if (v) onOpen(); }; el.onclick = (e) => { toggle(); el.blur(); e.stopPropagation(); };
  return {
    get open() { return open; }, toggle,
    load(world, places) { M = MAPS[world]; img.src = FILES[`../maps/${world}.webp`]; land.style.background = M.edge; marks.forEach((m) => m.e.remove()); marks = places.map((p) => { const e = document.createElement('i'); land.append(e); return { e, p }; }); toggle(false); big = 0; last = ''; },
    update(dt, x, z, yaw, found) {
      if (!M) return; big = Math.abs((open ? 1 : 0) - big) < 0.002 ? +open : big + ((open ? 1 : 0) - big) * (1 - Math.exp(-9 * dt)); const key = [x.toFixed(2), z.toFixed(2), yaw.toFixed(3), big.toFixed(3), found.size, innerWidth, innerHeight].join(); if (key === last) return; last = key; // nothing moved: leave the page alone
      const phone = innerWidth < 700, s0 = phone ? 112 : 184, S = s0 + (Math.min(innerWidth - 32, innerHeight - 120, 760) - s0) * big, R = M.r + (M.h - M.r) * big, k = S / 2 / R, ox = x + (M.x - x) * big, oz = z + (M.z - z) * big, h = S / 2;
      const at = phone ? [16, 16] : [innerWidth - 24 - s0, innerHeight - 22 - s0], X = at[0] + ((innerWidth - S) / 2 - at[0]) * big, Y = at[1] + ((innerHeight - S) / 2 - at[1]) * big;
      el.style.width = el.style.height = S.toFixed(1) + 'px'; el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; img.style.width = img.style.height = M.h * 2 * k + 'px'; img.style.transform = `translate(${h + (M.x - M.h - ox) * k}px,${h + (M.z - M.h - oz) * k}px)`;
      me.style.transform = `translate(${h + (x - ox) * k - 40}px,${h + (z - oz) * k - 40}px) rotate(${-yaw}rad) scale(${phone ? 1.1 : 1.45})`;
      for (const { e, p } of marks) { e.style.transform = `translate(${h + (p.at[0] - ox) * k}px,${h + (p.at[2] - oz) * k}px) rotate(45deg)`; e.className = p.go ? 'go' : found.has(p.id) ? 'on' : ''; }
    },
  };
}
