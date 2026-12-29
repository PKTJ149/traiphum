// The fifth heaven, Nimmanarati: a glass city whose devas delight in creating.
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { MAP, FALLS, FOAM, PLACES, AREAS, areaAt, POND, PAL, T2, RINGS, FAR, ISLE, DEEP, WING, ringAt, KIOSK, COURT } from './layout.js';
import { gemSkins, GEM } from './skins.js';
import { start, bridge, court, ascent, terraces } from './front.js';
import { fountainCourt, wing, salas } from './court.js';
import { palace, courtyard } from './palace.js';
import { ways, pond, islands, city, floating } from './gardens.js';
import { wilds, wildCity } from './wild.js';
import { creation, hamsa, lights, rays } from './create.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const gem = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(GEM, () => fn(B, rng(id.length * 97 + id.charCodeAt(1)))); };
const HALL = [PAL.x, PAL.y, PAL.z];
export default {
  n: 5, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'start', restart: 'Back to the first terrace', all: 'You have seen every corner of Nimmanarati.',
  materials: gemSkins, sky: { ...DAY, cover: 0.30, dark: [0.46, 0.50, 0.78], light: [0.96, 0.97, 1.08], base: [0.80, 0.84, 0.99], low: [0.56, 0.74, 0.98], mid: [0.20, 0.34, 0.82], top: [0.075, 0.15, 0.56] }, sunAt: [-0.36, 0.7, 0.6], envK: 0.74, fog: { a: [0.42, 0.60, 0.96], b: [0.62, 0.74, 0.98], k: 0.9, max: 0.34 }, grade: [0.9, 1.24],
  steps: [['Wishing for the first terrace', gem('start', start)], ['Bending the glass bridge', gem('bridge', (c, R) => { bridge(c, R); salas(c, R); })], ['Opening the crystal lotus', gem('court', (c, R) => { court(c, R); fountainCourt(c, R); wing(c, R); })], ['Raising the terraces', gem('terr', (c, R) => { ascent(c, R); terraces(c, R); })], ['Building the glass vimana', gem('palace', (c, R) => { palace(c, R); courtyard(c, R); })], ['Planting the wishing gardens', gem('isles', (c, R) => { ways(c); islands(c, R); pond(c, R); })], ['Letting the waterfalls run', gem('wild', wilds)], ['Creating things from light', gem('make', creation)], ['Calling the city out of the clouds', gem('city', (c, R) => { city(c, R); floating(c, R); wildCity(c, R); })]],
  falls: FALLS, curtain: true, lake: { foam: FOAM, x: POND.x, z: POND.z, r: POND.r, box: [[POND.x - POND.r, -0.2, POND.z - POND.r], [POND.x + POND.r, 0.2, POND.z + POND.r]], top: 40, sky: [0.34, 0.52, 0.86], deep: [[0.02, 0.13, 0.27], [0.05, 0.30, 0.43]], clear: 0.14 },
  sun: { dir: [-0.36, 0.7, 0.6], mid: [0, 20, 20], half: [270, 260], dist: 440, color: 0xfff0dc, power: 2.75, follow: { step: 24, half: [72, 72] } }, hemi: [0xe6ebff, 0xf0eafc, 0.9],
  lamps: [[HALL[0], PAL.y + 14, HALL[2] - 2, 340, 60, 0xffc48a], [HALL[0], PAL.y + 9, HALL[2] - 9, 120, 24, 0xffb070], [COURT.x, COURT.y + 6, COURT.z, 90, 26, 0xffc0d8], [-29, 9, 61, 70, 22, 0xffd0a0], [KIOSK.x, KIOSK.y + 5, KIOSK.z, 60, 22, 0xffc890], [ISLE.wa.x, ISLE.wa.y + 7, ISLE.wa.z, 70, 26, 0xffd0a0]],
  farLeaves: 0.3, coarse: /^(far|fargrove|town|hill|hillgrove|pondvine)\|/, noShadow: /^(far|fargrove|pondvine|lotus|inlay|palinlay|make\w*)\|/, inside: /^(palin|palinlay)\|/, noMirror: /^(folk|fargrove|crag|hill|hillgrove|pondvine|vine|lotus|inlay|palinlay|make\w*)\||\|(blade|pearlBead)/, mirrorFar: 150, lowFloor: 3,
  flyer: (c) => hamsa(c, 1), fly: [[-30, 34, 120, 26, 0.12, 0.5, 2.6], [44, 42, 96, 24, -0.11, 2.4, 2.8], [0, 96, -40, 60, 0.07, 1, 4.6], [-100, 62, 20, 30, 0.1, 3, 3], [90, 58, 0, 34, -0.09, 5, 3.4]],
  district(c, name) { const z = name.split('|')[0]; if (z === 'far' || z === 'fargrove') return `far${Math.round(c.x / 170)},${Math.round(c.z / 170)}`; return `${Math.round(c.x / 70)},${Math.round(c.z / 70)}`; },
  shafts: [], hall: (p) => Math.abs(p.x) < PAL.W && Math.abs(p.z - PAL.z) < PAL.D && p.y > T2.y + 1, lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 26, 10], up: 0.6, down: 0.2, near: 0.45, nearSide: 1.12, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(-34 + a * 16, 40, 214); cam.lookAt(-12 + a * 4, 34, 0); return 52; },
  effects(o) { lights(o); rays(o, PAL.x, T2.y + 190, PAL.z, 130, 190); },
  clouds(add, R) {
    const out = (x, z, k) => Math.hypot(x - POND.x, z - POND.z) > POND.r + k;
    for (let k = 0; k < 56; k++) { const a = (k / 56) * 6.283 + R() * 0.1, r = 500 + R() * 110; add(Math.cos(a) * r, -10 + R() * 60, Math.sin(a) * r, 80 + R() * 60, 0.85, 1); }
    for (let k = 0; k < 24; k++) { const a = -2.9 + k * 0.12 + (k % 3) * 0.04, r = 560, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 130 + ((k * 37) % 150), q = 38 + R() * 22; for (let i = 0; i < 6; i++) add(x + (i - 2.5) * q * 0.75 * Math.sin(-a), y + (i % 2 ? 0.45 : 0) * q * R() + (i > 0 && i < 5 ? q * 0.3 : 0), z, q * (0.75 + R() * 0.5), 0.8, 0.9); }
    for (const f of FALLS) if (f.ring === undefined && !f.isle && !f.hang && f.hill === undefined) for (const [y, d, s] of [[f.steps[f.steps.length - 1][0], f.steps[f.steps.length - 2][1] + 1.5, 0.75], [f.steps[2][0], f.steps[1][1] + 1.2, 0.42]]) if (y > -5) for (let k = 0; k < (f.front ? 4 : 2); k++) add(f.x + Math.sin(f.yaw) * d + (R() - 0.5) * f.w * 0.9, y + Math.min(1.2, f.w * 0.1), f.z + Math.cos(f.yaw) * d + (R() - 0.3) * 1.4, Math.min(6, f.w * s), 0.4, 0.15); // spray
    for (const f of FALLS) if (f.hill !== undefined) f.steps.slice(1, 3).forEach(([y], j) => { const d = f.steps[j][1] + 2; for (let k = 0; k < 3; k++) add(f.x + Math.sin(f.yaw) * d + (R() - 0.5) * f.w, y + 1.4, f.z + Math.cos(f.yaw) * d + R() * 2, f.w * (0.5 + R() * 0.4), 0.42, 0.2); }); // mist on the hills
    for (let k = 0; k < 130; k++) { const a = (k / 130) * 6.283 + R() * 0.05, r = POND.r + 20 + R() * 120, x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r; if (Math.abs(x) < T2.w + 14 && z < 30 && z > T2.z1 - 10) continue; add(x, DEEP + 8 + R() * 14, z, 26 + R() * 24, 0.85, 0.7); }
    for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.283 + R() * 0.08, r = POND.r + 9 + R() * 14, x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r; if (z < 26) continue; add(x, -15 - R() * 6, z, 13 + R() * 8, 0.85, 0.6); } // close round the pond, below its rim
    for (let k = 0; k < 90; k++) { const x = (R() - 0.5) * 2 * (T2.w + 6), z = 20 - R() * 134; add(x, -13 + R() * 9, z, 11 + R() * 11, 0.8, 0.75); } // drifting under the terraces, between the columns
    for (let k = 0; k < 34; k++) { const s = k % 2 ? 1 : -1, z = 22 - (k / 34) * 134; add(s * (T2.w + 10 + R() * 16), -8 + R() * 14, z, 15 + R() * 13, 0.8, 0.7); }
    for (const [i, g] of RINGS.entries()) for (let k = 0; k < 26; k++) { const [x, z] = ringAt(g, -1.05 + (2.1 * (k + R())) / 26, 12 + R() * 14); add(x, g[1] - (26 + R() * 14) * g[3], z, (17 + R() * 12) * g[3], 0.85, 0.7); }
    for (const [x, y, z, r] of FAR) for (let k = 0; k < 4; k++) add(x + (R() - 0.5) * r * 2.4, y - r * (0.7 + R() * 0.8), z + r * R(), r * (1.3 + R() * 0.7), 0.7, 1);
    for (const P of Object.values(ISLE)) for (let k = 0; k < 5; k++) { const a = R() * 6.28, d = P.r * (0.6 + R()), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (out(x, z, 12)) add(x, P.y - 16 - R() * 12, z, 15 + R() * 12, 0.75, 0.6); }
    for (let k = 0; k < 40; k++) { const x = (k - 20) * 14 + R() * 10, z = 206 + R() * 90; add(x, DEEP + 8 + R() * 18, z, 30 + R() * 20, 0.85, 0.8); }
  },
};
