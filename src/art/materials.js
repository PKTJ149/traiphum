import * as THREE from 'three';

export function makeMaterials(T) {
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const nv = (k) => new THREE.Vector2(k, k);
  const rep = (t, k) => { const c = t.clone(); c.repeat.set(k, Array.isArray(k) ? k[1] : k); c.needsUpdate = true; return c; };
  const M = {
    // Carved gold, smooth gold, and gold lit from within (interiors)
    gold: S({ color: 0xffcd74, metalness: 1, roughness: 0.27, normalMap: rep(T.ornN, 0.62), normalScale: nv(1.1), envMapIntensity: 1.25, emissive: 0x3a2008, emissiveIntensity: 0.16 }),
    goldBig: S({ color: 0xffcd74, metalness: 1, roughness: 0.28, normalMap: rep(T.ornN, 0.3), normalScale: nv(1.2), envMapIntensity: 1.25, emissive: 0x3a2008, emissiveIntensity: 0.16 }),
    goldPlain: S({ color: 0xffd282, metalness: 1, roughness: 0.17, normalMap: rep(T.waterN, 0.9), normalScale: nv(0.16), envMapIntensity: 1.3, emissive: 0x3a2008, emissiveIntensity: 0.14 }),
    goldGlow: S({ color: 0xffc878, metalness: 1, roughness: 0.3, normalMap: rep(T.ornN, 0.45), normalScale: nv(1.3), envMapIntensity: 1.3, emissive: 0xc8741c, emissiveIntensity: 0.14 }),
    pearl: S({ map: rep(T.marbleC, 0.3), color: 0xfffaf2, roughness: 0.24, metalness: 0.0, emissive: 0x3a3848, emissiveIntensity: 0.16 }),
    shade: S({ color: 0x7a4a1e, metalness: 0.75, roughness: 0.46, normalMap: rep(T.ornN, 0.4), normalScale: nv(1.3), emissive: 0x2c1606, emissiveIntensity: 0.5, side: THREE.DoubleSide }), // deep bronze inside the gables
    eave: S({ color: 0xe6bc72, metalness: 0.8, roughness: 0.4, normalMap: rep(T.ornN, 0.4), normalScale: nv(1.1), emissive: 0x6a4a22, emissiveIntensity: 0.6, side: THREE.DoubleSide }),
    step: S({ map: rep(T.marbleC, 0.2), color: 0xeceaef, roughness: 0.2 }),
    marble: S({ map: rep(T.marbleC, 0.22), color: 0xeae9ee, roughness: 0.42 }),
    // polished marble you walk on: large slabs, gold flowers and emeralds (floor), or plain slabs (hallFloor)
    floor: S({ map: rep(T.floorC, 0.125), color: 0xf0ecec, roughness: 1, roughnessMap: rep(T.floorM, 0.125), metalness: 1, metalnessMap: rep(T.floorM, 0.125) }),
    carved: S({ map: rep(T.marbleC, 0.35), color: 0xffffff, roughness: 0.2, metalness: 0, emissive: 0x3a3848, emissiveIntensity: 0.14 }), // white marble for carved rails
    enamel: S({ color: 0x14207a, roughness: 0.14, metalness: 0.2, emissive: 0x0a1468, emissiveIntensity: 0.4 }),
    tile: S({ map: rep(T.tileC, 0.34), normalMap: rep(T.tileN, 0.34), normalScale: nv(1.1), metalness: 0.05, roughness: 0.46, side: THREE.DoubleSide }),
    mosaic: S({ map: rep(T.mosC, 0.42), roughnessMap: rep(T.mosM, 0.42), metalnessMap: rep(T.mosM, 0.42), metalness: 1, roughness: 1, normalMap: rep(T.ornN, 0.42), normalScale: nv(0.8), emissive: 0x241402, emissiveIntensity: 0.4 }),
    lace: S({ map: rep(T.laceC, 0.3), roughnessMap: rep(T.mosM, 0.3), metalnessMap: rep(T.mosM, 0.3), metalness: 0.9, roughness: 1, normalMap: rep(T.ornN, 0.3), normalScale: nv(0.8), emissive: 0x4a3820, emissiveIntensity: 0.4, side: THREE.DoubleSide }),
    filigree: S({ map: rep(T.filC, 0.4), roughnessMap: rep(T.mosM, 0.4), metalnessMap: rep(T.mosM, 0.4), metalness: 0.9, roughness: 0.9, normalMap: rep(T.ornN, 0.4), normalScale: nv(1.2), emissiveMap: rep(T.filC, 0.4), emissive: 0xffffff, emissiveIntensity: 0.2, side: THREE.DoubleSide }),
    opal: S({ map: rep(T.opalC, 0.3), roughness: 0.12, metalness: 0.08, emissive: 0x6f8894, emissiveIntensity: 0.34 }),
    glow: S({ color: 0x3a2410, emissive: 0xffbe6a, emissiveIntensity: 1.7, roughness: 0.6 }),
    petalLamp: S({ color: 0xffe6d2, roughness: 0.4, side: THREE.DoubleSide, emissive: 0xff9c4e, emissiveIntensity: 0.62 }),
    lotusGlow: S({ color: 0xffeccc, roughness: 0.35, side: THREE.DoubleSide, emissive: 0xffa844, emissiveIntensity: 0.95 }),
    lamp: S({ color: 0xfff4dc, emissive: 0xffd896, emissiveIntensity: 1.5, roughness: 0.15 }),
    naga: S({ map: rep(T.nagaC, 0.36), normalMap: rep(T.tileN, 0.36), normalScale: nv(1), metalness: 0.45, roughness: 0.28, emissive: 0x04301e, emissiveIntensity: 0.5, side: THREE.DoubleSide }),
    halo: S({ color: 0x2a1404, emissiveMap: T.halo, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.7 }),
    stars: S({ color: 0x22283c, emissiveMap: T.stars, emissive: 0xffffff, emissiveIntensity: 0.62, roughness: 0.3, side: THREE.DoubleSide }),
    coffer: S({ color: 0xa8732c, metalness: 0.8, roughness: 0.45, normalMap: rep(T.ornN, 0.28), normalScale: nv(1.2), emissive: 0x5a3008, emissiveIntensity: 0.3 }),
    hallFloor: S({ map: rep(T.slabC, 0.125), color: 0xf2eceb, roughness: 0.1, metalness: 0 }),
    rosette: S({ map: T.rosette, alphaTest: 0.5, roughness: 1, roughnessMap: T.rosetteM, metalness: 1, metalnessMap: T.rosetteM, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    medal: S({ map: T.medal, alphaTest: 0.5, roughness: 1, roughnessMap: T.medalM, metalness: 1, metalnessMap: T.medalM, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    strip: S({ map: T.strip, roughness: 1, roughnessMap: T.stripM, metalness: 1, metalnessMap: T.stripM, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    column: S({ map: rep(T.marbleC, 0.19), color: 0xefe8ea, roughness: 0.22, envMapIntensity: 0.62 }),
    pearlBead: S({ color: 0xfff6ee, roughness: 0.12, emissive: 0x6a5c58, emissiveIntensity: 0.4 }),
    crystal: S({ color: 0xffffff, roughness: 0.02, metalness: 0.1, emissive: 0xffe4b8, emissiveIntensity: 0.9 }),
    door: S({ color: 0x173a30, metalness: 0.7, roughness: 0.4, normalMap: rep(T.ornN, 0.5), normalScale: nv(1.2) }),
    pool: S({ color: 0x0c3440, roughness: 0.05, metalness: 0.35, normalMap: T.waterN, normalScale: nv(0.22) }),
    emerald: S({ color: 0x07a05c, roughness: 0.06, metalness: 0.25, emissive: 0x04b060, emissiveIntensity: 0.42, flatShading: true }),
    sapphire: S({ color: 0x1746c8, roughness: 0.06, metalness: 0.25, emissive: 0x123cc8, emissiveIntensity: 0.45, flatShading: true }),
    aqua: S({ color: 0x20b4c4, roughness: 0.06, metalness: 0.2, emissive: 0x109cb0, emissiveIntensity: 0.4, flatShading: true }),
    rock: S({ map: T.rockC, normalMap: T.rockN, normalScale: nv(1.5), roughness: 0.9, vertexColors: true }),
    grass: S({ map: rep(T.grassC, 0.3), roughness: 0.95, vertexColors: true }),
    blade: S({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
    leaf: S({ map: T.leafA, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, vertexColors: true, emissive: 0x1c2a08, emissiveIntensity: 0.5 }),
    pink: S({ map: T.pinkA, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true, emissive: 0x40142c, emissiveIntensity: 0.5 }),
    peach: S({ map: T.peachA, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true, emissive: 0x5a2014, emissiveIntensity: 0.5 }),
    bark: S({ map: rep(T.barkC, 0.8), color: 0xa98a63, roughness: 0.82, normalMap: rep(T.barkN, 0.8), normalScale: nv(1.4) }),
    coral: S({ map: rep(T.barkC, 0.5), color: 0xf58a7c, roughness: 0.42, normalMap: rep(T.barkN, 0.5), normalScale: nv(1.5), emissive: 0x7a2c22, emissiveIntensity: 0.3 }),
    garland: S({ color: 0xffdca0, roughness: 0.5, emissive: 0xc8843c, emissiveIntensity: 0.3 }),
    blossom: S({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide, emissive: 0xa8805c, emissiveIntensity: 0.4 }),
    petal: S({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x5a1c38, emissiveIntensity: 0.4 }),
    pad: S({ map: T.padC, roughness: 0.42, side: THREE.DoubleSide, vertexColors: true }),
    stem: S({ color: 0x5d8a3c, roughness: 0.8, side: THREE.DoubleSide }),
    skin: S({ color: 0xf0c3a0, roughness: 0.5, emissive: 0x4a2010, emissiveIntensity: 0.22 }),
    hair: S({ color: 0x17100e, roughness: 0.4 }),
    silk: S({ color: 0xf3e4ee, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x3a2838, emissiveIntensity: 0.22 }),
    silkBlue: S({ color: 0xc3dcec, roughness: 0.48, side: THREE.DoubleSide, emissive: 0x1c2c3c, emissiveIntensity: 0.22 }),
    ivory: S({ map: rep(T.marbleC, 0.12), color: 0xffffff, roughness: 0.38, emissive: 0x2c2a34, emissiveIntensity: 0.18 }),
    silkRose: S({ color: 0xe9b8cc, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x3c1c2a, emissiveIntensity: 0.22 }),
    curtain: S({ color: 0xf6e6d8, roughness: 0.55, side: THREE.DoubleSide, emissive: 0x5a4030, emissiveIntensity: 0.3 }),
    lip: S({ color: 0xc2554e, roughness: 0.4 }),
    goldSmooth: S({ color: 0xffc250, metalness: 1, roughness: 0.26, emissive: 0xc06a10, emissiveIntensity: 0.34 }),
    wood: S({ color: 0x8a4a1c, roughness: 0.3 }),
    dark: S({ color: 0x1a1210, roughness: 0.3 }),
  };
  // Light passing through thin leaves: let them glow a little with their own colour
  for (const [k, e] of [['leaf', 0.2], ['pink', 0.26], ['peach', 0.42]]) { M[k].emissive.set(0xffffff); M[k].emissiveMap = M[k].map; M[k].emissiveIntensity = e; }
  // Leaves and petals sway: a tiny position offset in the vertex shader.
  const time = { value: 0 };
  for (const k of ['leaf', 'pink', 'peach']) {
    M[k].onBeforeCompile = (s) => {
      s.uniforms.uT = time;
      s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed += vec3(sin(uT*1.3+position.x*.8+position.z), sin(uT*1.7+position.x*1.3)*.5, cos(uT*1.1+position.z*.9+position.y)) * .045 * smoothstep(0.,1.5, uv.x+uv.y);`);
    };
  }
  M.time = time;
  Object.defineProperty(M, 'time', { enumerable: false });
  return M;
}
