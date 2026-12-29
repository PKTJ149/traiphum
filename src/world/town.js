// The terraced town left of the palace: four levels on stepped cliffs, joined to the palace court by a bridge.
// Levels, stairs and water are defined in layout.js (TOWN, FALLS, BROOKS), so the picture and the walking map always agree.
import { Geo, box, loft, lathe, rectPoly, circlePoly, tube } from '../core/geo.js';
import { gable, column, windowBay, plinth, rail, lampFinial, stairs, sala, spire, arcade } from './thai.js';
import { Y, TOWN, post, wall } from './layout.js';
import { openRail } from './h2/rails.js';
import { cliff, rock, bush, bed, grove, whiteCol } from './grounds.js';
import { urn, lotusLamp, decal } from './palace.js';
import { balustrade } from './balustrade.js';
import { rng, fbm } from '../core/util.js';

const { S, A, B, C } = TOWN;
const solid = (x, z, w, d, y, h = 30) => wall(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y - 0.5, y + h);

// ---------- buildings
function vihara(c, x, y, z, w, d, ry = 0) { // gabled hall with a pillared porch, front facing +z
  const h = w * 0.62; solid(x, z, ry ? d + 1.6 : w + 1.6, ry ? w + 1.6 : d + 1.6, y);
  c.at(x, y, z, ry, 1, () => {
    plinth(c, w + 0.6, d + 0.6, 1.0); c.at(0, 1.0, 0, 0, 1, () => {
      c.add('pearl', box(w * 0.72, h, d * 0.74), 0, 0, -d * 0.06);
      const n = Math.max(3, Math.round(d / 2.6)); for (const s of [-1, 1]) for (let k = 0; k <= n; k++) c.at(s * (w / 2 - 0.35), 0, -d / 2 + 0.4 + ((d - 0.8) * k) / n, 0, 1, () => column(c, h, 0.24, 1));
      for (const q of [-0.17, 0.17]) c.at(q * w, 0, d / 2 - 0.4, 0, 1, () => column(c, h, 0.24, 1));
      for (const s of [-1, 1]) for (let k = 0; k < n; k++) c.at(s * w * 0.362, 0.5, -d * 0.36 + (d * 0.62 * (k + 0.5)) / n - 0.1, (s * Math.PI) / 2, 1, () => windowBay(c, 0.95, h * 0.74));
      c.at(0, 0, d * 0.312, 0, 1, () => windowBay(c, w * 0.24, h * 0.86)); c.add('gold', loft(rectPoly(w, d), [[-0.1, h - 0.3], [0.15, h - 0.15], [0.15, h + 0.1], [0.3, h + 0.3]], { mode: 'offset', top: true }));
      c.at(0, h + 0.25, 0, 0, 1, () => { gable(c, { w: w + 2, h: w * 0.6, z0: -d / 2 - 1, z1: d / 2 + 1, n: 2, step: d * 0.13, s: 0.62, lod: 1, cv: 0.7 }); c.at(0, w * 0.2, 0, 0, 1, () => gable(c, { w: w * 0.74, h: w * 0.62, z0: -d * 0.3, z1: d * 0.3, n: 1, s: 0.6, lod: 1, cv: 0.7 })); });
    });
    for (let k = 0; k < 4; k++) c.add('step', box(w * 0.5, 0.25 * (4 - k), 0.36), 0, 0, d / 2 + 0.75 + k * 0.34);
  });
}
function prasat(c, x, y, z, w, { spires = 4, ph = 1.3, tiers = 5 } = {}) { // square shrine under a tall spire, with small spires at the corners
  solid(x, z, w + 3.4, w + 3.4, y, 60);
  c.at(x, y, z, 0, 1, () => {
    plinth(c, w + 2.4, w + 2.4, ph); plinth(c, w + 0.8, w + 0.8, ph + 0.7); c.at(0, ph + 0.7, 0, 0, 1, () => sala(c, w, { h: w * 0.5, s: 0.75, tiers, open: false, lod: 1 }));
    for (let k = 0; k < spires; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, q = w * 0.5 + 0.55; c.at(Math.sign(Math.cos(a)) * q, ph, Math.sign(Math.sin(a)) * q, 0, 1, () => { c.add('pearl', loft(rectPoly(1, 1), [[0.12, 0], [0.12, 0.3], [0, 0.5], [0, 1.4], [0.14, 1.6]], { mode: 'offset', top: true })); c.at(0, 1.6, 0, 0, 1, () => spire(c, 0.5, w * 0.62, 8)); }); }
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { for (let k = 0; k < 5; k++) c.add('step', box(w * 0.3, 0.28 * (5 - k), 0.4), 0, 0, w / 2 + 1.5 + k * 0.36); });
  });
}
function chedi(c, x, y, z, r, h) { post(x, z, r * 1.9, y - 0.5, y + 12); c.at(x, y, z, 0, 1, () => { plinth(c, r * 3.2, r * 3.2, r * 0.9); c.at(0, r * 0.9, 0, 0, 1, () => { c.add('pearl', loft(rectPoly(r * 2.3, r * 2.3), [[0.12, 0], [0, 0.2], [0, r * 0.8], [0.14, r]], { mode: 'offset', top: true })); c.at(0, r, 0, 0, 1, () => spire(c, r, h, 12)); }); }); }
function pavilion(c, x, y, z, w) { // open sala you can look into
  c.at(x, y, z, 0, 1, () => { plinth(c, w + 1.6, w + 1.6, 0.9); c.at(0, 0.9, 0, 0, 1, () => sala(c, w, { h: w * 0.5, s: 0.7, tiers: 5, lod: 1, seats: false })); lotusLamp(c, 0, 0.9, 0, 1, 0); }); solid(x, z, w + 2.4, w + 2.4, y);
}

// ---------- ground
const inset = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz) || 1; return [x + ((x - cx) / l) * k, z + ((z - cz) / l) * k]; }); };
function deck(c, t, mat) { // marble rim, gold line and the surface you walk on
  const P = t.poly.slice().reverse(), at = (k) => inset(P, k), g = (a, b, y0, y1, top) => { const g0 = new Geo(); const p0 = at(a), p1 = at(b), n = P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [[p0[i], y0], [p0[j], y0], [p1[j], y1], [p1[i], y1]], dx = p0[j][0] - p0[i][0], dz = p0[j][1] - p0[i][1], l = Math.hypot(dx, dz) || 1, s = area(P) > 0 ? 1 : -1, nx = (dz / l) * s, nz = (-dx / l) * s, b0 = g0.p.length / 3; q.forEach(([p, y], m) => { g0.p.push(p[0], y, p[1]); g0.n.push(nx, 0.2, nz); g0.uv.push(m === 0 || m === 3 ? 0 : l / 4, y / 4); }); if (s > 0) g0.i.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2); else g0.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); } return g0; };
  c.add('marble', g(0.1, 0.35, t.y - 1.4, t.y - 0.5)); c.add('goldPlain', g(0.35, 0.45, t.y - 0.5, t.y - 0.36)); c.add('marble', g(0.45, 0.4, t.y - 0.36, t.y));
  const f = new Geo(), T = at(0.4), cx = T.reduce((a, p) => a + p[0], 0) / T.length, cz = T.reduce((a, p) => a + p[1], 0) / T.length; f.p.push(cx, t.y, cz); f.n.push(0, 1, 0); f.uv.push(cx, -cz); T.forEach(([x, z]) => { f.p.push(x, t.y, z); f.n.push(0, 1, 0); f.uv.push(x, -z); });
  for (let i = 0; i < T.length; i++) { const a = i + 1, b = ((i + 1) % T.length) + 1; if (area(P) > 0) f.i.push(0, b, a); else f.i.push(0, a, b); }
  c.add(mat, mat === 'grass' ? whiteCol(f, 0.95, 1, 0.9) : f);
}
const area = (P) => P.reduce((a, [x, z], i) => { const [u, v] = P[(i + 1) % P.length]; return a + x * v - u * z; }, 0);
function arcadeWall(c, x0, x1, z, y0, y1) { // lit arcade that carries the terrace above
  const L = x1 - x0, h = y1 - y0 - 0.5, n = Math.max(1, Math.round(L / 4.4)); c.at((x0 + x1) / 2, y1 - 0.5, z, 0, 1, () => { arcade(c, L, h, n, 1.3); c.add('column', box(L, h, 0.4), 0, -h, -1.3); for (let k = 0; k < n; k++) c.at(((k + 0.5) / n - 0.5) * L, -h + 0.8, -1.08, 0, 1, () => windowBay(c, 1.7, h * 0.62)); });
}
function flight(c, x, w, z, y0, y1, run) { // stair with solid sides
  c.at(x, y0, z, 0, 1, () => stairs(c, w, y1 - y0, run, { lamp: 2 })); for (const s of [-1, 1]) wall(x + (s > 0 ? w / 2 : -w / 2 - 0.75), x + (s > 0 ? w / 2 + 0.75 : -w / 2), z - run, z + 0.5, y0 - 1, y1 + 1);
}

// ---------- a cliff-sided outcrop at the end of a viaduct
function outcrop(c, x, y, z, r, seed, R) {
  const n = 14, pts = Array.from({ length: n }, (_, k) => { const a = Math.PI - (k / n) * 6.2832, q = r * (0.9 + 0.22 * fbm(Math.cos(a) + 5 + seed, Math.sin(a) + 5, 1e6, 3, seed)); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });
  cliff(c, [...pts, pts[0]], -12, y - 1, seed, { bulge: 2.2, flare: 0.5 }); deck(c, { poly: pts, y }, 'floor');
  for (let k = 0; k < n; k++) { const [a, b] = pts[k], [d, e] = pts[(k + 1) % n]; const s = 0.94; openRail(c, x + (a - x) * s, y, z + (b - z) * s, x + (d - x) * s, y, z + (e - z) * s, { ends: [1, 0], lamp: 2, gap: 5 }); }
}

export function buildTown(c) {
  const R = rng(1707); c.simple = true; // simpler spires: same outline, fewer faces
  c.zone = 'town';
  // rock under every level (the fronts between stairs are arcades instead)
  cliff(c, [[-131, -66], ...S.front, [-49, -46]], -6, S.y - 1, 51, { bulge: 2.6 });
  cliff(c, [[-128, -90], ...A.front, [-86, -90]], 4, A.y - 1, 52, { bulge: 1.5, flare: 0.3 });
  cliff(c, [[-137, -128], ...B.front.slice(0, 2), [-116, -88]], -8, B.y - 1, 53, { bulge: 1.8, flare: 0.4 }); cliff(c, [[-91.6, -88], [-88, -91], [-88, -128]], 10, B.y - 1, 54, { bulge: 1.6, flare: 0.3 });
  cliff(c, [[-120, -172], [-144, -166], ...C.front.slice(0, 2), [-117, -125.8]], -8, C.y - 1, 55, { bulge: 2, flare: 0.4 }); cliff(c, [[-96, -125.8], [-88, -126], [-84, -131], [-84, -166], [-100, -172], [-120, -172]], -8, C.y - 1, 56, { bulge: 2, flare: 0.4 });
  deck(c, S, 'grass'); for (const t of [A, B, C]) deck(c, t, 'floor');
  arcadeWall(c, -116.6, -106.9, -87.9, A.y, B.y); arcadeWall(c, -99.1, -91.4, -87.9, A.y, B.y); arcadeWall(c, -117.4, -111.4, -125.9, B.y, C.y); arcadeWall(c, -102.6, -95.4, -125.9, B.y, C.y);

  // the way in: a marble bridge from the elephant court, then stairs through every level
  c.at(-79.9, A.y, -60, 0, 1, () => { arcade(c, 13.6, 10.6, 1, 4.9); c.add('floor', box(13.8, 0.1, 5.1), 0, -0.1, 0); for (const s of [-1, 1]) balustrade(c, 12.4, () => 0, s * 2.42, [[0, 1, 1], [0.5, 0.9, 0], [1, 1, 1]], 0.95); });
  flight(c, -97, 6, -33.5, S.y, A.y, 16); flight(c, -103, 6.4, -72, A.y, B.y, 15.6); flight(c, -107, 7, -107, B.y, C.y, 18.6);
  for (const [x, z, w, d] of [[-97, -30.5, 9, 6], [-90.5, -34.6, 5, 2.4]]) c.add('hallFloor', loft(rectPoly(w, d), [[0.1, -0.2], [0.1, 0.03]], { mode: 'offset', top: true }), x, S.y, z);
  c.at(-80, S.y, -29, 0, 1, () => { // little bridge over the stream
    for (let k = 0; k < 12; k++) { const u = (k + 0.5) / 12, h = 1.25 * Math.sin(Math.PI * u); c.add('hallFloor', box(9.6 / 12 + 0.04, 0.3, 3), (u - 0.5) * 9.6, h - 0.28, 0); } for (const s of [-1, 1]) balustrade(c, 9.4, (u) => 1.25 * Math.sin(Math.PI * u), s * 1.45, [[0, 0.85, 1], [1, 0.85, 1]], 0.8); });

  // rails
  const edge = (pts, y, o = {}) => { for (let k = 0; k + 1 < pts.length; k++) openRail(c, pts[k][0], y, pts[k][1], pts[k + 1][0], y, pts[k + 1][1], { lamp: 3, gap: 3.4, ends: [1, k + 2 === pts.length ? 1 : 0], ...o }); };
  edge([[-124.6, -36], [-125.4, -37], [-130, -50]], S.y); edge([[-117.4, -34], [-104, -29.8], [-83.6, -24.2]], S.y); edge([[-76.4, -22], [-64.9, -19.3]], S.y); edge([[-59.2, -18], [-52, -20.8], [-50, -44]], S.y);
  edge([[-127.6, -84], [-128, -60], [-124.4, -52.4]], A.y); edge([[-117.4, -51], [-110, -50], [-101, -50.2]], A.y); edge([[-93, -50.4], [-90, -50.6], [-87, -53.4], [-87, -57.4]], A.y); edge([[-87, -62.6], [-87, -86.6]], A.y);
  edge([[-136, -120], [-137, -96], [-133, -90.6]], B.y); edge([[-124.4, -89.2], [-131, -89.4]], B.y); edge([[-117.4, -88.7], [-107.2, -88.7]], B.y); edge([[-98.8, -88.8], [-92.4, -89], [-89, -92.4], [-89, -124]], B.y);
  edge([[-139, -127.6], [-145, -134.4], [-143, -165], [-120, -171], [-100, -171], [-85, -165.4], [-85, -131.4], [-88.4, -127], [-102.6, -126.7]], C.y, { gap: 4.4 }); edge([[-111.4, -126.7], [-117.4, -126.7]], C.y); edge([[-124.6, -127.2], [-139, -127.6]], C.y);

  // level 1, by the water: pavilions among the trees
  pavilion(c, -57.6, S.y, -28, 7.4); pavilion(c, -66.8, S.y, -40.4, 8.4); pavilion(c, -109, S.y, -39.4, 6.6); chedi(c, -73.4, S.y, -33.6, 0.8, 7); chedi(c, -53.4, S.y, -39.6, 0.9, 8); chedi(c, -87.2, S.y, -40.6, 0.8, 7); chedi(c, -127.4, S.y, -46, 0.9, 8);
  // level 2, on the palace court level
  prasat(c, -110.4, A.y, -60.6, 8.4); vihara(c, -92.8, A.y, -75.6, 7.6, 12.6); vihara(c, -112.6, A.y, -77.4, 7, 11.4); for (const x of [-104.6, -89.4]) chedi(c, x, A.y, -53, 0.72, 6.4); chedi(c, -125.8, A.y, -75.2, 0.9, 8); chedi(c, -125.4, A.y, -81.6, 0.85, 7.6); chedi(c, -125.8, A.y, -60, 0.8, 7);
  // level 3
  prasat(c, -96.6, B.y, -106.6, 9.8, { ph: 1.5 }); vihara(c, -112.8, B.y, -99, 6.6, 11); vihara(c, -131, B.y, -106, 7.4, 13); chedi(c, -115, B.y, -110.6, 0.9, 8.4); chedi(c, -91.4, B.y, -92.4, 0.8, 7.4); chedi(c, -132.6, B.y, -94.4, 0.9, 8); chedi(c, -91, B.y, -119.4, 0.9, 8.4);
  // level 4, the crown of the town
  prasat(c, -107, C.y, -149, 17, { ph: 2, tiers: 6 }); vihara(c, -131.6, C.y, -149.5, 8.6, 14.4); vihara(c, -89.8, C.y, -148, 5.6, 13); for (const [x, z] of [[-119, -136.6], [-95.6, -134.6], [-119.4, -161], [-88.2, -158]]) chedi(c, x, C.y, z, 1.15, 11.5); chedi(c, -140.6, C.y, -136, 1, 10); chedi(c, -138, C.y, -161.6, 1, 10);
  for (const [t, x, z] of [[A, -98.6, -70], [A, -107.6, -69.6], [B, -102.2, -92.4], [B, -112, -106.6], [C, -102, -129.6], [C, -112, -129.6]]) { lotusLamp(c, x, t.y, z, 0.95); post(x, z, 0.65, t.y - 0.5, t.y + 3); }
  decal(c, 'medal', -99, A.y + 0.014, -62.6, 8, 8); decal(c, 'medal', -107, C.y + 0.014, -132.2, 7.6, 7.6);

  // viaducts out to two lone peaks
  c.simple = true; c.zone = 'far';
  c.at(-145.4, 26, -67, 0.06, 1, () => { c.at(0, -0.5, 0, 0, 1, () => arcade(c, 34, 24, 5, 3.4)); }); outcrop(c, -174, 26, -69, 13, 61, R); prasat(c, -174, 26, -70, 9); for (const [x, z] of [[-183, -66], [-165.6, -76], [-168, -60.6]]) chedi(c, x, 26, z, 0.9, 8);
  c.at(-164, 50, -148, 0.05, 1, () => { c.at(0, -0.5, 0, 0, 1, () => arcade(c, 42, 34, 6, 3.4)); }); outcrop(c, -199, 50, -150, 17, 62, R); prasat(c, -199, 50, -152, 11, { tiers: 6 }); for (const [x, z] of [[-211, -146], [-187.6, -156], [-190, -139], [-206, -138.4]]) chedi(c, x, 50, z, 1.05, 10);

  // the high peak behind the town, seen from the arrival terrace
  outcrop(c, -166, 76, -212, 26, 63, R); prasat(c, -166, 76, -213, 18, { ph: 3, tiers: 7 }); vihara(c, -183, 76, -208, 7, 12); vihara(c, -149, 76, -208, 7, 12); for (const [x, z, r] of [[-175, -198, 1.5], [-166, -233, 1.5], [-188, -219, 1.5], [-145, -220, 1.5], [-166, -193, 1.1]]) chedi(c, x, 76, z, r, r * 9.5);
  grove(c, -180, -195, 3, 4, 76, R, { solid: false }); grove(c, -156, -228, 3, 4, 76, R, { solid: false });

  // trees: groups on the grass, marble beds on the paved levels, a few leaning out over the drop
  c.zone = 'grove';
  for (const [x, z, r, n] of [[-70.6, -25.6, 2.6, 4], [-59.6, -40.6, 3, 5], [-73, -43.6, 2.4, 3], [-52.6, -23.4, 1.6, 2], [-88.2, -29.4, 2.6, 4], [-103.6, -34.6, 2.4, 3], [-114, -36.8, 1.8, 2], [-88, -44.4, 2.6, 4], [-104, -44.6, 2.6, 4], [-127, -41, 2.4, 3]]) grove(c, x, z, r, n, S.y, R, { k: 0.72 });
  bed(c, -116.4, -106.4, -54.6, -52, A.y, R, 4, { k: 0.8 }); bed(c, -92.2, -88.6, -68, -64.6, A.y, R, 2, { k: 0.8 }); bed(c, -117, -115.4, -66, -56, A.y, R, 4, { k: 0.8 }); bed(c, -99.2, -97.6, -85.6, -76, A.y, R, 3, { k: 0.8 }); bed(c, -127, -124.6, -78, -72, A.y, R, 2, { k: 0.8 });
  bed(c, -98.4, -93.4, -98, -91.2, B.y, R, 3, { k: 0.8 }); bed(c, -117, -116, -109, -92, B.y, R, 3, { k: 0.8 }); bed(c, -102.4, -93, -122.6, -116.4, B.y, R, 4, { k: 0.8 }); bed(c, -135, -126, -98, -92.6, B.y, R, 3, { k: 0.8 }); bed(c, -135, -126, -121, -115, B.y, R, 4, { k: 0.8 });
  bed(c, -99.6, -89, -131.8, -128.6, C.y, R, 4, { k: 0.8 }); bed(c, -138, -126, -140, -132.6, C.y, R, 5, { k: 0.8 }); bed(c, -92.6, -86.6, -139.4, -135, C.y, R, 2, { k: 0.8 }); bed(c, -122.6, -118, -156.6, -141, C.y, R, 4, { k: 0.8 }); bed(c, -112, -100, -168, -161.4, C.y, R, 5, { k: 0.8 });
  c.zone = 'far'; grove(c, -180, -76, 3, 4, 26, R, { solid: false }); grove(c, -167, -67, 2.4, 3, 26, R, { solid: false }); grove(c, -208, -157, 4, 5, 50, R, { solid: false }); grove(c, -188, -146, 3, 4, 50, R, { solid: false });
  c.simple = false;
}
export { prasat, vihara, chedi, pavilion, deck, arcadeWall, flight };
