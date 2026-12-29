// A heaven with several cities. Enter clears the words away and leaves the whole view; there you press a city, or Mount Meru, to go in.
// Each goal: { id, name, thai, color, back, start, pin: [x, y, z], hit: { x, z, ry, boxes: [[min, max], ...] } }
import * as THREE from 'three';

export function goalPicker($, { ready, cam, onPick, onBack }) { // ready(): is the choosing view showing and at rest?
  const title = $('title'), pins = $('pins'), ray = new THREE.Raycaster(), local = new THREE.Ray(), box = new THREE.Box3(), v = new THREE.Vector3(), m = new THREE.Vector2(); let goals = null, N = [], hot = null, down = null;
  // which city lies under this point of the screen? Each one is a few simple boxes, much quicker to test than the real buildings.
  const under = (x, y) => {
    ray.setFromCamera(m.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam); let best = null, bd = 1e9;
    for (const g of goals) { const { x: X, z: Z, ry, boxes } = g.hit, M = new THREE.Matrix4().makeRotationY(ry).setPosition(X, 0, Z).invert(); local.copy(ray.ray).applyMatrix4(M); for (const [a, b] of boxes) { box.min.set(...a); box.max.set(...b); const p = local.intersectBox(box, v); if (p) { const d = p.distanceTo(local.origin); if (d < bd) { bd = d; best = g; } } } }
    return best;
  };
  const light = (g) => { if (g === hot) return; hot = g; N.forEach((b, i) => b.classList.toggle('hot', goals[i] === g)); title.classList.toggle('over', !!g); };
  const on = () => goals && title.classList.contains('choosing') && ready();
  title.addEventListener('pointerdown', (e) => { down = on() && !e.target.closest('button') && e.button <= 0 && e.isPrimary ? [e.clientX, e.clientY] : null; });
  title.addEventListener('pointermove', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) down = null; if (e.pointerType === 'mouse' && on() && !title.classList.contains('turning')) { const b = e.target.closest('#pins button'); light(b ? goals[N.indexOf(b)] : e.target.closest('button') ? null : under(e.clientX, e.clientY)); } });
  title.addEventListener('pointerup', (e) => { if (!down || !on()) return; down = null; const g = under(e.clientX, e.clientY); if (g) onPick(g); });
  $('back').onclick = () => onBack(); addEventListener('keydown', (e) => { if (e.code === 'Escape' && on()) onBack(); });
  return {
    get list() { return goals; },
    load(list) { goals = list || null; N = (goals || []).map((g) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${g.name}<small lang="th">${g.thai}</small></b><i style="--gem:${g.color}"></i>`; b.onclick = () => on() && onPick(g); return b; }); pins.replaceChildren(...N); this.show(false); },
    show(yes) { title.classList.toggle('choosing', yes); $('choose').hidden = pins.hidden = !yes; light(null); },
    place(c) { // names float over their city, stay on the screen, and rise one step when two would cover each other
      if (pins.hidden) return; const put = [];
      goals.forEach((g, i) => { v.set(...g.pin).project(c); const w = N[i].offsetWidth, h = N[i].offsetHeight, back = v.z > 1; N[i].style.visibility = back ? 'hidden' : ''; if (!back) put.push({ b: N[i], w, h, far: v.z, x: Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, (v.x * 0.5 + 0.5) * innerWidth)), y: Math.max(h + 12, Math.min(innerHeight - 90, (-v.y * 0.5 + 0.5) * innerHeight)) }); });
      put.sort((a, b) => a.far - b.far).forEach((a, i) => { for (let k = 0; k < 4; k++) { const o = put.slice(0, i).find((q) => Math.abs(q.x - a.x) < (q.w + a.w) / 2 + 6 && a.y > q.y - q.h - 4 && a.y - a.h < q.y + 4); if (!o) break; a.y = o.y - o.h - 6; if (a.y - a.h < 6) a.y = o.y + a.h + 6; } a.b.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) translate(-50%,-100%)`; });
    },
  };
}
