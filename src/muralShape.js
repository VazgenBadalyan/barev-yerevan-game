// Where the painted walls of muralPlan.js are in the city and the surfaces that carry the
// pictures. No browser code, tests/murals.test.js looks at it.
import { elevation } from './elevation.js'
import { around } from './living/kit.js'
import { findBlock, wallEnds } from './living/plan.js'
import { streets } from './streets.js'

export const near = 230,
  far = 290 // metres
export const ahead = 0.025 // metres in front of the wall

// A missing wall in one region can be on the next street page. The two
// free-standing surfaces also need local terrain before being positioned.
export function muralHere(plan, net) {
  if (!net.resident) return true
  if (plan.wall) return net.blocks.some(b => b.id === plan.wall[0])
  if (plan.line) return net.resident(...plan.line[0]) && net.resident(...plan.line[1])
  return net.resident(plan.ground.x, plan.ground.z)
}

// The wall as living/kit.js sees it: x to the right, y up from the highest ground.
export function wallFrame(id, k, city = streets) {
  const b = findBlock(city, id),
    { left, right } = wallEnds(b, k),
    base = Math.max(...b.pts.map((p) => elevation(p.x, p.z))),
    l = Math.hypot(right.x - left.x, right.z - left.z)
  return { x: left.x, z: left.z, y: base, dx: (right.x - left.x) / l, dz: (right.z - left.z) / l, length: l, height: b.h }
}
// The same for a front of our own between two points, as kit.line() makes it.
export function lineFrame([ax, az], [bx, bz], height) {
  const l = Math.hypot(bx - ax, bz - az)
  return { x: ax, z: az, y: Math.max(elevation(ax, az), elevation(bx, bz)), dx: (bx - ax) / l, dz: (bz - az) / l, length: l, height }
}
// Flat pieces around the windows. Round heads get a fan of small ones, a gable its
// triangle and a pipe in front of the wall a half round strip, all with the same picture.
export function wallShape({ from, to, bottom, top, floor = bottom, eave = top, gable, holes = [], pipes = [] }) {
  const position = [],
    normal = [],
    uv = [],
    index = []
  const put = (points) => {
    const n = position.length / 3
    for (const [x, y, z = 0, side = 0, front = 1] of points) {
      position.push(x, y, z)
      normal.push(side, 0, front)
      uv.push((x - from) / (to - from), (y - bottom) / (top - bottom))
    }
    for (let i = 2; i < points.length; i++) index.push(n, n + i - 1, n + i)
  }
  const open = holes.map(([x, y, w, h, arch = 0]) => ({ x, l: x - w / 2, r: x + w / 2, lo: y, hi: y + h, arch: Math.min(arch === true ? w / 2 : arch, w / 2) }))
  for (const { l, r, lo, hi } of around({ l: from, r: to, lo: floor, hi: eave }, open)) put([[l, lo], [r, lo], [r, hi], [l, hi]])
  if (gable) put([[from, eave], [to, eave], gable])
  for (const q of open) {
    if (!q.arch) continue
    const at = (i) => {
      const a = Math.PI * (1 - i / 12)
      return [q.x + (Math.cos(a) * (q.r - q.l)) / 2, q.hi - q.arch + Math.sin(a) * q.arch]
    }
    for (let i = 0; i < 12; i++) {
      const [a, b] = [at(i), at(i + 1)]
      put([a, b, [b[0], q.hi], [a[0], q.hi]])
    }
  }
  for (const [x, lo, hi, r] of pipes)
    for (let i = 0; i < 8; i++) {
      const edge = (k, y) => {
        const a = (k / 8 - 0.5) * 1.3 * Math.PI
        return [x + Math.sin(a) * r, y, r * 0.9 + Math.cos(a) * r, Math.sin(a), Math.cos(a)]
      }
      put([edge(i, lo), edge(i + 1, lo), edge(i + 1, hi), edge(i, hi)])
    }
  return { position, normal, uv, index }
}
const rad = Math.PI / 180
// ground: { x, z, turn, length, width }, turn is the compass direction in which the long
// side of the picture runs from its left to its right.
export function roadShape({ x, z, turn, length, width }, height = elevation) {
  const ux = Math.sin(turn * rad), uz = -Math.cos(turn * rad)
  const n = Math.ceil(length / 0.8), m = Math.ceil(width / 0.8)
  const position = [], normal = [], uv = [], index = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * length, b = (j / m - 0.5) * width
      // the lower edge of the picture is to the right of somebody who walks along "turn"
      const px = x + ux * a - uz * b, pz = z + uz * a + ux * b
      position.push(px - x, height(px, pz) + 0.006, pz - z)
      normal.push(0, 1, 0)
      uv.push(i / n, 1 - j / m)
      if (i < n && j < m) {
        const k = j * (n + 1) + i
        index.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2)
      }
    }
  return { position, normal, uv, index }
}
// Which picture is painted next and which ones are let go. all: { away(p), material, work }.
export function choose(all, p) {
  let next = null,
    best = near
  const gone = []
  for (const m of all) {
    const d = m.away(p)
    if (d > far) {
      if (m.material || m.work) gone.push(m)
    } else if (!m.material && d < best) {
      best = d
      next = m
    }
  }
  return { next, best, gone }
}
