import { test } from 'node:test'
import assert from 'node:assert/strict'
import { push, thumbStick } from '../src/thumbStick.js'

globalThis.innerHeight = 746

// A ring of 190 px whose middle is at 121, 583, as on an iPad on its side.
function ring({ wide = true, size = 190, canRun } = {}) {
  const box = { left: 121 - size / 2, top: 583 - size / 2, width: size, height: size }
  const lit = new Set(), held = new Set(), knob = { style: {} }
  const pad = {
    style: {}, firstElementChild: knob, getBoundingClientRect: () => box, setPointerCapture: (id) => held.add(id), hasPointerCapture: (id) => held.has(id),
    classList: { toggle: (name, on) => (on ? lit.add(name) : lit.delete(name)) },
  }
  const stick = { x: 0, y: 0, run: false }
  thumbStick(pad, stick, { canRun, wide: { matches: wide } })
  const finger = (type) => (clientX, clientY, pointerId = 1) => pad['on' + type]({ pointerId, clientX, clientY })
  return { pad, stick, lit, held, knob, down: finger('pointerdown'), move: finger('pointermove'), up: finger('lostpointercapture') }
}

test('A thumb steers from the middle, and a little shake does not', () => {
  assert.deepEqual(push(0, 0, 50, 0.12).knob, [0, 0])
  assert.equal(push(5, -50, 50, 0.12).x, 0)
  assert.equal(push(5, -50, 50, 0.12).y, -1)
  assert.equal(push(25, 0, 50).x, 0.5)
  assert.ok(push(10, 0, 50, 0.12).x > 0 && push(10, 0, 50, 0.12).x < 0.2)
  // The knob stays inside the ring in every direction, also slantwise.
  assert.ok(Math.abs(Math.hypot(...push(300, -300, 50).knob) - 1) < 1e-9)
  assert.equal(push(300, -300, 50).x, 1)
})

test('On a tablet the ring comes to the thumb and goes back', () => {
  const q = ring()
  q.down(240, 500)
  assert.equal(q.pad.style.transform, 'translate(119px,-83px)')
  assert.deepEqual([q.stick.x, q.stick.y], [0, 0])
  q.move(240, 400)
  assert.equal(q.stick.y, -1)
  q.up(240, 400)
  assert.deepEqual(q.stick, { x: 0, y: 0, run: false })
  assert.equal(q.pad.style.transform, 'none')
})

test('The ring never leaves the screen', () => {
  const q = ring()
  q.down(4, 740)
  assert.equal(q.pad.style.transform, 'translate(' + (103 - 121) + 'px,' + (643 - 583) + 'px)')
})

test('Pushing far past the ring runs until the thumb comes back', () => {
  const q = ring()
  q.down(121, 583)
  q.move(121, 583 - 80)
  assert.equal(q.stick.run, false)
  q.move(121, 583 - 110)
  assert.equal(q.stick.run, true)
  assert.ok(q.lit.has('running'))
  q.move(121, 583 - 90)
  assert.equal(q.stick.run, true)
  q.move(121, 583 - 70)
  assert.equal(q.stick.run, false)
  const car = ring({ canRun: () => false })
  car.down(121, 583)
  car.move(121, 300)
  assert.equal(car.stick.run, false)
})

test('A second finger does not take the stick over', () => {
  const q = ring()
  q.down(121, 583)
  q.move(121, 500)
  q.down(200, 600, 2)
  q.move(200, 700, 2)
  q.up(200, 700, 2)
  assert.equal(q.stick.y, -1)
})

test('A touch that ended without a word does not block the stick', () => {
  const q = ring()
  q.down(121, 583)
  q.move(121, 500)
  q.held.clear()
  q.down(200, 560, 7)
  assert.deepEqual([q.stick.x, q.stick.y], [0, 0])
  q.move(200, 460, 7)
  assert.equal(q.stick.y, -1)
  q.up(200, 460, 7)
  assert.equal(q.stick.y, 0)
})

test('A phone keeps its stick in place and never runs by itself', () => {
  const q = ring({ wide: false, size: 99 })
  q.down(121 + 35, 583)
  assert.equal(q.pad.style.transform, 'none')
  assert.ok(q.stick.x > 0.99)
  assert.match(q.knob.style.transform, /^translate\((28\.9|29)/)
  q.move(121, 300)
  assert.equal(q.stick.run, false)
})
