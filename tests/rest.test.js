import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { restful } from '../src/rest.js'
import { frameBudget } from '../src/frameBudget.js'

const screens = [50, 60, 75, 90, 100, 120, 144, 165, 240]

// Count the pictures drawn in a second at a given screen speed, and for how
// many refreshes of the screen each of them stays.
function second(rest, from, rate, { focused = true, busy = false, shake = 0 } = {}) {
  let drawn = 0,
    last = null
  const held = new Set()
  for (let i = 0; i < rate; i++) {
    const now = from + (i * 1000) / rate + (i % 3) * shake
    if (rest.skip(now, focused, busy)) continue
    drawn++
    if (last !== null) held.add(i - last)
    last = i
  }
  return { drawn, held: [...held], longest: (Math.max(...held) * 1000) / rate }
}
test('Playing is smooth on every screen: enough pictures, all shown equally long', () => {
  const pictures = screens.map((rate) => {
    // Browsers round these times, so they are never quite even.
    const { drawn, held } = second(restful(), 1000, rate, { shake: 0.2 })
    assert.equal(held.length, 1, `${rate} Hz shows pictures for ${held} refreshes`)
    return drawn
  })
  assert.deepEqual(pictures, [50, 60, 75, 90, 100, 60, 72, 83, 80])
})
test('No screen speed makes Auto take a good computer for a slow one', () => {
  for (const rate of screens) {
    const rest = restful(),
      quality = frameBudget('Auto')
    let last = 0
    for (let now = 0; now < 20000; now += 1000 / rate) {
      if (rest.skip(now, true, true)) continue
      quality.sample(now - last)
      last = now
    }
    assert.equal(quality.scale, 1, `${rate} Hz`)
  }
})
test('Next to another window the city goes on, and it is back at full speed on focus', () => {
  const rest = restful()
  for (const from of [1000, 5000, 60000]) assert.ok(second(rest, from, 120, { focused: false }).drawn >= 18)
  rest.touch(62000)
  assert.equal(rest.skip(62000, true, false), false)
  assert.equal(second(rest, 62020, 60).drawn, 60)
})
test('An unfocused view slows to about 20 and an idle one to about 30, on every screen', () => {
  for (const rate of screens) {
    const other = second(restful(), 1000, rate, { focused: false })
    assert.ok(other.drawn >= 20 && other.drawn <= 26, `${rate} Hz draws ${other.drawn}`)
    // Longer steps would slow the city down, see the clamp in game.js.
    assert.ok(other.longest <= 55, `${rate} Hz waits ${other.longest} ms`)
    const idle = second(restful(), 200000, rate)
    assert.ok(idle.drawn >= 25 && idle.drawn <= 38, `${rate} Hz draws ${idle.drawn}`)
    assert.equal(other.held.length + idle.held.length, 2)
  }
})
test('A computer slows down after a minute without input, not sooner', () => {
  const rest = restful()
  assert.equal(second(rest, 58900, 60).drawn, 60)
  assert.equal(rest.resting, false)
  assert.ok(second(rest, 60100, 60).drawn <= 31)
  assert.equal(rest.resting, true)
})
test('Watching a show counts as playing, and one touch brings back full speed', () => {
  const rest = restful()
  assert.equal(second(rest, 200000, 60, { busy: true }).drawn, 60)
  assert.equal(second(rest, 400000, 60).drawn, 30)
  assert.equal(rest.resting, true)
  rest.touch(401000)
  assert.equal(second(rest, 401000, 60).drawn, 60)
  assert.equal(rest.resting, false)
})
