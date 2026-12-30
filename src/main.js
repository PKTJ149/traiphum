import { gateAsk } from './game/gateask.js';
import { addLods, pickLods, addDistricts, pickDistricts, lightModel } from './core/lod.js';
import { unpack } from './core/pack.js';
import { Orbit } from './game/orbit.js';
import { heavenPicker, HEAVENS } from './game/heavens.js';
import * as THREE from 'three';
import '@fontsource/trirong/latin-500.css';
import '@fontsource/charm/thai-700.css';
import '@fontsource/charm/latin-700.css';
import '@fontsource/sarabun/latin-400.css';
import '@fontsource/sarabun/thai-400.css';
import '@fontsource/sarabun/latin-ext-400.css';
import '@fontsource/sarabun/latin-500.css';
import '@fontsource/sarabun/latin-600.css';
import './style.css';
import { makeTextures, setAniso } from './art/textures.js';
import { makeMaterials } from './art/materials.js';
import { bakeSky, bakeEnv, bakeGoldEnv, SUN } from './art/sky.js';
import { Builder } from './core/geo.js';
import { Post } from './core/post.js';
import { covered } from './core/behind.js';
import { findLamps, forgetLamps, lampField } from './art/lampfield.js';
import { clamp, lerp, smooth, nextFrame } from './core/util.js';
import { useMap, ground } from './core/map.js';
import { apsara } from './world/figures.js';
import { Mirror, makeLake, polish, makeFalls, makeFx, ribbons } from './world/water.js';
import H1 from './world/h1/index.js';
import SOUTH from './world/south/index.js';
import WEST from './world/west/index.js';
import H5 from './world/h5/index.js';
import H4 from './world/h4/index.js';
import H3 from './world/h3/index.js';
import H6 from './world/h6/index.js';
import H2 from './world/h2.js';
import GODS from './world/gods/index.js';
import { goalPicker } from './game/goals.js';
import { Player } from './game/player.js';
import { Sound } from './game/audio.js';
import { sketchScreen } from './game/sketch.js';
import { opening } from './game/opening.js';
import { gateway } from './game/gateway.js';
import { arrivalWords } from './game/arrival.js';
import { dayTime } from './game/daytime.js';
import { miniMap } from './game/minimap.js';

const WORLDS = { 1: H1, 2: H2, 3: H3, 4: H4, 5: H5, 6: H6, south: SOUTH, west: WEST, plaza: GODS }; // one entry per world that is open; each file lists its buildings, places, light and water
const GOLDS = ['gold', 'goldBig', 'goldPlain', 'goldGlow', 'goldSmooth', 'eave', 'coffer', 'shade', 'mosaic', 'lace', 'filigree'];
const $ = (id) => document.getElementById(id);
const canvas = $('view'), enter = $('enter');
const query = new URLSearchParams(location.search), asked = +query.get('heaven'), first = [2, 3, 4, 5, 6].includes(asked) ? asked : 1, city = WORLDS[query.get('city')] ? query.get('city') : null; // the first heaven opens by default
let pick = () => {}; const picker = heavenPicker($, first, (n) => pick(n)); const LEADS = { heaven: first, human: 'plaza' }; /* where each world of the gateway begins */ const words0 = (n) => WORLDS[n].label || H1.goals.find((g) => g.world === n); if (city) picker.toward(city, words0(city)); // a city opened by its own address is drawn under its own name
// The loading screen draws the world you are going to, exactly where the camera of its opening view will show it. An upright window sees more from top to bottom, and in heaven 1 a little further to the right.
const openFov = (w) => WORLDS[w].titleCam(new THREE.PerspectiveCamera(), 0), half = (d) => Math.tan((d * Math.PI) / 360);
const sketch = sketchScreen($, { zoom: (w) => (innerWidth < innerHeight ? half(openFov(w)) / half(Math.min(82, openFov(w) * 1.24)) : 1), shift: (w) => (w === '1' && innerWidth / innerHeight <= 1.3 ? 35 : 0) }); const gate = gateway($), direct = city || query.has('heaven'); // an address that names a heaven or a city goes straight there, without the gateway
if (direct) sketch.start(city || first); else gate.show();
const step = async (t, k) => { sketch.progress(k, t); await nextFrame(); await nextFrame(); };

async function boot() {
  await opening($); // the logo starts to play before the heavy work begins
  let begins = city || first; if (!direct) { begins = LEADS[await gate.choice()]; picker.toward(begins, words0(begins)); sketch.start(begins); await gate.leave(); } // a world is only built once it is chosen, so that the gateway stays quick
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = true;
  setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.12, 2400); cam.layers.enable(1);

  // --- shared by every heaven: surfaces, mirrors, screen effects
  await step('Carving the gold', 0.04); const T = makeTextures(), M = makeMaterials(T), goldEnv = bakeGoldEnv(renderer), gild = (list) => { for (const k of list) if (M[k]) M[k].envMap = goldEnv; }; gild(GOLDS);
  const mirror = new Mirror(1024), glass = new Mirror(1024), blank = new THREE.Texture(), FM = { tM: { value: glass.rt.texture }, uM: { value: glass.mat }, uMk: { value: 0 }, uMh: { value: 0 } };
  for (const m of [M.floor, M.hallFloor, M.medal, M.strip, M.rosette]) polish(m, FM); // `mirror` is the lake, `glass` the polished floor you stand on
  const post = new Post(renderer, cam), rb = ribbons();

  // --- one heaven: built when you enter it, removed when you enter another
  let W = null;
  async function load(n) {
    const D = WORLDS[n]; if (W) unload();
    await step('Preparing the sky', 0.08); SUN.set(...D.sunAt).normalize();
    const sky = await bakeSky(renderer, (k) => sketch.progress(0.08 + k * 0.2), D.sky), root = new THREE.Group(); scene.add(root); root.add(sky.dome);
    const env = bakeEnv(renderer, sky.dome, D.envLow, D.envLight); scene.environment = env; scene.environmentIntensity = D.envK;
    if (D.materials) { await step('Cutting the gems', 0.3); D.materials(M, T, { gild, polish: (m) => polish(m, FM) }); }
    const models = []; // finished small cities that are only shown in the overview; they have no say in where you can walk
    if (D.models) { await step('Placing the cities', 0.32); for (const [tag, url] of Object.entries(D.models)) { const model = await unpack(url, M); root.add(model); models.push({ tag, model, ball: new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()), light: lightModel(model, 0.9) }); } }
    useMap(D.map); forgetLamps(); const B = new Builder(); let k = 0; for (const [label, fn] of D.steps) { await step(label, 0.34 + (0.46 * k++) / D.steps.length); fn(B); }
    await step('Filling the lake', 0.8);
    const lampBox = D.lampBox || findLamps(B.b), built = B.build(M, root), lake = makeLake(mirror, T, SUN, D.lake), falls = makeFalls(T, D.falls, D.isles, D.curtain, D.fallTint); root.add(lake, falls);
    const list = Object.entries(built.meshes), fixed = Object.values(built.meshes); for (const m of fixed) m.geometry.computeBoundingBox(); await step('Setting the horizon', 0.84); { const T0 = performance.now(); addLods(list.filter(([key]) => !/\|(leaf\w*|pink|bloom\w+)#/.test(key)).map(([, m]) => m), D.coarse, D.rough); G.lodMs = performance.now() - T0; }
    for (const [key, m] of list) if (D.noShadow.test(key)) m.castShadow = false;
    const leafy = new Set(list.filter(([key]) => /\|(leaf\w*|pink|bloom\w+)#/.test(key)).map(([, m]) => m)), districts = addDistricts(fixed.filter((m) => !leafy.has(m)), root, D.district || ((c) => Math.floor(c.x / 110) + ',' + Math.floor(c.z / 110)), D.vast), lods = fixed.filter((m) => m.userData.lod); fixed.push(...districts.meshes); const fine = fixed.filter((m) => m.userData.far); for (const m of fine) if (/^lake\|/.test(m.name) && m.userData.far < 50) m.userData.far = 26;

    for (const q of models) { q.foot = new THREE.Group(); root.add(q.foot); for (const m of fixed) if (m.userData.tag === q.tag) q.foot.add(m); q.foot.visible = false; } // what each model stands in for

    // light: one warm sun with a single large shadow map; sky and bounce light from the probe
    const S = D.sun, L = new THREE.Vector3(...S.dir).normalize(), sun = new THREE.DirectionalLight(S.color, S.power); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.07; sun.shadow.radius = 1.6;
    const aim = (x, y, z, [a, b]) => { sun.position.copy(L).multiplyScalar(S.dist || 260).add(sun.target.position.set(x, y, z)); Object.assign(sun.shadow.camera, { left: -a, right: a, top: b, bottom: -b, near: 10, far: (S.dist || 260) + 300 }); sun.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; };
    const hemi = new THREE.HemisphereLight(...D.hemi); aim(...S.mid, S.half); root.add(sun, sun.target, hemi);
    const turn = (dir, shade) => { L.copy(dir); sun.position.copy(L).multiplyScalar(S.dist || 260).add(sun.target.position); if (!shade) return; if (S.follow) W.shadowAt = null; else aim(...S.mid, S.half); }; // the sun moves on; shade: draw the shadows anew as well
    const lamps = D.lamps.slice(0, 3).map(([x, y, z, i, d, col]) => { const p = new THREE.PointLight(col || 0xffb45e, i, d, 1.7); p.position.set(x, y, z); p.userData.i = i; root.add(p); return p; });
    const light = (at) => { if (D.lamps.length > 3) [...D.lamps].sort((a, b) => Math.hypot(a[0] - at.x, a[2] - at.z) - Math.hypot(b[0] - at.x, b[2] - at.z)).slice(0, 3).forEach(([x, y, z, i, d, col], k) => { lamps[k].position.set(x, y, z); lamps[k].color.set(col || 0xffb45e); lamps[k].distance = d; lamps[k].userData.i = i; }); };

    // flying apsaras with silk ribbons
    const ab = new Builder(); (D.flyer || apsara)(ab); const ag = new THREE.Group(); ab.build(M, ag); ag.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.matrixAutoUpdate = false; } });
    const fly = D.fly.map(([x, y, z, r, w, ph, s]) => { const g = new THREE.Group(), inner = new THREE.Group(); inner.add(ag.clone()); const rr = new THREE.Mesh(rb.g, rb.mat); rr.frustumCulled = false; rr.renderOrder = 6; inner.add(rr); inner.rotation.x = 0.62; g.add(inner); g.scale.setScalar(s); root.add(g); return { g, x, y, z, r, w, ph }; });
    const F = makeFx(T, sky.puffs, post.fxU, { clouds: (add, R) => D.clouds(add, R), shafts: D.shafts, tint: D.cloudTint, deep: D.cloudDeep }); D.effects?.({ fx: F.fx, T, fxU: post.fxU, time: F.up });
    const moving = D.live?.({ root, M, T });
    const field = lampBox && lampField(lampBox, D.lampBox ? 512 : 768); post.setWorld(D); post.setField(field); me.pace = D.pace ?? 1; // a very large world is walked faster
    W = { n, D, root, moving, field, models, sky, env, built, lake, falls, fixed, fine, lods, districts: districts.list, sun, hemi, turn, aim, light, lamps, fly, F, ag, found: W?.found || new Set(), shadowAt: null, lakeBox: new THREE.Box3(new THREE.Vector3(...D.lake.box[0]), new THREE.Vector3(...D.lake.box[1])),
      leaves: list.filter(([key]) => /\|(leaf\w*|pink|bloom\w+)#/.test(key)).map(([, m]) => m), inside: list.filter(([key]) => D.inside.test(key)).map(([, m]) => m) };
    clock.meet(W, post, M); G.built = built; G.sun = sun; G.fly = fly; G.places = D.places; G.lakeBox = W.lakeBox; G.world = W;
  }
  function unload() {
    clock.leave();
    scene.remove(W.root); const seen = new Set(); W.root.traverse((o) => { if (o.geometry && o.geometry !== rb.g) seen.add(o.geometry); o.userData.lod?.forEach((g) => seen.add(g)); o.userData.vast?.forEach((g) => seen.add(g)); }); W.ag.traverse((o) => o.geometry && seen.add(o.geometry)); W.F.fx.traverse((o) => { if (o.geometry) seen.add(o.geometry); if (o.material) o.material.dispose(); }); for (const g of seen) g.dispose();
    W.lake.material.dispose(); W.falls.material.dispose(); W.sun.shadow.map?.dispose(); W.sky.free(); W.env.dispose(); if (W.field) { post.setField(null); W.field.lamps.dispose(); W.field.floods.dispose(); } W = null;
  }

  // --- sizing and automatic quality
  let ratio = 1, qual = 'auto', small = matchMedia('(pointer: coarse)').matches; const maxR = () => Math.min(devicePixelRatio, qual === 'high' ? 2 : qual === 'low' ? 0.8 : small ? 1.2 : 1.35);
  const size = () => { const w = innerWidth, h = innerHeight, d = maxR() * ratio; cam.aspect = w / Math.max(h, 1); renderer.setPixelRatio(d); renderer.setSize(w, h, false); post.size(w * d, h * d); post.ao = qual !== 'low'; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();

  // --- game state
  const me = new Player(canvas), snd = new Sound(), mood = {}, foundIn = {}; let mode = 'title', greet = false, since = 0, area = null, areaT = 0, focus = null, insp = 0, near1 = null, fly0 = null, fov = 60, t = 0, hintT = 0, hopHint = false, PLACES = [], marks = [], found = new Set(); const look = new THREE.Quaternion(), tmp = new THREE.Vector3(), mtx = new THREE.Matrix4();
  let wideness = 57; // how wide you see while walking, in degrees from top to bottom
  try { me.sens = +localStorage.cpSens || 1; $('sens').value = me.sens; wideness = clamp(+localStorage.cpView || 57, 45, 90); $('width').value = wideness; } catch {}
  const widen = (v) => { wideness = clamp(v, 45, 90); $('width').value = wideness; try { localStorage.cpView = wideness; } catch {} }; $('width').oninput = (e) => widen(+e.target.value);
  addEventListener('wheel', (e) => { if (mode !== 'play' || focus || $('pause').open || gates.open) return; e.preventDefault(); widen(wideness + clamp(e.deltaY * (e.deltaMode ? 20 : 1), -60, 60) * 0.06); hint(wideness >= 90 ? 'Widest view' : wideness <= 45 ? 'Closest view' : 'Scroll to widen the view', 1.4); }, { passive: false });
  const pips = $('pips');
  const refresh = () => { $('count').textContent = `${found.size} of ${PLACES.length}`; [...pips.children].forEach((e, i) => e.classList.toggle('on', i < found.size)); $('list').replaceChildren(...PLACES.map((p) => { const li = document.createElement('li'); li.textContent = p.name; li.className = found.has(p.id) ? 'on' : ''; return li; })); };
  const moveIn = () => { // point the walker, the place markers and the menu at the heaven that was just built
    const D = W.D; PLACES = D.places; found = foundIn[W.n] ||= new Set(); G.found = found; pips.replaceChildren(...PLACES.map(() => document.createElement('i'))); marks.forEach((d) => d.remove());
    marks = PLACES.map((p) => { const d = document.createElement('div'); d.className = 'mk'; d.hidden = true; if (p.go) { d.className = 'mk go'; d.innerHTML = `<b>${p.name}<small lang="th">${p.thai}</small></b><i></i>`; d.onclick = () => near1 === p && inspect(); } $('markers').append(d); return d; }); Object.assign(mood, D.areas[D.startArea]); $('restart').textContent = D.restart; $('look').hidden = !D.home; survey(null); me.reset(); area = null; orbit.reset(); goals.load(D.goals); words.stop(); map.load(W.n, PLACES); refresh();
  };
  const clock = dayTime($, { hint: (s, d) => hint(s, d) }); $('time').addEventListener('click', () => { if (mode === 'play') canvas.focus(); });
  const words = arrivalWords($, { city: words0 }), map = miniMap($, () => help(false));
  const help = (show = $('keys').classList.contains('off')) => { $('keys').classList.toggle('off', !show); $('help').setAttribute('aria-expanded', show); if (show && innerWidth < 1180) words.end(); }; $('help').onclick = (e) => { help(); e.currentTarget.blur(); }; $('keys').onclick = () => help(false); // the list of keys stays away until you ask for it
  const hint = (s, d = 4) => { $('hint').textContent = s; $('hint').classList.add('on'); hintT = d; };
  const openCard = (p) => { focus = p; $('card').querySelector('h2').textContent = p.name; $('card').querySelector('p').textContent = p.text; $('cardThai').textContent = p.thai || ''; $('cardThai').hidden = !p.thai; $('cardSoon').hidden = !p.soon; $('card').hidden = true; void $('card').offsetWidth; $('card').hidden = false; $('prompt').hidden = true; me.active = false; me.keys.clear(); me.stick = [0, 0]; if (!found.has(p.id)) { found.add(p.id); snd.found(); refresh(); if (found.size === PLACES.length) setTimeout(() => hint(W.D.all, 7), 1200); } };
  const closeCard = () => { if (!focus) return; focus = null; $('card').hidden = true; me.active = mode === 'play'; }; $('cardClose').onclick = () => { closeCard(); me.lock(); };
  const inspect = () => (focus ? closeCard() : near1?.go ? gates.ask(near1) : near1 && openCard(near1)); $('prompt').onclick = inspect;
  // before every gate: ask first, then travel
  const gates = gateAsk($, { here: () => +(W.D.home || W.n) || 0 /* the human world lies below them all */, hold: (p) => { map.toggle(false); me.active = false; me.keys.clear(); me.stick = [0, 0]; $('prompt').hidden = true; if (me.locked) document.exitPointerLock(); if (!found.has(p.id)) { found.add(p.id); refresh(); } }, release: () => { me.active = mode === 'play'; me.lock(); canvas.focus(); }, go: (p) => travel(p.go) });
  let opened = 0; const fresh1 = () => performance.now() - opened < 350; // the Esc press that opened the menu must not close it again
  const pause = () => { if (mode !== 'play' || $('pause').open || gates.open) return; opened = performance.now(); closeCard(); map.toggle(false); me.active = false; me.keys.clear(); $('pause').showModal(); $('resume').focus(); }, resume = () => { $('pause').close(); me.active = mode === 'play'; me.lock(); canvas.focus(); };
  $('resume').onclick = resume; $('pause').addEventListener('cancel', (e) => { e.preventDefault(); if (!fresh1()) resume(); }); $('pause').addEventListener('keydown', (e) => { if (e.code !== 'Escape') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat && !fresh1()) resume(); }); $('restart').onclick = () => { veil(() => me.reset()); resume(); }; $('places').onclick = pause;
  // leave the walk: fade out, then show the wide opening view and its Enter button again
  $('overview').onclick = () => { $('pause').close(); if (W.D.home) { mode = 'leaving'; me.active = false; me.keys.clear(); words.stop(); veil(goHome); return; } stepBack(() => { if (goals.list) goals.show(true); else $('enter').focus({ preventScroll: true }); }); };
  const goHome = async () => { const h = W.D.home; await 0; busy = true; $('hud').classList.remove('on'); $('hud').hidden = true; mode = 'title'; survey(null); picker.toward(h); sketch.start(h); $('title').classList.add('building'); $('title').classList.remove('gone'); await arrive(h); goals.show(true); };
  const stepBack = (then) => { mode = 'leaving'; words.stop(); map.toggle(false); me.active = false; me.keys.clear(); $('hud').classList.remove('on'); veil(() => { me.reset(); orbit.reset(); mode = 'title'; area = null; $('hud').hidden = true; $('title').classList.remove('gone'); then(); }); };
  // The wide view of a city that is a world of its own: turn it, move closer, then press Enter the city.
  let seen = null; const goalHere = () => WORLDS[W.D.home]?.goals.find((g) => g.world === W.n);
  const survey = (g) => { seen = g; $('title').classList.toggle('wide', !!g); $('wide').hidden = !g; if (!g) return; $('wideName').textContent = g.name; $('wideThai').textContent = g.thai; $('wideGo').focus({ preventScroll: true, focusVisible: false }); };
  $('wideGo').onclick = () => { if (busy || !seen) return; begin(); }; $('wideBack').onclick = () => { if (!busy) goHome(); }; $('look').onclick = () => { $('pause').close(); stepBack(() => survey(goalHere())); };
  let fade = 0, fadeTo = 1, fadeFn = null; const veil = (fn) => { fadeTo = 0; fadeFn = fn; };
  $('sens').oninput = (e) => { me.sens = +e.target.value; try { localStorage.cpSens = me.sens; } catch {} }; $('vol').oninput = (e) => { snd.vol = +e.target.value; snd.on = snd.vol > 0; snd.level(); }; $('qual').onchange = (e) => { qual = e.target.value; ratio = 1; size(); };
  let escEarly = false; me.onunlock = () => { if (mode === 'play' && !focus) pause(); else if (mode === 'intro') escEarly = true; }; // Esc during the opening flight opens the menu on landing
  me.onnolock = () => hint('Hold and drag the mouse to look around.', 6);
  me.onstep = (land) => snd.step1(W.D.soft(me.p.x, me.y, me.p.z), me.run > 0.5 || land);
  addEventListener('keydown', (e) => { if (e.repeat || mode !== 'play' || $('pause').open || gates.open) return; if (e.code === 'KeyE' || (e.code === 'Escape' && focus)) { e.preventDefault(); inspect(); } else if (e.code === 'Escape' || e.code === 'KeyQ') { e.preventDefault(); if (map.open) return map.toggle(false); if (me.locked) document.exitPointerLock(); pause(); } else if (e.code === 'KeyN') map.toggle(); else if (e.code === 'KeyM') hint(snd.toggle() ? 'Sound on' : 'Sound off', 1.6); else if (e.code === 'KeyT') clock.press(); else if (e.code === 'KeyH') help(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) snd.c?.suspend(); else snd.c?.resume(); });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') document.body.classList.add('touch'); });

  $('worlds').onclick = async () => { if (busy || mode !== 'title' || gate.open) return; gate.show(); G.hold = true; const to = LEADS[await gate.choice()]; G.hold = false;
    if (to === W.n || (+to && +W.n)) { await gate.leave(); enter.focus({ preventScroll: true }); return; } // the world that is still there behind the gateway
    busy = true; picker.busy(true); picker.toward(to, words0(to)); sketch.start(to); $('title').classList.add('building'); await gate.leave(); await arrive(to); };
  const orbit = new Orbit($('title'), () => mode === 'title' && !!W && !busy && !$('title').classList.contains('pictured'), () => W.D.orbit);
  // pressing a city: stand the traveller at its gate, then fly there
  const goals = goalPicker($, { cam, ready: () => mode === 'title' && !!W && !busy, onBack: () => { goals.show(false); orbit.home(); enter.focus({ preventScroll: true }); }, onPick: (g) => { if (g.world) return travel(g.world, g); goals.show(false); W.D.map.start = g.start; me.reset(); $('restart').textContent = g.back; begin(); } });
  // Going to another world on foot or from the overview: fade out, build it behind the loading screen, then walk straight in.
  const travel = async (n, g) => {
    if (busy) return; const walking = mode === 'play', from = W?.n; closeCard(); me.active = false; me.keys.clear(); $('prompt').hidden = true; words.stop(); map.toggle(false); if (walking) { snd.found(); mode = 'leaving'; await new Promise((r) => veil(r)); }
    busy = true; picker.busy(true); goals.show(false); $('hud').classList.remove('on'); $('hud').hidden = true; mode = 'title'; near1 = null; picker.toward(n, g); sketch.start(n); $('title').classList.add('building'); $('title').classList.remove('gone'); await sketch.covered();
    await arrive(n); if (walking) { const p = PLACES.find((q) => q.go === from); if (p?.land) { me.teleport(...p.land, 0.06); gates.keepQuiet(p); } /* coming down you step out of the gate that leads up again */ await new Promise((r) => setTimeout(r, 1300)); begin(); } else survey(g);
  };
  const begin = () => { if (mode !== 'title' || !W) return; snd.start(); mode = 'intro'; fly0 = null; if (me.reduced) orbit.reset(); orbit.home(); $('title').classList.add('gone'); $('hud').hidden = false; me.lock(); canvas.focus(); };
  // Choosing another open heaven on the title screen: fade to dark, build it, then show it from afar. Enter walks in.
  pick = async (n) => { busy = true; picker.busy(true); sketch.start(n); $('title').classList.add('building'); await sketch.covered(); await arrive(n); };
  enter.onclick = () => { if (W?.n !== picker.chosen || mode !== 'title') return; if (goals.list) { goals.show(true); $('pins').firstElementChild.focus({ preventScroll: true, focusVisible: false }); } else begin(); };

  // --- per frame
  const pc = new THREE.PerspectiveCamera(), titleCam = (dt, rate) => { const f = W.D.titleCam(cam, t - since, $('title').classList.contains('choosing')); orbit.apply(cam, dt, rate); return f; };
  function sim(dt) {
    const { D, F, lake, falls, sky, sun, lamps, fly } = W, areas = D.areas;
    t += dt; M.time.value = t; F.up.uT.value = t; lake.material.uniforms.uT.value = t; falls.material.uniforms.uT.value = t; rb.mat.uniforms.uT.value = t; sky.dome.material.uniforms.uT.value = t; { const h = clock.now, k = D.lampsRest || !D.lampBox ? h.dark : lerp(lerp(lerp(D.lampDay ?? 0.4, 0.06, h.noon), 0.7, h.dusk), 1, h.night); if (W.field) post.pOut.u.uLit.value = k; W.moving?.tick(t, k); } M.pool.normalMap.offset.set(t * 0.004, t * 0.006); // k: how much the lamps count at this hour
    for (const f of fly) { const a = f.ph + t * f.w, s = Math.sign(f.w); f.g.position.set(f.x + Math.cos(a) * f.r, f.y + Math.sin(t * 0.5 + f.ph) * 1.6, f.z + Math.sin(a) * f.r * 0.62); f.g.rotation.set(0, Math.atan2(-Math.sin(a) * f.r * s, Math.cos(a) * f.r * 0.62 * s), Math.sin(t * 0.4 + f.ph) * 0.12); }
    if (mode === 'title' || (mode === 'intro' && !fly0)) {
      fov = lerp(fov, titleCam(dt, mode === 'intro' ? 3.2 : 7), 0.1); if (mode === 'intro' && !orbit.away) fly0 = { t: 0, p: cam.position.clone(), q: cam.quaternion.clone() }; // turned away: swing back to the front first, then fly in
    }
    else {
      me.update(dt); me.pose(cam);
      if (mode === 'intro') { fly0.t += dt / (me.reduced ? 0.6 : 3.6); const k = smooth(0, 1, fly0.t); { const d = fly0.p.distanceTo(cam.position); cam.position.lerpVectors(fly0.p, cam.position, k); if (goals.list) cam.position.y += Math.sin(k * Math.PI) * d * 0.13; } look.copy(cam.quaternion); cam.quaternion.copy(fly0.q).slerp(look, k); if (fly0.t >= 1) { mode = 'play'; me.active = !focus; $('hud').classList.add('on'); area = null; greet = true; words.show(W.n); if (escEarly) { escEarly = false; pause(); } } }
      insp = lerp(insp, focus ? 1 : 0, 1 - Math.exp(-(focus ? 2.6 : 5) * dt)); if (focus) me.lastLook = focus.look;
      if (insp > 0.002 && me.lastLook) { tmp.set(...me.lastLook); pc.position.copy(cam.position); mtx.lookAt(cam.position, tmp, cam.up); look.setFromRotationMatrix(mtx); cam.quaternion.slerp(look, smooth(0, 1, insp)); if (focus && insp > 0.9) { const e = new THREE.Euler().setFromQuaternion(look, 'YXZ'); me.yaw = me.tyaw = e.y; me.pitch = me.tpitch = e.x; } }
      fov = lerp(fov, wideness + me.run * 4 - insp * 15, 1 - Math.exp(-5 * dt));
    }
    const vf = innerWidth < innerHeight ? Math.min(Math.max(82, wideness + 8), fov * 1.24) : fov; if (Math.abs(cam.fov - vf) > 0.01) { cam.fov = vf; cam.updateProjectionMatrix(); }
    if (mode === 'title') { cam.updateMatrixWorld(); goals.place(cam); }
    // area moods blend slowly so light, haze and sound change as you walk
    const id = mode === 'title' ? D.startArea : D.areaAt(me.p.x, me.y, me.p.z), tgt = areas[id], k = 1 - Math.exp(-1.3 * dt); for (const q in tgt) if (typeof tgt[q] === 'number') mood[q] += (tgt[q] - mood[q]) * k;
    if (mode === 'play' && id !== area) { area = id; if (greet) greet = false; else { $('area').textContent = tgt.name; $('area').classList.add('on'); areaT = 3.4; words.end(); } } if (areaT > 0 && (areaT -= dt) <= 0) $('area').classList.remove('on'); if (hintT > 0 && (hintT -= dt) <= 0) $('hint').classList.remove('on');
    snd.update(mood); words.update(dt, mode === 'play' && !focus && !map.open && !$('pause').open && !gates.open); if (mode === 'play' || mode === 'intro') map.update(dt, me.p.x, me.p.z, me.yaw, found);
    // slow clouds crossing the sun, lamps breathing
    const cl = 0.5 + 0.5 * Math.sin(t * 0.09) * Math.sin(t * 0.037 + 1.4); if (mode === 'play') clock.update(dt); const night = clock.now.night; sun.intensity = D.sun.power * clock.now.sun * lerp(0.76, 1.06, smooth(0.15, 0.7, cl)); F.shaftMat.uniforms.uK.value = lerp(0.45, 1.1, smooth(0.15, 0.7, cl));
    const fl = (D.lampsRest ? clock.now.dark : 1) * (1 + 0.5 * night) * (1 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 1.7)); lamps.forEach((l, i) => (l.intensity = l.userData.i * fl * (1 + 2 * night) * mood.lamp * (1 + 0.04 * Math.sin(t * 5 + i * 2)))); M.lamp.emissiveIntensity = 1.5 * fl; M.petalLamp.emissiveIntensity = 0.62 * fl; M.glow.emissiveIntensity = 1.6 * fl; if (M.lampMoon) { M.lampMoon.emissiveIntensity = 1.35 * fl; M.petalMoon.emissiveIntensity = 0.55 * fl; M.glowMoon.emissiveIntensity = 1.3 * fl; }
    post.pOut.u.uExp.value = mood.exp; post.pComp.u.uIn.value = mood.inside; fade = lerp(fade, fadeTo, 1 - Math.exp(-(fadeTo ? 1.8 : 7) * dt)); if (!fadeTo && fade < 0.02) { const fn = fadeFn; fadeFn = null; fadeTo = 1; fn?.(); } post.pOut.u.uFade.value = fade;
    if (me.blockT > 0.7 && !hopHint) { hopHint = true; hint('This way is closed. Look for an open stair or bridge.', 3.5); setTimeout(() => (hopHint = false), 14000); }
    // places
    near1 = null; let best = 1e9; PLACES.forEach((p, i) => {
      const far = Math.hypot(p.at[0] - me.p.x, p.at[2] - me.p.z), d = p.round ? Math.min(far, Math.hypot(2 * p.look[0] - p.at[0] - me.p.x, 2 * p.look[2] - p.at[2] - me.p.z)) : far, dy = Math.abs(p.at[1] - me.y), m = marks[i]; if (mode === 'play' && dy < 2 && d < p.r && d < best) { best = d; near1 = p; }
      const vis = mode === 'play' && !focus && (p.go ? d < 64 && me.y > p.at[1] - 15 : d < 24 && dy < 6 && d > 0.8); if (vis) { tmp.set(p.at[0], p.at[1] + (p.go ? 2.7 : 1.35), p.at[2]).project(cam); if (tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05) { m.hidden = false; m.classList.toggle('seen', found.has(p.id)); m.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * innerWidth}px,${(-tmp.y * 0.5 + 0.5) * innerHeight}px) scale(${p.go ? clamp(1.3 - d * 0.009, 0.85, 1.15) : clamp(1.5 - d * 0.035, 0.6, 1.4)})`; m.style.opacity = p.go ? smooth(64, 50, d) : smooth(24, 15, d) * smooth(0.8, 2.4, d); m.classList.toggle('near', near1 === p); return; } } m.hidden = true;
    });
    if (mode === 'play' && !focus && me.active && !$('pause').open) gates.watch(near1, PLACES, me.p.x, me.p.z);
    const pr = $('prompt'), show = !!near1 && !focus && mode === 'play' && !gates.open; if (pr.hidden === show) pr.hidden = !show; if (show) pr.lastElementChild.textContent = near1.name; pr.classList.toggle('go', !!near1?.go); $('dot').classList.toggle('hot', show);
  }
  let sortT = 0, tick = 0, still = 0, lastY = -99, fresh = false, force = null; const view = new THREE.Frustum(), vm = new THREE.Matrix4(), mp = new THREE.Vector3(1e6, 0, 0), tune = { far: 1.6, mirrorAlways: false }; let near = 1; // near: how far full detail reaches
  function draw() {
    const { D, F, lake, falls, fixed, fine, leaves, inside, lakeBox } = W;
    cam.updateMatrixWorld(); const p = cam.position; if (t - sortT > 0.4 || !sortT) { sortT = t || 0.01; F.sort(p); W.light(p); } F.motes.material.uniforms.uC.value.copy(p);
    if (D.sun.follow) { // a wide world: the shadow map covers the part around you, and is redrawn when you have walked on
      const f = D.sun.follow, wide = mode === 'title' && force === null, key = wide ? 'all' : Math.round(p.x / f.step) + ',' + Math.round(p.z / f.step); if (key !== W.shadowAt) { W.shadowAt = key; if (wide) W.aim(...D.sun.mid, D.sun.half); else W.aim(Math.round(p.x / f.step) * f.step, D.sun.mid[1], Math.round(p.z / f.step) * f.step, f.half); }
    }
    if (W.models.length) { // the overview shows the models; on foot each is exchanged for its walkable city once it is out of sight, or when you come close
      view.setFromProjectionMatrix(vm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const q of W.models) {
        q.light(mode === 'play' && q.ball.center.distanceTo(p) > q.ball.radius + 60);
        const show = tune.model ?? (mode === 'title' || (q.model.visible && view.intersectsSphere(q.ball) && (mode === 'intro' || q.ball.center.distanceTo(p) > q.ball.radius + 90)));
        if (show !== q.model.visible) { q.model.visible = show; q.foot.visible = !show; W.shadowAt = null; renderer.shadowMap.needsUpdate = true; }
      }
    }
    { const full = mode === 'title' && !!D.titleFull, k = near * (full ? 1 : D.fine ?? 1); pickDistricts(W.districts, p, k, !full); pickLods(W.lods, p, k); } for (const m of fine) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(p) - s.radius < m.userData.far * tune.far; }
    if (D.hill) { const now = force === null && mode !== 'title', moved = W.hidAt?.now !== now || W.hidAt.p.distanceToSquared(p) > 0.25 || t - W.hidAt.t > 0.5; if (moved) { W.hidAt = { p: p.clone(), now, t }; for (const m of fixed) { const s = m.geometry.boundingSphere; m.layers.mask = now && s && covered(D.hill, p, s.center, s.radius) ? 0 : 1; } } } // leave out what stands behind the mountain
    const thin = () => { for (const m of leaves) { const s = m.geometry.boundingSphere, d = s.center.distanceTo(p) - s.radius; m.renderOrder = 1 + Math.max(0, d) * 0.001; const n = m.geometry.index.count; m.geometry.setDrawRange(0, tune.far > 50 || d < 45 ? n : Math.floor((n / 6) * (d < 95 ? 0.7 : d < 150 ? 0.5 : D.farLeaves ?? 0.5)) * 6); } }; thin(); // trees far away are drawn with fewer leaves
    const up = D.hall(p);
    // Mirrors. The floor mirror sits at the storey under your feet and fades out while you change level on stairs.
    const y = force ?? me.y; still = Math.abs(y - lastY) < 0.002 ? still + 1 : 0; lastY = y;
    const flat = still > 5 || force !== null; if (flat && Math.abs(y - FM.uMh.value) > 0.01 && (FM.uMk.value < 0.03 || force !== null)) { FM.uMh.value = y; fresh = true; }
    const kT = flat && Math.abs(y - FM.uMh.value) < 0.02 ? 1 : 0; FM.uMk.value = force !== null ? 1 : FM.uMk.value + (kT - FM.uMk.value) * 0.14; if (mode === 'title' && force === null) FM.uMk.value = 0;
    // One mirror at most is redrawn per frame; the other keeps its last image, which is re-projected to the new view.
    view.setFromProjectionMatrix(vm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const needL = p.y < D.lake.top && view.intersectsBox(lakeBox) && !(up && !D.lakeSeen(p)), needF = FM.uMk.value > 0.02 && p.y > FM.uMh.value + 0.2, jump = mp.distanceToSquared(p) > 1 || force !== null || fresh; tick++; mp.copy(p);
    const reflect = (m, h, low) => { for (const q of leaves) q.geometry.setDrawRange(0, Math.floor(q.geometry.drawRange.count / (low ? 18 : 12)) * 6); // reflections are soft, so half the leaves are enough
      const hide = fixed.filter((o) => o.visible && (o.geometry.boundingBox.max.y < h || low && (o.userData.far || D.noMirror.test(o.name)) || (o.userData.far && (o.userData.far < 50 || o.geometry.boundingSphere.center.distanceTo(p) - o.geometry.boundingSphere.radius > o.userData.far * 0.25)) || (low && D.mirrorLow && !D.mirrorKeep.test(o.name) && o.geometry.boundingSphere.center.distanceTo(p) - o.geometry.boundingSphere.radius > D.mirrorLow) || (!low && D.mirrorFar && o.geometry.boundingSphere.center.distanceTo(p) - o.geometry.boundingSphere.radius > D.mirrorFar))); if (low) hide.push(...inside); if (low) for (const q of W.models) if (q.model.visible) hide.push(q.model); hide.push(lake, falls); m.update(renderer, scene, cam, h, hide); thin(); };
    const both = needL && needF; if (needL && (jump || (both ? tick % 3 === 1 : tick % 2) || tune.mirrorAlways)) reflect(mirror, 0, true);
    if (needF && (jump || (both ? tick % 3 === 2 : tick % 2) || tune.mirrorAlways)) { const k = FM.uMk.value; FM.uMk.value = 0; FM.tM.value = blank; reflect(glass, FM.uMh.value, FM.uMh.value < (D.lowFloor ?? 20)); FM.tM.value = glass.rt.texture; FM.uMk.value = k; } fresh = false;
    lake.visible = !up || D.lakeSeen(p); F.shaftMat.visible = up; post.render(scene, F.fx, t);
  }
  const G = (window.__game = { tune, FM, glass, view: (p, q, f) => { sim(0.001); cam.position.set(...p); cam.lookAt(...q); cam.fov = f; cam.updateProjectionMatrix(); force = ground(p[0], p[2], p[1] - 1.2, 1, 4) ?? -50; draw(); force = null; }, THREE, me, cam, scene, renderer, post, M, step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) sim(dt); draw(); }, begin, play: () => { $('title').classList.add('gone'); $('hud').hidden = false; $('hud').classList.add('on'); mode = 'play'; me.active = true; fade = 1; }, tp: (x, y, z, yaw, pitch) => { me.teleport(x, y, z, yaw, pitch); sim(0.0001); }, get mode() { return mode; }, get fps() { return fpsV; }, get ratio() { return ratio; }, inspect, found, orbit, sketch, words, map, clock });
  let last = performance.now(), acc = 0, frames = 0, fpsV = 60, warm = 0, busy = true;
  async function arrive(n) {
    busy = true; picker.busy(true); sketch.start(n); fade = 0; $('bar').className = '';
    await load(n); moveIn(); await step('Lighting the lamps', 0.92); sortT = 0; W.shadowAt = null; since = t; fov = openFov(n); sim(0.001); W.D.portrait?.(renderer, scene, W, M, { post, cam }); /* the opening view starts at the very place that was drawn */ renderer.compile(scene, cam); draw(); await nextFrame(); draw(); await sketch.finish(); fade = 1; sim(0.001); draw(); $('bar').className = 'done'; ratio = near = 1; size(); warm = 0; last = performance.now(); busy = false; $('title').classList.remove('building'); sketch.reveal(); picker.ready(n); enter.focus({ preventScroll: true });
  }
  renderer.setAnimationLoop((now) => {
    const raw = (now - last) / 1000; last = now; if (busy || G.hold || (mode === 'title' && $('title').classList.contains('pictured'))) return; sim(Math.min(raw, 0.05)); draw(); acc += raw; frames++;
    if (acc > 1.2) { fpsV = frames / acc; acc = frames = 0; if (qual === 'auto' && !document.hidden && ++warm > 1) { if (fpsV < 44 && post.main.samples > 2) { post.main.samples = 2; post.main.dispose(); } else if (fpsV < 44 && near > 0.55) near = Math.max(0.55, near * 0.8); /* first bring the lighter copies closer, only then give up sharpness */ else if (fpsV < 44 && ratio > 0.55) { ratio = Math.max(0.55, ratio * (fpsV < 28 ? 0.78 : 0.88)); size(); } else if (fpsV > 58 && ratio < 1 && warm > 6) { ratio = Math.min(1, ratio * 1.06); size(); warm = 2; } } }
  });
  await arrive(begins); if (W.D.home) survey(goalHere());
}
boot().catch((e) => { console.error(e); sketch.fail('This browser could not start the 3D view'); });
