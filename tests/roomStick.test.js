import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

// The styles are for the browser.
registerHooks({
  load: (url, context, next) =>
    url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context),
})
const { withStick, roomStick } = await import('../src/roomStick.js')

test('The stick answers for the walking keys, halfway for half a push', () => {
  const stick = { x: 0, y: 0, run: false }
  const down = new Set()
  const held = withStick((...codes) => codes.some((k) => down.has(k)), stick)
  assert.equal(held('KeyW') - held('KeyS'), 0)
  stick.y = -0.5
  stick.x = 1
  assert.equal(held('KeyW') - held('KeyS'), 0.5)
  assert.equal(held('KeyD') - held('KeyA'), 1)
  assert.equal(held('ShiftLeft', 'ShiftRight'), 0)
  assert.equal(held('ArrowLeft'), 0)
  stick.run = true
  assert.equal(held('ShiftLeft', 'ShiftRight'), 1)
  down.add('KeyW')
  assert.equal(held('KeyW'), 1)
})

test('The stick shows only where you steer, and lets go when it leaves', () => {
  const plain = () => ({
    style: {},
    classList: { toggle() {} },
    append(child) {
      this.firstElementChild = child
    },
  })
  globalThis.document = { createElement: plain, body: { append: (pad) => (shown = pad) } }
  globalThis.matchMedia = () => ({ matches: false })
  let shown
  const stick = { x: 1, y: -1, run: false }
  const room = { steers: false }
  const pad = roomStick(stick, [room])
  pad.update()
  assert.equal(shown.hidden, true)
  room.steers = true
  pad.update()
  assert.equal(shown.hidden, false)
  assert.equal(stick.y, -1, 'a thumb already pushing keeps pushing')
  room.steers = false
  pad.update()
  assert.equal(shown.hidden, true)
  assert.deepEqual([stick.x, stick.y], [0, 0])
})
