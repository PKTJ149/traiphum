// Draws a world the way a hand would: guide lines, outlines, shading, coloured pencils. Knows nothing about loading or the page.
// Used by sketch.worker.js in its own thread, or by sketch.js on the page where that is not possible.
export const PIC = { w: 1980, h: 1170, base: 900 }; // the picture and its strokes; the camera of the opening view shows the middle 900 from top to bottom
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function Drawing(canvas, make) { // make(w, h): a spare canvas
  const g = canvas.getContext('2d', { alpha: false }); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lead = make(1, 1), paint = make(1, 1), gl = lead.getContext('2d'), gp = paint.getContext('2d');
  // a speckled tile: as ink it breaks a line up on the grain of the paper, very pale it is the paper itself
  const grain = (r, g0, b, lo, hi) => { const c = make(192, 192), q = c.getContext('2d'), d = q.createImageData(192, 192); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = r; d.data[i + 1] = g0; d.data[i + 2] = b; d.data[i + 3] = 255 * (lo + (hi - lo) * Math.pow(rnd(), 0.8)); } q.putImageData(d, 0, 0); return c; };
  const inkTile = grain(44, 42, 52, 0.25, 1), paperTile = grain(120, 96, 60, 0, 0.13), pen = [[0.9, 0.34], [1.75, 0.95], [1.25, 0.85], [0.85, 0.72], [1.0, 0.42]]; // width and strength of each kind of line
  let W = 1, H = 1, k = 1, ox = 0, oy = 0, ink = null, color = null, all = [], lines = [], shade = [], zig = [], sl = 0, ss = 0, nz = 0, art = null, view = null, paper = null;
  const cell = 46;

  function layout() { // fit strokes and picture to the window, exactly as the camera will show the world
    if (!view) return; const { w, h, dpr, zoom, shift } = view; W = Math.round(w * dpr); H = Math.round(h * dpr); for (const c of [canvas, lead, paint]) { c.width = W; c.height = H; }
    k = Math.max((h / PIC.base) * zoom, w / PIC.w, h / PIC.h) * dpr; ox = W / 2 - (PIC.w / 2 + shift) * k; oy = H / 2 - (PIC.h / 2) * k; for (const c of [gl, gp]) { c.setTransform(k, 0, 0, k, ox, oy); c.lineCap = c.lineJoin = 'round'; }
    ink = gl.createPattern(inkTile, 'repeat'); ink.setTransform(new DOMMatrix().scale(1 / k)); paper = g.createPattern(paperTile, 'repeat'); if (art) color = art.img && tint();
    const x0 = -ox / k, x1 = (W - ox) / k, y0 = -oy / k, y1 = (H - oy) / k, seen = (s) => s.x1 > x0 && s.x0 < x1 && s.y1 > y0 && s.y0 < y1, small = w < 700; seed = 5; for (const s of all) s.at = 0;
    const now = all.filter((s) => seen(s) && !(small && s.lvl > 2 && rnd() < 0.5)); lines = now.filter((s) => s.lvl < 4); shade = now.filter((s) => s.lvl === 4);
    zig = []; seed = 23; if (art) for (let y = y0 - 10; y < y1 + 30; y += cell * 0.8) for (let x = x0 - 10; x < x1 + 30; x += cell) zig.push({ x: x + rnd() * 16, y: y + rnd() * 14, o: Math.hypot((x - art.cx) / 760, (y - art.cy) / 470) + rnd() * 0.34 }); zig.sort((a, b) => a.o - b.o); sl = ss = nz = 0;
  }
  const tint = () => { const p = gp.createPattern(art.img, 'no-repeat'); p.setTransform(new DOMMatrix().scale(PIC.w / art.img.width, PIC.h / art.img.height)); return p; };
  // draws stroke s from where the hand left off to the share f of its length
  const line = (s, f, id) => {
    const [w, a] = pen[s.lvl], p = s.p, n = p.length / 2 - 1, from = s.at, to = f >= 1 ? n : Math.floor(n * f * 8) / 8; if (to <= from) return; s.at = to; gl.strokeStyle = ink;
    const P = (t, j, q) => { const i = Math.min(n - 1, Math.floor(t)), r = t - i, m = (v) => { const h = Math.sin(id * 12.9 + (i + (r > 0.99 ? 1 : 0)) * 78.2 + v * 37.7 + q * 9.1) * 43758.5; return (h - Math.floor(h) - 0.5) * j; }; return [p[2 * i] + (p[2 * i + 2] - p[2 * i]) * r + m(1), p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * r + m(2)]; };
    seed = id * 97 + 13; rnd(); for (let q = 0; q < (s.lvl === 1 ? 2 : 1); q++) { const j = q ? 1.1 : 0.3; gl.globalAlpha = a * (q ? 0.55 : 0.8 + rnd() * 0.2); gl.lineWidth = (w * (0.8 + rnd() * 0.45)) / Math.sqrt(k / view.dpr); gl.beginPath(); gl.moveTo(...P(from, j, q)); for (let i = Math.floor(from) + 1; i < to; i++) gl.lineTo(...P(i, j, q)); gl.lineTo(...P(to, j, q)); gl.stroke(); }
  };
  // many hands at once: stroke i starts at its own moment and takes a little while to finish. Returns the first unfinished stroke
  const run = (L, a, x, span, off) => { const N = L.length, e = Math.min(N, Math.ceil(N * x * (1 + span))); while (a < e) { if ((x * (1 + span) - a / N) / span < 1 && x < 1) break; line(L[a], 1, a + off); a++; } for (let i = a; i < e; i++) line(L[i], (x * (1 + span) - i / N) / span, i + off); return a; };
  // coloured pencils: zigzag strokes that carry the colours of the picture itself
  const scrib = (z, pass, id) => { seed = id * 131 + 7; rnd(); gp.strokeStyle = color; gp.globalAlpha = pass ? 0.8 : 0.62; gp.lineWidth = pass ? 9 : 5.2; const r = cell * (pass ? 0.86 : 0.78), t = pass ? -0.62 : -0.95, dx = Math.cos(t), dy = Math.sin(t), n = pass ? 7 : 6; gp.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * r * 1.35, b = (i % 2 ? 0.5 : -0.5) * r * (1.05 + rnd() * 0.35), X = z.x + cell / 2 - dy * a + dx * b, Y = z.y + cell / 2 + dx * a + dy * b; i ? gp.lineTo(X, Y) : gp.moveTo(X, Y); } gp.stroke(); };
  return {
    size(v) { view = v; layout(); },
    set(a) { // { bytes, img, cx, cy } or null for an empty sheet
      art = a; all = []; if (a) { const u = a.bytes; for (let i = 0; i < u.length;) { const lvl = u[i], n = u[i + 1]; let x = u[i + 2] | (u[i + 3] << 8), y = u[i + 4] | (u[i + 5] << 8), x0 = x, x1 = x, y0 = y, y1 = y; const p = [x / 2, y / 2]; i += 6; for (let j = 0; j < n; j++, i += 2) { x += (u[i] << 24) >> 24; y += (u[i + 1] << 24) >> 24; p.push(x / 2, y / 2); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } all.push({ lvl, p, at: 0, x0: x0 / 2 - 2, x1: x1 / 2 + 2, y0: y0 / 2 - 2, y1: y1 / 2 + 2 }); } } layout();
    },
    draw(p) { // p: how far loading is, 0 to 1. Only ever goes forward
      if (!view) return; if (art) { sl = run(lines, sl, Math.pow(clamp(p / 0.56), 1.2), 0.045, 1); ss = run(shade, ss, clamp((p - 0.46) / 0.2), 0.03, 9001); if (color) { const e = Math.floor(zig.length * 2 * clamp((p - 0.6) / 0.4)); for (; nz < e; nz++) nz < zig.length ? scrib(zig[nz], 0, nz) : scrib(zig[nz - zig.length], 1, nz); } }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#f7f2e7'; g.fillRect(0, 0, W, H); g.fillStyle = paper; g.fillRect(0, 0, W, H); if (!art) return; if (nz) g.drawImage(paint, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1 - clamp((p - 0.8) / 0.2) * 0.35; g.drawImage(lead, 0, 0);
    },
  };
}

// How the share on the page follows the share of the work: it moves on by itself while one step takes long, but never far ahead, and never back.
export class Pace {
  constructor() { this.reset(); }
  reset() { this.p = 0; this.to = 0; this.end = false; }
  tick(dt) { const max = this.end ? 1 : Math.min(0.97, this.to + 0.09); this.p = Math.min(max, Math.max(this.p, this.p + dt * (this.end ? 0.55 : clamp((this.to - this.p) * 1.8, 0.03, 0.3)))); return this.p; }
}
