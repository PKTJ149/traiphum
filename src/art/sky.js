// Sky: volumetric clouds are ray-marched ONCE at load into a panorama plus a small
// set of cloud sprites, so they look soft and lit but cost almost nothing per frame.
import * as THREE from 'three';
import { nextFrame } from '../core/util.js';

export const SUN = new THREE.Vector3(-0.70, 0.50, -0.55).normalize(); // where the sun is seen (upper left)

const FS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export function fsQuad(mat) {
  const s = new THREE.Scene(), c = new THREE.Camera(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false; s.add(m); return { scene: s, cam: c, mesh: m };
}

function noise3D() {
  const N = 64, d = new Uint8Array(N * N * N * 2);
  const H = (x, y, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(s, 1597334677); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cells = (F, s) => { const a = new Float32Array(F * F * F * 3); let q = 0; for (let k = 0; k < F; k++) for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { a[q++] = H(i, j, k, s); a[q++] = H(i, j, k, s + 1); a[q++] = H(i, j, k, s + 2); } return a; };
  const worley = (F, C, x, y, z) => {
    const X = x * F, Y = y * F, Z = z * F, xi = X | 0, yi = Y | 0, zi = Z | 0; let m = 9;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const i = (xi + a + F) % F, j = (yi + b + F) % F, k = (zi + c + F) % F, q = (i + F * (j + F * k)) * 3;
      const dx = xi + a + C[q] - X, dy = yi + b + C[q + 1] - Y, dz = zi + c + C[q + 2] - Z, D = dx * dx + dy * dy + dz * dz; if (D < m) m = D;
    }
    return 1 - Math.min(1, Math.sqrt(m));
  };
  const C3 = cells(3, 1), C6 = cells(6, 11), C12 = cells(12, 21), C20 = cells(20, 31);
  let q = 0;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, z = k / N, b = worley(6, C6, x, y, z), c = worley(12, C12, x, y, z);
    d[q++] = 255 * (worley(3, C3, x, y, z) * 0.6 + b * 0.27 + c * 0.13);
    d[q++] = 255 * (b * 0.35 + c * 0.4 + worley(20, C20, x, y, z) * 0.25);
  }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

// Colours of one sky, as [r, g, b] in linear light: horizon, middle, zenith, the band under the horizon, and the clouds in sun and shade.
export const DAY = { low: [0.40, 0.58, 0.92], mid: [0.075, 0.17, 0.52], top: [0.028, 0.075, 0.32], under: [0.78, 0.80, 0.90], glow: [1, 0.66, 0.32, 0.30], sunC: [1.22, 1.098, 0.9394], dark: [0.33, 0.37, 0.56], light: [0.70, 0.76, 0.95], far: [0.66, 0.72, 0.88], base: [0.62, 0.68, 0.84], stars: 0.0015, disc: 1, cover: 0 };
const V3 = (a) => 'vec3(' + a.slice(0, 3).map((v) => v.toFixed(4)).join() + ')';
const skyCode = (P) => `
vec3 skyCol(vec3 d, vec3 sun){
  float h = max(d.y, 0.);
  vec3 c = mix(${V3(P.low)}, ${V3(P.mid)}, smoothstep(0.,.42,h));
  c = mix(c, ${V3(P.top)}, smoothstep(.3,.95,h));
  float s = max(dot(d,sun),0.);
  c += ${V3(P.glow)}*pow(s,9.)*${P.glow[3].toFixed(3)} + vec3(1.,.8,.5)*pow(s,80.)*1.1;
  c = mix(c, ${V3(P.under)}, smoothstep(.05,-.06,d.y));
  return c;
}`;

export async function bakeSky(renderer, onStep, P = DAY) {
  const noise = noise3D(); onStep(0.3); await nextFrame();
  const W = 3072, Hh = 1536;
  const common = `precision highp sampler3D; uniform sampler3D uN; uniform vec3 uSun; varying vec2 vUv;
    float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/pow(k,1.5); }
    vec3 lit(float shade, float up, float ph){
      vec3 sunC = ${V3(P.sunC)}, amb = mix(${V3(P.dark)}, ${V3(P.light)}, up);
      return amb*.56 + sunC*shade*ph; }`;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uN: { value: noise }, uSun: { value: SUN } }, vertexShader: FS, depthTest: false, depthWrite: false,
    fragmentShader: common + `
    // height of the cloud tops varies over the plane: low sea nearby, towers far away
    float top(vec2 p){
      float r = length(p), a = texture(uN, vec3(p/2600.+.13,.21)).r, b = texture(uN, vec3(p/900.+.4,.63)).r;
      float t = smoothstep(.36,.60, a*.7+b*.35);
      return mix(-30., 40.+t*640., smoothstep(330.,900.,r)) ;
    }
    float den(vec3 p, bool hi){
      float T = top(p.xz); float h = (p.y+190.)/(T+190.); if(h>1.||h<0.) return 0.;
      float n = texture(uN, p/540.+vec3(.1,.3,.7)).r;
      float d = n*1.25 - .345 - ${P.cover.toFixed(3)} - pow(h,3.)*.62 - .1;
      if(hi && d>0.) d -= (1.-texture(uN, p/170.).g)*.30*(1.-d);
      return clamp(d*2.3,0.,1.);
    }
    void main(){
      float th=(vUv.x-.5)*6.2831853, el=(vUv.y*.86-.28)*1.5707963;  // elevation from -25 to +52 deg
      vec3 d=vec3(sin(th)*cos(el), sin(el), -cos(th)*cos(el)), o=vec3(0.,45.,0.);
      float t=230.+14.*texture(uN,vec3(vUv*91.7,.5)).g, T=1.; vec3 C=vec3(0.);
      float ph = .62 + .16*hg(dot(d,uSun),.62);
      for(int i=0;i<170;i++){
        vec3 p=o+d*t; if(T<.01||t>5200.||(d.y>0.&&p.y>900.)||p.y<-200.) break;
        float st = 6.+t*.0088, a=den(p,true);
        if(a>.002){
          float l=0.; float s=16.; vec3 q=p; for(int k=0;k<5;k++){ q+=uSun*s; l+=den(q,k<2)*s; s*=1.7; }
          float shade = exp(-l*.017)*.85 + exp(-l*.004)*.22; shade *= mix(1., 1.-exp(-a*5.), .45);
          float ab = 1.-exp(-a*st*.036);
          vec3 c = lit(shade, clamp((p.y+60.)/420.,0.,1.), ph);
          c = mix(c, ${V3(P.far)}, (1.-exp(-t*.00017))*.8);
          C += T*ab*c; T*=1.-ab;
        }
        t += a>.002 ? st : st*1.3;
      }
      // soft closing haze under the cloud sea
      float under = smoothstep(.02,-.16,d.y); C += T*under*${V3(P.base)}; T*=1.-under;
      gl_FragColor=vec4(C,1.-T);
    }` });
  const rt = new THREE.WebGLRenderTarget(W, Hh, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false });
  rt.texture.wrapS = THREE.RepeatWrapping;
  const q = fsQuad(mat); renderer.autoClear = false;
  const tx = 8, ty = 4; let n = 0;
  for (let j = 0; j < ty; j++) for (let i = 0; i < tx; i++) {
    rt.scissorTest = true; rt.scissor.set((i * W) / tx, (j * Hh) / ty, W / tx, Hh / ty);
    renderer.setRenderTarget(rt); renderer.render(q.scene, q.cam);
    if (++n % 4 === 0) { renderer.setRenderTarget(null); onStep(0.3 + (0.5 * n) / (tx * ty)); await nextFrame(); }
  }
  rt.scissorTest = false;

  // Six isolated puffs for mist banks around the cliffs (3x2 atlas)
  const pm = new THREE.ShaderMaterial({
    uniforms: { uN: { value: noise } }, vertexShader: FS, depthTest: false, depthWrite: false,
    fragmentShader: common.replace('uniform vec3 uSun;', '') + `
    float den(vec3 p, float id){
      vec3 e = p/vec3(.92,.46+.10*sin(id*2.4),.8); float r=length(e*vec3(1.,p.y<0.?1.5:1.,1.));
      float n=texture(uN,p*.52+id*.37).r, f=texture(uN,p*1.7+id*.11).g;
      return clamp(((1.-r)*1.25 + (n-.62)*1.9 - (1.-f)*.42)*2.6,0.,1.)*smoothstep(1.,.72,max(abs(p.x),abs(p.y)*1.02));
    }
    void main(){
      vec2 g=vUv*vec2(3.,2.); float id=floor(g.x)+3.*floor(g.y); vec2 p=fract(g)*2.-1.;
      vec3 s=normalize(vec3(-.55,.75,.30)); float T=1.; vec3 C=vec3(0.);
      for(int i=0;i<56;i++){ vec3 q=vec3(p,1.-2.*float(i)/55.); float a=den(q,id);
        if(a>.003){ float l=0.; for(int k=1;k<6;k++) l+=den(q+s*.085*float(k),id);
          float ab=1.-exp(-a*.30); C+=T*ab*lit(exp(-l*.62)*.95+exp(-l*.12)*.18, clamp(q.y*.8+.5,0.,1.), .78); T*=1.-ab; } }
      gl_FragColor=vec4(C,1.-T);
    }` });
  const puffs = new THREE.WebGLRenderTarget(1536, 1024, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const q2 = fsQuad(pm); renderer.setRenderTarget(puffs); renderer.render(q2.scene, q2.cam); renderer.setRenderTarget(null);
  renderer.autoClear = true; mat.dispose(); pm.dispose();

  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: true,
    uniforms: { uP: { value: rt.texture }, uSun: { value: SUN.clone() }, uT: { value: 0 }, uW: { value: new THREE.Vector4(0, 0, 0, 1) }, uMoon: { value: new THREE.Vector3(0, -1, 0) } }, // uW: how much of midday, of evening and of night, and how far the sun is up; set by game/daytime.js
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww*vec4(1.,1.,.999999,1.); }`,
    fragmentShader: skyCode(P) + (P.paintFns || '') + `uniform sampler2D uP; uniform vec3 uSun; uniform float uT; uniform vec4 uW; uniform vec3 uMoon; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5); }
      void main(){ vec3 d=normalize(vD); float el=asin(clamp(d.y,-1.,1.));
        vec3 c=skyCol(d,uSun); float hi=max(d.y,0.);
        if(uW.x+uW.y+uW.z>0.){ float az=.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5));
          c=mix(c,mix(vec3(.56,.74,.96),vec3(.075,.22,.66),pow(hi,.55))+vec3(1.,.95,.82)*pow(max(dot(d,uSun),0.),40.)*.5,uW.x*.88);
          vec3 e=mix(vec3(1.25,.52,.20),vec3(.82,.34,.44),smoothstep(0.,.26,hi)); e=mix(e,vec3(.17,.15,.44),smoothstep(.18,.75,hi)); c=mix(c,e*mix(.55,1.1,az)+vec3(1.,.42,.14)*pow(max(dot(d,uSun),0.),7.)*.7,uW.y*.92);
          c=mix(c,mix(vec3(.42,.36,.36),vec3(.085,.095,.17),pow(hi,.42))+vec3(.5,.18,.05)*pow(az,6.)*exp(-hi*9.)*(1.-smoothstep(-.1,-.4,uSun.y)),uW.z); }
        vec3 g=floor(d*210.); float st=step(${(1 - P.stars).toFixed(4)},h(g))*smoothstep(${P.stars > 0.002 ? '.12,.4' : '.45,.8'},d.y); c+=st*vec3(.7,.75,.9)*(.5+.5*sin(uT*1.5+h(g+3.)*40.))*.6;
        ${P.paint || ''}
        if(uW.z>.01){ vec3 sk=vec3(0.); for(int L=0;L<3;L++){ float S=L==0?60.:L==1?120.:210.; vec3 g2=floor(d*S), o=vec3(h(g2+1.),h(g2+2.),h(g2+4.))*.5+.25; float n=h(g2+7.), on2=step(L==0?.975:L==1?.965:.955,n), rr=length(fract(d*S)-o)/S, sz=(L==0?.0026:L==1?.0017:.0011)*(.6+.8*h(g2+5.)); sk+=on2*smoothstep(sz,sz*.2,rr)*mix(vec3(1.4,1.1,.8),vec3(.9,1.05,1.3),h(g2+9.))*(.5+.9*h(g2+5.))*(.75+.25*sin(uT*1.6+n*400.)); }
          c+=sk*6.*uW.z*smoothstep(-.02,.16,d.y); float mo=dot(d,uMoon), r2=acos(clamp(mo,-1.,1.)); vec3 X=normalize(cross(uMoon,vec3(0.,1.,0.))), Y=cross(X,uMoon); vec2 m2=vec2(dot(d,X),dot(d,Y))/.036; float sea=smoothstep(.2,.9,sin(m2.x*3.1+1.)*sin(m2.y*2.6+m2.x)+.35*sin(m2.x*7.+m2.y*5.));
          c=mix(c,vec3(8.5,6.6,4.0)*(1.-.32*sea)*(1.-.25*dot(m2,m2)),uW.z*smoothstep(.0365,.0345,r2)); c+=vec3(1.5,1.3,.95)*(exp(-r2*26.)*.8+exp(-r2*7.)*.28)*uW.z; }
        float s=max(dot(d,uSun),0.); c+=vec3(1.,.9,.7)*smoothstep(.9988,.9996,s)*14.*${P.disc.toFixed(2)}*uW.w;
        vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5, (el/1.5707963+.28)/.86);
        vec4 k=textureLod(uP, vec2(uv.x,clamp(uv.y,.002,.998)),0.); k*=smoothstep(1.,.93,uv.y); k.rgb*=mix(vec3(1.),vec3(1.04,1.12,1.16),uW.x)*mix(vec3(1.),vec3(1.10,.80,.72),uW.y)*mix(vec3(1.),vec3(.62,.60,.62),uW.z);
        c=c*(1.-k.a)+k.rgb; c+=vec3(1.,.72,.38)*pow(s,18.)*.35*k.a*uW.w;
        gl_FragColor=vec4(c,1.); }` }));
  dome.frustumCulled = false; dome.renderOrder = -10; dome.name = 'sky';
  onStep(1);
  return { dome, puffs: puffs.texture, free: () => { rt.dispose(); puffs.dispose(); noise.dispose(); dome.geometry.dispose(); dome.material.dispose(); } };
}

// Light probe for reflections: the sky above, warm marble and gold bounce below.
export function bakeEnv(renderer, dome, low3 = [0.95, 0.72, 0.42], k = 1) {
  const s = new THREE.Scene(); const d = dome.clone(); d.scale.setScalar(10); s.add(d);
  const low = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16, 0, 6.2832, 1.62, 1.55), new THREE.MeshBasicMaterial({ color: new THREE.Color(...low3), side: THREE.BackSide }));
  s.add(low);
  for (const [x, y, z, w, c] of [[-4, 3, 3, 3, [3.4, 2.7, 1.8]], [4, 2.2, 3, 2, [1.6, 1.3, 1]], [0, 1, 5, 4, [1.2, .95, .7]]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, 0.02, 0.1, 50); p.dispose(); return rt.texture;
}

// What polished gold sees. Metal has no colour of its own, it only shows its surroundings, so an even bright sky makes it
// look like flat yellow paint. This set has dark gaps between bright panels: highlights slide over the gold as you walk.
export function bakeGoldEnv(renderer) {
  const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uS: { value: SUN } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 uS;
      void main(){ vec3 n=normalize(d); float a=atan(n.x,n.z), y=n.y;
        vec3 sky=mix(vec3(1.25,1.12,.95),vec3(.30,.40,.62),smoothstep(.02,.75,y));
        vec3 low=mix(vec3(.34,.20,.09),vec3(.05,.028,.012),smoothstep(.0,-.55,y));
        vec3 c=mix(low,sky,smoothstep(-.05,.07,y));
        float bars=smoothstep(-.25,.35,sin(a*7.+1.3*sin(a*2.)))*.8+.2*smoothstep(0.,.5,sin(a*17.));   // dark columns, bright gaps
        c*=mix(1.,mix(.16,1.25,bars),smoothstep(.85,.3,abs(y)));
        c+=vec3(1.5,1.15,.75)*smoothstep(.55,.95,sin(a*5.+2.))*exp(-pow((y+.22)*9.,2.));              // light bouncing off polished floors
        c+=vec3(16.,12.5,8.5)*pow(max(dot(n,uS),0.),90.)+vec3(7.,6.2,5.2)*pow(max(dot(n,normalize(vec3(.7,.45,.5))),0.),140.)+vec3(5.,4.6,4.4)*pow(max(dot(n,normalize(vec3(-.2,.3,-.9))),0.),120.);
        gl_FragColor=vec4(c,1.); }` });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(8, 64, 32), m));
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, 0, 0.1, 50); p.dispose(); return rt.texture;
}
