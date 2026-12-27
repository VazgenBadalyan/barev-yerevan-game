// Joint angles through a jump, keyed on vertical speed so that the pose keeps
// moving for as long as the character is in the air, from any height. The rows
// run from takeoff (1), over the top (0), to touchdown (-1). Angles are in
// radians. A negative thigh or shoulder reaches forwards. The foot pitch is
// measured against the ground, positive with the toes pointing down.

// He rises 1.2 m: lower than a superman, high enough for the roof of a saloon,
// because a step up onto a car forgives another 32 cm. The pull is a little above
// 9.81 so that it feels brisk.
export const pull = 12
export const push = Math.sqrt(2 * pull * 1.2)
// Landing faster than this can be heard. A small step down cannot.
export const thud = 4.8
// Both legs push off together, tuck, and reach for the ground.
const legs = [
  { thigh: [0.12, -0.5, -0.98, -0.72, -0.3], knee: [0.06, 0.75, 1.42, 1, 0.38], foot: [0.95, 0.8, 0.5, 0.15, -0.04] },
  { thigh: [0.12, -0.3, -0.7, -0.5, -0.22], knee: [0.06, 0.7, 1.3, 0.88, 0.32], foot: [0.95, 0.85, 0.6, 0.2, -0.02] },
]
const arms = [
  { lift: [-1.7, -1.85, -0.75, -0.35, -0.3], out: [0.14, 0.42, 0.88, 0.98, 0.5], elbow: [-0.6, -0.5, -0.7, -0.65, -0.8] },
  { lift: [-1.6, -1.65, -0.55, -0.2, -0.2], out: [0.14, 0.46, 0.94, 1.04, 0.54], elbow: [-0.65, -0.55, -0.65, -0.6, -0.75] },
]
// Cubic through the rows. Even spacing keeps the joint speeds continuous.
function at(list, s) {
  const x = (Math.min(1, Math.max(-1, s)) - 1) * -2,
    i = Math.min(3, Math.floor(x)),
    t = x - i
  const b = list[i], c = list[i + 1],
    a = list[i - 1] ?? 2 * b - c, d = list[i + 2] ?? 2 * c - b
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

export const jumpLeg = (s, trailing) => {
  const part = trailing ? 1 : 0
  return ['thigh', 'knee', 'foot'].map((key) => at(legs[part][key], s))
}
export const jumpArm = (s, trailing) => {
  const part = trailing ? 1 : 0
  return ['lift', 'out', 'elbow'].map((key) => at(arms[part][key], s))
}
export const jumpLean = (s) => at([0.02, 0.12, 0.24, 0.22, 0.18], s)
// A running jump is one long stride in the air. This is the part of the sprint
// between pushing off one foot and touching down on the other.
export const leapPhase = (s, lead) => lead * 0.5 - 0.115 * (1 + Math.min(1, Math.max(-1, s)))

// Follows one jump from takeoff until the knees have absorbed the landing.
// `clearance` is 0 on the ground and 1 from half a metre up.
export function jumpArc() {
  const arc = { flying: false, landed: false, weight: 0, arms: 0, leap: 0, lead: 0, s: 1, fall: 0, sink: 0, tuck: 0 }
  let last, hit = 9, force = 0
  arc.step = (dt, y, clearance, speed, cycle) => {
    const v = dt > 0 && last !== undefined ? (y - last) / dt : 0
    last = y
    const stride = Math.min(1, Math.max(0, (speed - 1.1) / 2.4))
    arc.landed = false
    arc.tuck = arc.tuck < 0.002 ? 0 : arc.tuck * Math.exp(-9 * dt)
    if (clearance > 0) {
      if (!arc.flying) {
        arc.flying = true
        arc.leap = stride
        // The leg already coming through leads. The planted one pushes off.
        arc.lead = cycle < 0.5 ? 1 : 0
        arc.s = 1
      }
      arc.leap += (stride - arc.leap) * (1 - Math.exp(-2.5 * dt))
      // Teleports are not falls.
      if (Math.abs(v) < 40) {
        arc.fall = Math.max(0, -v)
        const s = Math.min(1, Math.max(-1, v / (push - 0.2)))
        // Reach for a roof or a step that arrives early in the fall.
        arc.s = v < 0 ? s * clearance - (1 - clearance) : s
      }
    } else if (arc.flying) {
      arc.flying = false
      arc.landed = true
      force = Math.min(1, arc.fall / (push * 1.3))
      // A roof he only just reaches is under his feet at once, up to 32 cm higher. His
      // body does not jump up there: he lands with his knees pulled up, then stands up.
      const up = v * dt
      if (up > 0.05 && up < 0.4) arc.tuck = up
      hit = 0
    }
    const on = arc.flying ? 1 : 0
    arc.weight += (on - arc.weight) * (1 - Math.exp(-(on ? 17 : 22) * dt))
    if (arc.weight < 0.001) arc.weight = 0
    // The arms are heavy enough to lag. They swing into the jump and out of it.
    arc.arms += (arc.weight - arc.arms) * (1 - Math.exp(-(on ? 13 : 16) * dt))
    if (arc.arms < 0.001) arc.arms = 0
    // Go down quickly, come up slowly. A runner carries on over the knee.
    const x = hit / (arc.leap > 0.5 ? 0.085 : 0.12)
    arc.sink = arc.flying || x > 9 ? 0 : force * x * Math.exp(1 - x)
    hit += dt
    return arc
  }
  return arc
}
