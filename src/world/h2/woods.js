// The great trees of Tavatimsa: giants and large trees with golden flowers, white flowers or fresh green leaves, between the older garden trees.
import { sheet, loft, lathe, circlePoly } from '../../core/geo.js';
import { rng, lerp, fbm } from '../../core/util.js';
import { resolve } from '../../core/map.js';
import { NAN, TOWN, Y, NBR, NFLIGHTS, FALLS, SPRINGS, grown, within, nearCover, post, TWIN } from '../layout.js';
import { rock, whiteCol } from '../grounds.js';
import { crownTree, flowerBush } from '../h5/flora.js';
import { bank } from '../h5/wild.js';
import { vines } from '../h5/parts.js';
import { root } from './nandana.js';
import { SAL } from './skins.js';

const W = 'bloomWhite', O = 'bloomGold', G = 'leaf', S = 'magnolia', TAU = Math.PI * 2; // white, golden, green, and green with large white flowers
const KINDS = [W, O, G, W, O, S, G, O, W, G]; let turn = 0; const YOUNG = [G, W, G, S, O, G]; const next = (s = 9) => (s < 2.1 ? YOUNG[turn++ % YOUNG.length] : KINDS[turn++ % KINDS.length]);
function tree(c, x, y, z, s, R, kind = next(s), { far = false, style = null, solid = true, dir = null } = {}) {
  const st = style || (s > 3.8 ? ['giant', 'tall', 'wide', 'giant'] : ['mid', 'tall', 'wide', 'lean'])[Math.floor(R() * 4)], z0 = c.zone; c.zone = far ? 'fargrove' : 'grove'; crownTree(c, x, y - 0.1, z, s, R, kind, { rootR: 1.1, far, style: st, dir }); c.zone = z0; if (solid) post(x, z, 0.24 * s + 0.12, y - 1, y + 3 * s);
}
const bushes = (c, x, y, z, r, n, R) => { const z0 = c.zone; c.zone = 'grove'; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + R() * 0.5; flowerBush(c, x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0.5 + R() * 0.5, R, ['leaf', W, 'pink', O, 'leaf'][Math.floor(R() * 5)]); } c.zone = z0; };
// On a paved terrace a great tree stands in a round marble bed
function planted(c, x, y, z, s, R, kind, o) {
  const r = 0.62 * s + 0.5, C = circlePoly(r, 24), z0 = c.zone; c.zone = 'nanbed'; c.add('marble', loft(C, [[1.08, 0], [1.08, 0.12], [1, 0.22], [1, 0.46], [1.07, 0.55], [1.07, 0.66], [0.9, 0.66]], { mode: 'scale' }), x, y, z); c.add('goldPlain', lathe([[r * 0.99, 0.3], [r * 1.02, 0.34], [r * 0.99, 0.38]], 26), x, y, z); c.add('grass', whiteCol(loft(C, [[0.92, 0.55], [0.4, 0.68]], { top: true })), x, y, z); c.zone = z0;
  tree(c, x, y + 0.6, z, s, R, kind, { solid: false, ...o }); bushes(c, x, y + 0.45, z, r * 0.72, Math.round(3 + s), R); post(x, z, r * 1.08, y - 1, y + 6);
}
// A small rocky islet in the lake that carries one great tree and a young one
function islet(c, x, z, r, s, kind, R) {
  c.zone = 'islet'; const g = sheet((u, v) => { const a = u * TAU, n = fbm(Math.sin(a) * 1.7 + x, Math.cos(a) * 1.7 + z, 1e6, 3, 5), q = r * v * (0.78 + 0.5 * n); return [x + Math.sin(a) * q, 1.5 - 2.6 * Math.pow(v, 3.2) + 0.5 * (n - 0.5) * (1 - v), z + Math.cos(a) * q]; }, 30, 8, { up: [0, 1, 0], uv: (u, v) => [u * 9, v * r] }); g.c = []; for (let k = 0; k < g.p.length / 3; k++) g.c.push(0.95, 1, 0.9); c.add('grass', g);
  for (let k = 0; k < r * 3; k++) { const a = (k / (r * 3)) * TAU + R() * 0.3, n = fbm(Math.sin(a) * 1.7 + x, Math.cos(a) * 1.7 + z, 1e6, 3, 5), q = r * (0.76 + 0.48 * n); rock(c, x + Math.sin(a) * q, 0.05 + R() * 0.3, z + Math.cos(a) * q, 0.7 + R() * 1.1, k * 3 + Math.round(x), 0.75, 9, 6); }
  tree(c, x, 1.4, z, s, R, kind, { solid: false }); const a = R() * TAU; tree(c, x + Math.sin(a) * r * 0.6, 1.0, z + Math.cos(a) * r * 0.6, s * 0.38, R, undefined, { solid: false }); bushes(c, x, 1.0, z, r * 0.55, 8, R);
}
// A rock in the air with a giant on it
function perch(c, x, y, z, r, s, kind, R) {
  c.zone = 'perch'; root(c, x, y, z, (a) => r * (0.9 + 0.24 * Math.sin(a * 2 + x) + 0.12 * Math.sin(a * 5 + z)), r * 1.7, Math.round(x + z + 500), [40, 18]); c.add('grass', whiteCol(loft(circlePoly(r * 1.1, 24), [[0.98, -1.2], [0.8, -0.1], [0.3, 0.25]], { top: true })), x, y, z);
  tree(c, x, y, z, s, R, kind, { solid: false }); for (const q of [0.6, 0.48]) { const a = R() * TAU; tree(c, x + Math.sin(a) * r * 0.62, y - 0.1, z + Math.cos(a) * r * 0.62, s * q * 0.6, R, undefined, { solid: false }); } bushes(c, x, y - 0.1, z, r * 0.6, 7, R);
}

export function woods(c) {
  const R = rng(8080); turn = 0; c.wear(SAL, () => {
    // behind the twin palace: two green ridges with giants that look over the roofs of the wings; the middle stays free for the way to the isles
    c.zone = 'ridge'; bank(c, [[-104, 34, -238], [-84, 38, -249], [-52, 39, -253], [-14, 36, -253]], 8, -12, 7); bank(c, [[14, 36, -253], [52, 39, -253], [84, 38, -249], [104, 34, -238]], 8, -12, 8);
    for (const [x, z, s, k] of [[-88, -249, 6.6, O], [-60, -254, 5.6, W], [-29, -254, 4.6, G], [29, -254, 4.8, S], [60, -254, 6.4, W], [88, -249, 6.0, O], [-104, -240, 3.8, G], [104, -240, 4.0, W], [-44, -252, 3.4, O], [44, -252, 3.2, G]]) tree(c, x, 38 - Math.abs(x) * 0.03, z, s, R, k, { solid: false });
    // large trees on the raised court, at both ends, so that the fronts and the elephants stay in view
    for (const [x, z, s, k] of [[83, -173.4, 2.4, W], [-83, -173.4, 2.4, O], [104.4, -185.4, 2.0, O], [-104.4, -185.4, 2.0, W], [24, -240.6, 3.0, W], [-24, -240.6, 3.0, O], [92, -237, 3.4, W], [-92, -237, 3.4, G], [58, -241.6, 2.2, O], [-58, -241.6, 2.2, W]]) planted(c, x, TWIN.court, z, s, R, k);
    // at both sides of the palace court
    c.zone = 'ridge'; bank(c, [[79.6, 20, -70], [81.6, 23, -84], [82, 23, -102], [79, 20, -117]], 5, -14, 9); for (const [x, z, s, k] of [[81.6, -82, 4.8, W], [82.4, -98, 5.8, O], [80, -112, 4.2, G], [80.6, -72.6, 2.6, G]]) tree(c, x, 22.4, z, s, R, k, { solid: false });
    c.zone = 'ridge'; bank(c, [[-79.8, 20, -82], [-80.6, 23, -96], [-80, 21, -114]], 4.4, -14, 13); for (const [x, z, s, k] of [[-80.6, -88, 4.6, O], [-80.4, -103, 5.6, W], [-79.4, -114, 3.6, G]]) tree(c, x, 22.2, z, s, R, k, { solid: false });
    for (const [x, y, z, s, k] of [[37.6, Y.t3, -154.2, 3.6, S], [-37.6, Y.t3, -154.2, 3.6, O], [70, Y.t3, -114.2, 3.0, W], [-70, Y.t3, -114.2, 3.0, W], [70.4, Y.t3, -84, 2.4, O], [-70.4, Y.t3, -84, 2.4, O]]) planted(c, x, y, z, s, R, k);
    // out of the beds of the lower terraces: large trees left and right, the way to the doors stays open
    for (const [x, y, z, s, k] of [[29, Y.t1, -20.6, 2.9, O], [-29, Y.t1, -20.6, 3.1, W], [18, Y.t1, -21.2, 2.2, W], [-18, Y.t1, -21.2, 2.1, O], [27.4, Y.t2, -49.2, 2.8, W], [-27.4, Y.t2, -49.2, 2.9, O], [17.4, Y.t2, -49.4, 2.0, S], [-17.4, Y.t2, -49.4, 2.0, W]]) tree(c, x, y + 0.5, z, s, R, k, { solid: false });
    // on the shore below the terraces, beside the falls
    for (const [x, y, z, s, k] of [[-35, 6.2, 3.4, 2.6, W], [-15.4, 6.2, 3.6, 2.0, O], [2.6, 6.2, 3.8, 1.9, W], [18.6, 6.2, 3.6, 2.5, O], [46.4, 7.4, 6.6, 3.8, W], [66.6, 9, 8, 3.2, O], [89, 9, 6, 3.4, W], [94, 7, -10, 3.2, G], [-50.6, 6.4, -8.6, 3.4, O], [-56, 8, -15.4, 2.6, S]]) { c.zone = 'islet'; for (let q = 0; q < 3; q++) rock(c, x + (R() - 0.5) * 2.4, y - 0.6 - q * 1.5, z - 0.6 + R(), 1.5 + R() * 0.9, Math.round(x * 3) + q); tree(c, x, y, z, s, R, k, { solid: false }); bushes(c, x, y - 0.5, z + 0.5, 1.7, 5, R); bushes(c, x, y - 2.4, z + 1.4, 1.9, 4, R); vines(c, [[x - 1.8, y - 0.1, z + 1.5], [x + 1.8, y - 0.1, z + 1.5]], R, { len: 3.8, k: 1.1, zone: 'vine', dry: true }); }
    // garden island and islets in the lake: giants that frame the view of the palace
    for (const [x, y, z, s, k] of [[42.6, 1.6, 31.2, 3.8, W], [20.4, 1.6, 15, 2.6, O], [35.6, 1.4, 40.4, 2.8, O], [38.4, 1.6, 13.4, 3.2, S]]) tree(c, x, y, z, s, R, k);
    for (const [x, z, r, s, k] of [[62, 50, 6, 3.9, O], [86, 28, 6.4, 3.7, W], [104, 58, 7, 5.0, G], [-80, 44, 7.4, 5.6, W], [-98, 16, 8, 6.2, O], [-70, 72, 5.6, 4.2, O], [112, 10, 6, 3.6, O]]) islet(c, x, z, r, s, k, R);

    // the levels of both towns: first the giants, then large and smaller trees find a free place between the buildings
    const keep = [[139.5, -131, 6], [-122, -143, 5], ...NFLIGHTS.flatMap((f) => [[f.x, f.z + 3.4, 5], [f.x, f.z - f.run - 3.4, 5]]), [NBR.bx + 3, NBR.bz, 5.5], ...[[-97, -30, 6], [-97, -52, 5], [-103, -69, 5], [-103, -91, 5], [-107, -104, 5], [-107, -129, 5], [-88, -60, 4.5]], ...FALLS.filter((f) => !f.bare).map((f) => [f.x, f.z, f.w / 2 + 2]), ...SPRINGS.map(([x, , z, a]) => [x, z, a + 1.6])];
    for (const [x, w, z, run] of [...NFLIGHTS.map((f) => [f.x, f.w, f.z, f.run]), [-97, 6, -33.5, 16], [-103, 6.4, -72, 15.6], [-107, 7, -107, 18.6]]) for (let q = 0; q <= run; q += 2) keep.push([x, z - q, w / 2 + 1.6]); // the stairs themselves
    const ways = [[[-86, -60], [-99, -62], [-103, -73]], [[-103, -90], [-107, -96], [-107, -109]], [[-107, -128], [-122, -140]], [[-97, -32], [-86.4, -29], [-73, -29], [-64.6, -33.6]], [[104, -60], [122, -56], [146, -58], [146, -68]], [[122, -48], [122, -58]], [[146, -89], [139, -93], [139, -99]], [[139, -122], [139, -134]], [[122, -28], [138, -23], [148, -27]]];
    const near = (x, z, m) => ways.some((P) => P.slice(1).some(([bx, bz], i) => { const [ax, az] = P[i], t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < m; }));
    const plant = (t, above, plan) => { const inner = grown(t.poly, -3.0), out = above ? grown(above.poly, 3.4) : null, xs = t.poly.map((p) => p[0]), zs = t.poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), done = [], lawn = t.y < 16;
      for (const [a, b, n, gap] of plan) for (let i = 0, q = 0; i < n && q < 500; q++) { const x = lerp(x0, x1, R()), z = lerp(z0, z1, R()), s = lerp(a, b, R()), r = lawn ? 0.3 * s + 0.6 : 0.7 * s + 1.1; if ((s > 2.35 && !(x < x0 + 13 || x > x1 - 13 || (!above && z < z0 + 13))) || !within(inner, x, z) || (out && within(out, x, z)) || near(x, z, r + 1.7) || nearCover(x, z, r + 0.5 + (s > 2.2 ? 1.2 : 0)) || keep.some(([p, o, m]) => Math.hypot(p - x, o - z) < m + r * 0.6) || done.some(([p, o]) => Math.hypot(p - x, o - z) < gap) || resolve({ x, z }, r + 0.6, t.y + 0.2)) continue; done.push([x, z]); i++; if (lawn) { tree(c, x, t.y, z, s, R); bushes(c, x, t.y, z, 0.5 * s + 0.6, 4, R); } else planted(c, x, t.y, z, s, R); } };
    plant(NAN.P, NAN.Q, [[4.2, 5.2, 2, 15], [2.4, 3.2, 3, 7], [1.3, 2.1, 9, 5]]); plant(NAN.Q, NAN.R, [[3.8, 5.0, 2, 18], [2.0, 3.0, 5, 8], [1.2, 1.7, 7, 5]]); plant(NAN.R, NAN.T, [[3.6, 4.6, 2, 18], [2.0, 2.8, 5, 8], [1.2, 1.6, 6, 5]]); plant(NAN.T, null, [[4.4, 5.6, 3, 16], [2.2, 3.2, 7, 7], [1.2, 1.8, 7, 5]]);
    plant(TOWN.S, TOWN.A, [[3.8, 4.8, 3, 18], [2.2, 3.2, 6, 8], [1.3, 1.9, 6, 5]]); plant(TOWN.A, TOWN.B, [[3.4, 4.2, 1, 18], [1.8, 2.6, 4, 8]]); plant(TOWN.B, TOWN.C, [[3.4, 4.4, 1, 18], [1.8, 2.8, 4, 8]]); plant(TOWN.C, null, [[4.4, 5.6, 3, 18], [2.2, 3.2, 6, 8]]);
    // giants on the outer ledges of both towns, and on rocks that float round Nandana
    for (const [x, y, z, s, k] of [[-133, 24, -80, 5.4, W], [-141.6, 34, -112, 5.8, O], [-80, 44, -150, 4.6, W], [-141, 47, -168, 4.8, G], [181, 24, -92, 4.6, O], [180, 36, -124, 5.0, W], [174.6, 49, -148, 5.0, G], [100.6, 24, -92, 4.4, W], [105.6, 36, -124, 4.8, O], [108.8, 49, -150, 5.0, W], [154, 49.6, -169, 5.2, O]]) { c.zone = 'perch'; for (let q = 0; q < 5; q++) rock(c, x + (R() - 0.5) * 3.4, y - 1.4 - q * 1.7, z + (R() - 0.5) * 3.4, 3.4 - q * 0.35 + R(), Math.round(x * 5) + q + 400, 0.8); tree(c, x, y + 0.6, z, s, R, k, { solid: false }); }
    for (const [x, y, z, r, s, k] of [[97, 4, -6, 4.8, 3.0, O], [200, 26, -30, 8, 6.0, W], [206, 44, -104, 9, 6.6, O], [94, 40, -132, 6, 4.6, W], [-158, 14, -26, 8, 6.0, O], [-176, 40, -104, 7, 5.4, W]]) perch(c, x, y, z, r, s, k, R);
  });
}
