import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { cityPoint } from '../src/republicPlan.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { museum } from '../src/sightcentreMuseum.js'
import { piers, treads } from '../src/gallerySteps.js'
import { steps } from '../src/sightcentreSteps.js'

const map = makeNetwork(data)
// Sample the facade from the left arches to the right ones.
const c = Math.cos(-0.044), s = Math.sin(-0.044)
const at = (x, z) => cityPoint(7.5 + c * x - s * z, -142 + s * x + c * z)
// Through the arches, and before the piers between them.
const lanes = [-36, -29, -22, -15, -9, 0, 9, 15, 22, 29, 36],
  arches = museum.arches.map((q) => q.x)

test('a car meets the gallery steps before its bumper crosses the first riser', () => {
  for (const x of lanes) {
    const clear = at(x, 5.86), nose = at(x, 5.8), inside = at(x, 5.7)
    assert.equal(map.contact(clear.x, clear.z, 0.93, 0.008), null)
    const hit = map.contact(nose.x, nose.z, 0.93, 0.008)
    assert.ok(hit, 'car at ' + x)
    assert.ok(hit.x * (inside.x - nose.x) + hit.z * (inside.z - nose.z) < 0)
    assert.equal(ground(nose.x, nose.z), 0)
  }
})

test('cars cannot enter the steps sideways, and can drive past either end', () => {
  for (const side of [-1, 1]) {
    const near = at(side * 38.2, 3.9), clear = at(side * 38.5, 3.9)
    assert.ok(map.contact(near.x, near.z, 0.93, 0.008))
    assert.equal(map.contact(clear.x, clear.z, 0.93, 0.008), null)
  }
})

test('people can climb eight treads to the gallery and stop at the entrance', () => {
  for (const x of lanes) {
    const road = at(x, 4.91)
    assert.equal(ground(road.x, road.z), 0)
    for (let j = 7; j >= 0; j--) {
      const p = at(x, 2.37 + j * 0.33)
      const height = (8 - j) * 0.148
      assert.equal(ground(p.x, p.z), height)
      const wheel = {}
      tyreSurface(p.x, p.z, wheel, height)
      assert.equal(wheel.floor, height + 0.008)
      assert.equal(map.contact(p.x, p.z, 0.298, height), null)
      assert.equal(map.solid(p.x, p.z, height), false)
    }
  }
  for (const x of arches) {
    // Under the arch into the walk, and no further than the wall behind it.
    for (const z of [2.1, 1.5, 0.9, 0.3]) {
      const p = at(x, z)
      assert.ok(Math.abs(ground(p.x, p.z) - 1.184) < 1e-9)
      assert.ok(!map.solid(p.x, p.z, 1.184) && !map.contact(p.x, p.z, 0.298, 1.184), `${x}, ${z}`)
    }
    const wall = at(x, -1)
    assert.ok(map.solid(wall.x, wall.z, 1.184))
  }
})

test('each tread ends at its own width, including the flared bottom corners', () => {
  const low = at(37.35, 4.68), side = at(37.45, 4.68), top = at(37.35, 2.37)
  assert.equal(ground(low.x, low.z), 0.148)
  assert.equal(ground(side.x, side.z), 0)
  assert.equal(ground(top.x, top.z), 0)
})

test('the piers between the arches stop a walker', () => {
  assert.equal(piers.length, museum.arches.length + 1)
  for (const q of piers) {
    const p = at(q.x, q.z)
    assert.ok(q.w > 0.8 && map.solid(p.x, p.z, 1.184), `pier at ${q.x}`)
  }
})

test('the steps are drawn where people walk', () => {
  assert.equal(treads.length, steps.count)
  for (const [j, tread] of treads.entries()) {
    assert.ok(Math.abs(tread.height - steps.rise * (steps.count - j)) < 1e-9)
    assert.ok(Math.abs(tread.width - (steps.wide + j * 0.12)) < 1e-9)
    assert.ok(Math.abs(tread.z - (steps.first + (j + 0.5) * steps.run + 0.05)) < 1e-9)
  }
})
