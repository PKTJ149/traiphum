// The time of day. Every world keeps the light it was painted in; from there the sun can be sent once round the sky.
// The first press lets time run, slowly at first and then faster and faster: day, evening, a night with stars and a moon, and back to
// the light it started with. Another press stops it wherever it is.
import * as THREE from 'three';
import { SUN } from '../art/sky.js';
import { smooth, lerp, clamp } from '../core/util.js';

const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), NOON = new THREE.Color(0xfff3de), DUSK = new THREE.Color(0xff8038), MOON = new THREE.Color(0xa9c0ff);
const SLOW = 0.007, FAST = 0.05; // turns of the sky in a second, at the start and at full speed

export function dayTime($, { hint }) {
  let phase = 0, speed = 0, on = false, W = null, base = null, drawn = 0; const axis = new THREE.Vector3(), sun = new THREE.Vector3(), lit = new THREE.Vector3(), q = new THREE.Quaternion(), v = new THREE.Vector3();
  const now = { sun: 1, night: 0, noon: 0, dusk: 0, dark: 0 }, button = $('time'), dial = button.querySelector('g');
  const label = () => (now.night > 0.5 ? 'Night' : now.dusk > 0.45 ? (phase < 0.6 ? 'Evening' : 'Dawn') : now.noon > 0.4 ? 'Midday' : phase === 0 ? 'Day / Night' : 'Day');
  const name = () => { const s = label(), t = button.querySelector('span'); if (t.textContent !== s) t.textContent = s; };

  // a world has just been built: remember its own light
  function meet(world, post, M) {
    W = world; phase = speed = 0; on = false; drawn = 0; button.classList.remove('on');
    const S0 = new THREE.Vector3(...W.D.sun.dir).normalize(), side = new THREE.Vector3().crossVectors(S0, UP).normalize(), over = new THREE.Vector3().crossVectors(side, S0).normalize();
    axis.copy(side).multiplyScalar(0.90).addScaledVector(over, 0.43).normalize(); // the path of the sun leans a little, as it does on Earth
    const seen = SUN.clone(), own = []; W.F.fx.traverse((o) => { const u = o.material?.uniforms?.uSun; if (u && u.value !== SUN) own.push([u.value, u.value.clone()]); });
    const gold = new Set(); for (const m of Object.values(M)) if (m?.isMaterial && m.envMap) gold.add(m);
    base = { S0, seen, own, gold: [...gold].map((m) => [m, (m.userData.shine ??= m.envMapIntensity)]), env: W.D.envK, color: W.sun.color.clone(), fogB: post.pComp.u.uFogB.value.clone(), fogA: post.pComp.u.uFogA.value.clone(), hemi: W.hemi.intensity, post };
    // sending the sun up first: turn the way that lifts it
    if (S0.clone().applyAxisAngle(axis, 0.1).y < S0.y) axis.negate(); set(); name();
  }
  // everything that follows from where the sun is. At phase 0 all of it is exactly the light of the world itself
  function set() {
    const { S0, seen, own, gold, post } = base, D = W.D, home = phase === 0, turn = phase * TAU, y0 = S0.y; q.setFromAxisAngle(axis, turn); sun.copy(S0).applyQuaternion(q);
    const y = sun.y, falling = S0.clone().applyAxisAngle(axis, turn + 0.05).y < y, up = (h) => smooth(-0.03, 0.17, h);
    now.noon = home ? 0 : smooth(y0 + 0.04, Math.max(0.72, y0 + 0.24), y); now.night = home ? 0 : smooth(0.03, -0.24, y); now.dark = home ? 0 : smooth(Math.min(0.17, y0 - 0.03), -0.06, y); // dark: how far the lamps are lit in a world whose lamps rest by day. They start when the sun nears the horizon
    now.dusk = home ? 0 : falling ? smooth(0.50, 0.08, y) * smooth(-0.34, -0.04, y) : 0.7 * smooth(-0.30, -0.05, y) * (1 - smooth(-0.02, Math.max(0.12, y0 * 0.85), y));
    const day = up(y), moon = smooth(-0.07, -0.26, y); now.sun = home ? 1 : (day / up(y0)) * (1 + 0.12 * now.noon) + moon * 0.6;
    lit.copy(y > -0.05 ? sun : v.copy(sun).negate()); if (y <= -0.05) { lit.y = Math.max(lit.y, 0.3); lit.normalize(); } else if (!home && lit.y < 0.06) { lit.y = 0.06; lit.normalize(); }
    W.sun.color.copy(base.color).lerp(NOON, now.noon * 0.85).lerp(DUSK, now.dusk * 0.8 * (y > -0.05 ? 1 : 0)); if (y <= -0.05) W.sun.color.copy(MOON);
    if (home) { SUN.copy(seen); for (const [u, b] of own) u.copy(b); } else { SUN.copy(lit); for (const [u] of own) u.copy(lit); }
    const u = W.sky.dome.material.uniforms; u.uSun.value.copy(home ? seen : sun); u.uW.value.set(now.noon, now.dusk, now.night, home ? 1 : smooth(-0.12, -0.02, y)); u.uMoon.value.copy(sun).negate(); u.uMoon.value.y = Math.max(0.12, u.uMoon.value.y * 0.75); u.uMoon.value.normalize();
    W.root.parent.environmentIntensity = base.env * (1 + 0.22 * now.noon - 0.25 * now.night); W.hemi.intensity = base.hemi * (1 + 0.25 * now.noon); for (const [m, k] of gold) m.envMapIntensity = k * (1 + 0.05 * now.noon - 0.35 * now.night);
    const T = post.pOut.u.uDay.value.set(1, 1, 1); for (const [k, r, g, b] of [[now.noon, 1.0, 1.05, 1.12], [now.dusk, 1.0, 0.80, 0.74], [now.night, 0.29, 0.36, 0.60]]) { T.x *= lerp(1, r, k); T.y *= lerp(1, g, k); T.z *= lerp(1, b, k); }
    const f = post.pComp.u; f.uFogA.value.copy(base.fogA).lerp(v.set(0.62, 0.74, 0.95), now.noon * 0.7); f.uFogB.value.copy(base.fogB).lerp(v.set(0.86, 0.90, 0.98), now.noon * 0.7).lerp(v.set(1.05, 0.55, 0.32), now.dusk * 0.7).lerp(base.fogA, now.night);
    dial.setAttribute('transform', `rotate(${(phase * 360).toFixed(1)})`);
  }
  const press = () => { if (!W) return; on = !on; button.classList.toggle('on', on); button.setAttribute('aria-pressed', on); const how = document.body.classList.contains('touch') ? 'Tap the clock' : 'Press T'; hint(on ? `Time is moving. ${how} to stop it here` : `Time stands still. ${how} to go on`, 3); };
  button.onclick = (e) => { press(); e.currentTarget.blur(); };
  function update(dt) {
    if (!W || (!on && speed < 1e-4)) return false;
    speed = on ? Math.min(FAST, Math.max(SLOW, speed) * Math.exp(dt * 0.24)) : speed * Math.exp(-dt * 5); if (on) speed = Math.min(speed, SLOW + (1 - phase) * 0.5); // the last stretch slows down again
    phase += speed * dt; if (phase >= 1) { phase = speed = 0; on = false; button.classList.remove('on'); button.setAttribute('aria-pressed', false); hint('The day has come round again', 3); }
    if (!on && speed < 1e-4) speed = 0; set(); name(); W.turn(lit, phase === 0 || (Math.abs(phase - drawn) > 0.0035 && (drawn = phase, true)) || (!speed && (drawn = phase, true))); return true;
  }
  const leave = () => { if (!base) return; phase = 0; set(); W.turn(lit, false); W = base = null; }; // give all shared things their own light back before the world goes
  return { meet, leave, update, press, now, get phase() { return phase; }, at(p) { phase = clamp(p, 0, 0.999); on = false; speed = 0; set(); name(); W.turn(lit, true); } };
}
