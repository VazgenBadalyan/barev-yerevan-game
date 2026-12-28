// What a car can hit on one block of the city: traffic lights, benches, bins, low walls.
// Trees and lamp posts stop people as well, see posts.js.
// It comes from the very numbers that draw them, so a car stops at what you see and never
// beside it.
// A box is x, y, z, width, height, depth, angle, colour, tilt and the thing it is a part of,
// with y above the ground. What a car has knocked over is no obstacle, so carWalls.js asks
// the thing.
const reach = 8
const grow = 0.05

export function standing(boxes, ground) {
  const found = []
  for (const [x, y, z, w, h, d, angle = 0, , tilt = 0, of] of boxes) {
    const up = (Math.abs(w * Math.sin(tilt)) + Math.abs(h * Math.cos(tilt))) / 2
    // The wheels take a low kerb, and the roof passes under a lamp's arm.
    if (y + up <= 0.42 || y - up >= 1.15) continue
    const level = y + ground(x, z), wide = tilt ? (Math.abs(w * Math.cos(tilt)) + Math.abs(h * Math.sin(tilt))) / 2 : w / 2
    const item = { x, z, w: wide, d: d / 2, c: Math.cos(angle), s: -Math.sin(angle), low: level - up, top: level + up, of }
    // The parts of one thing follow each other. A mast stands in its foot, slats lie on a seat:
    // one box is enough for them, and the car has less to look at.
    let same = false
    for (let i = found.length - 1; i >= 0 && i >= found.length - reach && !same; i--) {
      const o = found[i]
      if (o.of !== of || item.low > o.top + 0.4 || item.top < o.low - 0.4) continue
      if (covers(o, item)) same = true
      else if (covers(item, o)) {
        same = true
        Object.assign(o, { x, z, w: item.w, d: item.d, c: item.c, s: item.s })
      }
      if (same) {
        o.low = Math.min(o.low, item.low)
        o.top = Math.max(o.top, item.top)
      }
    }
    if (!same) found.push(item)
  }
  return found
}
function covers(a, b) {
  const x = b.x - a.x, z = b.z - a.z
  // Most of what is near each other is still further apart than this.
  if (Math.abs(x) + Math.abs(z) > 2 * (a.w + a.d) + grow) return false
  const cos = Math.abs(a.c * b.c + a.s * b.s), sin = Math.abs(a.c * b.s - a.s * b.c)
  return Math.abs(x * a.c + z * a.s) + b.w * cos + b.d * sin <= a.w + grow && Math.abs(z * a.c - x * a.s) + b.w * sin + b.d * cos <= a.d + grow
}
