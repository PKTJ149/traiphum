// The fourth heaven, Tusita: a palace of glass with roofs of silver over a still lake.
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { MAP, FALLS, FOAM, PLACES, AREAS, areaAt, LAKE, PAL, COURT, FLOOR, LEVEL, HILLS, ISLES, CITIES, BODHI, edge, hallAt, REAR, SIDEX, BACK } from './layout.js';
import { tusitaSkins, TUSITA } from './skins.js';
import { vihara } from './vihara.js';
import { terraces, falls, stairs, halls, causeway, kiosks } from './grounds.js';
import { plants, isles, folk } from './wild.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const serene = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(TUSITA, () => fn(B, rng(id.length * 89 + id.charCodeAt(1)))); };
export default {
  n: 4, pace: 1.35, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'lake', restart: 'Back to the bridge over the lake', all: 'You have seen every corner of Tusita.',
  materials: tusitaSkins, sky: { ...DAY, cover: 0.5, dark: [0.62, 0.54, 0.76], light: [1.08, 0.97, 0.94], base: [1.0, 0.87, 0.88], low: [0.94, 0.78, 0.90], mid: [0.62, 0.57, 0.92], top: [0.38, 0.38, 0.80], glow: [1, 0.80, 0.60, 0.34] }, sunAt: [0.55, 0.5, -0.67], envK: 0.85, fog: { a: [0.74, 0.70, 0.90], b: [0.95, 0.86, 0.92], k: 0.28, max: 0.13 }, grade: [1.0, 1.16],
  steps: [['Shaping the shores of the lake', serene('terraces', terraces)], ['Letting the water fall', serene('falls', falls)], ['Building the bridge over the still water', serene('walk', (c, R) => { causeway(c, R); kiosks(c); stairs(c); })], ['Raising the palace of glass', serene('palace', vihara)], ['Opening the halls of the devas', serene('halls', halls)], ['Letting the gardens float', serene('isles', isles)], ['Planting the grove of the contented', serene('plants', plants)], ['Waking the devas', serene('folk', folk)]],
  falls: FALLS, curtain: true, lake: { foam: FOAM, x: LAKE.x, z: LAKE.z, r: LAKE.r, box: [[-LAKE.r, -0.2, LAKE.z - 200], [LAKE.r, 0.2, LAKE.z + LAKE.r]], top: 60, sky: [0.74, 0.70, 0.88], deep: [[0.08, 0.27, 0.33], [0.20, 0.47, 0.50]], clear: 0.14 },
  sun: { dir: [0.45, 0.66, 0.62], mid: [0, 50, -10], half: [330, 320], dist: 700, color: 0xfff0dc, power: 2.55, follow: { step: 40, half: [150, 150] } }, hemi: [0xe8e6ff, 0xc4b8dc, 0.58],
  lamps: [[0, FLOOR + 14, 33, 460, 80, 0xffbe70], [0, FLOOR + 10, 4, 420, 60, 0xffc880], [0, FLOOR + 10, 60, 200, 60, 0xffd090], ...[-1, 1].flatMap((s) => [[s * SIDEX, FLOOR + 10, 26, 300, 64, 0xffbe70], [s * SIDEX, FLOOR + 9, 3, 320, 50, 0xffc880]]), [0, REAR.floor + 18, REAR.z + 44, 520, 100, 0xffbe70], [0, REAR.floor + 13, REAR.z + 4, 520, 80, 0xffc880], [0, REAR.low + 12, REAR.z + 14, 460, 80, 0xffc880]],
  farLeaves: 0.6, vast: [215, 1.2], coarse: /^(far|fargrove|hill|hillgrove)\|/, rough: [[/\|rockPearl#/, [0.9, 2.3]], [/\|bark\w+#/, [0.3, 0.9]]], noShadow: /^(far|fargrove|hill|hillgrove|lotus|inlay)\|/, inside: /^(palin|pking)\|/, noMirror: /^(folk|fargrove|hill|hillgrove|vine|lotus|inlay)\|/, mirrorFar: 700, lowFloor: 3,
  fly: [[-40, 60, 300, 34, 0.12, 0.5, 3], [60, 90, 190, 40, -0.1, 2.4, 3.4], [0, 150, 60, 90, 0.07, 1, 6]],
  district(c, name) { return `${Math.round(c.x / 160)},${Math.round(c.z / 160)}`; },
  shafts: [], hall: (p) => !!hallAt(p.x, p.y, p.z), lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 60, 0], up: 0.5, down: 0.1, near: 0.4, nearSide: 1.1, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(a * 16, 104, 392); cam.lookAt(a * 6, 64, 0); return 40; },
  clouds(add, R) {
    for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283 + R() * 0.1, r = 760 + R() * 110; add(Math.cos(a) * r, -10 + R() * 50, 60 + Math.sin(a) * r, 95 + R() * 70, 0.8, 1); } // the horizon
    for (const [a, y, q] of [[-2.3, 250, 96], [-2.05, 330, 66], [-0.84, 240, 104], [-1.1, 330, 62], [-2.6, 170, 88], [-0.52, 160, 92], [-1.42, 420, 84], [-1.8, 440, 80], [-1.25, 200, 90], [-1.95, 190, 90]]) for (let i = 0; i < 16; i++) { const u = (i + R()) / 16 - 0.5, r = 860 + R() * 40, w = u * 4.6 * q; add(Math.cos(a) * r - Math.sin(a) * w, y + u * 1.5 * q + q * (R() * 0.7 * (1 - Math.abs(u) * 1.7) - 0.1), 40 + Math.sin(a) * r + Math.cos(a) * w, q * (0.5 + R() * 0.6), 0.5, 1); } // long wisps that catch the peach light
    for (const f of FALLS) if (f.hill === undefined) { const n = f.steps.length - 1, y = f.steps[n][0], d = f.steps[n - 1][1] + 2; for (let k = 0; k < (f.arm ? 1 : f.mid ? 4 : 2); k++) add(f.x + (f.steps[n][2] || 0) + (R() - 0.5) * f.w, Math.max(y, 0) + 1.4 + R() * 1.4, f.z + d + R() * 3, Math.min(9, f.w * 0.42) * (0.7 + R() * 0.5), 0.36, 0.15); } // spray
    for (const h of HILLS) for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + R() * 0.5, d = h.r * (0.9 + R() * 0.35); add(h.x + Math.sin(a) * d, h.y * (0.05 + R() * 0.5), h.z + Math.cos(a) * d, 28 + R() * 24, 0.7, 0.6); }
    for (let k = 0; k < 60; k++) { const s = k % 2 ? 1 : -1, z = 200 - (k / 60) * 540; add(s * (346 + R() * 40), -8 + R() * 44, z, 26 + R() * 24, 0.75, 0.7); } // between the land and the hills
    for (let k = 0; k < 26; k++) add((k / 25 - 0.5) * 660, 4 + R() * 40, BACK - 32 - R() * 30, 30 + R() * 24, 0.75, 0.7); // behind the garden
    for (let k = 0; k < 48; k++) { const a = (k / 48) * 6.283 + R() * 0.08, r = LAKE.r + 6 + R() * 50, x = Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r; if (z < 200 && Math.abs(x) < 330) continue; add(x, 2 + R() * 14, z, 26 + R() * 24, 0.8, 0.7); }
    for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const x = s * (108 + R() * 190); add(x, 5 + R() * 8, edge(1, x) + 6 + R() * 16, 8 + R() * 8, 0.16, 0.35); } // mist on the water
    for (const [x, y, z, r] of [...ISLES, ...CITIES, BODHI]) for (let k = 0; k < 6; k++) add(x + (R() - 0.5) * r * 3, y - r * (1.0 + R() * 0.8), z - r * 0.4 + (R() - 0.5) * r, r * (0.6 + R() * 0.6), 0.6, 0.8);
  },
  cloudTint: [1.0, 0.87, 0.92], cloudDeep: 0.3,
};
