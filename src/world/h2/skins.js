// Leaves and blossom of the great trees of Tavatimsa: fresh green, white flowers, golden flowers, and single large flowers of the magnolia.
import * as THREE from 'three';
import { lerp } from '../../core/util.js';
import { doorLight } from '../../art/doorlight.js';
import { yamaSkins } from '../h3/skins.js';

export function gardenSkins(M, T, tools) {
  yamaSkins(M, T, tools); // the glass roofs over the bridges are those of heaven 3
  if (M.leafSal) return;
  const like = (m, o) => { const n = m.clone(); n.setValues(o); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData = m.userData; return n; };
  const map = T.sprigs(41, 62, (t, R) => { const k = lerp(0.62, 1.1, t) * lerp(0.86, 1.14, R()), y = R() * t; return [lerp(90, 176, y) * k, lerp(138, 198, y) * k, lerp(46, 82, y) * k]; }, 46, 0.46);
  M.leafSal = like(M.leaf, { map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.12 });
  const bloom = (k, cols, seed, n, size, glow, o = {}) => { const b = T.blossom(cols, seed, n, size); M[k] = like(M.pink, { map: b, emissiveMap: b, emissiveIntensity: glow, ...o }); };
  bloom('bloomSnow', [[255, 255, 255], [246, 246, 250], [255, 246, 248], [228, 234, 228]], 91, 210, 12, 0.5);
  bloom('bloomSun', [[255, 220, 104], [253, 204, 74], [255, 236, 154], [244, 184, 56]], 97, 210, 12, 0.46, { color: new THREE.Color(1.0, 0.95, 0.76) });
  bloom('bloomStar', [[255, 255, 252], [250, 250, 246]], 101, 5, 58, 0.5);
  M.waterBrook = like(M.pool, { color: 0x1d6f80, metalness: 0.3, roughness: 0.06, emissive: 0x0a4a58, emissiveIntensity: 0.34 });
  doorLight(M, 1, 3); // the gates down to the first heaven and up to the third
  M.barkOak = like(M.bark, { color: 0x86705c, emissive: 0x1e140c, emissiveIntensity: 0.4 });
}
// Names used by the plants of the other heavens, and what they become here
export const SAL = { leaf: 'leafSal', leafTrue: 'leafSal', bloomWhite: 'bloomSnow', bloomGold: 'bloomSun', bloomMagnolia: 'bloomStar', bloomDeep: 'pink', bark: 'barkOak', water: 'waterBrook' };
