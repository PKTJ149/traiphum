// Turning the whole heaven in the opening view: drag to rotate, scroll or pinch to move closer.
import * as THREE from 'three';
import { clamp } from '../core/util.js';

const Y = new THREE.Vector3(0, 1, 0), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Orbit {
  // el: the element that receives the gestures. on(): is the opening view showing? limits(): { c: [x, y, z], up, down, near, far, lift, nearSide }; at the sides and back, lift raises the camera and nearSide keeps it further out, over the spires
  constructor(el, on, limits) {
    this.el = el; this.limits = limits; this.reset(); const pts = new Map(); let gap = 0;
    const span = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const free = (e) => on() && !e.target.closest('button, a, input'), mark = () => el.classList.toggle('turning', pts.size > 0);
    el.addEventListener('pointerdown', (e) => { if (!free(e) || e.button > 0) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); if (pts.size === 2) gap = span(); });
    el.addEventListener('pointermove', (e) => {
      const q = pts.get(e.pointerId); if (!q) return; if (!on()) { pts.clear(); return mark(); }
      const dx = e.clientX - q.x, dy = e.clientY - q.y; if (!el.classList.contains('turning') && Math.hypot(dx, dy) < 3) return; mark(); q.x = e.clientX; q.y = e.clientY;
      if (pts.size === 2) { const g = span(); this.zoom(gap / Math.max(g, 1)); gap = g; } else if (pts.size === 1) this.turn(-dx * 5 / Math.min(innerWidth, 1100), -dy * 2.2 / innerHeight);
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, (e) => { pts.delete(e.pointerId); mark(); });
    el.addEventListener('wheel', (e) => { if (!on()) return; e.preventDefault(); this.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * 0.0016)); }, { passive: false });
    el.addEventListener('dblclick', (e) => { if (free(e)) this.home(); });
    addEventListener('keydown', (e) => { const d = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.code]; if (d && on()) { e.preventDefault(); this.turn(...d); } });
  }
  reset() { this.yaw = this.tyaw = this.pitch = this.tpitch = 0; this.z = this.tz = 1; }
  home() { this.yaw = wrap(this.yaw); this.tyaw = this.tpitch = 0; this.tz = 1; }
  turn(a, b) { const l = this.limits(); this.tyaw += a; this.tpitch = clamp(this.tpitch + b, -l.up, l.down); }
  zoom(k) { const l = this.limits(); this.tz = clamp(this.tz * k, l.near, l.far); }
  get away() { return Math.abs(this.yaw) + Math.abs(this.pitch) + Math.abs(this.z - 1) > 0.03; }
  // The camera already stands at its usual opening place; carry it around the middle of the realm, keeping the framing.
  apply(cam, dt, rate = 7) {
    const k = 1 - Math.exp(-rate * dt); this.yaw += (this.tyaw - this.yaw) * k; this.pitch += (this.tpitch - this.pitch) * k; this.z += (this.tz - this.z) * k;
    const l = this.limits(), w = Math.min(1, 1 - Math.cos(this.yaw)), z = Math.max(this.z, l.near + ((l.nearSide || l.near) - l.near) * w);
    const c = new THREE.Vector3(...l.c), side = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(Y, this.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(side, this.pitch - l.lift * w));
    cam.position.sub(c).applyQuaternion(q).multiplyScalar(z).add(c); cam.quaternion.premultiply(q);
  }
}
