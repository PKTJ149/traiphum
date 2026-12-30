// Frame pipeline: scene -> contact shadows + haze -> clouds/mist -> bloom + sun shafts -> grade.
import * as THREE from 'three';
import { fsQuad, SUN } from '../art/sky.js';

const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (u, f) => { const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false }); return { ...fsQuad(m), u }; };
const v = (x) => ({ value: x });

export class Post {
  constructor(renderer, camera) {
    this.r = renderer; this.cam = camera; this.ao = true;
    const H = { type: THREE.HalfFloatType, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.comp = new THREE.WebGLRenderTarget(4, 4, H);
    this.aoRT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.ray = new THREE.WebGLRenderTarget(4, 4, H);
    this.mips = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, H));
    this.ups = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(4, 4, H));
    this.fxU = { tDepth: v(this.main.depthTexture), uRes: v(new THREE.Vector2()), uNear: v(camera.near), uFar: v(camera.far) };
    const D = `uniform sampler2D tDepth; uniform float uNear,uFar; float lin(float d){ return uNear*uFar/(uFar-d*(uFar-uNear)); }\n`;
    this.pAO = pass({ tDepth: this.fxU.tDepth, uNear: this.fxU.uNear, uFar: this.fxU.uFar, uPx: v(new THREE.Vector2()), uK: v(1) }, D + `uniform vec2 uPx; uniform float uK;
      // depth is read at the middle of its pixels, and slopes are taken from the raw depth, which is linear across a flat surface: otherwise floors and water show stripes
      vec2 SZ; vec2 mid(vec2 p){ return (floor(clamp(p,0.,.99999)*SZ)+.5)/SZ; } float raw(vec2 p){ return texelFetch(tDepth,ivec2(p*SZ),0).r; }
      void main(){ SZ=vec2(textureSize(tDepth,0)); vec2 c0=mid(vUv), st=max(vec2(3.),floor(uPx*SZ+.5))/SZ; float d0=raw(c0); if(d0>=1.){ gl_FragColor=vec4(1.); return; } float z=lin(d0);
        vec2 e0=min(c0+st,1.-.5/SZ), e1=max(c0-st,.5/SZ); float zx=raw(vec2(e0.x,c0.y))-d0, zx2=d0-raw(vec2(e1.x,c0.y)), zy=raw(vec2(c0.x,e0.y))-d0, zy2=d0-raw(vec2(c0.x,e1.y));
        vec2 gr=vec2(abs(zx)<abs(zx2)?zx:zx2, abs(zy)<abs(zy2)?zy:zy2)/st;
        float R=clamp(uK*(.55+z*.012)/z, uPx.x*3., .12), a=6.2831*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))), o=0.;
        float wr=.55+z*.012;
        for(int i=0;i<10;i++){ float f=(float(i)+.5)/10.; a+=2.39996; vec2 q=vec2(cos(a),sin(a)*uPx.y/uPx.x)*R*sqrt(f);
          vec2 m=mid(c0+q); float zz=lin(raw(m)), pl=lin(min(d0+dot(gr,m-c0),.999995)), df=pl-zz-z*z*2e-6; o+=smoothstep(.04*wr,.6*wr,df)*smoothstep(3.5*wr,1.2*wr,df); }
        gl_FragColor=vec4(vec3(1.-o/10.),1.); }`);
    this.pComp = pass({ tC: v(this.main.texture), tAO: v(this.aoRT.texture), tDepth: this.fxU.tDepth, uNear: this.fxU.uNear, uFar: this.fxU.uFar, uAPx: v(new THREE.Vector2()), uInv: v(new THREE.Matrix4()), uCam: v(new THREE.Vector3()), uSun: v(SUN), uAO: v(1), uIn: v(0), uFogA: v(new THREE.Vector3(0.56, 0.66, 0.90)), uFogB: v(new THREE.Vector3(0.98, 0.80, 0.60)), uFogK: v(new THREE.Vector2(1, 0.4)) }, D + `
      uniform sampler2D tC,tAO; uniform vec2 uAPx; uniform mat4 uInv; uniform vec3 uCam,uSun,uFogA,uFogB; uniform vec2 uFogK; uniform float uAO,uIn;
      // a stray invalid pixel would spread through the bloom as black squares: replace it with its neighbour
      vec3 ok(vec3 c){ return vec3(c.r>=0.?min(c.r,60.):0., c.g>=0.?min(c.g,60.):0., c.b>=0.?min(c.b,60.):0.); }
      void main(){ vec3 c=texture2D(tC,vUv).rgb; if(!(c.r+c.g+c.b>=0.)) c=texture2D(tC,vUv+uAPx*.75).rgb; c=ok(c); float d=texture2D(tDepth,vUv).r;
        if(d<1.){
          float z=lin(d), s=0., w=0.; for(int y=-2;y<2;y++) for(int x=-2;x<2;x++){ vec2 q=vUv+(vec2(x,y)+.5)*uAPx; float k=1./(.02+abs(lin(texture2D(tDepth,q).r)-z)/z*18.); s+=texture2D(tAO,q).r*k; w+=k; }
          float ao=mix(1.,s/w,uAO); ao=mix(1.,ao*ao*.55+ao*.45,smoothstep(260.,90.,z)); c*=mix(vec3(.30,.27,.36),vec3(1.),ao);
          vec4 p=uInv*vec4(vUv*2.-1.,d*2.-1.,1.); vec3 P=p.xyz/p.w, r=P-uCam; float L=length(r); vec3 dir=r/L;
          float low=exp(-max(P.y,0.)*.035), f=(1.-exp(-max(L-24.,0.)*mix(.00018,.0011,low)*uFogK.x))*(1.-uIn);
          float s2=pow(max(dot(dir,uSun),0.),5.);
          c=mix(c, mix(uFogA,uFogB,s2), clamp(f,0.,uFogK.y));
        }
        gl_FragColor=vec4(c,1.); }`);
    this.pDown = pass({ t: v(null), uPx: v(new THREE.Vector2()), uFirst: v(0) }, `uniform sampler2D t; uniform vec2 uPx; uniform float uFirst;
      vec3 ok(vec3 c){ return vec3(c.r>=0.?min(c.r,60.):0., c.g>=0.?min(c.g,60.):0., c.b>=0.?min(c.b,60.):0.); }
      vec3 s(float x,float y){ vec3 c=ok(texture2D(t,vUv+vec2(x,y)*uPx).rgb); if(uFirst>.5){ c=min(c,vec3(9.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,2.1,l); } return c; }
      void main(){ gl_FragColor=vec4(s(0.,0.)*.25+(s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))*.125+(s(2.,0.)+s(-2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.); }`);
    this.pUp = pass({ t: v(null), t2: v(null), uPx: v(new THREE.Vector2()) }, `uniform sampler2D t,t2; uniform vec2 uPx;
      void main(){ vec3 c=texture2D(t,vUv).rgb*.25; for(int i=0;i<4;i++){ vec2 a=vec2(i<2?-1.:1., mod(float(i),2.)<.5?-1.:1.); c+=texture2D(t,vUv+a*uPx).rgb*.1875; } gl_FragColor=vec4(c*.92+texture2D(t2,vUv).rgb,1.); }`);
    this.pRay = pass({ t: v(null), tDepth: this.fxU.tDepth, uS: v(new THREE.Vector2()), uOn: v(0) }, `uniform sampler2D t,tDepth; uniform vec2 uS; uniform float uOn;
      void main(){ vec3 c=vec3(0.); if(uOn>.001){ vec2 q=vUv, st=(uS-vUv)*.86/36.; q+=st*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5); float w=1.;
        for(int i=0;i<36;i++){ q+=st; float sk=step(1.,texture2D(tDepth,q).r); vec3 s=texture2D(t,q).rgb; float l=dot(s,vec3(.33)); c+=s*sk*smoothstep(.62,1.5,l)*w; w*=.965; } c/=36.; }
        gl_FragColor=vec4(c*uOn,1.); }`);
    this.pOut = pass({ tC: v(this.comp.texture), tB: v(this.ups[0].texture), tR: v(this.ray.texture), uT: v(0), uFade: v(0), uExp: v(1), uGrade: v(new THREE.Vector2(0.42, 1.14)), uDay: v(new THREE.Vector3(1, 1, 1)), tDepth: this.fxU.tDepth, uInv: this.pComp.u.uInv, tLamp: v(null), tFlood: v(null), uBox: v(new THREE.Vector3(0, 0, 1)), uLit: v(0) }, `uniform sampler2D tC,tB,tR,tDepth,tLamp,tFlood; uniform float uT,uFade,uExp,uLit; uniform vec2 uGrade; uniform vec3 uDay,uBox; uniform mat4 uInv; // uDay: the tint of the hour; what shines by itself keeps its own light
      // light of all the lamps of a world, looked up in a map seen from above (art/lampfield.js)
      vec3 lamps(){ float d=texture2D(tDepth,vUv).r; if(d>=1.) return vec3(0.); vec4 p=uInv*vec4(vUv*2.-1.,d*2.-1.,1.); vec3 P=p.xyz/p.w; vec2 q=(P.xz-uBox.xy)/(2.*uBox.z)+.5; if(min(q.x,q.y)<0.||max(q.x,q.y)>1.) return vec3(0.);
        vec4 l=texture2D(tLamp,q), f=texture2D(tFlood,q); float y=P.y-l.w, h=P.y-f.w; y/=y>0.?5.:9.; return l.rgb/(1.+y*y)+f.rgb*smoothstep(-3.,1.5,h)*exp(-max(h,0.)/34.); }
      vec3 ok(vec3 c){ return vec3(c.r>=0.?min(c.r,60.):0., c.g>=0.?min(c.g,60.):0., c.b>=0.?min(c.b,60.):0.); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 a=ok(texture2D(tC,vUv).rgb); vec3 day=uDay; if(uLit>.001) day+=lamps()*uLit; a*=mix(day,max(day,vec3(1.)),smoothstep(1.15,2.6,max(a.r,max(a.g,a.b)))*.85); vec3 c=a+ok(texture2D(tB,vUv).rgb)*.12*mix(uDay,vec3(1.),.45)+ok(texture2D(tR,vUv).rgb)*vec3(1.,.80,.52)*.13*uDay;
        c*=uExp; c=aces(c*.60); c=mix(c,c*c*(3.-2.*c),uGrade.x);
        float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,uGrade.y),0.); c=mix(c,c*vec3(1.03,1.,.965)+vec3(.0,.002,.012),.8);
        vec2 q=vUv-.5; c*=1.-dot(q,q)*.42;
        c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.98,78.2)))*43758.5)-.5)*.012;
        gl_FragColor=vec4(c*uFade,1.); }`);
  }
  // haze colours of a heaven, grade: its contrast and richness of colour, and where its light rays come from (a point in the world, or the sun)
  setWorld({ fog = {}, rays = null, grade = [0.42, 1.14] }) { this.pOut.u.uGrade.value.set(...grade); const k = this.pComp.u; k.uFogA.value.set(...(fog.a || [0.56, 0.66, 0.90])); k.uFogB.value.set(...(fog.b || [0.98, 0.80, 0.60])); k.uFogK.value.set(fog.k ?? 1, fog.max ?? 0.4); this.rayAt = rays && new THREE.Vector3(...rays); }
  // the lamp map of a world, or none
  setField(f) { const u = this.pOut.u; u.tLamp.value = f?.lamps || null; u.tFlood.value = f?.floods || null; if (f) u.uBox.value.set(...f.box); else u.uLit.value = 0; }
  size(w, h) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0); this.w = w; this.h = h; this.main.setSize(w, h); this.comp.setSize(w, h); this.fxU.uRes.value.set(w, h);
    this.aoRT.setSize(w >> 1, h >> 1); this.ray.setSize(w >> 2, h >> 2);
    this.mips.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.ups.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  go(p, target) { this.r.setRenderTarget(target); this.r.render(p.scene, p.cam); }
  render(scene, fx, t) {
    const r = this.r, cam = this.cam, k = this.pComp.u;
    r.autoClear = true; r.setRenderTarget(this.main); r.render(scene, cam);
    this.info = { calls: r.info.render.calls, tris: r.info.render.triangles };
    if (this.ao) { this.pAO.u.uPx.value.set(2 / this.w, 2 / this.h); this.pAO.u.uK.value = cam.projectionMatrix.elements[0] * 0.5; this.go(this.pAO, this.aoRT); }
    k.uAO.value = this.ao ? 1 : 0; k.uAPx.value.set(2 / this.w, 2 / this.h); k.uCam.value.copy(cam.position);
    k.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); this.go(this.pComp, this.comp);
    r.autoClear = false; r.setRenderTarget(this.comp); r.render(fx, cam); r.autoClear = true;
    let src = this.comp; this.mips.forEach((m, i) => { const u = this.pDown.u; u.t.value = src.texture; u.uPx.value.set(1 / src.width, 1 / src.height); u.uFirst.value = i ? 0 : 1; this.go(this.pDown, m); src = m; });
    for (let i = 4; i >= 0; i--) { const u = this.pUp.u; u.t.value = src.texture; u.t2.value = this.mips[i].texture; u.uPx.value.set(1 / src.width, 1 / src.height); this.go(this.pUp, this.ups[i]); src = this.ups[i]; }
    const at = this.rayAt ? this.rayAt.clone() : SUN.clone().multiplyScalar(1000).add(cam.position), dir = at.clone().sub(cam.position).normalize(), s = at.project(cam), f = new THREE.Vector3(); cam.getWorldDirection(f);
    this.pRay.u.t.value = this.comp.texture; this.pRay.u.uS.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5); this.pRay.u.uOn.value = Math.max(0, Math.min(1, (f.dot(dir) - 0.15) * 2.2)); this.go(this.pRay, this.ray);
    this.pOut.u.uT.value = t % 10; this.go(this.pOut, null);
  }
}
