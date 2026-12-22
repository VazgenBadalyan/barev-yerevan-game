import { test } from 'node:test'
import assert from 'node:assert/strict'
import { receptionWalk, floorClear } from '../src/receptionWalk.js'

for (const order of [
  [0, 1],
  [1, 0],
])
  test('Dvin full route, ' + (order[0] ? 'kochari' : 'khorovats') + ' first', () => {
    const r = receptionWalk()
    assert.equal(r.enter(2), false)
    for (const i of [...order, 2]) {
      r.approach(i)
      for (let n = 0; n < 420; n++) {
        r.tick(1 / 60)
        assert.ok(floorClear(r.view.x, r.view.z))
      }
      assert.equal(r.closest(), i)
      assert.equal(r.enter(i), true)
      if (i === 0) {
        for (let n = 0; n < 480; n++) r.tick(1 / 60)
        assert.equal(r.ate, true)
      } else if (i === 1) r.finishedDance()
    }
    assert.equal(r.moving, false)
    assert.ok(r.ate && r.danced)
  })
test('Walk, release, turn and keep out of the kochari line', () => {
  const r = receptionWalk()
  r.down('KeyW')
  for (let i = 0; i < 120; i++) r.tick(1 / 30)
  r.up('KeyW')
  const { z } = r.view
  assert.ok(z > 5 && z < 5.3)
  r.turn(60)
  r.tick(0.05)
  assert.equal(z, r.view.z)
  assert.ok(r.view.yaw > 0)
})

test('Guided walk reaches the toast from behind the cake and past the dinner table', () => {
  for (const [x, z] of [[3.45, 1.45], [4.05, 2.45], [-3.15, 10.25], [-2.95, 10.25]]) {
    const r = receptionWalk()
    r.finishedDance()
    Object.assign(r.view, { x: -2.91, z: 8.17 })
    r.enter(0)
    r.tick(8)
    assert.ok(floorClear(x, z))
    Object.assign(r.view, { x, z })
    assert.equal(r.enter(2), false)
    for (let i = 0; i < 240; i++) {
      r.tick(1 / 30)
      assert.ok(floorClear(r.view.x, r.view.z))
    }
    assert.equal(r.closest(), 2)
    assert.equal(r.enter(2), true)
  }
})
