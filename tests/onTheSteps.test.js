import test from 'node:test'
import assert from 'node:assert/strict'
import { levels, rise, run, ground, tyreSurface } from '../src/terrain.js'
import { hill } from '../src/sites.js'

// The shade under a car lies on the edges of the steps, or they cut it into stripes.
test('a tyre on the Cascade knows how far the edges of the steps stand out', () => {
  const [first] = levels
  for (const phase of [3.1, 3.5, 3.9]) {
    const s = first.s + phase * run,
      w = hill.world(-20.6, -s),
      wheel = {}
    tyreSurface(w.x, w.z, wheel)
    // The edges lie on a line of their own, one step above the one people walk on.
    const line = first.y + phase * rise,
      over = wheel.floor + wheel.edges - (line + rise)
    assert.ok(Math.abs(ground(w.x, w.z) - line) < 0.01)
    assert.ok(over > 0.01, 'the shade clears the edges')
    assert.ok(over < 0.06, 'and does not float')
  }
})

test('on flat ground there are no edges', () => {
  const landing = hill.world(-20.6, -(levels[0].end + 9)),
    wheel = { edges: 1 }
  tyreSurface(landing.x, landing.z, wheel)
  assert.equal(wheel.edges, 0)
})
