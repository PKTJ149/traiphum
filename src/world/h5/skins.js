// Glass, diamonds and gold of Nimmanarati. `jewel` cuts any material into facets that flash as you walk past.
import * as THREE from 'three';
import { westSkins } from '../west/skins.js';
import { SKIN } from '../h1/skins.js';
import { lerp } from '../../core/util.js';
import { SITES } from './layout.js';
import { doorLight } from '../../art/doorlight.js';

// What the parts shared with the other cities wear here
export const GEM = { ...SKIN.pearl, marble: 'opalStone', column: 'opalStone', carved: 'opalRail', step: 'stepGlass', floor: 'floorGlass', hallFloor: 'floorGlass', wallStone: 'crystalWall', pearl: 'crystalWall', opal: 'crystalWall', ivory: 'opalStone', panelWhite: 'crystalWall', panelIvory: 'crystalWall', panel: 'laceGem',
  tile: 'tileGem', tileWhite: 'tileGem', tileSilver: 'tileGem', lace: 'laceGem', mosaic: 'gableGem', bark: 'barkTrue', emerald: 'gemEmerald', sapphire: 'gemAzure', aqua: 'gemRose', gem: 'gemAmethyst', gemRed: 'gemRose', gemPink: 'gemRose', gemBlue: 'gemAzure', gemLake: 'gemAzure', gemIce: 'diamond', crystal: 'diamond', glassPink: 'glassLilac', glassWarm: 'glassLilac', glass: 'glassLilac',
  silk: 'silkLilac', silkRose: 'silkGold', silkRed: 'silkViolet', silkBlue: 'silkSky', velvet: 'silkViolet', medal: 'medalGem', medalSouth: 'medalGem', medalLake: 'medalGem', strip: 'stripGem', stripLake: 'stripGem', pink: 'bloomRose', peach: 'bloomRose', naga: 'nagaGlass', nagaGreen: 'nagaGlass', nagaWhite: 'nagaGlass', nagaPearl: 'nagaGlass', petal: 'petalGem', rock: 'rockMoss',
  leaf: 'leafTrue', grass: 'lawn', pad: 'padGreen', enamel: 'crystalWall' };
// Every animal is cut from glass; only the thin rings and jewels stay gold
export const BEAST = { naga: 'nagaGlass', ivory: 'beastGlass', pearlBead: 'diamond', goldPlain: 'finGlass', gold: 'ringGold', velvet: 'laceGem', silkViolet: 'laceGem', emerald: 'gemAqua' };
// The slender spire keeps its shape: rings and needle stay gold, the slopes and the bell between them are glass.
// The city in the clouds behind the palace: nearly all glass, with little gold
export const FROST = { tileGem: 'tileFrost', gold: 'farGlass', crystalWall: 'farGlass', columnCrystal: 'farGlass', opalStone: 'farGlass', opalRail: 'farGlass', spireGlass: 'tileFrost' };
export const GLASS_SPIRE = { coffer: 'neckGlow', gold: 'spireGlass' };

const f = (v) => (+v).toFixed(4);
// Sunlight that has gone through a crystal: slanting streaks of rainbow on the floor
const PRISM = `vec3 prism(vec2 p){ vec3 o=vec3(0.); for(int i=0;i<2;i++){ float k=float(i); vec2 d=i==0?vec2(.42,.91):vec2(-.55,.83); float a=dot(p,d), b=dot(p,vec2(-d.y,d.x)); float r=b*(.21+k*.09)+sin(a*.13+k*2.)*.35+k*.37, id=floor(r), t=fract(r)-.5, h=fract(sin(id*91.7+k*17.)*4375.5), g=smoothstep(.52,.95,sin(a*(.16+.1*h)+h*40.)); float w=t*7.; o+=g*(exp(-pow(vec3(w)+vec3(.55,0.,-.55),vec3(2.))*2.6)*vec3(1.,.85,1.05)); } return o; }\n`;
// cells: facets per metre; tilt: how deep they are cut; colors: what the stones are mixed from; diamonds: share of white stones;
// lead: width of the gold between the stones; fire: rainbow; glint: brightness of the flashes; inner: light from within; clear: see-through
export function jewel(m, time, { cells = 1, tilt = 0.35, colors = null, diamonds = 0, lead = 0, fire = 0.2, glint = 2, inner = 0.2, flute = 0, clear = false, square = false, prism = 0, deep = 0.46 } = {}) {
  // numbers and colours are uniforms, so that all stones cut in the same way share one program: compiling is what makes the first visit slow
  const V = colors || [[1, 1, 1]], own = { jA: { value: new THREE.Vector4(cells, tilt, diamonds, lead) }, jB: { value: new THREE.Vector4(fire, glint, inner, flute) }, jC: { value: new THREE.Vector3(prism, deep, m.opacity) }, j0: { value: new THREE.Vector3(...V[0]) }, j1: { value: new THREE.Vector3(...(V[1] || V[0])) }, j2: { value: new THREE.Vector3(...(V[2] || V[1] || V[0])) } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uGt = time; Object.assign(s.uniforms, own);
    s.vertexShader = 'varying vec3 vJp,vJn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vJp=(modelMatrix*vec4(position,1.)).xyz; vJn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = `varying vec3 vJp,vJn; uniform float uGt; uniform vec4 jA,jB; uniform vec3 jC,j0,j1,j2; float jh(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
      vec3 gN,gV,gC; float gH,gF,gL,gS,gA;\n${prism ? PRISM : ''}` + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `{ vec3 a=abs(vJn),T,B; vec2 q; if(a.y>.8){ T=vec3(1.,0.,0.); B=vec3(0.,0.,1.); q=vJp.xz; } else if(a.x>a.z){ T=vec3(0.,0.,1.); B=vec3(0.,1.,0.); q=vJp.zy; } else { T=vec3(1.,0.,0.); B=vec3(0.,1.,0.); q=vJp.xy; }
        ${square ? '' : 'q=mat2(.7071,.7071,-.7071,.7071)*q; { vec3 t=T; T=.7071*(t+B); B=.7071*(B-t); }'} q*=jA.x;
        vec2 id=floor(q), c=fract(q)-.5, e=abs(c); float w=max(fwidth(q.x),fwidth(q.y)), m=max(e.x,e.y); gF=1.-smoothstep(.22,.75,w); gL=jA.w>0.?smoothstep(.5-jA.w-w*.6,.5-jA.w+w*.6,m)*mix(.35,1.,gF):0.;
        vec2 d=m<.17?vec2(0.):e.x>e.y?vec2(sign(c.x),0.):vec2(0.,sign(c.y)); gH=jh(id+d*.37+floor(vJp.y*.01)*7.); float h1=jh(id+11.);
        vec3 n=normalize(vJn); { vec3 cp=vJp-(T*c.x+B*c.y)/jA.x; vec3 cv=normalize(cameraPosition-cp); gA=dot(cv,vec3(2.3,4.1,3.3))*1.6; float x=abs(c.x),y=abs(c.y); gS=exp(-(x*x+y*y)*26.)*exp(-min(x,y)*34.)+exp(-(x*x+y*y)*90.); }
        n+=jA.y*(T*(d.x+(gH-.5)*.5)+B*(d.y+(h1-.5)*.5)); gN=normalize(mix(vJn,n,gF*(1.-gL))); gV=normalize(cameraPosition-vJp);
        vec3 fr=.5+.5*cos(6.2832*(dot(gN,gV)*1.6+h1*.55+vec3(0.,.33,.67))); gC=${colors ? `mix(j0,mix(j1,j2,step(.55,h1)),smoothstep(.2,.7,fract(h1*5.3)))` : 'diffuseColor.rgb'};
        float di=jA.z>0.?step(1.-jA.z,fract(h1*9.7)):0.; gC=mix(gC,vec3(.93,.95,1.),di*mix(.25,.9,gF)); gC=mix(gC,gC*.55+fr*.62,jB.x*mix(.6,1.,gF)); ${flute ? `{ vec3 T0=abs(vJn.x)>abs(vJn.z)?vec3(0.,0.,1.):vec3(1.,0.,0.); float hx=dot(vJp,T0)*jB.w+dot(gV,T0)*2.2+(gH-.5)*.9+vJp.y*.06, fw=smoothstep(1.4,.35,fwidth(hx)*3.); vec3 x=hx+vec3(-.07,0.,.07), b=pow(.5+.5*sin(x*3.1),vec3(2.))*.55+pow(.5+.5*sin(x*7.9+1.7),vec3(5.))*.75; gC=mix(gC,mix(vec3(.17,.22,.42),vec3(.98,1.,1.08),mix(vec3(.42),clamp(b,0.,1.),fw)),.78*(1.-step(.8,abs(vJn.y)))); }` : ''} ${deep ? `gC*=mix(vec3(1.-jC.y,1.-jC.y*.88,1.-jC.y*.42),vec3(1.04),clamp(pow(1.-abs(dot(gV,gN)),1.4)*1.5+di*.35*gF,0.,1.));` : ''} diffuseColor.rgb=mix(gC,vec3(1.,.70,.32),gL); }
        #include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.24,gL);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,1.,gL);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(gN,0.)).xyz)*faceDirection;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fc=abs(dot(gN,gV)); totalEmissiveRadiance+=gC*jB.z*(.35+.9*fc*fc)*mix(.6,1.,gF)*(1.-gL); ${prism ? `if(vJn.y>.8) totalEmissiveRadiance+=prism(vJp.xz)*jC.x;` : ''} float tw=fract(gH*13.+gA+uGt*.05*(.5+gH)), on=smoothstep(.84,.92,tw)*smoothstep(1.,.93,tw); totalEmissiveRadiance+=mix(vec3(1.),gC+.35,.35)*jB.y*on*(gS*1.5+.10)*gF*(1.-gL*.6); }`)
      .replace('#include <opaque_fragment>', clear ? `{ float fr=pow(1.-abs(dot(gV,normalize(vJn))),2.6), sp=dot(totalSpecular,vec3(.33)); diffuseColor.a=clamp(jC.z+fr*.55+sp*.55+gL*.9,0.,.96); }\n#include <opaque_fragment>` : '#include <opaque_fragment>');
  };
  const key = 'jewel' + [!!prism, !!deep, !!colors, !!flute, clear, square].join(); m.customProgramCacheKey = () => key; return m;
}
// Matter taking shape from light: the thing grows from its foot to its tip, stays for a while, dissolves, and begins again.
export const CYCLE = 46, GROW = 15, STAY = 36, FADE = 42; // seconds
export const growth = (t, off) => { t = (t + off) % CYCLE; const s = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }; return t < STAY ? s(0, GROW) : 1 - s(STAY, FADE); };
export const GROWTH = (off) => `float gt=mod(uGt+${typeof off === 'string' ? off : f(off)},${f(CYCLE)}), gp=gt<${f(STAY)}?smoothstep(0.,${f(GROW)},gt):1.-smoothstep(${f(STAY)},${f(FADE)},gt);`;
function forming(m, time, { off, y0, y1 }) {
  const own = { value: new THREE.Vector3(off, y0, y1) }, old = m.onBeforeCompile, k0 = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = (s) => { old?.call(m, s); s.uniforms.uGt = time; s.uniforms.jF = own;
    s.vertexShader = 'varying vec3 vFp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = (s.fragmentShader.includes('uniform float uGt') ? '' : 'uniform float uGt;\n') + 'uniform vec3 jF; varying vec3 vFp; float gEdge;\n' + s.fragmentShader.replace('#include <map_fragment>', `{ ${GROWTH('jF.x')} vec3 b=floor(vFp*5.); float n=fract(sin(dot(b,vec3(12.98,78.23,37.71)))*43758.5), e=(vFp.y-jF.y)/(jF.z-jF.y)+n*.10, cut=gp*1.16-.04; if(e>cut) discard; gEdge=smoothstep(cut-.13,cut,e)*(1.-step(.9995,gp)); }\n#include <map_fragment>`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(2.6,1.75,.8)*gEdge*gEdge;'); };
  m.customProgramCacheKey = () => 'form' + k0; m.userData.noCast = true; return m;
}

const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
const texture = (c, k, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(k, k); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const TAU = Math.PI * 2;
// One floor tile, painted twice: once in colour, once as a mask that says where it is metal
function paintFloor(x, S, C, gold) {
  x.fillStyle = C.base; x.fillRect(0, 0, S, S); const u = S / 8;
  if (!gold) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const g = x.createLinearGradient(i * u, j * u, (i + 1) * u, (j + 1) * u), k = (i * 5 + j * 3) % 4; g.addColorStop(0, C.glass[k]); g.addColorStop(0.5, C.glass[(k + 1) % 4]); g.addColorStop(1, C.glass[(k + 2) % 4]); x.fillStyle = g; x.fillRect(i * u, j * u, u, u); }
  const line = (w, col) => { x.strokeStyle = col; x.lineWidth = w; for (let i = 0; i <= 8; i += 2) { x.beginPath(); x.moveTo(i * u, 0); x.lineTo(i * u, S); x.moveTo(0, i * u); x.lineTo(S, i * u); x.stroke(); } x.lineWidth = w * 0.45; for (let i = -8; i <= 8; i += 2) { x.beginPath(); x.moveTo(i * u, 0); x.lineTo(i * u + S, S); x.moveTo(i * u, S); x.lineTo(i * u + S, 0); x.stroke(); } };
  line(S / 170, C.gold);
  const bud = (r0, r1, w) => { x.beginPath(); x.moveTo(r0, 0); x.bezierCurveTo(r0 + (r1 - r0) * 0.2, w, r0 + (r1 - r0) * 0.62, w * 1.1, r1, 0); x.bezierCurveTo(r0 + (r1 - r0) * 0.62, -w * 1.1, r0 + (r1 - r0) * 0.2, -w, r0, 0); };
  const lotus = (X, Y, r) => { for (const [n, o, a, b, w, q] of [[12, 0.5, 0.3, 1, 0.19, 0], [12, 0, 0.24, 0.82, 0.17, 1], [8, 0, 0.1, 0.5, 0.15, 2]]) for (let k = 0; k < n; k++) { x.save(); x.translate(X, Y); x.rotate(((k + o) / n) * TAU); bud(a * r, b * r, w * r); x.fillStyle = C.petal[q]; x.fill(); x.lineWidth = r * 0.03; x.strokeStyle = C.gold; x.stroke(); x.restore(); } x.fillStyle = C.gold; x.beginPath(); x.arc(X, Y, r * 0.17, 0, 7); x.fill(); gem(X, Y, r * 0.12, 0); };
  const gem = (X, Y, r, q) => { x.fillStyle = C.gold; x.beginPath(); x.moveTo(X, Y - r * 1.5); x.lineTo(X + r * 1.5, Y); x.lineTo(X, Y + r * 1.5); x.lineTo(X - r * 1.5, Y); x.fill(); x.fillStyle = C.gem[q % 3]; x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.fill(); };
  lotus(S / 2, S / 2, u * 1.55); for (const X of [0, S]) for (const Y of [0, S]) lotus(X, Y, u * 1.1);
  for (let i = 0; i <= 8; i += 2) for (let j = 0; j <= 8; j += 2) if ((i + j) % 8 !== 0 || (i === 4) !== (j === 4)) gem(i * u, j * u, u * 0.13, i / 2 + j);
}

// Floor of the pictures: clear lavender glass in large plates, thin gold lines, a small cut stone where they meet
function paintClear(x, S, C) {
  x.fillStyle = C.base; x.fillRect(0, 0, S, S); const u = S / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g = x.createLinearGradient(i * u, j * u, (i + 1) * u, (j + 1) * u), k = (i * 3 + j * 5) % 4; g.addColorStop(0, C.glass[k]); g.addColorStop(0.5, C.glass[(k + 1) % 4]); g.addColorStop(1, C.glass[(k + 2) % 4]); x.fillStyle = g; x.fillRect(i * u, j * u, u, u); }
  x.strokeStyle = C.thin; x.lineWidth = S / 520; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo((i + 0.5) * u, 0); x.lineTo((i + 0.5) * u, S); x.moveTo(0, (i + 0.5) * u); x.lineTo(S, (i + 0.5) * u); x.stroke(); }
  x.strokeStyle = C.gold; x.lineWidth = S / 230; for (let i = 0; i <= 4; i += 2) { x.beginPath(); x.moveTo(i * u, 0); x.lineTo(i * u, S); x.moveTo(0, i * u); x.lineTo(S, i * u); x.stroke(); }
  const dia = (X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.fill(); }; for (let i = 0; i <= 4; i += 2) for (let j = 0; j <= 4; j += 2) { dia(i * u, j * u, u * 0.12, C.gold); dia(i * u, j * u, u * 0.078, C.gem[(i / 2 + j / 2) % 2]); }
}

export function gemSkins(M, T, tools) {
  westSkins(M, T, tools); if (M.diamond) return;
  const S = (o) => new THREE.MeshStandardMaterial(o), P = (o) => new THREE.MeshPhysicalMaterial(o), like = (m, o) => { const n = m.clone(); n.setValues(o); return n; }, rep = (t, k) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(k, k); return c; }, D = THREE.DoubleSide, tm = M.time;
  doorLight(M, 4, 6); // the gates down to the fourth heaven and up to the highest
  // single stones
  M.diamond = jewel(S({ color: 0xf4f8ff, roughness: 0.03, metalness: 0.25, flatShading: true, envMapIntensity: 1.5 }), tm, { cells: 5, tilt: 0.3, fire: 0.55, glint: 3.4, inner: 0.24 });
  M.gemEmerald = S({ color: 0x0fae6a, roughness: 0.05, metalness: 0.3, emissive: 0x06a05a, emissiveIntensity: 0.5, flatShading: true });
  M.gemAmethyst = S({ color: 0x9a4cf0, roughness: 0.05, metalness: 0.25, emissive: 0x7a2ee0, emissiveIntensity: 0.55, flatShading: true }); M.gemAzure = S({ color: 0x3f7cf6, roughness: 0.05, metalness: 0.25, emissive: 0x2a5cf0, emissiveIntensity: 0.55, flatShading: true }); M.gemRose = S({ color: 0xff7fb4, roughness: 0.05, metalness: 0.2, emissive: 0xf0508c, emissiveIntensity: 0.5, flatShading: true });
  M.petalFacet = jewel(S({ color: 0xffffff, roughness: 0.06, metalness: 0.08, side: D, envMapIntensity: 1.4 }), tm, { deep: 0, cells: 1.1, tilt: 0.3, colors: [[1.0, 0.72, 0.90], [0.84, 0.72, 1.0], [1.0, 0.90, 0.97]], fire: 0.4, glint: 2.4, inner: 0.55 });
  M.gemVioletFlat = jewel(S({ color: 0xffffff, roughness: 0.08, metalness: 0.2 }), tm, { deep: 0, cells: 2.2, tilt: 0.16, colors: [[0.52, 0.36, 0.96], [0.36, 0.30, 0.92], [0.72, 0.50, 1.0]], fire: 0.25, glint: 1.6, inner: 0.25 }); M.gemRoseFlat = jewel(S({ color: 0xffffff, roughness: 0.08, metalness: 0.2 }), tm, { deep: 0, cells: 2.2, tilt: 0.16, colors: [[1.0, 0.62, 0.84], [0.92, 0.70, 1.0]], fire: 0.25, glint: 1.6, inner: 0.3 });
  // glass
  M.glassPane = jewel(S({ color: 0xdfe6ff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: D, envMapIntensity: 1.7 }), tm, { cells: 0.9, tilt: 0.05, fire: 0.6, glint: 0.9, inner: 0.08, clear: true }); M.glassPane.userData.noCast = true;
  M.crystalWall = jewel(S({ color: 0xffffff, roughness: 0.07, metalness: 0.08, envMapIntensity: 1.3, side: D }), tm, { cells: 0.5, tilt: 0.1, colors: [[0.74, 0.76, 0.95], [0.66, 0.70, 0.93], [0.82, 0.75, 0.94]], fire: 0.26, glint: 1.8, inner: 0.19, flute: 0.8 });
  M.crystalShard = jewel(S({ color: 0xffffff, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, transparent: true, opacity: 0.72, side: THREE.FrontSide, flatShading: true }), tm, { cells: 0.5, tilt: 0.3, colors: [[0.86, 0.84, 1.0], [0.78, 0.66, 1.0], [1.0, 0.80, 0.94]], fire: 0.5, glint: 2.4, inner: 0.42, clear: true });
  M.spireGlass = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.12, envMapIntensity: 1.5 }), tm, { cells: 1.15, tilt: 0.28, colors: [[0.76, 0.79, 0.97], [0.62, 0.68, 0.95], [0.86, 0.75, 0.96]], diamonds: 0.45, fire: 0.36, glint: 3, inner: 0.26 });
  M.neckGlow = S({ color: 0xa89ae0, roughness: 0.1, metalness: 0.2, emissive: 0xd8c4ff, emissiveIntensity: 0.4 });
  M.glassLilac = S({ color: 0xd6d4f4, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.4, emissive: 0xb0a0e8, emissiveIntensity: 0.26, side: D, flatShading: true });
  M.lotusGem = S({ vertexColors: true, roughness: 0.05, metalness: 0.05, side: D, emissive: 0xc870c0, emissiveIntensity: 0.24, envMapIntensity: 1.3 });
  M.glassGold = S({ color: 0xffe6b0, roughness: 0.05, metalness: 0.2, emissive: 0xffb44a, emissiveIntensity: 0.75, side: D, flatShading: true });
  M.glowGem = jewel(S({ color: 0xffd9a0, roughness: 0.08, metalness: 0, side: D }), tm, { deep: 0, cells: 1.7, tilt: 0.2, colors: [[1.0, 0.80, 0.50], [1.0, 0.66, 0.62], [0.90, 0.70, 1.0]], lead: 0.05, fire: 0.2, glint: 1.4, inner: 0.95 });
  M.cupCrystal = jewel(S({ color: 0xffffff, roughness: 0.06, metalness: 0.15, envMapIntensity: 1.5 }), tm, { deep: 0, cells: 0.22, tilt: 0.12, colors: [[0.80, 0.86, 1.0], [0.62, 0.70, 0.98], [0.92, 0.80, 1.0]], fire: 0.4, glint: 1.6, inner: 0.22, flute: 0.35 });
  M.columnCrystal = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.08, envMapIntensity: 1.45 }), tm, { cells: 0.36, tilt: 0.09, colors: [[0.76, 0.79, 0.97], [0.66, 0.71, 0.94], [0.84, 0.76, 0.95]], fire: 0.34, glint: 2, inner: 0.2, flute: 1.5 });
  M.domeGlass = jewel(S({ color: 0xffffff, roughness: 0.06, metalness: 0.05, side: D }), tm, { deep: 0, cells: 0.8, tilt: 0.3, colors: [[0.72, 0.80, 1.0], [0.92, 0.82, 1.0], [0.82, 0.92, 1.0]], fire: 0.6, glint: 1.6, inner: 0.85 });
  M.grotto = S({ color: 0x6c80b4, roughness: 0.16, metalness: 0.2, envMapIntensity: 1.2, emissive: 0x3c5080, emissiveIntensity: 0.2 });
  // roof: rows of cut stones set in gold, about one in five a diamond
  M.tileGem = jewel(S({ color: 0xffffff, roughness: 0.07, metalness: 0.12, side: D, envMapIntensity: 1.35 }), tm, { cells: 0.95, tilt: 0.3, colors: [[0.50, 0.58, 0.93], [0.39, 0.49, 0.91], [0.66, 0.58, 0.94]], diamonds: 0.34, fire: 0.36, glint: 3, inner: 0.22 });
  M.tileFrost = jewel(S({ color: 0xffffff, roughness: 0.1, metalness: 0.12, side: D, envMapIntensity: 1.2 }), tm, { cells: 0.8, tilt: 0.28, colors: [[0.50, 0.60, 0.94], [0.42, 0.53, 0.92], [0.62, 0.62, 0.95]], diamonds: 0.2, lead: 0.03, fire: 0.18, glint: 2, inner: 0.24 });
  M.farGlass = jewel(S({ color: 0xffffff, roughness: 0.1, metalness: 0.1, side: D, envMapIntensity: 0.95 }), tm, { deep: 0.52, cells: 0.5, tilt: 0.14, colors: [[0.44, 0.56, 0.96], [0.37, 0.50, 0.94], [0.54, 0.56, 0.96]], fire: 0.14, glint: 1.4, inner: 0.16 });
  M.goldFrost = like(M.goldPlain, { color: 0xf2dcb8, metalness: 0.55, roughness: 0.3 });
  M.gableGem = jewel(S({ color: 0xffffff, roughness: 0.08, metalness: 0.08, side: D, envMapIntensity: 1.25 }), tm, { cells: 0.62, tilt: 0.22, colors: [[0.74, 0.77, 0.97], [0.62, 0.68, 0.94], [0.84, 0.75, 0.96]], lead: 0.018, fire: 0.32, glint: 1.8, inner: 0.32 });
  M.laceGem = jewel(S({ color: 0xffffff, roughness: 0.07, metalness: 0.08, side: D, envMapIntensity: 1.3 }), tm, { cells: 0.8, tilt: 0.26, colors: [[0.54, 0.60, 0.95], [0.44, 0.51, 0.92], [0.66, 0.57, 0.95]], diamonds: 0.2, fire: 0.36, glint: 2.4, inner: 0.27 });
  // stone that has almost become glass
  M.opalStone = jewel(S({ color: 0xffffff, roughness: 0.06, metalness: 0.06, envMapIntensity: 1.3, side: D }), tm, { cells: 0.6, tilt: 0.12, colors: [[0.74, 0.77, 0.95], [0.66, 0.70, 0.92], [0.83, 0.76, 0.95]], fire: 0.32, glint: 1.4, inner: 0.16, flute: 0.8 });
  M.opalRail = jewel(S({ color: 0xffffff, roughness: 0.04, metalness: 0.08, envMapIntensity: 1.5 }), tm, { cells: 1.7, tilt: 0.16, colors: [[0.80, 0.83, 1.0], [0.68, 0.74, 0.97], [0.90, 0.80, 0.99]], fire: 0.42, glint: 2, inner: 0.24 });
  // walkways you can look through, and the panes in the railings
  M.deckGlass = jewel(S({ color: 0xffffff, roughness: 0.03, metalness: 0.05, transparent: true, opacity: 0.44, side: D, envMapIntensity: 1.5 }), tm, { cells: 0.4, tilt: 0.02, colors: [[0.72, 0.78, 0.98], [0.62, 0.70, 0.96], [0.82, 0.74, 0.98]], square: true, fire: 0.3, glint: 1.4, inner: 0.16, clear: true, prism: 0.42 }); M.deckGlass.userData.noCast = true;
  M.railPane = jewel(S({ color: 0xe6ebff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false, side: D, envMapIntensity: 1.6 }), tm, { cells: 1.4, tilt: 0.05, fire: 0.6, glint: 0.8, inner: 0.1, clear: true }); M.railPane.userData.noCast = true;
  M.lotusPale = S({ color: 0xffd6e8, roughness: 0.05, metalness: 0.05, side: D, emissive: 0xff9cc8, emissiveIntensity: 0.42, envMapIntensity: 1.3 });
  M.innerGlass = jewel(S({ color: 0xffffff, roughness: 0.1, metalness: 0.05, side: D, envMapIntensity: 0.9 }), tm, { cells: 0.5, tilt: 0.12, colors: [[0.40, 0.45, 0.84], [0.32, 0.38, 0.80], [0.54, 0.46, 0.86]], fire: 0.25, glint: 1.2, inner: 0.34 });
  M.starLamp = S({ color: 0xffe2a4, emissive: 0xffc868, emissiveIntensity: 2.3, roughness: 0.2, flatShading: true });
  // animals
  M.nagaGlass = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.08, side: D, envMapIntensity: 1.55 }), tm, { cells: 1.5, tilt: 0.34, colors: [[0.74, 0.79, 0.98], [0.60, 0.70, 0.96], [0.86, 0.77, 0.98]], diamonds: 0.25, fire: 0.42, glint: 3, inner: 0.2 });
  M.beastGlass = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.06, side: D, envMapIntensity: 1.5 }), tm, { cells: 2.2, tilt: 0.15, colors: [[0.80, 0.84, 1.0], [0.70, 0.77, 0.98], [0.90, 0.82, 0.99]], fire: 0.38, glint: 1.8, inner: 0.22 });
  M.finGlass = jewel(S({ color: 0xffffff, roughness: 0.05, metalness: 0.15, side: D, envMapIntensity: 1.5 }), tm, { cells: 2.4, tilt: 0.12, colors: [[0.98, 0.93, 0.90], [0.86, 0.86, 0.99], [1.0, 0.90, 0.80]], fire: 0.3, glint: 2, inner: 0.26 });
  M.ringGold = M.goldPlain; M.gemAqua = S({ color: 0x5fe6ff, roughness: 0.05, metalness: 0.1, emissive: 0x30c0ff, emissiveIntensity: 1.1, flatShading: true });
  // pale pink ground under the trees, and lotus leaves of clear green glass
  M.petalBed = S({ vertexColors: true, color: 0xffdfe9, roughness: 0.85, side: D, emissive: 0xffc4d8, emissiveIntensity: 0.12 });
  M.padGlass = S({ vertexColors: true, color: 0xa9e2d6, roughness: 0.06, metalness: 0.05, side: D, envMapIntensity: 1.4, transparent: true, opacity: 0.78, emissive: 0x4fb0a4, emissiveIntensity: 0.12 });
  // floors of glass and of gold
  const paint = (k, C, gold) => { const col = canvas(1024, 1024, (x) => paintFloor(x, 1024, C, gold)), G = gold ? '#003cff' : '#0048b0', B = gold ? '#0046ff' : '#000a00', msk = canvas(1024, 1024, (x) => paintFloor(x, 1024, { base: B, glass: [B, B, B, B], gold: G, petal: gold ? ['#000a00', '#000a00', '#000a00'] : [B, B, B], gem: ['#000a00', '#000a00', '#000a00'] }, gold)); const a = texture(col, 0.125, true), b = texture(msk, 0.125); M[k] = S({ map: a, roughness: 1, roughnessMap: b, metalness: 1, metalnessMap: b, emissiveMap: a, emissive: 0xffffff, emissiveIntensity: gold ? 0.06 : 0.12 }); };
{ const N = '#001400', col = canvas(1024, 1024, (x) => paintClear(x, 1024, { base: '#b7bdda', glass: ['#b0b8d8', '#bcbfde', '#c3bede', '#b2bfdc'], thin: '#ccd2ee', gold: '#ffcf78', gem: ['#12b878', '#7f9cff'] })), msk = canvas(1024, 1024, (x) => paintClear(x, 1024, { base: N, glass: [N, N, N, N], thin: N, gold: '#0048b0', gem: ['#000a00', '#000a00'] })), a = texture(col, 0.125, true), b = texture(msk, 0.125); M.floorGlass = S({ map: a, roughness: 1, roughnessMap: b, metalness: 1, metalnessMap: b, emissiveMap: a, emissive: 0xffffff, emissiveIntensity: 0.12, color: 0xdde2fa }); }
  paint('floorGold', { base: '#e2ac50', glass: [], gold: '#fbd88e', petal: ['#8f6fe0', '#f2ecff', '#f29cc4'], gem: ['#7a30e0', '#2f6cf0', '#ff5f9c'] }, true);
  M.stepGlass = jewel(S({ color: 0xffffff, roughness: 0.04, metalness: 0.08, envMapIntensity: 1.35 }), tm, { cells: 0.5, tilt: 0.012, colors: [[0.66, 0.70, 0.92], [0.60, 0.66, 0.92], [0.73, 0.69, 0.92]], square: true, fire: 0.05, glint: 0.8, inner: 0.17, prism: 0.32 });
  { const [md, mm] = T.medalOf('#aab6f0', '#d8dcfa', '#12b878', ['#ffe4ee', '#f0c878']); M.medalGem = like(M.medal, { map: md, roughnessMap: mm, metalnessMap: mm }); const [sd, sm] = T.stripOf('#a9b0ea', '255,250,255', '#f6c8dc', '#12b878'); M.stripGem = like(M.strip, { map: sd, roughnessMap: sm, metalnessMap: sm }); }
  for (const k of ['floorGlass', 'floorGold', 'medalGem', 'stripGem']) tools.polish(M[k]);
  { const m = M.floorGlass, old = m.onBeforeCompile, k0 = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = function (s, r) { old?.call(m, s, r); s.vertexShader = 'varying vec3 vPr;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPr=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = 'varying vec3 vPr;\n' + PRISM + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=prism(vPr.xz)*.34;'); }; m.customProgramCacheKey = () => 'prism' + k0; }
  M.medalGem.metalness = 0.6; M.barkGold = jewel(S({ color: 0xffffff, roughness: 0.12, metalness: 0.15, envMapIntensity: 1.3 }), tm, { deep: 0, cells: 2.4, tilt: 0.18, colors: [[0.96, 0.86, 0.82], [0.86, 0.80, 0.90], [1.0, 0.90, 0.78]], fire: 0.2, glint: 1.4, inner: 0.16 });
  // silk, blossom, water creatures
  const silk = (k, c, e) => (M[k] = S({ color: c, roughness: 0.34, metalness: 0.25, side: D, emissive: e, emissiveIntensity: 0.3 })); silk('silkLilac', 0xc9a4ea, 0x4a2468); silk('silkViolet', 0x8a5ad0, 0x2c1058); silk('silkGold', 0xf0c070, 0x5a3408); silk('silkSky', 0xa8c8f4, 0x24406a);
  const bloom = (k, cols, seed, n, size) => { const map = T.blossom(cols, seed, n, size); M[k] = like(M.pink, { map, emissiveMap: map, emissiveIntensity: 0.56 }); M[k].onBeforeCompile = M.pink.onBeforeCompile; };
  bloom('bloomRose', [[255, 218, 232], [255, 228, 239], [254, 208, 226], [255, 240, 246]], 71, 116, 18); bloom('bloomPearl', [[255, 238, 244], [255, 226, 237], [255, 246, 249], [253, 214, 228]], 73, 110, 18); bloom('bloomMist', [[255, 224, 236], [255, 236, 244], [254, 214, 229], [255, 245, 249]], 79, 120, 16);
  bloom('bloomDeep', [[247, 142, 192], [252, 174, 210], [238, 116, 174], [255, 206, 226]], 83, 190, 13); bloom('bloomWhite', [[255, 255, 255], [246, 246, 250], [255, 244, 248], [226, 232, 226]], 91, 210, 12); M.rockMoss = like(M.rockWild, { color: new THREE.Color(1.3, 1.34, 1.42), normalScale: new THREE.Vector2(2.1, 2.1), roughness: 0.82, emissive: 0x222a34, emissiveIntensity: 0.25 }); M.rockMoss.onBeforeCompile = M.rockWild.onBeforeCompile; M.rockMoss.customProgramCacheKey = M.rockWild.customProgramCacheKey; M.barkTrue = like(M.bark, { color: 0x86705c, emissive: 0x1e140c, emissiveIntensity: 0.4 }); M.padGreen = like(M.pad, { color: 0xc8f0b8, roughness: 0.3, emissive: 0x1c4a18, emissiveIntensity: 0.35 }); { const map = T.sprigs(41, 62, (t, R) => { const k = lerp(0.62, 1.1, t) * lerp(0.86, 1.14, R()), y = R() * t; return [lerp(96, 186, y) * k, lerp(134, 194, y) * k, lerp(52, 88, y) * k]; }, 46, 0.46); M.leafTrue = like(M.leaf, { map, emissiveMap: map, emissiveIntensity: 0.36 }); } bloom('bloomLilac', [[196, 166, 246], [214, 190, 252], [176, 142, 236], [234, 218, 255]], 97, 128, 16); bloom('bloomMagnolia', [[255, 255, 252], [250, 250, 246]], 101, 5, 58); M.leafTrue.onBeforeCompile = M.leaf.onBeforeCompile; M.lawn = like(M.grass, {}); M.lawn.onBeforeCompile = M.grass.onBeforeCompile; // green leaves and deep pink blossom between the pale trees
  M.coralGem = jewel(S({ color: 0xffd0da, roughness: 0.1, metalness: 0.05, emissive: 0xffa0b8, emissiveIntensity: 0.35 }), tm, { deep: 0, cells: 3, tilt: 0.12, fire: 0.1, glint: 0.8, inner: 0.12 });
  M.petalGem = S({ vertexColors: true, roughness: 0.08, metalness: 0.05, side: D, emissive: 0xffa8c4, emissiveIntensity: 0.3 });
  M.lotusLight = S({ vertexColors: true, roughness: 0.14, metalness: 0.05, side: D, emissive: 0xff8fb8, emissiveIntensity: 0.55 });
  M.lotusWhite = S({ vertexColors: true, roughness: 0.14, metalness: 0.05, side: D, emissive: 0xffeef4, emissiveIntensity: 0.42 });
  M.petalWhite = S({ vertexColors: true, roughness: 0.5, metalness: 0, side: D, emissive: 0xfff6ea, emissiveIntensity: 0.22 });
  M.haloLight = S({ color: 0xffe9c0, emissive: 0xffd898, emissiveIntensity: 2.2 }); M.haloLight.userData.noCast = true;
  // gems that circle high above the palace
  for (const [k, from] of [['skyRose', 'gemRose'], ['skyAmethyst', 'gemAmethyst'], ['skyDiamond', null]]) { M[k] = from ? like(M[from], {}) : S({ color: 0xffffff, roughness: 0.03, metalness: 0.2, emissive: 0xd8ccff, emissiveIntensity: 0.55, flatShading: true }); }
  tools.gild(['floorGold']);
  // the same materials once more for every place where something takes shape out of light
  SITES.forEach((q, i) => { for (const k of ['gold', 'goldPlain', 'spireGlass', 'beastGlass', 'finGlass', 'opalRail', 'petalBed', 'neckGlow', 'tileGem', 'crystalWall', 'glowGem', 'laceGem', 'opalStone', 'diamond', 'gemAmethyst', 'gemAzure', 'gemRose', 'floorGold', 'silkViolet', 'barkGold', 'lamp', 'glassLilac', 'grass', 'silkLilac', 'lotusGem']) { const m = M[k].clone(); m.onBeforeCompile = /^(floorGold)$/.test(k) ? () => {} : M[k].onBeforeCompile; if (M[k].customProgramCacheKey && Object.hasOwn(M[k], 'customProgramCacheKey')) m.customProgramCacheKey = M[k].customProgramCacheKey; M[k + 'Form' + i] = forming(m, tm, q); m.envMap = M[k].envMap; }
    for (const [k, b] of [['bloomRose', 'bloomForm'], ['bloomMist', 'bloomLeafForm'], ['bloomMist', 'bloomMistForm']]) { const m = M[k].clone(); m.onBeforeCompile = M[k].onBeforeCompile; M[b + i] = forming(m, tm, q); } });
}
export const formSkin = (i) => ({ ...Object.fromEntries(['gold', 'goldPlain', 'spireGlass', 'beastGlass', 'finGlass', 'opalRail', 'petalBed', 'neckGlow', 'tileGem', 'crystalWall', 'glowGem', 'laceGem', 'opalStone', 'diamond', 'gemAmethyst', 'gemAzure', 'gemRose', 'floorGold', 'silkViolet', 'barkGold', 'lamp', 'glassLilac', 'grass', 'silkLilac', 'lotusGem'].map((k) => [k, k + 'Form' + i])),
  bark: 'barkGoldForm' + i, goldSmooth: 'goldPlainForm' + i, coffer: 'neckGlowForm' + i, marble: 'opalStoneForm' + i, column: 'opalStoneForm' + i, pearl: 'crystalWallForm' + i, tile: 'tileGemForm' + i, lace: 'laceGemForm' + i, mosaic: 'laceGemForm' + i, floor: 'floorGoldForm' + i, emerald: 'gemAmethystForm' + i, gem: 'gemAmethystForm' + i, sapphire: 'gemAzureForm' + i, aqua: 'gemRoseForm' + i, crystal: 'diamondForm' + i, pearlBead: 'diamondForm' + i, glow: 'glowGemForm' + i, pink: 'bloomForm' + i, leaf: 'bloomLeafForm' + i, medal: 'floorGoldForm' + i, silk: 'silkLilacForm' + i, velvet: 'silkVioletForm' + i });
