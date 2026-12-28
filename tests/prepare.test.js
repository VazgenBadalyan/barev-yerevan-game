import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { prepare } from '../src/prepare.js'

// As much of the renderer as the wait needs: which materials there are, and how far
// the program of each one is.
function renderer(programs) {
  const known = new Map(Object.entries(programs))
  return {
    compile: () => new Set(known.keys()),
    properties: { get: (material) => known.get(material) ?? {} },
    throwAway: (material) => known.delete(material),
  }
}
const program = (ready) => ({ currentProgram: { isReady: () => ready() } })
const soon = (ms) => new Promise((ok) => setTimeout(ok, ms, 'still waiting'))

test('Waits for the slowest program', async () => {
  let done = false
  const work = prepare(renderer({ glass: program(() => done), paint: program(() => true) }), {}, {})
  assert.equal(await Promise.race([work, soon(40)]), 'still waiting')
  done = true
  assert.equal(await Promise.race([work, soon(500)]), undefined)
})

test('A material that is thrown away meanwhile stops nothing', async () => {
  const card = renderer({ glass: program(() => false), paint: program(() => false) })
  const work = prepare(card, {}, {})
  card.throwAway('glass')
  assert.equal(await Promise.race([work, soon(40)]), 'still waiting')
  card.throwAway('paint')
  assert.equal(await Promise.race([work, soon(500)]), undefined)
})

test('A program that never gets ready does not keep anybody out', async (t) => {
  let clock = 0
  t.mock.method(performance, 'now', () => clock)
  const work = prepare(renderer({ glass: program(() => false) }), {}, {})
  assert.equal(await Promise.race([work, soon(40)]), 'still waiting')
  clock = 31e3
  assert.equal(await Promise.race([work, soon(500)]), undefined)
})

test('The taxi is finished before the city goes, because they share the glass and the sign', () => {
  const trip = readFileSync(new URL('../src/aragatsVisit.js', import.meta.url), 'utf8')
  const taxi = trip.indexOf('await step(cab.whole())'), gone = trip.indexOf('await step(makeRoom(')
  assert.ok(taxi > 0 && gone > taxi)
  assert.ok(!trip.includes('compileAsync'))
})
