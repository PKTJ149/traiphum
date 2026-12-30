// Heaven 1, Catumaharajika: the realm of the Four Great Kings around Mount Meru.
import { lightPillar } from '../light.js';
import * as THREE from 'three';
import { DAY } from '../../art/sky.js';
import { cloudSea } from '../clouds.js';
import { MAP, FALLS, PLACES, AREAS, GOALS, areaAt, CITY, MERU, HEART, TOP, HUB, QUAY, SEA, at } from './layout.js';
import { buildCity } from './city.js';
import { THEMES } from './themes.js';
import { buildMeru } from './meru.js';
import { buildGrounds, FAR } from './grounds.js';
import { westSkins } from '../west/skins.js';
import redModel from './city-red.bin?url';
import pearlModel from './city-pearl.bin?url';
import { gandhabba } from './figures.js';

const plain = { gem: 'emerald', velvet: 'velvetRed', panel: 'goldBig', glass: 'crystal', shaft: 'column', wallStone: 'column' }, bare = (fn) => (B) => B.wear(plain, () => fn(B)); // colours outside the four cities
const city = (id) => (B) => buildCity(B, CITY[id], THEMES[id]);
const tagged = (id) => (B) => { B.tag = id; city(id)(B); B.tag = ''; };
const hallLamp = (id, col) => { const C = CITY[id], [x, z] = at(C, 0, -7); return [x, C.y + 8.4, z, 150, 40, col]; };
export default {
  n: 1, goals: GOALS, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'quay', restart: 'Back to the quay', all: 'You have met all four kings and stood on the summit of Meru.',
  materials: westSkins, models: { red: redModel, pearl: pearlModel }, // the full-size cities, made small, for the overview; the walkable city with the same tag takes its place once you are on foot
  sky: { ...DAY, cover: 0.06, dark: [0.52, 0.58, 0.80], light: [0.88, 0.92, 1.06], base: [0.80, 0.84, 0.95] }, sunAt: [-0.70, 0.50, -0.55], envK: 0.74, fog: { a: [0.60, 0.70, 0.93], b: [1.0, 0.84, 0.64], k: 0.62, max: 0.34 },
  steps: [['Raising Mount Meru', bare(buildMeru)], ['Building the crimson city', tagged('red')], ['Building the emerald city', city('emerald')], ['Building the pearl city', tagged('pearl')], ['Building the sapphire city', city('blue')], ['Opening the golden gate', bare(buildGrounds)]],
  falls: FALLS, isles: FAR, lake: { foam: [[0, -400, 1, 0]], x: 0, z: -60, r: 760, box: [[-1, -9, -1], [1, -8, 1]], top: -1, sky: [0.34, 0.50, 0.78] }, // the water far below is only seen through gaps in the clouds, so it needs no mirror
  sun: { dir: [-0.60, 0.66, 0.40], mid: [0, 20, -70], half: [300, 270], dist: 460, color: 0xffe2b4, power: 3.5, follow: { step: 24, half: [72, 72] } }, hemi: [0xb4c8ff, 0xeccfae, 0.55],
  lamps: [hallLamp('red', 0xffa050), hallLamp('emerald', 0xffd080), hallLamp('pearl', 0xeef3ff), hallLamp('blue', 0xffc890), [MERU.x, HEART.y + 5, MERU.z + HEART.r - 7, 130, 26, 0xffd9a0], [MERU.x, TOP.y + 7, MERU.z, 190, 34, 0xffd28a], [HUB.x, QUAY + 6, HUB.z, 90, 30, 0xffc070]],
  noShadow: /^(lakedeco|halo|far|lotus|sky)\|/, inside: /^(red|emerald|pearl|blue)(in|folk)\|/, noMirror: /^(folk|lotus)|\|(blade)|^(red|emerald|pearl|blue)land\||^sky/, mirrorFar: 70, lowFloor: 40,
  // lighter copies for the distance. fine: they start a little closer than elsewhere; rough: rock and bark lose nothing when simplified more
  titleFull: true /* the overview keeps the finer copies: the crowns of the kings are seen there */, farLeaves: 0.4, vast: [165, 1.2], fine: 0.6, mirrorLow: 55, mirrorKeep: /^(meru|merutop|gate|statue)\|/, // the marble floors show what is near, and far away only the mountain, the gates and the kings
  hill: { x: MERU.x, z: MERU.z, from: 105, steps: [[36, 106], [26, 118], [17, 160]] }, coarse: /^(far|fargrove|hill)\|/, rough: [[/\|rock\w+#/, [0.9, 2.3]], [/\|bark\w*#/, [0.4, 1.2]], [/^folk\|/, [0.09, 0.25]]],
  flyer: gandhabba, fly: [[-46, 40, 132, 14, 0.10, 0.5, 2.6], [50, 44, 128, 14, -0.10, 2.4, 2.6], [0, 128, -90, 84, 0.05, 1, 3.4], [-100, 78, -70, 30, 0.1, 3, 3.2], [104, 74, -60, 30, -0.09, 5, 3.2]],
  // districts that turn into a few simple objects when seen from far away: the front cities in quarters, everything else whole
  district(c, name) { const zone = name.split('|')[0]; if (zone === 'far' || zone === 'halo') return zone; if (/^meru/.test(zone)) return 'meru' + Math.floor((Math.atan2(c.x - MERU.x, c.z - MERU.z) / 6.2832 + 0.5) * 7.99) + (c.y > 95 ? 'up' : ''); /* the mountain in eight slices, so that its far side can be simple */ let best = null, bd = 1e9; for (const C of Object.values(CITY)) { const d = Math.hypot(c.x - C.x, c.z - C.z); if (d < bd) { bd = d; best = C; } } if (bd < 150 && !/^(bridge|gate|meru|quay|naga|grove$)/.test(zone)) return best.id + (best.f < 20 ? (c.x > best.x ? 'e' : 'w') + (c.z > best.z ? 's' : 'n') : ''); return c.z > 128 ? 'quay' : c.z > 0 ? 'hub' : 'meru'; },
  shafts: [], hall: () => false, lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 52, -40], up: 0.6, down: 0.08, near: 0.5, far: 1.15, lift: 0.34 },
  // the same view as the painting: over the quay, through the golden gate, to Mount Meru
  titleCam(cam, t, plain) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(a * 10, 92 + Math.sin(t * 0.07) * 0.8, 268); cam.lookAt(a * 3 - (cam.aspect > 1.3 && !plain ? 6 : 0), 72, 110); return 60; },
  clouds(add, R) {
    for (let k = 0; k < 46; k++) { const a = (k / 46) * 6.283 + R() * 0.1, r = 470 + R() * 90; add(Math.cos(a) * r, 8 + R() * 22, -60 + Math.sin(a) * r, 90 + R() * 60, 0.8, 1); } // soften the horizon
    for (const C of Object.values(CITY)) { // cloud banks round the foot of each city and under its king
      const P = C.edge; for (let k = 0; k < 30; k++) { const i = Math.floor(R() * P.length), [a, b] = P[i], [d, e] = P[(i + 1) % P.length], t = R(), L = Math.hypot(d - a, e - b), o = 8 + R() * 12, [x, z] = at(C, a + (d - a) * t - ((e - b) / L) * o, b + (e - b) * t + ((d - a) / L) * o); if ((Math.abs(x) < 22 && z > -20) || (z > 112 && Math.abs(x) < 100)) continue; add(x, SEA - 1 + R() * (C.f - SEA) * 0.42, z, 15 + R() * 14, 0.72, 0.6); }
      const kx = C.m * (C.f < 20 ? -38 : -62); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283 + R() * 0.15, [x, z] = at(C, kx + Math.cos(a) * (43 + R() * 6), -93 + Math.sin(a) * (30 + R() * 5)); add(x, C.y + 11 + R() * 5, z, 17 + R() * 9, 0.95, 0.25); if (k % 2) add(x, C.y - 7 + R() * 7, z, 27 + R() * 10, 0.95, 0.3); } // the kings sit on cloud
    }
    for (let k = 0; k < 44; k++) { const a = R() * 6.283, r = 126 + R() * 22; if (Math.cos(a) > 0.8) continue; add(MERU.x + Math.sin(a) * r, SEA + R() * 9, MERU.z + Math.cos(a) * r, 17 + R() * 15, 0.72, 0.6); } // clouds against the mountain
    for (let k = 0; k < 12; k++) { const a = 0.6 + R() * 5, r = 108 + R() * 16; add(MERU.x + Math.sin(a) * r, 34 + R() * 12, MERU.z + Math.cos(a) * r, 11 + R() * 8, 0.3, 0.7); } // wisps between the peaks
    for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = s * (18 + R() * 44), z = 122 - R() * 104; add(x, SEA - 3 + R() * 7, z, 11 + R() * 10, 0.72, 0.6); } // the valley of cloud under the bridges
    for (let k = 0; k < 26; k++) { const s = k % 2 ? 1 : -1; add(s * (112 + R() * 130), SEA + R() * 6, 120 + R() * 60, 20 + R() * 16, 0.75, 0.8); }
    for (let k = 0; k < 40; k++) { const a = R() * 6.283, r = 250 + R() * 170; if (Math.sin(a) > 0.5 && Math.abs(Math.cos(a) * r) < 230) continue; add(Math.cos(a) * r, SEA + R() * 18, -80 + Math.sin(a) * r, 40 + R() * 40, 0.75, 1.2); }
    for (const [x, y, z, r] of FAR) for (let k = 0; k < 4; k++) add(x + (R() - 0.5) * r * 2.4, y - r * (0.7 + R() * 0.8), z + r * R(), r * (1.4 + R() * 0.7), 0.7, 1);
  },
  effects({ fx, fxU, time }) {
    fx.add(cloudSea({ fxU, time, sun: [-0.60, 0.66, 0.40], y: SEA + 1 }));
    lightPillar({ fx, fxU, time }, MERU.x, TOP.y + 50, MERU.z);
  },
};
