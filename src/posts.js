// Trunks of trees, lamp posts and the masts of the traffic lights are solid for the
// player, on foot and in the car. They are no walls of the street network: whoever
// plans trees, yards or pavements must not find them there. On foot one is pushed
// around them, so nobody gets caught between a tree and a wall.
import { species, nameOf } from './treeShapes.js'

const { abs, hypot, max, min } = Math
const tiles = new Map()

// Radius at the height of the hip. Bushes and hedges give way.
export function trunk(kind, h) {
  const s = species[nameOf(kind)]
  return s?.r ? max(0.07, min(0.42, (s.r * h) / s.h)) : 0
}

// Trees and poles as [x, z, radius, what]. A pole may carry the place of its pool of light
// instead of its own, so the post itself counts.
export const stems = (trees, poles) =>
  trees.map((t) => [t[0], t[1], trunk(t[3], t[2]), t]).concat(poles.map((p) => p.post ?? p).map((q) => [q.x, q.z, 0.12, q]))

// Whether a line passes closer than "room".
const near = (pts, x, z, room) =>
  pts.some((b, k) => {
    if (!k) return false
    const a = pts[k - 1]
    if (x < min(a.x, b.x) - room || x > max(a.x, b.x) + room || z < min(a.z, b.z) - room || z > max(a.z, b.z) + room) return false
    const dx = b.x - a.x,
      dz = b.z - a.z,
      t = max(0, min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    return hypot(x - a.x - t * dx, z - a.z - t * dz) < room
  })

// Which of [x, z, radius, what stands there] may stop somebody, as [x, z, radius, what,
// cars only]. None on a road or a drive. On a path of the map, in front of a door and where a
// story puts the player people pass, but a car hits what it sees.
export function firm(list, { net, items, entries = [], open = () => true }) {
  const paths = items.filter((f) => f.type === 'path'),
    way = inTheWay(net, items)
  return list.flatMap(([x, z, r, what]) => {
    if (!r) return []
    if (way(x, z, r)) return []
    const people = !open(x, z) || paths.some((f) => near(f.pts, x, z, f.w / 2 + 0.15)) || entries.some((e) => {
      const u = x - e.x,
        v = z - e.z
      return abs(u * e.nz - v * e.nx) < 1.1 && abs(u * e.nx + v * e.nz) < 3
    })
    return [[x, z, r, what, people]]
  })
}

// Whether something with the radius r would close a road or a drive.
function inTheWay(net, items) {
  const drives = items.filter((f) => f.type === 'driveway' || (f.type === 'road' && f.w < 4.3))
  return (x, z, r) => {
    const { d, edge } = net.nearest(x, z)
    // A car needs two metres to get into a yard.
    return d < edge.street.w / 2 + r || drives.some((f) => near(f.pts, x, z, max(f.w / 2, 1.2) + r + 0.2))
  }
}
// Trees that stand in a drive or with half the trunk on a road step aside to the nearest free
// place. One that finds none is not planted: cars would drive through it. free(x, z, r, tree)
// tells whether a place is good.
export function stepAside(trees, { net, items, free }) {
  const way = inTheWay(net, items)
  for (let k = trees.length - 1; k >= 0; k--) {
    const t = trees[k],
      r = trunk(t[3], t[2])
    if (!r || !way(t[0], t[1], r)) continue
    const to = room(t, r)
    if (to) [t[0], t[1]] = to
    else trees.splice(k, 1)
  }
  function room(t, r) {
    for (let far = 0.1; far < 3.2; far += 0.15)
      for (let a = 0; a < 6.2; a += 0.3) {
        const x = t[0] + far * Math.cos(a),
          z = t[1] + far * Math.sin(a)
        if (!way(x, z, r) && free(x, z, r, t)) return [x, z]
      }
  }
}

// One tile of the city stands: [x, z, radius, height of the ground, what, cars only].
export const plant = (key, list) => tiles.set(key, { list, x0: min(...list.map((q) => q[0])), x1: max(...list.map((q) => q[0])), z0: min(...list.map((q) => q[1])), z1: max(...list.map((q) => q[1])) })
export const clear = (key) => tiles.delete(key)
export const standing = () => [...tiles.values()].flatMap((t) => t.list)

// Out of the post that somebody with radius r stands in: the way to go, or nothing.
// What a car has knocked over stops nobody.
const push = { x: 0, z: 0 }
export function postAt(x, z, r, y, car = false) {
  let deep = 0
  for (const { list, x0, x1, z0, z1 } of tiles.values()) {
    if (x < x0 - 2 || x > x1 + 2 || z < z0 - 2 || z > z1 + 2) continue
    for (const q of list) {
      if ((q[5] && !car) || q[4]?.down) continue
      const room = r + q[2],
        dx = x - q[0],
        dz = z - q[1]
      if (abs(dx) >= room || abs(dz) >= room || y < q[3] - 1.5 || y > q[3] + 3) continue
      const d = hypot(dx, dz)
      if (room - d <= deep) continue
      deep = room - d
      push.x = d > 1e-4 ? (dx / d) * deep : deep
      push.z = d > 1e-4 ? (dz / d) * deep : 0
    }
  }
  return deep ? push : null
}
