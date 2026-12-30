// What stands behind a mountain need not be drawn. The mountain is described by upright cylinders that lie wholly inside its rock:
// hill = { x, z, from, steps: [[radius, height of the top], ...] }. A piece is left out when the ball round it is covered by one of them.
// Only pieces further away than `from` are tested: nearer ones may still throw a shadow into view.
export function covered(hill, p, c, r) { // p: the eye; c, r: middle and radius of the ball
  const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); if (d - r < hill.from) return false;
  const ux = dx / d, uz = dz / d, mx = hill.x - p.x, mz = hill.z - p.z, along = mx * ux + mz * uz, off = Math.abs(mx * uz - mz * ux); if (along <= 0) return false; // the mountain is not between
  const top = c.y + r;
  for (const [R, h] of hill.steps) {
    const wide = (r * along) / Math.sqrt(Math.max(1, d * d - r * r)) * 1.05; // how wide the ball looks at the distance of the mountain
    if (off + wide > R) continue; const half = Math.sqrt(R * R - (off + wide) ** 2), a = along - half, b = along + half; if (a < 0 || b > d - r) continue; // the ball must lie wholly behind it
    const y = Math.max(p.y + ((top - p.y) * a) / Math.max(1, d - r), p.y + ((top - p.y) * b) / Math.max(1, d - r)); // the highest line of sight on its way through; both ends, because it may climb or fall
    if (Math.min(y, Math.max(p.y, top)) < h && y < h) return true;
  }
  return false;
}
