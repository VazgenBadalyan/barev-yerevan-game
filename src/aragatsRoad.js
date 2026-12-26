// The way up from Yerevan, and the last metres of the taxi that takes you there.
const { hypot, min, max } = Math

// Kilometres from Republic Square and metres above the sea.
export const stops = [
  [0, 1000, 'Yerevan', 'Երևան'],
  [21, 1110, 'Ashtarak', 'Աշտարակ'],
  [34, 1480, 'Byurakan', 'Բյուրական'],
  [40, 1950, 'Antarut', 'Անտառուտ'],
  [60, 3190, 'Lake Kari', 'Քարի լիճ'],
]
export const drive = 60
export function heightAt(km) {
  const i = max(1, stops.findIndex(([d]) => d >= km))
  const [a, y0] = stops[i - 1], [b, y1] = stops[i], t = min(1, max(0, (km - a) / (b - a)))
  return y0 + (y1 - y0) * t * t * (3 - 2 * t)
}

const gap = (a, b) => hypot(a.x - b.x, a.z - b.z)
// A point every metre, and corners rounded over a few of them, as a driver takes them.
export function smoothLine(points, reach = 5) {
  const out = []
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i], b = points[i + 1], n = max(1, Math.round(gap(a, b)))
    for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n })
  }
  out.push({ x: points.at(-1).x, z: points.at(-1).z })
  let line = out
  for (let round = 0; round < 2; round++)
    line = line.map((_, i) => {
      const r = min(reach, i, line.length - 1 - i)
      let x = 0, z = 0
      for (let k = -r; k <= r; k++) {
        x += line[i + k].x
        z += line[i + k].z
      }
      return { x: x / (2 * r + 1), z: z / (2 * r + 1) }
    })
  // Where two kerb lines overlap in a sharp corner the points bunch up. Drop those.
  return line.filter((q, i) => !i || i === line.length - 1 || gap(q, line[i - 1]) > 0.15)
}
// How far along a line, and where that is.
export function follow(line) {
  const along = [0]
  for (let i = 1; i < line.length; i++) along.push(along[i - 1] + gap(line[i], line[i - 1]))
  return {
    length: along.at(-1),
    at(s) {
      let i = 1
      while (i < line.length - 1 && along[i] < s) i++
      const a = line[i - 1], b = line[i], l = along[i] - along[i - 1] || 1, t = min(1, max(0, (s - along[i - 1]) / l))
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(b.x - a.x, a.z - b.z) }
    },
  }
}
// The streets a taxi takes to you: some hundred metres on the right-hand side, and
// then to the kerb. Null when no street leads here.
export function pickupLine(streets, p) {
  const end = streets.nearest(p.x, p.z, true, p.y)
  if (!end) return null
  const { w, one } = end.edge.street, choices = []
  for (const radius of [120, 170])
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, x = end.x + Math.sin(a) * radius, z = end.z - Math.cos(a) * radius
      const start = streets.nearest(x, z, true)
      if (!start || start.d > 60) continue
      const path = streets.route(start, end)
      if (path.length < 2) continue
      const length = path.reduce((n, q, i) => n + (i ? gap(q, path[i - 1]) : 0), 0)
      if (length > 70 && length < 330) choices.push([path, Math.abs(length - 150)])
    }
  choices.sort((a, b) => a[1] - b[1])
  let first = null
  for (const [path] of choices) {
    // Each piece moves to the right-hand lane. The last one ends at the kerb.
    const wide = w || 7, points = []
    for (let i = 0; i + 1 < path.length; i++) {
      const a = path[i], b = path[i + 1], l = gap(a, b)
      if (l < 0.5) continue
      const off = one ? 0 : min(2.6, wide / 4), end = i === path.length - 2 ? max(0.6, wide / 2 - 1.35) : off
      const nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, cut = min(2, l * 0.2)
      const at = (s, off) => points.push({ x: a.x + ((b.x - a.x) * s) / l + nx * off, z: a.z + ((b.z - a.z) * s) / l + nz * off })
      at(cut, off)
      at(end === off ? l - cut : l, end)
    }
    if (points.length < 2) continue
    const line = { ...follow(smoothLine(points)), end }
    first ??= line
    let clear = true
    for (let s = 0, last = line.at(0).yaw; clear && s < line.length; s += 1) {
      const q = line.at(s), turn = Math.abs(Math.atan2(Math.sin(q.yaw - last), Math.cos(q.yaw - last)))
      clear = turn < 0.7 && !streets.solid(q.x, q.z, 0)
      last = q.yaw
    }
    if (clear) return line
  }
  return first
}
// Metres per second for a car that has to stop after d more metres.
export const pace = (d, top) => min(top, Math.sqrt(max(0, d) * 2 * 1.9))
