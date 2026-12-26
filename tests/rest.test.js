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
test('Next to another window the city goes on, and it is back at full speed on focus', () => {
  const rest = restful()
  for (const from of [1000, 5000, 60000]) assert.ok(second(rest, from, 120, false).drawn >= 18)
  rest.touch(62000)
  assert.equal(rest.skip(62000, true, false), false)
  assert.equal(second(rest, 62020, 60).drawn, 60)
})
test('An unfocused view slows to 20 FPS and a focused idle view stays at 30', () => {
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
