// How a dog drinks at a pulpulak: in Yerevan they stand up on their hind legs, put both
// forepaws on the rim and lick the jet. The rims differ and so do the dogs, so the posture
// is found for each pair: the paws go where the stone is, then the back and the neck are
// tried until the mouth is at the water.
import { at, bones, clamp, ease, mix, numbers, posture } from './animalPose.js'
import { fourLegs } from './animalRig.js'

const { sin, hypot, PI, abs } = Math
const J = fourLegs.at

// The tip of the muzzle, a little in front of the jaw. mouth: how far, in shares of the height.
function muzzle(s, reach, out) {
  const q = s.turn[J.head], j = s.place[J.jaw], z = reach * s.high, y = -0.02 * s.high
  out[0] = j[0] + q[1] * y + q[2] * z
  out[1] = j[1] + q[4] * y + q[5] * z
  out[2] = j[2] + q[7] * y + q[8] * z
  return out
}
const tip = [0, 0, 0]

// s: skeleton, size: of this dog. The rest in metres, seen from the middle of the standing
// dog: edge = how far in front the stone begins at its rim, water = how far its jet is,
// rim and high = how high rim and jet are above the paws. Null when the dog is too small.
export function reaching(s, size, { edge, water, rim, high }, mouth = 0.26) {
  const h = s.high, unit = size * h
  if (rim > unit * 2.3 || rim < unit * 0.9) return null
  const front = s.legs.find((l) => l.key === 'FL'), hind = s.legs.find((l) => l.key === 'HL')
  const paw = (Math.min(edge + 0.06, water - 0.05) / size - front.ground[2]) / h, up = rim / size / h
  const y = high / size, z = water / size
  let best = null, least = Infinity
  const p = new Float32Array(numbers)
  const base = posture({ front: -0.06, xF: 0.02, tipF: 0.1, tipH: 0.12, outH: 0.06, xH: 0.04, yF: up, zF: paw })
  const attempt = (foot, pitch, neck, head, arch) => {
    p.set(base)
    const step = (edge / size - foot * h - hind.ground[2]) / h
    p[at.zHL] = p[at.zHR] = step
    // The hips stand over the hind paws, the legs nearly straight.
    p[at.z] = step - 0.02
    p[at.y] = -0.015 - 0.05 * sin(-pitch)
    p[at.pitch] = pitch
    p[at.arch] = arch
    // The tail hangs down behind, however steep the back is.
    p[at.tail] = -pitch * 0.92
    p[at.neck] = neck
    p[at.head] = head
    bones(s, p)
    muzzle(s, mouth, tip)
    const a = s.place[J.armL], b = s.place[J.pawL], reach = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (front.upper + front.lower)
    const nose = s.turn[J.head][5] // up or down, as a sine: the head looks a little down
    let bad = hypot(tip[1] - y, tip[2] - z) / h
    bad += Math.max(0, reach - 0.93) * 4 + Math.max(0, 0.5 - reach) * 0.5
    bad += Math.max(0, abs(nose + 0.3) - 0.45) * 0.35 + abs(neck - 0.35) * 0.03 + abs(foot - 0.5) * 0.12 + abs(pitch + 1.05) * 0.05
    // The breast stays outside the stone.
    bad += Math.max(0, s.place[J.chest][2] + 0.16 * h - edge / size) * 2
    if (bad < least) (least = bad), (best = { foot, pitch, neck, head, arch })
  }
  for (const foot of [0.35, 0.5, 0.65])
    for (let pitch = -0.6; pitch > -1.42; pitch -= 0.16)
      for (let neck = -0.3; neck < 1.3; neck += 0.32) for (const head of [-0.2, 0.25, 0.7]) attempt(foot, pitch, neck, head, 0)
  // Around the best one once more, finer.
  for (const d of [0.08, 0.04, 0.02])
    for (let i = 0; i < 2; i++)
      for (const [name, step] of [['foot', d], ['pitch', d], ['neck', d * 2], ['head', d * 2], ['arch', d]])
        for (const way of [-1, 1]) {
          const q = { ...best, [name]: best[name] + way * step }
          if (abs(q.arch) < 0.3) attempt(q.foot, q.pitch, q.neck, q.head, q.arch)
        }
  if (least > 0.3) return null
  attempt(best.foot, best.pitch, best.neck, best.head, best.arch)
  const over = Float32Array.from(p)
  // On the way up: the paws come over the rim from above, the hind legs have made half the way.
  const rise = Float32Array.from(p)
  for (const k of ['z', 'zHL', 'zHR']) rise[at[k]] *= 0.45
  rise[at.pitch] *= 0.72
  rise[at.y] = -0.08
  rise[at.neck] = 0.1
  rise[at.head] = 0.35
  for (const k of ['L', 'R']) {
    rise[at['yF' + k]] = up * 0.86 + 0.1
    rise[at['zF' + k]] = (edge / size - 0.2 * h - front.ground[2]) / h
    rise[at['tipF' + k]] = 0.7
    rise[at['limpF' + k]] = 0.5
  }
  return { rise, over, off: least }
}

// On top of the mixing of two postures: hind paws do not slide, they step, one after the other.
export function stepping(p, me) {
  if (me.part >= 1 || !me.from || !me.to) return
  const k = ease(me.part)
  for (const [i, side] of [[0, 'L'], [1, 'R']]) {
    const z = at['zH' + side], a = me.from[z], b = me.to[z]
    if (abs(b - a) < 0.04) continue
    const t = clamp(me.part * 2 - i, 0, 1)
    p[z] += mix(a, b, ease(t)) - mix(a, b, k)
    p[at['yH' + side]] += 0.12 * sin(PI * t)
    p[at['tipH' + side]] += 0.5 * sin(PI * t)
  }
}
