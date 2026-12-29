// Builds the small city models for the overview of heaven 1 and saves them as src/world/h1/city-<name>.bin.
// Run with: npm run bake (npm run build does it by itself), or node tools/bake.mjs pearl for one city
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const id = process.argv[2], CITIES = ['red', 'pearl'];
if (!id) { const codes = await Promise.all(CITIES.map((c) => new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), c], { stdio: 'inherit' }).on('exit', done)))); process.exit(codes.some((c) => c !== 0) ? 1 : 0); } // side by side
const { createServer } = await import('vite'), vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' }), load = (p) => vite.ssrLoadModule(p), t0 = Date.now();
const { Builder } = await load('/src/core/geo.js'), { useMap, WalkMap } = await load('/src/core/map.js'), { distant } = await load('/src/core/lod.js'), { pack } = await load('/src/core/pack.js'), D = (await load('/src/world/h1/citymodels.js')).MODELS[id], THREE = await load('three');
const mats = new Proxy({}, { get: (o, k) => (o[k] ||= Object.assign(new THREE.MeshBasicMaterial(), { name: k })) }), group = new THREE.Group(), B = new Builder(); useMap(new WalkMap()); B.least = D.least; for (const fn of D.steps) fn(B);
distant(Object.values(B.build(mats, group).meshes), group, D); let tris = 0;
const meshes = group.children.map((m) => { const g = m.geometry; tris += g.index.count / 3; if (!g.attributes.position.array.every(Number.isFinite)) throw new Error(`${id}: broken points in ${m.name}`); return { name: m.name, material: m.material.name, attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, a.array])), index: g.index.array }; });
const file = gzipSync(pack(meshes), { level: 9 }); writeFileSync(new URL(`../src/world/h1/city-${id}.bin`, import.meta.url), file);
console.log(`${id}: ${meshes.length} objects, ${Math.round(tris / 1000)}k triangles, ${(file.length / 1e6).toFixed(2)} MB, ${((Date.now() - t0) / 1000).toFixed(1)} s`); await vite.close();
