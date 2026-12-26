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
export function driveOn(ground, car, dt, velocity, yaw, steer, throttle, boost, brake, contact) {
  const p = car.pos, steps = stepCount(dt), h = dt / steps
  const kind = surfaceAt(ground, p.x, p.z), under = surfaces[kind]
  let bump = 0, crash = 0
  const sample = (x, z, wheel) => {
    wheel.floor = ground.height(x, z)
    // Downhill, in metres for each metre. Averaged over a tyre, not a pebble.
    const e = 0.45
    wheel.gradeX = (ground.height(x - e, z) - ground.height(x + e, z)) / (2 * e)
    wheel.grade = (ground.height(x, z - e) - ground.height(x, z + e)) / (2 * e)
  }
  for (let n = 0; n < steps; n++) {
    const b = car.body
    if (b.load) b.load *= under.grip
    const push = throttle > 0 ? throttle * under.pull : throttle
    const next = propel(b, velocity, yaw, steer, push, boost, brake, h)
    if (b.load) {
      const k = exp(-h * under.drag)
      velocity.x *= k
      velocity.z *= k
    }
    const x = p.x + velocity.x * h, z = p.z + velocity.z * h
    let hit = null
    for (const s of probes) {
      const X = x + sin(next) * s, Z = z - cos(next) * s
      if (!ground.open(X, Z, 0.8)) hit = { x: -velocity.x, z: -velocity.z, wall: true }
      contact(X, Z, 0.86, (nx, nz, depth) => (hit = { x: nx, z: nz, depth }))
      if (hit) break
    }
    if (hit) {
      const l = hypot(hit.x, hit.z) || 1, nx = hit.x / l, nz = hit.z / l, closing = -(velocity.x * nx + velocity.z * nz)
      if (closing > 0) {
        crash = max(crash, closing)
        velocity.x += nx * closing * 1.15
        velocity.z += nz * closing * 1.15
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
    bump = max(bump, suspension(car, yaw, velocity, h, sample))
  }
  return { yaw, speed: velocity.x * sin(yaw) - velocity.z * cos(yaw), bump, crash, kind }
}
