// Takes the pictures behind the pencil drawing and the small map from the built game (celestial-palace.html).
// Run after a world has changed its look, then build again: node tools/pictures.mjs            (all eight worlds)
//                                                           node tools/pictures.mjs 4 west     (only these)
// Needs Google Chrome, playwright-core (PLAYWRIGHT=/folder/that/has/it if it is not installed here) and python3 with numpy and Pillow.
// Each opening picture is wider and taller than a screen, so that every window shape finds its part of it: see PIC in src/game/sketch.worker.js.
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { MAPS } from '../src/maps/index.js';

const { chromium } = createRequire(process.env.PLAYWRIGHT ? process.env.PLAYWRIGHT + '/x.js' : import.meta.url)('playwright-core'), here = new URL('..', import.meta.url), run = promisify(execFile);
const page0 = new URL('celestial-palace.html', here).href, raw = tmpdir() + '/heaven-pictures/'; mkdirSync(raw, { recursive: true });
const todo = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MAPS);
const one = async (k) => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1980, height: 1170 } }); p.on('pageerror', (e) => console.log(k, e.message));
  await p.goto(page0 + (+k ? '?heaven=' + k : '?city=' + k)); await p.waitForFunction(() => window.__game && document.getElementById('bar').className === 'done', null, { timeout: 150000 });
  await p.addStyleTag({ content: '#title,#hud,#opening{display:none!important}' });
  await p.evaluate(() => { const G = __game, D = G.world.D, cam0 = D.titleCam.bind(D); G.hold = true; D.titleCam = (c, t, plain) => (Math.atan(Math.tan((cam0(c, 0, plain) * Math.PI) / 360) * 1.3) * 360) / Math.PI; for (let i = 0; i < 24; i++) G.step(10, 1 / 60); }); await p.waitForTimeout(300);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => { __game.step(1, 0.0001); r(); }))); await p.screenshot({ path: raw + k + '.png' });
  const top = await p.evaluate(({ x, z, h }) => { // straight from above, without clouds and haze
    const G = __game, T = G.THREE, r = G.renderer, c = new T.OrthographicCamera(-h, h, h, -h, 1, 2400); G.tune.far = 99; G.view([x, h * 1.6, z + 1], [x, 0, z], 60); c.layers.enableAll(); c.position.set(x, 900, z); c.up.set(0, 0, -1); c.lookAt(x, 0, z); c.updateMatrixWorld();
    r.setPixelRatio(1); r.setSize(2000, 2000, false); r.setRenderTarget(null); r.setClearColor(0xe9e1f2, 1); r.clear(); G.scene.background = null; r.toneMapping = T.ACESFilmicToneMapping; r.outputColorSpace = T.SRGBColorSpace; r.render(G.scene, c); return r.domElement.toDataURL('image/jpeg', 0.95);
  }, MAPS[k]); writeFileSync(raw + k + '-top.jpg', Buffer.from(top.split(',')[1], 'base64')); await b.close();
  const { stdout } = await run('python3', [fileURLToPath(new URL('tools/strokes.py', here)), k, raw, fileURLToPath(new URL('src/', here))]); console.log(stdout.trim());
};
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await one(todo.shift()); }));
