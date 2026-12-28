import assert from 'node:assert/strict'
import test from 'node:test'
import { atOnce, inTurn, whenItsTurn } from '../src/extras.js'

function turns(options = {}) {
  const clock = { now: 0 }, begun = []
  return { clock, begun, ...inTurn({ begin: (n) => begun.push(n), rest: 1000, now: () => clock.now, ...options }) }
}

test('Extras come one after another, with a rest in between', () => {
  const { may, done, clock, begun } = turns()
  assert.equal(may('shadows'), 'later')
  assert.equal(may('people'), 'now')
  assert.deepEqual(begun, [1])
  // Asking again does not write it down again, and nobody else gets a turn.
  assert.equal(may('people'), 'now')
  assert.equal(may('shadows'), 'later')
  assert.deepEqual(begun, [1])
  done('shadows')
  assert.equal(may('shadows'), 'later')
  done('people')
  assert.equal(may('shadows'), 'later')
  clock.now = 1000
  assert.equal(may('reflections'), 'later')
  assert.equal(may('shadows'), 'now')
  done('shadows')
  clock.now = 2000
  assert.equal(may('reflections'), 'now')
  done('reflections')
  clock.now = 3000
  assert.equal(may('pictures'), 'now')
  done('pictures')
  clock.now = 4000
  assert.equal(may('animals'), 'now')
  assert.deepEqual(begun, [1, 2, 3, 4, 5])
  done('animals')
  assert.deepEqual(begun, [1, 2, 3, 4, 5, 6])
})

test('A phone goes without the extras that were too much for it', () => {
  const { may, done, clock, begun } = turns({ most: 1 })
  assert.equal(may('shadows'), 'never')
  assert.equal(may('pictures'), 'never')
  assert.equal(may('people'), 'now')
  done('people')
  clock.now = 1e6
  assert.equal(may('shadows'), 'never')
  assert.equal(may('animals'), 'never')
  assert.deepEqual(begun, [1, 6])
  const none = turns({ most: 0 })
  assert.equal(none.may('people'), 'never')
  assert.deepEqual(none.begun, [])
})

test('Work waits for its turn, and a failure does not hold up the rest', async () => {
  const q = turns({ rest: 0 }), order = []
  const wait = () => new Promise((ok) => setImmediate(ok))
  const second = whenItsTurn(q, 'shadows', () => order.push('shadows'), wait)
  const first = whenItsTurn(q, 'people', async () => {
    await wait()
    order.push('people')
    throw Error('No connection')
  }, wait)
  await assert.rejects(first)
  await second
  assert.deepEqual(order, ['people', 'shadows'])
  assert.equal(await whenItsTurn(turns({ most: 0 }), 'people', () => assert.fail(), wait), undefined)
  // A computer gets everything at once.
  assert.equal(await whenItsTurn(atOnce, 'pictures', () => 'here'), 'here')
})

test('People who hang on the way do not hold up the others for ever', () => {
  const { may, done, clock, begun } = turns({ rest: 1000 })
  assert.equal(may('people'), 'now')
  clock.now = 29e3
  assert.equal(may('shadows'), 'later')
  clock.now = 31e3
  assert.equal(may('shadows'), 'later')
  clock.now = 32e3
  assert.equal(may('shadows'), 'now')
  // They arrive after all, and that changes nothing for the next.
  done('people')
  assert.equal(may('reflections'), 'later')
  // The others only wait for the picture, which stops while nobody looks.
  clock.now = 1e6
  assert.equal(may('reflections'), 'later')
  done('shadows')
  assert.deepEqual(begun, [1, 2])
})

test('Once a phone has let go of the city, only the people still come', async () => {
  const early = turns()
  early.stop()
  assert.equal(early.may('shadows'), 'never')
  assert.equal(early.may('people'), 'now')
  early.done('people')
  early.clock.now = 1000
  assert.equal(early.may('shadows'), 'never')
  const late = turns()
  late.may('people')
  late.done('people')
  late.clock.now = 1000
  assert.equal(late.may('shadows'), 'now')
  late.stop()
  late.done('shadows')
  late.clock.now = 2000
  // Whoever waits for a turn hears it too, and does not wait for ever.
  assert.equal(await whenItsTurn(late, 'pictures', () => 'sharp', () => Promise.resolve()), undefined)
  assert.deepEqual(late.begun, [1, 2])
  atOnce.stop()
  assert.equal(atOnce.may('pictures'), 'now')
})
