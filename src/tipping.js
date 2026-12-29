// A car on two wheels. It turns about the tyres on the outside: the force of the corner
// lifts it, its weight brings it back, and past the balance point it falls on its side.
// roll is positive when the left side is up, like the rotation of the car.
const G = 9.81
const { sign, sin, cos, exp, min, max, abs, PI } = Math
const inertia = 1.3 // square metres, about the car's own middle
export const flat = PI / 2

// tip: the sideways pull in m/s² that lifts the inner wheels, see rides.js.
export const middle = (tip, half) => (half * G) / tip
// The change of the roll rate for one car on its outer wheels. pull: to the right.
export function toppling(roll, pull, tip, half) {
  const s = sign(roll) || -sign(pull), a = abs(roll), up = middle(tip, half)
  // Seen from the outer tyre: how high the weight is, and how far inside.
  const high = half * sin(a) + up * cos(a), inside = half * cos(a) - up * sin(a)
  return (s * (-s * pull * high - G * inside)) / (half * half + up * up + inertia)
}
// Slowly it slides rather than tips, so that nobody falls over while turning in a yard.
export const bite = (speed) => 0.78 + 0.22 * max(0, min(1, (abs(speed) - 14) / 13))

// Starts, continues or ends the state. unloaded: 1 when the left wheels carry nothing,
// -1 for the right ones. Returns the blow of landing on the side, or null while on four wheels.
export function tip(car, { yaw, h, speed, unloaded, floor, slope, half }) {
  const { body: b, pos: p, group: { rotation: r }, ride } = car
  const pull = (b.pull || 0) * bite(speed)
  if (!b.tip) {
    const pushed = abs(pull) > ride.tip && b.load > 0.5
    if (!(unloaded && unloaded === sign(r.z) && abs(r.z) > 0.075) && !pushed) return null
    if (pushed && r.z * pull > 0) return null
    b.tip = pushed ? -sign(pull) : unloaded
  }
  const s = b.tip, was = r.z
  let blow = 0
  if (b.righting) {
    b.rollRate = -s * 1.5
    if (abs(r.z) < 0.5) b.righting = false
  } else b.rollRate += toppling(r.z || s * 1e-3, pull, ride.tip, half) * h
  r.z += b.rollRate * h
  if (r.z * s >= flat) {
    r.z = s * flat
    if (!b.over) {
      blow = abs(b.rollRate) * 1.5
      b.fell = true
    }
    b.over = s
    b.rollRate = 0
  } else if (r.z * s < 1.2) b.over = 0
  if (r.z * s < 0.035 && b.rollRate * s <= 0) {
    // Down on four wheels again, the springs take the rest.
    b.tip = b.over = 0
    b.rollRate *= 0.35
    return blow
  }
  // The outer tyres stay where they are, so the middle of the car moves over them.
  const a = abs(r.z), wide = half + 0.14 * max(0, min(1, (a - 1) / 0.5)), aside = half * (cos(abs(was)) - cos(a)) * s
  p.x += cos(yaw) * aside
  p.z += sin(yaw) * aside
  p.y += (floor + wide * sin(a) - p.y) * (1 - exp(-26 * h))
  r.x += (slope - r.x) * (1 - exp(-9 * h))
  b.vertical = b.pitchRate = 0
  b.hang = 0
  b.clearance = 0
  // On its side it has no tyres on the road.
  b.load = a > 0.95 ? 0 : 1
  return blow
}

// Lying still, holding the wheel to either side for half a second rocks it back.
export function rescue(b, steer, speed, h) {
  if (!b.over || b.righting) return
  b.rocking = speed < 1.5 && abs(steer) > 0.5 ? (b.rocking || 0) + h : 0
  if (b.rocking > 0.5) (b.righting = true), (b.rocking = 0)
}
