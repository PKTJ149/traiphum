// Surfaces of Yama: white polished marble for walls, pillars and floors, roofs of pale glass in long panes, bright yellow gold on every gable, head, horn and spire.
import * as THREE from 'three';
import { doorLight } from '../../art/doorlight.js';
import { brilliant } from '../h6/skins.js';
import { tusitaSkins, TUSITA } from '../h4/skins.js';

// Runs one more piece of shader code after what a material already does
const chain = (m, key, fn) => { const old = m.onBeforeCompile, k0 = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = function (s, r) { old?.call(m, s, r); fn(s); }; m.customProgramCacheKey = () => k0 + key; return m; };
const VARY = (s) => { if (s.vertexShader.includes('varying vec3 vYp')) return; s.vertexShader = 'varying vec3 vYp,vYn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vYp=(modelMatrix*vec4(position,1.)).xyz; vYn=normalize(mat3(modelMatrix)*normal);'); s.fragmentShader = 'varying vec3 vYp,vYn;\n' + s.fragmentShader; };
const NOISE = 'float yh(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); } float yn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(yh(i),yh(i+vec2(1.,0.)),f.x),mix(yh(i+vec2(0.,1.)),yh(i+vec2(1.,1.)),f.x),f.y); }\n';

// White marble. The veins are calculated from the place in the world, so they run on over every joint: soft grey clouds, thin blue-grey veins and here and there a thread of gold
function marble(m, { white, shade, vein, gold }) {
  const own = { yW: { value: new THREE.Vector3(...white) }, yS: { value: new THREE.Vector3(...shade) }, yV: { value: new THREE.Vector2(vein, gold) } };
  return chain(m, 'yamaMarble', (s) => { VARY(s); Object.assign(s.uniforms, own);
    s.fragmentShader = NOISE + 'uniform vec3 yW,yS; uniform vec2 yV;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 a=abs(vYn); vec2 q=a.y>.7?vYp.xz:a.x>a.z?vYp.zy:vYp.xy; q+=dot(floor(a*1.5),vec3(7.,3.,5.)); float near=1.-smoothstep(.12,.7,fwidth(q.x)+fwidth(q.y)); vec2 w=mat2(.78,.62,-.62,.78)*q*vec2(.085,.34)+(vec2(yn(q*.17),yn(q*.17+9.))+.35*vec2(yn(q*.9+3.),yn(q*.9+7.)))*1.1;
        float n=yn(w)*.6+yn(w*2.3+4.)*.4, v1=1.-smoothstep(0.,.055,abs(n-.5)), v2=1.-smoothstep(0.,.03,abs(yn(w*1.7+21.)-.52));
        vec3 c=mix(yW,yS,smoothstep(.35,.85,n)*.55); c=mix(c,yS*.80,(v1*.55+v2*.35)*yV.x*(.35+.65*near)); c=mix(c,vec3(.93,.72,.40),v2*smoothstep(.55,.8,yn(q*.13+3.))*yV.y*near); diffuseColor.rgb*=c; }`); });
}
// Roofs: long panes of glass between fine white bars, each pane a little different, so that the sky lies on them in many pieces
function panes(m) {
  return chain(m, 'yamaPanes', (s) => { VARY(s); s.fragmentShader = NOISE + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 wn=normalize(vYn); if(wn.y<0.) wn=-wn; vec3 T=normalize(vec3(wn.z,0.,-wn.x)+vec3(1e-4,0.,0.)), B=normalize(cross(wn,T)); vec2 q=vec2(dot(vYp,T)*.62,dot(vYp,B)*.30), id=floor(q), f=abs(fract(q)-.5); vec2 w=fwidth(q); float on=1.-smoothstep(.25,.9,max(w.x,w.y));
      float bar=max(smoothstep(.5-.045-w.x,.5-.02,f.x),smoothstep(.5-.022-w.y,.5-.008,f.y))*on, h=yh(id+3.1), sh=pow(1.-abs(dot(normalize(cameraPosition-vYp),wn)),2.);
      outgoingLight*=mix(1.,.88+.24*h,on); outgoingLight+=vec3(.16,.17,.24)*(h>.86?1.:0.)*on; outgoingLight=mix(outgoingLight,vec3(.93,.93,1.02)*(.55+.45*min(1.,dot(outgoingLight,vec3(.6)))),bar*.75); outgoingLight+=vec3(.10,.10,.16)*sh; diffuseColor.a=max(diffuseColor.a,bar*.95); }\n#include <opaque_fragment>`); });
}
// Floors: large plates of polished marble. Every second one is a shade cooler, with a fine joint and a small grey stone where four of them meet
function plates(m, size) {
  const own = { yZ: { value: 1 / size } }; return chain(m, 'yamaPlates', (s) => { VARY(s); Object.assign(s.uniforms, own); s.fragmentShader = 'uniform float yZ;\n' + s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>').replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 q=vYp.xz*yZ, id=floor(q), f=abs(fract(q)-.5), w=fwidth(q); float on=1.-smoothstep(.12,.5,max(w.x,w.y)), e=max(w.x,w.y), j=max(smoothstep(.5-.005-w.x,.5-.001,f.x),smoothstep(.5-.005-w.y,.5-.001,f.y))*on; vec2 g=abs(fract(q+.5)-.5); float d=(1.-smoothstep(.06-e,.06+e,g.x+g.y))*on;
        diffuseColor.rgb*=mix(1.,.93+.07*mod(id.x+id.y,2.),on); diffuseColor.rgb*=1.-.22*j; diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.64,.76),d); }`); });
}
// Gold that stays yellow: what turns away from the light becomes amber, never red, and the edges that catch it are nearly white
function sunny(m) {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 wn=inverseTransformDirection(normal,viewMatrix), wr=reflect(-normalize(inverseTransformDirection(vViewPosition,viewMatrix)),wn); float l=dot(outgoingLight,vec3(.3,.55,.15)), d=smoothstep(-.8,.5,wr.y*.6+wn.y*.6);
      vec3 g=mix(vec3(.98,.67,.25),vec3(1.14,.79,.33),smoothstep(.02,.5,l)); g=mix(g,vec3(1.16,1.0,.70),smoothstep(.5,1.5,l)); outgoingLight=mix(outgoingLight,g*(l*.88+.27),.86)*mix(.90,1.08,d); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'sunny'; return m;
}

// Light in a doorway: a warm room seen through it, brightest round a small shrine at the back, a chandelier above, pale pillars to both sides. The coordinates of the pane are metres
function lit(m) {
  return chain(m, 'yamaLit', (s) => { s.vertexShader = 'varying vec2 vPane;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPane=uv;'); s.fragmentShader = 'varying vec2 vPane;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec2 p=vPane; float a=exp(-(p.x*p.x*1.1+(p.y-1.9)*(p.y-1.9)*.34)), b=exp(-(p.x*p.x*2.2+(p.y-7.4)*(p.y-7.4)*1.1)), k=smoothstep(.30,.0,abs(abs(p.x)-1.25)), t=1.-smoothstep(0.,1.3,p.y), sh=exp(-pow(abs(p.x)*(1.6+p.y*1.1),2.))*(1.-smoothstep(3.2,4.4,p.y));
      vec3 c=mix(vec3(.98,.76,.46),vec3(.72,.62,.62),smoothstep(1.,11.,p.y)); c=mix(c,vec3(1.,.95,.88),k*.6); c+=vec3(1.,.74,.36)*a*.5+vec3(1.,.84,.52)*b*.7; c=mix(c,vec3(1.25,.92,.45),sh*.6); c=mix(c,vec3(.95,.66,.32),t*.35); outgoingLight=c*.92+outgoingLight*.35; }\n#include <opaque_fragment>`); });
}

export function yamaSkins(M, T, tools) {
  tusitaSkins(M, T, tools); if (M.yamaMarble) return;
  const S = (o) => new THREE.MeshStandardMaterial(o), D = THREE.DoubleSide, tm = M.time, like = (m, o) => { const n = m.clone(); n.setValues(o); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData = m.userData; return n; };
  M.yamaMarble = marble(S({ color: 0xc8ccdf, roughness: 0.22, side: D, envMapIntensity: 0.62, emissive: 0x5a587a, emissiveIntensity: 0.16 }), { white: [1.0, 0.99, 0.985], shade: [0.80, 0.79, 0.88], vein: 0.8, gold: 0.55 }); // walls, plinths, beams, balustrades
  M.yamaPillar = marble(S({ color: 0xd0d5ea, roughness: 0.12, envMapIntensity: 0.85, emissive: 0x4a4766, emissiveIntensity: 0.1 }), { white: [1.0, 0.985, 0.97], shade: [0.76, 0.75, 0.87], vein: 1.0, gold: 0.8 }); // pillars, polished higher
  M.yamaStep = marble(S({ color: 0xb2b4c8, roughness: 0.3, side: D, envMapIntensity: 0.6 }), { white: [1, 1, 1], shade: [0.84, 0.83, 0.9], vein: 0.5, gold: 0 }); // the face of a step, darker than its tread
  M.yamaGlow = marble(S({ color: 0xaaa7c6, roughness: 0.3, side: D, envMapIntensity: 0.5, emissive: 0xffc890, emissiveIntensity: 0.05 }), { white: [1, 0.99, 0.97], shade: [0.88, 0.84, 0.86], vein: 0.5, gold: 0.8 }); // the inner walls, warm from the lamps
  const gl = (o, k) => brilliant(S({ color: 0xffffff, roughness: 0.06, metalness: 0, side: D, ...o }), tm, k);
  M.yamaGlass = panes(gl({ transparent: true, opacity: 0.8 }, { cells: 0.16, tilt: 0.1, alpha: 0.8, edge: 0.05, glow: 0.05, fire: 0.35, tint: [0.70, 0.74, 1.02], low: [0.36, 0.40, 0.74] })); // roofs
  M.yamaLight = gl({}, { cells: 0.3, tilt: 0.2, edge: 0.3, glow: 0.05, fire: 0.6, tint: [0.80, 0.82, 1.0], low: [0.42, 0.46, 0.78] }); // cut glass in panels
  // gold: deep and warm, with a clean light edge
  const gold = (from, o) => { const m = like(from, { side: D, emissive: 0x8a5c10, emissiveIntensity: 0.22, ...o }); return sunny(m); };
  M.yamaGold = gold(M.gold, { color: 0xffd889, envMapIntensity: 1.35, roughness: 0.24 }); M.yamaLeaf = gold(M.goldPlain, { emissiveIntensity: 0.34, color: 0xffdf96, envMapIntensity: 1.4, roughness: 0.18 }); M.yamaWork = gold(M.gold, { color: 0xffd27c, envMapIntensity: 1.25, roughness: 0.28, normalMap: M.goldBig.normalMap });
  M.yamaDeep = gold(M.gold, { color: 0xe8b258, envMapIntensity: 1.05, roughness: 0.34 }); // the ground behind carved work, one shade deeper, so that the carving stands out
  M.yamaInner = gold(M.goldPlain, { color: 0xffd98a, emissive: 0xb87a1c, emissiveIntensity: 0.42, roughness: 0.22 }); // gold that stands near the lamps
  M.yamaPetal = S({ color: 0xffd98c, metalness: 0.78, roughness: 0.2, side: D, envMapIntensity: 1.35, emissive: 0xa87a24, emissiveIntensity: 0.36 }); // large petals of gold, which would mirror the dark ground
  M.yamaPane = lit(S({ color: 0x3a2a22, roughness: 0.35, side: D, envMapIntensity: 0.4 })); M.yamaPane.userData.noCast = true; // light behind a doorway
  M.yamaFloor = S({ color: 0xd6d2dc, metalness: 0, roughness: 0.14, envMapIntensity: 0.8, emissive: 0x4a4766, emissiveIntensity: 0.08 }); tools.polish(M.yamaFloor); /* one-sided, because the mirror looks up through it from below */ plates(marble(M.yamaFloor, { white: [1, 0.995, 0.99], shade: [0.80, 0.80, 0.88], vein: 0.7, gold: 0 }), 6.4);
  M.yamaLotus = S({ color: 0xffffff, roughness: 0.2, side: D, emissive: 0xffd9b0, emissiveIntensity: 0.5 }); // petals of the lotus lamps
  M.yamaScale = like(M.naga, { map: (() => { const t = T.scales([64, 84, 122], [186, 206, 228], [255, 206, 110], 0.95); t.repeat.set(0.36, 0.36); return t; })(), color: 0xffffff, metalness: 0.35, roughness: 0.25, envMapIntensity: 1.3, emissive: 0x2c3450, emissiveIntensity: 0.3 });
  M.yamaRock = like(M.rockPearl, { color: new THREE.Color(1.34, 1.33, 1.46) });
  M.yamaGem = S({ color: 0x9db8ff, roughness: 0.04, metalness: 0.15, emissive: 0x3a5ce8, emissiveIntensity: 0.55, flatShading: true, envMapIntensity: 1.8, side: D });
  doorLight(M, 2, 4); // the gates down to the second heaven and up to the fourth
  tools.gild(['yamaGold', 'yamaLeaf', 'yamaWork', 'yamaDeep']);
}
// What the building blocks of the other heavens wear here
const gold = (names, to) => Object.fromEntries(names.map((k) => [k, to]));
export const YAMA = { ...TUSITA, ...gold(['gold', 'goldBig', 'goldRoyal'], 'yamaGold'), ...gold(['goldPlain', 'goldSmooth', 'goldLine', 'goldGem', 'finRoyal', 'bellyRoyal'], 'yamaLeaf'), ...gold(['goldCarved', 'friezeRoyal', 'laceGem'], 'yamaWork'), wallRoyal: 'yamaMarble', panelRoyal: 'yamaMarble', spandrel: 'yamaMarble', glowPane: 'yamaPane', goldInner: 'yamaInner', scaleRoyal: 'yamaScale',
  ...gold(['tileRoyal', 'tile', 'tileSilver', 'tileWhite', 'scaleSilver'], 'yamaGlass'), ...gold(['stoneRoyal', 'railRoyal', 'opalRail', 'opalStone', 'crystalWall', 'marble', 'glassPearl', 'carved', 'glassFacet'], 'yamaMarble'), ...gold(['columnRoyal', 'columnCrystal', 'glassShaft', 'column'], 'yamaPillar'), riserRoyal: 'yamaStep', wallAmber: 'yamaGlow', glassClear: 'yamaLight',
  ...gold(['floorRoyal', 'floorGlass', 'floorPearl', 'floor', 'hallFloor'], 'yamaFloor'), ...gold(['gemIceBlue', 'emerald', 'sapphire', 'gemAzure', 'gemEmerald', 'gemRose', 'gemAmethyst', 'gemTurquoise'], 'yamaGem'), velvet: 'yamaWork', gemRed: 'yamaGem', rock: 'yamaRock', rockRoyal: 'yamaRock', rockPearl: 'yamaRock',
  ...gold(['bloomGold', 'bloomGlass', 'pink', 'peach', 'bloomRose', 'bloomDeep', 'bloomLilac', 'bloomPearl', 'bloomMist', 'bloomMagnolia'], 'bloomWhite') };
// Balustrades stay marble: only their golden net shines. The ground of a gable is gold
export const MARBLED = { panelRoyal: 'yamaMarble' }, GILDED = { panelRoyal: 'yamaDeep', wallRoyal: 'yamaWork' };
