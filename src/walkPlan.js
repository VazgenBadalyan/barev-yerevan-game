// Where people cross at the lights, and when. No drawing here, so the walkers, the
// lamps and the tests all share the same answers. The stripes are where roadPaint.js
// paints them, and how people get there is in passersbyPlan.js.
import { settle } from './roadPaint.js'
import { cornerGap } from './streetFurniture.js'

const cycle = 24
// Cars have red from 10.6 to 24, see lamp() in junctions.js. People start once the
// last car is through, and the road is empty again just before the cars get green.
const start = 11.4, stop = 23.4
const pace = 1.45

// The moment inside the cycle of these lights.
const tickOf = (arm, time) => (((time + arm.offset) % cycle) + cycle) % cycle
// Until when somebody may still set off, for a way that takes this many seconds.
const last = (seconds) => Math.max(start + 2.4, stop - seconds)

// Seconds until the change, and 0 stop, 1 walk, 2 finish what you started.
export function walkLight(crossing, time) {
  const tick = tickOf(crossing.arm, time)
  if (tick < start || tick >= stop) return { state: 0, left: (start - tick + cycle) % cycle }
  return { state: tick < last(crossing.clear) ? 1 : 2, left: stop - tick }
}
// The same for a way over all the carriageways of a street, metres long. Gives the
// seconds that are left, or 0 while people have to wait.
export function walkTime(arms, length, time) {
  let left = Infinity
  for (const arm of arms) {
    const tick = tickOf(arm, time)
    if (tick < start || tick >= last(length / pace)) return 0
    left = Math.min(left, stop - tick)
  }
  return left
}
export const faceValues = {
  // The same in the shader: state, seconds left.
  glsl: `
  vec3 walkFace(float time,vec2 c){
    float tick=mod(time+c.x,${cycle.toFixed(1)});
    if(tick<${start.toFixed(1)}||tick>=${stop.toFixed(1)})return vec3(0.,mod(${start.toFixed(1)}-tick,${cycle.toFixed(1)}),0.);
    return vec3(tick<max(${(start + 2.4).toFixed(1)},${stop.toFixed(1)}-c.y)?1.:2.,${stop.toFixed(1)}-tick,0.);
  }`,
}

// Roads that only lead away from the lights have no lamp for cars, but people cross
// them too. They walk while the traffic that comes straight through has red.
function exits(members, arms) {
  const out = []
  for (const { node, group } of members) {
    for (const { edge, sign } of node.links) {
      if (!edge.street.one || sign < 0 || edge.street.w < 5) continue
      const straight = Math.abs(group.axis.nx * edge.nx + group.axis.nz * edge.nz) > 0.7
      const line = arms.find((a) => a.group === group && Math.abs(a.dx * edge.nx + a.dz * edge.nz) > 0.88)
      const cross = node.links.filter((q) => Math.abs(q.edge.nx * edge.nx + q.edge.nz * edge.nz) < 0.76)
      out.push({
        node, edge, dir: -1, dx: -edge.nx, dz: -edge.nz, group, exit: true,
        back: Math.max(7.6, ...cross.map((q) => q.edge.street.w * 0.5 + 2.8)),
        offset: line?.offset ?? (group.offset + (straight ? 0 : 12)) % 24,
      })
    }
  }
  return out
}
// All lights that people look at, also where the cars only drive away.
const all = new WeakMap()
export function walkArms(streets) {
  const { arms, members = [] } = streets.signals
  if (!all.has(arms)) all.set(arms, [...arms, ...exits(members, arms)])
  return all.get(arms)
}
// Metres from the stripes to the junction, seen along this road, when they belong to
// its lights. Another road or another junction in between means that they do not.
export function belongs(arm, x, z) {
  const u = arm.node.x - x, v = arm.node.z - z
  const up = u * arm.dx + v * arm.dz
  return Math.abs(up - arm.back) < 4.5 && Math.abs(u * arm.dz - v * arm.dx) < arm.edge.street.w / 2 + 1 ? up : 0
}

export function planCrossings(streets, size) {
  const taken = new Set(), out = []
  for (const arm of walkArms(streets)) {
    const { node, dx, dz } = arm
    const cells = new Set()
    for (const u of [-30, 0, 30]) for (const v of [-30, 0, 30])
      for (const f of streets.fixtures(Math.floor((node.x + u) / size), Math.floor((node.z + v) / size)))
        if (f.kind === 'crossing') cells.add(f)
    let best, zebra, up = 23
    for (const f of cells) {
      if (taken.has(f)) continue
      const [q] = settle([f], streets.signals.arms), back = belongs(arm, q.x, q.z)
      if (!back || back >= up || Math.abs(q.dx * dx + q.dz * dz) < 0.9) continue
      best = f
      zebra = q
      up = back
    }
    if (!best) continue
    taken.add(best)
    let { dx: nx, dz: nz } = zebra
    if (nx * dx + nz * dz < 0) nx = -nx, nz = -nz
    const ax = -nz, az = nx
    const at = (across, along) => ({ x: zebra.x + ax * across + nx * along, z: zebra.z + az * across + nz * along })
    // The map draws many of them wider than the street, so look for the kerb itself.
    const kerbs = [-1, 1].map((k) => {
      for (let s = 1.5; s < zebra.half + 7; s += 0.2) if (offRoad(streets, at(k * s, 0), 0, false)) return s
    })
    if (!kerbs[0] || !kerbs[1]) continue
    const open = (q, r) => !streets.solid(q.x, q.z) && !streets.contact(q.x, q.z, r) && offRoad(streets, q, r)
    // Between two carriageways there is asphalt too, unless they are far enough apart
    // for an island. People walk over both of them in one go.
    const island = (k) => {
      for (let s = 0.4; s < 3; s += 0.4) if (!offRoad(streets, at(k * (kerbs[k < 0 ? 0 : 1] + s), 0), 0, false)) return false
      return true
    }
    const beside = zebra.depth / 2 + 0.45
    const posts = [0, 1].map((k) => island(k ? 1 : -1) && [0.5, 0.8, 1.2, 1.8, 2.6].flatMap((o) => [beside, -beside, beside + 0.7, -beside - 0.7].map((s) => at((k ? 1 : -1) * (kerbs[k] + o), s)))
      .find((q) => open(q, 0.12)) || undefined)
    out.push({
      arm, x: zebra.x, z: zebra.z, nx, nz, ax, az, up, at, kerbs, posts,
      wide: Math.max(...kerbs), clear: (kerbs[0] + kerbs[1]) / pace,
    })
  }
  return out
}
export function offRoad(streets, q, r, corners = true) {
  for (const e of streets.near(q.x, q.z)) {
    const x = q.x - e.a.x, z = q.z - e.a.z
    const t = Math.max(0, Math.min(e.length, x * e.nx + z * e.nz))
    if (Math.hypot(x - e.nx * t, z - e.nz * t) < e.street.w / 2 + r) return false
  }
  // The asphalt reaches round the corner of a block.
  return !corners || cornerGap(q.x, q.z, streets) >= r
}

const plans = new WeakMap()
const tile = 144
// The streets stay the same object when the region around the player changes, but their
// lights are new ones. A pole that stood there before is the same pole: a tile that stays
// has drawn it, and a car may have knocked it over.
export function crossingsOf(streets) {
  const { arms } = streets.signals, before = plans.get(streets)
  if (before?.arms === arms) return before.list
  const spot = (q) => Math.round(q.x * 10) + ' ' + Math.round(q.z * 10)
  const poles = new Map((before?.list ?? []).flatMap((c) => c.posts.filter(Boolean).map((q) => [spot(q), q])))
  const list = planCrossings(streets, tile)
  for (const c of list) c.posts = c.posts.map((q) => q && (poles.get(spot(q)) ?? q))
  plans.set(streets, { arms, list })
  return list
}
