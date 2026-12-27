// Foot targets are in the vertical plane of the rig. The stance foot travels
// back by exactly the distance the character covers, then rolls over the toe.
// Dimensions are the measured joint offsets from the two bind poses, in metres.
import { gaitStride } from './runMotion.js'

const square = x => x * x
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => x * x * (3 - 2 * x)
const mix = (a, b, t) => a + t * (b - a)

export function groundStride(player, sole, phase = 0, skirt = false) {
  const lift = player ? .079 : .073
  const upper = Math.hypot(player ? .404 : .412, player ? .009 : .006)
  const lower = Math.hypot(player ? .367 : .365, player ? .025 : .016)
  const thighBind = -Math.atan2(player ? .009 : .006, player ? .404 : .412)
  const shinBind = Math.atan2(player ? .025 : .016, player ? .367 : .365)
  const offset = player ? -.016 : -.01
  let motion = 1
  let cycle = phase % 1, contact, stride, run, weight, drop, sprint
  function advance(dt, speed, depth) {
    // A resident can stop instantly to talk. Hold the last step and
    // settle into the standing pose over a fraction of a second.
    if (!player) {
      if (!speed && stride !== undefined) {
        motion = Math.max(0, motion - dt * 6)
        return cycle
      }
      motion = Math.min(1, motion + dt * 6)
    }
    // The scan's depth scale varies even for residents of equal height.
    const v = Math.abs(speed) / depth
    // The hero shares his stride with the recorded gaits that take over from here.
    const length = player ? gaitStride(Math.abs(speed))
      : skirt ? Math.min(1.15, v / (1 + .21 * v))
      : v < 2 ? v / (.71 + .195 * v) : Math.min(4.1, 2 / 1.1 + .285 * (v - 2))
    stride = length
    run = ease(clamp((v - 1.57) / 1.57))
    sprint = player ? ease(clamp((v - 4) / 3.75)) : 0
    contact = mix(.56, player ? .31 - .05 * sprint : .26, run)
    if (length > 0) {
      contact = Math.min(contact, (skirt ? .44 : .66 + run * .12) / length)
      // Walking backwards retraces the support phase, including the heel roll.
      cycle = (cycle + (speed < 0 ? -dt : dt) * v / length) % 1
      if (cycle < 0) cycle += 1
    }
    // Mid-stance straightens the supporting leg at a walk. At speed it
    // absorbs the landing, then drives the hips up through the flight.
    weight = ease(clamp(v / 1.14))
    const mid = square(Math.sin(Math.PI * 2 * (cycle - contact / 2)))
    // Give pedestrians a straighter support leg and a lower heel
    // recovery than the hero's jog, especially at everyday speeds.
    const walkDrop = player
      ? upper + lower - .028 - .038 * mid
      : upper + lower - .009 - (skirt ? .018 : .044) * mid
    const runDrop = player
      ? upper + lower - (.080 + .017 * sprint) + (.045 + .031 * sprint) * mid
      : upper + lower - .136 + .092 * mid
    drop = mix(upper + lower - .002, mix(walkDrop, runDrop, run), weight)
    return cycle
  }
  function pose(side, thigh, knee, ankle, hipYaw, blend) {
    const t = (cycle + side * .5) % 1
    const free = t > contact
    const u = free ? (t - contact) / (1 - contact) : t / contact
    const roll = player ? mix(.31, .32 + .143 * sprint, run) : skirt ? .14 : mix(.19, .65, run)
    const rock = free
      ? roll * (1 - ease(clamp((u - .24) / .65))) - .09 * ease(clamp((u - .66) / .34))
      : -.09 * (1 - ease(clamp(u / .20))) + roll * ease(clamp((u - .66) / .34))
    const pitch = rock * weight
    // Cubic interpolation matches the contact velocity at both ends of
    // the swing. Keep heel and toe pivots fixed while the ankle rolls.
    const recovery = player ? 8 : 2.5
    const z = free
      ? stride * (contact * (ease(u) - .5) - (1 - contact) * u * (1 - u) * (1 - 2 * u) / (1 + recovery * run * u * (1 - u)))
      : stride * contact * (.5 - u)
    const pivot = pitch < 0 ? -.067 : player ? .239 : .215
    const sn = Math.sin(pitch), cs = Math.cos(pitch)
    const forward = offset - (player ? .048 + .025 * run : .008 + .029 * run) * weight + z + sole * sn + pivot * (1 - cs)
    const reach = (forward + (side ? -1 : 1) * .099 * Math.sin(hipYaw)) / Math.cos(hipYaw)
    const liftHeight = player
      ? .059 + run * (.037 + .091 * sprint + (.035 + .032 * sprint) * Math.cos(Math.PI * u))
      : .045 + (skirt ? 0 : run * (.242 + .111 * Math.cos(Math.PI * u)))
    const swing = free ? weight * square(Math.sin(Math.PI * u)) : 0
    let down = drop + sole * (1 - cs) - pivot * sn - swing * liftHeight
    // Leave a little knee flex through extension. Ease into the reach
    // limit so the joint cannot snap straight or bend backwards.
    const reserve = player ? .006 : .002 + .004 * run
    const limit = Math.sqrt(Math.max(0, square(upper + lower - reserve) - reach * reach))
    // The hero covers more ground between steps. In flight, soften
    // extension before the knee locks, tapering to zero at both contacts.
    const easeIn = player
      ? .017 + (free ? weight * (.118 + .069 * sprint) * 4 * u * (1 - u) : 0)
      : mix(.006 + .043 * swing, .017, run)
    if (down > limit - easeIn) down = limit - easeIn / (2 + (down - limit) / easeIn)
    const bend = Math.acos(Math.min(1, Math.max(-1,
      (down * down + reach * reach - upper * upper - lower * lower) / (2 * upper * lower))))
    const angle = Math.atan2(-reach, down) -
      Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend)) - thighBind
    const flex = bend + thighBind - shinBind
    thigh.rotation.x = mix(thigh.rotation.x, angle * motion, blend)
    knee.rotation.x = mix(knee.rotation.x, flex * motion, blend)
    ankle.rotation.x = mix(ankle.rotation.x, (pitch - angle - flex) * motion, blend)
  }
  // Leg shortening varies roughly with the square of the joint angle.
  function height() {
    return (motion === 1 ? drop : mix(.412 + .365, drop, motion * motion)) + lift + sole
  }
  // Touch down on this foot, so a leap runs straight on into the next step.
  function land(side) {
    cycle = side * .5
  }
  return { advance, pose, height, land }
}

