// The Plaza of the First Two: where the last eight lands of the world meet, in front of the stair to heaven.
import { rng } from '../../core/util.js';
import { FLIGHTS, TOP, MAP, FALLS, FOAM, PLACES, AREAS, areaAt, G } from './layout.js';
import { humanSkins } from '../human/skins.js';
import { globe, twinkle, paintFns } from '../human/daysky.js';
import { doorLight } from '../../art/doorlight.js';
import { godSkins } from './skins.js';
import { outlook, survey } from './outlook.js'; // views.js still holds the old paintings of the eight lands: call views(M) before outlook(M) to hang them in the gates again
import { isles, heaps } from './isles.js';
import { cloudSea } from '../clouds.js';
import { ground, gardens, first, people } from './plaza.js';
import { skystair as stair } from './skystair.js';
import { west } from './gates-west.js';
import { east } from './gates-east.js';
import { live, portrait } from './live.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const part = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; fn(B, rng(id.length * 131 + id.charCodeAt(1))); };
const paint = twinkle.replace('smoothstep(.30,.80,d.y)', '.8*smoothstep(.26,.70,d.y)') // the last stars, high up
  + globe('.42,.50,-1.', 0.15, { a: '.62,.70,.95', b: '1.16,.98,.90', ring: 1, k: 0.60 })
  + globe('-.55,.62,-1.', 0.05, { a: '.86,.52,.40', b: '1.18,.88,.70', sq: 5, tilt: -0.5, k: 0.60 })
  + globe('-.80,.40,-1.', 0.028, { a: '.92,.93,.96', b: '1.1,1.08,1.04', sq: 3, k: 0.66 })
  + globe('-.7,.55,1.', 0.12, { a: '.46,.74,.86', b: '.98,1.06,1.05', sq: 6, tilt: 0.8, k: 0.60 });

const SUN = [-0.55, 0.22, 0.78];

export default {
  n: 'plaza',
  label: { world: 'plaza', name: 'The Human World', thai: 'โลกมนุษย์', enter: 'Enter the plaza', // it has no number among the heavens, so it brings its own words for the front page and the arrival
    about: 'The last eight civilisations on Earth open their gates on one round square. In its middle stand the first man and the first woman, in clear glass, and before them a stair climbs to heaven.',
    aboutThai: 'ดินแดนของแปดอารยธรรมสุดท้ายที่ยังหลงเหลืออยู่บนโลก ประตูเมืองทั้งแปด เปิดสู่ลานวงกลมเดียวกัน กลางลานคือรูปปั้นแก้ว ของมนุษย์คู่แรก และเบื้องหน้าคือบันได ที่ทอดขึ้นสู่สวรรค์' },
  map: MAP, pace: 1.7, places: PLACES, areas: AREAS, areaAt, startArea: 'stair', restart: 'Back to the stair', all: 'You have seen all eight gates.',
  materials(M, T, tools) { humanSkins(M, T, tools); godSkins(M, T, tools); outlook(M); doorLight(M, 2); }, live, portrait(renderer, scene, W, M, eye) { survey(renderer, scene, W, eye); portrait(renderer, scene, W, M); },
  // first light of the morning: the sun has just come up behind the left shoulder of whoever comes down the stair, so the gates catch pale gold against a clear, cool sky
  sky: { low: [1.0, 0.56, 0.42], mid: [0.27, 0.35, 0.72], top: [0.045, 0.11, 0.38], under: [0.82, 0.58, 0.62], glow: [1, 0.62, 0.30, 0.60], sunC: [1.62, 0.98, 0.70], dark: [0.36, 0.36, 0.62], light: [0.88, 0.68, 0.80], far: [0.94, 0.66, 0.66], base: [0.74, 0.58, 0.74], stars: 0, disc: 1, cover: 0.05, paint, paintFns },
  sunAt: SUN, envK: 0.72, envLow: [0.54, 0.48, 0.50], envLight: 0.85, fog: { a: [0.52, 0.54, 0.80], b: [1.0, 0.70, 0.52], k: 0.5, max: 0.40 }, grade: [0.45, 1.14],
  steps: [['Laying the round square', part('ground', ground)], ['Sinking the gardens', part('gardens', gardens)], ['Pouring the First Two in glass', part('first', first)], ['Opening the gates of the west', part('west', west)], ['Opening the gates of the east', part('east', east)], ['Raising the stair to heaven', part('stair', stair)], ['Setting the islands afloat', part('isles', isles)], ['Waking the square', part('folk', people)]],
  falls: FALLS, isles: [], curtain: true, fallTint: [0.80, 0.80, 0.92], lake: { foam: FOAM, x: 0, z: 0, r: 90, box: [[-70, -0.2, -70], [70, 0.2, 70]], top: 90, sky: [0.58, 0.50, 0.70], deep: [[0.04, 0.18, 0.28], [0.13, 0.36, 0.46]], clear: 0.12 },
  sun: { dir: SUN, mid: [0, 20, -10], half: [245, 245], dist: 460, color: 0xffcfa0, power: 2.6, follow: { step: 30, half: [110, 110] } }, hemi: [0xbccaf8, 0xdcc6c0, 0.70],
  lampBox: [0, 96, 300], lampsRest: true, // the lamps of the square and its gates, painted into one map; all of them are off by day and come on when it grows dark
  lamps: [[0, 40, 20, 0, 60], [0, 12, 60, 0, 60], [0, 118, 350, 0, 110]],
  farLeaves: 0.4, vast: [165, 1.25], fine: 0.6 /* lighter copies start closer than elsewhere: eight great gates are in sight at once */, coarse: /^(gfar)\|/, rough: [[/^gfar\|(gCliff|gCragC)#/, [0.8, 2.3]], [/^gfar\|/, [0.5, 1.5]], [/^folk\|/, [0.09, 0.20]], [/\|gStatG#/, [0.18, 0.40]] /* the colossal carriers: coarser than this and their faces break up */], noShadow: /^(gfar|folk|gisle|glight)\|/, inside: /^none\|/, noMirror: /^(folk)\|/, mirrorFar: 420, lowFloor: 30,
  fly: [], district(c) { return `${Math.round(c.x / 170)},${Math.round(c.z / 170)}`; }, shafts: [], hall: () => false, lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 22, 0], up: 0.5, down: 0.1, near: 0.45, nearSide: 0.9, far: 1.1, lift: 0.2 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045); cam.position.set(-46 + a * 3, 32 + a, 148 - a * 2); cam.lookAt(-26 + a * 2, 38, -4); return 67; },
  clouds(add, R) { heaps(add, R);
    // the stair stands in cloud: a valley of it that rises with the steps, up to the feet of the giants and never over the way itself; round the top a sea of its own, and high banks behind the ring
    const deck = (z) => { for (const f of FLIGHTS) if (z < f.z0) return f.y0; else if (z < f.z1) return f.y0 + ((z - f.z0) / (f.z1 - f.z0)) * (f.y1 - f.y0); return TOP.y; }, half = (z) => (z < 170 ? 36 : z < 256 ? 26 : z < 322 ? 20 : 38);
    for (const s of [-1, 1]) { for (let k = 0; k < 46; k++) { const z = 122 + (k / 46) * 232 + R() * 6, d = 6 + R() * 9; add(s * (half(z) + d), Math.max(-13, deck(z) - 92 + R() * 6), z, 18 + R() * 8, 0.95, 0.5); } for (let k = 0; k < 74; k++) { const z = 116 + R() * 262, d = 18 + R() * R() * 90, r = 24 + R() * 26; add(s * (half(z) + d), Math.max(-16, deck(z) - 98 + d * 0.42 + R() * 9), z, r * (z > 180 ? 0.8 : 1) * Math.min(1, 0.55 + d / 70), 0.92, 0.7); }
      for (let k = 0; k < 20; k++) add(s * (44 + R() * 60), -4 + R() * 8, 98 + R() * 50, 16 + R() * 16, 0.85, 0.6); }
    for (let k = 0; k < 20; k++) { const z = 178 + k * 8; add((R() - 0.5) * half(z), Math.max(-9, deck(z) - 66), z, 22 + R() * 8, 0.95, 0.4); } // under the arches
    for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283, r = 41 + R() * 12; if (Math.cos(a) < -0.86) continue; add(Math.sin(a) * r, 46 + R() * 8, TOP.z + Math.cos(a) * r, 22 + R() * 10, 0.95, 0.5); } for (let k = 0; k < 46; k++) { const a = (R() - 0.5) * 4.4, r = 84 + R() * 70, u = Math.max(0, Math.cos(a * 1.25)); add(Math.sin(a) * r, 14 + u * 60 + (r - 84) * (0.2 + 0.3 * u) + R() * (12 + 22 * u), TOP.z + Math.cos(a) * r, 34 + R() * 30, 0.92, 0.7); } },
  effects({ fx, fxU, time }) { fx.add(cloudSea({ fxU, time, sun: SUN, y: -7, r: 1300, x: 0, z: 0, lit: [1.04, 0.76, 0.70], shade: [0.52, 0.47, 0.74], far: [0.90, 0.66, 0.70], gap: 0.1, deep: 7 })); },
  cloudTint: [0.98, 0.74, 0.76], cloudDeep: 0.36,
};
