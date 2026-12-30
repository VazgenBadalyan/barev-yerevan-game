// Trees and bushes beside the open line: bare in winter, green in summer. Near ones have a
// trunk and boughs, those far away are two pictures that cross.
import { dice } from './metroYardsPaint.js'
import { toned } from './metroYardsKit.js'
import { land } from './metroYardsLand.js'

const { cos, floor, PI, round, sin, sqrt } = Math
export function plant(w, { x, z, h, near }, { winter, phone }, y = land(x, z)) {
  const roll = dice(round(x * 13 + z * 7)), r = (a, b) => a + (b - a) * roll()
  const green = toned([0xffffff, 0xeef0dc, 0xfaf2dc][floor(roll() * 3)], r(0.66, 0.92)), bare = toned(0x8f8a86, r(0.8, 1.15)), leaf = winter ? 'twigs' : 'leaves', colour = winter ? bare : green
  if (h < 2.4) {
    const from = [x, y - h * 0.2, z]
    for (let i = 0, n = phone ? 3 : winter ? 5 : 7; i < n; i++) { const s = h * r(0.8, 1.15), t = r(0, 6.28), d = r(0, 0.42) * h; w.card(leaf, x + cos(t) * d, y - s * (winter ? 0.04 : 0.26), z + sin(t) * d, s * 1.2, s, r(0, PI), { colour: toned(colour, r(0.8, 1.1)), low: 0.5, roll: winter ? r(-0.2, 0.2) : r(-1, 1), from }) }
    return
  }
  if (!near || phone) return crossed(w, x, y, z, h, winter, colour, roll)
  // A poplar grows straight up, others spread.
  const slim = h > 7 && roll() < 0.34, trunk = h * (slim ? 0.16 : r(0.24, 0.32)), wood = [0x6a5a4a, 0x7a6a5a, 0x5c5046][floor(roll() * 3)], thick = 0.03 * h ** 0.85
  const lean = [r(-0.05, 0.05) * h, r(-0.05, 0.05) * h], top = [x + lean[0], y + trunk, z + lean[1]]
  w.rod('wood', [x, y - 0.2, z], top, thick, { r1: thick * 0.75, sides: 6, colour: wood, low: 0.7 })
  // The crown: an egg with its middle here and these half widths.
  const wide = h * (slim ? 0.13 : r(0.27, 0.35)), high = (h - trunk * 0.8) / 2, my = y + h - high, from = [top[0], my - high * 0.35, top[2]]
  if (slim) w.rod('wood', top, [top[0], y + h * 0.8, top[2]], thick * 0.7, { r1: thick * 0.2, sides: 4, colour: wood })
  const boughs = slim ? 0 : 5
  for (let i = 0; i < boughs; i++) {
    const t = (i / boughs) * 2 * PI + r(-0.5, 0.5), b = [top[0] + cos(t) * wide * 0.62, my + high * r(-0.35, 0.3), top[2] + sin(t) * wide * 0.62]
    w.rod('wood', top, b, thick * 0.5, { r1: thick * 0.2, sides: 4, colour: wood })
  }
  if (winter) {
    const n = slim ? 7 : 9
    for (let i = 0; i < n; i++) {
      const t = i * 2.4 + r(-0.3, 0.3), f = slim ? i / n : 0.2, s = slim ? h * 0.3 : h * r(0.36, 0.48), o = slim ? 0.2 : r(0.2, 0.75)
      w.card(leaf, top[0] + cos(t) * wide * o, slim ? y + trunk * 0.8 + (h - trunk - s * 0.7) * f : my - high * r(0.35, 0.75), top[2] + sin(t) * wide * o, s * (slim ? 0.45 : 1), s, r(0, PI), { colour: toned(colour, r(0.8, 1.12)), roll: slim ? 0 : cos(t) * 0.4, from })
    }
    return
  }
  const n = slim ? 13 : 19
  for (let i = 0; i < n; i++) {
    // Evenly round the egg, from below to the top.
    const v = ((i + 0.5) / n) * 1.86 - 0.86, t = i * 2.39996 + r(-0.3, 0.3), out = sqrt(1 - v * v) * r(0.55, 0.92), s = (slim ? wide * 1.9 : wide * r(0.95, 1.3))
    // Two that cross, or a clump would be a thin line from the side.
    const c = { colour: toned(colour, r(0.8, 1.08) * (0.9 + 0.1 * v)), ao: 0.72 + 0.28 * v, low: 0.55 + 0.3 * v, from }, a = t + PI / 2 + r(-0.5, 0.5)
    for (const k of [0, PI / 2]) w.card(leaf, top[0] + cos(t) * wide * out, my + v * high * 0.86 - s / 2, top[2] + sin(t) * wide * out, s * (slim ? 0.8 : 1), s * (slim ? 1.25 : 0.95), a + k, { ...c, roll: r(-0.6, 0.6) })
  }
}
export function crossed(w, x, y, z, h, winter, colour, roll) {
  const t = roll() * PI, wide = h * (0.7 + roll() * 0.35)
  for (const k of [0, PI / 2]) w.card(winter ? 'bareTree' : 'tree', x, y - 0.1, z, wide, h, t + k, { colour, low: winter ? 0.9 : 0.6, from: [x, y + h * 0.3, z] })
}
