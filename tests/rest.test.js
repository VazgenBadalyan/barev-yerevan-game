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
test('Playing always draws every picture', () => {
  for (const rate of [60, 120]) assert.equal(second(restful(), 1000, rate).drawn, rate)
})
test('A game in another window or untouched for minutes draws about 20 a second', () => {
  for (const rate of [60, 120]) {
    const away = second(restful(), 1000, rate, false)
    assert.ok(away.drawn >= 18 && away.drawn <= 21)
    // Longer steps would slow the city down, see the clamp in game.js.
    assert.ok(away.longest <= 55)
    assert.ok(second(restful(), 200000, rate).drawn <= 21)
  }
})
test('Watching a show counts as playing, and one touch brings back full speed', () => {
  const rest = restful()
  assert.equal(second(rest, 200000, 60, true, true).drawn, 60)
  assert.ok(second(rest, 400000, 60).drawn <= 21)
  assert.equal(rest.resting, true)
  rest.touch(401000)
  assert.equal(second(rest, 401000, 60).drawn, 60)
  assert.equal(rest.resting, false)
})
