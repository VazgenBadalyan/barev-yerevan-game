import { trafficLane } from './roadMarkings.js'

// One simulation clock for the car controller and the visible lights. Times
// are compressed for the game. Opposite directions get the same green.
export function lamp(arm, time) {
  const tick = (time + arm.offset) % 24
  return tick < 9 ? 0 : tick < 10.6 ? 1 : 2
}
export function junctions(points, near, crossings = []) {
  const nodes = new Map(), alone = []
  for (const p of points) {
    let node,
      best = 25
    for (const e of near(p.x, p.z))
      for (const n of [e.a, e.b]) {
        if (n.links.length < 3) continue
        const d = Math.hypot(p.x - n.x, p.z - n.z)
        if (d < best) {
          node = n
          best = d
        }
      }
    if (!node) {
      alone.push(p)
      continue
    }
    p.controlled = true
    nodes.set(node.id, node)
  }
  const groups = [],
    members = [],
    arms = []
  for (const n of nodes.values()) {
    // Split carriageways often have a signal node on each side of the median.
    let group = groups.find((g) => Math.hypot(g.x - n.x, g.z - n.z) < 24)
    if (!group) {
      const axis = n.links.reduce((a, b) => (a.edge.street.w >= b.edge.street.w ? a : b)).edge
      group = { x: n.x, z: n.z, axis, offset: Math.abs(Math.round(n.x * 7 + n.z * 3)) % 24 }
      groups.push(group)
    }
    members.push({ node: n, group })
    const axis = group.axis
    for (const { edge: e, sign } of n.links) {
      const dir = -sign,
        dx = e.nx * dir,
        dz = e.nz * dir,
        street = e.street
      if ((street.one && dir < 0) || street.w < 5) continue
      if (
        arms.some(
          (a) =>
            a.group === group &&
            dx * a.dx + dz * a.dz > 0.93 &&
            Math.abs((n.x - a.node.x) * dz - (n.z - a.node.z) * dx) < street.w * 0.6,
        )
      )
        continue
      const crossing = n.links.filter((q) => Math.abs(q.edge.nx * dx + q.edge.nz * dz) < 0.76)
      const back = Math.max(7.6, ...crossing.map((q) => q.edge.street.w * 0.5 + 2.8))
      const x = n.x - dx * back,
        z = n.z - dz * back
      // Roads in one line share their green, also at an odd angle to the main road.
      const line = arms.find((a) => a.group === group && Math.abs(a.dx * dx + a.dz * dz) > 0.88)
      const offset = line?.offset ?? (group.offset + (Math.abs(axis.nx * dx + axis.nz * dz) > 0.7 ? 0 : 12)) % 24
      arms.push({ node: n, edge: e, dir, dx, dz, x, z, back, offset, group })
    }
  }
  // Lights between two junctions, for the people who cross there. The stripes are
  // the place that counts. The light itself is mapped a few metres away from them.
  for (const p of alone) {
    let edge, best = 4
    for (const e of near(p.x, p.z)) {
      const t = Math.max(0, Math.min(e.length, (p.x - e.a.x) * e.nx + (p.z - e.a.z) * e.nz))
      const d = Math.hypot(p.x - e.a.x - t * e.nx, p.z - e.a.z - t * e.nz)
      if (d < best) (best = d), (edge = e)
    }
    if (!edge || edge.street.w < 5) continue
    p.controlled = true
    let at = p, gap = 20
    for (const c of crossings) {
      const x = c.x - p.x, z = c.z - p.z, d = Math.hypot(x, z)
      if (d < gap && Math.abs(x * edge.nz - z * edge.nx) < 3) (gap = d), (at = c)
    }
    let group = groups.find((g) => Math.hypot(g.x - at.x, g.z - at.z) < 30)
    if (!group) groups.push((group = { x: at.x, z: at.z, axis: edge, offset: Math.abs(Math.round(at.x * 7 + at.z * 3)) % 24 }))
    const offset = (group.offset + (Math.abs(group.axis.nx * edge.nx + group.axis.nz * edge.nz) > 0.7 ? 0 : 12)) % 24
    for (const dir of edge.street.one ? [1] : [1, -1]) {
      const dx = edge.nx * dir, dz = edge.nz * dir, back = 4.5
      // Stands for the junction, just after the stripes.
      const node = { x: at.x + dx * 6, z: at.z + dz * 6, links: [] }
      arms.push({ node, edge, dir, dx, dz, x: node.x - dx * back, z: node.z - dz * back, back, offset, group, midway: true })
    }
  }
  return { arms, members, time: 0 }
}

// Keep one-way lanes ordered across a change in lane count, including
// one-way boulevards. Ignore narrow slivers left by inconsistent parking tags.
const laneCache = [new WeakMap(), new WeakMap()]
export function lanes(street, dir) {
  const cache = laneCache[dir === 1 ? 1 : 0]
  if (!cache.has(street)) cache.set(street, offsets(street, dir))
  return cache.get(street)
}
function offsets(street, dir) {
  const m = street.marking
  if (!m || m.count === 1 || m.span < 2.65) return [trafficLane(street, dir)]
  const out = []
  for (let i = dir === 1 ? m.split : 0; i < (dir === 1 ? m.count : m.split); i++)
    out.push((m.min + (i + 0.5) * m.span) * dir)
  return dir > 0 ? out : out.reverse()
}
export function stopDistance(arms, time, car, dx, dz, speed) {
  let limit = Infinity
  for (const a of arms) {
    if (a.dx * dx + a.dz * dz < 0.89) continue
    const x = a.x - car.x,
      z = a.z - car.z
    // Stay behind the stripes where people cross, see walkPlan.js.
    const gap = x * a.dx + z * a.dz - 2.5 - (a.hold ?? 0)
    if (gap < -0.15 || gap > 32 || Math.abs(x * a.dz - z * a.dx) > a.edge.street.w * 0.5 + 0.3) continue
    const signal = lamp(a, time)
    if (signal === 2 || (signal === 1 && gap >= (speed * speed) / 11 - 0.1))
      limit = Math.min(limit, Math.max(0, gap))
  }
  return limit
}
// A standing queue opens up progressively. Limit travel as well as velocity
// so even a long frame cannot carry a bumper through the line.
export function followGap(speed, cruise, room, dt) {
  const wanted = Math.min(cruise, Math.sqrt(8 * Math.max(0, room)), Math.max(0, room * 1.32))
  const next = Math.max(speed - 5.8 * dt, Math.min(wanted, speed + 2.55 * dt))
  const rolling = room < 0.095 ? 0 : Math.min(next, room / Math.max(dt, 0.001))
  return { rolling, brake: rolling < 0.2 || rolling < speed - 0.001 }
}
