// What makes this heaven different: things take shape out of light. A vimana, a tree and a chariot grow, stay a while and dissolve again.
import * as THREE from 'three';
import { box, loft, lathe, tube, sheet, circlePoly, rectPoly, leaf } from '../../core/geo.js';
import { E, C } from '../../core/sdf.js';
import { post } from '../../core/map.js';
import { rng } from '../../core/util.js';
import * as F from '../figures.js';
import { gardenTree } from '../trees.js';
import { ISLE, SITES, PAL, T2, TAU } from './layout.js';
import { GROWTH, formSkin, CYCLE } from './skins.js';
import { G, lozenge, prasat, gemStone, flowerBowl, spireOf, lotusLight } from './parts.js';

export function maker(c, silk) { // a deva with both hands stretched out over what is being made
  F.put(c, F.sculpt('maker' + silk, [[silk, [C([0, 0.94, 0], [0, 0.5, 0.01], 0.128, 0.15), C([0, 0.5, 0.01], [0, 0.05, 0], 0.15, 0.2), E([0, 0.05, -0.08], [0.26, 0.05, 0.3]), C([-0.13, 0.9, -0.05], [-0.26, 0.2, -0.2], 0.03, 0.07), C([0.13, 0.9, -0.05], [0.3, 0.12, -0.26], 0.03, 0.07)], 0.05, 0.04]]));
  F.upper('mk' + silk, c, 1.1, [[-0.27, 1.16, 0.2], [-0.24, 1.3, 0.46]], [[0.27, 1.1, 0.22], [0.26, 1.16, 0.5]], { silk });
}
export function hamsa(c, s = 1) { // clear glass bird of heaven with long tail feathers, flying towards +z
  c.at(0, 0, 0, 0, s, () => { c.add('beastGlass', tube([[0, 0.1, -1.1], [0, 0, -0.5], [0, 0, 0.2], [0, 0.18, 0.75], [0, 0.55, 1.1], [0, 0.85, 1.2], [0, 0.95, 1.42]], [0.08, 0.3, 0.38, 0.27, 0.14, 0.13, 0.03], 12)); c.add('goldPlain', leaf(0.14, 0.42, 0.04), 0, 0.95, 1.16, Math.PI / 2, 1, 0, 0.6); c.add('gemRose', loft(circlePoly(0.04, 6), [[1, 0], [0.4, 0.05]], { top: true }), 0.12, 0.9, 1.24);
    for (const q of [-1, 1]) for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const t = k / 8; c.add(r ? 'finGlass' : 'beastGlass', leaf(0.36, (2.5 - r * 0.8) * (1 - 0.5 * t), 0.03, -0.05), q * 0.22, 0.2, 0.3 - t * 0.6, 0, [q, 1, 1], -0.2 - t * 0.35, -q * (0.42 + t * 1.25)); } for (let k = -3; k <= 3; k++) c.add('beastGlass', tube([[k * 0.05, 0, -0.9], [k * 0.22, 0.1, -1.9], [k * 0.36, -0.2, -2.9], [k * 0.42, 0.15, -3.8 + Math.abs(k) * 0.3]], [0.07, 0.09, 0.07, 0.015], 5)); });
}
function chariot(c) { // golden chariot of the sky with four wheels and a spired roof, drawn by two hamsas
  c.add('opalStone', loft(rectPoly(4.2, 6.4), [[-0.9, 1.5], [-0.2, 1.8], [0.1, 2.4], [0.3, 2.7]], { mode: 'offset', top: true, bottom: true })); c.add('tileGem', loft(rectPoly(4.2, 6.4), [[0.04, 2.0], [0.14, 2.38]], { mode: 'offset' })); for (let k = 0; k < 10; k++) for (const s of [-1, 1]) { c.add('goldPlain', leaf(0.8, 1.0, 0.1, 0.05), s * 2.35, 2.6, -2.9 + k * 0.62, (s * Math.PI) / 2); if (k % 3 === 1) gemStone(c, k % 2 ? 'emerald' : 'gemRose', s * 2.36, 2.2, -2.9 + k * 0.62, 0.2, (s * Math.PI) / 2); }
  for (const s of [-1, 1]) for (const z of [-2, 2]) c.at(s * 2.6, 1.5, z, (s * Math.PI) / 2, 1, () => { c.add('goldPlain', tube(Array.from({ length: 33 }, (_, k) => [Math.sin((k / 32) * TAU) * 1.4, Math.cos((k / 32) * TAU) * 1.4, 0]), 0.13, 7)); for (let k = 0; k < 12; k++) c.add('diamond', leaf(0.3, 1.36, 0.08), 0, 0, 0, 0, 1, 0, (k / 12) * TAU); gemStone(c, 'gemRose', 0, 0, 0.1, 0.3); });
  for (const x of [-1.6, 1.6]) for (const z of [-2.4, 0.9]) c.add('spireGlass', lathe([[0.2, 2.7], [0.17, 6.4]], 12, false), x, 0, z); c.add('gold', loft(rectPoly(4, 4.4), [[0, 6.3], [0.3, 6.6], [0.3, 6.9]], { mode: 'offset', top: true, bottom: true }), 0, 0, -0.75); c.at(0, 6.8, -0.75, 0, 1, () => spireOf(c, 2.1, { H: 6, tiers: 4, lod: 0 })); c.add('silkViolet', box(2.4, 0.5, 1.6), 0, 2.75, -1.6);
  for (const s of [-1, 1]) { c.at(s * 1.3, 2.2, 6.2, 0, 1.1, () => hamsa(c)); c.add('goldPlain', tube([[s * 0.7, 2.2, 3.2], [s * 1.3, 2.0, 5]], 0.07, 5)); }
}
export function creation(c, R) {
  const site = (P, d) => { c.zone = 'isle'; c.at(P.x, P.y, P.z, 0, 1, () => { c.add('opalStone', lathe([[d + 0.6, 0], [d + 0.6, 0.16], [d, 0.16], [d, 0.36], [0.1, 0.36]], 56)); for (const [q, y] of [[d + 0.6, 0.1], [d, 0.3]]) c.add(G, lathe([[q, y - 0.05], [q + 0.05, y], [q, y + 0.05]], 56)); }); post(P.x, P.z, d + 0.9, P.y - 1, P.y + 10); };
  const devas = (P, d, list, k = 1.5) => { c.zone = 'folk'; for (const [a, m] of list) { const X = P.x + Math.sin(a) * d, Z = P.z + Math.cos(a) * d; c.at(X, P.y, Z, a + Math.PI, k, () => maker(c, m)); post(X, Z, 0.8, P.y - 1, P.y + 3); } };
  const form = (i, P, fn) => { c.zone = 'make' + i; c.wear(formSkin(i), () => c.at(P.x, P.y + 0.36, P.z, 0, 1, fn)); }, I = ISLE;
  site(I.mk, 7.4); form(0, I.mk, () => c.at(0, 0, 0, 1.35, 1, () => prasat(c, 9, { floors: 2, top: 1.62, lod: 0, base: 1 }))); devas(I.mk, 9.6, [[1.9, 'silkLilac'], [0.75, 'silkGold'], [-1.5, 'silkSky']]);
  site(I.ea, 4.6); c.zone = 'make1g'; c.wear(formSkin(1), () => { gardenTree(c, I.ea.x, I.ea.y + 0.36, I.ea.z, 3.0, R, 'pink', { rootR: 1.6, style: 'wide' }); }); devas(I.ea, 7, [[-1.7, 'silkGold'], [-0.7, 'silkLilac']]);
  site(I.wb, 6.6); form(2, I.wb, () => c.at(0, 0, -1.6, 0, 0.86, () => c.at(0, 0, 0, 1.0, 1, () => chariot(c)))); devas(I.wb, 9, [[1.75, 'silkViolet'], [0.55, 'silkGold']]);
}

// ---------- light: ribbons that circle what is growing, and rings of light over the palace
const RING = (o, { at, r, y0, y1, n, turns, w, speed, off = null, bright = 1, tilt = 0 }) => {
  const P = [], I = [], m = 72; for (let k = 0; k < n; k++) for (let j = 0; j <= m; j++) { for (const s of [-1, 1]) P.push(j / m, s, k / n); if (j < m) { const a = (k * (m + 1) + j) * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...o.fxU, ...o.time, uP: { value: new THREE.Vector3(...at) } },
    vertexShader: `uniform vec3 uP; uniform float uT; varying float vZ,vE,vA; vec3 at(float s,float k){ float a=(s*${turns.toFixed(2)}+k)*6.2832+uT*${speed.toFixed(3)}*(.7+k*.6), q=${r.toFixed(2)}*(.72+.5*fract(k*2.7+.2))*(1.+.12*sin(a*1.7+k*9.+uT*.2)); float y=mix(${y0.toFixed(2)},${y1.toFixed(2)},fract(k*1.618)*.6+s*.4)+sin(a*2.+k*20.+uT*.4)*${(r * 0.05).toFixed(2)}; return uP+vec3(sin(a)*q,y+sin(a+k*3.)*q*${tilt.toFixed(2)},cos(a)*q); }
      void main(){ float s=position.x,k=position.z,e=.004; vec3 p=at(s,k),d=normalize(at(s+e,k)-p),v=normalize(cameraPosition-p); vec3 q=normalize(cross(d,v)); float u=length(cameraPosition-p); p+=q*position.y*max(${w.toFixed(3)},u*.0016); vE=position.y; vA=pow(max(0.,sin(3.1416*s)),.7)*(.55+.45*sin(s*40.-uT*2.+k*30.)); vec4 c=viewMatrix*vec4(p,1.); vZ=-c.z; gl_Position=projectionMatrix*c; }`,
    fragmentShader: `uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear,uFar,uT; varying float vZ,vE,vA; void main(){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r, z=uNear*uFar/(uFar-d*(uFar-uNear)), k=smoothstep(-.3,.2,z-vZ); float g=exp(-vE*vE*5.)*.55+exp(-vE*vE*60.)*1.5; ${off === null ? 'float w=1.;' : `float uGt=uT; ${GROWTH(off)} float w=.12+.88*smoothstep(0.,.06,gp)*(1.-smoothstep(.93,1.,gp));`} gl_FragColor=vec4(vec3(1.,.80,.46)*g*vA*k*w*${bright.toFixed(2)},1.); }` }));
  mesh.frustumCulled = false; o.fx.add(mesh);
};
const SPARKS = (o, { at, r, h, n, off = null, size = 0.16 }) => { // points of light rising round the thing that is being made
  const P = [], R = rng(n + r * 7); for (let k = 0; k < n; k++) P.push(R(), R(), R()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...o.fxU, ...o.time, uP: { value: new THREE.Vector3(...at) }, tD: { value: o.T.dot } },
    vertexShader: `uniform vec3 uP; uniform float uT; uniform vec2 uRes; varying float vZ,vA; void main(){ float t=fract(position.y+uT*(.02+.03*position.z)), a=position.x*6.2832+t*3.+uT*.1, q=${r.toFixed(2)}*(.35+.75*sqrt(position.z))*(1.-.35*t); vec4 p=viewMatrix*vec4(uP+vec3(sin(a)*q,t*${h.toFixed(2)},cos(a)*q),1.); vZ=-p.z; vA=sin(3.1416*t)*(.5+.5*sin(uT*3.+position.x*90.)); gl_PointSize=${size.toFixed(3)}*(.6+position.z)*uRes.y/vZ; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D tDepth,tD; uniform vec2 uRes; uniform float uNear,uFar,uT; varying float vZ,vA; void main(){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r, z=uNear*uFar/(uFar-d*(uFar-uNear)); ${off === null ? 'float w=1.;' : `float uGt=uT; ${GROWTH(off)} float w=.25+.75*smoothstep(0.,.06,gp)*(1.-smoothstep(.93,1.,gp));`} gl_FragColor=vec4(vec3(1.8,1.35,.75)*texture2D(tD,gl_PointCoord).a*vA*w*step(vZ,z),1.); }` })); m.frustumCulled = false; o.fx.add(m);
};
export function lights(o) {
  const I = ISLE; for (const [i, P, r, h] of [[0, I.mk, 8.2, 20], [1, I.ea, 6, 13], [2, I.wb, 8, 11]]) { const { off } = SITES[i]; RING(o, { at: [P.x, P.y + 0.6, P.z], r, y0: 0.6, y1: h * 0.72, n: 9, turns: 0.8, w: 0.1, speed: 0.5, off, bright: 1.25 }); SPARKS(o, { at: [P.x, P.y + 0.4, P.z], r: r * 1.15, h, n: 260, off }); }
  RING(o, { at: [PAL.x, T2.y + 112, PAL.z - 11], r: 46, y0: -10, y1: 16, n: 6, turns: 0.86, w: 0.95, speed: 0.05, bright: 1.5, tilt: 0.08 }); SPARKS(o, { at: [PAL.x, T2.y + 40, PAL.z], r: 60, h: 90, n: 300, size: 0.7 });
}
// Sunbeams that open like a fan from high above the palace
export function rays({ fx, fxU, time }, x, y, z, R, H) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...fxU, ...time, uP: { value: new THREE.Vector3(x, y, z) } },
    vertexShader: `uniform vec3 uP; varying vec2 q; varying float vZ; void main(){ q=position.xy; vec4 p=viewMatrix*vec4(uP+vec3(0.,(position.y-1.)*${(H / 2).toFixed(1)},0.),1.); p.x+=position.x*${R.toFixed(1)}; vZ=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear,uFar,uT; varying vec2 q; varying float vZ; void main(){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r, z=uNear*uFar/(uFar-d*(uFar-uNear)), k=smoothstep(-30.,40.,z-vZ);
      float t=(1.-q.y)*.5, a=q.x/(.10+t*.9), g=.5+.5*sin(a*13.+uT*.05), h=.5+.5*sin(a*29.-uT*.08+1.3); g=pow(g,3.)*.6+pow(h,4.)*.4+.10; g*=smoothstep(1.,.55,abs(a))*smoothstep(0.,.18,t)*smoothstep(1.,.35,t); gl_FragColor=vec4(vec3(1.,.90,.72)*g*k*.42,1.); }` })); m.frustumCulled = false; m.renderOrder = -1; fx.add(m);
}
