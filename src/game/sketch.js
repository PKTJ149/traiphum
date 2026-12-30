// The loading screen: a sheet of paper on which the world you are going to is sketched, coloured, and then becomes the real view.
// start(world), progress(share, words), await finish(), reveal(). Pictures and strokes are made by tools/pictures.mjs.
import Thread from './sketch.worker.js?worker&inline';
import { Drawing, Pace } from './sketch.draw.js';
const FILES = import.meta.glob('../sketch/*.{bin,webp}', { eager: true, query: '?url', import: 'default' }), file = (w, x) => FILES[`../sketch/${w}.${x}`], bytes = async (url) => new Uint8Array(await (await fetch(url)).arrayBuffer());
const HEART = { 1: [760, 330], 2: [650, 330], 3: [720, 380], 4: [720, 330], 5: [760, 440], 6: [720, 250], south: [710, 250], west: [720, 300], plaza: [800, 430] }; // where the main palace stands: colouring begins there

export function sketchScreen($, { zoom, shift }) { // zoom(), shift(world): how the camera shows this window compared with the picture
  const title = $('title'), canvas = $('sketch'), pct = $('pct'), what = $('what'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let world = null, open = false, done = null, shown = 0, job = 0, send, stats = null;
  const say = (p) => { shown = Math.max(shown, p); pct.textContent = Math.round(shown * 100) + '%'; }, finished = () => { say(1); done?.(); done = null; };
  try {
    if (!canvas.transferControlToOffscreen || !self.Worker) throw 0; const w = new Thread(), off = canvas.transferControlToOffscreen(); w.onmessage = ({ data }) => { if (data.p && !calm) say(data.p); if (data.done) { stats = data; finished(); } }; w.onerror = (e) => { console.warn('sketch', e.message); finished(); }; send = (m, list) => w.postMessage(m, list || []); send({ canvas: off }, [off]);
  } catch { // no second thread: draw here, a little after every building step
    const D = Drawing(canvas, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })), pace = new Pace(); let last = 0, on = false;
    const loop = (now) => { if (!on) return; D.draw(pace.tick(Math.min(0.6, (now - last) / 1000))); last = now; if (pace.p >= 1) { on = false; finished(); } else requestAnimationFrame(loop); };
    send = async (m) => { if (m.view) D.size(m.view); if (m.clear) { pace.reset(); D.set(null); last = performance.now(); if (!on) { on = true; requestAnimationFrame(loop); } } if (m.art) { const img = new Image(); img.src = file(world, 'webp'); await img.decode(); D.set({ ...m.art, img }); if (m.art.now) pace.p = 1; } if (m.to !== undefined) pace.to = Math.max(pace.to, m.to); if (m.end) { pace.end = true; if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } } };
  }
  const size = () => open && send({ view: { w: innerWidth, h: innerHeight, dpr: Math.min(devicePixelRatio, innerWidth < 700 ? 2 : 1.5), zoom: zoom(world), shift: shift(world) } }); addEventListener('resize', size);
  return {
    get open() { return open; }, get stats() { return stats; },
    covered: () => new Promise((r) => { const t0 = performance.now(), look = () => (getComputedStyle(canvas).opacity > 0.99 || performance.now() - t0 > 1500 ? setTimeout(r, 40) : setTimeout(look, 30)); look(); }), // the sheet hides the old view completely: now the heavy work may begin
    start(w) { // the sheet comes in at once; the pencils follow as soon as the strokes are unpacked
      const id = String(w); if (open && world === id) return; world = id; open = true; shown = 0; say(0); const mine = ++job; title.classList.add('sketching'); size(); send({ clear: true });
      Promise.all([bytes(file(id, 'bin')), bytes(file(id, 'webp'))]).then(([b, pic]) => { if (mine === job) { const [x, y] = HEART[id]; send({ art: { bytes: b, pic, cx: x + 270, cy: y + 135, now: calm } }, [b.buffer, pic.buffer]); } }).catch((e) => console.warn('sketch', e));
    },
    progress(p, words) { if (words) what.textContent = words; say(Math.min(p, 0.97)); send({ to: p }); },
    finish: () => (calm || document.hidden ? Promise.resolve(finished()) : new Promise((r) => { const t = setTimeout(() => finished(), 4000); done = () => { clearTimeout(t); r(); }; send({ end: true }); })), // never holds the visitor up for long
    reveal() { open = false; title.classList.remove('sketching'); },
    fail(words) { title.classList.add('failed'); what.textContent = words; },
  };
}
