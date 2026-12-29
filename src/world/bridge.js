// The lake bridges, after the reference painting: a parapet of jewelled panels that follows the arch, tall lantern
// pillars and a pointed keystone under the crown. White carved marble; polished gold only as thin lines.
import * as THREE from 'three';
import { box, loft, lathe, leaf, sheet, rectPoly, redentPoly, cutWall } from '../core/geo.js';
import { gemStone } from './thai.js';
import { petalGeo } from './palace.js';

const lerp = (a, b, t) => a + (b - a) * t;
const PLAN = redentPoly(0.27), JEWELS = ['sapphire', 'emerald', 'aqua'];
const oval = (a, b, n = 20) => Array.from({ length: n }, (_, k) => { const t = (k / n) * 6.28319, q = Math.cos(t); return [a * Math.sign(q) * Math.pow(Math.abs(q), 0.8), b * Math.sin(t) * (1 - 0.18 * Math.pow(Math.abs(q), 3))]; });
const ring = (a, b, line, d) => cutWall(oval(a + line, b + line), [oval(a, b).reverse()], d);

const BULB = lathe([[0.07, 0.12], [0.15, 0.22], [0.185, 0.36], [0.16, 0.5], [0.09, 0.66], [0.04, 0.76]], 10);
const DISH = lathe([[0.16, 0], [0.18, 0.03], [0.09, 0.08], [0.1, 0.12], [0.2, 0.17], [0.215, 0.2], [0.1, 0.2]], 14);
const LINE = lathe([[0.19, 0.166], [0.222, 0.185], [0.216, 0.203]], 14);
const FINIAL = lathe([[0.045, 0.7], [0.085, 0.755], [0.05, 0.81], [0.066, 0.86], [0.032, 0.92], [0.043, 0.97], [0.014, 1.12], [0.002, 1.42]], 10);

// Marble leaf with a hairline of gold showing all round it.
const scroll = (c, w, h, t, x, y, z, rz, rx = 0) => { c.add('carved', leaf(w, h, t, 0, 1), x, y, z, 0, 1, rx, rz); const k = 0.011, H = h + k * 2.4; c.add('goldPlain', leaf(w + k * 2, H, t * 0.45, 0, 1), x + Math.sin(rz) * k, y - Math.cos(rz) * k, z, 0, 1, rx, rz); };

function lantern(c, y, s = 1) { // glowing crystal bud held by marble petals, gold ribs and a slim gold finial
  c.at(0, y, 0, 0, s, () => {
    c.add('carved', DISH); c.add('goldPlain', LINE); c.add('lamp', BULB); c.add('goldPlain', FINIAL);
    for (let k = 0; k < 8; k++) c.at(0, 0.15, 0, (k / 8) * 6.2832, 1, () => c.add('carved', petalGeo(0.15, 0.27, 0.2, null, null, 2, 4), 0, 0, 0.1));
    for (let k = 0; k < 4; k++) c.at(0, 0, 0, (k / 4) * 6.2832 + 0.785, 1, () => { c.add('goldPlain', leaf(0.045, 0.36, 0.012, -0.12), 0, 0.42, 0.165); c.add('carved', leaf(0.12, 0.36, 0.03, 0.1), 0, 0.02, 0.25); c.add('goldPlain', leaf(0.035, 0.1, 0.012), 0.012, 0.355, 0.262); });
  });
}

// Pillar standing on the deck line. H: height of the shaft; drop: how far it runs down the outside; point: ends in a pendant.
function pillar(c, H, { drop = 0.5, point = false, s = 1, lamp = 1, out = 1 } = {}) {
  c.at(0, 0, 0, 0, s, () => {
    const foot = point ? [[0.02, -drop - 0.62], [0.42, -drop - 0.36], [0.55, -drop - 0.26], [1.02, -drop - 0.04], [1.3, -drop + 0.04], [1.3, -drop + 0.1], [1.12, -drop + 0.16]] : [[1.12, -drop]];
    c.add('carved', loft(PLAN, [...foot, [1.12, -0.08], [1.34, 0], [1.34, 0.14], [1.12, 0.22], [1, 0.3], [1, H - 0.4], [1.14, H - 0.35], [1.04, H - 0.28], [1.2, H - 0.18], [1.46, H - 0.08], [1.46, H + 0.02], [1.16, H + 0.07]], { top: true }));
    const line = (k, y, t = 0.022) => c.add('goldPlain', loft(PLAN, [[k, y - t / 2], [k + 0.05, y], [k, y + t / 2]]));
    line(1.13, 0.215); line(1.02, 0.315, 0.016); line(1.13, H - 0.352); line(1.45, H - 0.03); if (point) { line(1.3, -drop + 0.07); line(0.56, -drop - 0.26, 0.03); }
    const y0 = 0.4, y1 = H - 0.5, m = (y0 + y1) / 2, tall = y1 - y0 > 0.7;
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => {
      c.add('goldPlain', cutWall([[-0.135, y0], [0.135, y0], [0.135, y1], [-0.135, y1]], [[[0.123, y0 + 0.012], [-0.123, y0 + 0.012], [-0.123, y1 - 0.012], [0.123, y1 - 0.012]]], 0.02), 0, 0, 0.27);
      c.at(0, m, 0.268, 0, [1, 1.8, 1], () => gemStone(c, 'sapphire', 0, 0, 0, tall ? 0.056 : 0.036));
      const g = tall ? 0.15 : 0.09, room = (y1 - y0) / 2 - g - 0.02;
      for (const f of [1, -1]) { scroll(c, 0.13, room, 0.035, 0, m + f * g, 0.27, f > 0 ? 0 : Math.PI); if (tall) for (const e of [1, -1]) scroll(c, 0.08, room * 0.5, 0.04, e * 0.05, m + f * g * 0.8, 0.27, (f > 0 ? 0 : Math.PI) - e * f * 0.36); }
      for (let k = -1; k <= 1; k++) scroll(c, 0.145, 0.2, 0.035, k * 0.16, H - 0.27, 0.29, 0, 0.42); // lotus petals under the capital
    });
    if (point) c.at(0, 0, 0, out > 0 ? 0 : Math.PI, 1, () => { // great sapphire on the outer face
      c.at(0, -drop * 0.5, 0.304, 0, [1, 2.1, 1], () => gemStone(c, 'sapphire', 0, 0, 0, 0.105));
      for (const f of [1, -1]) for (const e of [1, -1]) scroll(c, 0.09, 0.24, 0.035, e * 0.14, -drop * 0.5 + f * 0.06, 0.304, (f > 0 ? 0 : Math.PI) + e * f * 0.3);
    });
    if (lamp) lantern(c, H + 0.06, lamp);
  });
}

// Jewelled parapet along local x from 0 to L at sideways offset z, following the height h(x). posts: [x, half width]
function parapet(c, L, h, z, posts, s) {
  const place = (x, fn) => { const a = Math.max(0, x - 0.05), b = Math.min(L, x + 0.05), k = (h(b) - h(a)) / (b - a); c.mat(new THREE.Matrix4().set(1, 0, 0, x, k, 1, 0, h(x), 0, 0, 1, z, 0, 0, 0, 1), () => c.at(0, 0, 0, 0, s, fn)); };
  let j = 0;
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i][0] + posts[i][1], b = posts[i + 1][0] - posts[i + 1][1], n = Math.max(1, Math.round((b - a) / (0.92 * s))), d = (b - a) / n, D = d / s, w = D + 0.012, A = D / 2 - 0.1, B = 0.235, Y0 = 0.475;
    const frame = cutWall([[-w / 2, 0.16], [w / 2, 0.16], [w / 2, 0.79], [-w / 2, 0.79]], [oval(A, B).map(([x, y]) => [x, y + Y0]).reverse()], 0.18), rim = ring(A - 0.016, B - 0.016, 0.016, 0.19), rim2 = ring(0.15, 0.185, 0.009, 0.112);
    for (let k = 0; k < n; k++) place(a + (k + 0.5) * d, () => {
      c.add('carved', loft(rectPoly(w, 0.34), [[0, -0.03], [0, 0.13]], { mode: 'offset', top: true })); c.add('goldPlain', box(w, 0.013, 0.35), 0, 0.105, 0); c.add('carved', box(w, 0.05, 0.25), 0, 0.12, 0);
      c.add('carved', box(w, 0.62, 0.1), 0, 0.165, 0); c.add('carved', frame); c.add('goldPlain', rim, 0, Y0, 0); c.add('goldPlain', rim2, 0, Y0, 0);
      c.add('carved', box(w, 0.045, 0.25), 0, 0.785, 0); c.add('carved', box(w, 0.1, 0.36), 0, 0.825, 0); c.add('goldPlain', box(w, 0.012, 0.37), 0, 0.868, 0); c.add('goldPlain', box(w, 0.01, 0.258), 0, 0.803, 0); c.add('carved', box(w, 0.03, 0.27), 0, 0.92, 0);
      const jewel = JEWELS[j++ % 3];
      for (const f of [1, -1]) {
        c.at(0, Y0, f * 0.05, f > 0 ? 0 : Math.PI, 1, () => {
          c.at(0, 0, 0, 0, [1, 1.35, 1], () => gemStone(c, jewel, 0, 0, 0, 0.082));
          for (const e of [1, -1]) { // marble scrolls either side of the jewel
            scroll(c, 0.1, A - 0.2, 0.035, e * 0.165, 0, 0, -e * 1.5708);
            for (const g of [1, -1]) { scroll(c, 0.07, 0.17, 0.035, e * 0.15, g * 0.05, 0, -e * (1.5708 - g * 0.66)); c.add('carved', leaf(0.1, 0.16, 0.03, 0, 1), e * (D / 2 - 0.02), g * 0.29, 0.042, 0, 1, 0, e * (1.5708 + g * 0.7)); }
          }
        });
      }
      if (k) { c.add('carved', box(0.1, 0.63, 0.22), -D / 2, 0.16, 0); c.add('goldPlain', box(0.014, 0.46, 0.232), -D / 2, 0.245, 0); }
    });
  }
}

export function archBridge(c, B, h, o) {
  const a = Math.atan2(-B.dz, B.dx), n = o.n, L = B.len, w = B.w;
  c.at(B.ax, 0, B.az, a, 1, () => {
    const lane = (mat, z0, z1, dy, uv) => c.add(mat, sheet((u, v) => [u * L, h(u) + dy, lerp(z1, z0, v)], n, 1, { up: [0, 1, 0], uv }));
    lane('hallFloor', -w, w, 0, (u, v) => [u * L, v * 2 * w]);
    const bw = o.s * 0.5; for (const q of [-1, 1]) { const m = q * (w - 0.42 * o.s - bw / 2); lane('strip', m - bw / 2, m + bw / 2, 0.012, (u, v) => [u * Math.round(L / (bw * 2)), v]); }
    for (let k = 0; k < o.flowers; k++) { const u = (k + 0.5) / o.flowers, r = o.s * 0.85, du = r / L; c.add('rosette', sheet((x, y) => [(u + (x - 0.5) * 2 * du) * L, h(u + (x - 0.5) * 2 * du) + 0.016, (0.5 - y) * 2 * r], 6, 1, { up: [0, 1, 0] })); }
    const under = (u) => h(u) - 0.68 - 0.8 * Math.pow(Math.abs(u - 0.5) * 2, 2);
    c.add('column', sheet((u, v) => [u * L, under(u), (v - 0.5) * 2 * w], n, 1, { up: [0, -1, 0], uv: (u, v) => [u * L, v * 2 * w] }));
    for (const s of [-1, 1]) {
      const band = (y0, y1, z, mat) => c.add(mat, sheet((u, v) => [u * L, lerp(y0(u), y1(u), v), s * z], n, 1, { up: [0, 0, s], uv: (u, v) => [u * L, v * 0.8] }));
      const top = (d) => (u) => h(u) - d, low = (d) => (u) => under(u) + d;
      band(under, top(-0.02), w + 0.04, 'carved'); band(low(0), low(0.14), w + 0.1, 'carved'); band(top(0.17), top(-0.02), w + 0.1, 'carved');
      band(low(0.14), low(0.162), w + 0.104, 'goldPlain'); band(low(0.03), low(0.042), w + 0.104, 'goldPlain'); band(top(0.192), top(0.17), w + 0.104, 'goldPlain');
      const slope = (u) => Math.atan((h(Math.min(1, u + 0.01)) - h(Math.max(0, u - 0.01))) / (0.02 * L)), face = s > 0 ? 0 : Math.PI;
      { const m = Math.round(L / 0.27); for (let k = 0; k < m; k++) { const u = (k + 0.5) / m; c.add('carved', leaf(0.26, 0.15, 0.03, 0, s), u * L, h(u) - 0.165, s * (w + 0.105), 0, 1, 0, slope(u)); } }
      for (let k = 0; k < o.gems; k++) { // smaller jewels along the arch, each in a marble flower with a hairline of gold
        const u = (k + 0.5) / o.gems, y = lerp(under(u) + 0.16, h(u) - 0.19, 0.5), r = Math.min(0.105, (h(u) - 0.35 - under(u)) * 0.24) * (0.4 + 0.6 * o.s);
        c.at(u * L, y, s * (w + 0.045), face, 1, () => { gemStone(c, JEWELS[(k + 1) % 3], 0, 0, 0, r); for (let q = 0; q < 8; q++) scroll(c, r, r * (q % 2 ? 0.9 : 1.5), 0.035, Math.sin(q * 0.7854) * r * 1.3, Math.cos(q * 0.7854) * r * 1.3, 0, -q * 0.7854); });
        if (k) { const v = k / o.gems, hh = h(v) - 0.19 - under(v) - 0.16; c.add('carved', box(0.07, hh, 0.05), v * L, under(v) + 0.16, s * (w + 0.06)); c.add('goldPlain', box(0.012, hh, 0.012), v * L, under(v) + 0.16, s * (w + 0.09)); }
      }
      const z = s * (w - 0.08), P = o.posts.map((u) => { const main = u === 0 || u === 1 || u === 0.5; return { u, main, k: o.s * (main ? 1 : 0.8) }; });
      parapet(c, L, (x) => h(x / L), z, P.map((p) => [p.u * L, 0.27 * p.k]), o.s);
      for (const p of P) c.at(p.u * L, h(p.u), z, 0, 1, () => pillar(c, p.main ? 2.2 : 1.3, { s: p.k, drop: p.u === 0.5 ? 0.78 / p.k : p.main ? 1.45 / p.k : 0.62, point: !(p.u === 0 || p.u === 1), out: s, lamp: p.main ? 1.3 : 0.9 }));
    }
  });
}
