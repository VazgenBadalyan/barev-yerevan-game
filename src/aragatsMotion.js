// Walking and driving on the mountain. No pictures here, so tests can climb it.
import { propel, stepCount, suspension } from './dynamics.js'

const { min, max, hypot, sin, cos, exp } = Math

// What is under a wheel or a shoe: how well it pulls and how much it holds back.
export const surfaces = {
  // The road and the track drive exactly like a street in Yerevan.
  asphalt: { pull: 1, drag: 0, grip: 1 },
  track: { pull: 1, drag: 0, grip: 1 },
  turf: { pull: 0.94, drag: 0.1, grip: 0.92 },
  stone: { pull: 0.88, drag: 0.18, grip: 0.9 },
  snow: { pull: 0.7, drag: 0.24, grip: 0.4 },
}
export function surfaceAt(ground, x, z) {
  const way = ground.wayAt(x, z)
  if (ground.snow(x, z, way) > 0.51) return 'snow'
  if (way && way.d < way.way.half + 0.7) return way.way.paved ? 'asphalt' : 'track'
  if (hypot(x, z) < 26) return 'track'
  return ground.stony(x, z, ground.hill(x, z)) > 0.5 ? 'stone' : 'turf'
}

export function walkOn(ground, p, velocity, dt, contact) {
  const [sx, sz] = ground.slope(p.x, p.z)
  const speed = hypot(velocity.x, velocity.z)
  // Rise for every metre in the direction you walk.
  const rise = speed > 0.05 ? (sx * velocity.x + sz * velocity.z) / speed : 0
  const effort = rise > 0 ? 1 / (1 + rise * 1.5) : 1 / (1 + max(0, -rise - 0.45) * 1.2)
  const snow = surfaceAt(ground, p.x, p.z) === 'snow' ? 0.72 : 1
  const pace = effort * snow * (rise > 1.35 ? 0 : 1)
  let x = p.x + velocity.x * dt * pace, z = p.z + velocity.z * dt * pace
  contact(x, z, 0.3, (nx, nz, depth) => {
    x += nx * depth
    z += nz * depth
  })
  if (ground.open(x, p.z, 0.3)) p.x = x
  if (ground.open(p.x, z, 0.3)) p.z = z
  return pace
}

const probes = [-1.35, 0, 1.35]
// Stones under the car. A tyre is round, so it meets a stone before it stands on it.
const tyre = 0.345, tread = [0, 0.1, -0.1, 0.2, -0.2, 0.29, -0.29].map((d) => [d, Math.sqrt(tyre * tyre - d * d) - tyre])
// What hangs lowest between the wheels, and how far above the road.
const under = 0.26, belly = [1.1, 0, -1.1].flatMap((z) => [-0.36, 0.36].map((x) => ({ x, z })))
// Tyres and springs swallow a small stone at speed, a big one throws the car up.
const quickest = (tall) => 2.6 + max(0, tall - 0.3) * 6, steepest = 1.5
// How far a stone may stand up in front of the car: low ones always, higher ones with speed.
const bumper = 0.45
export const climbs = (speed) => bumper + speed * 0.016
function rideOver(stones, list, wheel, x, z, floor, velocity, h) {
  const speed = hypot(velocity.x, velocity.z), was = wheel.lift || 0
  let top = 0, tall = 0
  if (list.length) {
    const u = speed > 0.05 ? velocity.x / speed : 0, w = speed > 0.05 ? velocity.z / speed : 1
    for (const s of list) {
      const from = top
      for (const [d, down] of tread) top = max(top, stones.rise(s, x + u * d, z + w * d) + down - floor)
      if (top > from) tall = stones.top(s) - floor
    }
  }
  const lift = min(top, was + quickest(tall) * h)
  wheel.lift = lift
  wheel.steep = speed > 0.3 ? max(-steepest, min(steepest, (lift - was) / h / speed)) : 0
  return speed > 0.3 ? wheel.steep / speed : 0
}
export function driveOn(ground, car, dt, velocity, yaw, steer, throttle, boost, brake, contact, stones = null) {
  const p = car.pos, steps = stepCount(dt), h = dt / steps
  const list = stones ? stones.near(p.x, p.z, 3.4 + hypot(velocity.x, velocity.z) * dt, (car.stones ??= [])) : []
  // Stones that the car is on already. They cannot become a wall under it.
  const over = (car.over ??= new Set())
  const all = stones ? (car.points ??= [...car.axles, ...belly.map((q) => ({ ...q, belly: true }))]) : car.axles
  const kind = surfaceAt(ground, p.x, p.z), below = surfaces[kind]
  let bump = 0, crash = 0
  const sample = (x, z, wheel) => {
    wheel.floor = ground.height(x, z)
    // Downhill, in metres for each metre. Averaged over a tyre, not a pebble.
    const e = 0.45
    wheel.gradeX = (ground.height(x - e, z) - ground.height(x + e, z)) / (2 * e)
    wheel.grade = (ground.height(x, z - e) - ground.height(x, z + e)) / (2 * e)
    if (!list.length && !wheel.lift) {
      if (wheel.belly) wheel.floor -= under
      return
    }
    const slope = rideOver(stones, list, wheel, x, z, wheel.floor, velocity, h)
    wheel.floor += wheel.lift - (wheel.belly ? under : 0)
    wheel.gradeX -= slope * velocity.x
    wheel.grade -= slope * velocity.z
  }
  // A stone in front: too high for the bumper it is a wall, otherwise the wheels go up.
  function meet(x, z, turn, visit) {
    for (const s of list) {
      const dx = x - s.x, dz = z - s.z, gap = s.r * 0.86 + 0.86, d = hypot(dx, dz)
      if (s.r <= 0.5 || d >= gap) continue
      if (!over.has(s)) {
        // Measured from the slope the car stands on, not from its own height.
        const { x: pitch, z: roll } = car.group.rotation, u = s.x - p.x, w = s.z - p.z
        const plane = p.y - (u * sin(turn) - w * cos(turn)) * sin(pitch) - (u * cos(turn) + w * sin(turn)) * sin(roll)
        const speed = hypot(velocity.x, velocity.z), high = stones.top(s) - plane
        if (high >= climbs(speed)) {
          visit(dx / (d || 1), dz / (d || 1), gap - d)
          continue
        }
        // The bumper scrapes over what the wheels cannot reach yet.
        if (high > bumper && !touched.has(s)) {
          const scrape = min(0.35, (high - bumper) * 0.6)
          velocity.x *= 1 - scrape
          velocity.z *= 1 - scrape
          bump = max(bump, speed * scrape)
        }
      }
      touched.add(s)
    }
  }
  const touched = new Set()
  for (let n = 0; n < steps; n++) {
    const b = car.body
    if (b.load) b.load *= below.grip
    const push = throttle > 0 ? throttle * below.pull : throttle
    const next = propel(b, velocity, yaw, steer, push, boost, brake, h)
    if (b.load) {
      const k = exp(-h * below.drag)
      velocity.x *= k
      velocity.z *= k
    }
    const x = p.x + velocity.x * h, z = p.z + velocity.z * h
    let hit = null
    for (const s of probes) {
      const X = x + sin(next) * s, Z = z - cos(next) * s
      if (!ground.open(X, Z, 0.8)) hit = { x: -velocity.x, z: -velocity.z, wall: true }
      const wall = (nx, nz, depth) => (hit = { x: nx, z: nz, depth })
      contact(X, Z, 0.86, wall)
      if (list.length) meet(X, Z, next, wall)
      if (hit) break
    }
    if (!hit) {
      over.clear()
      for (const s of touched) over.add(s)
    }
    touched.clear()
    if (hit) {
      const l = hypot(hit.x, hit.z) || 1, nx = hit.x / l, nz = hit.z / l, closing = -(velocity.x * nx + velocity.z * nz)
      if (closing > 0) {
        crash = max(crash, closing)
        const was = velocity.x * velocity.x + velocity.z * velocity.z, { x: u, z: w } = velocity
        velocity.x += nx * closing * 1.15
        velocity.z += nz * closing * 1.15
        // Whoever stops on a slope also stops climbing.
        if (b.load) b.vertical *= max(0, min(1, (velocity.x * u + velocity.z * w) / was))
        b.yawRate *= 0.4
      }
      if (hit.depth) {
        const d = min(hit.depth, 0.06)
        if (ground.open(p.x + nx * d, p.z + nz * d, 0.8)) {
          p.x += nx * d
          p.z += nz * d
        }
      }
    } else {
      p.x = x
      p.z = z
      yaw = next
    }
    const before = b.vertical
    bump = max(bump, suspension({ pos: p, group: car.group, body: b, axles: all }, yaw, velocity, h, sample))
    // What throws the car up comes out of its speed, and pulls at that side.
    const kick = b.vertical - before, up = list.length && kick > 0 ? all.filter((w) => w.lift > 0 && w.steep > 0 && w.gap < 0.145) : []
    if (up.length) {
      const speed = hypot(velocity.x, velocity.z), mean = (of) => up.reduce((sum, w) => sum + of(w), 0) / up.length
      const lost = min(kick * mean((w) => w.steep) * 1.5, speed * 0.5)
      velocity.x -= (velocity.x / speed) * lost
      velocity.z -= (velocity.z / speed) * lost
      // Nothing leaves a stone faster than it came.
      const rest = speed * speed + before * before - velocity.x * velocity.x - velocity.z * velocity.z
      if (b.vertical > 2) b.vertical = min(b.vertical, max(2, Math.sqrt(max(0, rest))))
      b.yawRate -= lost * mean((w) => w.left) * 0.4 * Math.sign(velocity.x * sin(yaw) - velocity.z * cos(yaw))
    }
  }
  return { yaw, speed: velocity.x * sin(yaw) - velocity.z * cos(yaw), bump, crash, kind }
}
