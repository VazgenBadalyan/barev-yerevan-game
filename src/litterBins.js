import { size, east, south } from './streets.js'
import { elevation } from './elevation.js'
import { offRoad } from './walkPlan.js'

// Keep every mapped bin. Add a few more where people sit and wait, one
// to a stretch of pavement. The tile batches them with its street furniture.
const iron = 0x2f3634, slat = 0x3d4a43, metal = 0x7b7d76, hole = 0x0c0d0d
// Space the optional props farther apart on the outer roads. Leave the
// dense central streets alone. Decide the spacing from world coordinates,
// so a neighbour sees the same candidates on both sides of a tile boundary.
const spacing = q => Math.abs(q.x - east) < 3000 && q.z > south - 3000 && q.z < south + 2200 ? 30 : 60
const random = (n) => {
  const x = Math.sin(n * 53.13 + 1.7) * 31415.93
  return x - Math.floor(x)
}

// put(across, height, forward, width, height, depth, color)
export function binModel(put) {
  put(0, 0.045, 0, 0.4, 0.09, 0.4, iron)
  put(0, 0.45, 0, 0.4, 0.72, 0.4, 0x222826)
  // Three slats on every side, standing out from the dark box.
  for (const k of [-1, 0, 1]) for (const s of [-1, 1]) {
    put(k * 0.148, 0.44, s * 0.208, 0.112, 0.66, 0.02, slat)
    put(s * 0.208, 0.44, k * 0.148, 0.02, 0.66, 0.112, slat)
  }
  put(0, 0.8, 0, 0.455, 0.035, 0.455, metal)
  // Openings below a small roof on four posts.
  put(0, 0.835, 0, 0.36, 0.045, 0.36, hole)
  for (const a of [-1, 1]) for (const b of [-1, 1]) put(a * 0.19, 0.89, b * 0.19, 0.035, 0.17, 0.035, iron)
  put(0, 0.985, 0, 0.47, 0.03, 0.47, iron)
  put(0, 1.01, 0, 0.33, 0.025, 0.33, iron)
}

// A bin is kept when no other candidate nearby comes first. The order belongs to
// the place, so both sides of a tile edge agree without asking each other.
export function binSites(streets, i, j) {
  const bins = [], wanted = []
  for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++)
    for (const q of streets.fixtures(u, v)) {
      if (q.kind === 'waste_basket') bins.push(q)
      if (q.kind !== 'bench' && q.kind !== 'bus_stop') continue
      const c = Math.cos(q.angle), s = Math.sin(q.angle)
      // Beside the seat, or clear of the shelter and of the doors of the bus.
      const far = q.kind === 'bench' ? 1.4 : 2.7, back = q.kind === 'bench' ? -0.05 : -0.3
      for (const k of [1, -1]) {
        const x = q.x + c * far * k - s * back, z = q.z + s * far * k + c * back
        if (streets.solid(x, z) || streets.contact(x, z, 0.4) || !offRoad(streets, { x, z }, 0.5)) continue
        wanted.push({ x, z, angle: q.angle, first: random(q.x * 0.7 + q.z) + (q.kind === 'bus_stop' ? 1 : 0) })
        break
      }
    }
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < Math.min(spacing(a), spacing(b))
  return wanted.filter((q) => Math.floor(q.x / size) === i && Math.floor(q.z / size) === j &&
    !bins.some((b) => near(b, q)) && !wanted.some((o) => o !== q && o.first > q.first && near(o, q)))
}

// Returns the bins, each as one thing that a car can knock over (breaking.js).
export function litterBins(list, streets, i, j, blocked) {
  const bins = []
  for (const { x, z, angle } of binSites(streets, i, j)) {
    if (blocked(x, z)) continue
    const c = Math.cos(angle), s = Math.sin(angle), bin = { kind: 'litterBin', x, y: elevation(x, z), z, parts: [] }
    binModel((u, y, v, w, h, d, color) => list.push([x + c * u - s * v, y, z + s * u + c * v, w, h, d, -angle, color, 0, bin]))
    bins.push(bin)
  }
  return bins
}
