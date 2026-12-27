import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { lamp, stopDistance } from '../src/junctions.js'
import { crossingsOf, giveWay, walkLight } from '../src/walkPlan.js'

const map = makeNetwork(data)
const crossings = crossingsOf(map)

test('Signalled crossings all over the city get lights and room to wait', () => {
  assert.ok(crossings.length > 150, `${crossings.length} crossings`)
  assert.ok(crossings.filter((c) => c.walkable).length > 90)
  assert.ok(crossings.filter((c) => c.posts.every(Boolean)).length > crossings.length * 0.5)
  for (const c of crossings) for (const q of c.posts) if (q) assert.ok(!map.solid(q.x, q.z))
})

test('Nobody walks while the cars across the stripes have green or amber', () => {
  for (const c of crossings.slice(0, 40)) for (let time = 0; time < 48; time += 0.1) {
    const { state, left } = walkLight(c, time)
    if (state) assert.equal(lamp(c.arm, time), 2)
    assert.ok(left >= 0 && left <= 24)
    // Somebody who sets off in the last moment is over before the change.
    if (state === 1 && c.clear < 9) assert.ok(left >= c.clear - 0.01)
  }
})

test('Cars wait behind the stripes, not on them', () => {
  for (const c of crossings) {
    if (c.arm.exit) continue
    const { arm } = c, red = (24 + 15 - arm.offset) % 24
    assert.equal(lamp(arm, red), 2)
    const from = c.up + 25
    const at = { x: arm.node.x - arm.dx * from, z: arm.node.z - arm.dz * from }
    const stop = from - stopDistance([arm], red, at, arm.dx, arm.dz, 5)
    // The car reaches 2.4 m ahead of its middle.
    assert.ok(stop - 2.4 >= c.up + 1.62, `${stop} at ${c.up}`)
  }
})

test('A turning car gives way to people in front of it, then goes', () => {
  const c = crossings.find((c) => c.wide > 4)
  const car = { x: c.x - c.nx * 12 + c.ax * 2, z: c.z - c.nz * 12 + c.az * 2 }
  const room = (feet) => giveWay([{ ...c, feet: feet.map((f) => ({ ...f, ...c.at(f.across, 0) })) }], car, c.nx, c.nz, Infinity)
  assert.equal(room([]), Infinity)
  assert.ok(room([{ across: -1, way: 1 }]) < 8)
  assert.equal(room([{ across: 4, way: 1 }]), Infinity, 'already past the lane')
  assert.ok(room([{ across: 4, way: -1 }]) < 8, 'comes from the other side')
})

test('A driver in the middle of a turn stops for whoever is in front', () => {
  const c = crossings[0], foot = c.at(0, 0)
  const car = { x: foot.x - c.ax * 6, z: foot.z - c.az * 6 }
  const room = giveWay([{ ...c, feet: [{ ...foot, across: 0, way: 1 }] }], car, c.ax, c.az, Infinity)
  assert.ok(room < 3)
})
