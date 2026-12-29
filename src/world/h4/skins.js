// Surfaces of Tusita: pearl-grey cut glass, roofs of polished silver scales, warm gold and turquoise stones.
import * as THREE from 'three';
import { jewel } from '../h5/skins.js';
import { doorLight } from '../../art/doorlight.js';
import { royalSkins, crystal, brilliant, burnish, ROYAL } from '../h6/skins.js';

export function tusitaSkins(M, T, tools) {
  royalSkins(M, T, tools); if (M.scaleSilver) return;
  const S = (o) => new THREE.MeshStandardMaterial(o), D = THREE.DoubleSide, tm = M.time, like = (m, o) => { const n = m.clone(); n.setValues(o); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData = m.userData; return n; };
  doorLight(M, 3, 5); // the gates down to the third heaven and up to the fifth
  M.scaleSilver = silver(S({ color: 0xffffff, roughness: 0.2, metalness: 0.86, side: D, envMapIntensity: 1.35 }), tm);
  const cr = (o, k) => crystal(S({ color: 0xffffff, side: D, metalness: 0.04, ...o }), tm, k), gl = (o, k) => brilliant(S({ color: 0xffffff, roughness: 0.06, metalness: 0, side: D, ...o }), tm, k);
  M.glassPearl = cr({ roughness: 0.1, envMapIntensity: 0.85 }, { freq: 0.12, deep: [0.42, 0.40, 0.50], mid: [0.54, 0.52, 0.61], streak: 0.3, facet: 0.2, inner: 0.05 }); // plinths, beams and balustrades
  M.glassFacet = gl({}, { cells: 0.25, tilt: 0.14, edge: 0.24, glow: 0.02, fire: 0.5, tint: [0.58, 0.56, 0.68], low: [0.30, 0.29, 0.43] }); // panels and gable fields, cut like diamonds
  M.glassShaft = gl({ side: THREE.FrontSide }, { cells: 0.36, tilt: 0.11, edge: 0.24, glow: 0.02, flute: 0.35, fire: 0.45, tint: [0.56, 0.54, 0.64], low: [0.27, 0.26, 0.38] }); // pillars
  M.glassClear = gl({ transparent: true, opacity: 0.6 }, { cells: 0.25, tilt: 0.2, alpha: 0.42, edge: 0.3, glow: 0.03, fire: 0.7, tint: [0.78, 0.75, 0.86], low: [0.44, 0.42, 0.60] }); // walls you can see through
  M.wallAmber = gl({ transparent: true, opacity: 0.86, emissive: 0xffa53c, emissiveIntensity: 0.22 }, { cells: 0.25, tilt: 0.12, alpha: 0.72, edge: 0.22, glow: 0.3, fire: 0.1, tint: [0.92, 0.62, 0.30], low: [0.55, 0.34, 0.15] }); // the inner walls, lit from within
  M.stepPearl = S({ color: 0xc6c1d2, roughness: 0.28, metalness: 0.05, side: D, envMapIntensity: 0.7 }); // the face of every step, darker than its tread so that each step can be seen
  M.gemTurquoise = S({ color: 0x9deaf2, roughness: 0.04, metalness: 0.15, emissive: 0x27a7cf, emissiveIntensity: 0.55, flatShading: true, envMapIntensity: 1.8, side: D });
  M.lampWarm = S({ color: 0xfff3da, roughness: 0.05, metalness: 0.05, emissive: 0xffcf84, emissiveIntensity: 1.25, flatShading: true, envMapIntensity: 1.5 }); M.lampWarm.userData.noCast = true;
  M.goldTusita = like(M.gold, { side: D, color: 0xffcf7c, emissive: 0x8a4e0c, emissiveIntensity: 0.34, envMapIntensity: 1.25, roughness: 0.22 }); M.goldLeaf = like(M.goldPlain, { side: D, color: 0xffd585, emissive: 0x8a4e0c, emissiveIntensity: 0.34, envMapIntensity: 1.3, roughness: 0.18 }); M.goldWork = like(M.gold, { side: D, color: 0xf9c670, emissive: 0x8a4e0c, emissiveIntensity: 0.34, envMapIntensity: 1.2, roughness: 0.28, normalMap: M.goldBig.normalMap }); for (const k of ['goldTusita', 'goldLeaf', 'goldWork']) burnish(M[k]);
  M.glowPane = S({ color: 0xffe3a8, emissive: 0xffb545, emissiveIntensity: 1.15, roughness: 0.3, transparent: true, opacity: 0.66, depthWrite: false, side: D }); M.glowPane.userData.noCast = true; // warm light standing in the doorways
  M.silkVeil = S({ color: 0xfff3e2, emissive: 0xffdcae, emissiveIntensity: 0.22, roughness: 0.6, transparent: true, opacity: 0.5, depthWrite: false, side: D }); M.silkVeil.userData.noCast = true;
  M.crystalPoint = jewel(S({ color: 0xffffff, roughness: 0.04, metalness: 0, flatShading: true, emissive: 0xbfe6ff, emissiveIntensity: 0.5, envMapIntensity: 1.6 }), tm, { cells: 0.5, tilt: 0.3, colors: [[0.94, 0.97, 1.0], [0.78, 0.90, 1.0], [1.0, 0.95, 0.9]], fire: 0.6, glint: 3, inner: 0.7, deep: 0.1 }); M.crystalPoint.userData.noCast = true;
  M.leafFresh = like(M.leafTrue, { color: M.leafTrue.color.clone().multiply(new THREE.Color(1.02, 1.12, 0.92)) });
  M.bloomLight = like(M.bloomWhite, { emissiveIntensity: 1.0, color: new THREE.Color(1.2, 1.1, 0.88) }); // the shining bodhi tree
  M.rockPearl = like(M.rockMoss, { color: new THREE.Color(1.5, 1.62, 1.95) }); greyStone(M.rockPearl); M.floorPearl = like(M.floorGlass, { color: 0xf3eef6, emissiveIntensity: 0.1 });
  M.waterClear = like(M.waterRoyal, { color: 0x8fd0d4 });
  tools.gild(['goldTusita', 'goldLeaf', 'goldWork']);
}
// Silver scales: diamonds of polished metal, each tilted a little differently, with a fine dark joint between them and a breath of lilac, blue and rose
function silver(m, time) {
  m.onBeforeCompile = (s) => { s.uniforms.uGt = time;
    s.vertexShader = 'varying vec3 vJp,vJn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJp=(modelMatrix*vec4(position,1.)).xyz; vJn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = 'varying vec3 vJp,vJn; uniform float uGt; float tS,tW,tH; float th(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }\n' + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 wn=normalize(vJn); if(wn.y<0.) wn=-wn; vec3 T=normalize(vec3(wn.z,0.,-wn.x)+vec3(1e-4,0.,0.)), B=normalize(cross(wn,T)); if(B.y<0.) B=-B; vec2 q=vec2(dot(vJp,T)*.62,dot(vJp,B)*.40), r=vec2(q.x+q.y,q.y-q.x), id=floor(r), f=fract(r); float w=max(fwidth(r.x),fwidth(r.y));
          tW=1.-smoothstep(.22,.9,w); float h=th(id), h2=th(id+17.3); tH=mix(.5,h,tW); float up=f.x+f.y-1.; tS=mix(1.,smoothstep(0.,.05+w,min(f.x,f.y))*(.84+.16*smoothstep(-.9,.7,up)),tW); // the lower edge of every scale lies on the ones below it
          normal=normalize(normal+tW*mat3(viewMatrix)*(T*(h-.5)*.20+B*((h2-.5)*.16-.10*up))); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        { vec3 wn=normalize(vJn), V=normalize(cameraPosition-vJp); vec3 T=normalize(vec3(wn.z,0.,-wn.x)+vec3(1e-4,0.,0.)); float a=dot(V,T)*2.2+dot(vJp,T)*.021+vJp.y*.05; vec3 iri=.5+.5*cos(6.283*(a+vec3(0.,.33,.67))); diffuseColor.rgb=mix(vec3(.80,.80,.88),vec3(.76,.76,.88)+.12*iri,.6); }`)
      .replace('#include <opaque_fragment>', `{ float l=dot(outgoingLight,vec3(.3,.55,.15)); vec3 V=normalize(cameraPosition-vJp); float tw=fract(tH*17.+dot(V,vec3(2.1,3.7,3.1))*1.5), on=smoothstep(.88,.94,tw)*smoothstep(1.,.95,tw)*tW; vec3 rain=.5+.5*cos(6.283*(tH*1.3+dot(V,vec3(.9,.5,.7))+vec3(0.,.33,.67)));
        outgoingLight=mix(vec3(l),outgoingLight,.62); outgoingLight=(outgoingLight*(.84+.34*tH)+vec3(.085,.085,.125))*mix(vec3(.50,.47,.62),vec3(1.),tS)*mix(vec3(1.),.80+.40*rain,.42*tW)+on*vec3(.55,.55,.62)*(.3+min(l,1.)); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'silverScales'; return m;
}
// Takes the brown out of the rock and leaves the moss on it green
function greyStone(m) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = function (s, r) { old?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float l=dot(diffuseColor.rgb,vec3(.34,.4,.26)), q=1.-smoothstep(0.,.07,diffuseColor.g-diffuseColor.r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(1.02,1.01,1.1),.85*q); }'); }; m.customProgramCacheKey = () => key + 'grey';
}
// What the building blocks of the highest heaven wear here
export const TUSITA = { ...ROYAL, gold: 'goldTusita', goldPlain: 'goldLeaf', goldBig: 'goldTusita', goldSmooth: 'goldLeaf', goldRoyal: 'goldTusita', goldLine: 'goldLeaf', goldCarved: 'goldWork', goldGem: 'goldLeaf',
  tileRoyal: 'scaleSilver', tile: 'scaleSilver', tileSilver: 'scaleSilver', tileWhite: 'scaleSilver', stoneRoyal: 'glassPearl', wallRoyal: 'glassFacet', panelRoyal: 'glassFacet', spandrel: 'glassFacet', columnRoyal: 'glassShaft', riserRoyal: 'stepPearl', floorRoyal: 'floorPearl', floorGlass: 'floorPearl', railRoyal: 'glassPearl', opalRail: 'glassPearl', opalStone: 'glassPearl', columnCrystal: 'glassShaft', crystalWall: 'glassFacet', marble: 'glassPearl',
  gemIceBlue: 'gemTurquoise', emerald: 'gemTurquoise', sapphire: 'gemTurquoise', gemAzure: 'gemTurquoise', gemEmerald: 'gemTurquoise', gemRose: 'gemTurquoise', gemAmethyst: 'gemTurquoise', lampCut: 'lampWarm', lampRoyal: 'lampWarm', starLamp: 'lampWarm', veilRoyal: 'glowPane',
  leaf: 'leafFresh', leafTrue: 'leafFresh', leafRoyal: 'leafFresh', bark: 'barkTrue', rock: 'rockPearl', rockRoyal: 'rockPearl', grass: 'lawn', lawnRoyal: 'lawn', water: 'waterClear', waterRoyal: 'waterClear', bloomWhite: 'bloomWhite', bloomRose: 'bloomRose', bloomDeep: 'bloomDeep', pink: 'bloomRose', peach: 'bloomRose', bloomLilac: 'bloomRose', bloomPearl: 'bloomWhite', bloomMist: 'bloomWhite', lotusLight: 'lotusLight', lotusPale: 'lotusPale' };
