// A way on foot around what stands in the way: a bench beside a parked car, a kiosk,
// a flower tub. "free" says whether somebody can stand at x, z. Looks at the ground
// within a few metres and returns points to walk to, the last one as near to the goal
// as he can get, or nothing if no step leads nearer.
const step = 0.3
const sides = [
  [1, 0, 1],
  [0, 1, 1],
  [-1, 0, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [-1, 1, 1.414],
  [-1, -1, 1.414],
  [1, -1, 1.414],
]
export function wayAround(from, goal, free, reach = 6.6) {
  const n = Math.ceil(reach / step),
    wide = 2 * n + 1,
    known = new Int8Array(wide * wide),
    cost = new Float32Array(wide * wide).fill(Infinity),
    back = new Int32Array(wide * wide).fill(-1)
  const at = (i, j) => ({ x: from.x + (i - n) * step, z: from.z + (j - n) * step })
  const open = (i, j) => {
    if (i < 0 || j < 0 || i >= wide || j >= wide) return false
    const k = i * wide + j
    if (!known[k]) {
      const q = at(i, j)
      known[k] = Math.hypot(q.x - from.x, q.z - from.z) <= reach && free(q.x, q.z) ? 1 : -1
    }
    return known[k] > 0
  }
  // Flood the ground by the length of the way. Beside a thing it counts double.
  const start = n * wide + n,
    rings = [[start]]
  cost[start] = 0
  let best = -1,
    near = Math.hypot(goal.x - from.x, goal.z - from.z) - 0.45
  for (let r = 0; r < rings.length; r++)
    for (const k of rings[r] ?? []) {
      if (Math.floor(cost[k] * 2) !== r) continue
      const i = Math.floor(k / wide),
        j = k % wide,
        q = at(i, j),
        d = Math.hypot(goal.x - q.x, goal.z - q.z)
      if (d + cost[k] * 0.02 < near) {
        near = d + cost[k] * 0.02
        best = k
      }
      for (const [a, b, l] of sides) {
        if (!open(i + a, j + b) || (l > 1 && !(open(i + a, j) && open(i, j + b)))) continue
        const m = (i + a) * wide + j + b
        const tight = sides.some(([c, e], h) => h < 4 && !open(i + a + c, j + b + e))
        const c = cost[k] + l * step * (tight ? 2 : 1)
        if (c >= cost[m] - 1e-6) continue
        cost[m] = c
        back[m] = k
        ;(rings[Math.floor(c * 2)] ??= []).push(m)
      }
    }
  if (best < 0) return null
  const cells = []
  for (let k = best; k >= 0; k = back[k]) cells.push(at(Math.floor(k / wide), k % wide))
  cells.reverse()
  // Straight on wherever nothing is in between.
  const clear = (a, b) => {
    const l = Math.hypot(b.x - a.x, b.z - a.z),
      count = Math.ceil(l / 0.12)
    for (let k = 1; k < count; k++) if (!free(a.x + ((b.x - a.x) * k) / count, a.z + ((b.z - a.z) * k) / count)) return false
    return true
  }
  const path = []
  for (let i = 0; i < cells.length - 1; ) {
    let j = cells.length - 1
    while (j > i + 1 && !clear(cells[i], cells[j])) j--
    path.push(cells[j])
    i = j
  }
  return path
}
