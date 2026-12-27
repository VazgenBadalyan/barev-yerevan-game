// Lamp posts and split granite kerbs use separate instance pools.
import { elevation } from './elevation.js'

export function lanterns(boxes, x, z, angle) {
  const iron = 0x282926,
    gold = 0xba9457,
    glass = 0xffebbf
  const dx = Math.cos(angle),
    dz = -Math.sin(angle)
  const put = (u, y, w, h, d, colour, roll = 0) =>
    boxes.push([x + dx * u, y, z + dz * u, w, h, d, angle, colour, roll])
  for (const [y, w, h] of [
    [0.1, 0.51, 0.2],
    [0.26, 0.392, 0.12],
    [0.74, 0.281, 0.91],
    [1.178, 0.33, 0.109],
    [2.86, 0.135, 3.4],
    [3.61, 0.212, 0.091],
    [4.38, 0.231, 0.154],
    [4.76, 0.096, 0.75],
  ])
    put(0, y, w, h, w, iron)
  for (const y of [1.29, 3.663, 4.495]) put(0, y, 0.174, 0.057, 0.174, gold)
  for (const side of [-1, 1]) {
    put(side * 0.342, 4.004, 0.961, 0.072, 0.082, iron, side * 0.781)
    put(side * 0.392, 4.331, 0.913, 0.069, 0.079, iron)
  }
  for (const u of [-0.78, 0, 0.78]) {
    const base = u === 0 ? 4.966 : 4.44
    put(u, base - 0.058, 0.122, 0.239, 0.116, iron)
    put(u, base + 0.07, 0.351, 0.082, 0.346, iron)
    put(u, base + 0.376, 0.326, 0.555, 0.326, glass)
    for (const side of [-1, 1]) put(u + side * 0.168, base + 0.372, 0.031, 0.569, 0.345, iron)
    put(u, base + 0.668, 0.464, 0.069, 0.464, iron)
    put(u, base + 0.749, 0.297, 0.124, 0.297, iron)
    put(u, base + 0.894, 0.081, 0.227, 0.081, iron)
    put(u, base + 1, 0.101, 0.087, 0.101, gold)
  }
}

const shade = [0x9d9489, 0xad9e90, 0xb1a090, 0x958c81, 0xaa9e91]
export function kerbs(boxes, road, a, b, dx, dz, len, owns, crossings) {
  // Leave gaps for side streets and at the ends of pedestrian crossings.
  const gap = (p) => (p.links.length < 3 ? 0 : Math.max(5, ...p.links.map((l) => l.edge.street.w / 2 + 1.55)))
  const start = gap(a),
    end = len - gap(b)
  if (end - start < 1) return
  const n = Math.ceil((end - start) / 2.15),
    step = (end - start) / n
  const yaw = -Math.atan2(dz, dx)
  for (const side of [-1, 1]) {
    const d = (road.w / 2 + 0.143) * side
    for (let k = 0; k < n; k++) {
      const t = start + step * (k + 0.5)
      const x = a.x + t * dx - dz * d,
        z = a.z + t * dz + dx * d
      if (
        !owns(x, z, step / 2) ||
        crossings.some(
          (p) =>
            Math.abs((p.x - x) * dx + (p.z - z) * dz) < 2.31 + step / 2 &&
            Math.hypot(p.x - x, p.z - z) < road.w * 0.5 + 1.7,
        )
      )
        continue
      const dy =
        elevation(x + (dx * step) / 2, z + (dz * step) / 2) -
        elevation(x - (dx * step) / 2, z - (dz * step) / 2)
      if (Math.abs(dy) > 0.28 * step) continue
      boxes.push([
        x,
        0.034,
        z,
        Math.hypot(step, dy) - 0.018,
        0.122,
        0.227,
        yaw,
        shade[k % shade.length],
        Math.atan2(dy, step),
        side,
      ])
    }
  }
}
