// The sea of cloud. It is a soft layer of vapour, not a surface: whatever goes down into it fades out slowly, and here and there it opens
// to show the water far below. Its shape is painted once into a small picture and then slides past at two speeds.
import * as THREE from 'three';
import { fbm, clamp } from '../core/util.js';

let tex = null;
function billow() { // round heaps of vapour with creases between them; also stores which way each spot is leaning
  if (tex) return tex; const N = 384, H = new Float32Array(N * N), cell = (F, s) => { const P = new Float32Array(F * F * 2); let q = s * 7919 + 17; for (let k = 0; k < P.length; k++) { q = (q * 16807) % 2147483647; P[k] = q / 2147483647; } return P; };
  const O = [[4, 0.52], [9, 0.27], [19, 0.14], [41, 0.07]].map(([F, w], k) => [F, w, cell(F, k + 3)]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let h = 0; const wx = fbm((i / N) * 8, (j / N) * 8, 8, 3, 5) * 0.06, wy = fbm((i / N) * 8 + 3, (j / N) * 8, 8, 3, 9) * 0.06; for (const [F, w, P] of O) { const x = (i / N + wx) * F, y = (j / N + wy) * F, a = Math.floor(x), b = Math.floor(y); let m = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = ((a + u + F) % F) + F * ((b + v + F) % F), dx = a + u + P[q * 2] - x, dy = b + v + P[q * 2 + 1] - y; m = Math.min(m, dx * dx + dy * dy); } h += w * Math.sqrt(Math.max(0, 1 - m * 0.9)); } H[j * N + i] = h; }
  const D = new Uint8Array(N * N * 4), at = (i, j) => H[((j + N) % N) * N + ((i + N) % N)]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4; D[k] = clamp((at(i, j) - 0.2) * 1.3, 0, 1) * 255; D[k + 1] = clamp(0.5 + (at(i - 1, j) - at(i + 1, j)) * 5, 0, 1) * 255; D[k + 2] = clamp(0.5 + (at(i, j - 1) - at(i, j + 1)) * 5, 0, 1) * 255; D[k + 3] = 255; }
  tex = new THREE.DataTexture(D, N, N); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true; return tex;
}
export function cloudSea({ fxU, time, sun, y = 4, r = 1150, x = 0, z = -60, lit = [0.90, 0.87, 0.85], shade = [0.26, 0.35, 0.66], far = [0.70, 0.76, 0.92], gap = 0.43, deep = 9 }) {
  const V = (a) => `vec3(${a.map((v) => v.toFixed(3)).join()})`, m = new THREE.Mesh(new THREE.CircleGeometry(r, 72), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...fxU, ...time, tB: { value: billow() }, uSun: { value: new THREE.Vector3(...sun).normalize() } },
    vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; p=viewMatrix*p; vZ=-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform sampler2D tDepth,tB; uniform vec2 uRes; uniform float uNear,uFar,uT; uniform vec3 uSun; varying vec3 vP; varying float vZ;
      void main(){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r, z=uNear*uFar/(uFar-d*(uFar-uNear)); vec3 V=vP-cameraPosition; float L=length(V); V/=L;
        float thick=max(z-vZ,0.)*L/vZ; if(thick<=0.) discard;
        vec2 p=vP.xz, dr=V.xz/max(-V.y,.12)*step(V.y,0.); for(int i=0;i<4;i++){ float q=texture2D(tB,p/210.+uT*vec2(.0011,.0006)).r*.62+texture2D(tB,p/74.+uT*vec2(-.0016,.0013)).r*.38; p=vP.xz+dr*(.5-q)*11.*smoothstep(420.,160.,L); }  // the heaps stand up and hide one another
        vec4 a=texture2D(tB,p/210.+uT*vec2(.0011,.0006)), b=texture2D(tB,p/74.+uT*vec2(-.0016,.0013)+a.r*.05), c=texture2D(tB,p/29.+uT*vec2(.003,-.002));
        float h=a.r*.58+b.r*.30+c.r*.12, big=texture2D(tB,p/760.+.31).r;
        vec2 s=((a.gb-.5)*1.25+(b.gb-.5)*1.0+(c.gb-.5)*.45*smoothstep(260.,60.,L)); vec3 N=normalize(vec3(s.x*3.4,1.,s.y*3.4));
        float l=smoothstep(.12,.98,dot(N,uSun))*smoothstep(.12,.72,h)*1.05+.08; 
        vec3 col=mix(${V(shade)},${V(lit)},l); col=mix(col,${V(far)},1.-exp(-max(L-120.,0.)*.0016));
        float open=smoothstep(${(gap - 0.13).toFixed(3)},${(gap + 0.1).toFixed(3)},h*.62+big*.38+smoothstep(240.,420.,L)*.3);  // windows onto the water, never near the horizon
        float al=(1.-exp(-thick*(.34+.5*h)/${deep.toFixed(1)}*2.2))*mix(.12,1.,open); al*=smoothstep(${r.toFixed(1)},${(r * 0.8).toFixed(1)},length(vP.xz)*1.0);
        gl_FragColor=vec4(col*al,al); }` }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.updateMatrixWorld(); m.frustumCulled = false; m.renderOrder = -5; return m;
}
