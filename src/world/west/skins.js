// Stone, silk and glass of the white city: silver tiles, ivory marble, lake-coloured crystal and warm light, on top of what the other cities use.
import * as THREE from 'three';
import { southSkins } from '../south/skins.js';
import { SKIN } from '../h1/skins.js';

// Everything the red city wears in ruby becomes lake crystal, white silk or warm glass here.
export const WHITE = { ...SKIN.pearl, emerald: 'gemLake', sapphire: 'gemLake', aqua: 'gemLake', gem: 'gemLake', gemRed: 'gemLake', gemPink: 'gemIce', gemBlue: 'gemLake', glassPink: 'glassWarm', silkRed: 'silkIvory', silkRose: 'silkIvory', silkBlue: 'silkIvory', medalSouth: 'medalLake', medal: 'medalLake', strip: 'stripLake', panelRed: 'panelIvory', nagaGreen: 'nagaWhite', velvet: 'silkIvory', skinGreen: 'statue', statueDark: 'statue', pink: 'bloomPlume', wallStone: 'carved', nagaWhite: 'nagaPearl', tile: 'tileSilver', tileWhite: 'tileSilver' };

// A copy of a painted texture in which everything yellow or golden has become silver
function silvered(t) {
  const w = t.image.width, h = t.image.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0); const D = x.getImageData(0, 0, w, h), d = D.data;
  for (let i = 0; i < d.length; i += 4) { const k = Math.min(1, Math.max(0, (d[i] - d[i + 2] - 6) / 34)); if (!k) continue; const l = Math.min(255, (d[i] * 0.42 + d[i + 1] * 0.46 + d[i + 2] * 0.12) * 1.06); d[i] += (l * 0.97 - d[i]) * k; d[i + 1] += (l * 0.99 - d[i + 1]) * k; d[i + 2] += (Math.min(255, l * 1.05) - d[i + 2]) * k; }
  x.putImageData(D, 0, 0); const n = new THREE.CanvasTexture(c); for (const k of ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'colorSpace', 'flipY', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'channel', 'rotation']) n[k] = t[k]; n.repeat.copy(t.repeat); n.offset.copy(t.offset); n.center.copy(t.center); return n;
}

export function westSkins(M, T, tools) {
  southSkins(M, T, tools); if (M.gemLake) return;
  const S = (o) => new THREE.MeshStandardMaterial(o), like = (m, o) => { const n = m.clone(); n.setValues(o); return n; }, rep = (t, k) => { t.repeat.set(k, k); return t; };
  M.gemLake = like(M.emerald, { color: 0x1fb6bd, emissive: 0x0f98a6, emissiveIntensity: 0.5 }); M.gemIce = like(M.emerald, { color: 0xd8f4ff, emissive: 0x8fd0e4, emissiveIntensity: 0.4 });
  M.glassWarm = S({ color: 0xfff4ea, roughness: 0.06, metalness: 0.05, emissive: 0xffc98c, emissiveIntensity: 0.5, side: THREE.DoubleSide, flatShading: true });
  M.glassLake = S({ color: 0x4fc6d0, roughness: 0.04, metalness: 0.25, emissive: 0x1b93a4, emissiveIntensity: 0.75, side: THREE.DoubleSide, flatShading: true });
  M.silkIvory = like(M.silk, { color: 0xf7efe6, emissive: 0x4a3c30, emissiveIntensity: 0.28 });
  M.panelIvory = like(M.panelWhite, { color: 0xfff6ea, emissive: 0xfff0dc, emissiveIntensity: 0.1 });
  const [md, mm] = T.medalOf('#cfe0e4', '#eef2f5', '#1fa9b2', ['#fbf8f4', '#f4f1ee']); M.medalLake = like(M.medal, { map: md, roughnessMap: mm, metalnessMap: mm });
  const [sd, sm] = T.stripOf('#a9cdd2', '255,255,255', '#1fa9b2', '#e8f4f8'); M.stripLake = like(M.strip, { map: sd, roughnessMap: sm, metalnessMap: sm }); tools.polish(M.medalLake); tools.polish(M.stripLake);
  const map = T.blossom([[255, 252, 246], [250, 247, 240], [255, 249, 236], [244, 242, 246]], 53, 96, 22); M.bloomPlume = like(M.pink, { map, emissiveMap: map }); M.bloomPlume.onBeforeCompile = M.pink.onBeforeCompile; // plumeria: white petals, yellow heart
  M.tileSilver = like(M.tileWhite, { map: rep(T.scales([216, 223, 235], [250, 251, 255], [168, 180, 202], 0.55), 0.34), color: 0xffffff, emissive: 0x8088a0, emissiveIntensity: 0.16 });
  M.nagaPearl = like(M.naga, { map: rep(T.scales([196, 210, 228], [252, 252, 255], [164, 178, 204], 0.9), 0.36), color: 0xffffff, emissive: 0x6c7488, emissiveIntensity: 0.34 });
  // the silver palace: polished white silver instead of gold, and lake-blue silk for one of the two giants
  M.silverWork = S({ color: 0xc9d0de, metalness: 0.96, roughness: 0.27, normalMap: M.gold.normalMap, normalScale: M.gold.normalScale, envMapIntensity: 1.1, emissive: 0x5c6684, emissiveIntensity: 0.16 }); M.silverPlain = S({ color: 0xd3d9e6, metalness: 0.96, roughness: 0.17, normalMap: M.goldPlain.normalMap, normalScale: M.goldPlain.normalScale, envMapIntensity: 1.12, emissive: 0x5c6684, emissiveIntensity: 0.16 });
  for (const k of ['silverWork', 'silverPlain']) { M[k].onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float l=dot(outgoingLight,vec3(.3,.5,.2)); outgoingLight=mix(vec3(l)*vec3(1.0,1.01,1.05),outgoingLight,.28)*1.12+vec3(.02,.022,.03); }\n#include <opaque_fragment>'); }; M[k].customProgramCacheKey = () => 'silverMetal'; } // the sky here is deep blue: take most of that blue out of the reflections, or silver looks like enamel
  { const m = M.tileSilver.map.clone(); m.needsUpdate = true; m.repeat.multiplyScalar(2.6); M.tileSilverFine = like(M.tileSilver, { map: m }); } // smaller scales for the roofs of the covered ways
  M.marbleSnow = like(M.carved, { color: 0xffffff, roughness: 0.24, emissive: 0x8088a4, emissiveIntensity: 0.26 }); // whiter marble for the silver palace, so that its shaded sides do not turn brown
  M.skinJade = like(M.statue, { color: 0x9fd6cc, emissive: 0x1c4a48, emissiveIntensity: 0.3 });
  M.silkLake = like(M.silk, { color: 0x4fb4bf, emissive: 0x0c4a54, emissiveIntensity: 0.35 });
  M.medalLake.userData = { ...M.medal.userData };
  // Everything below replaces the last gold and warm light of the city. `silvered` takes the gold out of a painted picture and leaves its other colours alone; `cool` does the same with what a metal reflects.
  const cool = (m) => { m.onBeforeCompile = M.silverWork.onBeforeCompile; m.customProgramCacheKey = M.silverWork.customProgramCacheKey; return m; };
  M.panelMoon = cool(like(M.panelWhite, { map: silvered(M.panelWhite.map), color: 0xffffff, emissive: 0x98a2bc, emissiveIntensity: 0.14 }));
  M.medalMoon = like(M.medalLake, { map: silvered(M.medalLake.map) }); M.stripMoon = like(M.stripLake, { map: silvered(M.stripLake.map) }); M.rosetteMoon = like(M.rosette, { map: silvered(M.rosette.map) }); for (const k of ['medalMoon', 'stripMoon', 'rosetteMoon']) { M[k].userData = { ...M[k].userData, gilt: '.92,.95,1.0' }; tools.polish(M[k]); } // gilt: the inlay mirrors in silver instead of gold
  M.glassMoon = like(M.glassWarm, { color: 0xf4f8ff, emissive: 0xc6d8f6, emissiveIntensity: 0.42 });
  M.lampMoon = like(M.lamp, { color: 0xf6f9ff, emissive: 0xd6e4ff }); M.petalMoon = like(M.petalLamp, { color: 0xf4f7ff, emissive: 0xb4ccf6 }); M.glowMoon = like(M.glow, { color: 0x2a3040, emissive: 0xccdcff });
  M.lotusMoon = cool(like(M.lotusWhite, { emissive: 0xb8c8e8, emissiveIntensity: 0.3 })); // its petals have golden tips painted on the points
  M.statueMoon = like(M.statue, { color: 0xf5f7fc, emissive: 0x4c5468, emissiveIntensity: 0.3 }); M.silkMoon = like(M.silk, { color: 0xeff2fa, emissive: 0x343c50, emissiveIntensity: 0.28 });
  M.statueSilver = S({ color: 0xc4ccdb, metalness: 0.94, roughness: 0.31, normalMap: M.statueGold.normalMap, normalScale: M.statueGold.normalScale, envMapIntensity: 1.1, emissive: 0x5c6684, emissiveIntensity: 0.16 }); cool(M.statueSilver);
  M.ringMoon = like(M.ring, { color: 0xeef4ff, emissive: 0xc4d8ff, emissiveIntensity: 2.8 }); M.ringMoon.userData.noCast = true;
  M.ivoryMoon = like(M.ivory, { color: 0xffffff, emissive: 0x7c86a4, emissiveIntensity: 0.26 }); M.stepMoon = like(M.step, { color: 0xffffff, emissive: 0x6c7694, emissiveIntensity: 0.2 });
  for (const k of ['marbleSnow', 'ivoryMoon', 'stepMoon', 'statueMoon', 'tileSilver', 'tileSilverFine']) { M[k].onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float l=dot(outgoingLight,vec3(.3,.5,.2)); outgoingLight=mix(vec3(l)*vec3(.985,1.0,1.045),outgoingLight,.25)*1.04; }\n#include <opaque_fragment>'); }; M[k].customProgramCacheKey = () => 'snowStone'; } // light thrown up from warm floors turned ceilings and shaded walls cream
  M.floorMoon = like(M.hallFloor, { color: 0xf6f8ff }); tools.polish(M.floorMoon); { const p = M.floorMoon.onBeforeCompile; M.floorMoon.onBeforeCompile = (s) => { p(s); s.fragmentShader = s.fragmentShader.replace('float lv=uMk', '{ float l=dot(outgoingLight,vec3(.3,.5,.2)); outgoingLight=mix(vec3(l)*vec3(.985,1.0,1.045),outgoingLight,.3); }\nfloat lv=uMk'); }; M.floorMoon.customProgramCacheKey = () => 'snowFloor'; } // white paving; what it mirrors keeps its colours
  tools.gild(['silverWork', 'silverPlain', 'statueSilver']); // the surroundings with dark gaps between bright panels that make the gold rich do the same for silver; `cool` takes their warm colour out
  M.rockMoon = like(M.rockGold, { color: 0xf2f5fc, metalness: 0.05, roughness: 0.55, emissive: 0x5a6480, emissiveIntensity: 0.34, envMap: null }); M.rockMoon.onBeforeCompile = M.rockGold.onBeforeCompile; M.rockMoon.customProgramCacheKey = M.rockGold.customProgramCacheKey;
}
// The silver palace and the covered ways that lead to it. The ways are drawn with the roofs of heavens 2 and 6, so their names are changed here as well.
export const SILVER = { gold: 'silverWork', goldBig: 'silverWork', goldPlain: 'silverPlain', goldSmooth: 'silverPlain', goldGlow: 'silverWork', goldInner: 'silverPlain', shade: 'panelIvory', opal: 'marbleSnow', column: 'marbleSnow', filigree: 'silverWork', lace: 'silverWork', mosaic: 'silverWork', door: 'silverWork', coffer: 'marbleSnow', pearl: 'marbleSnow' };
export const ROOFED = { ...SILVER, goldCarved: 'silverWork', friezeRoyal: 'silverWork', goldRoyal: 'silverWork', goldLine: 'silverPlain', goldGem: 'silverPlain', stoneRoyal: 'marble', columnRoyal: 'marbleSnow', tileRoyal: 'tileSilverFine', gemIceBlue: 'gemLake', lampRoyal: 'lamp', lampCut: 'glassWarm', panelRoyal: 'panelIvory', wallRoyal: 'panelIvory' };
// The whole city in white marble and silver, without any gold. Each name is followed to its end, because the Builder looks a name up only twice.
const MOONLIT = { ...WHITE, ...ROOFED, tileRoyal: 'tileSilverFine', armour: 'silverPlain', goldInlay: 'silverPlain', statueGold: 'statueSilver', eave: 'silverWork', carved: 'marbleSnow', wallStone: 'marbleSnow', panel: 'panelMoon', panelWhite: 'panelMoon', panelIvory: 'panelMoon', shade: 'panelMoon', medal: 'medalMoon', medalSouth: 'medalMoon', medalLake: 'medalMoon', medalGate: 'medalMoon', strip: 'stripMoon', stripLake: 'stripMoon', rosette: 'rosetteMoon', glassWarm: 'glassMoon', glassWhite: 'glassMoon', lamp: 'lampMoon', petalLamp: 'petalMoon', glow: 'glowMoon', lotusWhite: 'lotusMoon', statue: 'statueMoon', hallFloor: 'floorMoon', floor: 'floorMoon', marble: 'marbleSnow', ivory: 'ivoryMoon', step: 'stepMoon', silk: 'silkMoon', silkIvory: 'silkMoon', ring: 'ringMoon', rockGold: 'rockMoon', tileGold: 'tileSilver' };
export const MOON = Object.fromEntries(Object.keys(MOONLIT).map((k) => { let v = MOONLIT[k]; for (let n = 0; n < 6 && MOONLIT[v] && MOONLIT[v] !== v; n++) v = MOONLIT[v]; return [k, v]; }));
export const DRESS = { ...SKIN, pearl: MOON }; // what each of the four cities wears
