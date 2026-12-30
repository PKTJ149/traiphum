// Heaven 1 wears four colours. Each city uses the same building parts, dressed in its own tiles, gems, enamel and silk.
import { doorLight } from '../../art/doorlight.js';
import * as THREE from 'three';

const hex = (n) => '#' + n.toString(16).padStart(6, '0');
// tile: dark and light roof colours; enamel: dark and light panel colours; deep/mid: floor lotus; gem, silk, glass: solid colours
const LOOK = {
  Red: { tile: [[104, 14, 20], [168, 30, 34]], enamel: [[84, 6, 14], [140, 16, 26]], deep: 0x7a0d18, mid: 0xa81c28, gem: 0xd01030, glowGem: 0xc80a28, silk: 0x780a16, glass: 0xffd9c4, speck: '255,170,150' },
  Green: { tile: [[8, 78, 52], [22, 128, 84]], enamel: [[4, 56, 38], [10, 96, 62]], deep: 0x06492f, mid: 0x0e7a4e, gem: 0x07a05c, glowGem: 0x04b060, silk: 0x0b6b43, glass: 0x9dffcf, speck: '150,255,200' },
  White: { tile: [[178, 188, 206], [238, 241, 248]], enamel: [[186, 196, 214], [236, 240, 248]], deep: 0x8fa0c0, mid: 0xc8d4ea, gem: 0xcfe2ff, glowGem: 0x86a8e0, silk: 0xe9edf6, glass: 0xf2f8ff, speck: '255,255,255' },
  Blue: { tile: [[20, 40, 124], [38, 76, 184]], enamel: [[10, 22, 88], [22, 46, 142]], deep: 0x1a2a86, mid: 0x2f49b4, gem: 0x1746c8, glowGem: 0x123cc8, silk: 0x1c2f96, glass: 0xc9dcff, speck: '150,176,255' },
};
const wear = (k, more) => ({ tile: 'tile' + k, emerald: 'gem' + k, sapphire: 'gem' + k, aqua: 'gem' + k, enamel: 'velvet' + k, mosaic: 'panel' + k, lace: 'panel' + k, medal: 'medal' + k, strip: 'strip' + k, curtain: 'velvet' + k, crystal: 'glass' + k, velvet: 'velvet' + k, panel: 'panel' + k, gem: 'gem' + k, glass: 'glass' + k, floor: 'hallFloor', shaft: 'column', wallStone: 'column', ...more });
// blossom: every pink tree, bush and vase of a city takes the city's own flower colour
export const SKIN = {
  red: wear('Red', { pink: 'bloomRed' }), emerald: wear('Green', { shaft: 'columnGreen' }), pearl: wear('White', { lace: 'lace', naga: 'nagaWhite', wallStone: 'opal', pink: 'bloomWhite' }), blue: wear('Blue', { pink: 'bloomViolet' }),
  gold: { tile: 'tileGold', pearl: 'goldBig', marble: 'marble', mosaic: 'goldBig', lace: 'goldBig', gem: 'emerald', velvet: 'velvetRed', panel: 'goldBig', glass: 'crystal', shaft: 'column', wallStone: 'column' },
};

export function makeSkins(M, T, { gild, polish }) {
  if (M.tileRed) return; // made once, kept while the page is open
  const rep = (t, k) => { t.repeat.set(k, k); return t; }, like = (m, o) => { const n = m.clone(); n.setValues(o); return n; }, S = (o) => new THREE.MeshStandardMaterial(o);
  for (const [k, L] of Object.entries(LOOK)) {
    M['tile' + k] = like(M.tile, { map: rep(T.scales(...L.tile, [236, 186, 92], 0.55), 0.34), roughness: 0.3, envMapIntensity: 1.15 });
    M['panel' + k] = like(M.mosaic, { map: rep(T.mosaicOf(...L.enamel, undefined, 0.56), 0.42), roughnessMap: rep(T.mosM2, 0.42), metalnessMap: rep(T.mosM2, 0.42), side: THREE.DoubleSide, emissive: L.silk, emissiveIntensity: 0.12 });
    const [md, mm] = T.medalOf(hex(L.deep), hex(L.mid), hex(L.gem)), [sd, sm] = T.stripOf(hex(L.deep), L.speck, hex(L.gem), hex(L.mid));
    M['medal' + k] = like(M.medal, { map: md, roughnessMap: mm, metalnessMap: mm }); M['strip' + k] = like(M.strip, { map: sd, roughnessMap: sm, metalnessMap: sm }); polish(M['medal' + k]); polish(M['strip' + k]);
    M['gem' + k] = like(M.emerald, { color: L.gem, emissive: L.glowGem }); M['velvet' + k] = S({ color: L.silk, roughness: 0.52, side: THREE.DoubleSide, emissive: L.silk, emissiveIntensity: 0.1 });
    M['glass' + k] = S({ color: L.glass, roughness: 0.04, metalness: 0.1, emissive: L.glass, emissiveIntensity: 0.55, flatShading: true });
    gild(['panel' + k]);
  }
  M.tileGold = like(M.tile, { map: rep(T.scales([188, 128, 44], [238, 182, 86], [255, 226, 150], 0.6), 0.34), roughness: 0.3, metalness: 0.75 });
  M.tileSnow = like(M.tile, { map: rep(T.scales([232, 230, 226], [255, 255, 252], [240, 206, 130], 0.4), 0.34), color: 0xffffff, roughness: 0.34, metalness: 0, envMapIntensity: 0.7, emissive: 0xc8c0b4, emissiveIntensity: 0.42 }); // the white roofs of the devas
  M.nagaWhite = like(M.naga, { map: rep(T.scales([150, 164, 190], [240, 244, 252], [255, 226, 160], 0.9), 0.36), emissive: 0x3a4458, emissiveIntensity: 0.35 });
  M.columnGreen = like(M.column, { color: 0x1d6a4c, roughness: 0.12, envMapIntensity: 1 });
  M.skinGreen = S({ color: 0x3f9a5c, roughness: 0.42, emissive: 0x08301a, emissiveIntensity: 0.4 }); M.skinBrown = S({ color: 0x9a5a34, roughness: 0.45, emissive: 0x30140a, emissiveIntensity: 0.4 });
  M.water = S({ color: 0x2c9fb4, roughness: 0.04, metalness: 0.3, normalMap: M.pool.normalMap, normalScale: new THREE.Vector2(0.25, 0.25), emissive: 0x0b5d70, emissiveIntensity: 0.5 });
  M.stream = S({ color: 0xe8f8ff, roughness: 0.15, transparent: true, opacity: 0.72, emissive: 0x8fc4d8, emissiveIntensity: 0.4 }); M.stream.userData.noCast = true;
  doorLight(M, 2, 'plaza'); // the doors to Tavatimsa and to the human world
  M.ring = S({ color: 0xffe9b8, emissive: 0xffd488, emissiveIntensity: 3.4 }); M.ring.userData.noCast = true;
  for (const [k, cols, seed] of [['bloomRed', [[214, 30, 22], [238, 62, 34], [176, 14, 18], [246, 96, 56]], 31], ['bloomViolet', [[132, 98, 226], [156, 124, 240], [104, 78, 200], [188, 160, 250]], 37], ['bloomWhite', [[250, 246, 244], [255, 252, 246], [240, 222, 236], [250, 206, 226]], 41]]) { // flower colours of the cities
    const map = T.blossom(cols, seed, 120, 17); M[k] = like(M.pink, { map, emissiveMap: map }); M[k].onBeforeCompile = M.pink.onBeforeCompile; }
  M.gemRed = like(M.emerald, { color: 0xd01030, emissive: 0xc80a28 });
  const threeSided = (m, k) => { m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vW3,vN3;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW3=(modelMatrix*vec4(position,1.)).xyz; vN3=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = 'varying vec3 vW3,vN3; vec3 w3(){ vec3 w=pow(abs(vN3),vec3(4.)); return w/(w.x+w.y+w.z); }\n' + s.fragmentShader.replace('#include <map_fragment>', `vec3 k3=w3(), q3=vW3*${k.toFixed(3)}; diffuseColor*=texture2D(map,q3.zy)*k3.x+texture2D(map,q3.xz)*k3.y+texture2D(map,q3.xy)*k3.z;`)
      .replace('#include <normal_fragment_maps>', 'vec3 nx3=texture2D(normalMap,q3.zy).xyz*2.-1., ny3=texture2D(normalMap,q3.xz).xyz*2.-1., nz3=texture2D(normalMap,q3.xy).xyz*2.-1.; vec3 b3=(vec3(0.,nx3.y,nx3.x)*k3.x+vec3(ny3.x,0.,ny3.y)*k3.y+vec3(nz3.x,nz3.y,0.)*k3.z)*normalScale.x; normal=normalize(normal+(viewMatrix*vec4(b3,0.)).xyz);'); }; m.customProgramCacheKey = () => 'three' + k; return m; };
  M.rockWild = threeSided(like(M.rock, {}), 0.115);
  M.rockGold = threeSided(like(M.rock, { color: 0xffe08a, metalness: 0.5, roughness: 0.4, envMapIntensity: 1.7, emissive: 0xa86a10, emissiveIntensity: 0.36 }), 0.085);
  M.pond = like(M.water, { color: 0x1f6f78 });
  M.statue = S({ color: 0xf3ece2, roughness: 0.5, emissive: 0x4a4038, emissiveIntensity: 0.25, side: THREE.DoubleSide }); M.statueDark = S({ color: 0xc4b49c, roughness: 0.55, emissive: 0x3a2c1c, emissiveIntensity: 0.25 }); { const n = T.ornN.clone(); n.needsUpdate = true; n.repeat.set(3.2, 3.2); M.statueGold = S({ color: 0xffc862, metalness: 0.9, roughness: 0.32, normalMap: n, normalScale: new THREE.Vector2(0.9, 0.9), emissive: 0x7a4408, emissiveIntensity: 0.3 }); }
  M.armour = M.goldPlain;
  { const [md, mm] = T.medalOf('#8a5a1c', '#b98235', '#f0c8e4'); M.medalGate = like(M.medal, { map: md, roughnessMap: mm, metalnessMap: mm }); polish(M.medalGate); }
  gild(['tileGold', 'rockGold', 'statueGold']);
}
