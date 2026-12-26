import { keys } from '../src/groundCover.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ends, pitGround, pitWalls } from '../src/cascadePitPlan.js'
import { walks } from '../src/monumentWalk.js'
import { paintSurfaces } from '../src/groundCover.js'
const inside = (x, z) => {
  let r = false
  for (let i = 0, j = pitGround.length - 1; i < pitGround.length; j = i++) {
    const [a, b] = pitGround[i],
      [c, d] = pitGround[j]
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) r = !r
  }
  return r
}
const gap = (x, z, q) => {
  const at = ends(q),
    [a, b] = at(0),
    [c, d] = at(1)
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / q[2] ** 2))
  return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
}
test('The walls stand on open soil, away from the footpath to the monument', () => {
  for (const q of pitWalls)
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const [x, z] = ends(q)(t)
      assert.ok(inside(x, z), q.join())
      for (const s of walks) {
        const u = Math.max(0, Math.min(s.length, (x - s.a) * s.ux + (z - s.b) * s.uz))
        assert.ok(Math.hypot(x - s.a - u * s.ux, z - s.b - u * s.uz) > s.w / 2 + 2, q.join())
      }
    }
})
test('Somebody who climbs down can walk into every room and out again', () => {
  const step = 0.5,
    open = (x, z) => inside(x, z) && pitWalls.every((q) => gap(x, z, q) > 0.25 + 0.42)
  // A message about this place hangs here. Its spot has to stay free.
  const start = [47, -943]
  assert.ok(pitWalls.every((q) => gap(...start, q) > 4))
  const seen = new Set([start.join()]),
    queue = [start]
  while (queue.length) {
    const [x, z] = queue.pop()
    for (const [a, b] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const p = [x + a, z + b]
      if (seen.has(p.join()) || !open(...p)) continue
      seen.add(p.join())
      queue.push(p)
    }
  }
  for (let x = 30; x <= 100; x += step)
    for (let z = -1000; z <= -890; z += step) if (open(x, z)) assert.ok(seen.has([x, z].join()), x + ' ' + z)
})
test('Open hillsides are painted as soil, not as paving', () => {
  const used = []
  const canvas = { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill: () => used.push(canvas.fillStyle) }
  const pts = [{ x: 0, z: 0 }, { x: 9, z: 0 }, { x: 9, z: 9 }]
  paintSurfaces(canvas, [{ type: 'surface', kind: 'gravel', pts, rings: [pts] }], false)
  assert.deepEqual(used, [keys.yard])
})
