// City of the West, opened by pressing the white city in the overview of the first heaven.
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { lightPillar } from '../light.js';
import { gandhabba } from '../h1/figures.js';
import { MAP, FALLS, FOAM, PLACES, AREAS, areaAt, ISLE, FAR, KINGS, MERU, PAL, P2, COURT, SHELVES, BASE, ledge, pal, loc, SIL, inSilver } from './layout.js';
import { westSkins, MOON } from './skins.js';
import { forecourt, causeway, plaza } from './front.js';
import { archCourt, promenade, lake } from './water.js';
import { hillside, palace } from './palace.js';
import { silverCourt, silverPalace, coveredWays } from './silver.js';
import { ways, islands, terraces, shelves, horizon } from './town.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const white = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(MOON, () => fn(B, rng(id.length * 89 + id.charCodeAt(1)))); };
const hallIn = pal(0, 4);
export default {
  n: 'west', home: 1, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'fore', restart: 'Back to the silver forecourt', all: 'You have seen every corner of the City of the West.',
  materials: westSkins, sky: { ...DAY, cover: 0.27, dark: [0.58, 0.64, 0.84], light: [0.96, 0.98, 1.08], base: [0.84, 0.88, 0.97] }, sunAt: [-0.62, 0.56, -0.55], envK: 0.8, fog: { a: [0.68, 0.78, 0.95], b: [0.98, 0.96, 0.97], k: 0.62, max: 0.28 },
  steps: [['Paving the silver forecourt', white('front', forecourt)], ['Laying the lotus causeway', white('cause', (c, R) => { causeway(c, R); plaza(c, R); })], ['Raising the crystal arch', white('arch', (c, R) => { archCourt(c, R); promenade(c, R); })], ['Building the palace', white('palace', (c, R) => { hillside(c, R); palace(c, R); })], ['Raising the silver palace', white('silver', (c, R) => { silverCourt(c, R); silverPalace(c, R); coveredWays(c); })], ['Planting the lake gardens', white('isles', (c, R) => { ways(c); islands(c, R); lake(c, R); })], ['Opening the waterfalls', white('town', terraces)], ['Building the hill town', white('hills', shelves)], ['Calling the kings', white('far', horizon)]],
  falls: FALLS, isles: FAR, lake: { foam: FOAM, x: 0, z: 10, r: 480, box: [[-190, -0.2, -62], [190, 0.2, 230]], top: 46, sky: [0.36, 0.70, 0.78], deep: [[0.035, 0.26, 0.32], [0.07, 0.43, 0.47]], clear: 0.16 },
  sun: { dir: [-0.30, 0.68, 0.62], mid: [0, 20, 20], half: [280, 270], dist: 440, color: 0xfbfaff, power: 3.3, follow: { step: 24, half: [72, 72] } }, hemi: [0xeef2ff, 0xeceef6, 0.9],
  lamps: [[hallIn[0], P2.y + 16, hallIn[1], 300, 64, 0xeef3ff], [0, COURT.y + 11, COURT.z + 3, 90, 30, 0xeef3ff], [ISLE.rb.x, ISLE.rb.y + 5, ISLE.rb.z, 60, 22, 0xeef3ff], [SIL.x, SIL.y1 + 7, SIL.z - 18, 120, 40, 0xeef3ff], [SIL.x, SIL.y2 + 12, SIL.z - 24, 180, 46, 0xeef3ff]],
  noShadow: /^(far|lotus|winlay)\|/, inside: /^palin\|/, noMirror: /^(folk|lotus|winlay)\||\|(blade|pearlBead)/, mirrorFar: 150, lowFloor: 3,
  flyer: (B) => B.wear(MOON, () => gandhabba(B)), fly: [[-44, 34, 110, 16, 0.10, 0.5, 2.4], [40, 38, 90, 16, -0.10, 2.4, 2.4], [0, 66, 0, 40, 0.06, 1, 3], [-100, 62, 20, 26, 0.1, 3, 2.8], [96, 56, -20, 26, -0.09, 5, 2.8]],
  district(c, name) { const z = name.split('|')[0]; if (z === 'far') return `far${Math.round(c.x / 190)},${Math.round(c.z / 190)}`; return `${Math.round(c.x / 74)},${Math.round(c.z / 74)}`; },
  shafts: [], hall: (p) => { const [u, v] = loc(p.x, p.z); return (Math.abs(u) < 30 && v < PAL.zf && v > PAL.zb && p.y > P2.y - 1) || inSilver(p.x, p.y, p.z); }, lakeSeen: () => true, soft: () => false,
  orbit: { c: [-12, 18, 30], up: 0.6, down: 0.2, near: 0.45, nearSide: 1.12, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(18 + a * 10, 62, 232); cam.lookAt(-20 + a * 3, 12, 20); return 56; },
  effects(o) { lightPillar(o, MERU.x, MERU.y + 176, MERU.z, 1.5, [0.80, 0.90, 1.05]); },
  clouds(add, R) {
    for (let k = 0; k < 50; k++) { const a = (k / 50) * 6.283 + R() * 0.1, r = 430 + R() * 80; add(Math.cos(a) * r, 10 + R() * 26, -30 + Math.sin(a) * r, 84 + R() * 56, 0.85, 1); }
    for (const s of SHELVES) { for (let k = 0; k < 4; k++) { const [x, z] = ledge(s, -1.05 + R() * 2.1, -46 - R() * 30); add(x, s[3] + 2 + R() * 9, z, 20 + R() * 16, 0.6, 0.7); } const n = Math.round(s[1] * s[2] / 5); for (let k = 0; k < n; k++) { const [x, z] = ledge(s, -1.06 + (2.12 * (k + R())) / n, 8 + R() * 8); add(x, BASE(s) + (s[2] < 200 ? 9 : 5) + R() * 6, z, 15 + R() * 11, 0.8, 0.8); } }
    for (const [x, y, z, r] of FAR) for (let k = 0; k < 4; k++) add(x + (R() - 0.5) * r * 2.4, y - r * (0.7 + R() * 0.8), z + r * R(), r * (1.4 + R() * 0.7), 0.7, 1);
    for (const [, x, y, z] of KINGS) for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.283; add(x + Math.cos(a) * (54 + R() * 10), y - 8 + R() * 10, z + Math.sin(a) * (44 + R() * 8), 26 + R() * 14, 0.95, 0.3); if (k % 2) add(x + (R() - 0.5) * 100, y - 34 + R() * 14, z + 28 + R() * 20, 44 + R() * 16, 0.95, 0.3); }
    for (let k = 0; k < 20; k++) { const a = -2.9 + k * 0.145 + (k % 3) * 0.04, r = 470, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 96 + (k * 37 % 100), q = 30 + R() * 22; for (let i = 0; i < 6; i++) add(x + (i - 2.5) * q * 0.75 * Math.sin(-a), y + (i % 2 ? 0.45 : 0) * q * R() + (i > 0 && i < 5 ? q * 0.3 : 0), z, q * (0.75 + R() * 0.5), 0.8, 0.9); } // tall white clouds round the horizon
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283; add(MERU.x + Math.cos(a) * (104 + R() * 20), 40 + R() * 34, MERU.z + Math.sin(a) * (104 + R() * 20), 44 + R() * 26, 0.9, 0.5); if (k % 4 === 0) add(MERU.x + Math.cos(a) * 60, 110 + R() * 40, MERU.z + 40, 20 + R() * 12, 0.45, 0.6); }
    for (let k = 0; k < 36; k++) { const s = k % 2 ? 1 : -1; add(s * (210 + R() * 90), 2 + R() * 9, 210 - R() * 330, 22 + R() * 18, 0.75, 0.8); }
    for (let k = 0; k < 14; k++) add((k - 7) * 34 + R() * 12, 2 + R() * 6, 296 + R() * 30, 30 + R() * 16, 0.8, 0.9);
  },
};
