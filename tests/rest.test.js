import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { restful } from '../src/rest.js'

// Count the pictures drawn in a second at a given screen speed.
function second(rest, from, rate, focused = true, busy = false) {
  let drawn = 0,
    longest = 0,
    last = from
  for (let i = 0; i < rate; i++) {
    const now = from + (i * 1000) / rate
    if (rest.skip(now, focused, busy)) continue
    drawn++
    longest = Math.max(longest, now - last)
    last = now
  }
  return { drawn, longest }
}
test('Playing draws up to 60 pictures a second on high refresh screens', () => {
  for (const rate of [60, 120, 144]) assert.equal(second(restful(), 1000, rate).drawn, 60)
})
test('An unfocused preview stops drawing and resumes immediately on focus', () => {
  const rest = restful()
  assert.ok(second(rest, 1000, 120, false).drawn > 0)
  assert.equal(second(rest, 5000, 120, false).drawn, 0)
  assert.equal(rest.suspended, true)
  rest.touch(6000)
  assert.equal(rest.skip(6000, true, false), false)
  assert.equal(rest.suspended, false)
})
test('An unfocused view slows to 20 FPS before suspending and a focused idle view stays at 30', () => {
  for (const rate of [60, 120]) {
    const away = second(restful(), 1000, rate, false)
    assert.ok(away.drawn >= 18 && away.drawn <= 21)
    // Longer steps would slow the city down, see the clamp in game.js.
    assert.ok(away.longest <= 55)
    assert.equal(second(restful(), 200000, rate).drawn, 30)
  }
})
test('Watching a show counts as playing, and one touch brings back full speed', () => {
  const rest = restful()
  assert.equal(second(rest, 200000, 60, true, true).drawn, 60)
  assert.equal(second(rest, 400000, 60).drawn, 30)
  assert.equal(rest.resting, true)
  rest.touch(401000)
  assert.equal(second(rest, 401000, 60).drawn, 60)
  assert.equal(rest.resting, false)
})
