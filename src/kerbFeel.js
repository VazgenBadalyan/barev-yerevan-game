import { stone, stoneHeight } from './kerbs.js'

// What a tyre feels of the kerb stones. The ground of the city is level across a kerb and the
// stone is only drawn on top of it, see kerbs.js. Without this a wheel would stand inside it.
// Each block hands over the very runs that draw its stones and takes them back.
const cell = 9,
  tyre = 0.34, // radius
  wide = 8, // numbers for each run
  slack = 0.1 // the arcs are made of short straight pieces
const blocks = new Map()
let side = 0

export function lay(x, z, size, runs) {
  side = size
  const key = Math.round(x / size) * 65536 + Math.round(z / size)
  // Small numbers: x, z, along, away from the road, from, to.
  const rows = new Float32Array(runs.length * wide)
  runs.forEach((q, n) => {
    const ox = q.ex === undefined ? q.ox : (q.ox + q.ex) / 2,
      oz = q.ez === undefined ? q.oz : (q.oz + q.ez) / 2,
      l = Math.hypot(ox, oz) || 1
    rows.set([q.x - x, q.z - z, q.dx, q.dz, ox / l, oz / l, q.from, q.to], n * wide)
  })
  // Where the stone is lowered for a zebra or a drive.
  const block = { x, z, rows, low: runs.map((q) => q.low), cells: null }
  blocks.set(key, block)
  return () => blocks.get(key) === block && blocks.delete(key)
}

// Which runs are near a place. Made when the first wheel comes to the block.
function sort({ rows }) {
  const cells = new Map()
  for (let n = 0; n < rows.length; n += wide) {
    const [u, v, dx, dz, , , from, to] = rows.subarray(n, n + wide)
    const steps = Math.ceil((to - from) / 3) || 1
    for (let k = 0; k <= steps; k++) {
      const s = from + ((to - from) * k) / steps,
        a = u + dx * s,
        b = v + dz * s
      // The neighbour has the rest of a long kerb.
      if (Math.min(a, b) < -3 || Math.max(a, b) > side + 3) continue
      for (let i = Math.floor((a - 2.4) / cell); i <= Math.floor((a + 2.4) / cell); i++)
        for (let j = Math.floor((b - 2.4) / cell); j <= Math.floor((b + 2.4) / cell); j++) {
          const key = i * 256 + j,
            list = cells.get(key)
          if (!list) cells.set(key, [n])
          else if (list.at(-1) !== n) list.push(n)
        }
    }
  }
  return cells
}

// How far a tyre is lifted d metres behind the edge of the road, by a stone of height h: a
// round wheel meets the edge before its middle is there, and rolls down the ramp behind it.
const foot = stone.ramp + 0.05
export function lift(d, h) {
  if (d >= stone.width) return d >= foot ? 0 : (h * (foot - d)) / (foot - stone.width)
  if (d >= 0) return h
  const up = h - tyre + Math.sqrt(Math.max(0, tyre * tyre - d * d))
  return up > 0 ? up : 0
}
export function stoneUnder(x, z) {
  if (!side) return 0
  const block = blocks.get(Math.floor(x / side) * 65536 + Math.floor(z / side))
  if (!block) return 0
  const { rows, low } = block,
    u = x - block.x,
    v = z - block.z
  const near = (block.cells ??= sort(block)).get(Math.floor(u / cell) * 256 + Math.floor(v / cell))
  if (!near) return 0
  let best = 0
  for (const n of near) {
    const a = u - rows[n],
      b = v - rows[n + 1],
      d = a * rows[n + 4] + b * rows[n + 5]
    if (d < -tyre || d > foot) continue
    const s = a * rows[n + 2] + b * rows[n + 3]
    if (s < rows[n + 6] - slack || s > rows[n + 7] + slack) continue
    best = Math.max(best, lift(d, stoneHeight(low[n / wide], s)))
  }
  return best
}
