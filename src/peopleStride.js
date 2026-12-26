// Steps that hold the ground. The standing foot travels back by exactly the
// distance the person covers and then rolls over the ball of the foot, with the
// toes left on the pavement. Lengths come from the figure's own joints.
const square = (x) => x * x
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => x * x * (3 - 2 * x)
const mix = (a, b, t) => a + t * (b - a)

// leg: { thigh, knee, ankle, toe } places of the left joints, floor: height of the sole
export function peopleStride(leg, { floor, hero = false, skirt = false, phase = 0 }) {
  const { thigh: H, knee: K, ankle: A, toe: B } = leg
  const uy = H[1] - K[1], uz = K[2] - H[2], ly = K[1] - A[1], lz = A[2] - K[2]
  const upper = Math.hypot(uy, uz), lower = Math.hypot(ly, lz)
  const thighBind = -Math.atan2(uz, uy), shinBind = -Math.atan2(lz, ly)
  const offset = A[2] - H[2], sole = A[1] - floor, lift = -H[1], wide = Math.abs(H[0])
  const ball = B[2] - A[2], heel = -0.067
  let motion = 1
  let cycle = phase % 1, contact, stride, run, weight, drop, sprint
  const roll = [0, 0]
  function advance(dt, speed, depth) {
    // A resident can stop instantly to talk. Hold the last step and settle into
    // the standing pose over a fraction of a second.
    if (!hero) {
      if (!speed && stride !== undefined) {
        motion = Math.max(0, motion - dt * 6)
        return cycle
      }
      motion = Math.min(1, motion + dt * 6)
    }
    const v = Math.abs(speed) / depth
    const length = skirt ? Math.min(1.15, v / (1 + 0.21 * v)) : v < 2 ? v / (0.71 + 0.195 * v) : Math.min(4.1, 2 / 1.1 + 0.285 * (v - 2))
    stride = length
    // The hero's W is a relaxed jog. The longer flight belongs to Shift.
    run = ease(clamp((v - 1.57) / 1.57))
    sprint = hero ? ease(clamp((v - 4) / 3.75)) : 0
    contact = mix(0.58, 0.25 - 0.045 * sprint, run)
    if (length > 0) {
      contact = Math.min(contact, (skirt ? 0.44 : 0.63 + run * 0.12) / length)
      // Walking backwards retraces the support phase, including the heel roll.
      cycle = (cycle + ((speed < 0 ? -dt : dt) * v) / length) % 1
      if (cycle < 0) cycle += 1
    }
    weight = ease(clamp(v / 1.14))
    // Mid-stance straightens the supporting leg at a walk. A runner sinks a little
    // onto the foot and then flies: the hips go up and down like a ball.
    const mid = square(Math.sin(Math.PI * 2 * (cycle - contact / 2)))
    const walkDrop = upper + lower - 0.005 - (skirt ? 0.018 : 0.03) * mid
    const half = cycle % 0.5, air = (half - contact) / (0.5 - contact)
    const runDrop = upper + lower - 0.024 +
      (half < contact ? -(0.03 + 0.012 * sprint) * Math.sin((Math.PI * half) / contact) : (0.034 + 0.008 * sprint) * 4 * air * (1 - air))
    drop = mix(upper + lower - 0.002, mix(walkDrop, runDrop, run), weight)
    return cycle
  }
  // toes may be left out
  function pose(side, thigh, knee, ankle, toes, hipYaw, blend) {
    const t = (cycle + side * 0.5) % 1, free = t > contact
    const u = free ? (t - contact) / (1 - contact) : t / contact
    // The heel leaves the ground long before the toes do. A walker keeps the
    // leg behind long and straight until then.
    const late = mix(skirt ? 0.6 : 0.74, 0.52, run)
    const off = hero ? mix(0.46, 0.5 + 0.12 * sprint, run) : skirt ? 0.26 : mix(0.44, 0.65, run)
    const strike = skirt ? 0.08 : mix(0.2, 0.09, run)
    const rock = free
      ? off * (1 - ease(clamp((u - 0.16) / 0.6))) - strike * ease(clamp((u - 0.6) / 0.4))
      : -strike * (1 - ease(clamp(u / 0.2))) + off * ease(clamp((u - late) / (1 - late)))
    const pitch = rock * weight
    // The leg that swings folds behind the runner and opens in front.
    const recovery = u < 0.5 ? 8 : 16
    const z = free
      ? stride * (contact * (ease(u) - 0.5) - ((1 - contact) * u * (1 - u) * (1 - 2 * u)) / (1 + recovery * run * u * (1 - u)))
      : stride * contact * (0.5 - u)
    const pivot = pitch < 0 ? heel : ball
    const sn = Math.sin(pitch), cs = Math.cos(pitch)
    const forward = offset - mix(hero ? 0.03 : 0.012, 0.1, run) * weight + z + sole * sn + pivot * (1 - cs)
    const reach = (forward + (side ? -1 : 1) * wide * Math.sin(hipYaw)) / Math.cos(hipYaw)
    // Heels come up behind a runner before the knee comes forward.
    const kick = free ? weight * square(Math.sin(Math.PI * u ** 0.7)) : 0
    const swing = free ? weight * square(Math.sin(Math.PI * u)) : 0
    const rise = (1 - run) * swing * (hero ? 0.05 : 0.034) + run * kick * (0.33 + 0.12 * sprint)
    let down = drop + sole * (1 - cs) - pivot * sn - rise
    // Leave a little knee flex so the joint cannot snap straight.
    const reserve = hero ? 0.004 : 0.002 + 0.004 * run
    const limit = Math.sqrt(Math.max(0, square(upper + lower - reserve) - reach * reach))
    const easeIn = mix(0.006 + 0.043 * swing, 0.012 + 0.03 * swing, run)
    if (down > limit - easeIn) down = limit - easeIn / (2 + (down - limit) / easeIn)
    const bend = Math.acos(Math.min(1, Math.max(-1, (down * down + reach * reach - upper * upper - lower * lower) / (2 * upper * lower))))
    const angle = Math.atan2(-reach, down) - Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend)) - thighBind
    const flex = bend + thighBind - shinBind
    thigh.rotation.x = mix(thigh.rotation.x, angle * motion, blend)
    knee.rotation.x = mix(knee.rotation.x, flex * motion, blend)
    ankle.rotation.x = mix(ankle.rotation.x, (pitch + run * kick * 0.95 - angle - flex) * motion, blend)
    // Toes stay flat while the heel rises.
    const lie = Math.max(0, pitch) * (free ? 1 - ease(clamp(u / 0.35)) : 1) * motion
    roll[side] = lie
    if (toes) toes.rotation.x = mix(toes.rotation.x, -lie * 0.92, blend)
  }
  // Leg shortening varies roughly with the square of the joint angle.
  const height = () => (motion === 1 ? drop : mix(upper + lower, drop, motion * motion)) + lift + sole
  return { advance, pose, height, upper, lower, sole, lift, get cycle() { return cycle }, get run() { return run ?? 0 } }
}
// Joints of a figure from src/peopleData.json.
export const legOf = (joints) => ({ thigh: joints.UpperLeg_L, knee: joints.LowerLeg_L, ankle: joints.Foot_L, toe: joints.Toes_L })
