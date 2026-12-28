import { east, south } from './streets.js'
import { lanes } from './junctions.js'

const wrap = (v, n) => ((v % n) + n) % n
// The line the tow truck drives: one point a metre, in the lane beside the kerb, with the
// corners rounded off.
export function towLine(route, near, plan) {
  const nodes = route.path.map(([x, z]) => ({ x: east + x, z: south + z })), legs = [], raw = [], side = []
  let s = 0
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i], is = (p, q) => Math.abs(p.x - q.x) < 0.06 && Math.abs(p.z - q.z) < 0.06
    let edge, dir
    for (const e of near(b.x, b.z)) {
      if (is(e.a, a) && is(e.b, b)) (edge = e), (dir = 1)
      else if (is(e.b, a) && is(e.a, b)) (edge = e), (dir = -1)
      if (edge) break
    }
    // A street was edited. Without its route the chase cannot start.
    if (!edge) {
      console.warn('The route of the tow truck leaves the map, see towRoute.json')
      return null
    }
    const all = lanes(edge.street, dir), free = Math.max(1, Math.min(all.length, plan.count(edge, dir)))
    legs.push({ edge, dir, s, offset: all[free - 1], spare: free < all.length ? 0 : Math.max(0, edge.street.w / 2 - 1.55 - all[free - 1]) })
    s += edge.length
  }
  const n = Math.floor(s), leg = new Uint16Array(n)
  for (let i = 0, k = 0; i < n; i++) {
    while (k < legs.length - 1 && legs[k + 1].s <= i) k++
    leg[i] = k
    let pull = 0
    for (const stop of route.stops) {
      const d = i - stop
      if (d > -24 && d < 14) pull = Math.min(1, (d + 24) / 14, (14 - d) / 10)
    }
    side.push(legs[k].offset + Math.min(1.7, legs[k].spare) * pull)
  }
  const smooth = (list, r) => list.map((_, i) => {
    let t = 0
    for (let j = -r; j <= r; j++) t += list[wrap(i + j, list.length)]
    return t / (2 * r + 1)
  })
  const across = smooth(side, 6)
  for (let i = 0; i < n; i++) {
    const { edge: e, dir, s: at } = legs[leg[i]], a = dir > 0 ? e.a : e.b, along = i - at
    raw.push([a.x + (e.nx * along - e.nz * across[i]) * dir, a.z + (e.nz * along + e.nx * across[i]) * dir])
  }
  const x = smooth(smooth(raw.map((q) => q[0]), 4), 3), z = smooth(smooth(raw.map((q) => q[1]), 4), 3)
  return {
    n, legs, leg,
    at(s, out = {}) {
      const w = wrap(s, n), i = Math.floor(w), j = (i + 1) % n, f = w - i
      out.x = x[i] + (x[j] - x[i]) * f
      out.z = z[i] + (z[j] - z[i]) * f
      return out
    },
    legAt: (s) => legs[leg[Math.floor(wrap(s, n))]],
  }
}
