// Where each drinking fountain stands and what its stone takes up: for walking, for
// drinking (people, dogs, cats and birds) and for drawing. Nothing here draws.
import { ground } from './terrain.js'
import plan from './pulpulakPlan.json' with { type: 'json' }
import { sizes } from './pulpulakSizes.js'

const { sin, cos, PI, hypot, max, min, abs, atan2, sqrt, ceil } = Math
const known = new Map()
const luck = (n, k) => {
  const v = sin(n * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}
// How far it is from u, v to the outside of all these outlines, along du, dv. What lies
// behind a gap counts too, so nobody is ever put between two bowls.
function outside(list, u, v, du, dv) {
  let far = 0
  for (const q of list) {
    const a = u - q.x, b = v - q.z
    if (q.r) {
      const along = a * du + b * dv, root = along * along - a * a - b * b + q.r * q.r
      if (root > 0) far = max(far, sqrt(root) - along)
      continue
    }
    const s = 1 / (abs(du) < 1e-6 ? 1e-6 : du), t = 1 / (abs(dv) < 1e-6 ? 1e-6 : dv)
    const enter = max(-a * s - q.w * abs(s), -b * t - q.d * abs(t)), leave = min(-a * s + q.w * abs(s), -b * t + q.d * abs(t))
    if (leave > enter) far = max(far, leave)
  }
  return far
}
// Known ones and those made by tools stand straight, yard stones lean a little.
const upright = new Set(['seven', 'north', 'trays', 'sarkis', 'wall', 'kond', 'table', 'pillar on a step', 'column'])

export function fountainAt(tap) {
  let f = known.get(tap)
  if (f !== undefined) return f
  const [kind, degrees] = plan[tap.id] ?? []
  if (!kind) {
    known.set(tap, null)
    return null
  }
  const size = sizes[kind],
    { x, z } = tap,
    y = ground(x, z),
    turn = (degrees * PI) / 180,
    C = cos(turn),
    S = sin(turn)
  const seed = luck(x, z),
    tilt = upright.has(kind) ? 0 : 0.026
  const leanX = (luck(x, 3) - 0.5) * tilt * 2,
    leanZ = (luck(z, 5) - 0.5) * tilt * 2
  const world = (u, v) => ({ x: x + u * C + v * S, z: z + v * C - u * S })
  // A step of the ground beside it, the kerb say, is not a slope.
  const slope = (a, b) => {
    const s = (ground(x + a, z + b) - ground(x - a, z - b)) / (2 * hypot(a, b))
    return abs(s) < 0.2 ? s : 0
  }
  const all = [...size.foot, ...size.top]
  f = {
    tap, kind, size, x, y, z, turn, C, S,
    leanX, leanZ,
    shade: 0.88 + 0.22 * luck(x, 7),
    slopeX: slope(0.5, 0),
    slopeZ: slope(0, 0.5),
    half: [max(...all.map((q) => abs(q.x) + (q.r ?? q.w))), max(...all.map((q) => abs(q.z) + (q.r ?? q.d)))],
    // The mouth leans with its stone, or the water would start beside it.
    mouths: size.mouths.map(([u, v, h, rise, out = 0], i) => ({ ...world(u - h * leanZ, v + h * leanX), y: y + h + u * leanZ - v * leanX, rise: rise * (0.9 + 0.2 * luck(seed * 99, i)), out, seed: luck(seed * 77, i + 1) })),
  }
  // The same water for people and animals: made once, handed out again and again.
  const [px, pz, pr] = size.puddle, puddle = { ...world(px, pz), r: pr }
  const drinks = size.drink ? [size.drink] : size.mouths.map(([u, v, h, rise]) => [u, v, h + rise * 0.7])
  f.drinks = drinks.map(([u, v, water], i) => ({
    id: tap.id, ...world(u, v), ground: y, rim: size.rims?.[i] ?? size.rim, water, puddle, side: size.sides?.[i],
    edge: (angle) => outside(size.top, u, v, sin(angle - turn), cos(angle - turn)),
    foot: (angle) => outside(size.foot, u, v, sin(angle - turn), cos(angle - turn)),
  }))
  known.set(tap, f)
  return f
}
// The water of this fountain that is nearest to a place.
export function nearestWater(f, x, z) {
  let best = null, least = Infinity
  for (const q of f.drinks) {
    const d = (q.x - x) ** 2 + (q.z - z) ** 2
    if (d < least) (least = d), (best = q)
  }
  return best
}

// How somebody bends down to drink who stands at x, z: the water, how high it is above the
// floor there, and the side to bend from. One does not drink through the stone, so at the
// long and the round ones the side is given.
export function sipFrom(tap, x, z) {
  const f = fountainAt(tap)
  if (!f) return null
  const q = nearestWater(f, x, z)
  const angle = q.side === undefined ? atan2(x - q.x, z - q.z) : q.side + f.turn
  return { x: q.x, z: q.z, y: f.y, height: q.water, angle }
}
// Places to stand in front of it, the best one first, then further and further round.
export function standBeside(tap, i) {
  const f = fountainAt(tap)
  if (!f) return null
  const angle = f.turn + (f.size.front ?? 0) + (i % 2 ? 1 : -1) * ceil(i / 2) * (PI / 6)
  const way = max(1.48, 0.75 + outside([...f.size.foot, ...f.size.top], 0, 0, sin(angle - f.turn), cos(angle - f.turn)))
  return { x: f.x + way * sin(angle), z: f.z + way * cos(angle) }
}

// The same outlines for cars, see carWalls.js. A round one is a box a little narrower.
export const wallsOf = (f) =>
  (f.walls ??= [...f.size.foot, ...f.size.top].map((q) => ({
    x: f.x + q.x * f.C + q.z * f.S, z: f.z + q.z * f.C - q.x * f.S,
    w: q.r ? q.r * 0.85 : q.w, d: q.r ? q.r * 0.85 : q.d, c: f.C, s: -f.S, low: f.y, top: f.y + f.size.high,
  })))

// Is the stone closer than r to this place?
export function within(f, x, z, r) {
  const dx = x - f.x, dz = z - f.z
  const u = dx * f.C - dz * f.S, v = dx * f.S + dz * f.C
  for (const list of [f.size.foot, f.size.top])
    for (const q of list) {
      const a = abs(u - q.x), b = abs(v - q.z)
      if (q.r ? hypot(a, b) < q.r + r : hypot(max(a - q.w, 0), max(b - q.d, 0)) <= r) return true
    }
  return false
}
