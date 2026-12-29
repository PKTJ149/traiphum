// The gate to the third heaven: an open pavilion on the largest isle to the right, with stairs on all four sides, and in its middle a round door of violet light.
import { loft, rectPoly } from '../../core/geo.js';
import { plinth, sala, spire, stairs } from '../thai.js';
import { lotusLamp, decal } from '../palace.js';
import { lightDoor } from '../h1/skygate.js';
import { doorTo } from '../../art/doorlight.js';
import { YGATE, YF, DGATE, Y, post } from '../layout.js';

const S2 = [-1, 1], DZ = -1.2; // the door stands a little behind the middle, so that there is room in front of it
export function heavenGate(c) {
  const { x, y, z, ry, w, floor, edge, foot, door } = YGATE, was = c.simple, zone = c.zone; c.simple = false; c.zone = 'yamagate';
  c.at(x, y, z, ry, 1, () => {
    plinth(c, w + 2.4, w + 2.4, floor - 0.7); plinth(c, w + 0.8, w + 0.8, floor); c.at(0, floor, 0, 0, 1, () => sala(c, w, { h: w * 0.5, s: 0.75, tiers: 5, seats: false }));
    for (const a of S2) for (const b of S2) c.at(a * (w / 2 + 0.55), floor - 0.7, b * (w / 2 + 0.55), 0, 1, () => { c.add('pearl', loft(rectPoly(1, 1), [[0.12, 0], [0.12, 0.3], [0, 0.5], [0, 1.4], [0.14, 1.6]], { mode: 'offset', top: true })); c.at(0, 1.6, 0, 0, 1, () => spire(c, 0.5, w * 0.62, 10)); });
    for (let q = 0; q < 4; q++) c.at(0, 0, 0, (q * Math.PI) / 2, 1, () => { c.at(0, 0, foot, 0, 1, () => stairs(c, 4.6, floor, foot - edge, { lamp: 0 })); for (const s of S2) lotusLamp(c, s * 2.65, 0, foot + 1.1, 0.9); });
    decal(c, 'strip', 0, floor + 0.014, edge / 2 + 0.6, 6.4, 0.7, Math.PI / 2, [4, 1]);
    c.at(0, floor, DZ, 0, door, () => lightDoor(c, 3.9, { light: doorTo(3), both: true, gems: ['sapphire', 'crystal'] }));
  });
  // solid things, in the same axes
  const a = w / 2 - 0.35; for (const u of [-1, -0.36, 0.36, 1]) for (const v of [-1, -0.36, 0.36, 1]) if (Math.abs(u) === 1 || Math.abs(v) === 1) YF.post(u * a, v * a, 0.62, floor - 1, floor + 9);
  YF.wall(-edge, edge, -edge, edge, -0.5, floor); YF.wall(-5.4 * door, 5.4 * door, DZ - 1.0, DZ + 1.0, floor - 1, floor + 8);
  for (const s of S2) for (const t of S2) { YF.wall(...(s < 0 ? [-edge - 0.9, -3.1] : [3.1, edge + 0.9]), ...(t < 0 ? [-edge - 0.9, -edge] : [edge, edge + 0.9]), -0.5, floor); YF.wall(...(t < 0 ? [-edge - 0.9, -edge] : [edge, edge + 0.9]), ...(s < 0 ? [-edge - 0.9, -3.1] : [3.1, edge + 0.9]), -0.5, floor); // the foot of the building, open where the stairs are
    YF.wall(s * 2.65 - 0.36, s * 2.65 + 0.36, ...(t < 0 ? [-foot - 0.4, -edge] : [edge, foot + 0.4]), -0.5, floor + 1); YF.wall(...(t < 0 ? [-foot - 0.4, -edge] : [edge, foot + 0.4]), s * 2.65 - 0.36, s * 2.65 + 0.36, -0.5, floor + 1); // the sides of the stairs
    YF.post(s * 2.65, t * (foot + 1.1), 0.5, -0.5, 3); YF.post(t * (foot + 1.1), s * 2.65, 0.5, -0.5, 3); }
  c.simple = was; c.zone = zone;
}
// The gate down to the first heaven. The floor under it and its railing belong to the lake (grounds.js)
export function downGate(c) {
  const { x, dz, s } = DGATE, y = Y.quay, zone = c.zone; c.zone = 'downgate';
  c.at(x, y, dz, Math.PI, s, () => lightDoor(c, 3.9, { light: doorTo(1), both: true, gems: ['aqua', 'crystal', 'emerald'] })); post(x, dz, 5.2 * s, y - 1, y + 9);
  for (const q of S2) { lotusLamp(c, x + q * 3.3, y, 76.6, 0.9); post(x + q * 3.3, 76.6, 0.55, y - 1, y + 3); }
  c.zone = zone;
}
