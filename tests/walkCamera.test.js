import { test } from 'node:test'
import assert from 'node:assert/strict'
import { walkCamera } from '../src/walkCamera.js'

const view = {
  p: { x: 0, z: 0 }, x: 0, z: 4.72, base: 0, y: 1.92, limit: 1,
  cars: [{ pos: { x: 0, y: 0, z: 2.6 } }], dt: 1 / 60, canLift: true,
}
// Recorded hood and roof heights on a walk past the Republic Square sedan.
const sedan = (_, x, z) => [1.038, 1.231, 1.446, 1.518, 1.518, 1.518][Math.round((z / view.z - 0.16) / 0.06)] ?? -Infinity
const open = () => false

test('walk past a sedan and keep the character in frame across the next gap', () => {
  const cam = walkCamera(sedan, open)
  const first = cam.step(view)
  assert.ok(first.lift > 0 && first.lift < 0.1)
  for (let i = 0; i < 25; i++) cam.step(view)
  const above = cam.step(view)
  assert.equal(above.visible, true)
  assert.equal(above.reach, 1)
  assert.ok(above.lift > 0.33 && above.lift < 0.35)
  const next = cam.step({ ...view, cars: [] })
  assert.ok(next.lift > 0 && next.lift < above.lift)
  assert.equal(next.visible, true)
  cam.reset()
  assert.deepEqual(cam.step({ ...view, cars: [] }), { reach: 1, lift: 0, visible: true })
})
test('respect low ceilings, high vehicles, existing walls and aiming', () => {
  const ceiling = (x, z, r, y) => y > 2
  assert.equal(walkCamera(sedan, ceiling).step(view).lift, 0)
  assert.ok(walkCamera(sedan, ceiling).step(view).reach < 0.2)
  const tall = walkCamera(() => 3.1, open).step(view)
  assert.equal(tall.visible, false)
  assert.equal(tall.lift, 0)
  assert.equal(walkCamera(sedan, open).step({ ...view, limit: 0.4 }).reach, 0.4)
  assert.equal(walkCamera(sedan, open).step({ ...view, canLift: false }).lift, 0)
})
test('one fluctuating collision sample cannot flash the walker on and off', () => {
  const cam = walkCamera(sedan, open)
  const step = (limit) => cam.step({ ...view, cars: [], limit })
  for (const f of [0.263, 0.203, 0.263, 0.203]) assert.equal(step(f).visible, true)
  assert.equal(step(0.14).visible, false)
  for (const f of [0.203, 0.14, 0.203]) assert.equal(step(f).visible, false)
  const back = step(1)
  assert.ok(back.visible && back.reach < 0.5)
  assert.equal(step(0).reach, 0)
  cam.reset()
  assert.equal(step(1).reach, 1)
})
