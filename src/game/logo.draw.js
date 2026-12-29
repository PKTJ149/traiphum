// The logo in motion: light opens along the golden arc, the spire grows out of it, the name follows from left to right.
// frame(t) draws one moment, t in seconds; nothing moves or bends, the finished picture is only uncovered.
export const SIZE = [1590, 760], END = 3; // END: the logo is complete and still
const HEART = [876, 376], ARC = [[467, 414], [580, 394], [680, 384], [780, 378], [876, 376], [980, 380], [1080, 390], [1180, 404], [1280, 422], [1365, 434]], TAG = 676;
const ease = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, out = (a, b, t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - a) / (b - a))), 3), bump = (a, b, t) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
const line = (p, d, back) => { for (const [x, y] of back ? [...ARC].reverse() : ARC) p.lineTo(x, y + d); };

export function Logo(canvas, img, make) {
  const [W, H] = SIZE, q = canvas.getContext('2d'), tmp = make(W, H), c = tmp.getContext('2d'), P = {}, path = (f) => { const p = new Path2D(); f(p); return p; };
  P.arc = path((p) => { p.moveTo(ARC[0][0], ARC[0][1] - 9); line(p, -9); line(p, 11, true); p.closePath(); });
  P.spire = path((p) => { p.moveTo(630, 0); p.lineTo(630, 380); line(p, -8); p.lineTo(1130, 380); p.lineTo(1130, 0); p.closePath(); });
  P.name = path((p) => { p.moveTo(0, 0); p.lineTo(630, 0); p.lineTo(630, 376); for (const [x, y] of ARC.slice(0, 3).reverse()) p.lineTo(x, y - 9); for (const [x, y] of ARC) p.lineTo(x, y + 11); p.lineTo(1400, 380); p.lineTo(W, 380); p.lineTo(W, TAG); p.lineTo(0, TAG); p.closePath(); });
  P.tag = path((p) => p.rect(0, TAG, W, H - TAG));
  // uncovers one part of the logo. The gradient runs from "from" to "to" (points); a is how far the light has come, soft the width of its edge
  const part = (p, from, to, a, soft, both) => {
    if (a <= 0) return; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.save(); c.clip(p); c.drawImage(img, 0, 0, W, H); c.restore(); if (a >= 1) return q.drawImage(tmp, 0, 0);
    const L = Math.hypot(to[0] - from[0], to[1] - from[1]), e = soft / L, f = a * (1 + e), stop = (g, x, col) => g.addColorStop(both ? 0.5 + Math.min(1, Math.max(0, x)) / 2 : Math.min(1, Math.max(0, x)), col), mirror = (g, x, col) => both && g.addColorStop(0.5 - Math.min(1, Math.max(0, x)) / 2, col);
    const fill = (mode, list) => { const g = c.createLinearGradient(...from, ...to); for (const [x, col] of list) { stop(g, x, col); mirror(g, x, col); } c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(0, 0, W, H); };
    fill('source-atop', [[f - e * 1.9, 'rgba(255,240,206,0)'], [f - e * 0.75, 'rgba(255,240,206,.92)'], [f, 'rgba(255,240,206,.92)']]); fill('destination-in', [[f - e, '#000'], [f, 'transparent']]); q.drawImage(tmp, 0, 0);
  };
  const glow = (x, y, rx, ry, a, col) => { if (a <= 0) return; q.save(); q.translate(x, y); q.scale(rx, ry); const g = q.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.3, `rgba(${col},${a * 0.42})`); g.addColorStop(1, `rgba(${col},0)`); q.globalCompositeOperation = 'lighter'; q.fillStyle = g; q.fillRect(-1, -1, 2, 2); q.restore(); };
  return { frame(t) {
    q.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); if (t >= END) return q.drawImage(img, 0, 0, W, H);
    const [x, y] = HEART, air = ease(0, 0.6, t) * (1 - ease(1.9, END, t)); glow(x, y - 30, 700, 340, 0.3 * air, '255,206,130');
    part(P.arc, [360, 0], [1392, 0], out(0.15, 1.0, t), 90, true); part(P.spire, [0, 380], [0, 14], ease(0.5, 1.5, t), 90); part(P.name, [30, 90], [1560, 0], ease(0.85, 2.15, t), 210); part(P.tag, [50, 0], [1590, 0], out(1.75, 2.6, t), 130, true);
    // the first spark, the star on the tip of the spire, and one last gleam over the metal
    const s = bump(0, 0.9, t); glow(x, y, 60 + 420 * out(0, 0.6, t), 5, s, '255,236,196'); glow(x, y, 90, 90, s * 0.9, '255,232,190');
    const k = bump(1.3, 2.1, t); glow(x, 30, 120, 3.4, k, '255,244,220'); glow(x, 30, 3.4, 26, k, '255,244,220'); glow(x, 30, 26, 26, k * 0.8, '255,226,170');
    const g = ease(2.2, END, t); if (g > 0 && g < 1) { c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.drawImage(img, 0, 0, W, H); const at = -250 + g * (W + 500), l = c.createLinearGradient(at - 130, -40, at + 130, 40); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, 'rgba(255,250,236,.75)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.globalCompositeOperation = 'source-in'; c.fillStyle = l; c.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter'; q.drawImage(tmp, 0, 0); q.globalCompositeOperation = 'source-over'; }
  } };
}
