import { Clay, add, apply, cross, joined, mix, turned, unit } from './sightcentreClay.js'
import { zodiac } from './sightcentreZodiac.js'

// The people on the monuments, in metres of a grown person, looking along +z.
// Their left hand is on the side of +x. Every figure is a pose, a dress and a
// head; monuments scale it up. "fine" kneads with small cells for a visitor
// close by, the coarse one is for the view across the square.
const both = [1, -1]
// Creases of cloth: sharp valleys between round ridges.
const crease = (t) => 2 * Math.abs(Math.sin(t)) ** 0.7 - 1.1
const wave = (x, y, z) => crease(x * 19 + 1.9 * Math.sin(y * 13 + z * 7) + z * 8) * 0.55 + crease(y * 24 + 1.8 * Math.sin(z * 17 - x * 11)) * 0.45

function head({ c, turn = [0, 0, 0], size = 1.13, hair = 'short', beard = '', moustache = 0, lift = 0.012, brow = 1, nose = 1, cap = null }, cell) {
  const clay = new Clay([-0.15, -0.24, -0.17], [0.15, 0.2, 0.17], cell)
  clay.egg([0, 0.03, -0.014], [0.079, 0.097, 0.095], { k: 0.01 })
  clay.egg([0, -0.028, 0.02], [0.066, 0.086, 0.071], { k: 0.03 })
  clay.egg([0, -0.078, 0.026], [0.052, 0.034, 0.049], { k: 0.03 })
  clay.egg([0, -0.106, 0.057], [0.02, 0.015, 0.018], { k: 0.022 })
  clay.limb([0, -0.06, -0.03], [0, -0.23, -0.035], 0.058, 0.064, { k: 0.03 })
  for (const s of both) {
    clay.egg([s * 0.043, -0.022, 0.052], [0.022, 0.017, 0.02], { k: 0.028 })
    clay.limb([s * 0.012, 0.024, 0.086], [s * 0.05, 0.02, 0.062], 0.0105 * brow, 0.009 * brow, { k: 0.018 })
    clay.egg([s * 0.031, 0.002, 0.092], [0.018, 0.011, 0.013], { k: 0.014, cut: true })
    clay.egg([s * 0.031, 0.001, 0.0715], [0.0135, 0.0105, 0.0115], { k: 0.004 })
    clay.limb([s * 0.019, 0.0085, 0.084], [s * 0.044, 0.006, 0.074], 0.0045, 0.0035, { k: 0.005 })
    clay.egg([s * 0.078, -0.006, -0.008], [0.011, 0.033, 0.019], { k: 0.008, turn: [0.15, s * 0.35, 0] })
    clay.egg([s * 0.0125, -0.038, 0.098], [0.0085, 0.0075, 0.01], { k: 0.008 })
  }
  clay.limb([0, 0.022, 0.085], [0, -0.03, 0.107 + 0.006 * nose], 0.0085, 0.012, { k: 0.014 })
  clay.egg([0, -0.034, 0.107 + 0.006 * nose], [0.013, 0.011, 0.012], { k: 0.008 })
  clay.egg([0, -0.067, 0.082], [0.025, 0.012, 0.013], { k: 0.012 })
  clay.limb([-0.022, -0.067, 0.097], [0.022, -0.067, 0.097], 0.0028, 0.0028, { k: 0.006, cut: true })
  const strands = (amount, across = 62) => (x, y, z) => amount * Math.sin(Math.atan2(x, 0.03 + Math.abs(y - 0.02)) * 9 + 3 * Math.sin(z * across + y * 25)) 
  if (hair !== 'bald') {
    const long = hair === 'long', thick = hair === 'waves' ? 0.021 : long ? 0.018 : 0.011
    const line = (x, y, z) => {
      const front = Math.min(1, Math.max(0, (z + 0.018) / 0.052))
      const low = long ? -0.17 : -0.062
      return low + (0.07 + (hair === 'receding' ? 0.02 : 0) - low) * front - (hair === 'receding' ? 0.3 : 0.12) * Math.abs(x) * front
    }
    const r = [0.079 + thick, 0.097 + thick, 0.095 + thick]
    clay.press([-0.12, -0.2, -0.14], [0.12, 0.16, 0.12], (x, y, z) => {
      const p = [x, y - 0.03, z + 0.016]
      if (long && p[1] < 0) p[1] *= 0.5
      const a = Math.hypot(p[0] / r[0], p[1] / r[1], p[2] / r[2])
      // Locks run from the parting to the back of the head.
      const locks = Math.sin(x * 118 + 2.6 * Math.sin(z * 30 + y * 18)) * 0.6 + Math.sin(x * 61 - z * 44 + y * 30) * 0.5
      const edge = line(x, y, z) - y
      // Thin at the hairline, full above it.
      const egg = (a - 1) * 0.085 - 0.0062 * locks * (thick / 0.014) + 0.009 * Math.exp(edge * 90)
      return Math.max(egg, edge)
    }, { k: 0.004 })
    clay.tint((x, y, z) => {
      if (line(x, y, z) - y > 0.002 || Math.abs(x) > 0.076 && y < 0.03 && z > -0.03) return 1
      return 0.7 + 0.16 * Math.sin(x * 118 + 2.6 * Math.sin(z * 30 + y * 18))
    })
    if (hair === 'waves') clay.chain([[-0.05, 0.095, 0.055, 0.02], [0.01, 0.118, 0.06, 0.026], [0.055, 0.09, 0.05, 0.018]], { k: 0.02 })
  }
  if (beard === 'goatee') clay.limb([0, -0.095, 0.066], [0, -0.135, 0.07], 0.021, 0.009, { k: 0.012 })
  if (beard === 'point') clay.limb([0, -0.09, 0.055], [0, -0.165, 0.075], 0.036, 0.01, { k: 0.02 })
  if (beard === 'short' || beard === 'full') {
    for (const s of both) clay.limb([s * 0.064, -0.04, 0.012], [s * 0.026, -0.108, 0.056], 0.018, 0.026, { k: 0.02 })
    clay.egg([0, -0.112, 0.05], [0.038, 0.032, 0.032], { k: 0.02 })
  }
  if (beard === 'full') {
    clay.chain([[0, -0.1, 0.05, 0.045], [0, -0.17, 0.06, 0.04], [0, -0.235, 0.055, 0.018]], { k: 0.02 })
  }
  if (beard) clay.folds([-0.1, -0.24, 0], [0.1, -0.075, 0.13], (x, y) => 0.0032 * Math.sin(x * 260 + 3 * Math.sin(y * 60)))
  if (moustache) {
    const w = moustache
    for (const s of both) clay.chain([[0, -0.052, 0.101, 0.007], [s * 0.018 * w, -0.055, 0.096, 0.0098], [s * 0.034 * w, -0.066 - 0.004 * w, 0.082, 0.007], [s * 0.043 * w, -0.074, 0.07, 0.0035]], { k: 0.007 })
  }
  if (cap) cap(clay)
  // The sculptor's drill: pupils, brows and the line of the mouth.
  clay.tint((x, y, z) => {
    if (z < 0.05) return 1
    const ax = Math.abs(x)
    if (Math.hypot(ax - 0.0315, y - 0.001) < 0.0062) return 0.42
    if (y > 0.018 && y < 0.032 && ax > 0.01 && ax < 0.052 && !cap) return 0.74
    if (beard && y < -0.082) return 0.76 + 0.12 * Math.sin(x * 260)
    if (moustache && y < -0.044 && y > -0.064 && ax < 0.04) return 0.74
    return 1
  })
  const m = turned(turn), skin = clay.skin(0.022)
  const move = (list, shift) => {
    for (let i = 0; i < list.length; i += 3) {
      const p = apply(m, list.slice(i, i + 3))
      for (let j = 0; j < 3; j++) list[i + j] = shift ? p[j] * size + c[j] : p[j]
    }
  }
  move(skin.position, true)
  move(skin.normal, false)
  return skin
}

// A hand at the wrist: "way" is where the fingers point, "palm" where the palm
// looks, curl 0 is flat and 1 a fist.
function hand({ wrist, way, palm, curl = 0.35, side = 1, spread = 0.12 }, cell) {
  const u = unit(way), n = unit(add(palm, u, -(palm[0] * u[0] + palm[1] * u[1] + palm[2] * u[2]))), w = cross(n, u)
  const at = (a, b, c) => [0, 1, 2].map((i) => wrist[i] + u[i] * a + w[i] * b + n[i] * c)
  const clay = new Clay(add(wrist, [-0.22, -0.22, -0.22]), add(wrist, [0.22, 0.22, 0.22]), cell)
  clay.limb(at(-0.05, 0, 0), at(0.02, 0, 0), 0.026, 0.027, { k: 0.01, wide: 1.25, side: w })
  clay.limb(at(0.03, 0, 0), at(0.082, 0, 0), 0.022, 0.018, { k: 0.02, wide: 1.95, side: w })
  for (let i = 0; i < 4; i++) {
    const b = (i - 1.5) * 0.021, long = [0.9, 1, 0.95, 0.76][side > 0 ? i : 3 - i] * 0.036
    let p = at(0.086, b, 0), a = 0.14 + curl * 0.6
    for (let k = 0; k < 3; k++) {
      const len = long * [1.15, 0.85, 0.65][k]
      const next = [0, 1, 2].map((j) => p[j] + (u[j] * Math.cos(a) + n[j] * Math.sin(a) + w[j] * b * spread * 12) * len)
      clay.limb(p, next, 0.0108 - k * 0.0012, 0.0098 - k * 0.0014, { k: 0.007 })
      p = next
      a += 0.12 + curl * 1.15
    }
  }
  const t = -side
  clay.chain([[...at(0.02, t * 0.024, 0.006), 0.015], [...at(0.06, t * 0.052, 0.016 + curl * 0.012), 0.0125], [...at(0.094, t * (0.05 - curl * 0.018), 0.024 + curl * 0.02), 0.0095]], { k: 0.01 })
  return clay.skin(0.02)
}

export function person(o, fine = true, cell = fine ? 0.0215 : 0.044) {
  const { hip, chest, neck, head: face, arms, legs, dress = 'suit', extra, lean = [0, 0, 0] } = o
  const m = turned(lean), at = (x, y, z) => add(chest, apply(m, [x, y, z]))
  const pts = [hip, chest, neck, face.c, ...both.flatMap((s) => { const a = arms[s > 0 ? 'L' : 'R'], l = legs[s > 0 ? 'L' : 'R']; return [a.elbow, a.wrist, l.knee, l.foot] })].concat(o.reach || [])
  const min = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i])) - 0.26), max = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i])) + 0.26)
  min[1] = Math.max(min[1], (o.base ?? -9) - 0.04)
  const clay = new Clay(min, max, cell)
  clay.least = cell * 0.85
  const robe = dress === 'robe', loose = robe ? 0.022 : 0.012
  // Trunk.
  clay.egg(chest, [0.18 + loose, 0.215, 0.128 + loose], { turn: lean })
  clay.egg(mix(hip, chest, 0.42), [0.163 + loose, 0.18, 0.125 + loose], { k: 0.09, turn: lean })
  clay.egg(hip, [0.172 + loose, 0.12, 0.138 + loose], { k: 0.08 })
  const shoulder = (s) => (arms[s > 0 ? 'L' : 'R'].shoulder || at(s * 0.186, 0.122, -0.012))
  for (const s of both) {
    clay.limb(add(neck, [0, 0.005, -0.012]), shoulder(s), 0.05, 0.072, { k: 0.05 })
  }
  clay.limb(add(neck, [0, -0.05, -0.01]), mix(neck, face.c, 0.62), 0.066, 0.056, { k: 0.03 })
  // The collar stands a little away from the neck and is higher behind.
  if (!robe) clay.chain([[...add(neck, [-0.045, 0.03, 0.045]), 0.018], [...add(neck, [-0.072, 0.05, -0.012]), 0.022], [...add(neck, [0, 0.062, -0.066]), 0.024], [...add(neck, [0.072, 0.05, -0.012]), 0.022], [...add(neck, [0.045, 0.03, 0.045]), 0.018]], { k: 0.012 })
  const hands = []
  for (const s of both) {
    const a = arms[s > 0 ? 'L' : 'R'], sh = shoulder(s)
    const wide = robe ? 1.35 : 1
    clay.limb(sh, a.elbow, 0.074 * wide, 0.061 * wide, { k: 0.04 })
    if (a.slim) clay.limb(a.elbow, a.wrist, 0.056, 0.036, { k: 0.02 })
    else clay.limb(a.elbow, a.wrist, 0.061 * wide, (robe ? 0.066 : 0.046) * (a.bare ? 0.75 : 1), { k: 0.03 })
    if (!robe && !a.bare) clay.limb(mix(a.elbow, a.wrist, 0.93), a.wrist, 0.052, 0.054, { k: 0.006 })
    if (a.way) hands.push({ side: s, ...a })
  }
  for (const s of both) {
    const l = legs[s > 0 ? 'L' : 'R'], root = add(hip, [s * 0.088, -0.03, 0.01])
    const boot = l.boot
    clay.limb(root, l.knee, 0.1, 0.076, { k: 0.05 })
    clay.limb(l.knee, add(l.foot, [0, boot ? 0.07 : 0.1, -0.005]), boot ? 0.066 : 0.074, boot ? 0.052 : 0.072, { k: 0.03 })
    // The hem of the trousers breaks on the shoe.
    if (!boot && !robe) clay.limb(add(l.foot, [0, 0.13, 0]), add(l.foot, [0, 0.075, 0.012]), 0.07, 0.079, { k: 0.01 })
    if (boot) clay.limb(mix(l.knee, l.foot, 0.16), mix(l.knee, l.foot, 0.26), 0.078, 0.07, { k: 0.012 })
    const way = unit(l.toe || [s * 0.18, 0, 1]), toe = add(l.foot, way, 0.17), heel = add(l.foot, way, -0.05)
    clay.chain([[...add(heel, [0, 0.045, 0]), 0.043], [...add(l.foot, add([0, 0.056, 0], way, 0.05)), 0.054], [...add(toe, [0, 0.04, 0]), 0.045]], { k: 0.008 })
  }
  if (dress === 'suit') {
    const seated = legs.L.knee[2] - hip[2] > 0.25
    for (const s of both) {
      if (seated) clay.chain([[...add(hip, [s * 0.13, 0.13, 0.1]), 0.05], [...add(hip, [s * 0.185, 0.07, 0.2]), 0.04], [...add(hip, [s * 0.2, 0.01, 0.27]), 0.026]], { k: 0.014, wide: 1.9, side: [0.3 * s, 0.8, 0] })
      else clay.chain([[...add(hip, [s * 0.085, 0.13, 0.055]), 0.11], [...add(hip, [s * 0.1, -0.02, 0.04]), 0.118], [...add(hip, [s * 0.112, -0.14, 0.03]), 0.116]], { k: 0.012 })
    }
  }
  if (extra) extra(clay, { at, shoulder })
  // Cloth hangs in folds, more where it is bent and less over the chest.
  if (fine) {
    const top = neck[1] - 0.02
    clay.folds(min, [max[0], top, max[2]], (x, y, z) => {
      let near = 9
      for (const s of both) {
        const a = arms[s > 0 ? 'L' : 'R'], l = legs[s > 0 ? 'L' : 'R']
        for (const q of [a.elbow, l.knee, add(hip, [s * 0.12, 0, 0.06])]) near = Math.min(near, Math.hypot(x - q[0], y - q[1], z - q[2]))
      }
      const amount = (y > chest[1] - 0.05 && Math.abs(x - chest[0]) < 0.15 ? 0.003 : 0.0085) + 0.013 * Math.exp(-near * near * 40)
      if (robe && Math.abs(x) > 0.4) return 0
      return amount * (robe ? 1.2 : 1) * wave(x * 0.55, y * 0.75 + near * 0.9, z * 0.55)
    })
    for (const s of both) {
      const l = legs[s > 0 ? 'L' : 'R']
      if (robe || l.boot) continue
      const lo = [0, 1, 2].map((i) => Math.min(l.knee[i], l.foot[i]) - 0.11), hi = [0, 1, 2].map((i) => Math.max(l.knee[i], l.foot[i]) + 0.11)
      clay.folds([lo[0], l.foot[1] + 0.07, lo[2]], hi, (x, y, z) => {
        const t = Math.min(1, Math.max(0, (l.knee[1] - y) / (l.knee[1] - l.foot[1] - 0.08))), c = mix(l.knee, l.foot, t)
        const a = Math.atan2(x - c[0], z - c[2])
        return 0.011 * Math.exp(-a * a * 30) + 0.0085 * t * crease(y * 26 + a * 1.3 * s) + 0.007 * (1 - t) * crease(a * 2.6 + y * 9)
      })
    }
    if (dress !== 'robe') lapels(clay, at)
  }
  if (o.last) o.last(clay)
  if (o.base !== undefined) clay.over(min, [max[0], o.base, max[2]], (x, y, z, v) => Math.max(v, o.base - y))
  const skins = [clay.skin(cell * 3.4), head(face, fine ? cell * 0.45 : 0.021)]
  for (const h of hands) skins.push(hand(h, fine ? cell * 0.43 : 0.02))
  return joined(skins)
}
// Finds the cloth in front of a point of the chest and works on it there.
function lapels(clay, at) {
  const front = (x, y) => {
    for (let z = 0.3; z > 0; z -= 0.006) {
      const p = at(x, y, z)
      if (clay.value(...p) < 0) return p
    }
    return at(x, y, 0.13)
  }
  for (const s of both) {
    const line = [[0.052, 0.17], [0.075, 0.11], [0.05, 0], [0.012, -0.11]].map(([x, y]) => front(s * x, y))
    for (let i = 1; i < 4; i++) clay.limb(line[i - 1], line[i], 0.024, 0.019, { k: 0.005 })
    const inner = [[0.034, 0.165], [0.042, 0.1], [0.026, 0.01], [0.004, -0.1]].map(([x, y]) => front(s * x, y))
    for (let i = 1; i < 4; i++) clay.limb(add(inner[i - 1], [0, 0, 0.012]), add(inner[i], [0, 0, 0.012]), 0.019, 0.014, { k: 0.005, cut: true })
    clay.limb(front(s * 0.02, -0.12), front(s * 0.035, -0.3), 0.006, 0.006, { k: 0.006, cut: true })
  }
  // The knot of the tie.
  const knot = front(0, 0.15)
  clay.egg(add(knot, [0, 0, 0.012]), [0.019, 0.015, 0.012], { k: 0.006 })
  for (const s of both) clay.egg(add(knot, [s * 0.03, -0.008, 0.008]), [0.022, 0.014, 0.009], { k: 0.006, turn: [0, 0, s * -0.35] })
}

// ---- The monuments ---------------------------------------------------------
// Hovhannes Tumanyan by Ara Sargsyan, 1957: he sits upright, a booklet on his
// knees, the coat over his left shoulder, the right foot a little in front.
export const tumanyan = {
  hip: [0, 0.5, 0], chest: [0, 0.86, 0.02], neck: [0, 1.055, 0.015], lean: [0.02, 0, 0], base: 0,
  head: { c: [0.0, 1.225, 0.045], turn: [0.04, -0.14, 0], hair: 'receding', beard: 'goatee', moustache: 1.05 },
  arms: {
    R: { elbow: [-0.31, 0.76, 0.05], wrist: [-0.13, 0.66, 0.27], way: [0.72, -0.18, 0.42], palm: [0.25, -1, 0.1], curl: 0.45 },
    L: { elbow: [0.31, 0.76, 0.06], wrist: [0.14, 0.66, 0.28], way: [-0.72, -0.16, 0.42], palm: [-0.25, -1, 0.1], curl: 0.45 },
  },
  legs: { R: { knee: [-0.15, 0.55, 0.42], foot: [-0.14, 0, 0.36], toe: [-0.2, 0, 1] }, L: { knee: [0.14, 0.55, 0.4], foot: [0.11, 0, 0.47], toe: [0.16, 0, 1] } },
  reach: [[0.42, 0, -0.2], [-0.4, 0, -0.25]],
  last: (clay) => {
    // The open booklet, a little bent.
    clay.slab([-0.07, 0.655, 0.39], [0.085, 0.009, 0.075], 0.006, { turn: [0.2, 0, 0.16], k: 0.008 })
    clay.slab([0.08, 0.655, 0.39], [0.085, 0.009, 0.075], 0.006, { turn: [0.2, 0, -0.16], k: 0.008 })
  },
  extra: (clay) => {
    // Seat, and the coat that falls over it to the ground on both sides.
    clay.slab([0, 0.22, -0.1], [0.25, 0.23, 0.2], 0.03, { k: 0.05 })
    clay.limb([0.17, 1.02, -0.03], [0.27, 0.86, -0.02], 0.078, 0.082, { k: 0.02 })
    clay.chain([[0.26, 0.9, -0.03, 0.07], [0.33, 0.62, -0.04, 0.066], [0.33, 0.34, -0.05, 0.07], [0.36, 0.04, -0.07, 0.085]], { k: 0.05, wide: 2, side: [0, 0, 1] })
    clay.chain([[-0.2, 0.52, -0.04, 0.05], [-0.29, 0.3, 0, 0.06], [-0.33, 0.04, 0, 0.075]], { k: 0.05, wide: 2.4, side: [0, 0, 1] })
    clay.chain([[-0.21, 0.52, 0.12, 0.03], [-0.25, 0.3, 0.24, 0.03], [-0.25, 0.16, 0.27, 0.025]], { k: 0.03, wide: 1.8, side: [0, 0, 1] })
    clay.folds([-0.5, 0, -0.35], [0.5, 0.85, 0.3], (x, y, z) => (Math.abs(x) > 0.2 ? 0.011 * Math.sin(z * 58 + 2 * Math.sin(y * 7 + x * 5)) : 0))
  },
}

// Alexander Spendiaryan, the other half of the pair: a sheet of music on his
// knee, the head raised as if he listened. Pose of the arms is a free reading.
export const spendiaryan = {
  hip: [0, 0.5, 0], chest: [0, 0.86, 0.0], neck: [0, 1.055, -0.01], lean: [-0.05, 0, 0], base: 0,
  head: { c: [0.01, 1.225, 0.01], turn: [-0.08, 0.2, 0], hair: 'waves', beard: 'short', moustache: 1 },
  arms: {
    R: { elbow: [-0.33, 0.78, 0.02], wrist: [-0.24, 0.63, 0.27], way: [0.15, -0.25, 1], palm: [0.05, -1, -0.2], curl: 0.3 },
    L: { elbow: [0.32, 0.75, 0.06], wrist: [0.1, 0.7, 0.26], way: [-0.8, -0.05, 0.4], palm: [-0.2, -1, 0], curl: 0.5 },
  },
  legs: { R: { knee: [-0.15, 0.55, 0.41], foot: [-0.17, 0, 0.45], toe: [-0.22, 0, 1] }, L: { knee: [0.13, 0.56, 0.42], foot: [0.13, 0, 0.36], toe: [0.2, 0, 1] } },
  reach: [[0.4, 0, -0.25], [-0.42, 0, -0.25]],
  last: (clay) => clay.slab([0.06, 0.668, 0.36], [0.12, 0.008, 0.09], 0.006, { turn: [0.25, 0.2, -0.05], k: 0.008 }),
  extra: (clay) => {
    clay.slab([0, 0.22, -0.1], [0.25, 0.23, 0.2], 0.03, { k: 0.05 })
    for (const s of both) {
      clay.chain([[s * 0.2, 0.56, -0.04, 0.05], [s * 0.3, 0.3, -0.02, 0.062], [s * 0.34, 0.04, -0.04, 0.08]], { k: 0.05, wide: 2.5, side: [0, 0, 1] })
      clay.chain([[s * 0.2, 0.53, 0.14, 0.03], [s * 0.24, 0.32, 0.25, 0.032], [s * 0.25, 0.13, 0.28, 0.028]], { k: 0.03, wide: 1.8, side: [0, 0, 1] })
    }
    clay.folds([-0.5, 0, -0.35], [0.5, 0.6, 0.3], (x, y, z) => (Math.abs(x) > 0.2 ? 0.011 * Math.sin(z * 55 + 2 * Math.sin(y * 8 - x * 6)) : 0))
  },
}
// Aram Khachaturian by Yuri Petrosyan, 1999: heavy in his armchair, broad
// shoulders, thick waves of hair.
export const khachaturian = {
  hip: [0, 0.5, 0], chest: [0, 0.87, 0.02], neck: [0, 1.06, 0.025], lean: [0.06, 0, 0], base: 0,
  head: { c: [0, 1.225, 0.065], turn: [0.08, 0.12, 0], hair: 'waves', brow: 1.35, nose: 1.4, size: 1.17 },
  arms: {
    R: { elbow: [-0.38, 0.74, 0.06], wrist: [-0.3, 0.72, 0.32], way: [0.2, -0.1, 1], palm: [0.1, -1, 0], curl: 0.35 },
    L: { elbow: [0.38, 0.77, 0.08], wrist: [0.24, 0.82, 0.32], way: [-0.35, 0.3, 0.85], palm: [-0.5, -0.7, 0], curl: 0.4 },
  },
  legs: { R: { knee: [-0.18, 0.55, 0.42], foot: [-0.2, 0, 0.42], toe: [-0.25, 0, 1] }, L: { knee: [0.18, 0.55, 0.42], foot: [0.2, 0, 0.45], toe: [0.25, 0, 1] } },
  reach: [[0.5, 0, -0.3], [-0.5, 1.0, -0.3]],
  extra: (clay) => {
    clay.egg([0, 0.72, 0.04], [0.21, 0.2, 0.16], { k: 0.06 })
    clay.slab([0, 0.22, -0.06], [0.36, 0.23, 0.28], 0.04, { k: 0.03 })
    clay.slab([0, 0.66, -0.26], [0.34, 0.42, 0.06], 0.05, { turn: [-0.12, 0, 0], k: 0.03 })
    for (const s of both) {
      clay.slab([s * 0.36, 0.42, 0.02], [0.05, 0.24, 0.27], 0.04, { k: 0.02 })
      // The open jacket falls beside the knees.
      clay.chain([[s * 0.17, 0.62, 0.12, 0.05], [s * 0.26, 0.45, 0.24, 0.045], [s * 0.28, 0.27, 0.27, 0.035]], { k: 0.04, wide: 1.8, side: [0, 0, 1] })
    }
  },
}
// Martiros Saryan by Levon Tokmajyan, 1986, white marble: the old painter sits
// with palette and brushes. Hands and seat are a free reading.
export const saryanFigure = {
  stone: 0xe9e6de,
  hip: [0, 0.5, 0], chest: [0, 0.86, 0.02], neck: [0, 1.05, 0.03], lean: [0.08, 0, 0], base: 0,
  head: { c: [0, 1.215, 0.08], turn: [0.06, -0.16, 0], hair: 'receding', moustache: 0, brow: 1.2, nose: 1.2 },
  arms: {
    R: { elbow: [-0.33, 0.77, 0.08], wrist: [-0.17, 0.78, 0.33], way: [0.35, 0.15, 0.85], palm: [0.3, -0.9, 0.1], curl: 0.75 },
    L: { elbow: [0.32, 0.75, 0.06], wrist: [0.18, 0.7, 0.3], way: [-0.45, 0, 0.8], palm: [-0.1, 1, 0], curl: 0.35 },
  },
  legs: { R: { knee: [-0.15, 0.55, 0.42], foot: [-0.15, 0, 0.36], toe: [-0.2, 0, 1] }, L: { knee: [0.15, 0.55, 0.42], foot: [0.16, 0, 0.46], toe: [0.2, 0, 1] } },
  reach: [[0.45, 0, -0.25], [-0.45, 0, -0.25]],
  last: (clay) => {
    clay.egg([0.1, 0.725, 0.4], [0.16, 0.011, 0.105], { k: 0.006, turn: [0.12, 0.3, 0.05] })
    clay.limb([-0.12, 0.76, 0.4], [0.02, 0.98, 0.52], 0.008, 0.006, { k: 0.004 })
  },
  extra: (clay) => {
    clay.slab([0, 0.22, -0.08], [0.33, 0.24, 0.26], 0.04, { k: 0.05 })
    for (const s of both) clay.chain([[s * 0.2, 0.56, 0, 0.05], [s * 0.29, 0.32, 0.06, 0.06], [s * 0.3, 0.05, 0.08, 0.075]], { k: 0.05, wide: 2.4, side: [0, 0, 1] })
  },
}
// Jules Bastien-Lepage by Auguste Rodin, 1889, a cast given by France in 2011:
// the painter steps back from his canvas in riding boots and a short cape, the
// palette in his left hand, the brush lowered in the right.
export const bastien = {
  hip: [0, 0.94, 0], chest: [0.01, 1.3, -0.03], neck: [0.015, 1.5, -0.03], lean: [-0.07, 0.12, 0], base: 0,
  dress: 'tunic',
  head: { c: [0.02, 1.665, 0.0], turn: [0.16, -0.32, 0.04], hair: 'short', beard: 'point', moustache: 1.1 },
  arms: {
    R: { elbow: [-0.34, 1.22, -0.04], wrist: [-0.36, 1.02, 0.14], way: [0.05, -0.6, 0.7], palm: [0.6, -0.4, -0.3], curl: 0.8 },
    L: { elbow: [0.33, 1.2, 0.0], wrist: [0.18, 1.1, 0.24], way: [-0.6, 0.05, 0.6], palm: [-0.2, 0.9, 0], curl: 0.7 },
  },
  legs: {
    R: { knee: [-0.16, 0.5, 0.12], foot: [-0.23, 0, 0.2], toe: [-0.45, 0, 1], boot: true },
    L: { knee: [0.14, 0.5, -0.03], foot: [0.2, 0, -0.17], toe: [0.75, 0, 0.8], boot: true },
  },
  reach: [[0.42, 0, 0.35], [-0.42, 0, -0.28]],
  last: (clay) => {
    clay.egg([0.13, 1.13, 0.33], [0.17, 0.012, 0.12], { k: 0.006, turn: [0.45, 0.2, -0.1] })
    clay.limb([-0.35, 0.96, 0.2], [-0.24, 0.86, 0.42], 0.008, 0.006, { k: 0.004 })
    // The cape: an open bell from the shoulders to the hips, longer behind.
    clay.press([-0.38, 0.88, -0.3], [0.38, 1.52, 0.16], (x, y, z) => {
      const t = Math.min(1, Math.max(0, (1.52 - y) / 0.6)), r = 0.13 + 0.17 * t ** 0.7 + 0.016 * Math.sin(Math.atan2(x, z) * 11 + y * 5)
      const d = Math.hypot(x / 1.12, (z + 0.03) * 1.12) - r
      const front = 0.08 + 0.2 * t - Math.abs(x) * 0.9
      return Math.max(Math.abs(d + 0.014) - Math.max(0.014, clay.cell), 0.93 + 0.09 * Math.sin(x * 5) - y, y - 1.5, z > 0 ? front * 0.7 : -1)
    }, { k: 0.02 })
    clay.chain([[-0.09, 1.53, -0.03, 0.03], [0, 1.545, -0.11, 0.034], [0.11, 1.53, -0.03, 0.03]], { k: 0.02 })
    clay.slab([0, 0.02, 0.03], [0.4, 0.04, 0.33], 0.02, { k: 0.02 })
  },
}
// William Saroyan by David Yerevantsi, 2008: hands behind the coat lapels, the
// long coat closed, the great moustache.
export const saroyan = {
  hip: [0, 0.93, 0], chest: [0, 1.29, 0], neck: [0, 1.49, 0], base: 0,
  head: { c: [0, 1.655, 0.035], turn: [0.02, 0.18, 0], hair: 'waves', moustache: 1.5, brow: 1.25, nose: 1.2 },
  arms: {
    R: { elbow: [-0.31, 1.03, -0.03], wrist: [-0.27, 0.84, 0.12], way: [0.1, -1, 0.2], palm: [1, 0, 0.1], curl: 0.5 },
    L: { elbow: [0.32, 1.05, 0], wrist: [0.15, 1.12, 0.2], way: [-0.8, 0.25, 0.2], palm: [-0.2, 0, -1], curl: 0.55 },
  },
  legs: { R: { knee: [-0.1, 0.5, 0.03], foot: [-0.12, 0, 0], toe: [-0.25, 0, 1] }, L: { knee: [0.11, 0.5, 0.06], foot: [0.13, 0, 0.1], toe: [0.25, 0, 1] } },
  last: (clay) => longCoat(clay, 0.98, 0.3, 0.24, 0.32),
}
// Khachatur Abovyan by Suren Stepanyan, 1950: on a tall column, coat and book.
export const abovyanFigure = {
  hip: [0, 0.93, 0], chest: [0, 1.29, 0], neck: [0, 1.49, 0], lean: [0, 0.1, 0], base: 0,
  head: { c: [0, 1.655, 0.03], turn: [0, 0.22, 0], hair: 'waves', moustache: 0.9 },
  arms: {
    R: { elbow: [-0.32, 1.06, -0.02], wrist: [-0.17, 0.98, 0.2], way: [0.7, 0.05, 0.4], palm: [0.1, 0, -1], curl: 0.6 },
    L: { elbow: [0.33, 1.04, -0.04], wrist: [0.34, 0.8, 0.06], way: [0, -1, 0.15], palm: [-1, 0, 0], curl: 0.55 },
  },
  legs: { R: { knee: [-0.1, 0.5, 0.06], foot: [-0.13, 0, 0.1], toe: [-0.25, 0, 1] }, L: { knee: [0.11, 0.5, 0.0], foot: [0.13, 0, -0.04], toe: [0.35, 0, 1] } },
  last: (clay) => {
    longCoat(clay, 0.98, 0.31, 0.25, 0.3)
    clay.slab([0.0, 1.0, 0.235], [0.09, 0.12, 0.018], 0.006, { turn: [0, 0.15, 0.35], k: 0.006 })
  },
}
// A coat to the knees or lower, open a hand's breadth in front.
function longCoat(clay, top, wide, deep, hem) {
  clay.press([-wide - 0.05, hem, -deep - 0.05], [wide + 0.05, top, deep + 0.05], (x, y, z) => {
    const t = (top - y) / (top - hem), a = Math.atan2(x, z)
    const fold = 0.018 * t * Math.sin(a * 9 + 1.5 * Math.sin(y * 6)) + 0.006 * Math.sin(a * 23 + y * 11)
    const d = (Math.hypot(x / wide, z / deep) - (0.72 + 0.28 * t)) * 0.27 - fold
    const gap = z > 0 ? 0.012 + 0.07 * t - Math.abs(x) : -1
    return Math.max(Math.abs(d + 0.02) - Math.max(0.02, clay.cell * 0.8), hem - y, y - top, gap)
  }, { k: 0.02 })
}

// ---- The Matenadaran -------------------------------------------------------
// Mesrop Mashtots by Ghukas Chubaryan, 1962, all in the basalt of the terrace:
// hood and beard, a cape without a fold over the wide chest, the right hand
// raised, the left stretched towards the pupil.
const hood = (clay) => {
  clay.press([-0.13, -0.3, -0.16], [0.13, 0.17, 0.1], (x, y, z) => {
    const low = Math.max(0, -0.02 - y)
    const egg = (Math.hypot(x / (0.106 + low * 0.28), (y < 0.03 ? (y - 0.03) * 0.42 : y - 0.03) / 0.128, (z + 0.02) / (0.118 + low * 0.2)) - 1) * 0.1
    return Math.max(egg, z - 0.052 - 0.22 * Math.max(0, y - 0.06) + 0.12 * Math.abs(x) + low * 0.12)
  }, { k: 0.006 })
}
const rock = 0x888b8c
export const mashtotsFigure = {
  stone: rock,
  hip: [0, 0.5, 0], chest: [0, 0.85, 0.02], neck: [0, 1.06, 0.02], base: 0, dress: 'robe',
  head: { c: [0, 1.22, 0.045], turn: [0, 0, 0], size: 1.16, hair: 'bald', beard: 'full', moustache: 1.25, brow: 1.5, nose: 1.1, cap: hood },
  arms: {
    R: { elbow: [-0.43, 0.83, 0.08], wrist: [-0.485, 1.05, 0.15], way: [-0.04, 1, 0.1], palm: [0.15, 0, 1], curl: 0.08, slim: true },
    L: { elbow: [0.45, 0.83, 0.1], wrist: [0.69, 0.865, 0.18], way: [1, 0.06, 0.2], palm: [0, 0.75, 0.65], curl: 0.1, slim: true },
  },
  legs: { R: { knee: [-0.17, 0.57, 0.42], foot: [-0.12, 0, 0.42], toe: [0, 0, 1] }, L: { knee: [0.21, 0.52, 0.38], foot: [0.16, 0, 0.27], toe: [0.15, 0, 1] } },
  extra: (clay) => {
    clay.egg([0, 0.86, 0.02], [0.34, 0.245, 0.2], { k: 0.05 })
    clay.egg([0, 0.7, 0.06], [0.33, 0.13, 0.22], { k: 0.05 })
    // The cloth hangs between the knees and down to the feet.
    clay.limb([-0.17, 0.53, 0.38], [0.21, 0.48, 0.35], 0.09, 0.09, { k: 0.05 })
    clay.press([-0.32, 0, -0.2], [0.34, 0.6, 0.45], (x, y, z) => {
      const t = 1 - y / 0.56, side = Math.abs(x - 0.02) - 0.27 - 0.03 * t
      return Math.max(side, z - 0.42 + 0.03 * t + 0.014 * Math.sin(x * 26 + y * 7), -0.2 - z, y - 0.5, 0.025 - y)
    }, { k: 0.05 })
    // Wide sleeves fall from the elbows.
    for (const s of both) clay.chain([[s * 0.35, 0.9, 0.03, 0.1], [s * 0.42, 0.76, 0.05, 0.095], [s * 0.44, 0.6, 0.06, 0.08]], { k: 0.04, wide: 1.5, side: [0, 0, 1] })
    clay.folds([-0.6, 0.5, -0.2], [0.6, 0.85, 0.3], (x, y, z) => (Math.abs(x) > 0.34 ? 0.012 * Math.sin(z * 62 + x * 20) : 0))
    clay.folds([-0.3, 0.62, 0], [0.3, 0.8, 0.35], (x, y) => 0.012 * Math.exp(-((y - 0.72 - x * 0.12) ** 2) * 1600))
  },
}
// His pupil Koryun kneels upright, the hands folded over a long scroll.
export const koryun = {
  stone: rock,
  hip: [0, 0.47, 0], chest: [0, 0.83, 0.0], neck: [0, 1.04, 0.0], base: 0, dress: 'robe',
  head: { c: [0, 1.205, 0.03], turn: [-0.2, 0, 0], size: 1.12, hair: 'short', nose: 0.3 },
  arms: {
    R: { elbow: [-0.2, 0.68, 0.08], wrist: [-0.05, 0.78, 0.27], way: [0.15, 1, 0.12], palm: [1, 0, -0.1], curl: 0.12 },
    L: { elbow: [0.2, 0.68, 0.08], wrist: [0.05, 0.75, 0.28], way: [-0.5, 0.2, 0.8], palm: [-0.4, -1, 0], curl: 0.5 },
  },
  legs: { R: { knee: [-0.09, 0.09, 0.07], foot: [-0.1, 0.02, -0.34], toe: [-0.1, -0.1, -1] }, L: { knee: [0.09, 0.09, 0.07], foot: [0.1, 0.02, -0.34], toe: [0.1, -0.1, -1] } },
  reach: [[0, 0, -0.5]],
  last: (clay) => clay.slab([0, 0.38, 0.27], [0.034, 0.38, 0.018], 0.01, { k: 0.012 }),
  extra: (clay) => {
    clay.press([-0.24, 0, -0.24], [0.24, 0.6, 0.22], (x, y, z) => {
      const t = 1 - y / 0.6
      return (Math.hypot(x / (0.16 + 0.05 * t), (z + 0.02 * t) / (0.145 + 0.05 * t)) - 1) * 0.16
    }, { k: 0.05 })
  },
}
// The scholars on the upper terrace: long robes that fall like the flutes of a
// column, a book before the chest. Three of them, each cut twice.
const scholar = (cap, beard, book, turn) => ({
  stone: rock,
  hip: [0, 0.93, 0], chest: [0, 1.28, 0], neck: [0, 1.49, 0], base: 0, dress: 'robe',
  head: { c: [0, 1.655, 0.03], turn: [0.1, turn, 0], hair: cap ? 'bald' : 'long', beard, moustache: 1.1, cap: cap ? hood : null },
  arms: {
    R: { elbow: [-0.27, 1.04, 0.02], wrist: [-0.09, 1.08 + book * 0.06, 0.22], way: [0.6, 0.25, 0.3], palm: [0.4, 0, -1], curl: 0.4 },
    L: { elbow: [0.27, 1.02, 0.02], wrist: [0.12, 1.0 - book * 0.03, 0.22], way: [-0.8, 0.1, 0.2], palm: [0, 0.6, -0.8], curl: 0.45 },
  },
  legs: { R: { knee: [-0.09, 0.5, 0.02], foot: [-0.11, 0, 0.05] }, L: { knee: [0.09, 0.5, 0.02], foot: [0.11, 0, 0.05] } },
  extra: (clay) => {
    clay.press([-0.32, 0, -0.26], [0.32, 1.4, 0.28], (x, y, z) => {
      const t = Math.max(0, 1 - y / 1.4), a = Math.atan2(x, z)
      return Math.max(y - 1.32, (Math.hypot(x / (0.205 + 0.055 * t), z / (0.15 + 0.05 * t)) - 1) * 0.17) - 0.014 * Math.sin(a * 13 + turn * 4) * Math.min(1, t * 2.5)
    }, { k: 0.05 })
    for (const s of both) clay.chain([[s * 0.27, 1.06, 0.03, 0.075], [s * 0.25, 0.8, 0.08, 0.05]], { k: 0.04, wide: 1.4, side: [0, 0, 1] })
  },
  last: (clay) => clay.slab([0.01, 1.1 + book * 0.03, 0.27], [0.1, 0.13, 0.025], 0.008, { turn: [-0.25, 0, book * 0.2], k: 0.008 }),
})
export const scholars = [scholar(true, 'full', 0, -0.2), scholar(false, 'full', 1, 0.15), scholar(false, 'short', -0.6, 0.3)]

// Relief on the wall beside Mashtots: an eagle sits before a round shield, a
// sword stands behind them.
function eagle(fine) {
  const clay = new Clay([-1, -1.25, -0.2], [0.95, 1.55, 0.5], fine ? 0.036 : 0.075)
  clay.least = clay.cell * 0.8
  clay.egg([-0.36, -0.42, 0.03], [0.5, 0.52, 0.12], { k: 0.02 })
  clay.limb([-0.3, -0.7, 0.1], [-0.24, 1.25, 0.08], 0.085, 0.04, { k: 0.01, wide: 1.5 })
  clay.limb([-0.5, 0.02, 0.12], [-0.02, 0.05, 0.12], 0.05, 0.05, { k: 0.01 })
  // Body, the long folded wing, tail, neck and hooked beak.
  clay.limb([0.1, 0.3, 0.12], [0.36, -0.62, 0.1], 0.26, 0.24, { k: 0.05 })
  clay.limb([0.36, 0.22, 0.17], [0.66, -0.78, 0.12], 0.22, 0.09, { k: 0.03, wide: 1.5 })
  clay.limb([0.4, -0.7, 0.08], [0.48, -1.1, 0.06], 0.14, 0.1, { k: 0.03, wide: 1.5 })
  clay.limb([0.1, 0.36, 0.14], [0.08, 0.68, 0.15], 0.2, 0.125, { k: 0.05 })
  clay.egg([0.05, 0.74, 0.16], [0.15, 0.115, 0.12], { k: 0.03 })
  clay.chain([[-0.06, 0.75, 0.17, 0.065], [-0.17, 0.72, 0.18, 0.045], [-0.2, 0.65, 0.18, 0.018]], { k: 0.015 })
  clay.folds([0.12, -1.2, 0.02], [1, 0.3, 0.5], (x, y) => 0.024 * Math.abs(Math.sin((x + y * 0.3) * 17)))
  clay.folds([-0.9, -1, 0.02], [-0.4, 0.1, 0.4], (x, y) => 0.016 * Math.sin(Math.hypot(x + 0.36, y + 0.42) * 30))
  return clay.skin()
}
eagle.stone = rock

// What the game asks for by name: the pose, and how fine it is cut.
const cast = { tumanyan, spendiaryan, khachaturian, saryan: saryanFigure, bastien, saroyan, abovyan: abovyanFigure, mashtots: mashtotsFigure, koryun, scholar0: scholars[0], scholar1: scholars[1], scholar2: scholars[2], eagle, zodiac }
export const castNames = Object.keys(cast)
export const isStone = (name) => cast[name].stone || 0
export const knead = (name, fine) => typeof cast[name] === 'function' ? cast[name](fine) : person(cast[name], fine, name.startsWith('scholar') ? (fine ? 0.03 : 0.05) : undefined)
