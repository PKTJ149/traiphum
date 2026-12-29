// Stone, silk and glass that only the City of the South uses, on top of the shared colours of the four cities.
import * as THREE from 'three';
import { makeSkins } from '../h1/skins.js';

export function southSkins(M, T, tools) {
  makeSkins(M, T, tools); if (M.stoneGrey) return;
  const S = (o) => new THREE.MeshStandardMaterial(o), like = (m, o) => { const n = m.clone(); n.setValues(o); return n; };
  const veins = T.marbleC.clone(); veins.needsUpdate = true; veins.repeat.set(0.6, 0.6);
  M.stoneGrey = S({ map: veins, color: 0xb4b2b4, roughness: 0.42, emissive: 0x26242a, emissiveIntensity: 0.35, side: THREE.DoubleSide });
  M.stoneCloth = like(M.stoneGrey, { color: 0xc9c5c4 }); M.stoneDark = S({ color: 0x4c4a50, roughness: 0.5 });
  M.lionWhite = S({ map: veins, color: 0xfffaf2, roughness: 0.3, emissive: 0x4a443c, emissiveIntensity: 0.28 });
  M.silkRed = like(M.silk, { color: 0xb01424, emissive: 0x4a0410, emissiveIntensity: 0.3 });
  M.glassPink = S({ color: 0xffb3c6, roughness: 0.06, metalness: 0.05, emissive: 0xff7f9e, emissiveIntensity: 0.45, side: THREE.DoubleSide, flatShading: true });
  M.gemPink = like(M.emerald, { color: 0xff86aa, emissive: 0xe2507c }); M.gemBlue = like(M.emerald, { color: 0x2a63d8, emissive: 0x1a48c0 });
  M.lotusWhite = S({ color: 0xffffff, vertexColors: true, roughness: 0.28, emissive: 0xffc98a, emissiveIntensity: 0.34, side: THREE.DoubleSide });
  M.nagaGreen = like(M.naga, { emissive: 0x0a5232, emissiveIntensity: 0.6 });
  M.lakeSmall = like(M.water, { color: 0x176f80, emissive: 0x0a4a5a, emissiveIntensity: 0.42 }); // the lake of the small model in the overview
  M.goldInlay = like(M.goldPlain, {});
  { const [md, mm] = T.medalOf('#8a101c', '#c9202e', '#ff9ab8'); M.medalSouth = like(M.medal, { map: md, roughnessMap: mm, metalnessMap: mm }); tools.polish(M.medalSouth); }
  tools.gild(['goldInlay']);
}
