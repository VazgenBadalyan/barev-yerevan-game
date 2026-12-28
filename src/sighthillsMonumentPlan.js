// The monument above the Cascade: a deck of grey basalt over the road and a
// tall stele on a carved plinth. Metres from the middle of the stele, y above
// the sea level of the game.
import { deck, deckHeight as H, shaft } from './monumentWalk.js'
import { lay, Slabs } from './sighthillsSlabs.js'

const floor = 0x827d77,
  stone = 0x8f8a86,
  pale = 0x96928d,
  dark = 0x5c5853
export const pedestal = { half: 4.35, high: 5.3, step: 4.85 }
export const stele = { foot: 2.6, head: 2.05, top: 44.4 }
const X = (x) => x - shaft.x,
  Z = (z) => z - shaft.z
const rect = (a, b, c, d) => [[X(a), Z(d)], [X(b), Z(d)], [X(b), Z(c)], [X(a), Z(c)]]
export function monumentStone() {
  const b = new Slabs(),
    { west, east, left, right, lip, back, front } = deck,
    h = pedestal.half
  for (const [a, c, d, e] of [[west, left, back, front], [right, east, back, front], [left, right, back, lip], [left, right, -1020, front]])
    b.floor(rect(a, c, d, e), H, lay.net, floor)
  // The wall round the deck, with a coping of paler stone.
  const wall = (x, z, w, l) => {
    b.block(X(x), Z(z), w, l, H, H + 0.9, lay.slabs, 0x7c7771)
    b.block(X(x), Z(z), w + 0.12, l + 0.12, H + 0.9, H + 0.99, lay.plain, pale)
  }
  for (const x of [west, east]) wall(x, (back + front) / 2, 0.4, front - back)
  for (const x of [left, right]) wall(x, -1030.5, 0.4, 21)
  wall((west + east) / 2, front, east - west, 0.4)
  wall((left + right) / 2, -1020, right - left, 0.4)
  wall((west + 65.5) / 2, back, 65.5 - west, 0.42)
  wall((73.5 + east) / 2, back, east - 73.5, 0.42)
  // Two low steps, the carved block, and a cornice above its writing.
  b.block(0, 0, 2 * pedestal.step, 2 * pedestal.step, H, H + 0.24, lay.plain, dark)
  b.block(0, 0, 2 * h + 0.4, 2 * h + 0.4, H + 0.24, H + 0.46, lay.plain, floor)
  b.block(0, 0, 2 * h, 2 * h, H + 0.46, H + pedestal.high, lay.slabs, stone)
  b.prism([[-h - 0.14, h + 0.14], [h + 0.14, h + 0.14], [h + 0.14, -h - 0.14], [-h - 0.14, -h - 0.14]], H + pedestal.high, H + pedestal.high + 0.3, lay.plain, pale, { cap: pale, under: dark })
  b.block(0, 0, 6.4, 6.4, H + pedestal.high + 0.3, H + pedestal.high + 0.75, lay.plain, floor)
  // The stele gets thinner. Its corners are cut back, a groove runs up each face.
  const { foot, head, top } = stele,
    lo = H + pedestal.high + 0.75,
    hi = H + top
  const ring = (r) => {
    const side = [[-r + 0.32, r], [-0.52, r], [-0.42, r - 0.2], [0.42, r - 0.2], [0.52, r], [r - 0.32, r], [r - 0.32, r - 0.32]],
      out = []
    for (let k = 0; k < 4; k++) for (const [x, z] of side) out.push([[x, z], [z, -x], [-x, -z], [-z, x]][k])
    return out
  }
  const a = ring(foot),
    c = ring(head),
    n = a.length
  let run = 0
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      l = Math.hypot(a[j][0] - a[i][0], a[j][1] - a[i][1]),
      groove = i % 7 === 2
    b.face([[a[i][0], lo, a[i][1]], [a[j][0], lo, a[j][1]], [c[j][0], hi, c[j][1]], [c[i][0], hi, c[i][1]]], [[run, lo], [run + l, lo], [run + l, hi], [run, hi]], groove ? lay.plain : lay.slabs, groove ? dark : stone, 0.3)
    run += l
  }
  b.floor(c, hi, lay.plain, dark, { glow: 0.3 })
  // Two wings open around the golden leaf.
  for (const k of [-1, 1]) {
    const out = [[0.35, hi - 1.2], [head, hi - 1.2], [head + 0.25, hi + 0.6], [head + 1.0, hi + 3.6], [head + 0.35, hi + 3.6], [0.95, hi + 1.0], [0.35, hi + 0.1]]
    const w = 1.62,
      p = (q, z) => [k * q[0], q[1], z]
    const front_ = out.map((q) => p(q, w)),
      back_ = out.map((q) => p(q, -w))
    b.face(k > 0 ? front_ : [...front_].reverse(), k > 0 ? out : [...out].reverse(), lay.plain, pale, 0.45)
    b.face(k > 0 ? [...back_].reverse() : back_, k > 0 ? [...out].reverse() : out, lay.plain, pale, 0.45)
    for (let i = 0; i < out.length; i++) {
      const j = (i + 1) % out.length,
        q = [front_[i], back_[i], back_[j], front_[j]]
      b.face(k > 0 ? q : q.reverse(), [[0, 0], [2 * w, 0], [2 * w, 1], [0, 1]], lay.plain, i === 4 || i === 5 ? dark : pale, 0.45)
    }
  }
  return b
}
