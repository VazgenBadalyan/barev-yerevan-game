import test from 'node:test'
import assert from 'node:assert/strict'
import { watchPicture } from '../src/lostPicture.js'

function watched(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 })
  const canvas = new EventTarget(), page = Object.assign(new EventTarget(), { hidden: false }), told = []
  const now = { again: 0 }
  watchPicture(canvas, { page, tell: (...q) => told.push(q), again: () => now.again++ })
  return {
    told, now,
    lose: () => canvas.dispatchEvent(new Event('webglcontextlost')),
    back: () => canvas.dispatchEvent(new Event('webglcontextrestored')),
    look(hidden) {
      page.hidden = hidden
      page.dispatchEvent(new Event('visibilitychange'))
    },
  }
}

test('A picture that comes back lets the walk go on', (t) => {
  const { told, now, lose, back } = watched(t)
  lose()
  t.mock.timers.tick(2000)
  back()
  t.mock.timers.tick(20000)
  assert.deepEqual(told, [[true, 2]])
  assert.equal(now.again, 0)
})

test('A picture that stays away opens the city anew, but only while somebody looks', (t) => {
  const { told, now, lose, look } = watched(t)
  look(true)
  lose()
  t.mock.timers.tick(60000)
  assert.equal(now.again, 0)
  look(false)
  t.mock.timers.tick(4000)
  assert.equal(now.again, 0)
  t.mock.timers.tick(1500)
  assert.equal(now.again, 1)
  assert.equal(told[0][0], false)
  look(true)
  look(false)
  t.mock.timers.tick(20000)
  assert.equal(now.again, 1)
})
