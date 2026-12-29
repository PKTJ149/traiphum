// Surfaces of the highest heaven: white crystal, pale lavender diamond tiles, sapphire, and far more gold than in heaven 5.
import { doorLight } from '../../art/doorlight.js';
import * as THREE from 'three';
import { gemSkins, jewel, GEM } from '../h5/skins.js';
import { westSkins } from '../west/skins.js';

// What the parts shared with heaven 5 wear here
export const ROYAL = { ...GEM, gold: 'goldRoyal', naga: 'scaleRoyal',  goldPlain: 'goldLine', goldBig: 'goldRoyal', goldSmooth: 'goldLine', tile: 'tileRoyal', tileGem: 'tileRoyal', crystalWall: 'wallRoyal', opalStone: 'stoneRoyal', opalRail: 'railRoyal', columnCrystal: 'columnRoyal', laceGem: 'friezeRoyal', emerald: 'gemIceBlue', gemEmerald: 'gemIceBlue', sapphire: 'gemIceBlue', gemAzure: 'gemIceBlue', gemRose: 'gemIceBlue', gemAmethyst: 'gemIceBlue',
  marble: 'stoneRoyal', pink: 'bloomRoyal', peach: 'bloomRoyal', bloomRose: 'bloomRoyal', bloomDeep: 'bloomRoyal', bloomLilac: 'bloomRoyal', bloomPearl: 'bloomRoyal', bloomMist: 'bloomRoyal', bloomWhite: 'bloomRoyal', leaf: 'leafRoyal', leafTrue: 'leafRoyal', rock: 'rockRoyal', grass: 'lawnRoyal', water: 'waterRoyal', floorGlass: 'floorRoyal', starLamp: 'lampRoyal', lotusLight: 'lotusWhite', lotusPale: 'lotusWhite' };

// Clear crystal seen from outside: tall streaks of light that wander with the eye, over broad quiet facets
export function crystal(m, time, { freq, deep, mid, streak, facet, inner }) {
  const own = { cA: { value: new THREE.Vector4(freq, streak, facet, inner) }, cD: { value: new THREE.Vector3(...deep) }, cM: { value: new THREE.Vector3(...mid) } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, own); s.uniforms.uGt = time;
    s.vertexShader = 'varying vec3 vJp,vJn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJp=(modelMatrix*vec4(position,1.)).xyz; vJn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = 'varying vec3 vJp,vJn; uniform float uGt; uniform vec4 cA; uniform vec3 cD,cM; vec3 gC; float ch(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }\n' + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `{ vec3 n=normalize(vJn),V=normalize(cameraPosition-vJp),a=abs(n); bool top=a.y>.8; vec3 T=top?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)+vec3(1e-4,0.,0.)); vec2 q=top?vJp.xz:vec2(dot(vJp,T),vJp.y);
        vec2 r=mat2(.7071,.7071,-.7071,.7071)*q*.34, id=floor(r), f=fract(r)-.5; float w=max(fwidth(r.x),fwidth(r.y)), nr=1.-smoothstep(.2,.8,w), h=ch(id), tri=f.x>f.y?ch(id+7.3):h, fc=mix(.5,tri,nr);
        float x=q.x*cA.x*2.+dot(V,T)*2.6, fw=1.-smoothstep(.5,1.7,fwidth(x)*2.), s1=pow(.5+.5*sin(x),2.), s2=pow(.5+.5*sin(x*2.7+1.3+.5*sin(q.y*.13)),7.), s3=pow(.5+.5*sin(x*.43+.8),1.6); float k=top?.6:mix(.36,s1*.42+s3*.3+s2*.65,fw);
        k=mix(.62,k,cA.y)+(fc-.5)*cA.z; float gl=pow(1.-abs(dot(n,V)),2.5); vec3 c=mix(cD,cM,smoothstep(0.,.55,k)); c=mix(c,vec3(1.,.995,1.03),smoothstep(.5,1.05,k)); c+=(.5+.5*cos(6.283*(tri+dot(n,V)+vec3(0.,.33,.67)))-.5)*.07*nr; c=mix(c,cD*.92,gl*.45);
        gC=c; diffuseColor.rgb=c; }\n#include <roughnessmap_fragment>`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=gC*gC*cA.w;'); };
  m.customProgramCacheKey = () => 'royalCrystal'; return m;
}
// Cut glass and diamond: what you see in it is the sky behind, bent by every facet and split into its colours, with a bright cut along the edges.
// cells: facets per metre, tilt: how steeply they are cut, flute: ribs per metre of a pillar, alpha: how much of the stone itself covers what lies behind it
export function brilliant(m, time, { cells = 0.5, tilt = 0.5, ior = 1.45, flute = 0, alpha = 1, edge = 0.4, glow = 0.08, tint = [0.93, 0.95, 1.05], low = [0.34, 0.36, 0.72], fire = 0.5 }) {
  const own = { bA: { value: new THREE.Vector4(cells, tilt, ior, flute) }, bB: { value: new THREE.Vector4(alpha, edge, glow, fire) }, bT: { value: new THREE.Vector3(...tint) }, bL: { value: new THREE.Vector3(...low) } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, own); s.uniforms.uGt = time;
    s.vertexShader = 'varying vec3 vJp,vJn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJp=(modelMatrix*vec4(position,1.)).xyz; vJn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = 'varying vec3 vJp,vJn; uniform float uGt; uniform vec4 bA,bB; uniform vec3 bT,bL; vec3 bN,bV,b0,b2; float bK,bH,bF; float bh(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }\n' + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `{ bV=normalize(cameraPosition-vJp); b0=normalize(vJn); if(dot(b0,bV)<0.) b0=-b0; vec3 a=abs(b0),T,B; vec2 q; if(a.y>.8){ T=vec3(1.,0.,0.); B=vec3(0.,0.,1.); q=vJp.xz; } else if(a.x>a.z){ T=vec3(0.,0.,1.); B=vec3(0.,1.,0.); q=vJp.zy; } else { T=vec3(1.,0.,0.); B=vec3(0.,1.,0.); q=vJp.xy; }
        q=mat2(.7071,.7071,-.7071,.7071)*q*bA.x; { vec3 t=T; T=.7071*(t+B); B=.7071*(B-t); } vec2 id=floor(q), c=fract(q)-.5, e=abs(c); float w=max(fwidth(q.x),fwidth(q.y)), me=max(e.x,e.y); bF=1.-smoothstep(.2,.8,w);
        vec2 d=me<.2?vec2(0.):e.x>e.y?vec2(sign(c.x),0.):vec2(0.,sign(c.y)); bH=bh(id+d*.37); float h1=bh(id+11.7); vec3 n=b0+bA.y*bF*(T*(d.x+(bH-.5)*.6)+B*(d.y+(h1-.5)*.6));
        if(bA.w>0.&&a.y<.8){ vec3 t=normalize(vec3(b0.z,0.,-b0.x)); float x=dot(vJp,t)*bA.w, f=1.-smoothstep(.5,1.6,fwidth(x)*3.); n+=t*.75*sin(x*6.283)*f; }
        bN=normalize(n); b2=normalize(-b0+.9*(T*(bH-.5)+B*(h1-.5))); bK=(smoothstep(.5-.045-w,.5-.01,me)+.7*(1.-smoothstep(.0,.03+w,abs(me-.2))))*bF; diffuseColor.rgb*=bT*.42; }\n#include <roughnessmap_fragment>`)
      .replace('#include <opaque_fragment>', `{ vec3 I=-bV, t1=refract(I,bN,1./bA.z); if(dot(t1,t1)<.1) t1=reflect(I,bN); vec3 rr=reflect(I,bN), in2=reflect(t1,b2), sp=vec3(.09,.05,-.07)*bB.w; float fr=.05+.95*pow(1.-clamp(dot(bN,bV),0.,1.),4.);
        #ifdef ENVMAP_TYPE_CUBE_UV
        vec3 tr=vec3(textureCubeUV(envMap,normalize(t1+sp),.12).r,textureCubeUV(envMap,t1,.12).g,textureCubeUV(envMap,normalize(t1-sp),.12).b), ir=textureCubeUV(envMap,in2,.1).rgb, re=textureCubeUV(envMap,rr,.04).rgb;
        #else
        vec3 tr=vec3(.7,.7,.95), ir=vec3(.9), re=vec3(1.);
        #endif
        vec3 g=tr*.52+ir*.5; float l=dot(g,vec3(.3,.5,.2)); g=mix(bL*(.45+l*.7),g*1.12,smoothstep(.22,.95,l+(bH-.5)*.55*bF)); vec3 rain=.5+.5*cos(6.283*(dot(bN,bV)*1.7+bH*.8+vec3(0.,.33,.67))); g=mix(g,g*(.55+rain*.95),bB.w*.42*bF);
        g=g*bT*(1.-fr)+re*fr; float tw=fract(bH*13.+dot(bV,vec3(2.3,4.1,3.3))*1.6+uGt*.04), on=smoothstep(.86,.93,tw)*smoothstep(1.,.94,tw)*bF; float dl=dot(outgoingLight,vec3(.3,.5,.2));
        outgoingLight=g*(.62+.3*min(dl*1.4,1.2))+outgoingLight*.32+bK*bB.y*vec3(.95,.97,1.08)*(.4+.6*min(dl*1.5,1.))+on*vec3(1.1,1.05,1.2)*.9+bT*bB.z; diffuseColor.a=clamp(bB.x+fr*.5+bK*.35+on*.4,0.,1.); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'brilliant'; return m;
}
export function burnish(m) { // deep bronze in everything that faces down or away from the light, a clean bright edge on what faces up
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 wn=inverseTransformDirection(normal,viewMatrix), wr=reflect(-normalize(inverseTransformDirection(vViewPosition,viewMatrix)),wn); float l=dot(outgoingLight,vec3(.3,.55,.15)), d=smoothstep(-.75,.55,wr.y*.6+wn.y*.6); outgoingLight*=mix(vec3(.62,.45,.25),vec3(1.10,1.02,.88),d); outgoingLight=mix(outgoingLight,vec3(l)*vec3(1.14,1.,.72),smoothstep(.5,1.8,l)*.5)+vec3(.050,.030,.006); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'burnish';
}
export function royalSkins(M, T, tools) {
  gemSkins(M, T, tools); westSkins(M, T, tools); if (M.tileRoyal) return; doorLight(M, 5); /* the gate down to the fifth heaven */ // the gate is dressed in the marble of the white city
  const S = (o) => new THREE.MeshStandardMaterial(o), D = THREE.DoubleSide, tm = M.time, like = (m, o) => { const n = m.clone(); n.setValues(o); return n; };
  // The palace is built twice as large as anything else, so its stones are cut larger too: cells counts facets per metre
  M.tileRoyal = jewel(S({ color: 0xffffff, roughness: 0.12, metalness: 0.1, side: D, envMapIntensity: 1.25 }), tm, { cells: 0.36, tilt: 0.16, colors: [[0.46, 0.51, 0.86], [0.38, 0.43, 0.82], [0.58, 0.55, 0.90]], diamonds: 0.16, lead: 0.02, fire: 0.18, glint: 1.8, inner: 0.16, deep: 0.36 });
  const cr = (o, k) => crystal(S({ color: 0xffffff, side: D, metalness: 0.04, ...o }), tm, k);
  M.wallRoyal = cr({ roughness: 0.1, envMapIntensity: 0.9 }, { freq: 0.5, deep: [0.44, 0.45, 0.76], mid: [0.76, 0.75, 0.95], streak: 0.85, facet: 0.34, inner: 0.1 });
  M.stoneRoyal = cr({ roughness: 0.12, envMapIntensity: 0.75 }, { freq: 0.2, deep: [0.66, 0.67, 0.90], mid: [0.85, 0.86, 0.98], streak: 0.42, facet: 0.16, inner: 0.05 });
  M.riserRoyal = cr({ roughness: 0.2, envMapIntensity: 0.6 }, { freq: 0.2, deep: [0.50, 0.50, 0.76], mid: [0.66, 0.66, 0.88], streak: 0.3, facet: 0.12, inner: 0.03 });
  M.columnRoyal = cr({ roughness: 0.07, envMapIntensity: 1.0, side: THREE.FrontSide }, { freq: 0.8, deep: [0.42, 0.44, 0.76], mid: [0.76, 0.77, 0.96], streak: 1, facet: 0.12, inner: 0.09 });
  M.waterRoyal = S({ color: 0x9ed6de, roughness: 0.05, metalness: 0.12, transparent: true, opacity: 0.72, normalMap: M.goldPlain.normalMap, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.1 }); M.waterRoyal.userData.noCast = true;
  M.lawnRoyal = like(M.lawn, { color: new THREE.Color(1.42, 1.42, 1.66) }); M.lawnRoyal.onBeforeCompile = M.lawn.onBeforeCompile; M.lawnRoyal.customProgramCacheKey = M.lawn.customProgramCacheKey;
  for (const [to, from, col] of [['bloomRoyal', 'bloomWhite', [1.3, 1.3, 1.36]], ['leafRoyal', 'leafTrue', [0.62, 0.74, 0.66]]]) { M[to] = like(M[from], { color: M[from].color.clone().multiply(new THREE.Color(...col)) }); M[to].onBeforeCompile = M[from].onBeforeCompile; M[to].customProgramCacheKey = M[from].customProgramCacheKey; M[to].userData = M[from].userData; }
  M.stoneShadeRoyal = S({ color: 0x5f8fae, roughness: 0.5 }); M.goldGem = like(M.goldPlain, { side: D, color: 0xf6cf98 });
  M.railRoyal = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.05, envMapIntensity: 1.35 }), tm, { cells: 1.3, tilt: 0.12, colors: [[0.94, 0.94, 1.0], [0.84, 0.86, 1.0], [0.98, 0.94, 1.0]], fire: 0.28, glint: 1.8, inner: 0.24, deep: 0.22 });
  // cut diamonds set in a net of gold: friezes, bargeboards and gable fields
  M.friezeRoyal = jewel(S({ color: 0xffffff, roughness: 0.07, metalness: 0.12, side: D, envMapIntensity: 1.35 }), tm, { cells: 0.62, tilt: 0.3, colors: [[0.90, 0.92, 1.0], [0.74, 0.82, 1.0], [0.96, 0.90, 1.0]], diamonds: 0.45, lead: 0.15, fire: 0.38, glint: 3, inner: 0.24, deep: 0.22 });
  M.panelRoyal = jewel(S({ color: 0xffffff, roughness: 0.07, metalness: 0.08, side: D, envMapIntensity: 1.3 }), tm, { cells: 0.3, tilt: 0.3, colors: [[0.72, 0.78, 1.0], [0.84, 0.82, 1.0], [0.62, 0.70, 0.98]], diamonds: 0.4, lead: 0.035, fire: 0.4, glint: 2.4, inner: 0.3, deep: 0.22 });
  // gold like old champagne: pale where it catches the sky, bronze where it looks down
  M.goldRoyal = like(M.gold, { side: D, color: 0xf3c98c, envMapIntensity: 1.15, roughness: 0.25 }); M.goldLine = like(M.goldPlain, { side: D, color: 0xf6cf98, envMapIntensity: 1.2, roughness: 0.2 }); M.goldCarved = like(M.gold, { side: D, color: 0xe9bb78, envMapIntensity: 1.1, roughness: 0.3, normalMap: M.goldBig.normalMap });
  for (const k of ['goldRoyal', 'goldLine', 'goldCarved']) burnish(M[k]);
  M.goldInner = like(M.goldPlain, { side: D, emissive: 0xff9226, emissiveIntensity: 0.32 }); // the lining of the portal, lit by the altar
  M.fireRoyal = S({ color: 0xfff0c0, emissive: 0xffc660, emissiveIntensity: 2.6, roughness: 0.3, side: D }); M.fireRoyal.userData.noCast = true;
  M.lampRoyal = S({ color: 0xffe0a0, emissive: 0xffb84e, emissiveIntensity: 2.0, roughness: 0.2, flatShading: true }); M.lampRoyal.userData.noCast = true;
  M.lampCut = jewel(S({ color: 0xffffff, roughness: 0.03, metalness: 0.1, flatShading: true, envMapIntensity: 1.7 }), tm, { cells: 1.1, tilt: 0.3, colors: [[0.96, 0.97, 1.0], [0.82, 0.88, 1.0], [1.0, 0.93, 0.98]], fire: 0.6, glint: 3.4, inner: 0.42, deep: 0.16 });
  M.lampGlass = jewel(S({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.34, depthWrite: false, flatShading: true, envMapIntensity: 1.8 }), tm, { cells: 1.4, tilt: 0.3, fire: 0.7, glint: 3, inner: 0.3, clear: true }); M.lampGlass.userData.noCast = true; // the shell of a lantern
  M.gemIceBlue = S({ color: 0xa8c6ff, roughness: 0.04, metalness: 0.15, emissive: 0x4f7cf0, emissiveIntensity: 0.42, flatShading: true, envMapIntensity: 1.8 });
  M.veilRoyal = jewel(S({ color: 0xe4e0ff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false, side: D, envMapIntensity: 1.4 }), tm, { cells: 0.25, tilt: 0.05, fire: 0.3, glint: 0.9, inner: 0.14, clear: true }); M.veilRoyal.userData.noCast = true; // tall panes behind the columns
  M.floorRoyal = like(M.floorGlass, { color: 0xf0efff, emissiveIntensity: 0.16 }); M.floorRoyal.onBeforeCompile = M.floorGlass.onBeforeCompile; M.floorRoyal.customProgramCacheKey = M.floorGlass.customProgramCacheKey;
  M.rockRoyal = like(M.rockMoss, { color: new THREE.Color(1.9, 1.86, 2.1) }); M.rockRoyal.onBeforeCompile = M.rockMoss.onBeforeCompile; M.rockRoyal.customProgramCacheKey = M.rockMoss.customProgramCacheKey;
  // clear glass and diamond, for the palace, its guest houses and the covered bridges
  const gl = (o, k) => brilliant(S({ color: 0xffffff, roughness: 0.06, metalness: 0, side: D, ...o }), tm, k), see = { transparent: true, opacity: 0.6 };
  M.glassBody = gl({}, { cells: 0.34, tilt: 0.42, edge: 0.2, glow: 0.0, tint: [0.60, 0.68, 1.02], low: [0.16, 0.18, 0.60] }); // plinths, beams and balustrades
  M.scaleRoyal = gl({ ...see, side: THREE.FrontSide }, { cells: 1.1, tilt: 0.4, alpha: 0.62, edge: 0.34, glow: 0.04, fire: 0.7, tint: [0.62, 0.84, 1.08], low: [0.10, 0.28, 0.66] }); M.bellyRoyal = gl({}, { cells: 0.7, tilt: 0.3, edge: 0.3, glow: 0.05, tint: [0.90, 0.94, 1.08], low: [0.40, 0.46, 0.84] }); M.finRoyal = gl({}, { cells: 1.2, tilt: 0.4, edge: 0.5, glow: 0.06, fire: 0.9, tint: [0.84, 0.95, 1.12], low: [0.26, 0.44, 0.86] }); // the nagas: scales, belly, crest
  M.glassWall = gl(see, { cells: 0.26, tilt: 0.3, alpha: 0.46, edge: 0.2, glow: 0.0, flute: 0.22, tint: [0.56, 0.66, 1.02], low: [0.16, 0.18, 0.62] });
  M.glassPillar = gl({ ...see, side: THREE.FrontSide }, { cells: 0.3, tilt: 0.12, alpha: 0.4, edge: 0.1, glow: 0.0, flute: 0.8, ior: 1.6, fire: 0.8, tint: [0.66, 0.74, 1.04], low: [0.18, 0.20, 0.64] });
  M.glassStep = gl({ roughness: 0.16 }, { cells: 0.5, tilt: 0.1, edge: 0.1, glow: 0.0, tint: [0.52, 0.56, 0.90], low: [0.2, 0.2, 0.56] });
  M.glassRoof = gl(see, { cells: 0.62, tilt: 0.34, alpha: 0.5, edge: 0.26, glow: 0.0, tint: [0.50, 0.60, 1.02], low: [0.16, 0.20, 0.66] }); // roof of the bridges: you see the sky through it
  M.bloomGold = like(M.bloomWhite, {}); { const map = T.blossom([[255, 224, 128], [250, 208, 96], [255, 238, 176], [232, 182, 74]], 97, 210, 12); M.bloomGold.setValues({ map, emissiveMap: map, emissiveIntensity: 0.34, metalness: 0.1, color: new THREE.Color(1.0, 0.98, 0.84) }); M.bloomGold.onBeforeCompile = M.bloomWhite.onBeforeCompile; M.bloomGold.customProgramCacheKey = M.bloomWhite.customProgramCacheKey; M.bloomGold.userData = M.bloomWhite.userData; }
  M.medalEntry = like(M.medalLake, { roughness: 0.5 }); // the lotus in the floor of the entrance: not polished, so that it is seen from the side as well
  // Silver blossom shines like metal, glass blossom is pale, cold and clear with bright rims
  const flower = (name, cols, seed, n, size, o) => { const map = T.blossom(cols, seed, n, size, 'rgb(238,243,255)'); M[name] = like(M.bloomWhite, {}); M[name].setValues({ map, emissiveMap: map, ...o }); for (const k of ['onBeforeCompile', 'customProgramCacheKey', 'userData']) M[name][k] = M.bloomWhite[k]; };
  const silver = [[[242, 243, 246], [214, 217, 224], [255, 255, 255], [184, 189, 200]], 101, 200, 12, { emissiveIntensity: 0.44, metalness: 0.22, roughness: 0.32, envMapIntensity: 1.1, color: new THREE.Color(1.06, 1.05, 1.0) }]; flower('bloomSilver', ...silver); flower('bloomRoyal', ...silver);
  flower('bloomGlass', [[170, 220, 255], [214, 240, 255], [118, 190, 250], [186, 196, 255], [232, 250, 255]], 103, 104, 19, { emissiveIntensity: 0.46, metalness: 0.1, roughness: 0.05, envMapIntensity: 1.9, color: new THREE.Color(0.87, 0.99, 1.13) });
  { const map = T.blossomCut([[170, 220, 255], [214, 240, 255], [118, 190, 250], [186, 196, 255], [232, 250, 255]], 103, 104, 19), sway = M.bloomWhite.onBeforeCompile; M.bloomGlass.setValues({ map, emissiveMap: map }); // clear petals: they bend the light into its colours, and single ones flash when you move
    M.bloomGlass.onBeforeCompile = (s, r) => { sway(s, r); s.fragmentShader = 'float gh(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float d=abs(dot(normal,V)), h=gh(floor(vMapUv*17.)+3.), near=1.-smoothstep(.02,.09,fwidth(vMapUv.x)*2.); vec3 rain=.5+.5*cos(6.283*(d*1.3+h*.9+vec3(0.,.33,.67))); outgoingLight*=mix(vec3(1.),.72+.56*rain,.42); outgoingLight+=pow(1.-d,3.)*vec3(.10,.14,.22);
      float tw=fract(h*9.+dot(V,vec3(5.3,7.1,3.7))), on=smoothstep(.9,.96,tw)*smoothstep(1.,.97,tw); outgoingLight+=on*near*vec3(.75,.85,1.)*step(.5,gh(floor(vMapUv*17.)+9.)); vec2 q=floor(vMapUv*3.+vMapUv.yx*2.); float t2=fract(gh(q+5.)*11.+dot(V,vec3(9.1,13.3,6.7))), o2=smoothstep(.93,.97,t2)*smoothstep(1.,.98,t2); outgoingLight+=o2*(1.-near)*vec3(.8,.92,1.); }\n#include <opaque_fragment>`); }; M.bloomGlass.customProgramCacheKey = () => 'bloomGlass'; }
  M.barkSilver = like(M.barkTrue, { color: 0xa9adb8 }); M.barkSilver.onBeforeCompile = M.barkTrue.onBeforeCompile; M.barkSilver.customProgramCacheKey = M.barkTrue.customProgramCacheKey; M.barkSilver.userData = M.barkTrue.userData;
  M.leafDeep = like(M.leafTrue, { color: M.leafTrue.color.clone().multiply(new THREE.Color(0.86, 0.98, 0.72)) }); M.leafDeep.onBeforeCompile = M.leafTrue.onBeforeCompile; M.leafDeep.customProgramCacheKey = M.leafTrue.customProgramCacheKey; M.leafDeep.userData = M.leafTrue.userData;
  // the realm of Mara: the same crystal gone dark
  M.maraStone = jewel(S({ color: 0xffffff, roughness: 0.08, metalness: 0.2, side: D, envMapIntensity: 1.2 }), tm, { cells: 0.4, tilt: 0.14, colors: [[0.24, 0.13, 0.40], [0.16, 0.10, 0.32], [0.36, 0.14, 0.42]], fire: 0.2, glint: 2, inner: 0.22, deep: 0.2 });
  M.maraTile = jewel(S({ color: 0xffffff, roughness: 0.1, metalness: 0.15, side: D, envMapIntensity: 1.2 }), tm, { cells: 0.6, tilt: 0.24, colors: [[0.42, 0.10, 0.36], [0.28, 0.10, 0.44], [0.56, 0.14, 0.34]], lead: 0.03, fire: 0.2, glint: 2.2, inner: 0.24, deep: 0.2 });
  tools.gild(['goldGem', 'goldRoyal', 'goldLine', 'goldCarved', 'goldInner']);
}
export const MARA = { tileRoyal: 'maraTile', wallRoyal: 'maraStone', stoneRoyal: 'maraStone', columnRoyal: 'maraStone', railRoyal: 'maraStone' };
// What the palace, its guest houses and the covered bridges are cut from
export const GLASS = { stoneRoyal: 'glassBody', wallRoyal: 'glassWall', columnRoyal: 'glassPillar', riserRoyal: 'glassStep' };
export const GLASS_ROOF = { ...GLASS, tileRoyal: 'glassRoof' };
