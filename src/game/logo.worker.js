// Plays the logo in its own thread, because the page is busy building the world at the same moment.
import { Logo, END } from './logo.draw.js';
const next = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16); let L = null;
onmessage = async ({ data: m }) => {
  if (m.canvas) { const img = await createImageBitmap(new Blob([m.pic], { type: 'image/webp' })); L = Logo(m.canvas, img, (w, h) => new OffscreenCanvas(w, h)); L.frame(0); postMessage('ready'); }
  if (m === 'play') { let t = 0, last = performance.now(); const loop = (now) => { t += Math.min(0.05, Math.max(0, now - last) / 1000); last = now; L.frame(t); if (t < END) next(loop); }; next(loop); }
};
