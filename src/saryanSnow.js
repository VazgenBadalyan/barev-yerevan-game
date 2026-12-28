import * as T from 'three'
import { mesh, std } from './engine.js'
import { edgeAt, fromSteps, laneSteps, rise, topLevel, topStart, tread, yardSteps } from './saryanRise.js'
import { above, halfStair, laneEnd, planterEdge, riserAt, sideWalls, start, terraces } from './saryanStairPlan.js'
import { elevation } from './elevation.js'
import { winter } from './season.js'

// Snow on the Saryan steps. The pavements of the city get theirs in the ground
// shader; the steps are a model, so they need a thin sheet of their own. It is one
// mesh that is only drawn in winter. The middle of each flight is trodden bare.
const Z = (s) => start - s
const level = (s, t) => {
  const p = fromSteps(s, t)
  return elevation(p.x, p.z)
}
export function snow() {
  const pos = [],
    col = [],
    index = []
  let seed = 41
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // corners: x, y, z and how thick it lies, 0 to 1
  const quad = (...corners) => {
    const n = pos.length / 3
    for (const [x, y, z, a] of corners) {
      pos.push(x, y, z)
      const c = 0.92 + chance() * 0.08
      col.push(0.7 * c, 0.79 * c, 0.9 * c, a)
    }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const flat = (x0, x1, s0, s1, y, a) => quad([x0, y, Z(s0), a], [x1, y, Z(s0), a], [x1, y, Z(s1), a], [x0, y, Z(s1), a])
  // a row across the steps: thick at the walls, thin where people walk
  const across = (w, s0, s1, y, more = 0) => {
    const a = 0.55 + chance() * 0.7,
      b = 0.55 + chance() * 0.7
    const line = [[-w, 0.95], [-w + a, 0.8], [-w + a + 1, 0.1 + more], [-0.55, 0.08 + more], [0, 0.6], [0.55, 0.08 + more], [w - b - 1, 0.1 + more], [w - b, 0.8], [w, 0.95]]
    for (let i = 1; i < line.length; i++) {
      const [x0, p] = line[i - 1],
        [x1, q] = line[i]
      if (x1 > x0) quad([x0, y, Z(s0), p * 0.55], [x1, y, Z(s0), q * 0.55], [x1, y, Z(s1), q], [x0, y, Z(s1), p])
    }
  }
  const up = 0.014
  for (let i = 0; i < 46; i++) {
    const s = riserAt(i),
      end = i === 45 ? topStart + 0.3 : riserAt(i + 1)
    // long landings in pieces, so that the trodden way wanders a little
    const n = Math.max(1, Math.round((end - s) / 1))
    for (let k = 0; k < n; k++) across(halfStair - 0.01, s + ((end - s) * k) / n, s + ((end - s) * (k + 1)) / n, (i + 1) * rise + up, n > 1 ? 0.12 : 0)
  }
  for (let k = 0; k < 3; k++) {
    const d = (laneSteps.s - topStart - 0.3) / 3
    across(halfStair - 0.01, topStart + 0.3 + d * k, topStart + 0.3 + d * (k + 1), topLevel + 0.012 + up, 0.15)
  }
  for (let i = 0; i < laneSteps.count; i++) across(laneSteps.t1 - 0.01, laneSteps.s + i * laneSteps.tread, laneSteps.s + (i + 1) * laneSteps.tread, topLevel + (i + 1) * laneSteps.rise + up)
  for (let i = 0; i < yardSteps.count; i++) {
    const x = yardSteps.t + i * yardSteps.tread,
      y = topLevel + (i + 1) * yardSteps.rise + up
    for (const [a, b] of [[yardSteps.s0, yardSteps.s0 + 0.5], [yardSteps.s1 - 0.5, yardSteps.s1]]) flat(x, x + yardSteps.tread, a, b, y, 0.8)
  }
  // cheeks, planters, the low walls of the little park
  for (const [a, b, top] of sideWalls) for (const k of [-1, 1]) flat(k * (halfStair + 0.2) - 0.22, k * (halfStair + 0.2) + 0.22, a - 0.02, b + 0.01, top + 0.03, 0.95)
  for (const [a, b, top] of terraces) {
    flat(halfStair + 0.4, planterEdge, a + 0.17, b, top - 0.06, 0.85)
    flat(halfStair + 0.4, planterEdge + 0.04, a - 0.03, a + 0.16, top + 0.03, 0.95)
    flat(planterEdge - 0.16, planterEdge + 0.04, a + 0.16, b, top + 0.03, 0.95)
  }
  const park = level(28.5, -3) + 0.45,
    right = level(28.5, 3) + 0.45,
    w = halfStair
  for (const [t0, t1, s0, s1, y] of [
    [-w - 0.4, laneSteps.t0, laneSteps.s, laneSteps.s + 0.42, park], [laneSteps.t1, w + 0.4, laneSteps.s, laneSteps.s + 0.42, right],
    [laneSteps.t0 - 0.3, laneSteps.t0, laneSteps.s + 0.42, laneEnd, park], [laneSteps.t1, laneSteps.t1 + 0.3, laneSteps.s + 0.42, laneEnd, right],
    [w, w + 0.4, yardSteps.s1, laneSteps.s, right], [w + 0.4, yardSteps.t + yardSteps.count * yardSteps.tread, yardSteps.s1, yardSteps.s1 + 0.3, right],
    [w, w + 0.4, topStart, yardSteps.s0, topLevel + 0.65],
  ]) flat(t0 - 0.03, t1 + 0.03, s0 - 0.03, s1 + 0.03, y, 0.95)
  // the slabs of the yard above
  const cols = [-15, -13.2, -11.4, -9.6, -7.8, -6, -4.37, -2.2, 2.2, 4.36, 6.3, 8.41, 10.2, 12, 13.8]
  for (let i = 1; i < cols.length; i++) {
    const mid = (cols[i - 1] + cols[i]) / 2
    let from = edgeAt(mid) + 0.05
    if (Math.abs(mid) < 4.36) from = Math.abs(mid) < 2 ? laneEnd : laneSteps.s + 0.45
    else if (mid > 0 && mid < 6.3) from = yardSteps.s1 + 0.32
    const n = Math.ceil((33.6 - from) / 1.5),
      a = Math.abs(mid) < 2 ? 0.15 : 0.62
    for (let k = 0; k < n; k++) {
      const at = (x, s) => [x, level(s, x) + 0.055, Z(s), a * (0.7 + chance() * 0.5)],
        p = from + ((33.6 - from) * k) / n,
        q = from + ((33.6 - from) * (k + 1)) / n
      quad(at(cols[i - 1], p), at(cols[i], p), at(cols[i], q), at(cols[i - 1], q))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 4))
  g.setIndex(index)
  const m = std(0xffffff, { vertexColors: true, transparent: true, depthWrite: false, roughness: 0.92, opacity: 0 })
  const sheet = mesh(g, m, 0, 0, 0, false)
  sheet.name = 'Ձյուն'
  sheet.visible = false
  return () => {
    sheet.visible = winter.value > 0.02
    m.opacity = winter.value
  }
}
