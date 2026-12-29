// The pillar of light that falls on the summit of Mount Meru. x, y, z: the summit; k: size.
import * as THREE from 'three';

export function lightPillar({ fx, fxU, time }, x, y, z, k = 1, tint = [1, 0.78, 0.44]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...fxU, ...time, uP: { value: new THREE.Vector3(x, y, z) } },
    vertexShader: `uniform vec3 uP; varying vec2 q; varying float vZ; void main(){ q=position.xy; vec4 p=viewMatrix*vec4(uP+vec3(0.,position.y*${(95 * k).toFixed(1)}+${(75 * k).toFixed(1)},0.),1.); p.x+=position.x*${(34 * k).toFixed(1)}; vZ=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear,uFar,uT; varying vec2 q; varying float vZ;
      void main(){ float d=texture2D(tDepth,gl_FragCoord.xy/uRes).r, z=uNear*uFar/(uFar-d*(uFar-uNear)), k=smoothstep(-20.,8.,z-vZ), w=mix(.62,.16,smoothstep(-1.,-.2,q.y)), a=abs(q.x);
        float g=exp(-pow(a/w,2.)*2.4)*.34+exp(-pow(a/(w*.32),2.)*2.)*.6; g*=.86+.14*sin(q.x*46.+uT*.3)*sin(q.x*19.-uT*.17); g*=smoothstep(-1.,-.45,q.y)*smoothstep(1.,.1,q.y);
        gl_FragColor=vec4(vec3(${tint.map((v) => v.toFixed(2))})*g*k*.9,1.); }` }));
  m.frustumCulled = false; m.renderOrder = -1; fx.add(m);
}
