// Where people cross at the lights, and when. No drawing here, so the drivers,
// the walkers, the lamps and the tests all share the same answers.
const cycle = 24
// Cars have red from 10.6 to 24, see lamp() in junctions.js. People start once the
// last car is through, and the road is empty again just before the cars get green.
const start = 11.4, stop = 23.4
const stripes = 1.62

// Seconds until the change, and 0 stop, 1 walk, 2 finish what you started.
export function walkLight(crossing, time) {
  const tick = (((time + crossing.arm.offset) % cycle) + cycle) % cycle
  if (tick < start || tick >= stop) return { state: 0, left: (start - tick + cycle) % cycle }
  return { state: tick < Math.max(start + 2.4, stop - crossing.clear) ? 1 : 2, left: stop - tick }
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

// Follow the road back from the junction. Another junction in between means that
// the stripes there belong to that one.
function reaches(arm, distance) {
  if (arm.midway) return true
  let { edge, dir } = arm, left = distance
  for (let i = 0; i < 24; i++) {
    if (left <= edge.length) return true
    left -= edge.length
    const node = dir > 0 ? edge.a : edge.b
    if (node.links.length !== 2) return false
    const next = node.links.find((q) => q.edge !== edge)
    if (!next) return false
    edge = next.edge
    dir = -next.sign
  }
  return false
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
      out.push({
        node, edge, dir: -1, dx: -edge.nx, dz: -edge.nz, back: 7.6, group, exit: true,
        offset: line?.offset ?? (group.offset + (straight ? 0 : 12)) % 24,
      })
    }
  }
  return out
}
// Wide roads without mapped stripes get painted ones, see pavement() in kentron.js.
function painted(arm, marked) {
  const { node, edge, dx, dz } = arm
  if (edge.street.w < 9 || edge.length < 22 || node.links.length < 3) return
  if (marked.some((c) => Math.hypot(c.x - node.x, c.z - node.z) < 17)) return
  return { x: node.x - dx * 9, z: node.z - dz * 9, angle: Math.atan2(dz, dx), value: edge.street.w * 10 }
}

export function planCrossings(streets, size) {
  const { arms, members } = streets.signals
  const taken = new Set(), out = []
  for (const arm of [...arms, ...exits(members, arms)]) {
    const { node, dx, dz } = arm, half = arm.edge.street.w / 2
    const cells = new Set()
    for (const u of [-30, 0, 30]) for (const v of [-30, 0, 30])
      for (const f of streets.fixtures(Math.floor((node.x + u) / size), Math.floor((node.z + v) / size)))
        if (f.kind === 'crossing') cells.add(f)
    let best, up = 23
    for (const f of cells) {
      const x = f.x - node.x, z = f.z - node.z
      const back = -(x * dx + z * dz)
      if (back < 4 || back >= up || Math.abs(x * dz - z * dx) > half + 1) continue
      best = f
      up = back
    }
    if (!best && (best = painted(arm, [...cells]))) up = 9
    if (!best || taken.has(best) || !reaches(arm, up)) continue
    // The stripes are painted along the road they were mapped on.
    let nx = Math.cos(best.angle), nz = Math.sin(best.angle)
    if (nx * dx + nz * dz < 0) nx = -nx, nz = -nz
    if (nx * dx + nz * dz < 0.9) continue
    taken.add(best)
    // The front of the car stays a step behind the stripes.
    arm.hold = Math.max(0, up + stripes + 3.5 - 2.5 - arm.back)
    const ax = -nz, az = nx, wide = best.value * 0.05
    const at = (across, along) => ({ x: best.x + ax * across + nx * along, z: best.z + az * across + nz * along })
    const open = (q, r) => !streets.solid(q.x, q.z) && !streets.contact(q.x, q.z, r) && offRoad(streets, q, r)
    const posts = [-1, 1].map((k) => [0.62, 0.95, 1.4].flatMap((o) => [2.05, -2.05, 2.7].map((s) => at(k * (wide + o), s)))
      .find((q) => open(q, 0.12)))
    // Where people wait. A traffic island counts as long as there is room on it.
    const waits = [-1, 1].map((k) => at(k * (wide + 0.95), 0)).filter((q) => open(q, 0.4))
    out.push({
      arm, x: best.x, z: best.z, nx, nz, ax, az, wide, up, at,
      clear: (wide * 2) / 1.45, posts, walkable: waits.length === 2 && posts.every(Boolean),
    })
  }
  return out
}
export function offRoad(streets, q, r) {
  for (const e of streets.near(q.x, q.z)) {
    const x = q.x - e.a.x, z = q.z - e.a.z
    const t = Math.max(0, Math.min(e.length, x * e.nx + z * e.nz))
    if (Math.hypot(x - e.nx * t, z - e.nz * t) < e.street.w / 2 + r) return false
  }
  return true
}

const plans = new WeakMap()
const tile = 144
export function crossingsOf(streets) {
  if (!plans.has(streets)) plans.set(streets, planCrossings(streets, tile))
  return plans.get(streets)
}

// Drivers give way to anybody on the stripes in front of them, also when they
// turn into the street on their own green.
export function giveWay(crossings, pos, dx, dz, room) {
  for (const c of crossings) {
    // Stay off the stripes when there is no room to stop behind them.
    if (room < 30) {
      const x = c.x - pos.x, z = c.z - pos.z, ahead = x * dx + z * dz
      if (ahead > 3.3 && ahead < 24 && room < ahead + stripes + 2.6 && Math.abs(dx * c.nx + dz * c.nz) > 0.8 &&
          Math.abs(x * c.ax + z * c.az) < c.wide + 0.6) room = Math.min(room, Math.max(0, ahead - stripes - 3.1))
    }
    if (!c.feet?.length) continue
    // Whoever is right in front, from any direction, also in the middle of a turn.
    for (const { x, z } of c.feet) {
      const u = x - pos.x, v = z - pos.z, front = u * dx + v * dz
      if (front > 1.8 && front < 9 && Math.abs(u * dz - v * dx) < 1.7) room = Math.min(room, Math.max(0, front - 3.3))
    }
    const x = c.x - pos.x, z = c.z - pos.z
    if (Math.abs(x) > 26 || Math.abs(z) > 26 || Math.abs(dx * c.nx + dz * c.nz) < 0.8) continue
    const ahead = x * dx + z * dz
    // Once the front is on the stripes, get off them.
    if (ahead < 3.3 || ahead > 22) continue
    const lane = -(x * c.ax + z * c.az)
    if (Math.abs(lane) > c.wide + 0.6) continue
    for (const foot of c.feet) {
      const gap = (lane - foot.across) * foot.way
      if (gap > -1.7 && gap < 9) {
        room = Math.min(room, Math.max(0, ahead - stripes - 3.1))
        break
      }
    }
  }
  return room
}

// Somebody is on the stripes just inside that street. Drivers would rather take
// another way than wait in the middle of the junction.
export function peopleInTurn(crossings, node, dx, dz) {
  return crossings.some((c) => {
    if (!c.feet?.length || Math.abs(dx * c.nx + dz * c.nz) < 0.88) return false
    const x = c.x - node.x, z = c.z - node.z, ahead = x * dx + z * dz
    return ahead > 0 && ahead < 24 && Math.abs(x * dz - z * dx) < c.wide + 1
  })
}
// A car that is about to reach the stripes and does not stop for the lights.
export function carComing(c, fleet) {
  return fleet.some(({ car, rolling, edge }) => {
    if (!edge || !(rolling > 0.6)) return false
    const x = car.pos.x - c.x, z = car.pos.z - c.z, r = car.group.rotation.y
    if (Math.abs(x) > 15 || Math.abs(z) > 15) return false
    const near = Math.abs(x * c.ax + z * c.az) < c.wide + 1, along = x * c.nx + z * c.nz
    const toward = -(Math.sin(r) * c.nx + Math.cos(r) * c.nz) * Math.sign(along)
    return near && Math.abs(along) < 13 && (toward > 0.3 || Math.abs(along) < 4)
  })
}
