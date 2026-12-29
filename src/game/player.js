// First-person walker: input, smooth look, momentum, footing, collision.
import { EYE, startOf, ground, resolve } from '../core/map.js';
import { clamp, lerp } from '../core/util.js';

const R = 0.36;
export class Player {
  constructor(canvas) {
    this.el = canvas; this.keys = new Set(); this.p = { x: 0, z: 0 }; this.y = this.eyeY = this.feet = 0; this.vx = this.vz = this.vy = 0; this.yaw = this.tyaw = this.pitch = this.tpitch = 0;
    this.sens = 1; this.pace = 1; this.active = false; this.air = false; this.dist = 0; this.bob = 0; this.run = 0; this.locked = false; this.drag = false; this.stick = [0, 0]; this.blockT = 0; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD', ShiftRight: 'ShiftLeft' };
    addEventListener('keydown', (e) => { if (!this.active || e.metaKey || e.ctrlKey) return; const k = map[e.code] || e.code; if (/^(Key[WASD]|Space|Shift)/.test(k)) { this.keys.add(k); e.preventDefault(); } });
    addEventListener('keyup', (e) => this.keys.delete(map[e.code] || e.code)); addEventListener('blur', () => this.keys.clear());
    addEventListener('mousemove', (e) => { if (!this.active || !(this.locked || this.drag)) return; const k = 0.0021 * this.sens * (this.locked ? 1 : 1.7); this.look(clamp(e.movementX, -160, 160) * k, clamp(e.movementY, -160, 160) * k); });
    canvas.addEventListener('mousedown', () => { if (this.active && !this.locked) { this.drag = true; this.lock(); } }); addEventListener('mouseup', () => (this.drag = false));
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === canvas; if (this.locked) this.had = true; if (was && !this.locked) this.onunlock?.(); });
    this.touch();
  }
  // Pointer lock hides the cursor. If the browser refuses, dragging still turns the view.
  lock() { if (document.body.classList.contains('touch')) return; /* fingers need real screen positions */ if (this.noLock || this.isTouch) return; try { const q = this.el.requestPointerLock(); q?.catch?.(() => { if (this.had) return; /* too soon after Esc: the next click locks it again */ this.noLock = true; this.onnolock?.(); }); } catch { this.noLock = true; this.onnolock?.(); } }
  look(dx, dy) { this.tyaw -= dx; this.tpitch = clamp(this.tpitch - dy, -1.45, 1.45); }
  touch() {
    let mv = null, lk = null; const st = document.getElementById('stick'), kn = st.firstElementChild;
    this.el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; this.isTouch = true; if (e.clientX < innerWidth * 0.42 && !mv) mv = { id: e.pointerId, x: e.clientX, y: e.clientY }; else if (this.active && !lk) lk = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    addEventListener('pointermove', (e) => {
      if (mv?.id === e.pointerId) { let x = (e.clientX - mv.x) / 52, y = (e.clientY - mv.y) / 52; const l = Math.max(1, Math.hypot(x, y)); this.stick = [x / l, y / l]; kn.style.transform = `translate(${this.stick[0] * 40}px,${this.stick[1] * 40}px)`; }
      if (lk?.id === e.pointerId) { this.look((e.clientX - lk.x) * 0.0052 * this.sens, (e.clientY - lk.y) * 0.0042 * this.sens); lk.x = e.clientX; lk.y = e.clientY; }
    });
    const end = (e) => { if (mv?.id === e.pointerId) { mv = null; this.stick = [0, 0]; kn.style.transform = ''; } if (lk?.id === e.pointerId) lk = null; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  reset() { const START = startOf(); this.p.x = START.x; this.p.z = START.z; this.y = ground(START.x, START.z, START.y ?? 2) ?? 1.4; this.eyeY = this.y; this.yaw = this.tyaw = START.yaw; this.pitch = this.tpitch = START.pitch; this.vx = this.vz = this.vy = 0; this.air = false; }
  teleport(x, y, z, yaw = this.yaw, pitch = this.pitch) { this.p.x = x; this.p.z = z; this.y = this.eyeY = ground(x, z, y, 3, 6) ?? y; this.yaw = this.tyaw = yaw; this.pitch = this.tpitch = pitch; }
  canStand(x, z) { const step = this.air ? 0.3 : 0.62; return ground(x, z, this.y, step, this.air ? 3 : 0.95); }
  move(dx, dz) { // try the wanted direction first, then slide along the obstacle
    const L = Math.hypot(dx, dz); if (L < 1e-6) return true; const a = Math.atan2(dz, dx);
    for (const t of [0, 0.25, -0.25, 0.55, -0.55, 0.9, -0.9, 1.25, -1.25, 1.5, -1.5]) {
      const l = L * Math.cos(t), q = { x: this.p.x + Math.cos(a + t) * l, z: this.p.z + Math.sin(a + t) * l }; resolve(q, R, this.feet);
      if (Math.hypot(q.x - this.p.x, q.z - this.p.z) > L * 1.6 + 0.02) continue;
      const g = this.canStand(q.x, q.z); if (g === null) continue; this.p.x = q.x; this.p.z = q.z; return Math.abs(t) < 0.6;
    }
    return false;
  }
  update(dt) {
    const k = this.keys, f = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0) - this.stick[1], s = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + this.stick[0], on = this.active, l = Math.max(1, Math.hypot(f, s)), fast = k.has('ShiftLeft') || Math.hypot(...this.stick) > 0.97;
    this.run = lerp(this.run, fast && on && (f || s) ? 1 : 0, 1 - Math.exp(-5 * dt)); const sp = on ? lerp(2.9, 6.4, this.run) * this.pace : 0, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const wx = ((-sy * f + cy * s) / l) * sp, wz = ((-cy * f - sy * s) / l) * sp, acc = 1 - Math.exp(-(f || s ? 7.5 : 10) * dt); this.vx += (wx - this.vx) * acc; this.vz += (wz - this.vz) * acc;
    // A hop never lifts you over benches or rails, and anything overlapping you pushes you back out.
    this.feet = this.air ? Math.min(this.y, ground(this.p.x, this.p.z, this.y, 0.3, 3) ?? this.y) : this.y;
    { const q = { ...this.p }; if (resolve(q, R, this.feet) && this.canStand(q.x, q.z) !== null) { this.p.x = lerp(this.p.x, q.x, 0.4); this.p.z = lerp(this.p.z, q.z, 0.4); } }
    const x0 = this.p.x, z0 = this.p.z, D = Math.hypot(this.vx, this.vz) * dt, n = Math.max(1, Math.ceil(D / 0.12)); let free = true; for (let i = 0; i < n; i++) free = this.move((this.vx * dt) / n, (this.vz * dt) / n) && free;
    const moved = Math.hypot(this.p.x - x0, this.p.z - z0); if (D > 1e-5 && moved < D * 0.3) { this.vx *= 0.8; this.vz *= 0.8; }
    this.blockT = on && (f || s) && moved < D * 0.25 ? this.blockT + dt : 0;
    const g = ground(this.p.x, this.p.z, this.y, 0.62, this.air ? 40 : 3) ?? this.y; // a hop while running down a steep stair can carry you far above the steps
    if (on && k.has('Space') && !this.air) { this.vy = 3.6; this.air = true; }
    if (this.air) { this.vy -= 10.5 * dt; this.y += this.vy * dt; if (this.y <= g && this.vy < 0) { this.y = g; this.air = false; this.onstep?.(true); } } else this.y = g;
    this.eyeY += (this.y - this.eyeY) * (1 - Math.exp(-(this.air ? 40 : 13) * dt)); // soft steps on stairs
    const v = moved / Math.max(dt, 1e-4); this.speed = v; this.dist += this.air ? 0 : moved; const stride = lerp(0.78, 1.25, this.run); if (Math.floor(this.dist / stride) !== this.lastStep) { this.lastStep = Math.floor(this.dist / stride); if (v > 0.6) this.onstep?.(false); }
    this.bob = lerp(this.bob, !this.reduced && v > 0.5 && !this.air ? 1 : 0, 1 - Math.exp(-6 * dt));
    const lk = 1 - Math.exp(-30 * dt); this.yaw += (this.tyaw - this.yaw) * lk; this.pitch += (this.tpitch - this.pitch) * lk;
  }
  pose(cam) { const w = (this.dist / lerp(0.78, 1.25, this.run)) * Math.PI, b = this.bob * lerp(0.016, 0.03, this.run); cam.position.set(this.p.x + Math.cos(this.yaw) * Math.sin(w) * b * 0.7, this.eyeY + EYE - Math.abs(Math.cos(w)) * b * 1.2 + b, this.p.z - Math.sin(this.yaw) * Math.sin(w) * b * 0.7); cam.rotation.set(this.pitch, this.yaw, Math.sin(w) * b * 0.08, 'YXZ'); }
}
