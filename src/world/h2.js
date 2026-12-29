// Heaven 2, Tavatimsa: everything the engine needs to know about this world, in one place.
import { DAY } from '../art/sky.js';
import { buildPalace } from './palace.js';
import { buildGrounds } from './grounds.js';
import { streams } from './h2/water.js';
import { nandana } from './h2/nandana.js';
import { woods } from './h2/woods.js';
import { ways, isles } from './h2/ways.js';
import { twins } from './h2/twins.js';
import { gardenSkins } from './h2/skins.js';
import { foamOf } from './water.js';
import { MAP, Y, SHR, FALLS, ISLES, TWIN, gardenD } from './layout.js';
import { PLACES, AREAS, areaAt } from '../game/places.js';

const FOAM = foamOf(FALLS.filter((f) => !f.hill && !f.hang)), LANDING = FOAM.filter(([, , , y]) => y < 0.5);
const inHall = (x, y, z) => y > 29.5 && z < -60 && z > -112 && Math.abs(x) < 26;
export default {
  n: 2, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'lake', pace: 1.2, restart: 'Back to the lake', all: 'You have found every place in the palace.',
  sky: DAY, sunAt: [-0.70, 0.50, -0.55], envK: 0.72,
  materials: gardenSkins,
  steps: [['Raising the palace', (c) => buildPalace(c)], ['Planting the gardens', buildGrounds], ['Raising the twin palace', twins], ['Raising the isle of Nandana', nandana], ['Letting the streams wander', streams], ['Roofing the bridges with glass', ways], ['Setting the isles in the sky', isles], ['Planting the great trees', woods]],
  falls: FALLS, curtain: true, lake: { foam: LANDING, x: 0, z: 40, r: 150, box: [[-60, -0.2, 0], [60, 0.2, 110]], top: 24 },
  sun: { dir: [-0.60, 0.66, 0.40], mid: [16, 14, -62], half: [200, 150], follow: { step: 30, half: [120, 110] }, color: 0xffe2b4, power: 3.5 }, hemi: [0xb4c8ff, 0xeccfae, 0.5],
  lamps: [[0, Y.palace + 15.5, -88, 170, 46], [0, SHR + 4.2, -128.0, 34, 20], [74, Y.hall + 6, -9, 130, 30], ...[-1, 1].map((s) => [s * TWIN.X, TWIN.floor + 15.5, -88 + TWIN.dz, 170, 46])],
  noShadow: /^(lakedeco|hallfloor|halldeco|far|hill|fargrove|skyway|isle)\||^(way|town|nandana)\|(goldPlain|lamp)/, inside: /^(hall|halldeco|poollotus|shrine)\|/, noMirror: /#twin|^(folk|garden\|grass)|^way\|(goldPlain|lamp)|^(grove|terr)\|rock|^(grove|town|nandana|far)\|(bark|ivory|enamel)|^(hill|fargrove|perch|skyway|isle|nandana|nanbridge|nanbed|vine|brook|ridge|yamagate)\|/, farLeaves: 0.36, coarse: /^(far|fargrove|hill|perch|skyway|isle)\|/, rough: [[/\|rock|\|barkOak/, [0.3, 0.9]]],
  fly: [[34, 48, 0, 26, 0.11, 0, 3.0], [-34, 46, -46, 30, -0.09, 2, 2.8], [10, 52, 6, 46, 0.07, 4, 2.6], [0, 74, -152, 30, 0.1, 1, 2.8], [-30, 41, -112, 26, -0.12, 5, 2.4]],
  shafts: [[0, 0, 0], [-TWIN.X, TWIN.dy, TWIN.dz], [TWIN.X, TWIN.dy, TWIN.dz]].flatMap(([x, y, d]) => [-84.4, -92.2, -100].flatMap((z) => [[x - 23, 48 + y, 29 + y, z + d, 24], [x - 23, 36.5 + y, 29 + y, z + d, 9]])),
  hall: (p) => inHall(p.x, p.y, p.z) || inHall(Math.abs(p.x) - TWIN.X, p.y - TWIN.dy, p.z - TWIN.dz), lakeSeen: (p) => p.z < -103 && p.z > -150, // inside the hall the lake is hidden, unless you stand by the rear arches
  soft: (x, y, z) => y < 4 && gardenD(x, z) > 0.8,
  orbit: { c: [0, 20, -62], up: 0.5, down: 0.05, near: 0.6, nearSide: 0.9, far: 1.15, lift: 0.42 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(32 + a * 10, 42 + Math.sin(t * 0.07) * 0.8, 128); cam.lookAt(19 + a * 2, 23, -70); return 60; },
  clouds(add, R) {
    // sea of cloud around the realm
    for (let k = 0; k < 52; k++) { const a = R() * 6.283, r = 118 + R() * 80; const x = Math.cos(a) * r, z = 25 + Math.sin(a) * r * 0.95; const town = (x < -70 || x > 84) && z < 0 ? 1 : 0; if (town) add(x + (x < 0 ? -34 : 34), -30 + R() * 8, z, 34 + R() * 26, 0.7, 1.4); else add(x, -13 + R() * 10, z, 34 + R() * 32, 0.75, 1.4); }
    for (let k = 0; k < 40; k++) { const s = R() < 0.5 ? -1 : 1; s > 0 ? (k % 3 ? (() => { const a = 0.02 - R() * 1.0, q = 148 + R() * 14; add(Math.cos(a) * q, -9 + R() * 4, 40 + Math.sin(a) * q, 15 + R() * 8, 0.8, 0.5); })() : add(80 + R() * 130, -44 + R() * 14, -10 - R() * 170, 28 + R() * 28, 0.6, 1.2)) : add(-150 - R() * 70, -32 + R() * 12, -30 - R() * 150, 24 + R() * 22, 0.6, 1.2); }
    for (let k = 0; k < 18; k++) add(-20 + R() * 150, -8 + R() * 18, -190 - R() * 110, 36 + R() * 36, 0.65, 1);
    ISLES.forEach(([x, y, z, r]) => { for (let k = 0; k < 4; k++) add(x + (R() - 0.5) * r * 2.4, y - r * (0.9 + R() * 0.9), z + r * (0.4 + R()), r * (1.2 + R() * 0.7), x < -100 ? 0.4 : 0.6, 1); });
    // low mist by the falls and drifting over the far water
    for (const [x, z, r, y] of FOAM) for (let k = 0; k < (y < 0 ? 3 : 1); k++) add(x + (R() - 0.5) * r * 1.8, Math.max(y, 0) + 0.5 + R() * 1.0, z + 0.4 + R() * 1.4, r * (0.9 + R() * 0.7), 0.36, 0.35);
    for (let k = 0; k < 8; k++) add(-60 - R() * 70, R() * 1.5, 2 - R() * 20, 8 + R() * 6, 0.28, 0.8);
    for (let k = 0; k < 10; k++) add(60 + R() * 46, 1 + R() * 5, 16 + R() * 26, 13 + R() * 10, 0.45, 0.8);
  },
};
