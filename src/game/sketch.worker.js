// Runs the pencil drawing in its own thread, so that the hand keeps moving while the page is busy building the world.
import { Drawing, Pace } from './sketch.draw.js';
let D = null, on = false, last = 0, told = false, gap = 0, n = 0; const pace = new Pace(), next = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
const loop = (now) => { if (!on) return; const dt = Math.min(0.1, (now - last) / 1000); if (n++) gap = Math.max(gap, now - last); last = now; D.draw(pace.tick(dt)); if (pace.end) postMessage({ p: pace.p }); if (pace.p >= 1 && !told) { told = true; on = false; postMessage({ done: true, gap: Math.round(gap), frames: n }); return; } next(loop); };
const go = () => { if (on || !D) return; on = true; last = performance.now(); next(loop); };
onmessage = async ({ data: m }) => {
  if (m.canvas) D = Drawing(m.canvas, (w, h) => new OffscreenCanvas(w, h));
  if (m.view) { D.size(m.view); if (!on) D.draw(pace.p); }
  if (m.clear) { pace.reset(); told = false; gap = n = 0; D.set(null); go(); }
  if (m.art) { const img = await createImageBitmap(new Blob([m.art.pic], { type: 'image/webp' })); D.set({ ...m.art, img }); if (m.art.now) { pace.p = 1; pace.end = true; } }
  if (m.to !== undefined) pace.to = Math.max(pace.to, m.to);
  if (m.end) { pace.end = true; go(); }
};
