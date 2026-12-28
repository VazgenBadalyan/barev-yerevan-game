// How the front and the rear tyres hold the road, each on their own. The two-axle
// model follows Marco Monster's "Car Physics for Games", the help for the driver is
// what arcade games add to it. Metres, seconds, radians. Right is positive.
const G = 9.81
const limit = (x, max) => Math.max(-max, Math.min(max, x))
const axle = 1.405
export const hold = 20.5
// The angle at which a tyre holds best. Beyond it the grip fades, but never far.
const best = 0.14
export const curve = (slip) => {
  const x = Math.abs(slip) / best
  return Math.sign(slip) * (x < 1 ? x * (1.5 - 0.5 * x * x) : 0.82 + 0.18 / (1 + (x - 1) ** 2 * 0.4))
}

// The most the front wheels turn. Full lock while parking, at speed only what the
// tyres can use: a held key asks for the tightest turn and does not plough on.
export const lock = (speed, grip = hold) =>
  Math.min(0.57, Math.atan((2 * axle * grip) / Math.max(1, speed * speed)) + best * 0.8)

// Turns and slides the car for one step. Returns the new sideways speed.
export function corner(body, forward, side, steer, push, handbrake, h, ride) {
  const speed = Math.abs(forward), way = forward < 0 ? -1 : 1
  const road = body.load * (1 - 0.8 * (body.skid || 0))
  const grip = hold * ride.hold
  // The weight goes forward under braking and back under power, with a small delay.
  const lean = limit(push * way, 17) * 0.0052 * ride.tall
  body.lean = (body.lean || 0) + (lean - (body.lean || 0)) * (1 - Math.exp(-9 * h))
  const front = 1 - body.lean
  // Hard acceleration takes some of the rear grip, the handbrake half of it.
  const rear = (1.06 * ride.tail + body.lean) * (handbrake ? 0.5 : 1 - 0.008 * Math.max(0, push * way - 8))
  const slide = speed > 2 ? Math.atan2(side, speed) : 0
  // Front wheels run after the slide by themselves, as on a real car. That is the
  // counter-steering a keyboard cannot do.
  const help = limit(slide * way, 0.6) * (handbrake ? 0.35 : 0.8)
  const wheel = limit(steer * lock(speed, grip) + (Math.abs(slide) > 0.05 ? help : help * Math.abs(slide) / 0.05), 0.75)
  body.wheel = wheel
  const u = Math.max(speed, 2)
  const f = -curve(Math.atan2(side + body.yawRate * axle, u) - wheel * way) * front * grip * road * 0.5
  const r = -curve(Math.atan2(side - body.yawRate * axle, u)) * rear * grip * road * 0.5
  // Past about 35 degrees the car resists turning further, so a slide seldom ends backwards.
  const far = Math.max(0, Math.abs(slide) - 0.6)
  const damp = far && slide * way * body.yawRate < 0 ? far * 14 : 0
  let yawRate = body.yawRate + ((f - r) / axle) * 1.15 * ride.turn * h
  yawRate *= Math.exp(-(0.5 * road + damp) * h)
  let next = side + (f + r) * h
  // While parking the wheels just roll where they point.
  const slow = Math.max(0, Math.min(1, (5 - speed) / 3))
  if (slow) {
    const rolling = body.yawRate + (forward * Math.tan(steer * 0.57) / (2 * axle) - body.yawRate) * (1 - Math.exp(-10 * ride.turn * road * h))
    yawRate += (rolling - yawRate) * slow
    next += (side * Math.exp(-14 * road * h) - next) * slow
  }
  body.yawRate = limit(yawRate, 2.6)
  // From 0 to 1, for the marks on the road, the sound and the camera.
  const loose = speed > 4 ? Math.max(0, Math.min(1, (Math.abs(Math.atan2(side - body.yawRate * axle, u)) - best) / 0.25)) * Math.min(1, body.load * 2) : 0
  body.slide = loose
  body.pull = (f + r) / (road || 1)
  return next
}
