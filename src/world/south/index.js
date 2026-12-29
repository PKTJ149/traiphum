// City of the South, opened by pressing the crimson city in the overview of the first heaven.
import * as THREE from 'three';
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { SKIN } from '../h1/skins.js';
import { gandhabba } from '../h1/figures.js';
import { MAP, FALLS, FOAM, PLACES, AREAS, areaAt, ISLE, HILLS, FAR, KING, MERU, PAL, T2, CAUSE, COURT } from './layout.js';
import { southSkins } from './skins.js';
import { terrace, causeway, lake } from './front.js';
import { court, fountain } from './court.js';
import { hillside, gateTerrace, palace } from './gate.js';
import { ways, eastSide, westSide, farHills } from './isles.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const red = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(SKIN.red, () => fn(B, rng(id.length * 97 + id.charCodeAt(0)))); };
export default {
  n: 'south', home: 1, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'terrace', restart: 'Back to the lotus terrace', all: 'You have seen every corner of the City of the South.',
  materials: southSkins, sky: { ...DAY, cover: 0.10, dark: [0.52, 0.58, 0.80], light: [0.88, 0.92, 1.06], base: [0.80, 0.84, 0.95] }, sunAt: [-0.62, 0.56, -0.55], envK: 0.78, fog: { a: [0.62, 0.72, 0.93], b: [1.0, 0.86, 0.68], k: 0.6, max: 0.34 },
  steps: [['Paving the lotus terrace', red('front', (c, R) => { terrace(c, R); })], ['Leading out the elephants', red('bridge', (c, R) => { causeway(c, R); lake(c, R); })], ['Opening the lotus fountain', red('court', (c, R) => { court(c, R); fountain(c); })], ['Raising the ruby gate', red('gate', (c, R) => { hillside(c, R); gateTerrace(c, R); })], ['Building the palace', red('palace', palace)], ['Planting the eastern isles', red('east', (c, R) => { ways(c); eastSide(c, R); })], ['Planting the western isles', red('west', westSide)], ['Calling the king', red('far', farHills)]],
  falls: FALLS, isles: [...HILLS.map(([x, y, z, r]) => [x, y, z, r]), ...FAR], lake: { foam: FOAM, x: 0, z: -20, r: 470, box: [[-150, -0.2, -60], [150, 0.2, 180]], top: 46, sky: [0.42, 0.58, 0.82] },
  sun: { dir: [-0.56, 0.68, 0.42], mid: [0, 20, 0], half: [260, 250], dist: 420, color: 0xffe6bc, power: 3.5, follow: { step: 24, half: [72, 72] } }, hemi: [0xb8ccff, 0xecd4b8, 0.58],
  lamps: [[0, T2.y + 16, PAL.zf - 18, 300, 64, 0xffa860], [0, COURT.y + 11, 3, 120, 34, 0xffd090], [ISLE.rb.x, ISLE.rb.y + 5, ISLE.rb.z, 70, 22, 0xffb870]],
  noShadow: /^(far|lotus|sinlay)\|/, inside: /^palin\|/, noMirror: /^(folk|lotus|sinlay|naga)\||\|(blade|pearlBead)/, mirrorFar: 150, lowFloor: 3,
  flyer: gandhabba, fly: [[-44, 34, 90, 16, 0.10, 0.5, 2.4], [46, 38, 70, 16, -0.10, 2.4, 2.4], [0, 66, -20, 40, 0.06, 1, 3], [-90, 58, -40, 26, 0.1, 3, 2.8], [96, 60, -50, 26, -0.09, 5, 2.8]],
  district(c, name) { const z = name.split('|')[0]; if (z === 'far') return z; return `${Math.round(c.x / 74)},${Math.round(c.z / 74)}`; },
  shafts: [], hall: (p) => Math.abs(p.x) < 30 && p.z < PAL.zf && p.z > PAL.zb && p.y > T2.y - 1, lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 20, -30], up: 0.6, down: 0.2, near: 0.45, nearSide: 1.12, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(a * 8, 88, 262); cam.lookAt(a * 3, 10, 10); return 52; },
  clouds(add, R) {
    for (let k = 0; k < 46; k++) { const a = (k / 46) * 6.283 + R() * 0.1, r = 420 + R() * 80; add(Math.cos(a) * r, 10 + R() * 26, -60 + Math.sin(a) * r, 84 + R() * 56, 0.85, 1); }
    for (const [x, y, z, r] of HILLS) for (let k = 0; k < 7; k++) { const a = R() * 6.283; add(x + Math.cos(a) * r * 1.35, 3 + R() * y * 0.55, z + Math.sin(a) * r * 1.35, 16 + R() * 14, 0.7, 0.6); }
    for (const [x, y, z, r] of FAR) for (let k = 0; k < 4; k++) add(x + (R() - 0.5) * r * 2.4, y - r * (0.7 + R() * 0.8), z + r * R(), r * (1.4 + R() * 0.7), 0.7, 1);
    for (let k = 0; k < 34; k++) { const a = (k / 34) * 6.283; add(KING.x + Math.cos(a) * (58 + R() * 10), KING.y - 8 + R() * 10, KING.z + Math.sin(a) * (46 + R() * 8), 26 + R() * 14, 0.95, 0.3); if (k % 2) add(KING.x + (R() - 0.5) * 110, KING.y - 34 + R() * 14, KING.z + 30 + R() * 20, 44 + R() * 16, 0.95, 0.3); }
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283; add(MERU.x + Math.cos(a) * (104 + R() * 20), 8 + R() * 34, MERU.z + Math.sin(a) * (104 + R() * 20), 44 + R() * 26, 0.9, 0.5); if (k % 4 === 0) add(MERU.x + Math.cos(a) * 60, 78 + R() * 40, MERU.z + 40, 20 + R() * 12, 0.45, 0.6); }
    for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1; add(s * (170 + R() * 90), 2 + R() * 9, 150 - R() * 330, 22 + R() * 18, 0.75, 0.8); }
    for (let k = 0; k < 18; k++) { const s = k % 2 ? 1 : -1; add(s * (70 + R() * 70), 4 + R() * 7, -190 - R() * 60, 26 + R() * 16, 0.8, 0.7); }
  },
};
