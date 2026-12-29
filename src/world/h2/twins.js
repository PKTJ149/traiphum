// The twin palace of Tavatimsa: behind the front building the ground rises one level, and on it stand two more buildings of exactly the same form, joined by a hall of four gables.
// They are drawn with the code of the front building, in its measures, and then moved into place (TWIN in layout.js). Only the ground around them is made here.
import { box, loft, rectPoly, circlePoly } from '../../core/geo.js';
import { shifted, repeat, solidCount } from '../../core/map.js';
import { rng, lerp } from '../../core/util.js';
import { TWIN, Y, FALLS, grown, nearLink, post, wall } from '../layout.js';
import { buildPalace, lotusLamp, urn, decal } from '../palace.js';
import { house, walkway, solidHouse } from '../guest.js';
import { plinth, rail, stairs, windowBay } from '../thai.js';
import { cliff, bed } from '../grounds.js';
import { deck, arcadeWall } from '../town.js';
import { openRail } from './rails.js';
import * as F from '../figures.js';

const { X, dy, dz, court, end, back, hub, hubZ, poly } = TWIN, P = Y.palace, G = Y.t3, SIDES = [-1, 1];
const local = (c, fn) => shifted(0, dy, dz, () => c.at(0, dy, dz, 0, 1, fn));

export function twins(c) {
  c.tag = 'twin'; // keeps these meshes apart from those of the front building, see noMirror in h2.js
  buildings(c); local(c, () => { terrace(c); hubs(c); court_(c); }); ground(c);
  c.tag = '';
}

// Two complete buildings: porch, great hall, gallery, wings, roofs and spire. The second is a copy of the first
function buildings(c) {
  const had = c.mark(), n = solidCount();
  shifted(-X, dy, dz, () => c.at(-X, dy, dz, 0, 1, () => {
    buildPalace(c, true);
    c.zone = 'pal'; c.at(0, G, -57, 0, 1, () => stairs(c, 9.4, 3, 5.9, { lamp: 1 })); for (const s of SIDES) wall(s > 0 ? 4.6 : -5.7, s > 0 ? 5.7 : -4.6, -63.4, -56.6, G, P + 1);
    // two white elephants with three heads guard the stair, as in front of the first building
    c.zone = 'terr'; for (const s of SIDES) {
      c.at(s * 16.4, G, -60.1, 0, 1, () => c.add('gold', loft(rectPoly(8.9, 5.7), [[0.2, 0], [0.2, 0.3], [0, 0.5], [0, 1.0], [0.25, 1.2], [0.25, 1.45]], { mode: 'offset', top: true }))); c.at(s * 16.4, G + 1.45, -60.1, -s * 1.2, 3.2, () => F.elephant(c)); wall(s * 16.4 - 4.65, s * 16.4 + 4.65, -63.1, -57.05, G - 1, G + 9);
      lotusLamp(c, s * 7.6, G, -55.4, 1.1); post(s * 7.6, -55.4, 0.7, G, G + 3); urn(c, s * 9.8, G, -56.2, 1.15); post(s * 9.8, -56.2, 0.85, G, G + 3);
    }
    decal(c, 'medal', 0, G + 0.014, -52.4, 6.4, 6.4);
  }));
  c.again(had, 2 * X); repeat(n, 2 * X);
}

// The platform that carries both buildings, with its stairs and railings
function terrace(c) {
  const mid = (-63.4 + back) / 2; c.zone = 'pal'; c.at(0, G, mid, 0, 1, () => plinth(c, 2 * end, -63.4 - back, 3, 'marble')); wall(-end - 0.8, end + 0.8, back - 0.6, -63.4, G - 1, P);
  c.at(0, G, -57, 0, 1, () => stairs(c, 6.2, 3, 5.9, { lamp: 1 })); c.at(0, G, back - 5.9, Math.PI, 1, () => stairs(c, 8.2, 3, 5.9, { lamp: 1 }));
  for (const s of SIDES) { wall(s > 0 ? 3.1 : -4.1, s > 0 ? 4.1 : -3.1, -63.4, -56.6, G, P + 1); wall(s > 0 ? 4.1 : -5.1, s > 0 ? 5.1 : -4.1, back - 6.4, back + 0.4, G, P + 1); }
  for (const s of SIDES) {
    rail(c, s * 4.2, P, -63.8, s * (X - 5.7), P, -63.8, { lamp: 3 }); rail(c, s * (X + 5.7), P, -63.8, s * end, P, -63.8, { lamp: 3 });
    rail(c, s * end, P, -63.8, s * end, P, hubZ + 2.3, { lamp: 3, ends: [0, 1] }); rail(c, s * end, P, hubZ - 2.3, s * end, P, back + 0.2, { lamp: 3 }); rail(c, s * 5.2, P, back + 0.2, s * end, P, back + 0.2, { lamp: 3, ends: [1, 0] });
    // lamps, vases and small beds on the terrace behind the arms
    for (const x of [X - 32, X + 32]) { lotusLamp(c, s * x, P, -109.4, 1.1); post(s * x, -109.4, 0.7, P, P + 3); } for (const x of [8.6, X - 10, X + 10]) { urn(c, s * x, P, -109.6, 1.15); post(s * x, -109.6, 0.85, P, P + 3); }
    for (const x of [X - 22, X + 22, X]) decal(c, 'medal', s * x, P + 0.014, -108.6, 4.4, 4.4);
  }
  decal(c, 'medal', 0, P + 0.014, -97, 11, 11); decal(c, 'medal', 0, P + 0.014, -65.6, 3.6, 3.6); for (const s of SIDES) { c.at(s * 8.4, P, -97, 0, 1, () => lotusLamp(c, 0, 0, 0, 1.2)); post(s * 8.4, -97, 0.8, P, P + 3); }
  for (const s of SIDES) { decal(c, 'strip', s * 24, P + 0.012, -109.6, 28, 1.4, 0, [10, 1]); decal(c, 'strip', s * 77, P + 0.012, -109.6, 34, 1.4, 0, [12, 1]); }
}

// The hall of four gables that joins both buildings, and a guest house at the end of each outer arm. The ways to the vimanas round about begin there
function hubs(c) {
  c.zone = 'pal'; c.at(0, P, hubZ, 0, 1, () => house(c)); solidHouse(0, hubZ);
  for (const s of SIDES) for (const z of [-74.6, -79.4]) c.at(s * (X - 43.25), P + 0.8, z, s * -Math.PI / 2, 1, () => windowBay(c, 2.2, 6.4));
  const h = X + hub, x0 = X + 43.2, a = X + 46.8, b = h - 8.6, n = Math.max(1, Math.round((b - a) / 3)), cols = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
  for (const s of SIDES) {
    c.at(0, 0, 0, 0, [s, 1, 1], () => {
      c.at(h, G, hubZ, 0, 1, () => plinth(c, 17.2, 17.2, 3, 'marble'));
      c.at(h, P, hubZ, 0, 1, () => { house(c); for (const f of SIDES) for (const [p, q] of [[-8.3, -2.6], [2.6, 8.3]]) rail(c, p, 0, f * 8.3, q, 0, f * 8.3, { lamp: 2 }); for (const [p, q] of [[-8.3, -2.2], [2.2, 8.3]]) rail(c, -8.3, 0, p, -8.3, 0, q, { lamp: 2, ends: p < 0 ? [0, 1] : [1, 0] }); rail(c, 8.3, 0, -8.3, 8.3, 0, 8.3, { lamp: 2, ends: [0, 0] }); });
      c.at(0, P, hubZ, 0, 1, () => { c.wear({ tile: 'yamaGlass' }, () => walkway(c, x0, h - 6.0, cols, false)); c.at(x0 + 0.05, 0.1, 0, Math.PI / 2, 1, () => windowBay(c, 2.7, 6.2)); });
    });
    solidHouse(s * h, hubZ); wall(s * h - 9.3, s * h + 9.3, hubZ - 9.3, hubZ + 9.3, G - 1, P); wall(s > 0 ? end : -h + 9, s > 0 ? h - 9 : -end, hubZ - 2.5, hubZ + 2.5, P - 0.9, P);
    for (const q of cols) for (const k of SIDES) post(s * q, hubZ + k * 2.15, 0.42, G - 1, P + 6);
  }
}

// What stands on the raised court: beds with blossom, lamps along the promenade, figures on their way to the halls
function court_(c) {
  const R = rng(5252); c.zone = 'terr';
  for (const s of SIDES) { const B = (x0, x1, z0, z1, n, o) => bed(c, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, z0, z1, G, R, n, o);
    B(6.2, 14.4, -62.2, -58.4, 3, { tall: 0 }); B(X + 24, X + 38, -61.8, -57.4, 5, { tall: 0 }); B(X + 16, X + 34, -121.6, -117.2, 5); B(X - 34, X - 12, -121.6, -117.2, 6); B(2 * X - 2, 2 * X + 6, -67.4 , -64.6, 3, { tall: 0 });
    for (const x of [X, X + 26]) { lotusLamp(c, s * x, G, -49.4, 1.2); post(s * x, -49.4, 0.8, G, G + 3); } urn(c, s * 34, G, -49.2, 1.3); post(s * 34, -49.2, 0.95, G, G + 3);
    decal(c, 'strip', s * X, G + 0.012, -53.4, 24, 1.5, 0, [8, 1]); }
  decal(c, 'medal', 0, G + 0.014, -53.4, 7, 7); decal(c, 'medal', 0, G + 0.014, -122.4, 6, 6);
  c.zone = 'folk'; for (const [x, z, r, m] of [[-X + 3.4, -53.6, 0.4, 0], [-X + 4.4, -53.9, 0.1, 1], [X - 3.6, -53.2, -0.4, 2], [5.4, -56.2, 0.2, 1], [X + 21, -52, -0.6, 0], [-X - 20, -52.4, 0.6, 2], [-3.4, -121, 2.8, 0]]) { c.at(x, G, z, r, 1, () => F.standing(c, ['silk', 'silkRose', 'silkBlue'][m])); post(x, z, 0.32, G, G + 2); }
}

// The raised ground itself: paving, railing, the lit arcade above the garden behind the front building, and rock all round
function ground(c) {
  c.zone = 'terr'; deck(c, { poly, y: court }, 'floor'); arcadeWall(c, -47.6, -5.4, -164.5, Y.t3, court); arcadeWall(c, 5.4, 47.6, -164.5, Y.t3, court); wall(-48, 48, -170, -164.9, Y.t3 - 1, court - 0.6);
  c.add('column', box(10.8, court - Y.t3 - 0.6, 0.5), 0, Y.t3, -164.7);
  for (const s of SIDES) { const path = [[48, -165], [79, -166.2], [91, -182.2], [127, -182.2], [127, -206], [104, -210], [101, -237], [84, -247]].map(([x, z]) => [s * x, z]); cliff(c, s > 0 ? path : path.reverse(), -8, court - 1.2, s > 0 ? 91 : 92, { bulge: 2.4, flare: 0.3 }); }
  cliff(c, [[84, -247], [0, -248], [-84, -247]], -8, court - 1.2, 93, { bulge: 2.6, flare: 0.35 });
  const L = grown(poly, -0.85), wet = FALLS.filter((f) => !f.bare && Math.abs(f.steps[0][0] - court) < 0.4 && f.z < -160); // the railing opens where a way or water passes
  for (let k = 0; k < L.length; k++) { const [ax, az] = L[k], [bx, bz] = L[(k + 1) % L.length], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6)), at = (q) => [lerp(ax, bx, q / n), lerp(az, bz, q / n)], ok = (q) => { const [x, z] = at(q); return !nearLink(x, z, court) && !wet.some((f) => Math.hypot(f.x - x, f.z - z) < f.w / 2 + 0.9); };
    for (let q = 0; q < n; ) { if (!ok(q) || !ok(q + 1)) { q++; continue; } let e = q + 1; while (e < n && ok(e + 1)) e++; const a = at(q), b = at(e); if (e - q > 1 || n < 3) rail(c, a[0], court, a[1], b[0], court, b[1], { lamp: 3, gap: 3.4 }); q = e; } }
  // the landing of the grand stairway rests on a marble pier with an arch on each side
  c.at(0, 0, -157.4, 0, 1, () => { c.add('column', loft(rectPoly(5.6, 3.4), [[0.4, Y.t3], [0.4, Y.t3 + 0.5], [0, Y.t3 + 0.9], [0, 32], [0.3, 32.6]], { mode: 'offset', top: true })); c.add('goldPlain', loft(rectPoly(5.6, 3.4), [[0.02, 30.6], [0.08, 30.7], [0.02, 30.8]], { mode: 'offset' })); }); wall(-3.1, 3.1, -159.4, -155.4, Y.t3 - 1, 33);
  // the garden in the shade of the wall
  c.zone = 'terr'; const R = rng(77); for (const s of SIDES) { bed(c, s > 0 ? 9 : -25, s > 0 ? 25 : -9, -162.4, -158.6, Y.t3, R, 6, { tall: 0 }); bed(c, s > 0 ? 29 : -44, s > 0 ? 44 : -29, -162.4, -158.6, Y.t3, R, 6); }
}
