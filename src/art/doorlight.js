// The light in the round gates between the heavens: slow petals turning in white light. Every gate has the colours of the heaven it leads to.
import * as THREE from 'three';

const TO = { // near the middle, outside, the petals, the rings that run outward, the middle, the rim, strength
  1: [[0.16, 0.72, 0.82], [0.10, 0.36, 0.95], [0.75, 1.15, 1.10], [0.55, 0.80, 0.90], [1.9, 2.3, 2.3], [1.5, 1.1, 0.55], 0.78],
  2: [[1.05, 0.62, 0.20], [0.55, 0.78, 1.25], [1.30, 0.95, 0.50], [0.90, 0.80, 0.60], [2.3, 2.0, 1.5], [1.6, 1.1, 0.45], 0.72],
  3: [[0.62, 0.42, 1.15], [0.30, 0.34, 1.05], [1.00, 0.72, 1.25], [0.75, 0.60, 0.95], [2.2, 2.0, 2.3], [1.5, 1.1, 0.55], 0.78],
  4: [[0.70, 0.84, 1.08], [0.42, 0.62, 0.96], [1.15, 1.10, 0.95], [0.90, 0.92, 0.95], [2.4, 2.3, 2.1], [1.5, 1.2, 0.70], 0.78],
  5: [[1.05, 0.58, 0.88], [0.52, 0.60, 1.15], [1.30, 1.00, 1.15], [0.95, 0.80, 0.95], [2.4, 2.2, 2.3], [1.5, 1.1, 0.80], 0.76],
  plaza: [[0.30, 0.78, 0.86], [0.20, 0.46, 0.92], [1.25, 1.00, 0.62], [0.80, 0.86, 0.82], [2.3, 2.2, 1.9], [1.6, 1.15, 0.50], 0.78], // the human world: sea, sky and morning sun
  6: [[0.80, 0.42, 1.10], [0.42, 0.16, 0.86], [1.35, 0.95, 0.55], [1.00, 0.76, 0.55], [2.4, 2.1, 1.9], [1.7, 1.15, 0.45], 0.78],
};
const v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(',')})`;
export const doorTo = (n) => `door${n}`; // name of the material
export function doorLight(M, ...heavens) {
  for (const n of heavens) { if (M[doorTo(n)]) continue; const [a, b, petal, ring, mid, rim, k] = TO[n];
    const m = (M[doorTo(n)] = new THREE.ShaderMaterial({ uniforms: { uT: M.time }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uT; varying vec2 vUv; void main(){ vec2 p=vUv*2.-1.; float r=length(p), a=atan(p.y,p.x);
        float w=sin(a*8.+uT*.35+r*5.)*.5+.5, q=sin(a*12.-uT*.5-r*9.)*.5+.5, rp=sin(r*16.-uT*1.6)*.5+.5; vec3 c=mix(${v3(a)},${v3(b)},smoothstep(.15,.95,r)*(.35+.65*q));
        c+=${v3(petal)}*pow(w,3.)*(1.-r)*.9+${v3(ring)}*rp*.16; c*=${k.toFixed(2)}; c=mix(c,${v3(mid)},exp(-r*r*9.)); c+=${v3(rim)}*smoothstep(.87,1.,r); gl_FragColor=vec4(c,1.); }` })); m.userData.noCast = true; }
}
