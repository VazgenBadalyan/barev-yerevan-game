import { test } from 'node:test'
import assert from 'node:assert/strict'
import { focusState, capacity, rechargeTime } from '../src/focus.js'

test('a precision click survives release between two frames', () => {
  const f = focusState()
  f.held = true
  f.queue()
  f.held = false
  assert.equal(f.update(0.02).precise, true)
  for (let t = 0; t < 80; t++) f.update(0.02)
  assert.equal(f.shots, 1)
  assert.equal(f.remaining, capacity - 1)
  assert.equal(f.active, false)
})
test('a held action has consistent cadence, runs out and resumes after a full recharge', () => {
  for (const fps of [20, 30, 60, 90, 120, 144]) {
    const f = focusState()
    for (let n = 0; n < fps * 2; n++) f.update(1 / fps, true)
    assert.equal(f.shots, capacity)
    assert.equal(f.remaining, 0)
    assert.ok(f.recharge > 0)
    for (let n = 0; n < fps; n++) f.update(1 / fps, true)
    assert.ok(f.shots >= capacity + 1 && f.shots <= capacity + 2)
    assert.equal(f.recharge, 0)
  }
})
test('manual reload locks out queued clicks and repeated reloads', () => {
  const f = focusState()
  assert.equal(f.reload(), false)
  f.queue()
  f.update(0.01)
  assert.equal(f.reload(), true)
  f.queue()
  assert.equal(f.reload(), false)
  for (let t = 0; t < rechargeTime + 0.2; t += 0.015) f.update(0.015)
  assert.equal(f.shots, 1)
  assert.equal(f.remaining, capacity)
})
test('cancel clears both mouse buttons, latched aim and pending input', () => {
  const f = focusState()
  f.toggled = f.held = f.trigger = true
  f.queue({ x: 0.5, y: 0.5 })
  f.cancel()
  assert.equal(f.aiming, false)
  assert.equal(f.trigger, false)
  assert.equal(f.update(0.03), undefined)
  assert.equal(f.shots, 0)
})
