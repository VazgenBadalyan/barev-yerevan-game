// The hillside above Saryan Street. The street lies in the valley, and the
// yards behind its western houses begin eight metres higher: that is what the
// Saryan steps climb. The heights come from tools/saryanRise.mjs and are added
// to the ground of the map. This file may not import elevation.js.
import grid from './saryanRise.json' with { type: 'json' }

// s runs uphill from the foot of the steps, t to the right of somebody who
// climbs them. Every plan of the place is written in these two numbers.
export const foot = { x: -6612.65, z: 2868.12 }
const ux = -0.7373,
  uz = -0.6755
export const uphill = (x, z) => ({
  s: (x - foot.x) * ux + (z - foot.z) * uz,
  t: (z - foot.z) * ux - (x - foot.x) * uz,
})
export const fromSteps = (s, t) => ({ x: foot.x + s * ux - t * uz, z: foot.z + s * uz + t * ux })

// The three flights with the picture, then ten steps to the lane and six to
// the yard behind number 12.
export const rise = 0.165,
  tread = 0.35
export const topLevel = 46 * rise
export const topStart = tread + 3 * 14 * tread + 2 * 2.9
export const halfStair = 3.96
const half = halfStair + 0.4
export const laneSteps = { s: 27, t0: -1.9, t1: 1.9, count: 10, tread: 0.36 }
export const yardSteps = { t: halfStair, s0: 23.55, s1: 25.65, count: 6, tread: 0.36 }

// Where the street level ends: a line in t with the s of the wall above it.
const brink = [
  [-190, 38.9], [-170.7, 38.6], [-21.1, 34.2], [-17.7, 32.7], [-14.4, 29.6], [-half - 0.001, 29.1],
  [-half, topStart], [half, topStart], [half + 0.001, 23.25], [8.4, 23.25],
  // behind number 12, 10 and 8, along their back walls
  [9.06, 23.24], [39.2, 21.9], [40.4, 21.5], [74.6, 18.97], [76.505, 18.97], [76.51, 20.4], [77.16, 25.8], [81.5, 26.85], [87.43, 27.3],
  [87.431, 15.15], [97.5, 13.76], [97.501, 10.2], [103.05, 9.5], [103.051, 14.6], [150, 14.6],
]
export function edgeAt(t) {
  if (t <= brink[0][0]) return brink[0][1]
  for (let i = 1; i < brink.length; i++) {
    const [b, q] = brink[i]
    if (t > b) continue
    const [a, p] = brink[i - 1]
    return p + ((q - p) * (t - a)) / (b - a)
  }
  return brink.at(-1)[1]
}
const inside = (v, a, b) => v >= a && v <= b
// The landing at the top and both short stairs are cut into the yard.
export function inCut(s, t, pad = 0) {
  if (inside(s, topStart - pad, laneSteps.s + pad) && inside(t, -half - pad, yardSteps.t + pad)) return true
  if (inside(s, laneSteps.s, laneSteps.s + laneSteps.count * laneSteps.tread + pad) &&
    inside(t, laneSteps.t0 - pad, laneSteps.t1 + pad)) return true
  return inside(t, yardSteps.t, yardSteps.t + yardSteps.count * yardSteps.tread + pad) &&
    inside(s, yardSteps.s0 - pad, yardSteps.s1 + pad)
}

const { x0, z0, cell, rows } = grid
const x1 = x0 + cell * (rows[0].length - 1),
  z1 = z0 + cell * (rows.length - 1)
export function touchesRise(x, z, pad = 0) {
  return x + pad >= x0 && x - pad < x1 && z + pad >= z0 && z - pad < z1
}
const curve = (a, b, c, d, q) => b + 0.5 * q * (c - a + q * (2 * a - 5 * b + 4 * c - d + q * (3 * (b - c) + d - a)))
// The smooth hill alone, without walls and cuts.
export function hillAt(x, z) {
  if (!touchesRise(x, z)) return 0
  const a = (x - x0) / cell,
    b = (z - z0) / cell
  const i = Math.floor(a),
    j = Math.floor(b)
  const line = (k) => {
    const row = rows[Math.min(rows.length - 1, Math.max(0, k))],
      at = (n) => row[Math.min(row.length - 1, Math.max(0, n))]
    return curve(at(i - 1), at(i), at(i + 1), at(i + 2), a - i)
  }
  return curve(line(j - 1), line(j), line(j + 1), line(j + 2), b - j) / 100
}
export function riseAt(x, z, wheel) {
  if (!touchesRise(x, z)) return 0
  const { s, t } = uphill(x, z)
  if (s < edgeAt(t)) return 0
  if (inCut(s, t)) return topLevel
  if (wheel) {
    wheel.gradeX = (wheel.gradeX ?? 0) + hillAt(x - 0.5, z) - hillAt(x + 0.5, z)
    wheel.grade = (wheel.grade ?? 0) + hillAt(x, z - 0.5) - hillAt(x, z + 0.5)
  }
  return hillAt(x, z)
}
// The squares of the drawn ground are wider than a wall is thick. Behind the
// houses the drawn hill runs on under their floors. Next to the steps and the
// long wall it stays on the lower side for a stride: garages, steps and paving
// stand there.
const ring = Array.from({ length: 12 }, (_, i) => [2.15 * Math.cos((i * Math.PI) / 6), 2.15 * Math.sin((i * Math.PI) / 6)])
export function drawnRise(x, z, y) {
  if (!touchesRise(x, z)) return y
  const { s, t } = uphill(x, z)
  const lift = riseAt(x, z),
    edge = edgeAt(t)
  if (t > 10.6 && t < 105) {
    if (s >= edge || s < 6) return y
    return ring.some(([u, v]) => s + u > edgeAt(t + v)) ? y + hillAt(x, z) : y
  }
  if (!lift || s > edge + 16) return y
  let least = lift
  for (const [u, v] of ring) {
    const p = fromSteps(s + u, t + v)
    if (t + v < 8.4) least = Math.min(least, riseAt(p.x, p.z))
  }
  return least < lift - 0.75 ? y - lift + least : y
}
// A tile of the ground with a piece of that edge needs small squares.
export function touchesBrink(x, z, half) {
  if (!touchesRise(x, z, half)) return false
  for (let t = -172; t < 112; t += 6) {
    const p = fromSteps(edgeAt(t), t)
    if (Math.abs(p.x - x) < half && Math.abs(p.z - z) < half) return true
  }
  return false
}
const above = (s, t) => {
  const p = fromSteps(s, t)
  return hillAt(p.x, p.z) - topLevel
}
laneSteps.rise = above(laneSteps.s + laneSteps.count * laneSteps.tread, 0) / laneSteps.count
yardSteps.rise = above(24.6, yardSteps.t + yardSteps.count * yardSteps.tread) / yardSteps.count
