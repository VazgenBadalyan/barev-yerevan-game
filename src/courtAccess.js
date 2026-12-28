// These walks fill gaps between the curb viewpoints. Keep the start on
// the pavement, the destination in the court and the view on the same ring.
import paths from './courtPaths.json' with { type: 'json' }
import { elevation } from './elevation.js'
import { wayAround } from './wayAround.js'
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function courtVisit(b, key, east, south) {
  const record = paths[key]
  if (!b || !record) return
  const [face, fraction, ...steps] = record
  const a = b.pts[face],
    d = b.pts[(face + 1) % b.pts.length]
  if (!a || !d) return
  const target = { x: a.x + ((d.x - a.x) * fraction) / 100, z: a.z + ((d.z - a.z) * fraction) / 100 }
  const path = []
  for (let j = 0; j < steps.length; j += 2)
    path.push({ x: east + steps[j] / 10, z: south + steps[j + 1] / 10 })
  const { x, z } = path.at(-1),
    range = dist(target, path.at(-1))
  const dz = elevation(target.x, target.z) + Math.min(b.h * 0.436, 9.51) - elevation(x, z) - 1.719
  const pitch = Math.max(-0.24, Math.min(0.46, Math.atan2(dz, range + 2.3)))
  return { x, z, visit: true, yaw: Math.atan2(target.x - x, z - target.z), pitch, face, path, steps, target }
}
export function courtApproach(spot, net, name) {
  const path = spot?.path
  if (!path || path.length < 2) return
  const [first, next] = path
  const drop = net.nearest(first.x, first.z, false, elevation(first.x, first.z))
  const start = { ...first, yaw: Math.atan2(next.x - first.x, first.z - next.z), pitch: -0.089, visit: true }
  return { ...spot, name, drop, walk: [...path.slice(0, -1), spot], courtRoute: true, lookout: start }
}
// Only advance around a corner when the next straight leg is clear.
// Do not snap to a path beyond a party wall merely because it is close.
export function courtLeg(p, walk, net) {
  for (let j = walk.length - 1; j >= 0; j--) {
    const b = walk[j],
      d = dist(p, b)
    if (d < 0.12 || d > 180) continue
    const eye = { x: p.x, z: p.z, y: elevation(p.x, p.z) + 1.23 }
    if (
      net.rayDistance(
        eye,
        { x: (b.x - p.x) / d, z: (b.z - p.z) / d, y: (elevation(b.x, b.z) + 1.23 - eye.y) / d },
        d,
      ) <
      d - 0.04
    )
      continue
    let clear = true
    const count = Math.ceil(d / 0.29)
    for (let k = 1; k < count; k++) {
      const x = p.x + ((b.x - p.x) * k) / count,
        z = p.z + ((b.z - p.z) * k) / count,
        y = elevation(x, z)
      if (net.solid(x, z, y) || net.contact(x, z, 0.371, y)) {
        clear = false
        break
      }
    }
    if (clear) return [{ x: p.x, z: p.z }, ...walk.slice(j)]
  }
}

// The guided walk is opt-in from the building atlas. A single steering
// input releases both movement and camera. Only the direction and pace
// change here. The game still handles traction, walls, slopes and people.
export function courtGuide() {
  let dest = null,
    index = 1,
    arrived = false,
    hold = false,
    best = Infinity,
    idle = 0,
    finish = 0,
    // Points around something that stands in the way.
    aside = null,
    asides = 0,
    held = null
  function reset() {
    dest = null
    index = 1
    arrived = false
    hold = false
    best = Infinity
    idle = finish = asides = 0
    aside = held = null
  }
  function start(route) {
    reset()
    dest = route
  }
  function update(dt, p, route, forward, cancel, speed, free) {
    if (!dest) return null
    if (cancel || (!arrived && route !== dest) || (arrived && route && route !== dest)) {
      reset()
      return null
    }
    if (arrived) {
      if (!forward) hold = false
      finish += dt
      if (!hold && (forward || finish > 1.01)) {
        reset()
        return null
      }
      return { angle: dest.yaw, pitch: dest.pitch, speed: 0, settled: true }
    }
    if (!forward) {
      idle = 0
      return null
    }
    let next = dest.walk[index],
      d = dist(p, next)
    while (d < 0.145 && index < dest.walk.length - 1) {
      next = dest.walk[++index]
      d = dist(p, next)
      best = Infinity
      idle = asides = 0
    }
    if (aside) {
      while (aside.length && dist(p, aside[0]) < 0.2) {
        aside.shift()
        best = Infinity
        idle = 0
      }
      if (aside.length) {
        next = aside[0]
        d = dist(p, next)
      } else aside = null
    }
    if (!aside && d < 0.185 && index === dest.walk.length - 1) {
      arrived = true
      hold = true
      return { angle: dest.yaw, pitch: dest.pitch, speed: 0, settled: true }
    }
    if (d < best - 0.019) {
      best = d
      idle = 0
    } else if ((idle += dt) > 0.5 && free && (asides < 5 || dist(p, held) > 3)) {
      // Held by a bench, a kiosk or a parked car: around it.
      asides = held && dist(p, held) < 3 ? asides + 1 : 1
      held = { x: p.x, z: p.z }
      // It stands on the corner of the walk itself: go on to the next one, or be there.
      const goal = dest.walk[index]
      if (dist(p, goal) < 1.8 && !free(goal.x, goal.z)) {
        if (index === dest.walk.length - 1) {
          arrived = hold = true
          return { angle: dest.yaw, pitch: dest.pitch, speed: 0, settled: true }
        }
        index++
      }
      aside = wayAround(p, dest.walk[index], free)
      best = Infinity
      idle = 0
      if (aside) return update(0, p, route, forward, cancel, speed, free)
    } else if (idle > (dest.tour ? 4 : 1.14)) {
      reset()
      return null
    }
    const angle = Math.atan2(next.x - p.x, p.z - next.z)
    return { angle, pitch: -0.086, speed: Math.min(speed, d * 3.67) }
  }
  return {
    start,
    update,
    reset,
    get active() {
      return dest !== null
    },
    get arrived() {
      return arrived
    },
  }
}
