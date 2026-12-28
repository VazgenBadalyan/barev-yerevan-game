import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, saryan } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { ground } from '../src/terrain.js'
import { drawnRise, fromSteps, halfStair, laneSteps, topLevel, topStart, uphill, yardSteps } from '../src/saryanRise.js'
import { drawnByHand, kerbPots, potLine, riserAt, terraces } from '../src/saryanStairPlan.js'
import { columns, courses } from '../src/saryanMosaic.js'
import { composersView, stairTop, stairVisit } from '../src/saryanPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const at = (s, t) => {
  const p = fromSteps(s, t)
  return { ...p, y: ground(p.x, p.z) }
}
const free = (p, r) => !net.solid(p.x, p.z, p.y) && !net.contact(p.x, p.z, r, p.y)
// Walks along [s, t] corners in steps of 5 cm and gives back all heights.
function walk(corners) {
  const heights = []
  for (let i = 1; i < corners.length; i++) {
    const [a, b] = [corners[i - 1], corners[i]],
      n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.05)
    for (let k = 0; k <= n; k++) {
      const p = at(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)
      assert.ok(free(p, 0.45), 'blocked at ' + [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
      if (heights.length) assert.ok(Math.abs(p.y - heights.at(-1)) < 0.2, 'a jump of ' + (p.y - heights.at(-1)))
      heights.push(p.y)
    }
  }
  return heights
}

test('One can walk from Saryan Street up the steps to the lanes behind, and it never goes down again', () => {
  const way = walk([[-1, 1.6], [topStart + 2, 1.6], [topStart + 3, 0.5], [32, 0.5], [50, -2], [60, -4]])
  assert.equal(way[0], 0)
  assert.ok(way.at(-1) > 11.5, 'the lane above lies ' + way.at(-1))
  for (let i = 1; i < way.length; i++) assert.ok(way[i] > way[i - 1] - 0.05, 'it goes down again')
  // the short stairs on the right lead to the yard behind number 12
  assert.ok(walk([[topStart + 1.2, 2.6], [24.6, 2.6], [24.6, 7.5]]).at(-1) > topLevel + 0.8)
})

test('The picture has 1,620 tiles on three flights of fifteen risers', () => {
  assert.equal(columns * courses, 1620)
  for (let i = 1; i <= courses; i++) {
    const s = riserAt(i),
      below = at(s - 0.02, 1).y,
      above = at(s + 0.02, 1).y
    assert.ok(Math.abs(above - below - 0.165) < 1e-6, 'riser ' + i)
  }
})

test('A car cannot climb the steps, and nobody walks through their walls, planters and pots', () => {
  for (const t of [-2, 2]) assert.ok(net.contact(at(0.1, t).x, at(0.1, t).z, 0.87, 0))
  assert.ok(net.contact(at(30.4, 0).x, at(30.4, 0).z, 0.87, at(30.4, 0).y))
  for (const s of [1, 5, 9, 14, 20]) for (const t of [-halfStair - 0.2, halfStair + 0.2]) {
    const p = fromSteps(s, t)
    assert.ok(net.solid(p.x, p.z, at(s, 1).y), [s, t].join())
  }
  for (const [a, b] of terraces) assert.ok(net.solid(fromSteps((a + b) / 2, 5.5).x, fromSteps((a + b) / 2, 5.5).z, 0))
  for (const t of kerbPots) assert.ok(net.solid(fromSteps(potLine, t).x, fromSteps(potLine, t).z, 0))
})

test('The hill has no open edge: whoever stands free never has a drop of more than a step beside them', () => {
  const step = 0.6,
    rows = []
  for (let s = 2; s < 60; s += step) {
    const row = []
    for (let t = -172; t < 108; t += step) {
      const p = at(s, t)
      p.free = free(p, 0.45)
      row.push(p)
    }
    rows.push(row)
  }
  rows.forEach((row, i) =>
    row.forEach((p, j) => {
      if (!p.free) return
      for (const q of [row[j + 1], rows[i + 1]?.[j]])
        if (q?.free) assert.ok(Math.abs(p.y - q.y) < 0.5, `s ${(2 + i * step).toFixed(1)}, t ${(j * step - 172).toFixed(1)}: ${p.y} and ${q.y}`)
    }),
  )
})

test('The houses on Saryan Street keep their level, those behind stand on the hill, and roads stay drivable', () => {
  const base = (id) => Math.max(...net.blocks.find((b) => b.id === id).pts.map((p) => elevation(p.x, p.z)))
  for (const id of [482805048, 482805049, 482805050, 217689342, 217689343, 1050741365]) assert.equal(base(id), 0, String(id))
  assert.ok(base(49735125) > 17, 'the House of Composers')
  assert.ok(base(471184225) > 10, 'Demirchyan 27/1')
  for (const { a, b, street } of net.edges) {
    const p = uphill(a.x, a.z),
      q = uphill(b.x, b.z)
    if ([p, q].some((v) => v.s < 0 || v.s > 130 || v.t < -160 || v.t > 100)) continue
    const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 4)
    for (let i = 0; i < n; i++) {
      const y = (k) => elevation(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n),
        long = Math.hypot(a.x - b.x, a.z - b.z) / n
      assert.ok(Math.abs(y(i + 1) - y(i)) / long < 0.22, `${street.en || 'a lane'} near ${a.x}, ${a.z}`)
    }
  }
})

test('The drawn ground stays under the landing and the short stairs', () => {
  for (let s = 1; s < laneSteps.s + 3; s += 0.5)
    for (let t = -halfStair; t < yardSteps.t + 1.8; t += 0.5) {
      const p = fromSteps(s, t),
        floor = s < topStart ? (Math.abs(t) < halfStair ? ground(p.x, p.z) : null) : topLevel
      if (floor === null || (s > laneSteps.s && Math.abs(t) > 1.9) || (t > halfStair && (s < yardSteps.s0 || s > yardSteps.s1))) continue
      assert.ok(drawnRise(p.x, p.z, elevation(p.x, p.z)) < floor + 0.01, [s, t].join())
    }
})

test('The map offers the steps, the view from the top and the House of Composers, with the names of artist and makers', () => {
  for (const stop of [stairVisit, stairTop, composersView]) {
    assert.ok(saryan.includes(stop), stop.name)
    assert.match(stop.hy, /[Ա-ֆ]/)
    const p = stop.lookout
    assert.ok(free({ ...p, y: ground(p.x, p.z) }, 0.45), stop.name)
  }
  assert.match(stairVisit.guide, /Martiros Saryan.*Mane Tiles/)
  const { s, t } = uphill(stairTop.x, stairTop.z)
  assert.ok(s > topStart && s < laneSteps.s && Math.abs(t) < halfStair)
  assert.equal(composersView.id, 49735125)
  for (const id of drawnByHand) assert.ok(net.blocks.some((b) => b.id === id), String(id))
})
