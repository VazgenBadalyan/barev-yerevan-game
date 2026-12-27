// Trees on the land between the houses: apricot, mulberry and walnut behind the
// fences, elms, ashes and planes in the yards, poplars in groups, single trees and
// thickets on open land. How many there are follows the summer picture of the
// satellite: a dot that is a quarter green has a quarter of its ground under crowns.
// The far city and the tiles close by plant the same trees. No browser code.
import { vegetation, vegetationExtent } from './vegetation.js'
import { east, insidePolygon, size, south } from './streets.js'
import { kinds as K } from './treeShapes.js'
import { landUse, openSurface } from './openLandMap.js'

// Repeatable numbers between 0 and 1 for a place.
export function luck(a, b, n = 0) {
  let t = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(n, 1442695041)) | 0
  t = Math.imul(t ^ (t >>> 13), 1274126177)
  t = Math.imul(t ^ (t >>> 16), 1597334677)
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296
}
const many = 24,
  step = size / many
// [kind, share, lowest, tallest, room to a wall]
const list = {
  garden: [[K.fruit, 0.46, 2.7, 5.6, 1.3], [K.mulberry, 0.17, 4.5, 8.8, 2], [K.elm, 0.12, 5, 11, 2.2], [K.poplar, 0.08, 8, 15, 1.6], [K.ash, 0.07, 5, 10, 2], [K.thuja, 0.05, 2.6, 5.6, 1.1], [K.plane, 0.05, 6, 11, 2.4]],
  yard: [[K.elm, 0.22, 5, 13, 2.2], [K.mulberry, 0.2, 4.5, 9, 2], [K.ash, 0.16, 5, 11.5, 2.1], [K.plane, 0.13, 6, 13.5, 2.5], [K.maple, 0.09, 4.5, 9, 2], [K.poplar, 0.09, 9, 17, 1.7], [K.fruit, 0.07, 3, 5.6, 1.5], [K.thuja, 0.04, 2.6, 5.4, 1.2]],
  works: [[K.elm, 0.46, 4, 10, 2.2], [K.poplar, 0.28, 8, 16, 1.7], [K.ash, 0.14, 5, 10, 2], [K.mulberry, 0.12, 4, 8, 2]],
  open: [[K.elm, 0.34, 3, 9.5, 3], [K.fruit, 0.2, 2.4, 4.8, 2.5], [K.ash, 0.18, 4, 9, 3], [K.pine, 0.14, 4, 10, 3], [K.poplar, 0.14, 7, 14, 3]],
}
const pick = (rows, r) => {
  for (const row of rows) if ((r -= row[1]) <= 0) return row
  return rows[0]
}
// Groups and gaps of 30 to 80 metres, 0.25 to 1.75.
const groups = (x, z) => 1 + 0.75 * Math.sin(x * 0.047 + 1.9 * Math.sin(z * 0.031)) * Math.sin(z * 0.053 + 1.6 * Math.sin(x * 0.029 + 2))
const edge = { x: (vegetationExtent.width * vegetationExtent.spacing) / 2, z: (vegetationExtent.height * vegetationExtent.spacing) / 2 }
// Beyond the border of the picture its last dots would repeat as stripes.
export const greenness = (x, z) => (Math.abs(x - east) > edge.x - 10 || Math.abs(z - south) > edge.z - 10 ? 0.19 : vegetation(x - east, z - south))

export function useAt(net, x, z) {
  const [garden, yard, works] = landUse(net, x, z)
  if (Math.max(garden, yard, works) < 0.12) return 'open'
  return garden >= yard && garden >= works ? 'garden' : yard >= works * 0.8 ? 'yard' : 'works'
}

// [x, z, height, kind] of one tile. "hard" says where the ground is paved, "free"
// what else keeps clear. The far city leaves both out.
export function openTrees(net, i, j, items = net.features(i, j), { hard, free } = {}) {
  const result = [],
    kept = items.filter((f) => f.type === 'park' || (f.type === 'surface' && f.kind !== 'campus' && !openSurface(f))),
    ways = items.filter((f) => f.type === 'path' || f.type === 'driveway')
  let doors
  for (let a = 0; a < many; a++)
    for (let b = 0; b < many; b++) {
      const u = i * many + a,
        v = j * many + b
      const x = (u + 0.06 + 0.88 * luck(u, v, 1)) * step,
        z = (v + 0.06 + 0.88 * luck(u, v, 2)) * step
      const green = greenness(x, z),
        chance = luck(u, v, 3)
      // The most that any use of the land allows, before the map is asked.
      const group = groups(x, z)
      if (chance > Math.max(green, green * 1.35 - 0.06) * group) continue
      const use = useAt(net, x, z)
      const share = (use === 'garden' ? 0.045 + (green - 0.05) : use === 'yard' ? 0.02 + (green - 0.06) * 1.35 : use === 'works' ? (green - 0.07) * 1.1 : (green - 0.13) * 0.66) * group
      if (chance > share) continue
      // Neighbours often are of one kind: somebody planted them together.
      const own = luck(u, v, 4),
        [kind, , low, tall, room] = pick(list[use], own < 0.5 ? luck(Math.floor(x / 23), Math.floor(z / 23), 5) : luck(u, v, 6))
      if (kept.some((f) => insidePolygon(f.pts, x, z))) continue
      const roads = net.near(x, z)
      if (roads.some((e) => {
        const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
        return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w / 2 + 3
      })) continue
      if (net.solid(x, z) || net.contact(x, z, room)) continue
      if (ways.some((f) => close(f.pts, x, z, f.w / 2 + 1))) continue
      // The way to a door stays open, eight metres of it.
      doors ??= items.flatMap((b) => [...(b.profile?.entrances ?? []), b.profile?.door, b.profile?.gate].filter((q) => Number.isFinite(q?.nx)))
      if (doors.some((q) => Math.abs((x - q.x) * q.nz - (z - q.z) * q.nx) < 1.7 && Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz - 3.5) < 4.7)) continue
      if (hard?.(x, z, 0.6) || (free && !free(x, z))) continue
      // Few old ones, many young ones.
      const age = luck(u, v, 7)
      const t = [x, z, low + (tall - low) * age ** 1.5, kind]
      // A young tree is a thin stem with a small crown, not a small old one.
      if (kind === K.fruit ? age < 0.3 : age < 0.4 && kind !== K.thuja && kind !== K.poplar && kind !== K.pine) t[3] = K.young
      t.ground = use === 'garden' ? 'garden' : 'yard'
      t.stretch = 0.86 + 0.3 * luck(u, v, 8)
      t.wild = true
      result.push(t)
    }
  return result
}
// The same trees for the far city, where one picture does for two small ones.
export function farther(list) {
  const result = []
  for (const t of list) {
    const tall = t[2] > 9.5
    if (!tall && luck(Math.round(t[0] * 10), Math.round(t[1] * 10), 9) > 0.08) continue
    result.push(tall ? t : Object.assign([t[0], t[1], t[2] * 1.4, t[3]], { ground: t.ground, wild: true }))
  }
  return result
}
function close(pts, x, z, room) {
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1],
      b = pts[k]
    if (x < Math.min(a.x, b.x) - room || x > Math.max(a.x, b.x) + room || z < Math.min(a.z, b.z) - room || z > Math.max(a.z, b.z) + room) continue
    const dx = b.x - a.x,
      dz = b.z - a.z,
      t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    if (Math.hypot(x - a.x - t * dx, z - a.z - t * dz) < room) return true
  }
  return false
}
