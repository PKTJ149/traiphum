// The words that greet you when you land: name and description in English and Thai, standing on the view itself. The city deepens behind them in its own colour.
import { HEAVENS } from './heavens.js';
const TINT = { 1: '#15306f', 2: '#1d3a78', 3: '#3d2b74', 4: '#3b2c72', 5: '#1c3c8c', 6: '#3a2378', south: '#3a1740', west: '#1d4272', plaza: '#1c4370' };
const ease = (a) => { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); };

export function arrivalWords($, { city }) { // city(world): the words of a world that is not a heaven
  const el = $('words'), soft = el.querySelector('i'), lines = [...el.querySelectorAll('[data-l]')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let t = 0, T = 0, on = false, dim = 1;
  const stop = () => { on = false; el.hidden = true; document.body.classList.remove('greeted'); };
  // Thai has no spaces between words, so each phrase stays whole when the line breaks
  const phrases = (s) => s.replace(/ ๆ/g, '\u00a0ๆ').split(' ').flatMap((w) => { const e = document.createElement('span'); e.textContent = w; return [e, ' ']; });
  return {
    get on() { return on; }, get left() { return on ? T - t : 0; }, stop,
    end() { if (on) T = Math.min(T, t); },
    show(world) {
      const h = HEAVENS[world - 1], c = h ? { name: h.name + ' Heaven', thai: 'สวรรค์ชั้น' + h.thai, about: h.text, aboutThai: h.textThai } : city(world); if (!c?.about) return stop();
      lines[0].textContent = c.name; lines[1].textContent = c.thai; lines[2].textContent = c.about; lines[3].replaceChildren(...phrases(c.aboutThai)); el.style.setProperty('--tint', TINT[world]);
      t = 0; T = 5 + c.aboutThai.length * 0.07; on = true; dim = 1; el.hidden = false; document.body.classList.add('greeted'); document.body.style.setProperty('--words', el.offsetHeight + 'px'); this.update(0, true);
    },
    update(dt, running) { // running: false while the menu or the card of a place is open. The words step aside and their time stands still
      if (!on) return; dim += ((running ? 1 : 0) - dim) * (1 - Math.exp(-9 * dt)); if (running) t += dt; if (t > T + 1.7) return stop();
      soft.style.opacity = ease(t / 1.4) * (1 - ease((t - T) / 1.6)) * dim;
      lines.forEach((e, i) => { const a = ease((t - 0.35 - i * 0.28) / 1.1), o = a * (1 - ease((t - T + 0.2) / 1.1)); e.style.opacity = o * dim; e.style.filter = o > 0.995 || calm ? 'none' : `blur(${((1 - o) * 7).toFixed(2)}px)`; e.style.transform = calm ? '' : `translateY(${((1 - a) * 10).toFixed(2)}px)`; });
    },
  };
}
