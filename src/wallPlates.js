import { isStone } from './wallCode.js'

// Where to look, nearest first: along the wall in steps of 35 cm, a little up or down.
const tried = new Map()
function offsets(far) {
  let list = tried.get(far)
  if (list) return list
  list = []
  for (let i = 0; i * 0.35 <= far; i++)
    for (const s of i ? [1, -1] : [1])
      for (const up of [0, 0.25, -0.2, 0.55, 0.9, -0.45, 1.4]) list.push([i * 0.35 + 1.6 * Math.abs(up), s * i * 0.35, up])
  list.sort((a, b) => a[0] - b[0])
  tried.set(far, list)
  return list
}

// A place for the enamel plates with the number and the street: on bare wall,
// flat against the stone, as near as possible to where they were asked for.
// Windows, doors, canopies, pipes, balconies and shop signs are left alone.
export function wallPlates(f, w, writer, first, boxes, firstBox, occupied, grade, top) {
  let pieces = null,
    // What lies at the height of the plate that is looked for.
    bare = [],
    things = []
  const taken = []
  const look = () => {
    pieces = []
    if (writer) {
      const { pos, ids, count } = writer
      for (let n = first; n < count; n += 4) {
        let l = 1e9,
          r = -1e9,
          lo = 1e9,
          hi = -1e9,
          back = 1e9,
          z = -1e9
        for (let i = n * 3; i < n * 3 + 12; i += 3) {
          const X = pos[i] - f.X,
            Z = pos[i + 2] - f.Z,
            x = X * f.cos - Z * f.sin,
            d = X * f.sin + Z * f.cos,
            y = pos[i + 1]
          if (x < l) l = x
          if (x > r) r = x
          if (y < lo) lo = y
          if (y > hi) hi = y
          if (d < back) back = d
          if (d > z) z = d
        }
        const kind = Math.floor(ids[n])
        pieces.push({ l, r, lo, hi, z, bare: z - back < 0.004 && (isStone(kind) || kind === 21 || (kind >= 22 && kind < 28)) })
      }
    }
    for (let i = firstBox; i < boxes.length; i++) {
      const [X, y, Z, l, h, d] = boxes[i],
        x = (X - f.X) * f.cos - (Z - f.Z) * f.sin,
        z = (X - f.X) * f.sin + (Z - f.Z) * f.cos
      pieces.push({ l: x - l / 2, r: x + l / 2, lo: y - h / 2, hi: y + h / 2, z: z + d / 2, bare: false })
    }
  }
  function free(x, y, l, h) {
    const a = x - l / 2 - 0.03,
      b = x + l / 2 + 0.03,
      c = y - h / 2 - 0.03,
      d = y + h / 2 + 0.03
    for (const t of taken) if (a < t.r && b > t.l && c < t.hi && d > t.lo) return null
    if (c < grade(x) + 3.5 && occupied(x, l / 2)) return null
    let wall = -1
    for (const p of bare) if (p.z > wall && p.l <= a && p.r >= b && p.lo <= c && p.hi >= d) wall = p.z
    // The parapet of a balcony is no place for an address.
    if (wall < -0.5 || wall > 0.35) return null
    // A canopy hides what is right above it from people in the street.
    for (const p of things)
      if (p.z > wall + 0.004 && a < p.r && b > p.l && c < p.hi + (p.z > wall + 0.15 ? 0.45 * (p.z - wall) : 0) && d > p.lo) return null
    return wall
  }
  // Answers { x, y, z, scale } or null when the wall has no room. Players find
  // their way by the numbers, so a crowded wall gets a smaller plate.
  return function place(x, y, l, h, far = 5) {
    if (!pieces) look()
    return seek(x, y, l, h, far, 1) ?? seek(x, y, l, h, far, 0.75) ?? seek(x, y, l, h, far * 3, 0.6)
  }
  function seek(x, y, l, h, far, scale) {
    l *= scale
    h *= scale
    const end = w / 2 - l / 2 - 0.04
    if (end < 0) return null
    x = Math.max(-end, Math.min(end, x))
    // Canopies hide up to half a metre above them.
    const from = y - 0.45 - h,
      to = y + 1.4 + h
    bare = pieces.filter((p) => p.bare && p.lo < to && p.hi > from && p.r - p.l >= l)
    // Glass that stands back in the wall counts too: the dark board behind it is no wall.
    things = pieces.filter((p) => (p.z > 0.004 || !p.bare) && p.lo < to && p.hi + 0.9 > from)
    for (const [, along, up] of offsets(far)) {
      const u = x + along,
        v = y + up
      if (Math.abs(u) > end || v + h / 2 > top - 0.06 || v - h / 2 < grade(u) + 1.55) continue
      const z = free(u, v, l, h)
      if (z === null) continue
      taken.push({ l: u - l / 2 - 0.05, r: u + l / 2 + 0.05, lo: v - h / 2 - 0.05, hi: v + h / 2 + 0.05 })
      return { x: u, y: v, z: z + 0.025, scale }
    }
    return null
  }
}
