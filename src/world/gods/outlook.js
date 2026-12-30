// What you see through the openings of the gates: the real clouds and islands behind them. They are photographed once from the middle of the
// square, all round in six pictures side by side; an opening then shows the part that lies in the direction you look, so it behaves like a hole in the wall.
import * as THREE from 'three';
import { fsQuad } from '../../art/sky.js';

const N = 6, STEP = (50 * Math.PI) / 180, HALF = (30 * Math.PI) / 180, UP = (40 * Math.PI) / 180, W = 1024, H = 1536; // six pictures 50 degrees apart, each 60 wide (they fade into each other) and 80 high
const EYE = [0, 15, 0], REACH = 420; // where the pictures are taken, and how far away the islands stand on average
const shared = { uSky: { value: null } };
const look = (edge) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: shared,
  vertexShader: 'varying vec2 q; varying vec3 w; void main(){ q=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `uniform sampler2D uSky; varying vec2 q; varying vec3 w; const float TH=${Math.tan(HALF).toFixed(5)}, TV=${Math.tan(UP).toFixed(5)};
    vec3 shot(float i,float b,float e,float lod){ float a=b-(i-${((N - 1) / 2).toFixed(1)})*${STEP.toFixed(5)}; vec2 p=vec2(tan(clamp(a,-${HALF.toFixed(4)},${HALF.toFixed(4)}))/TH, e/cos(clamp(a,-1.,1.))/TV)*.5+.5; p=clamp(p,.004,.996); vec3 c=textureLod(uSky,vec2((i+p.x)/${N}.,p.y),lod).rgb; return c*c*4.; }
    void main(){ vec3 d=normalize(w-cameraPosition), o=cameraPosition-vec3(${EYE.map((v) => v.toFixed(1)).join()}); float k=dot(o,d); vec3 r=normalize(o+d*(-k+sqrt(max(k*k-dot(o,o)+${(REACH * REACH).toFixed(1)},0.))));
      float b=atan(r.x,-r.z), e=r.y/max(length(r.xz),.05), lod=clamp(log2(length(fwidth(r))*${(W / (2 * Math.tan(HALF))).toFixed(1)}),0.,6.);
      float s=clamp(b/${STEP.toFixed(5)}+${((N - 1) / 2).toFixed(1)},0.,${(N - 1).toFixed(1)}), i=floor(s), f=smoothstep(.41,.59,s-i); vec3 col=mix(shot(i,b,e,lod),shot(min(i+1.,${(N - 1).toFixed(1)}),b,e,lod),f);
      ${edge ? 'vec2 m=abs(q-.5)*2.; col+=vec3(1.,.66,.34)*smoothstep(.80,1.02,max(m.x,m.y*.985))*.30;' : ''} gl_FragColor=vec4(col,1.); }` });
export function outlook(M) { if (M.gRange) return; M.gRange = look(false); const door = look(true); for (const id of ['persia', 'greek', 'england', 'egypt', 'india', 'thai', 'china', 'japan']) M['gView' + id] = door; }

// Takes the six pictures. Everything but the sky, the islands and the clouds is hidden for that moment
export function survey(renderer, scene, S, { post, cam }) {
  const hid = [], hide = (o) => { if (o && o.visible) { o.visible = false; hid.push(o); } }; for (const m of S.fixed) if (!/^gfar\|/.test(m.name)) hide(m); hide(S.lake); hide(S.falls); hide(S.F.motes); for (const f of S.fly) hide(f.g); for (const o of S.moving?.own || []) hide(o);
  shared.uSky.value?.userData.rt.dispose(); const rt = new THREE.WebGLRenderTarget(W * N, H, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), copy = fsQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: post.comp.texture } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor=vec4(sqrt(clamp(texture2D(t,u).rgb,0.,4.)*.25),1.); }' }));
  const old = { w: post.w, h: post.h, ao: post.ao, fov: cam.fov, aspect: cam.aspect, p: cam.position.clone(), q: cam.quaternion.clone(), auto: renderer.autoClear }; post.size(W, H); post.ao = false; cam.fov = (UP * 360) / Math.PI; cam.aspect = Math.tan(HALF) / Math.tan(UP); cam.position.set(...EYE); cam.updateProjectionMatrix(); S.F.sort(cam.position);
  for (let i = 0; i < N; i++) { const b = (i - (N - 1) / 2) * STEP; cam.lookAt(EYE[0] + Math.sin(b), EYE[1], EYE[2] - Math.cos(b)); cam.updateMatrixWorld(); post.render(scene, S.F.fx, 0);
    rt.viewport.set(i * W, 0, W, H); rt.scissor.set(i * W, 0, W, H); rt.scissorTest = true; renderer.autoClear = false; renderer.setRenderTarget(rt); renderer.render(copy.scene, copy.cam); renderer.autoClear = old.auto; }
  renderer.setRenderTarget(null); rt.texture.userData.rt = rt; shared.uSky.value = rt.texture; copy.mesh.geometry.dispose(); copy.mesh.material.dispose(); for (const o of hid) o.visible = true;
  post.size(old.w, old.h); post.ao = old.ao; cam.fov = old.fov; cam.aspect = old.aspect; cam.position.copy(old.p); cam.quaternion.copy(old.q); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
