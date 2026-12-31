import test from 'node:test'
import assert from 'node:assert/strict'
import { motherArmenia, prepareSilhouette, refineStatue } from '../src/sighthillsStatue.js'

test('The hill keeps only the silhouette from a distance and prepares both original meshes in slices', () => {
  const seen = []
  let time = 0
  const approach = refineStatue((level, mesh) => seen.push([level, mesh]), () => time += 0.2)
  approach(2100)
  assert.equal(time, 0)
  approach(505)
  assert.equal(seen.length, 0)
  approach(850)
  for (let i = 0; i < 350; i++) approach(505)
  assert.equal(seen.length, 1)
  for (let i = 0; i < 350; i++) approach(290)
  assert.equal(seen.length, 2)
  assert.deepEqual(seen.map(q => q[0]), [0.5, 1])
  for (const [level, mesh] of seen) assert.deepEqual(mesh, motherArmenia(level))
  approach(2200)
  approach(5)
  assert.equal(seen.length, 2)
})

test('A direct visit finishes the necessary levels before the first picture', () => {
  const seen = []
  let time = 0
  const approach = refineStatue(level => seen.push(level), () => time += 10)
  approach(95)
  assert.deepEqual(seen, [0.5])
  approach(32)
  assert.deepEqual(seen, [0.5, 1])
  const nearby = []
  refineStatue(level => nearby.push(level), () => time += 10)(20)
  assert.deepEqual(nearby, [0.5, 1])
})

test('The first visible silhouette matches on fast approach, U-turn and direct arrival', () => {
  const expected = motherArmenia(0)
  let ticks = 0
  const pending = prepareSilhouette(() => ticks += 0.5)
  pending.approach(390)
  pending.approach(-30)
  assert.equal(ticks, 0)
  assert.deepEqual(pending.take(), expected)
  pending.approach(235)
  assert.ok(ticks > 0 && ticks < 3)
  pending.approach(280)
  for (let i = 0; i < 400; ++i) pending.approach(100)
  const ready = ticks
  pending.approach(1)
  assert.equal(ticks, ready)
  assert.deepEqual(pending.take(), expected)
  pending.approach(6)
  assert.deepEqual(pending.take(), expected)
})
