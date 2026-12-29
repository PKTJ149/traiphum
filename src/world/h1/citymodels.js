// The Cities of the South and of the West as they really are, made small enough to stand on their rocks in the overview.
// They are built by the same code as the full-size cities, so a change there shows up here once "npm run bake" has run.
// Only tools/bake.mjs uses this file: it saves each finished model as city-<name>.bin, which the game loads.
import { rng } from '../../core/util.js';
import SOUTH from '../south/index.js';
import WEST from '../west/index.js';
import { CITY, spouts } from './layout.js';
import { ground } from './city.js';
import { flatTop } from './village.js';
import { giantKing } from './monuments.js';
import { THEMES } from './themes.js';
import { DRESS } from '../west/skins.js';

// at: scale of the city, and where its middle stands on the rock. back: how much further the rock reaches back than the small one;
// front and sides keep their shape, because the bridges and waterfalls meet them.
// least, cell, leaves: smaller pieces are left out, corners closer than this are joined (metres), share of the leaves that is kept
function cityModel(id, world, steps, { at: [S, X, Z], back, king, ...detail }) {
  const C = CITY[id], rock = { ...C, edge: C.edge.map(([x, z]) => [x, z < -20 ? z * back : z]) }, place = (fn) => (B) => B.at(C.x, C.y - C.D, C.z, C.ry, 1, () => fn(B)), land = id + 'land';
  let shore = rock.edge.map(([x, z]) => { const l = Math.hypot(x + 4, z - 5); return [-4 + (x + 4) * (1 - 7 / l), 5 + (z - 5) * (1 - 7 / l)]; }); // the edge of the rock, pulled in to leave a paved walk along the wall
  for (let k = 0; k < 2; k++) shore = shore.flatMap(([x, z], i) => { const [a, b] = shore[(i + 1) % shore.length]; return [[x * 0.75 + a * 0.25, z * 0.75 + b * 0.25], [x * 0.25 + a * 0.75, z * 0.25 + b * 0.75]]; }); // with its corners rounded off
  return { ...detail, steps: [
    (B) => { B.wear(DRESS[id], () => B.at(C.x, C.y, C.z, C.ry, 1, () => { B.zone = land; ground(B, rock, C.fr(), THEMES[id], rng(C.x * 7 + C.z + 500), spouts(C).filter((s) => s.z > -12)); B.zone = 'statue'; B.at(...king, 1, () => giantKing(B, id, 44, C.x + 400)); })); },
    place((c) => { c.zone = land; c.add('lakeSmall', flatTop(shore, 0.06)); }),
    ...world.steps.slice(0, steps).map(([, fn]) => place((c) => c.wear({ pool: 'lakeSmall' }, () => c.at(X, 0.06, Z, 0, S, () => fn(c))))), // without the last steps, the far hills: heaven 1 has its own
  ] };
}
export const MODELS = {
  red: cityModel('red', SOUTH, -1, { at: [0.45, -3, 4], back: 1.62, king: [-38, 25, -96, 0.1], least: 0.4, cell: 0.3, leaves: 0.45 }),
  pearl: cityModel('pearl', WEST, -2, { at: [0.42, 12, -20], back: 1.9, king: [-62, 25, -112, 0.1], least: 0.5, cell: 0.36, leaves: 0.45 }), // stands further away, so it needs less detail
};
