// Lake + polished hall floor (planar reflections), waterfalls, mist, clouds, petals, ribbons.
import * as THREE from 'three';
import { rng, lerp, clamp } from '../core/util.js';

// Renders the world mirrored across a horizontal plane. Only one mirror runs at a time.
export class Mirror {
  constructor(size = 768) { this.rt = new THREE.WebGLRenderTarget(size, size / 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cam = new THREE.PerspectiveCamera(); this.mat = new THREE.Matrix4(); this.h = 0; }
  update(renderer, scene, cam, h, hide) {
    const m = this.cam; this.h = h; const e = cam.matrixWorld;
    const pos = new THREE.Vector3().setFromMatrixPosition(e), rot = new THREE.Matrix4().extractRotation(e), look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(pos), up = new THREE.Vector3(0, 1, 0).applyMatrix4(rot);
    m.position.set(pos.x, 2 * h - pos.y, pos.z); m.up.set(up.x, -up.y, up.z); m.lookAt(look.x, 2 * h - look.y, look.z);
    m.near = cam.near; m.far = cam.far; m.updateMatrixWorld(); m.projectionMatrix.copy(cam.projectionMatrix);
    this.mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, h - 0.02, 0)).applyMatrix4(m.matrixWorldInverse), c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = m.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(c.x) + P[8]) / P[0], (Math.sign(c.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    c.multiplyScalar(2 / c.dot(q)); P[2] = c.x; P[6] = c.y; P[10] = c.z + 1; P[14] = c.w;
    const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); renderer.setRenderTarget(this.rt); renderer.render(scene, m); hide.forEach((o, i) => (o.visible = vis[i]));
  }
}

export const foamOf = (FALLS) => FALLS.flatMap(({ x, z, w, yaw = 0, steps }) => steps.slice(1).map(([y], k) => { const d = steps[k][1] + 0.9; return [x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, w * (y < 0 ? 0.62 : 0.4), y]; })); // spray where water lands
export function makeLake(mirror, T, sun, { foam: FOAM, x = 0, z = 40, r = 150, top = 24, sky = [0.5, 0.57, 0.7], deep = [[0.010, 0.060, 0.110], [0.020, 0.17, 0.215]], clear = 0 }) { // deep: colour of the water seen flat and from above; clear: how strongly light plays on the bottom
  const mat = new THREE.ShaderMaterial({
    uniforms: { tM: { value: mirror.rt.texture }, uM: { value: mirror.mat }, tN: { value: T.waterN }, uT: { value: 0 }, uSun: { value: sun }, uTop: { value: top }, uSky: { value: new THREE.Vector3(...sky) }, uDa: { value: new THREE.Vector3(...deep[0]) }, uDb: { value: new THREE.Vector3(...deep[1]) }, uClear: { value: clear }, uF: { value: FOAM.map((f) => new THREE.Vector3(...f)) } },
    vertexShader: `uniform mat4 uM; varying vec4 vM; varying vec3 vP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vM=uM*p; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform sampler2D tM,tN; uniform float uT,uTop,uClear; uniform vec3 uSun,uSky,uDa,uDb; uniform vec3 uF[${FOAM.length}]; varying vec4 vM; varying vec3 vP;
      void main(){ vec3 V=cameraPosition-vP; float L=length(V); V/=L; vec2 p=vP.xz;
        vec2 a=texture2D(tN,p*.055+uT*vec2(.010,.014)).xy+texture2D(tN,p*.13-uT*vec2(.017,.009)).xy+texture2D(tN,p*.36+uT*vec2(-.02,.03)).xy*.6-1.3;
        float near=1.; for(int i=0;i<${FOAM.length};i++) near+=2.2*exp(-distance(p,uF[i].xy)/uF[i].z*.9);
        a*=near; vec3 N=normalize(vec3(a.x*.20,1.,a.y*.20));
        vec2 uv=vM.xy/vM.w+vec2(a.x*.045,abs(a.y)*.05+a.y*.02)*clamp(14./L,.12,1.); vec3 R=textureLod(tM,clamp(uv,.002,.998),1.1).rgb; R=mix(R,uSky,smoothstep(uTop-2.,uTop,cameraPosition.y)); // seen from high up the mirror rests and the water takes the colour of the sky
        float f=.05+.95*pow(1.-max(dot(N,V),0.),3.6); f=clamp(f*1.05,0.,.94);
        vec3 deep=mix(uDa,uDb,pow(max(dot(N,V),0.),1.4)); if(uClear>0.){ vec2 q=p*.11+a*.06; float w=abs(texture2D(tN,q+uT*.012).x-texture2D(tN,q*1.31-uT*.010).y); deep+=uClear*vec3(.55,.95,.90)*pow(clamp(1.-w*5.,0.,1.),4.)*smoothstep(170.,30.,L); }
        vec3 c=mix(deep,R*vec3(.90,.96,1.0),f);
        vec3 H=normalize(V+uSun); c+=vec3(1.,.82,.52)*pow(max(dot(normalize(vec3(a.x*.5,1.,a.y*.5)),H),0.),260.)*2.4;
        float fo=0.; for(int i=0;i<${FOAM.length};i++){ float d=distance(p,uF[i].xy)/uF[i].z; float w=texture2D(tN,p*.16+vec2(0.,uT*.05)).x*.7+texture2D(tN,p*.42-uT*.04).y*.6; fo+=smoothstep(.5,.95,w-d*.42+.34)*smoothstep(2.2,.3,d); }
        c=mix(c,vec3(.86,.92,.98),clamp(fo,0.,.85));
        gl_FragColor=vec4(c,1.); }` });
  const g = new THREE.CircleGeometry(r, 64); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.name = 'lake'; return m;
}
// Add a soft mirror image to polished marble. U is shared by every floor; only the storey at height uMh reflects.
export function polish(mat, U) {
  if (mat.userData.gilt) mat.customProgramCacheKey = () => 'gilt' + mat.userData.gilt; // gilt: colour of the mirror image in this gold
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = 'uniform mat4 uM; varying vec4 vM; varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 wq=modelMatrix*vec4(transformed,1.); vWp=wq.xyz; vM=uM*wq;');
    s.fragmentShader = 'uniform sampler2D tM; uniform float uMk,uMh; varying vec4 vM; varying vec3 vWp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float lv=uMk*(1.-smoothstep(.03,.07,abs(vWp.y-uMh)));
      if(lv>.001 && vM.w>0.){ vec2 mu=vM.xy/vM.w; vec3 mr=vec3(0.); for(int i=0;i<4;i++) mr+=textureLod(tM,mu+vec2(0.,float(i)*.004),float(i)*.7+.6).rgb*.25;
      float mf=.16+.74*pow(1.-clamp(dot(normalize(cameraPosition-vWp),vec3(0.,1.,0.)),0.,1.),2.6); mf*=smoothstep(0.,.02,mu.x)*smoothstep(1.,.98,mu.x)*smoothstep(0.,.02,mu.y)*smoothstep(1.,.98,mu.y); float gm=clamp(metalnessFactor*1.8,0.,1.); mf=mix(mf,.72,gm); outgoingLight=mix(outgoingLight,mr*mix(vec3(1.,.97,.95),vec3(${mat.userData.gilt || '1.35,.92,.42'}),gm),mf*lv*.9); } // gold inlay reflects in gold
      #include <opaque_fragment>`); };
}

// Water as a curtain of fine strands with clear blue between them. Unlike the plain version it keeps its strands from far away, because the
// pattern is calculated for every pixel instead of being read from a picture that blurs with distance.
const CURTAIN = `uniform vec3 uTint; uniform float uT; varying vec2 vUv; varying vec3 vS; varying float vZ,vK;
  float hs(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
  void main(){ float y=vUv.y*vS.y, x=vUv.x*vS.x+vS.z*37., t=uT*2.6, w=fwidth(vUv.x*vS.x);
    float a=vn(vec2(x*.42,y*.045-t*.13)), b=vn(vec2(x*1.5+9.,y*.085-t*.34)), c=mix(vn(vec2(x*4.2,y*.16-t*.75)),.5,smoothstep(.10,.30,w)), d=mix(vn(vec2(x*11.,y*.34-t*1.5)),.5,smoothstep(.04,.12,w));
    float s=a*.40+b*.34+c*.30+d*.18, foot=smoothstep(.35,1.,vK), body=smoothstep(.44,.84,s+foot*.28);
    vec3 col=mix(vec3(.42,.62,.88),vec3(1.10,1.12,1.14),body); col+=vec3(.16)*smoothstep(.72,.95,c)*smoothstep(.5,.9,b);
    float e=smoothstep(0.,.10,vUv.x+(b-.5)*.10)*smoothstep(1.,.90,vUv.x+(a-.5)*.10);
    float al=e*mix(.30,.97,body)*smoothstep(0.,.02,vUv.y)*mix(1.,smoothstep(1.,.965,vUv.y),.8)*smoothstep(1.,.12,-vK+(b-.5)*.5*step(vK,0.)); gl_FragColor=vec4(col*uTint,al); }`;
// Ledges are never straight: how far each point of one sticks out and how high it lies, from -1 to 1. The rocks under the water use the same numbers
export const ragged = (u, j, seed) => { const f = (q) => 0.46 * Math.sin(u * 5.9 + seed * 2.1 + q * 1.9) + 0.3 * Math.sin(u * 13.3 + seed * 1.3 + q * 4.1) + 0.24 * Math.sin(u * 2.1 + q * 2.7 + seed), i = Math.floor(j), t = j - i; return (f(i) * (1 - t) + f(i + 1) * t) * Math.min(1, 0.35 + j * 0.65); };
export function makeFalls(T, FALLS, ISLES = [], curtain = false, tint = [1, 1, 1]) { // tint: the colour of the light on a curtain
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tN: { value: T.waterN }, uT: { value: 0 }, uTint: { value: new THREE.Vector3(...tint) } },
    vertexShader: `attribute vec3 aS; attribute float aK; varying vec2 vUv; varying vec3 vS; varying float vZ,vK; void main(){ vUv=uv; vS=aS; vK=aK; vec4 p=viewMatrix*modelMatrix*vec4(position,1.); vZ=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: curtain ? CURTAIN : `uniform sampler2D tN; uniform float uT; varying vec2 vUv; varying vec3 vS; varying float vZ,vK;
      void main(){ float y=vUv.y*vS.y, x=vS.x; float sp=uT*(.42+vS.z*.1);
        float a=texture2D(tN,vec2(x*.20+vS.z,y*.022-sp*.42)).x, b=texture2D(tN,vec2(x*.55+vS.z*2.,y*.055-sp*.9)).y, c=texture2D(tN,vec2(x*1.3,y*.12-sp*1.7)).x;
        float s=a*.9+b*.75+c*.45; float body=smoothstep(.72,1.25,s); float e=smoothstep(0.,.16,vUv.x+(b-.5)*.22)*smoothstep(1.,.84,vUv.x+(a-.5)*.22);
        vec3 col=mix(vec3(.42,.58,.78),vec3(1.04,1.06,1.10),body); float foot=smoothstep(.3,1.,vK); col=mix(col,vec3(1.),foot*.6);
        float al=e*mix(.52,.98,body)*smoothstep(0.,.02,vUv.y); gl_FragColor=vec4(col,al); }` });
  const P = [], U = [], S = [], K = [], I = [];
  // One ribbon of water per fall: it runs level across each step, then arcs over the lip. K = how foamy the water is there.
  const fall = ({ x, z, w, yaw = 0, pre = 1.5, steps, k: wild = 0, hang = false, rag = 0, id = 0 }, seed) => { const calm = curtain ? 0.25 : 1, open = curtain && hang; // open: the last fall ends in the air and dissolves into mist // wild: the stream widens, narrows and drifts a little from ledge to ledge
    const nx = Math.sin(yaw), nz = Math.cos(yaw), tx = nz, tz = -nx, nu = rag ? Math.max(8, Math.min(18, Math.round(w))) : 6, prof = [[-pre, steps[0][0], 0, steps[0][2] || 0, steps[0][3] || 1, 0]]; // the last two: how far the water has wandered sideways, and its width compared with w
    for (let k = 0; k + 1 < steps.length; k++) { const [y, d, o = 0, q0 = 1] = steps[k], [y1, , o1 = 0, q1 = 1] = steps[k + 1], h = y - y1, out = Math.min(1.5, 0.3 * Math.sqrt(h) + 0.1); const from = prof[prof.length - 1][0], far = d - from; if (far > 5) prof.push([from + 2.5, y, 0.12, o, q0, k], [d - 1.5, y, 0.08, o, q0, k]); prof.push([d, y, 0.18, o, q0, k]); const m = h > 9 ? 9 : 6; for (let q = 1; q <= m; q++) { const t = q / m; prof.push([d + out * Math.sqrt(t), y - h * t * (q === m ? 0.985 : 1), open && k + 2 === steps.length ? -t : 0.1 + 0.9 * t * t * t, rag ? o : o + (o1 - o) * t, q0 + (q1 - q0) * t * (rag ? 0.5 : 1), k + (k + 2 === steps.length ? 0 : t)]); } }
    const L = [0]; for (let k = 1; k < prof.length; k++) L.push(L[k - 1] + Math.hypot(prof[k][0] - prof[k - 1][0], prof[k][1] - prof[k - 1][1])); const T = L[L.length - 1], nv = prof.length - 1;
    for (let sh = 0; sh < (curtain && hang ? 1 : 2); sh++) { const b = P.length / 3; prof.forEach(([d, y, f, o, q, led], j) => { for (let i = 0; i <= nu; i++) { const u = i / nu, W = w * q * (sh ? 0.82 : 1), k = wild ? (u - 0.5) * W * (0.94 + 0.13 * calm * Math.sin(y * 0.8 / wild + seed * 1.9) + 0.06 * calm * Math.sin(y * 2.3 / wild + seed)) + W * 0.07 * calm * Math.sin(y * 0.45 / wild + seed * 3.1) + o : (u - 0.5) * W + o, wob = Math.sin(u * 9 + seed) * 0.12, e = d + sh * 0.22 + wob * (f > 0.15 ? 1 : 0) + (wild ? Math.sin(u * 5 + seed * 2.3 + y * 0.7) * 0.16 * wild : 0) + (rag ? rag * ragged(u, led, id) : 0); P.push(x + tx * k + nx * e, y + sh * 0.05 + (rag && j && j < nv ? rag * 0.5 * ragged(u + 3, led, id) : 0), z + tz * k + nz * e); U.push(u, L[j] / T); S.push(curtain ? W : rag ? k : u * W, T, (seed * 0.37 + sh * 0.5) % 1.7); // first: the width for the curtain, otherwise the place across the water, so that its streaks fall straight down
         K.push(f); } }); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i; I.push(a, a + nu + 1, a + nu + 2, a, a + nu + 2, a + 1); } }
  };
  FALLS.forEach((f, k) => fall(f, k + 1));
  ISLES.forEach(([x, y, z, r], i) => { const base = Math.atan2(-x, 20 - z); for (const [d, w] of [[0.1, 0.3], [-0.7, 0.2], [0.85, 0.16]]) { const a = base + d + (i % 3) * 0.12; fall({ x: x + Math.sin(a) * r * 0.9, z: z + Math.cos(a) * r * 0.9, yaw: a, w: r * w, steps: [[y - 0.1, r * 0.08], [y - r * 0.55, r * 0.14], [y - r * 2.1]] }, i + 20 + d); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const m = new THREE.Mesh(g, mat); m.renderOrder = 5; m.name = 'falls'; m.frustumCulled = false; return m;
}

// ---------- effects scene (drawn after the solid world, softly clipped by its depth)
const SOFT = `uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear,uFar; varying float vZ;
  float soft(float s){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r; float z=uNear*uFar/(uFar-d*(uFar-uNear)); return smoothstep(0.,s,z-vZ); }\n`;
// clouds(add, random): places every cloud; shafts: sunbeams inside a hall, each [x, y1, y0, z, length]
export function makeFx(T, puffs, fxU, { clouds: place, shafts = [], tint = [0.66, 0.74, 0.94], deep = 0.42 }) {
  const fx = new THREE.Scene(), R = rng(8), up = { uT: { value: 0 } }; const L = [];
  const add = (x, y, z, s, o = 0.9, dr = 1) => L.push({ x, y, z, s, o, id: Math.floor(R() * 6), f: R() < 0.5 ? -1 : 1, ph: R() * 6.28, dr });
  place(add, R);
  const n = L.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aA', A); g.setAttribute('aB', B); g.instanceCount = n;
  const clouds = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...fxU, ...up, tP: { value: puffs } },
    vertexShader: `attribute vec4 aA,aB; uniform float uT; varying vec2 vUv; varying float vO,vZ; void main(){ vec3 c=aA.xyz; c.x+=sin(uT*.022*aB.w+aB.z)*aA.w*.32; c.y+=sin(uT*.05+aB.z*2.)*aA.w*.02; vec4 p=viewMatrix*vec4(c,1.); p.xy+=position.xy*aA.w*vec2(1.,.72); vZ=-p.z;
      vec2 u=position.xy*.5+.5; if(aB.y<0.) u.x=1.-u.x; float id=mod(aB.x,6.); vUv=(u*.98+.01+vec2(mod(id,3.),floor(id/3.)))/vec2(3.,2.); vO=abs(aB.y)*smoothstep(1.2,aA.w*.55+2.,vZ); gl_Position=projectionMatrix*p; }`,
    fragmentShader: SOFT + `uniform sampler2D tP; varying vec2 vUv; varying float vO; void main(){ vec4 c=texture2D(tP,vUv); if(c.a<.004) discard; float k=vO*soft(clamp(vZ*.06,.8,9.)); c.rgb=mix(c.rgb,vec3(${tint.map((v) => v.toFixed(3)).join()})*c.a,clamp((vZ-60.)*${(deep * 0.0026).toFixed(5)},0.,${deep.toFixed(2)})); gl_FragColor=c*k; }` }));
  clouds.frustumCulled = false; fx.add(clouds);
  const sort = (cam) => { for (const c of L) c.d = (c.x - cam.x) ** 2 + (c.y - cam.y) ** 2 + (c.z - cam.z) ** 2; L.sort((a, b) => b.d - a.d); L.forEach((c, i) => { A.setXYZW(i, c.x, c.y, c.z, c.s); B.setXYZW(i, c.id, c.o * c.f, c.ph, c.dr); }); A.needsUpdate = B.needsUpdate = true; };

  // golden motes + drifting petals follow the player inside a wrapped box
  const M = 520, pg = new THREE.BufferGeometry(), pa = new Float32Array(M * 3), pb = new Float32Array(M * 3); for (let k = 0; k < M; k++) { pa.set([R(), R(), R()], k * 3); pb.set([R(), R(), k < 380 ? 0 : 1], k * 3); } pg.setAttribute('position', new THREE.BufferAttribute(pa, 3)); pg.setAttribute('aR', new THREE.BufferAttribute(pb, 3));
  const motes = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...fxU, ...up, uC: { value: new THREE.Vector3() }, tD: { value: T.dot } },
    vertexShader: `attribute vec3 aR; uniform float uT; uniform vec3 uC; uniform vec2 uRes; varying float vZ,vK,vA; varying vec2 vRr; void main(){ vec3 B=vec3(34.,14.,34.); vec3 q=position*B; float pe=aR.z; q+=uT*mix(vec3(.12,.10,.06),vec3(.55,-.42,.25),pe)*(.5+aR.x); q+=vec3(sin(uT*.7+aR.x*30.),sin(uT*.9+aR.y*30.)*.5,cos(uT*.6+aR.y*20.))*mix(.35,.8,pe);
      vec3 w=mod(q-uC+B*.5,B)-B*.5; vec4 p=viewMatrix*vec4(uC+w,1.); vZ=-p.z; vK=pe; vRr=vec2(uT*(1.+aR.x*2.)+aR.y*20.,aR.x); float fade=smoothstep(1.,.6,length(w/(B*.5))*.8); vA=fade*smoothstep(.6,1.8,vZ)*mix(.35+.65*sin(uT*(1.+aR.x*2.)+aR.y*40.),1.,pe); gl_PointSize=mix(.055+.05*aR.x,.12+.06*aR.x,pe)*uRes.y/vZ; gl_Position=projectionMatrix*p; }`,
    fragmentShader: SOFT + `uniform sampler2D tD; varying float vK,vA; varying vec2 vRr; void main(){ vec2 p=gl_PointCoord-.5; if(vK<.5){ float a=texture2D(tD,gl_PointCoord).a*vA*soft(.3); gl_FragColor=vec4(vec3(1.9,1.35,.6),max(a,0.)*.85); } else { float c=cos(vRr.x),s=sin(vRr.x); p=mat2(c,-s,s,c)*p; p.y/=.35+.6*abs(sin(vRr.x*.7)); float d=length(vec2(p.x,p.y*1.6+p.x*p.x*1.5)); float a=smoothstep(.46,.40,d)*vA*soft(.1); if(a<.02) discard; gl_FragColor=vec4(mix(vec3(1.,.93,.86),vec3(.98,.68,.80),vRr.y),a); } }` }));
  motes.frustumCulled = false; fx.add(motes);
  // glow halos on lamps are handled by bloom; sun-lit dust shafts in the great hall
  const sh = new THREE.Group(), shaftMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...fxU, ...up, uK: { value: 1 } }, vertexShader: `varying vec2 vUv; varying float vZ; void main(){ vUv=uv; vec4 p=viewMatrix*modelMatrix*vec4(position,1.); vZ=-p.z; gl_Position=projectionMatrix*p; }`, fragmentShader: SOFT + `uniform float uT,uK; varying vec2 vUv; void main(){ float a=smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x)*smoothstep(0.,.25,vUv.y)*pow(vUv.y,.7)*smoothstep(1.,.92,vUv.y); a*=.75+.25*sin(vUv.x*17.+uT*.25)*sin(vUv.x*7.-uT*.13); gl_FragColor=vec4(vec3(1.,.80,.50)*a*.20*uK*soft(1.6)*smoothstep(1.,5.,vZ),1.); }` });
  for (const [xo, y1, y0, z, len] of shafts) for (let k = 0; k < 2; k++) { const g2 = new THREE.BufferGeometry(), w = 2.4, dx = len, dz = len * -0.5; g2.setAttribute('position', new THREE.Float32BufferAttribute([xo + dx, y0, z + dz - w + k * 1.2, xo + dx, y0, z + dz + w + k * 1.2, xo, y1, z + w * 0.7, xo, y1, z - w * 0.7], 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g2.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g2, shaftMat); m.frustumCulled = false; sh.add(m); }
  fx.add(sh);
  return { fx, sort, up, motes, shaftMat };
}

// Silk ribbons trailing behind the flying apsaras (vertex-animated).
export function ribbons() {
  const P = [], U = [], I = [], n = 46;
  for (const [sx, w, L, id] of [[-1, 0.34, 5.6, 0], [1, 0.34, 5.0, 1], [0.3, 0.26, 4.2, 2]]) { const b = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i < 2; i++) { P.push(sx * 0.2, i - 0.5, id); U.push(j / n, L + w * 0.01); } for (let j = 0; j < n; j++) { const a = b + j * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } },
    vertexShader: `uniform float uT; varying float vV,vS; varying vec3 vW; void main(){ float t=uv.x, L=uv.y, id=position.z; float ph=uT*2.1-t*7.+id*2.; vec3 p=vec3(position.x*(1.+t*4.)+sin(ph)*.5*t, 1.25-t*.4+sin(ph*.8+1.)*.62*t+.7*t*sin(id*2.+1.), -t*L); p.y+=position.y*.42*(1.-t*.55)*cos(ph*.5); p.x+=position.y*.42*(1.-t*.55)*sin(ph*.5); vV=t; vS=.72+.28*sin(ph+1.2); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `varying float vV,vS; void main(){ gl_FragColor=vec4(mix(vec3(1.,.86,.93),vec3(.74,.86,1.),vV)*vS*1.15,(1.-smoothstep(.75,1.,vV))*.86); }` });
  return { g, mat };
}
