// The first seconds of the site: the logo comes to light on a night sky, then moves to its place in the corner of the front page.
// Everything on the page itself is a CSS animation of opacity and transform, which keeps running while the world is being built.
import Thread from './logo.worker.js?worker&inline';
import { SIZE } from './logo.draw.js';
import full from '../logo/full.webp?url';
export async function opening($) {
  const box = $('opening'), canvas = box.querySelector('canvas'), brand = $('gate').hidden ? $('brand').querySelector('img') : $('gate').querySelector('.logo'), skip = () => { box.remove(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canvas.transferControlToOffscreen || !self.Worker || document.hidden) return skip();
  try {
    const w = new Thread(), pic = await (await fetch(full)).arrayBuffer(), k = Math.min(1, (canvas.clientWidth * Math.min(2, devicePixelRatio)) / SIZE[0]); canvas.width = Math.round(SIZE[0] * k); canvas.height = Math.round(SIZE[1] * k);
    const off = canvas.transferControlToOffscreen(); await new Promise((ok, no) => { setTimeout(() => no(new Error('the logo took too long')), 5000); w.onmessage = ok; w.onerror = (e) => no(new Error(e.message || 'no thread')); w.postMessage({ canvas: off, pic }, [off, pic]); });
    // where the same logo stands on the front page: it lands exactly on it
    const a = canvas.getBoundingClientRect(), b = brand.getBoundingClientRect(), v = b.width / 1525, s = v / (a.width / SIZE[0]);
    box.style.setProperty('--to', `translate(${(b.left - 30 * v - a.left).toFixed(2)}px, ${(b.top - 20 * v - a.top).toFixed(2)}px) scale(${s.toFixed(5)})`);
    document.body.classList.add('opening'); box.classList.add('play'); w.postMessage('play'); setTimeout(() => { document.body.classList.remove('opening'); box.remove(); w.terminate(); }, 5200); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  } catch (e) { console.warn('opening', e?.message); skip(); }
}
