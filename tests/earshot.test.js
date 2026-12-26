import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { hears, openOverPlayer, quietMessages } from '../src/earshot.js'

test('a message around the player after loading stays an icon while they stand or look around', () => {
  const quiet = quietMessages()
  for (const walk of [3, 3, 3.5, 6, 10, 14.9]) assert.equal(quiet('here', walk), true, walk + ' m')
})
test('it opens when they come right up to it, or walk away and return', () => {
  const near = quietMessages()
  assert.equal(near('a', 9), true)
  assert.equal(near('a', 6), true)
  assert.equal(near('a', 5.4), false)
  assert.equal(near('a', 9), false)
  const back = quietMessages()
  assert.equal(back('a', 1), true)
  assert.equal(back('a', 0.1), true)
  assert.equal(back('a', 15.1), false)
  assert.equal(back('a', 10), false)
})
test('a tap, a shared link and your own new message open at once and stay open', () => {
  const quiet = quietMessages()
  assert.equal(quiet('sent', 0, true), false)
  assert.equal(quiet('sent', 0), false)
  assert.equal(quiet('tapped', 4), true)
  assert.equal(quiet('tapped', 4, true), false)
  assert.equal(quiet('tapped', 4), false)
})
test('a message further away opens as the player walks by, as before', () => {
  const quiet = quietMessages()
  assert.equal(quiet('far', 40), false)
  assert.equal(quiet('far', 10.9), false)
})
test('a message that was clicked opens from any distance while its place is on the screen', () => {
  assert.equal(hears(80, { asked: true, seen: true }), true)
  assert.equal(hears(80, { asked: true, seen: false }), false, 'the player turned away')
  assert.equal(hears(20, { asked: true, seen: false }), true, 'nearby it waits')
  assert.equal(hears(20, { seen: true }), false, 'nobody asked')
  assert.deepEqual([hears(10, {}), hears(14, {}), hears(14, { open: true })], [true, false, true])
})

test('opening a saved message keeps the view and uses the player for off-screen pins, even nearby', () => {
  const camera = new PerspectiveCamera(60, 1, 0.1, 500)
  camera.position.set(3, 2, 4)
  camera.updateMatrixWorld()
  const behind = new Vector3(3, 2, 20)
  const here = hears(16, { asked: true, seen: false })
  assert.equal(openOverPlayer({ here, pos: behind }, camera), true)
  assert.equal(openOverPlayer({ here, pos: new Vector3(18, 2, 0) }, camera), true)
  assert.equal(openOverPlayer({ here: false, pos: new Vector3(3, 2, 164) }, camera), true)
  assert.equal(openOverPlayer({ here: true, pos: new Vector3(3, 2, -42) }, camera), false)
  assert.deepEqual(behind.toArray(), [3, 2, 20])
  assert.deepEqual(camera.position.toArray(), [3, 2, 4])
  assert.deepEqual(camera.quaternion.toArray(), [0, 0, 0, 1])
})
