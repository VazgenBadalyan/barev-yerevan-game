import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { lamp, stopDistance } from '../src/junctions.js'
import { crossingsOf, offRoad, walkLight, walkTime } from '../src/walkPlan.js'

const map = makeNetwork(data)
const crossings = crossingsOf(map)

test('Signalled crossings all over the city get lights and room to wait', () => {
  assert.ok(crossings.length > 150, `${crossings.length} crossings`)
  assert.ok(crossings.filter((c) => c.posts.every(Boolean)).length > crossings.length * 0.5)
  for (const c of crossings) for (const q of c.posts) if (q) assert.ok(!map.solid(q.x, q.z) && offRoad(map, q, 0.12))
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

test('People set off only when they can finish, over every carriageway', () => {
  const [a, b] = [crossings.find((c) => !c.arm.exit).arm, crossings.findLast((c) => !c.arm.exit).arm]
  let walks = 0
  for (let time = 0; time < 48; time += 0.1) {
    const left = walkTime([a, b], 12, time)
    if (!left) continue
    walks++
    for (let t = 0; t < Math.min(left, 12 / 1.45); t += 0.2) for (const arm of [a, b]) assert.equal(lamp(arm, time + t), 2)
  }
  assert.ok(walkTime([a], 12, 24 + 12 - a.offset) > 8)
  assert.equal(walkTime([a], 12, 24 + 3 - a.offset), 0)
})

test('No walk light stands on the asphalt, also not between two carriageways', () => {
  let alone = 0
  for (const c of crossings) for (const [k, post] of c.posts.entries()) {
    const side = k ? 1 : -1
    // Three metres of ground behind the kerb, otherwise it is only a gap between lanes.
    const room = [0.6, 1.2, 1.8, 2.4].every((s) => offRoad(map, c.at(side * (c.kerbs[k] + s), 0), 0, false))
    if (post) assert.ok(room, `${Math.round(post.x)}, ${Math.round(post.z)}`)
    else alone++
  }
  assert.ok(alone > 0 && alone < crossings.length / 2)
  assert.ok(crossings.every((c) => c.posts.some(Boolean)), 'every crossing has a light somebody can see')
})
