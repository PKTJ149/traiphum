// The third heaven, Yama: a palace of marble with roofs of glass, the same on all four sides, between two mountains of seven falls.
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { MAP, PZ, palAt, FALLS, FOAM, PLACES, AREAS, areaAt, LAKE, COURT, A1, A2, A3, PAL, TOWER, HILLS, ISLES, CITIES, MOUNT, TIER, mount, ledgeB, MID, WIDE, edge, hallAt, BACK } from './layout.js';
import { yamaSkins, YAMA } from './skins.js';
import { vihara } from './vihara.js';
import { terraces, mountains, summits, falls, stairs, halls, bridge, kiosks } from './grounds.js';
import { plants, isles, folk } from './wild.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const calm = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(YAMA, () => fn(B, rng(id.length * 83 + id.charCodeAt(1)))); };
export default {
  n: 3, pace: 1.35, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'lake', restart: 'Back to the lotus terrace', all: 'You have seen every corner of Yama.',
  materials: yamaSkins, sky: { ...DAY, cover: 0.46, dark: [0.62, 0.54, 0.78], light: [1.10, 0.99, 0.95], base: [0.97, 0.83, 0.86], low: [0.80, 0.68, 0.90], mid: [0.45, 0.43, 0.86], top: [0.28, 0.29, 0.72], glow: [1, 0.82, 0.60, 0.36] }, sunAt: [-0.6, 0.52, -0.6], envK: 0.9, fog: { a: [0.72, 0.69, 0.90], b: [0.96, 0.87, 0.90], k: 0.26, max: 0.12 }, grade: [1.0, 1.15],
  steps: [['Polishing the marble court', calm('terraces', terraces)], ['Raising the two mountains', calm('mountains', (c, R) => { mountains(c, R); summits(c); })], ['Letting the water fall seven times', calm('falls', falls)], ['Lighting the bridge of lotus lamps', calm('walk', (c, R) => { bridge(c, R); kiosks(c); stairs(c); })], ['Raising the palace of marble', calm('palace', vihara)], ['Opening the halls of the devas', calm('halls', halls)], ['Letting the gardens float', calm('isles', isles)], ['Planting the white trees', calm('plants', plants)], ['Waking the devas', calm('folk', folk)]],
  falls: FALLS, curtain: true, lake: { foam: FOAM, x: LAKE.x, z: LAKE.z, r: LAKE.r, box: [[-LAKE.r, -0.2, LAKE.z - 160], [LAKE.r, 0.2, LAKE.z + LAKE.r]], top: 60, sky: [0.74, 0.70, 0.88], deep: [[0.09, 0.26, 0.36], [0.22, 0.46, 0.54]], clear: 0.14 },
  sun: { dir: [-0.42, 0.66, 0.64], mid: [0, 50, 0], half: [400, 380], dist: 700, color: 0xfff0dc, power: 2.45, follow: { step: 40, half: [150, 150] } }, hemi: [0xf0eaff, 0xd0c0cc, 0.58],
  lamps: [[0, COURT + A3 + 18, PZ, 210, 80, 0xffe0b8], [0, COURT + 11, 92, 200, 60, 0xffe0b0], ...[0, 1, 2, 3].flatMap((q) => { const at = (x, z) => palAt(q, x, z), L = (x, y, z, p, d) => { const [a, b] = at(x, z); return [a, COURT + y, b, p, d, 0xffcf88]; }; return [L(0, A1 + 13, 104, 220, 70), L(0, A3 + 15, 58, 220, 70), L(TOWER.x, A2 + 14, TOWER.x, 170, 60)]; })],
  farLeaves: 0.5, vast: [180, 1.3], coarse: /^(far|fargrove|hill|hillgrove|pback)\|/, rough: [[/\|yamaRock#/, [0.9, 2.3]], [/\|bark\w+#/, [0.55, 1.7]], [/\|(yamaLeaf|yamaWork)#/, [0.25, 0.75]]], noShadow: /^(far|fargrove|hill|hillgrove|lotus|inlay)\|/, inside: /^(pking)\|/, noMirror: /^(folk|fargrove|hill|hillgrove|vine|lotus|inlay)\|/, mirrorFar: 700, lowFloor: 3,
  fly: [[-40, 60, 300, 34, 0.12, 0.5, 3], [60, 90, 190, 40, -0.1, 2.4, 3.4], [0, 170, 40, 100, 0.07, 1, 6]],
  district(c) { return `${Math.round(c.x / 160)},${Math.round(c.z / 160)}`; },
  shafts: [], hall: (p) => !!hallAt(p.x, p.y, p.z), lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 84, -40], up: 0.5, down: 0.1, near: 0.4, nearSide: 1.2, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(a * 20, 132, 510); cam.lookAt(a * 6, 106, -60); return 43; },
  clouds(add, R) {
    for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283 + R() * 0.1, r = 800 + R() * 110; add(Math.cos(a) * r, -10 + R() * 50, 60 + Math.sin(a) * r, 95 + R() * 70, 0.8, 1); } // the horizon
    for (const [a, y, q] of [[-2.3, 260, 100], [-2.05, 350, 70], [-0.84, 250, 108], [-1.1, 350, 66], [-2.6, 180, 90], [-0.52, 170, 94], [-1.42, 440, 86], [-1.8, 460, 82], [-1.25, 220, 90], [-1.95, 210, 90]]) for (let i = 0; i < 16; i++) { const u = (i + R()) / 16 - 0.5, r = 900 + R() * 40, w = u * 4.6 * q; add(Math.cos(a) * r - Math.sin(a) * w, y + u * 1.5 * q + q * (R() * 0.7 * (1 - Math.abs(u) * 1.7) - 0.1), 40 + Math.sin(a) * r + Math.cos(a) * w, q * (0.5 + R() * 0.6), 0.5, 1); } // long wisps that catch the peach light
    for (const f of FALLS) if (f.hill === undefined && !f.tier) { const n = f.steps.length - 1, y = f.steps[n][0], d = f.steps[n - 1][1] + 2; for (let k = 0; k < (f.arm ? 1 : f.mid ? 4 : 2); k++) add(f.x + (f.steps[n][2] || 0) + (R() - 0.5) * f.w, Math.max(y, 0) + 1.4 + R() * 1.4, f.z + d + R() * 3, Math.min(9, f.w * 0.42) * (0.7 + R() * 0.5), 0.36, 0.15); } // spray
    for (const q of MOUNT) for (let j = 1; j <= 7; j++) for (let k = 0; k < 4; k++) { const [x, z] = mount(q, MID[j] + (R() - 0.5) * WIDE[j], ledgeB(q, j, MID[j]) + 10 + R() * 3); add(x, COURT + TIER * (j - 1) + 1.6 + R() * 2, z, 4 + R() * 3, 0.2, 0.15); } // and at the foot of every ledge
    for (const h of HILLS) for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + R() * 0.5, d = h.r * (0.9 + R() * 0.35); add(h.x + Math.sin(a) * d, h.y * (0.05 + R() * 0.5), h.z + Math.cos(a) * d, 28 + R() * 24, 0.7, 0.6); }
    for (let k = 0; k < 60; k++) { const s = k % 2 ? 1 : -1, z = 210 - (k / 60) * 540; add(s * (438 + R() * 40), -8 + R() * 44, z, 26 + R() * 24, 0.75, 0.7); } // between the land and the hills
    for (let k = 0; k < 28; k++) add((k / 27 - 0.5) * 780, 2 + R() * 40, BACK - 32 - R() * 30, 30 + R() * 24, 0.75, 0.7); // behind the garden
    for (let k = 0; k < 48; k++) { const a = (k / 48) * 6.283 + R() * 0.08, r = LAKE.r + 6 + R() * 50, x = Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r; if (z < 220 && Math.abs(x) < 428) continue; add(x, 2 + R() * 14, z, 26 + R() * 24, 0.8, 0.7); }
    for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const x = s * (40 + R() * 290); add(x, 5 + R() * 8, edge(1, x) + 6 + R() * 16, 8 + R() * 8, 0.14, 0.35); } // mist on the water
    for (const [x, y, z, r] of [...ISLES, ...CITIES]) for (let k = 0; k < 6; k++) add(x + (R() - 0.5) * r * 3, y - r * (1.0 + R() * 0.8), z - r * 0.4 + (R() - 0.5) * r, r * (0.6 + R() * 0.6), 0.6, 0.8);
  },
  cloudTint: [1.0, 0.88, 0.91], cloudDeep: 0.3,
};
