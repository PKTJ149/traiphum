// All surface textures are painted by code (no image files needed).
import * as THREE from 'three';
import { rng, fbm, vnoise, clamp, lerp, smooth } from '../core/util.js';

const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const gray = (v) => { v = Math.round(clamp(v, 0, 1) * 255); return `rgb(${v},${v},${v})`; };
let ANISO = 8;
export const setAniso = (n) => { ANISO = n; };

function tex(canvas, { srgb = false, repeat = 1, wrap = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  if (Array.isArray(repeat)) t.repeat.set(...repeat); else t.repeat.set(repeat, repeat);
  return t;
}
// Turn a grey height painting into a normal map, so flat faces catch light like carvings.
function normals(canvas, k = 2) {
  const w = canvas.width, h = canvas.height, s = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const [o, x] = mk(w, h), im = x.createImageData(w, h), H = (a, b) => s[(((b + h) % h) * w + ((a + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (H(i - 1, j) - H(i + 1, j)) * k, dy = (H(i, j + 1) - H(i, j - 1)) * k, l = 1 / Math.hypot(dx, dy, 1), q = (j * w + i) * 4;
    im.data[q] = (dx * l * 0.5 + 0.5) * 255; im.data[q + 1] = (dy * l * 0.5 + 0.5) * 255; im.data[q + 2] = (l * 0.5 + 0.5) * 255; im.data[q + 3] = 255;
  }
  x.putImageData(im, 0, 0); return o;
}
function pixels(w, h, f) {
  const [c, x] = mk(w, h), im = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = f(i / w, j / h, i, j), q = (j * w + i) * 4; im.data[q] = p[0]; im.data[q + 1] = p[1]; im.data[q + 2] = p[2]; im.data[q + 3] = p[3] ?? 255; }
  x.putImageData(im, 0, 0); return c;
}

// Rounded relief: stroke/fill the same path several times, thinner and brighter.
function relief(x, path, w, lo, hi, n = 7) {
  x.lineJoin = x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t = i / (n - 1); x.lineWidth = Math.max(w * (1 - t), 0.8); x.strokeStyle = gray(lerp(lo, hi, Math.sqrt(t))); x.beginPath(); path(x); x.stroke(); }
}
function petal(x, r0, r1, w) { x.moveTo(r0, 0); x.quadraticCurveTo(lerp(r0, r1, 0.45), w, r1, 0); x.quadraticCurveTo(lerp(r0, r1, 0.45), -w, r0, 0); }
function flower(x, cx, cy, r, n, hi = 1) {
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < n; k++) {
    x.save(); x.translate(cx, cy); x.rotate(((k + ring * 0.5) / n) * Math.PI * 2);
    const R = r * (ring ? 0.62 : 1);
    for (let i = 0; i < 6; i++) { const t = i / 5; x.fillStyle = gray(lerp(0.35, hi, t)); x.beginPath(); petal(x, R * lerp(0.1, 0.2, t), R * lerp(1, 0.8, t), R * lerp(0.42, 0.1, t)); x.fill(); }
    x.restore();
  }
  for (let i = 0; i < 6; i++) { const t = i / 5; x.fillStyle = gray(lerp(0.4, 1, t)); x.beginPath(); x.arc(cx, cy, r * 0.2 * (1 - t * 0.85), 0, 7); x.fill(); }
}
function kanok(x, cx, cy, s, rot, flip) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(flip ? -s : s, s);
  relief(x, (c) => { c.moveTo(0, 0); c.bezierCurveTo(30, -4, 44, -34, 22, -46); c.bezierCurveTo(6, -54, -8, -36, 6, -28); }, 15, 0.3, 0.95);
  relief(x, (c) => { c.moveTo(20, -8); c.bezierCurveTo(52, -14, 58, -48, 50, -78); }, 12, 0.3, 0.9);
  relief(x, (c) => { c.moveTo(34, -20); c.bezierCurveTo(56, -28, 72, -42, 76, -60); }, 8, 0.3, 0.8);
  x.restore();
}
function ornamentHeight(S = 512) {
  const [c, x] = mk(S * 2); x.scale(2, 2); x.fillStyle = gray(0.22); x.fillRect(0, 0, S, S);
  const wrap = (f) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { x.save(); x.translate(a, b); f(); x.restore(); } };
  wrap(() => {
    relief(x, (k) => { k.moveTo(S / 2, 0); k.lineTo(S, S / 2); k.lineTo(S / 2, S); k.lineTo(0, S / 2); k.closePath(); }, 26, 0.3, 0.8);
    for (const [cx, cy] of [[S / 2, S / 2], [0, 0]]) for (let q = 0; q < 4; q++) { // flame buds pointing out from each rosette
      x.save(); x.translate(cx, cy); x.rotate((q * Math.PI) / 2);
      const bud = (r0, r1, w) => (k) => { k.moveTo(r0, 0); k.bezierCurveTo(r0 + 18, w, (r0 + r1) / 2 + 8, w, r1, 0); k.bezierCurveTo((r0 + r1) / 2 + 8, -w, r0 + 18, -w, r0, 0); };
      relief(x, bud(70, 196, 62), 13, 0.3, 0.9); relief(x, bud(92, 164, 34), 9, 0.3, 0.8); for (let i = 0; i < 5; i++) { x.fillStyle = gray(lerp(0.4, 1, i / 4)); x.beginPath(); bud(104 + i * 3, 146 - i * 4, 14 - i * 2.4)(x); x.fill(); }
      for (const f of [1, -1]) { relief(x, (k) => { k.moveTo(78, 18 * f); k.bezierCurveTo(98, 78 * f, 146, 78 * f, 138, 48 * f); k.bezierCurveTo(134, 36 * f, 118, 42 * f, 122, 52 * f); }, 10, 0.3, 0.85); }
      x.restore();
    }
  });
  wrap(() => { flower(x, S / 2, S / 2, 78, 8); flower(x, 0, 0, 78, 8); flower(x, S / 2, 0, 40, 6); flower(x, 0, S / 2, 40, 6); });
  return c;
}

// Finds the painted gold in a floor drawing, so only the inlay behaves like metal (blue = metal, green = roughness).
function inlayMask(canvas) {
  const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  return tex(pixels(w, h, (u, v, i, j) => { const q = (j * w + i) * 4, g = smooth(60, 105, d[q] - d[q + 2]) * smooth(0, 20, d[q] - d[q + 1]) * smooth(0.3, 0.45, d[q + 1] / (d[q] + 1)); return [0, lerp(26, 58, g), 140 * g]; }));
}

export function makeTextures() {
  const T = {}, S = 512;
  // --- gold carving
  const orn = ornamentHeight(S), O = S * 2;
  T.ornN = tex(normals(orn, 5));
  const od = orn.getContext('2d').getImageData(0, 0, O, O).data;
  const H = (i, j) => od[(j * O + i) * 4] / 255;
  // --- enamel mosaic: gold relief on blue-green glass chips
  T.mosaicOf = (lo, hi, gold = [255, 200, 104], t = 0.3) => tex(pixels(O, O, (u, v, i, j) => { // same carving, any two enamel colours
    const h = H(i, j), g = smooth(t, t + 0.14, h);
    const qx = u * 64 + v * 64, qy = u * 64 - v * 64 + 256, cx = Math.floor(qx), cy = Math.floor(qy), r = vnoise((cx % 128) * 7.3, (cy % 128) * 3.7, 1009, 9), grout = smooth(0, 0.12, Math.min(qx - cx, 1 - qx + cx, qy - cy, 1 - qy + cy));
    const e = lerp(0.7, 1.25, r) * lerp(0.72, 1, grout), pal = [0, 1, 2].map((q) => lerp(lo[q], hi[q], r));
    return [lerp(pal[0] * e, gold[0], g), lerp(pal[1] * e, gold[1], g), lerp(pal[2] * e, gold[2], g)];
  }), { srgb: true });
  T.mosC = T.mosaicOf([16, 78, 112], [24, 104, 134]);
  const mosMask = (t) => tex(pixels(O, O, (u, v, i, j) => { const g = smooth(t, t + 0.14, H(i, j)); return [0, lerp(40, 70, g), lerp(60, 255, g)]; }));
  T.mosM = mosMask(0.3); T.mosM2 = mosMask(0.56);
  // --- pale lace: gold relief on ivory and aqua glass
  // dense gold scrollwork with chips of teal and pearl glass between the leaves
  T.filC = tex(pixels(O, O, (u, v, i, j) => { const g = smooth(0.2, 0.36, H(i, j)), a = smooth(0.46, 0.56, fbm(u * 9, v * 9, 9, 3, 77)), b = smooth(0.52, 0.6, fbm(u * 9 + 3, v * 9, 9, 3, 12)); const q = [lerp(lerp(70, 40, a), 150, b), lerp(lerp(34, 104, a), 158, b), lerp(lerp(10, 112, a), 150, b)]; return [lerp(q[0], 250, g), lerp(q[1], 198, g), lerp(q[2], 104, g)]; }), { srgb: true });
  T.laceC = tex(pixels(O, O, (u, v, i, j) => { const g = smooth(0.24, 0.4, H(i, j)), a = fbm(u * 6, v * 6, 6, 3, 21); return [lerp(196 + a * 40, 248, g), lerp(214 + a * 18, 202, g), lerp(216 + a * 20, 122, g)]; }), { srgb: true });
  // --- opal: milky white glass with aqua and rose clouds, gold flecks
  T.opalC = tex(pixels(S, S, (u, v) => { const a = smooth(0.42, 0.68, fbm(u * 4, v * 3, 12, 4, 31)), b = smooth(0.48, 0.72, fbm(u * 5 + 7, v * 4, 20, 4, 47)), w = 0.9 + 0.12 * fbm(u * 16, v * 5, 80, 3, 12), f = smooth(0.735, 0.78, vnoise(u * 60, v * 60, 60, 5)) * 0.7; return [lerp(lerp(246, 176, a) + b * 8, 246, f) * w, lerp(lerp(246, 222, a) - b * 16, 206, f) * w, lerp(lerp(248, 236, a), 140, f) * w]; }), { srgb: true });
  // --- fish-scale roof tiles, silver-blue
  const N = 14, rnd = rng(5), shade = Array.from({ length: N * N }, () => rnd());
  const roofH = new Float32Array(S * S);
  const scales = (lo, hi, rimC, rimK) => tex(pixels(S, S, (u, v, i, j) => {
    const y = v * N; let row = Math.floor(y), fy = y - row, X = u * N + (row % 2) * 0.5, col = Math.floor(X), fx = X - col - 0.5;
    const edge = 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(fx) * 2, 1.7)));
    let dep = edge - fy;
    if (dep < 0) { row += 1; X = u * N + (row % 2) * 0.5; col = Math.floor(X); fx = X - col - 0.5; fy -= 1; dep = 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(fx) * 2, 1.7))) - fy; }
    const r = shade[(((row % N) + N) % N) * N + (((col % N) + N) % N)];
    roofH[j * S + i] = clamp(0.35 + (fy + 1) * 0.28 - 0.12 * fx * fx * 4, 0, 1) * smooth(0, 0.07, dep) ;
    const rim = 1 - smooth(0.03, 0.13, dep), b = lerp(0.72, 1.12, r) * lerp(1, 0.55, 1 - smooth(0, 0.05, dep));
    const c = [0, 1, 2].map((q) => lerp(lo[q], hi[q], r) * b);
    return c.map((q, k) => lerp(q, rimC[k], rim * rimK));
  }), { srgb: true });
  T.scales = scales;
  T.tileC = scales([192, 200, 211], [222, 228, 236], [244, 242, 238], 0.35); // roof: light grey with a hint of blue
  T.nagaC = scales([10, 84, 62], [30, 132, 96], [255, 200, 96], 0.95);
  T.tileN = tex(normals(pixels(S, S, (u, v, i, j) => { const h = roofH[j * S + i] * 255; return [h, h, h]; }), 2.6));
  // --- marble
  const vein = (u, v, s) => { const w = fbm(u * 4, v * 4, 4, 5, s) * 2.2, a = Math.abs(fbm(u * 5 + w, v * 5 + w * 0.7, 1e6, 4, s + 9) - 0.5); return 1 - smooth(0, 0.05, a); };
  const marble = (u, v) => { // blended at borders to tile
    const bl = (f) => { const a = smooth(0.8, 1, u), b = smooth(0.8, 1, v); return lerp(lerp(f(u, v), f(u - 1, v), a), lerp(f(u, v - 1), f(u - 1, v - 1), a), b); };
    return [bl((a, b) => vein(a + 3, b + 3, 1)), bl((a, b) => fbm((a + 3) * 3, (b + 3) * 3, 1e6, 4, 7))];
  };
  const M = []; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) M.push(marble(i / 256, j / 256));
  T.marbleC = tex(pixels(256, 256, (u, v, i, j) => { const [a, b] = M[j * 256 + i], k = lerp(0.9, 1.02, b) - a * 0.10; return [240 * k, 235 * k, 236 * k + a * 7]; }), { srgb: true });
  // --- polished marble slabs (8 m tile, 2 m slabs, every slab cut from a different part of the stone)
  const slab = pixels(1024, 1024, (u, v, i, j) => {
    const X = i >> 8, Y = j >> 8, id = X * 7 + Y * 13 + 3, li = i & 255, lj = j & 255, fx = id & 1 ? 255 - li : li, fy = id & 2 ? 255 - lj : lj;
    const at = (a, b) => M[((b + id * 37) & 255) * 256 + ((a + id * 91) & 255)], [a, b] = id & 4 ? at(fx, fy) : at(fy, fx), a2 = at(fx >> 1, fy >> 1)[0], e = Math.min(li, 255 - li, lj, 255 - lj);
    const k = (lerp(0.86, 1.04, b) * lerp(0.95, 1.03, vnoise(X + 0.01, Y + 0.01, 4, 5)) - a * 0.17 - a2 * 0.12) * (e < 1 ? 0.62 : e < 2 ? 0.84 : 1);
    return [243 * k, 238 * k, 240 * k + (a + a2) * 6];
  });
  T.slabC = tex(slab, { srgb: true });
  // gold-lined lotus with an emerald heart, drawn at the origin with radius r
  const lotus = (x, r) => {
    const pet = (r0, r1, w) => { x.beginPath(); x.moveTo(r0 * r, 0); x.bezierCurveTo(lerp(r0, r1, 0.25) * r, w * r, lerp(r0, r1, 0.7) * r, w * r, r1 * r, 0); x.bezierCurveTo(lerp(r0, r1, 0.7) * r, -w * r, lerp(r0, r1, 0.25) * r, -w * r, r0 * r, 0); };
    for (const [n, off, r0, r1, w, fill] of [[8, 0, 0.2, 0.98, 0.2, '#efe6dc'], [8, 0.5, 0.16, 0.76, 0.19, '#f8f2ea'], [8, 0, 0.1, 0.5, 0.13, '#f3dcae']]) for (let k = 0; k < n; k++) { x.save(); x.rotate(((k + off) / n) * 6.28318); pet(r0, r1, w); x.fillStyle = fill; x.fill(); x.lineWidth = r * 0.045; x.strokeStyle = '#cf962f'; x.stroke(); pet(lerp(r0, r1, 0.2), lerp(r0, r1, 0.8), w * 0.5); x.lineWidth = r * 0.016; x.strokeStyle = '#dcae55'; x.stroke(); x.restore(); }
    x.fillStyle = '#d9a441'; x.beginPath(); x.arc(0, 0, r * 0.17, 0, 7); x.fill(); x.fillStyle = '#0b8f5b'; x.beginPath(); x.moveTo(0, -r * 0.13); x.lineTo(r * 0.13, 0); x.lineTo(0, r * 0.13); x.lineTo(-r * 0.13, 0); x.fill();
  };
  { const [c, x] = mk(256); x.translate(128, 128); lotus(x, 126); T.rosette = tex(c, { srgb: true, wrap: false }); T.rosetteM = inlayMask(c); }
  // --- terrace paving: the same slabs with a lotus in each panel, double gold lines and emerald lozenges at the crossings
  { const [c, x] = mk(1024); x.drawImage(slab, 0, 0); x.fillStyle = '#cf9a3c';
    for (const [o, w] of [[9, 5], [19, 2]]) for (const q of [o, 1024 - o - w]) { x.fillRect(q, 0, w, 1024); x.fillRect(0, q, 1024, w); }
    x.save(); x.translate(512, 512); lotus(x, 112); x.restore();
    const loz = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.fill(); };
    for (const X of [0, 1024]) for (const Y of [0, 1024]) { loz(X, Y, 58, '#cf9a3c'); loz(X, Y, 48, '#22308c'); loz(X, Y, 26, '#e0b053'); loz(X, Y, 18, '#0b8f5b'); }
    for (const [X, Y] of [[512, 256], [512, 768], [256, 512], [768, 512]]) { loz(X, Y, 16, '#cf9a3c'); loz(X, Y, 10, '#22308c'); }
    T.floorC = tex(c, { srgb: true }); T.floorM = inlayMask(c); }
  // --- rock
  const rk = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, a = fbm(u * 6, v * 6, 6, 6, 21), b = 1 - Math.abs(fbm(u * 4, v * 7, 4 * 7, 5, 33) - 0.5) * 2; rk[j * S + i] = clamp(a * 0.55 + b * b * 0.5 - 0.1, 0, 1); }
  T.rockC = tex(pixels(S, S, (u, v, i, j) => { const h = rk[j * S + i], k = lerp(0.42, 1.18, h), m = fbm(u * 5, v * 5, 5, 4, 55); return [lerp(150, 168, m) * k, lerp(148, 156, m) * k, lerp(150, 140, m) * k]; }), { srgb: true });
  T.rockN = tex(normals(pixels(S, S, (u, v, i, j) => { const h = rk[j * S + i] * 255; return [h, h, h]; }), 5));
  // --- bark: long twisting ridges
  { const h = new Float32Array(256 * 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = i / 256, v = j / 256, w = fbm(u * 4, v * 2, 4, 4, 41), r = 1 - Math.abs(Math.sin((u * 5 + v + w * 0.9) * 3.14159)); h[j * 256 + i] = clamp(1 - Math.pow(r, 2.2) * 0.85 - fbm(u * 24, v * 6, 24, 3, 43) * 0.3, 0, 1); }
    T.barkN = tex(normals(pixels(256, 256, (u, v, i, j) => { const q = h[j * 256 + i] * 255; return [q, q, q]; }), 5)); T.barkC = tex(pixels(256, 256, (u, v, i, j) => { const k = lerp(0.42, 1.08, h[j * 256 + i]) * 255; return [k, k * 0.985, k * 0.96]; }), { srgb: true }); }
  // --- grass ground
  T.grassC = tex(pixels(256, 256, (u, v) => { const a = fbm(u * 10, v * 10, 10, 4, 61), b = vnoise(u * 90, v * 90, 90, 62), k = 0.5 + a * 0.55 + b * 0.24; return [96 * k + a * 30, 122 * k + 10, 52 * k]; }), { srgb: true });
  // --- water ripples
  T.waterN = tex(normals(pixels(256, 256, (u, v) => { const h = (fbm(u * 6, v * 6, 6, 5, 71) * 0.7 + 0.3 * (1 - Math.abs(fbm(u * 8, v * 8, 8, 3, 81) - 0.5) * 2)) * 255; return [h, h, h]; }), 3));
  // --- foliage cards
  const card = (paint, seed, n, size) => {
    const [c, x] = mk(256), R = rng(seed);
    for (let k = 0; k < n; k++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * 98; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(a + (R() - 0.5) * 2.2);
      paint(x, R, size * lerp(0.7, 1.25, R()), k / n); x.restore();
    }
    const t = tex(c, { srgb: true, wrap: false }); return t;
  };
  // sprigs of glossy leaves: every leaf has a lit half, a shaded half and a midrib
  const sprigs = (seed, count, mix, L0, wide) => { const [c, x] = mk(512), R = rng(seed);
    for (let k = 0; k < count; k++) { const t = k / count, a = R() * 6.283, r = Math.sqrt(R()) * 176; x.save(); x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); x.rotate(R() * 6.283); const n = 6 + Math.floor(R() * 3);
      for (let q = 0; q < n; q++) { const L = L0 * (0.75 + R() * 0.45), w = L * wide, col = mix(t, R), rgb = (f) => `rgb(${col.map((v) => Math.min(255, v * f)).join()})`; x.save(); x.rotate((q / n) * 6.283 + (R() - 0.5) * 0.3); x.translate(5, 0);
        x.fillStyle = rgb(0.74); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, w, L, 0); x.lineTo(0, 0); x.fill(); x.fillStyle = rgb(1.12); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -w, L, 0); x.lineTo(0, 0); x.fill(); x.strokeStyle = rgb(1.45); x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(L * 0.94, 0); x.stroke(); x.restore(); }
      x.restore(); }
    return tex(c, { srgb: true, wrap: false }); };
  T.leafA = sprigs(11, 30, (t, R) => { const k = lerp(0.6, 1.08, t) * lerp(0.88, 1.12, R()), y = R() * t; return [lerp(78, 142, y) * k, lerp(134, 178, y) * k, lerp(38, 56, y) * k]; }, 66, 0.44);
  const blossom = (cols, seed, n, size, heart = 'rgb(255,226,140)') => card((x, R, s, t) => {
    const k = lerp(0.72, 1.08, t), c = cols[Math.floor(R() * cols.length)];
    for (let p = 0; p < 5; p++) { x.rotate(6.283 / 5); x.fillStyle = `rgb(${c[0] * k},${c[1] * k},${c[2] * k})`; x.beginPath(); petal(x, 1, s, s * 0.7); x.fill(); }
    x.fillStyle = heart; x.beginPath(); x.arc(0, 0, s * 0.18, 0, 7); x.fill();
  }, seed, n, size);
  // the same flowers cut from glass: every petal has a light and a dark facet, a bright rim and a clear star in its heart
  T.blossomCut = (cols, seed, n, size) => card((x, R, s, t) => {
    const k = lerp(0.7, 1.06, t), c = cols[Math.floor(R() * cols.length)], col = (q) => `rgb(${c.map((v) => Math.min(255, v * k * q)).join(',')})`, tip = [s * 1.02, 0], wide = [s * 0.6, s * 0.37];
    for (let p = 0; p < 5; p++) { x.rotate(6.283 / 5); [[1, 1.2], [-1, 0.74]].forEach(([d, q]) => { x.fillStyle = col(q); x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 0.34, d * s * 0.27); x.lineTo(wide[0], d * wide[1]); x.lineTo(...tip); x.closePath(); x.fill(); }); x.strokeStyle = `rgba(255,255,255,${0.55 + 0.45 * t})`; x.lineWidth = Math.max(1, s * 0.075); x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 0.34, s * 0.27); x.lineTo(...wide); x.lineTo(...tip); x.lineTo(wide[0], -wide[1]); x.lineTo(s * 0.34, -s * 0.27); x.closePath(); x.stroke(); }
    x.fillStyle = 'rgb(255,255,255)'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, r = s * (i % 2 ? 0.1 : 0.27); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  }, seed, n, size);
  T.sprigs = sprigs; T.blossom = blossom; T.pinkA = blossom([[238, 142, 196], [222, 112, 178], [246, 176, 214], [190, 96, 176]], 23, 120, 17);
  T.peachA = sprigs(29, 26, (t, R) => { const q = R(), k = lerp(0.72, 1.06, t); return (q < 0.15 ? [148, 168, 84] : q < 0.4 ? [236, 122, 116] : q < 0.75 ? [250, 164, 152] : [255, 212, 198]).map((v) => v * k); }, 54, 0.4);
  { const [c, x] = mk(256), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#ffcf62'); g.addColorStop(0.7, '#e58a1c'); g.addColorStop(1, '#8a3d08'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.translate(128, 128); for (let k = 0; k < 40; k++) { x.rotate(6.28318 / 40); x.fillStyle = 'rgba(255,240,180,.22)'; x.beginPath(); x.moveTo(20, -1.5); x.lineTo(180, -6); x.lineTo(180, 6); x.lineTo(20, 1.5); x.fill(); } T.halo = tex(c, { srgb: true, wrap: false }); }
  // --- soft dot
  { const [c, x] = mk(64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); T.dot = tex(c, { wrap: false }); }
  // --- starry glass of the great dome
  { const [c, x] = mk(1024), R = rng(77), g = x.createRadialGradient(512, 512, 20, 512, 512, 512);
    g.addColorStop(0, '#fff2c8'); g.addColorStop(0.1, '#ffd98a'); g.addColorStop(0.22, '#5a6ed6'); g.addColorStop(0.5, '#1f2f9c'); g.addColorStop(0.85, '#2a4cb8'); g.addColorStop(1, '#8cc4f0'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 40; k++) { const a = R() * 6.28, r = 200 + R() * 260, q = x.createRadialGradient(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 0, 512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 60 + R() * 60); q.addColorStop(0, `rgba(${150 + R() * 60},${120 + R() * 50},255,.22)`); q.addColorStop(1, 'rgba(90,90,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 1024, 1024); }
    for (let k = 0; k < 1500; k++) { const a = R() * 6.28, r = 90 + Math.sqrt(R()) * 420; x.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; x.beginPath(); x.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, R() < 0.06 ? 3 : 0.6 + R() * 1.1, 0, 7); x.fill(); }
    T.stars = tex(c, { srgb: true, wrap: false }); }
  // --- lotus medallion for the hall floor
  T.medalOf = (dark, mid, gem, heart = ['#f1ddc0', '#e2b256']) => { const [c, x] = mk(1024); x.translate(512, 512);
    const bud = (r0, r1, w) => { x.beginPath(); x.moveTo(r0, 0); x.bezierCurveTo(lerp(r0, r1, 0.2), w, lerp(r0, r1, 0.62), w * 1.1, r1, 0); x.bezierCurveTo(lerp(r0, r1, 0.62), -w * 1.1, lerp(r0, r1, 0.2), -w, r0, 0); };
    const ring = (n, off, r0, r1, w, fill) => { for (let k = 0; k < n; k++) { x.save(); x.rotate(((k + off) / n) * 6.28318); bud(r0, r1, w); x.fillStyle = fill; x.fill(); x.lineWidth = 9; x.strokeStyle = '#d9a441'; x.stroke(); bud(lerp(r0, r1, 0.12), lerp(r0, r1, 0.88), w * 0.66); x.lineWidth = 3; x.strokeStyle = '#e8bd62'; x.stroke(); x.restore(); } };
    ring(12, 0.5, 180, 500, 92, dark); ring(12, 0, 150, 440, 88, '#f4ece6'); ring(12, 0.5, 120, 350, 70, mid); ring(12, 0, 90, 290, 60, '#fbf5ee'); ring(8, 0.5, 50, 200, 52, heart[0]); ring(8, 0, 30, 130, 34, heart[1]);
    x.fillStyle = '#d9a441'; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.fill(); x.fillStyle = gem; x.beginPath(); x.moveTo(0, -36); x.lineTo(36, 0); x.lineTo(0, 36); x.lineTo(-36, 0); x.fill();
    return [tex(c, { srgb: true, wrap: false }), inlayMask(c)]; };
  [T.medal, T.medalM] = T.medalOf('#26379a', '#3247ad', '#0c9a62');
  T.stripOf = (base, speck, gemA, gemB) => { const [c, x] = mk(1024, 512); x.fillStyle = base; x.fillRect(0, 0, 1024, 512); const R = rng(4); for (let k = 0; k < 700; k++) { x.fillStyle = `rgba(${speck},${R() * 0.4})`; x.fillRect(R() * 1024, R() * 512, 3, 3); }
    for (const [y, h, f] of [[0, 34, '#d6a040'], [34, 26, '#efe8e4'], [60, 12, '#d6a040']]) { x.fillStyle = f; x.fillRect(0, y, 1024, h); x.fillRect(0, 512 - y - h, 1024, h); }
    x.lineCap = 'round'; const wave = (X, f) => 256 + f * Math.sin((X / 1024) * 6.28318 * 2) * 92;
    for (const f of [1, -1]) { for (const [lw, col] of [[20, '#a8701c'], [13, '#e6b554']]) { x.lineWidth = lw; x.strokeStyle = col; x.beginPath(); for (let i = -8; i <= 1032; i += 6) x.lineTo(i, wave(i, f)); x.stroke(); } }
    for (let k = -1; k < 9; k++) for (const f of [1, -1]) { // vine curls and leaves
      const X = 64 + k * 128, up = f * (k % 2 ? 1 : -1); x.save(); x.translate(X, 256); x.scale(1, up); x.strokeStyle = '#e6b554'; x.lineWidth = 8; x.beginPath(); x.moveTo(-58, 92); x.bezierCurveTo(-34, 168, 34, 168, 30, 122); x.bezierCurveTo(27, 96, -8, 100, -2, 126); x.stroke();
      x.fillStyle = '#efc877'; for (const [a, b, r] of [[-46, 132, 0.6], [40, 128, -0.5], [8, 148, 0.1]]) { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.ellipse(0, 0, 9, 19, 0, 0, 7); x.fill(); x.restore(); } x.restore(); }
    for (let k = 0; k < 4; k++) { const X = 128 + k * 256, L = (r, q, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(X - r, 256); x.quadraticCurveTo(X - r * 0.3, 256 - q * 0.8, X, 256 - q); x.quadraticCurveTo(X + r * 0.3, 256 - q * 0.8, X + r, 256); x.quadraticCurveTo(X + r * 0.3, 256 + q * 0.8, X, 256 + q); x.quadraticCurveTo(X - r * 0.3, 256 + q * 0.8, X - r, 256); x.fill(); }; L(96, 62, '#d6a040'); L(78, 48, '#f2ebe4'); L(54, 34, '#d6a040'); L(42, 25, k % 2 ? gemA : gemB); }
    return [tex(c, { srgb: true }), inlayMask(c)]; };
  [T.strip, T.stripM] = T.stripOf('#1c2a80', '150,176,255', '#0b8f5b', '#1f7fc4');
  // --- lotus pad
  T.padC = tex(pixels(256, 256, (u, v) => {
    const x = u - 0.5, y = v - 0.5, r = Math.hypot(x, y) * 2, a = Math.atan2(y, x), n = fbm(u * 6, v * 6, 6, 4, 91);
    const ve = Math.pow(Math.abs(Math.cos(a * 11)), 40 + r * 60) * smooth(0.02, 0.2, r), k = 0.75 + n * 0.45 - (1 - smooth(0, 0.25, r)) * 0.15;
    return [lerp(58 * k, 150, ve * 0.45) + smooth(0.9, 1, r) * 46, lerp(118 * k, 178, ve * 0.45), lerp(58 * k, 104, ve * 0.45)];
  }), { srgb: true, wrap: false });
  return T;
}
