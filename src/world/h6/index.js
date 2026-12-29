// The sixth and highest heaven, Paranimmitavasavatti.
import { DAY } from '../../art/sky.js';
import { rng } from '../../core/util.js';
import { MAP, FALLS, FOAM, PONDS, CH, PLACES, AREAS, areaAt, POOL, PAL, K, TOP, LEVEL, DEEP, HILLS, edge, ROAD } from './layout.js';
import { royalSkins, ROYAL } from './skins.js';
import { vihara } from './vihara.js';
import { terraces, plaza, flights, bridges, road, falls } from './grounds.js';
import { coveredBridges } from './bridges.js';
import { entrance } from './gate.js';
import { lamps } from './lamps.js';
import { salas } from './salas.js';
import { plants, folk, ISLES } from './wild.js';

const only = new URLSearchParams(globalThis.location?.search || '').get('part'); // for building one piece at a time while working on it
const royal = (id, fn) => (B) => { if (only && !only.split(',').includes(id)) return; B.wear(ROYAL, () => fn(B, rng(id.length * 97 + id.charCodeAt(1)))); };
export default {
  n: 6, pace: 1.5, map: MAP, places: PLACES, areas: AREAS, areaAt, startArea: 'road', restart: 'Back to the crystal road', all: 'You have seen every corner of the highest heaven.',
  materials: royalSkins, sky: { ...DAY, cover: 0.17, dark: [0.50, 0.44, 0.78], light: [1.02, 0.95, 1.06], base: [0.88, 0.84, 1.0], low: [0.66, 0.62, 0.98], mid: [0.38, 0.33, 0.80], top: [0.19, 0.15, 0.54], glow: [1, 0.80, 0.52, 0.42] }, sunAt: [-0.55, 0.45, -0.70], envK: 0.78, fog: { a: [0.56, 0.54, 0.92], b: [0.78, 0.74, 0.98], k: 0.35, max: 0.12 }, grade: [1.0, 1.2],
  steps: [['Opening the gate of the highest heaven', royal('entrance', entrance)], ['Raising the seven terraces', royal('terraces', terraces)], ['Letting the water fall', royal('falls', falls)], ['Laying the crystal road', royal('road', road)], ['Building bridges and stairs', royal('bridges', (c, R) => { plaza(c); flights(c); bridges(c); coveredBridges(c); })], ['Raising the royal palace', royal('palace', vihara)], ['Calling the attendant devas', royal('salas', salas)], ['Lighting the diamond lanterns', royal('lamps', lamps)], ['Planting silver and glass trees', royal('plants', plants)], ['Waking the devas', royal('folk', folk)]],
  falls: FALLS, curtain: true, lake: { foam: FOAM, x: POOL.x, z: POOL.z, r: POOL.r, box: [[-POOL.r, -0.2, POOL.z - 110], [POOL.r, 0.2, POOL.z + POOL.r]], top: 60, sky: [0.46, 0.50, 0.90], deep: [[0.05, 0.30, 0.40], [0.12, 0.56, 0.62]], clear: 0.14 },
  sun: { dir: [-0.5, 0.62, 0.6], mid: [0, 60, 300], half: [330, 330], dist: 700, color: 0xfff4ea, power: 2.7, follow: { step: 40, half: [150, 150] } }, hemi: [0xe4e6ff, 0xb8b8ee, 0.62],
  lamps: [[0, TOP + (PAL.F + 9) * K, 16 * K, 500, 90, 0xffb860], [0, TOP + (PAL.F + 8) * K, 36 * K, 260, 50, 0xffc070], [0, 14, 612, 60, 26, 0xffe0b0]],
  farLeaves: 0.6, vast: [215, 1.2], coarse: /^(far|fargrove|hill|hillgrove)\|/, rough: [[/\|rockRoyal#/, [0.9, 2.3]], [/\|bark\w+#/, [0.3, 0.9]]], noShadow: /^(far|fargrove|hill|hillgrove|lotus|inlay)\|/, inside: /^palin\|/, noMirror: /^(folk|fargrove|hill|hillgrove|vine|lotus|inlay)\|/, mirrorFar: 700, lowFloor: 3,
  fly: [[-40, 60, 520, 34, 0.12, 0.5, 3], [60, 110, 330, 40, -0.1, 2.4, 3.4], [0, 230, 120, 90, 0.07, 1, 6]],
  district(c, name) { return `${Math.round(c.x / 175)},${Math.round(c.z / 175)}`; },
  shafts: [], hall: (p) => p.y > TOP + 20 * K && Math.abs(p.x) < 26 * K && Math.abs(p.z) < 24 * K, lakeSeen: () => true, soft: () => false,
  orbit: { c: [0, 120, 200], up: 0.5, down: 0.12, near: 0.4, nearSide: 1.1, far: 1.15, lift: 0.12 },
  titleCam(cam, t) { const a = Math.sin(t * 0.045) * 0.5; cam.position.set(a * 12, 17.5, 690); cam.lookAt(a * 5, 76, 100); return 41; },
  clouds(add, R) {
    for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283 + R() * 0.1, r = 900 + R() * 130; add(Math.cos(a) * r, -10 + R() * 60, 260 + Math.sin(a) * r, 110 + R() * 80, 0.85, 1); } // the horizon
    for (let k = 0; k < 26; k++) { const a = -2.75 + k * 0.095 + (k % 3) * 0.04, r = 1040, x = Math.cos(a) * r, z = 240 + Math.sin(a) * r, y = 210 + ((k * 61) % 270), q = 62 + R() * 34; for (let i = 0; i < 6; i++) add(x + (i - 2.5) * q * 0.78 * Math.sin(-a), y + (i % 2 ? 0.45 : 0) * q * R() + (i > 0 && i < 5 ? q * 0.3 : 0), z, q * (0.75 + R() * 0.5), 0.85, 0.9); } // towers of cloud behind the palace
    for (const [a, y, q] of [[-2.32, 330, 150], [-2.14, 215, 120], [-2.0, 420, 84], [-0.86, 300, 150], [-1.04, 200, 112], [-0.7, 430, 100], [-2.5, 480, 110]]) for (let i = 0; i < 15; i++) { const u = (i + R()) / 15 - 0.5, r = 1010 + R() * 60, w = u * 3.4 * q, x = Math.cos(a) * r, z = 240 + Math.sin(a) * r; add(x - Math.sin(a) * w, y + q * (R() * 1.25 * (1 - Math.abs(u) * 1.7) - 0.25), z + Math.cos(a) * w, q * (0.42 + R() * 0.42), 0.9, 1); } // the great banks of cloud on both sides
    for (const f of FALLS) if (f.hill === undefined) { const n = f.steps.length - 1, y = f.steps[n][0], d = f.steps[n - 1][1] + 2; for (let k = 0; k < (f.arm ? 1 : f.mid ? 5 : 2); k++) add(f.x + (f.steps[n][2] || 0) + (R() - 0.5) * f.w * 1.1, Math.max(y, 0) + 1.5 + R() * 1.5, f.z + d + R() * 3, Math.min(11, f.w * 0.42) * (0.7 + R() * 0.5), 0.42, 0.15); } // spray
    else f.steps.slice(1, 3).forEach(([y], j) => { const d = f.steps[j][1] + 3; for (let k = 0; k < 3; k++) add(f.x + Math.sin(f.yaw) * d + (R() - 0.5) * f.w, y + 2, f.z + Math.cos(f.yaw) * d + R() * 3, f.w * (0.7 + R() * 0.5), 0.5, 0.2); });
    for (let k = 1; k <= 6; k++) for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x = s * (40 + 21 * i + R() * 12); if (Math.abs(x) > 216) continue; add(x, LEVEL[k] + 3 + R() * 6, edge(k + 1, x) + 5 + R() * 9, 9 + R() * 8 + Math.abs(x) * 0.05, 0.13 + 0.0005 * Math.abs(x), 0.35); } // thin mist at the foot of every terrace
    for (const h of HILLS) for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + R() * 0.5, d = h.r * (0.9 + R() * 0.35); add(h.x + Math.sin(a) * d, h.y * (0.1 + R() * 0.55), h.z + Math.cos(a) * d, 30 + R() * 26, 0.75, 0.6); }
    for (let k = 0; k < 90; k++) { const s = k % 2 ? 1 : -1, z = 520 - (k / 90) * 760; add(s * ((z < 470 ? 668 : 330) + R() * 46), -14 + R() * 60, z, 34 + R() * 28, 0.8, 0.7); } // between the mountain and the hills
    for (let k = 0; k < 56; k++) { const a = (k / 56) * 6.283 + R() * 0.08, r = POOL.r + 12 + R() * 60, x = Math.cos(a) * r, z = POOL.z + Math.sin(a) * r; if (z < 520 && Math.abs(x) < 300) continue; add(x, 2 + R() * 16, z, 30 + R() * 26, 0.85, 0.7); }
    for (const [x, y, z, r] of ISLES) for (let k = 0; k < 5; k++) add(x + (R() - 0.5) * r * 2.6, y - r * (0.8 + R() * 0.9), z + (R() - 0.3) * r, r * (0.9 + R() * 0.7), 0.7, 0.8);
  },
  cloudTint: [0.80, 0.76, 0.98], cloudDeep: 0.34,
};
