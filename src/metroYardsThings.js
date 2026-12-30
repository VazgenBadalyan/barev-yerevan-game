// What stands and lies about on the land behind the factories: rows of garages made of sheet
// iron, containers, heaps of gravel, stacks of boards, concrete rings, walls between the yards,
// a few parked cars, and the asphalt around the houses. Where each thing stands is a guess; the
// photos show such things nearly everywhere beside the line.
import { dice } from './metroYardsPaint.js'
import { toned } from './metroYardsKit.js'
import { frame, inYard, land, offLine, zone } from './metroYardsLand.js'
import { car, underPass } from './metroYardsRoads.js'

const { PI, cos, floor, hypot, min, sin } = Math
const irons = [0x7a4a3c, 0x5f6e68, 0x6f7a80, 0x8a8478, 0x5a4a42, 0x7f8a78, 0x4f5f70], boxes = [0x8a4638, 0x4a6076, 0x6a7a6c, 0xa09a90, 0x7a5a3a]
const pick = (list, k) => list[floor(k * list.length) % list.length]

// kind, how often, how far from the line it begins, half length along the line, half depth
const kinds = [['garages', 0.2, 13, 10, 3.6], ['container', 0.2, 11, 3.4, 1.8], ['heap', 0.2, 9.5, 2.8, 2.8], ['boards', 0.12, 9.5, 1.6, 1.2], ['rings', 0.1, 9.5, 2.4, 1.6], ['cars', 0.18, 12, 3.2, 3.2]]
// The plan of one stretch is made once, for afterwards its own places are taken.
const plans = new Map()
export function thingsAt(path, s0, s1, { taken, take }) {
  const key = path.id + ':' + floor(s0)
  if (plans.has(key)) return plans.get(key)
  const list = [], roll = dice(floor(s0) * 7 + path.id * 131 + 5), r = (a, b) => a + (b - a) * roll()
  for (const side of [-1, 1]) for (let k = 0; k < 15; k++) {
    let q = roll(), kind = kinds[0]
    for (const one of kinds) { if (q < one[1]) { kind = one; break } q -= one[1] }
    const [name, , from, long, deep] = kind, s = r(s0 + 2, s1 - 2), u = from + deep + roll() ** 1.4 * 44, f = frame(path, s, side * u), what = zone(path, s)
    if (what === 'bridge' || what === 'arch' || inYard(f.x, f.z) || underPass(f.x, f.z)) continue
    // Most things stand along the line, and some as they were put down.
    const yaw = f.yaw + (name === 'garages' || roll() < 0.6 ? 0 : r(-0.6, 0.6)), c = cos(yaw), z = sin(yaw), spots = []
    // Along the line is (sin, -cos), across it (cos, sin).
    for (let a = -long; a <= long + 0.01; a += min(2.4, long)) for (let b = -deep; b <= deep + 0.01; b += min(2.4, deep)) spots.push([f.x + z * a + c * b, f.z - c * a + z * b])
    if (spots.some(([x, z]) => taken(x, z) || offLine(x, z) < from - 1.5)) continue
    for (const p of spots) take(...p)
    list.push({ name, x: f.x, z: f.z, y: land(f.x, f.z), yaw, side, seed: floor(roll() * 1e6) })
  }
  plans.set(key, list)
  return list
}

export function things(w, list, { phone }) {
  for (const { name, x, y, z, yaw, side, seed } of list) {
    const roll = dice(seed), r = (a, b) => a + (b - a) * roll(), c = cos(yaw), s = sin(yaw)
    // a along the line, b away from it
    const at = (a, h, b) => [x + s * a + c * b * side, y + h, z - c * a + s * b * side]
    const block = (layer, a, h, b, long, high, deep, o) => w.box(layer, ...at(a, h, b), deep, high, long, { yaw, ...o })
    if (name === 'garages') {
      const n = 5 + floor(roll() * 2)
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * 3.3, h = 2.2 + r(-0.12, 0.18), colour = toned(pick(irons, roll()), r(0.8, 1.1)), door = toned(pick(irons, roll()), r(0.7, 1.05))
        block('tin', a, -0.1, 0, 3.2, h, 5.6, { colour, low: 0.75, top: 'felt', lid: 0x8f8a80, snow: 235, u0: roll() * 2 })
        // Two leaves of a door, on the side of the line or on the other one.
        for (const k of [-0.62, 0.62]) block('tin', a + k, 0, (seed % 3 ? -1 : 1) * 2.82, 1.2, 1.95, 0.06, { colour: door, low: 0.7 })
      }
    } else if (name === 'container') {
      const colour = toned(pick(boxes, roll()), r(0.75, 1.05))
      block('tin', 0, 0.02, 0, 6.06, 2.59, 2.44, { colour, low: 0.72, lid: toned(colour, 1.1), snow: 235 })
      if (roll() < 0.3) block('tin', r(-0.4, 0.4), 2.61, 0, 6.06, 2.59, 2.44, { colour: toned(pick(boxes, roll()), r(0.75, 1.05)), lid: colour, snow: 235 })
    } else if (name === 'heap') {
      const n = phone ? 7 : 11, high = r(0.8, 1.9), grey = roll() < 0.6, layer = grey ? 'ballast' : 'earth', colour = grey ? 0xa8a49a : 0xb0a48e
      const foot = Array.from({ length: n }, (_, i) => at(cos((i / n) * 2 * PI) * r(2.1, 3), -0.1, sin((i / n) * 2 * PI) * r(1.9, 2.6))), ring = foot.map((p) => { const m = at(0, 0, 0); return [m[0] + (p[0] - m[0]) * 0.42, y + high * r(0.62, 0.8), m[2] + (p[2] - m[2]) * 0.42] }), top = at(r(-0.3, 0.3), high, r(-0.2, 0.2))
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, [a, b] = side < 0 ? [i, j] : [j, i]
        w.quad(layer, foot[a], foot[b], ring[b], ring[a], { colour, low: 0.72, snow: 190 }).tri(layer, ring[a], ring[b], top, { colour: toned(colour, 1.04), snow: 210 })
      }
    } else if (name === 'boards') {
      for (let i = 0; i < 6; i++) block('wood', r(-0.08, 0.08), 0.12 + i * 0.17, r(-0.08, 0.08), 3, 0.13, 1.3 - i * 0.06, { colour: toned(0x9a9284, r(0.75, 1.1)), snow: i === 5 ? 235 : 0 })
    } else if (name === 'rings') {
      // Rings for a shaft, or pipes in a stack.
      if (roll() < 0.5) for (const [a, h, b] of [[-1.5, 0, 0], [0.5, 0, 0.3], [-1.5, 0.92, 0]]) w.rod('cast', at(a, h, b), at(a, h + 0.9, b), 0.85, { sides: phone ? 9 : 14, colour: toned(0xb0aca2, r(0.85, 1.05)), low: 0.75, cap: true, snow: 235 })
      else for (const [b, h] of [[-0.8, 0.34], [0, 0.34], [0.8, 0.34], [-0.4, 0.95], [0.4, 0.95]]) w.rod('plain', at(-2.3, h, b), at(2.3, h, b), 0.34, { sides: 8, colour: toned(pick([0x6a5040, 0x8a8478], seed / 1e6), r(0.85, 1.1)), low: 0.8, cap: true, snow: 200 })
    } else for (let i = 0; i < (phone ? 1 : 2); i++) car(w, x + (i ? 0.5 : -0.2), y, z + (i ? 1.5 : -1.5), roll() < 0.5 ? 1 : -1, floor(roll() * 40))
  }
}

// Asphalt and gravel around a factory: a strip along each of its longer walls.
const aprons = new Map()
export function apron(w, house, map) {
  if (!aprons.has(house)) aprons.set(house, strips(house, map))
  for (const { corners, name, colour, u0, v0 } of aprons.get(house)) w.quad(name, ...corners, { colour, u0, v0, ao: 0.95, snow: 165, normal: [0, 1, 0] })
}
function strips({ id, sort, p }, { taken, take }) {
  if (sort !== 3 && sort !== 5) return []
  const out = [], roll = dice(id % 99991), gravel = roll() < 0.35, colour = gravel ? 0xc0bbae : toned(0xc4beb2, 0.85 + roll() * 0.2)
  let area = 0
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1] })
  const turn = Math.sign(area) || 1
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1])
    if (l < 9) return
    let wide = 4 + roll() * 7
    const nx = ((b[1] - a[1]) / l) * turn, nz = (-(b[0] - a[0]) / l) * turn, far = (d) => [0, 0.25, 0.5, 0.75, 1].every((t) => { const x = a[0] + (b[0] - a[0]) * t + nx * d, z = a[1] + (b[1] - a[1]) * t + nz * d; return offLine(x, z) > 8.5 && (d < 2.6 || !taken(x, z)) })
    while (wide > 1.5 && !far(wide)) wide -= 1.5
    if (wide <= 1.5) return
    const h = 0.03 + (i % 4) * 0.012, P = (q, d) => { const x = q[0] + nx * d, z = q[1] + nz * d; return [x, land(x, z) + h, z] }, corners = [P(a, 0), P(b, 0), P(b, wide), P(a, wide)]
    if (turn < 0) corners.reverse()
    out.push({ name: gravel ? 'ballast' : 'asphalt', corners: corners.reverse(), colour, u0: roll() * 6, v0: roll() * 6 })
    for (let u = 0; u <= l; u += 2.2) for (let d = 1.8; d <= wide; d += 2.2) take(a[0] + ((b[0] - a[0]) * u) / l + nx * d, a[1] + ((b[1] - a[1]) * u) / l + nz * d)
  })
  return out
}
