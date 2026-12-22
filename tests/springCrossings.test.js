import test from 'node:test'
import assert from 'node:assert/strict'
import { clearOfSpringWalk, springWalkRoom } from '../src/springCrossings.js'
import { followGap } from '../src/junctions.js'

for (const [name, x, z, dx, dz] of [
  ['Abovyan Street', -6139.8, 3662.6, -0.68, 0.733],
  ['Aram Street', -6102.8, 3609.8, -0.74, -0.67],
  ['Abovyan Street', -6092.9, 3611.8, -0.67, 0.742],
  ['Nalbandyan Street', -5986.2, 3709.7, 0.794, -0.608],
]) {
  test(name + ' at ' + z + ' keeps traffic out of the pedestrian gap, then lets cars move', () => {
    for (const sign of [-1, 1]) {
      const pos = d => ({ x: x - d*dx*sign + 1.7*dz, z: z - d*dz*sign - 1.7*dx })
      const room = (d, p, r = Infinity) => springWalkRoom(name, pos(d), dx*sign, dz*sign, p, r)
      const walker = { x: x + 7*dz, z: z - 7*dx }
      assert.equal(clearOfSpringWalk(name, pos(3.4)), false)
      assert.equal(clearOfSpringWalk(name, pos(8)), true)
      assert.equal(room(12, null), Infinity)
      assert.ok(room(12, null, 14) < 7)
      assert.equal(room(12, null, 2), 2)
      assert.equal(room(12, walker, 0), 0)
      assert.equal(room(-10, walker), Infinity)
      assert.equal(room(2, walker), Infinity)
      for (const hz of [18, 60]) {
        let speed = 8, d = 20
        for (let i = 0; i < 5*hz; i++) {
          speed = followGap(speed, 8, room(d, walker), 1/hz).rolling
          d -= speed/hz
        }
        assert.ok(d > 5.2 && d < 5.65, String(d))
        assert.equal(speed, 0)
        assert.ok(followGap(speed, 8, room(d, null), 1/hz).rolling > 0)
      }
    }
  })
}

test('a van yields before a boosted runner arrives from Seven Springs', () => {
  const street = 'Abovyan Street'
  const dx = -0.68, dz = 0.733
  const player = { x: -6135.5, z: 3682.4 }
  const velocity = { x: -2.93, z: -10.39 }
  const van = { x: -6139.8 - 14 * dx, z: 3662.6 - 14 * dz }
  const room = velocity => springWalkRoom(street, van, dx, dz, player, Infinity, velocity)
  assert.equal(room(), Infinity)
  assert.equal(room({ x: 0, z: 0 }), Infinity)
  assert.equal(room({ x: 2.93, z: 10.39 }), Infinity)
  assert.ok(room(velocity) < 9)
  assert.equal(springWalkRoom(street, van, dx, dz, null, Infinity, velocity), Infinity)
})
