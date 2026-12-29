// Headless walk test: builds the real map, walks the main routes, then lets random players roam.
// For heaven 6 a third word runs one part only, so the parts can run side by side: node test/walk.mjs 6 0 (every 4th route from the first), 1, 2, 3 or roam
// Building heaven 6 takes most of the time: with WALK_MAP=file the first run keeps the solid things in that file and later runs read them from it (delete the file after a change)
// Run with: npm test (every world), or node test/walk.mjs with 1, 2, 3, 4, 5, 6, south or west
import { createServer } from 'vite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

globalThis.matchMedia = () => ({ matches: false }); globalThis.addEventListener = () => {}; globalThis.innerWidth = 1280;
globalThis.document = { addEventListener() {}, getElementById: () => ({ firstElementChild: { style: {} } }) };
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (p) => vite.ssrLoadModule(p);
const S = process.argv[2] === 'south', V = process.argv[2] === 'west', H = S || V ? 0 : +(process.argv[2] || 2), { default: world } = await load(V ? '/src/world/west/index.js' : S ? '/src/world/south/index.js' : H === 1 ? '/src/world/h1/index.js' : H === 3 ? '/src/world/h3/index.js' : H === 4 ? '/src/world/h4/index.js' : H === 5 ? '/src/world/h5/index.js' : H === 6 ? '/src/world/h6/index.js' : '/src/world/h2.js');
const { Builder } = await load('/src/core/geo.js'), { Player } = await load('/src/game/player.js'), { useMap, ground, resolve } = await load('/src/core/map.js'); const MAP = world.map, PLACES = world.places, solids = useMap(MAP).solids;
const t0 = Date.now(), warn = console.warn; console.warn = () => {}; const kept = process.env.WALK_MAP; if (kept && existsSync(kept)) for (const s of JSON.parse(readFileSync(kept))) solids.push(s.k === 2 ? { ...s, out: (x, z) => [s.ox + x * s.c + z * s.s, s.oz - x * s.s + z * s.c] } : s);
else { const b = new Builder(); for (const [, fn] of world.steps) { fn(b); b.b.clear(); } if (kept) writeFileSync(kept, JSON.stringify(solids)); } console.warn = warn; console.log(`${V ? 'City of the West' : S ? 'City of the South' : 'heaven ' + H}: map built in ${Date.now() - t0} ms`);
const PLATX = 636, only = process.argv[3], mine = (k) => !only || k % 4 === +only;
const me = new Player({ addEventListener() {} }); me.pace = world.pace ?? 1; me.reset(); me.active = true;

const walk = (pts, fast = true) => { const bad = []; for (const [x, z] of pts) { const e = leg(x, z, fast); if (e) bad.push(e); if (bad.length > 4) break; } return bad; };
const leg = (x, z, fast) => {
  let best = 1e9, stuck = 0; me.keys.clear(); me.keys.add('KeyW'); if (fast) me.keys.add('ShiftLeft');
  for (let n = 0; n < 2400; n++) { const dx = x - me.p.x, dz = z - me.p.z, d = Math.hypot(dx, dz); if (d < 0.7) return null; me.yaw = me.tyaw = Math.atan2(-dx, -dz); me.update(1 / 60); if (d < best - 0.02) { best = d; stuck = 0; } else if (++stuck > 150) break; }
  return `stuck at ${me.p.x.toFixed(1)}, ${me.p.z.toFixed(1)} (height ${me.y.toFixed(1)}) going to ${x}, ${z}`;
};
const main = [[0, 64.6], [-3.1, 63.9], [-9.5, 54], [-11.5, 51], [1.5, 40], [12, 31], [20, 31], [27, 20], [27, 0], [12, -8], [0, -10], [0, -32], [0, -56], [0, -66], [0, -86], [0, -104], [0, -118], [0, -124.6]];
// Finds a way from place to place round everything solid, on a half-metre grid. The player then has to walk it for real.
function way(stops) {
  const out = [], G = H === 6 || H === 4 || H === 3 ? 1 : 0.5, clear = (x, z, y) => { const q = { x: x + 0.003, z: z + 0.002 }; resolve(q, 0.55, y); return Math.hypot(q.x - x, q.z - z) < 0.02; }; // a little off the grid, because a post cannot push away what stands exactly in its middle
  for (let s = 0, y = stops[0][1]; s + 1 < stops.length; s++) {
    const [ax, , az] = stops[s], [bx, , bz] = stops[s + 1], id = (i, j, h) => i + ',' + j + ',' + Math.round(H === 2 ? h : h / 2), a = [Math.round(ax / G), Math.round(az / G), ground(ax, az, y, 3, 6) ?? y], seen = new Map([[id(...a), null]]), heap = [[...a, 0, 0, null]]; let end = null;
    const push = (n) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][3] <= heap[i][3]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][3] < heap[c][3]) c++; if (heap[i][3] <= heap[c][3]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    while (heap.length) { const n = pop(), [i, j, h, , g] = n; if (Math.hypot(i * G - bx, j * G - bz) < 1.2 && Math.abs(h - stops[s + 1][1]) < 2.5) { end = n; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = (i + di) * G, z = (j + dj) * G, q = ground(x, z, h, 1.2 * G, 1.8 * G); if (q === null) continue; const k = id(i + di, j + dj, q); if (seen.has(k) || !clear(x, z, q)) continue; seen.set(k, 1); const w = g + Math.hypot(di, dj) * G; push([i + di, j + dj, q, w + Math.hypot(x - bx, z - bz), w, n]); } }
    if (!end) { let c = null, m = 1e9; for (const k of seen.keys()) { const [i, j, h] = k.split(',').map(Number).map((n, m) => (m === 2 && H === 2 ? n / 2 : n)), d = Math.hypot(i * G - bx, j * G - bz, h * 2 - stops[s + 1][1]); if (d < m) { m = d; c = [i * G, h * 2, j * G]; } } return { gap: `no way from ${ax.toFixed(0)}, ${az.toFixed(0)} to ${bx.toFixed(0)}, ${bz.toFixed(0)}: ${seen.size} squares reached, nearest ${c}` }; } const L = []; y = end[2]; for (let n = end; n; n = n[5]) L.unshift([n[0] * G, n[1] * G]); out.push(...L.filter((_, k) => k % 2 === 0 || k === L.length - 1));
  }
  return out;
}
const routes = H === 3 ? await (async () => { const { LEVEL, COURT, A1, A2, A3, PAL, TOWER, HALLS, HF, FLIGHTS, CLIMB, START, bridgeY, palAt } = await load('/src/world/h3/layout.js');
  const place = (id) => PLACES.find((q) => q.id === id).at, start = [START.x, 7, START.z], shore = [0, LEVEL[1], 172], court = place('court'), up = [start, place('bridge'), [0, bridgeY(253), 253], shore, [0, COURT, 122]];
  const pal = (q, x, a, z) => { const [X, Z] = palAt(q, x, z); return [X, COURT + a, Z]; }, foot = (q) => pal(q, 0, 0, 171), side = (q, s) => [foot(q), pal(q, 0, A1, 121), pal(q, s * CLIMB.x, A1, 122), pal(q, s * CLIMB.x, A2, 91), pal(q, s * 121, A2, 121), pal(q, s * CLIMB.x, A2, 91), pal(q, 0, A3, 62), [0, COURT + A3, PAL && palAt(0, 0, 14)[1]]]; void TOWER;
  const list = {
    'bridge, stair, court, great stair, king': [...up, court, place('portal'), place('king')], 'king back down to the lotus terrace': [place('king'), place('portal'), court, ...up.slice().reverse()],
    'pavilions at the water': [shore, place('east'), shore, place('west'), shore],
    ...Object.fromEntries([1, -1].flatMap((s) => { const n = s > 0 ? 'east' : 'west', f = FLIGHTS.find((q) => q.s === s), a = f.P[0], b = f.P[f.P.length - 1], low = f.y0 < f.y1 ? a : b, top = f.y0 < f.y1 ? b : a; return [[`halls and falls of the ${n}`, [court, place(s > 0 ? 'fallsE' : 'fallsW'), ...HALLS.filter((q) => q.x * s > 0).map((q) => [q.x + Math.sin(q.ry) * 5.4 * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * 5.4 * q.size]), court]], [`winding stair of the ${n}`, [shore, [low[0], Math.min(f.y0, f.y1), low[1]], [top[0], Math.max(f.y0, f.y1), top[1]], court]]]; })),
    ...Object.fromEntries(['south', 'east', 'north', 'west'].flatMap((n, q) => [[`${n} stair, right corner, high terrace, lotus of time`, side(q, 1)], [`from the lotus down the ${n} side, left corner`, side(q, -1).reverse()]])),
    'round the palace on the court': [foot(0), foot(1), foot(2), foot(3), foot(0)], 'round the palace on the gallery': [0, 1, 2, 3, 0].map((q) => pal(q, 110, A1, 121)),
    'arcade': [court, place('arcade'), court], 'garden behind the palace': [court, place('garden'), court], 'every place to discover': [start, ...PLACES.map((q) => q.at)],
  };
  return Object.fromEntries(Object.entries(list).map(([k, stops]) => [k, [stops[0], way(stops)]]));
})() : H === 4 ? await (async () => { const { LEVEL, COURT, FLOOR, WALK, HALLS, HF, FLIGHTS, REAR, SIDES, WING, CLIMB, walkZ, edge } = await load('/src/world/h4/layout.js');
  const place = (id) => PLACES.find((q) => q.id === id).at, start = place('bridge'), court = place('court'), fl = (x, z) => [x, FLOOR, z], up = (s) => { const f = FLIGHTS.find((q) => q.s === s), a = f.P[0], b = f.P[f.P.length - 1]; return [start, [s * 60, WALK.y, walkZ(60)], [s * 122, LEVEL[1], walkZ(122)], [a[0], LEVEL[1], a[1] + 2], [b[0], COURT, b[1] - 2], court]; };
  const list = {
    'east side: bridge, side stair, court, great stair, king': [...up(1), place('portal'), place('king')], 'west side: king back down to the bridge': [place('king'), place('portal'), ...up(-1).reverse()],
    'pavilions at the water': [start, place('west'), start, place('east'), start], 'shore behind the falls': [[134, LEVEL[1], 150], place('falls'), [134, LEVEL[1], 150]], 'west shore over the small bridges': [[-134, LEVEL[1], 150], [-38, LEVEL[1], 131], [-134, LEVEL[1], 150]],
    'galleries round the vihara': [place('portal'), place('gallery'), fl(84, 16), fl(84.6, -20), fl(50, -25), fl(0, -34), fl(-50, -25), place('corner'), fl(-48, 22), place('portal')], 'inside the long hall': [place('king'), fl(21, 20), fl(34, 0), fl(48, 5), fl(72, 0), fl(48, -5), fl(34, 0), fl(20, -20), fl(-34, 0), fl(-72, 0), place('portal')],
    ...Object.fromEntries([1, -1].map((s) => [`halls of the ${s > 0 ? 'east' : 'west'}`, [court, ...HALLS.filter((q) => q.s === s).sort((a, b) => b.k - a.k).map((q) => [q.x + Math.sin(q.ry) * 5.4 * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * 5.4 * q.size])]])),
    'under the wings to the court between the palaces': [court, [WING.mid, COURT, 0], place('between'), [-WING.mid, COURT, 0], court], 'garden behind the palaces': [court, place('wood'), place('garden'), [-152, COURT, -104], court],
    ...Object.fromEntries([1, -1].flatMap((s) => { const q = SIDES.find((p) => p.s === s), r = REAR, own = (x, z, y) => [r.x + s * x * r.K, y, r.z + z * r.K], n = s > 0 ? 'east' : 'west'; return [[`${n} wing to the palace at the side and down its stair`, [place('king'), fl(s * 86, -1), fl(s * WING.mid, 2.6), [q.x - s * 60, FLOOR, 0], place(s > 0 ? 'lotus' : 'tree'), [q.x, FLOOR, 32], [q.x, COURT, 70], [s * 60, COURT, 92]]],
      [`rear palace, ${n} stair to the balcony and the king`, [place('between'), own(0, 53, r.low), place('chedi'), own(0, 53, r.low), own(CLIMB.x0 + 5, 35, r.low), own(66, 35, r.low + (r.floor - r.low) * 0.52), own(36, 35, r.floor), place('balcony'), place('throne'), own(48, 0, r.floor), own(84, -20, r.floor), own(0, -34, r.floor), own(36, 35, r.floor), own(CLIMB.x0 + 5, 35, r.low), own(60, 0, r.low), own(99, -10, r.low), place('between')]]]; })), 'every place to discover': [start, ...PLACES.map((q) => q.at)],
  }; void edge;
  return Object.fromEntries(Object.entries(list).map(([k, stops]) => [k, [stops[0], way(stops)]]));
})() : H === 6 ? await (async () => { const { LEVEL, TOP, K, PAL, HALLS, HF, GZ, GMID, GSTAIR, XC, ARM, DIAG, SIDEX, SIDEZ, PLAT, GREAT, WALK, pathZ, edge } = await load('/src/world/h6/layout.js');
  const place = (id) => PLACES.find((q) => q.id === id).at, start = [0, 8, 780], plaza = place('plaza'), on = (k, x) => [x, LEVEL[k], pathZ(k, Math.abs(x))], up = (s) => [start, on(1, s * 44), on(2, s * 74), on(3, s * 100), on(4, s * 100), on(5, s * 100), on(6, s * 90), plaza], pal = (x, z, y) => [x * K, TOP + y * K, z * K], { F1, F } = PAL;
  const list = {
    'road to the king': [...up(1), place('gate'), place('king')], 'king back to the road': [place('king'), place('gate'), ...up(-1).reverse()], 'three great bridges': [on(1, 40), place('bridge1'), on(1, -40), on(2, -74), on(3, -40), place('bridge2'), on(3, 40), on(4, 60), on(5, 40), place('bridge3'), on(5, -40)],
    ...Object.fromEntries([1, -1].map((s) => [`pavilions of the ${s > 0 ? 'east' : 'west'}`, [on(1, s * 60), ...[1, 2, 3, 4, 5, 6].flatMap((k) => HALLS.filter((q) => q.s === s && q.k === k).map((q) => [q.x + Math.sin(q.ry) * 5.4 * q.size, q.y + HF.H0 * q.size, q.z + Math.cos(q.ry) * 5.4 * q.size]))]])),
    ...Object.fromEntries([1, -1].map((s) => [`royal court of the ${s > 0 ? 'east' : 'west'}`, [plaza, pal(s * GMID, GZ + 4.4 + GSTAIR.l + 3, 0), pal(s * GMID, GZ, F1), pal(s * (XC - 8.4), GZ + 8.4, F1), pal(s * XC, GZ + ARM.h + ARM.l, F1), [s * (SIDEX - 35 * K), TOP + F * K, SIDEZ], [s * (SIDEX - 19 * K), TOP + F * K, SIDEZ], [s * (SIDEX - 35 * K), TOP + F * K, SIDEZ], [s * (SIDEX - 75.5 * K), TOP, SIDEZ], [s * 300, TOP, PLAT.front(300) - 14], [s * PLAT.way, TOP, 330], plaza]])), ...Object.fromEntries([1, -1].map((s) => { const X = (d) => s * (XC - d * Math.SQRT1_2), Z = (d) => GZ + d * Math.SQRT1_2, foot = pal(X(ARM.h + DIAG.l + 3), Z(ARM.h + DIAG.l + 3), 0), low = pal(X(11.6), Z(11.6), F1), high = pal(X(11.6), Z(11.6), F), back = (y) => pal(s * (XC + 8.3), GZ - 8.3, y); // the crystal pavilions: up from the court, round both floors, up the winding stair, and on both floors into the palaces on either side
      return [`crystal pavilion of the ${s > 0 ? 'east' : 'west'}`, [foot, low, back(F1), low, high, back(F), high, pal(s * GMID, GZ, F), pal(s * 66, GZ, F), place('king'), pal(s * 66, GZ, F), high, pal(s * XC, GZ + ARM.h + 5, F), [s * SIDEX, TOP + F * K, SIDEZ - 66 * K], [s * (SIDEX - 35 * K), TOP + F * K, SIDEZ], [s * SIDEX, TOP + F * K, SIDEZ - 66 * K], high, low, pal(s * XC, GZ + ARM.h + ARM.l + 4, F1), low, pal(s * 78, GZ, F1), low, foot]]; })), 'court before the gate': [start, [36, 8, 742], [48, 8, 706], start, [-28, 8, 780], [0, 8, 720], [-48, 8, 706]], 'glass colonnades': GREAT.flatMap((b) => [-1, 0, 1].map((q) => [b.x + q * (WALK - 6), b.y + (q ? 0 : b.up), b.z])).map((p, i) => (i % 6 > 2 ? null : p)).filter(Boolean), 'gardens behind the palaces': [plaza, [210, TOP, -180], [560, TOP, -120], [-210, TOP, -180], [-560, TOP, -120]],
    'round the palace': [plaza, [150, TOP, 112], [194, TOP, -100], pal(77, -93, 0), place('garden'), pal(-77, -93, 0), [-194, TOP, -100], [-150, TOP, 112], plaza], 'garden to the hall and the balconies': [place('garden'), pal(0, -28, F), pal(45, -10, F), place('balcony'), place('king'), pal(-45, 24, F)], 'every place to discover': [start, ...PLACES.map((q) => q.at)],
  };
  return Object.fromEntries(Object.entries(list).filter((_, k) => mine(k)).map(([k, stops]) => [k, [stops[0], way(stops)]]));
})() : H === 5 ? await (async () => { const { ISLE: I, BRIDGES: B, SALAS, KIOSK, onWing } = await load('/src/world/h5/layout.js');
  const mid = (b) => [(b.ax + b.bx) / 2, b.h(0.5), (b.az + b.bz) / 2], place = (id) => PLACES.find((q) => q.id === id).at, start = [0, 8, 203], court = [0, 4, 84], foot = [0, 4, 51], first = [14, 13, 25], upper = [15, 24, -14], hall = [0, 24.6, -46];
  const list = {
    'first terrace to the king': [start, place('bridge'), court, foot, upper, hall, place('throne')], 'king back to the first terrace': [place('throne'), hall, upper, foot, court, place('bridge'), start],
    'both pavilions on the glass road': [start, place('street'), ...SALAS.map((q) => [q.x, q.y, q.z]), court], 'hall to the crystal balcony and back': [hall, place('gallery'), hall], 'roof garden': [first, onWing(-2.3, 29.4, 13), onWing(-1.1, 29.4, 13), first],
    'round the palace': [upper, [62, 24, -48], [62, 24, -70], [0, 24, -105.5], [-62, 24, -70], [-62, 24, -48], [-15, 24, -14]], 'aisles of the vihara': [upper, [0, 24.6, -23], [30, 24.6, -31], [41, 24.6, -62], [0, 24.6, -95], [-41, 24.6, -62], [-54, 24.6, -62], [-41, 24.6, -62], [-30, 24.6, -31], [0, 24.6, -23], upper], 'lower floor and pavilion feet': [first, [0, 13, -12], [74, 13, -11], [0, 13, -12], [-74, 13, -11], [0, 13, -12], first],
    'first balcony and both pavilions': [hall, place('gallery'), [42, 36.6, -28], [74, 30.2, -12.5], [42, 36.6, -28], [48, 36.6, -84], [0, 36.6, -98], [-48, 36.6, -84], [-42, 36.6, -28], [-74, 30.2, -12.5], [-42, 36.6, -28], [-21, 36.6, -24], hall], 'low bridges to the pavilions': [upper, [70, 24, -14], upper, [-70, 24, -14], upper],  'first terrace of falling water': [[-60, 13, 12], first, [60, 13, 12]],
    'eastern gardens': [start, mid(B[1]), mid(B[2]), [KIOSK.x + 3.4, KIOSK.y + 0.96, KIOSK.z], mid(B[3]), mid(B[4]), first], 'vimana taking shape': [start, mid(B[0]), place('vimana')], 'loggia and chariot': [first, mid(B[6]), place('chariot'), mid(B[5]), place('loggia')],
    'elephant garden': [upper, mid(B[7]), place('lookout'), mid(B[7]), upper], 'tree with the halo': [upper, mid(B[8]), place('halo'), mid(B[8]), upper], 'every place to discover': [start, ...PLACES.map((q) => q.at)],
  };
  return Object.fromEntries(Object.entries(list).map(([k, stops]) => [k, [stops[0], way(stops)]]));
})() : V ? await (async () => { const { ISLE: I, BRIDGES: B, CLIMBS: C, pal, prom, P1, P2 } = await load('/src/world/west/layout.js');
  const mid = (b) => [(b.ax + b.bx) / 2, b.h(0.5), (b.az + b.bz) / 2], p = (x, z, y) => { const [X, Z] = pal(x, z); return [X, y, Z]; }, place = (id) => PLACES.find((q) => q.id === id).at, start = [0, 7, 232], plaza = [0, 4, 96];
  const list = {
    'forecourt to the upper terrace': [start, plaza, [0, 4, 15], [0, 4, -20], [0, 14, -70], [0, 26, -122]], 'upper terrace back to the forecourt': [[0, 26, -122], [0, 14, -70], [0, 4, -20], plaza, start],
    'plaza to the king': [plaza, p(0, 92, 4), p(0, 59, 11), p(0, 34, 18), p(0, -10, 18)], 'round the palace': [p(0, 34, 18), p(55, 26, 18), p(55, -40, 18), p(0, -52, 18), p(-55, -40, 18), p(-55, 26, 18), p(0, 34, 18)],
    'lake promenade': [p(0, 92, 4), [prom(0.3)[0], 4, prom(0.3)[1]], [prom(0.7)[0], 4, prom(0.7)[1]], [0, 4, 15]],
    'eastern pavilions': [[0, 4, 130], mid(B[0]), mid(B[2]), mid(C[0]), mid(B[6]), mid(B[7]), [12, 14, -70]], 'round pavilions': [plaza, mid(B[1]), mid(B[5]), mid(B[4]), [0, 4, 15]], 'round pavilion to the eastern garden': [plaza, mid(B[1]), mid(B[3]), mid(C[0])],
    'western gardens': [[0, 4, 140], mid(B[8]), mid(B[9]), mid(B[10]), p(0, 59, 11)], 'palace to the lookout and back': [p(-55, 27, 18), mid(C[1]), place('look'), mid(C[1]), p(-55, 27, 18)], 'palace to the hill town': [p(54, -4, 18), mid(B[12]), [0, 14, -72]],
    'palace to the round landing and up to the silver court': [p(33, -8, 18), [-80, 18.96, -79], place('silver')], 'silver palace, both storeys': [place('silver'), place('lotus'), [-96, 27, -156], [-116, 38, -156], place('upper'), [-80, 38, -124], [-41, 38, -126], [-41, 38, -156], [-64, 27, -156], place('lotus')],
    'silver palace to the upper town and the garden': [place('lotus'), [-24, 26, -124.5], place('silver'), [-124, 26, -112], [-80, 26, -168], [-124, 26, -112], p(42, -54, 18)], 'landing to the hill town': [[-80, 18.96, -79], mid(B[12]), [0, 14, -72]], 'every place to discover': [start, ...PLACES.map((q) => q.at)], 'middle terrace': [p(0, 59, 11), p(40, 60, 11), p(-40, 60, 11)], 'streets of the hill town': [[-28, 14, -72], [-9, 14, -90], [10, 14, -90], [35, 14, -80], [60, 14, -72]], 'upper hill town': [[-25, 26, -120], [-11, 26, -150], [0, 26, -160], [34, 26, -148], [60, 26, -134]],
  };
  return Object.fromEntries(Object.entries(list).map(([k, stops]) => [k, [stops[0], way(stops)]]));
})() : S ? await (async () => { const { ISLE: I, PAL } = await load('/src/world/south/layout.js');
  const round = (P, d, a0, a1) => { const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * d) / 5)); return Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [P.x + Math.sin(a) * d, P.z + Math.cos(a) * d]; }); }, to = (P, Q) => Math.atan2(Q.x - P.x, Q.z - P.z), C = { x: 0, z: 0 };
  const ringTo = (P, d, from, dest) => { let a = to(P, from), b = to(P, dest); while (b - a > Math.PI) b -= 2 * Math.PI; while (a - b > Math.PI) b += 2 * Math.PI; return round(P, d, a, b); }, axis = [[0, 176], [0, 158], [1.2, 150], [1.2, 40], [0, 20], [16.5, 12], [18.4, -8], [0, -24], [0, -33], [0, -52], [0, -59], [0, -70], [0, -80], [0, -95], [0, -108], [0, -120], [0, -146]];
  return {
    'terrace to the king': [null, axis], 'king back to the terrace': [[0, 24, -146], axis.slice().reverse()],
    'red carpets': [[0, 4, -26], [[-16, -20], [-21, -24], [-22, -29], [-22, -52.5], [-16.9, -56], [-16.9, -63], [-22, -66.5], [-30, -73], [-33, -77], [-33, -95.4], [-13, -95.4], [0, -97], [13, -95.4], [33, -95.4], [33, -77], [30, -73], [22, -66.5], [16.9, -63], [16.9, -56], [22, -52.5], [22, -29]]],
    'palace garden': [[0, 24, -120], [[4, -138], [20, -140], [27, -140.1], [36, -140.1], [45, -150], [45, -162], [0, -177], [-45, -162], [-45, -150], [-36, -140.1], [-27, -140.1], [-20, -140], [0, -130]]],
    'eastern isles': [[1.2, 4, 122], [[10, 122], [40, 122], ...ringTo(I.ra, 9.4, { x: 0, z: 122 }, I.rb), ...ringTo(I.rb, 18.6, I.ra, I.rc), ...ringTo(I.rc, 11.2, I.rb, I.rd), ...ringTo(I.rd, 17.4, I.rc, I.re), [I.re.x - 6.6, I.re.z + 17.8], [I.re.x - 12, I.re.z + 9.6]]],
    'east to the gate': [[I.rd.x - 17, 20, I.rd.z], [[92, -64.4], [87, -65.8], [74, -71.4], [66, -74], [40, -90 + 18]]], 'east to the court': [[I.rb.x - 17, 6, I.rb.z], [...ringTo(I.rb, 18.6, { x: 0, z: 66 }, C), [28, 24], [20, 14]]], 'pavilion from the bridge': [[1.2, 4, 66], [[10, 66], [50, 66], [60, 66], [66, 66], [72, 70]]],
    'western isles': [[1.2, 4, 112], [[-10, 112], [-40, 112], ...ringTo(I.la, 13.4, { x: 0, z: 112 }, I.lb), ...ringTo(I.lb, 18.0, I.la, I.lc), ...ringTo(I.lc, 11, I.lb, I.ld), ...ringTo(I.ld, 17.2, I.lc, I.le), [I.le.x + 12, I.le.z + 9.6]]],
    'west to the gate': [[I.ld.x + 17, 20, I.ld.z], [[-90, -76], [-74, -76], [-66, -76], [-40, -72]]], 'west to the court': [[I.lb.x + 17, 6, I.lb.z], [...ringTo(I.lb, 18, { x: 0, z: 46 }, C), [-28, 16], [-20, 12]]],
  }; })() : H === 1 ? await (async () => { const { CITY, MERU, GATES, HUB, ROAD, ring, at } = await load('/src/world/h1/layout.js'), { red: R, emerald: E, pearl: W, blue: B } = CITY;
  const L = (c, x, z) => at(c, c.m * x, z), arc = (a, b) => { const n = Math.max(3, Math.round((Math.abs(b - a) * ROAD.r) / 7)); return Array.from({ length: n + 1 }, (_, k) => ring(a + ((b - a) * k) / n, ROAD.r)); };
  const town = (c) => [L(c, 32, 88), L(c, 27, 85), L(c, 7, 74.6), L(c, 0, 69), L(c, 0, 54)], up = (c) => [L(c, 0, c.foot + 2), L(c, 0, 32)], hall = (c) => [at(c, 0, 20), at(c, 2.6, 12), at(c, 2.6, 5), at(c, 5, -2), at(c, 4.2, -8), at(c, 0, -10.6)], street = (c) => [L(c, 0, 50), L(c, 9.6, 48), L(c, 9.6, 41), L(c, 40, 41), L(c, 47.6, 42), L(c, 47.6, 2), L(c, 70, 2)], hub = [HUB.x, HUB.z];
  const kiosk = (c) => [at(c, 0, 32), at(c, 8, 30), at(c, 8, 20), at(c, 3, 16)], mus = (c) => [at(c, 0, 6), at(c, 0, 3), at(c, 5, 0.5), at(c, 5, -6), at(c, 0, -9.4)];
  return {
    'quay to the golden gate': [null, [[0, 165], [0, 145], [0, 125], hub]],
    'gate to the red king': [[...hub, 0], [...town(R), ...up(R), ...hall(R)]], 'gate to the blue king': [[...hub, 0], [...town(B), ...up(B), at(B, 0, 20), ...mus(B)]],
    'gate to the heart of Meru': [[...hub, 0], [[0, 70], [0, 10], ring(0, 88), ring(0, 80), ring(0, 64), ring(0, 52), ring(0, 41), ring(0, 38)]],
    'red town to Meru': [[...L(R, 0, 54), 0], [...street(R), ring(GATES.red, 96), ...arc(GATES.red, 0)]], 'Meru to the blue town': [[...ring(0, 88), 0], [...arc(0, GATES.blue), ring(GATES.blue, 97), ...street(B).reverse(), L(B, 0, 54)]],
    'Meru to the white king': [[...ring(0, 88), 0], [...arc(0, GATES.pearl), ring(GATES.pearl, 98), ...town(W), ...up(W), ...kiosk(W), ...hall(W).slice(1)]], 'Meru to the green king': [[...ring(0, 88), 0], [...arc(0, GATES.emerald), ring(GATES.emerald, 98), ...town(E), ...up(E), ...hall(E)]],
    'red palace terrace': [[...at(R, 0, 20), 0], [at(R, 6, 16), at(R, 33, 12), at(R, 0, 23), at(R, -6, 16), at(R, -33, 12)]], 'green palace terrace': [[...at(E, 0, 20), 0], [at(E, 6, 16), at(E, 33, 12), at(E, 0, 23), at(E, -33, 12)]],
    'round the red palace': [[...L(R, 0, 54), 0], [...street(R).slice(0, 5), L(R, 47.6, -28), L(R, 47.6, -36.6), L(R, 0, -37), L(R, -47.6, -36.6), L(R, -47.4, 0), L(R, -47.4, 42), L(R, -30, 41), L(R, -9.6, 41), L(R, -9.6, 48), L(R, 0, 50)]],
  };
})() : {
  'lake to shrine': [null, main], 'shrine back to lake': [null, main.slice().reverse()],
  'water pavilions and falls': [[-11.5, 1.4, 51], [[-22, 42], [-31, 36.6], [-36.1, 34.6], [-39, 34], [-39, 28], [-36, 24.6], [-34.4, 23.4], [-37, 14], [-39, 9.6], [-35, 6.6], [-17, 9.4]]],
  'hall of assembly': [[0, 9, -10], [[27, -9], [40, -9], [57.5, -9]]], 'cloud lookout': [[0, 9, -10], [[-20, -8], [-38, -6]]],
  'gallery loop': [[0, 29, -88], [[-14, -100], [-20.8, -102.5], [-20.8, -83], [-20.5, -76.4], [0, -76.4], [20.5, -76.4], [20.5, -98]]],
  'wing terraces': [[0, 29, -66], [[24, -66.6], [45.1, -66.6], [45.1, -83.2], [30, -83.4]]], 'corner terraces': [[0, 26, -55.8], [[22, -56], [49.8, -56], [50, -70], [50, -87.6]]],
  'front guest houses': [[45.1, 29, -68], [[45.1, -77], [54.5, -77], [59, -77], [59.3, -73.7], [62.2, -72.4], [62.2, -61], [49.8, -60], [49.8, -88]]], 'rear guest houses': [[-37.6, 29, -109], [[-38, -106], [-54.5, -106], [-59, -106], [-59.3, -102.7], [-62.2, -101.4], [-62.2, -90], [-49, -92], [-44, -120]]],
  'Nandana isle': [[60, 26, -60], [[72, -60], [87, -60], [103, -60], [122, -55.4], [122, -47.6], [122, -26.6], [134.6, -23.6], [122, -26.6], [122, -47.6], [122, -56], [138, -61], [146, -67.4], [146, -90], [139, -95.6], [139, -99], [139, -122], [139, -130], [139, -122], [139, -99], [146, -90], [146, -67.4], [122, -56], [103, -60], [72, -60]]],
  'cloud town': [[-60, 26, -58], [[-72, -60], [-86, -60], [-99, -62], [-103, -73], [-103, -90], [-107, -96], [-107, -109], [-107, -128], [-122, -140], [-107, -128], [-107, -109], [-103, -90], [-103, -73], [-97, -62], [-97, -50], [-97, -32], [-86.4, -29], [-73, -29], [-64.6, -33.6]]],
  elephants: [[0, 26, -55.8], [[8, -55.9], [9.6, -57.4]]], 'rear court': [[0, 29, -88], [[12.6, -92], [15.5, -101], [15.5, -106.6], [15, -112], [15, -138], [15, -109], [37.6, -109], [37.6, -138], [37.6, -109], [31, -104], [31, -90]]],
  ...await (async () => { const { ISLES, PEAKS, POOLS, LINKS, RIM, YF } = await load('/src/world/layout.js'), at = (id) => PLACES.find((q) => q.id === id).at, land = (list, i, k) => { const [x, y, z, r] = list[i], l = LINKS.flatMap((q) => [[q.ax, q.ay, q.az], [q.bx, q.by, q.bz]]).filter(([a, b, c]) => Math.hypot(a - x, c - z) < r && Math.abs(b - y) < 1)[0], d = Math.hypot(l[0] - x, l[2] - z); return [x + ((l[0] - x) / d) * r * k, y, z + ((l[2] - z) / d) * r * k]; };
    const isle = (i) => land(ISLES, i, RIM - 0.1), peak = (i) => land(PEAKS, i, 0.72), pond = (i) => { const [x, y, z, w] = POOLS[i]; return [x, y, z + w * 0.66]; }, townA = [-102, 26, -66], townC = [-107, 50, -160], court = [0, 26, -57];
    const list = {
      'over the lake from pavilion to pavilion': [[-31, 1.85, 36.6], pond(0), pond(2), pond(0), pond(1), [-39, 1.85, 9.6]],
      'covered ways of the court to both towns': [townA, court, [103, 26, -60]],
      'town to its near peak and the isle beyond': [townA, peak(0), isle(8), peak(0), townA], 'upper town to its peak and the isle beyond': [townC, peak(1), isle(6), peak(1), townC], 'roofed stairway to the high peak and its isle': [townC, at('peak'), isle(0), at('peak'), townC],
      'from the front palace up to both twins and through their halls': [[0, 29, -145], [0, 40, -172.6], [-53, 43, -183], [-53, 43, -206], [-53, 43, -227], [0, 43, -227], [53, 43, -227], [53, 43, -206], [53, 43, -183], [0, 40, -172.6], [0, 29, -145]],
      'gallery of the twin on the right': [[53, 43, -206], [53, 52, -194.4], [53, 43, -206]], 'hall between the twins and the garden behind': [[0, 40, -172.6], [0, 43, -192], [2.8, 43, -195], [0, 43, -200], [0, 40, -238], [-40, 40, -240], [74, 40, -240], [0, 40, -172.6]],
      'left arm to its guest house, the town and the isle': [[-53, 43, -183], [-98, 43, -188], [-112, 43, -192], townC, [-112, 43, -192], isle(1), [-112, 43, -198], [-98, 43, -227]], 'right arm to its guest house, Nandana and the isle': [[53, 43, -183], [98, 43, -188], [112, 43, -192], [126, 51, -160], [112, 43, -192], isle(3), [138, 51, -160]],
      'garden below the raised court': [[46, 26, -106], [45, 26, -151], [0, 26, -161.6], [-45, 26, -151], [-46, 26, -106]],
      'gate down to the first heaven': [[0, 1.4, 69.5], at('downgate'), [0, 1.4, 69.5]], 'skyway behind the palaces': [[0, 40, -240], isle(2), at('skyway'), isle(1), isle(2), [0, 40, -240]],
      'isles in the distance': [isle(3), isle(4), isle(3)], 'pavilion with the gate to Yama': [isle(4), at('yamagate'), [YF.out(0, -5)[0], 64, YF.out(0, -5)[1]], [YF.out(0, -14)[0], 62, YF.out(0, -14)[1]], at('yamagate'), isle(3)], 'isles behind the twins': [isle(2), isle(5), isle(9), isle(5), isle(10), isle(5), isle(2)], 'isle beside Nandana': [[122, 26, -56], isle(7), [122, 26, -56]],
    };
    return Object.fromEntries(Object.entries(list).filter(() => !only || only === 'sky').map(([k, stops]) => [k, [stops[0], way(stops)]])); })(),
};
let failed = 0;
for (const [name, [from, pts]] of Object.entries(routes)) { if (from) { const [x, , z] = from.length === 3 && from[2] === 0 && H === 1 ? [from[0], 0, from[1]] : from; let q = from[1]; if (H === 1 && from[2] === 0) q = Math.max(...Array.from({ length: 60 }, (_, k) => ground(x, z, k, 0.5, 1) ?? -1)); me.teleport(x, q, z, 0, 0); } else if (name.startsWith('lake')) me.reset(); const e = pts.gap ? [pts.gap] : walk(pts); if (e.length) failed++; console.log(e.length ? 'FAIL' : 'ok  ', name, e.length ? '\n     ' + e.join('\n     ') : ''); }

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, cells = new Set(), trap = []; let out = 0, steps = 0;
for (const p of only && only !== 'roam' ? [] : PLACES) {
  me.teleport(...p.at, 0, 0); if (Math.abs(me.y - p.at[1]) > 0.4) { failed++; console.log('FAIL place height', p.id, me.y); }
  for (let i = 0; i < 90; i++) {
    me.keys.clear(); me.keys.add('KeyW'); if (rnd() < 0.7) me.keys.add('ShiftLeft'); if (rnd() < 0.35) me.keys.add('Space'); me.yaw = me.tyaw = me.yaw + (rnd() - 0.5) * 3;
    for (let k = 20 + rnd() * 70; k > 0; k--) { me.update(1 / 30); steps++; } cells.add(Math.round(me.p.x / 5) + ',' + Math.round(me.p.z / 5));
    if (!Number.isFinite(me.p.x + me.p.z + me.y) || me.y < (H === 3 ? 3.0 : H === 4 ? 3.2 : H === 6 ? 7.2 : H === 5 ? 3.2 : V ? 3.5 : S ? 3.5 : H === 1 ? 15.5 : 0.9) || (H === 3 ? Math.abs(me.p.x) > 397 || me.p.z > 384 || me.p.z < -370 : H === 4 ? Math.abs(me.p.x) > 299 || me.p.z > 229 || me.p.z < -287 : H === 6 ? Math.abs(me.p.x) > PLATX || me.p.z > 819 || me.p.z < -224 : H === 5 ? me.p.x > 163 || me.p.x < -172 || me.p.z > 229 || me.p.z < -110 : V ? me.p.x > 126 || me.p.x < -222 || me.p.z > 257 || me.p.z < -171 : S ? Math.abs(me.p.x) > 170 || me.p.z > 201 || me.p.z < -195 : H === 1 ? Math.abs(me.p.x) > 300 || me.p.z > 187 || me.p.z < -290 : me.p.x > 249 || me.p.x < -293 || me.p.z > 88 || me.p.z < -414)) out++;
    if (i % 20 === 0) { const x = me.p.x, z = me.p.z; let far = 0; for (let q = 0; q < 8; q++) { me.p.x = x; me.p.z = z; me.vx = me.vz = 0; me.keys.clear(); me.keys.add('KeyW'); me.yaw = me.tyaw = (q / 8) * 6.283; for (let k = 0; k < 30; k++) me.update(1 / 30); far = Math.max(far, Math.hypot(me.p.x - x, me.p.z - z)); } if (far < 0.6) trap.push([x.toFixed(1), z.toFixed(1), 'height ' + me.y.toFixed(0)]); }
  }
}
if (out || trap.length) failed++;
console.log(out ? 'FAIL' : 'ok  ', `random walk: ${steps} steps, ${cells.size} areas visited, ${out} escapes`); console.log(trap.length ? 'FAIL' : 'ok  ', `trapped spots: ${trap.length}`, trap.slice(0, 6).join(' | '));
console.log(`${solids.length} solid objects`); await vite.close(); process.exit(failed ? 1 : 0);
