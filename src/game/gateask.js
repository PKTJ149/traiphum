// The question before every gate between the heavens. It opens by itself when you walk up to a door of light, or when you press E near one.
// Only the button (or Enter) takes you through. After "Stay here" the same gate keeps silent until you have walked away from it.
import { HEAVENS } from './heavens.js';
const TINT = { 1: '#2fb8d6', 2: '#f0b04a', 3: '#8f6cf0', 4: '#a9cdf5', 5: '#f09ac0', 6: '#b48cf5', plaza: '#4fb9c4' };

export function gateAsk($, { here, hold, release, go }) { // here(): number of the heaven you are in; hold, release: stop and continue the walk
  const el = $('ask'), yes = $('askGo'), no = $('askStay'); let gate = null, quiet = null, since = 0;
  const reach = (p, x, z) => Math.hypot(p.look[0] - x, p.look[2] - z);
  const shut = () => { el.close(); quiet = gate; gate = null; };
  const stay = () => { if (!el.open) return; shut(); release(); }, leave = () => { if (!el.open || performance.now() - since < 300) return; const p = gate; shut(); go(p); }; // the key that is still held down from walking must not answer
  yes.onclick = leave; no.onclick = stay;
  el.addEventListener('cancel', (e) => { e.preventDefault(); stay(); });
  el.addEventListener('keydown', (e) => {
    e.stopPropagation(); if (e.code === 'Tab') return; const own = e.target === yes || e.target === no;
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) stay(); } else if (e.code === 'Enter' && !own) { e.preventDefault(); if (!e.repeat) leave(); } else if (e.repeat || (!own && e.code === 'Space')) e.preventDefault();
  });
  return {
    get open() { return el.open; },
    ask(p) {
      if (el.open) return; const h = HEAVENS[p.go - 1], up = p.go > here(); gate = p; since = performance.now(); hold(p); // the human world lies below every heaven
      $('askTitle').textContent = h ? `Go ${up ? 'up' : 'down'} to ${h.name} Heaven?` : 'Go down to the Human World?'; $('askThai').replaceChildren(...[`ต้องการ${up ? 'ขึ้นไป' : 'ลงไป'}`, h ? `สวรรค์ชั้น${h.thai}` : 'โลกมนุษย์', 'ใช่ไหม'].map((s) => Object.assign(document.createElement('span'), { textContent: s }))); // a line may only end between these parts, never inside a name
      el.style.setProperty('--door', p.tint || TINT[p.go]);
      el.showModal(); el.focus({ preventScroll: true });
    },
    keepQuiet(p) { quiet = p; }, // for the gate you have just come out of
    // Called on every step: opens the question at the door itself
    watch(p, places, x, z) { if (quiet && (!places.includes(quiet) || reach(quiet, x, z) > quiet.near + 1.4)) quiet = null; if (p?.go && p !== quiet && reach(p, x, z) < p.near) this.ask(p); },
  };
}
