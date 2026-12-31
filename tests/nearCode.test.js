// Sights whose code comes only when somebody gets near to them.
import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { ahead, beside, nearCode, quietly, sightsBeside } from '../src/nearCode.js'
import { districtTravel } from '../src/districtTravel.js'

const settle = () => new Promise((ok) => setTimeout(ok))
const quiet = async (name, work) => {
  const before = console[name]
  console[name] = () => {}
  try {
    await work()
  } finally {
    console[name] = before
  }
}
test('nothing is asked for from far away, and only once from near', async () => {
  let asked = 0, built = 0, ran = 0
  const run = nearCode(null, (p) => p.d, 500, () => (built++, () => ran++), { get: async () => void asked++, list: [] })
  run({ d: 501 + ahead })
  assert.equal(asked, 0)
  run({ d: 499 + ahead })
  run({ d: 0 })
  await settle()
  assert.deepEqual([asked, built, ran], [1, 1, 0])
  run({ d: 5000 })
  assert.equal(ran, 1, 'from then on it decides itself what to show')
})
test('a lost connection is tried again after a while', () => quiet('warn', async () => {
  let time = 0, asked = 0
  const run = nearCode(null, () => 0, 0, () => null, { get: async () => { if (++asked === 1) throw new Error('lost') }, now: () => time, list: [] })
  run({})
  await settle()
  run({})
  assert.equal(asked, 1)
  time = 6e3
  run({})
  await settle()
  assert.equal(asked, 2)
}))
test('an error while a sight is built does not stop the city', () => quiet('error', async () => {
  let built = 0
  const run = nearCode(null, () => 0, 0, () => { built++; throw new Error('broken') }, { get: async () => ({}), list: [] })
  run({})
  await settle()
  for (let i = 0; i < 3; i++) run({})
  assert.equal(built, 1)
}))

const trip = (list, limit) => {
  const seen = [], arrived = []
  const travel = districtTravel({
    view: { show: (name) => seen.push(name), hide: () => seen.push('hide'), progress() {}, fail: () => seen.push('fail') },
    ready: () => true, load: async () => true, cancel() {}, reset() {}, here: () => ({ x: 0, z: 0 }), restore() {}, sights: sightsBeside(list, limit),
  })
  const go = (p) => {
    if (!travel.request(p, 'Metro', () => go(p))) arrived.push(p)
  }
  return { go, seen, arrived, travel }
}
test('a journey to an entrance waits for its drawing, any other one does not', async () => {
  const list = []
  let come
  nearCode(null, (p) => p.x, 900, () => null, { get: () => new Promise((ok) => (come = ok)), list })
  const { go, seen, arrived } = trip(list)
  go({ x: beside + 10, z: 0 })
  assert.equal(arrived.length, 1)
  assert.deepEqual(seen, [])
  go({ x: 5, z: 0 })
  await settle()
  assert.equal(arrived.length, 1)
  come({})
  await settle()
  assert.equal(arrived.length, 2)
  assert.deepEqual(seen, ['Metro', 'hide'])
  go({ x: 5, z: 0 })
  assert.equal(arrived.length, 3, 'the second time at once')
})
test('a journey ends all the same when the drawing is lost or slow', () => quiet('warn', async () => {
  for (const get of [async () => { throw new Error('lost') }, () => new Promise(() => {})]) {
    const list = []
    nearCode(null, () => 0, 0, () => null, { get, list })
    const { go, seen, arrived } = trip(list, 5)
    go({ x: 0, z: 0 })
    await new Promise((ok) => setTimeout(ok, 30))
    assert.equal(arrived.length, 1)
    assert.deepEqual(seen, ['Metro', 'hide'])
  }
}))
test('a sight is built hidden, made ready, and only then shown', async () => {
  const log = [], place = { visible: true, userData: { arrive: () => log.push('built ' + place.visible) } }
  let here = false, warmed
  const show = quietly(() => { place.visible = true }, { places: [place], away: (p) => p.d, seen: 100, here: () => here, warm: () => new Promise((ok) => (warmed = ok)) })
  assert.equal(place.visible, false)
  show({ d: 0 })
  assert.deepEqual(log, [], 'not without its streets')
  here = true
  show({ d: 101 + ahead })
  assert.deepEqual(log, [], 'not from far away')
  show({ d: 99 + ahead })
  show({ d: 50 })
  assert.deepEqual(log, ['built false'])
  assert.equal(place.visible, false)
  warmed()
  await settle()
  show({ d: 50 })
  assert.equal(place.visible, true)
})
test('a sight that cannot be made ready is shown all the same', () => quiet('warn', async () => {
  for (const warm of [async () => { throw new Error('lost') }, () => new Promise(() => {})]) {
    let ran = 0
    const show = quietly(() => ran++, { places: [{ userData: {} }], away: () => 0, seen: 1, here: () => true, warm, limit: 5 })
    show({})
    await new Promise((ok) => setTimeout(ok, 30))
    show({})
    assert.equal(ran, 1)
  }
}))
test('a barrier on the road does not wait for a sight', () => {
  const list = []
  nearCode(null, () => 0, 0, () => null, { get: () => new Promise(() => {}), list })
  const { seen, travel } = trip(list)
  travel.barrier({ x: 0, z: 0 })
  assert.deepEqual(seen, [])
})
test('the city does not carry the drawings of the metro from the start', () => {
  const src = new URL('../src/', import.meta.url), start = new Set(), queue = ['main.js', 'game.js', 'centrePlaces.js']
  // Every file that comes with the first ones, however it is written and through whichever others.
  while (queue.length) {
    const name = queue.pop()
    if (start.has(name) || !existsSync(new URL(name, src))) continue
    start.add(name)
    const text = readFileSync(new URL(name, src), 'utf8')
    for (const [, file] of text.matchAll(/^(?:import|export|\})[^'"()]*?['"]\.\/([\w-]+\.js)['"]/gm)) queue.push(file)
  }
  for (const name of ['places.js', 'metroGates.js', 'engine.js', 'metroCuts.js']) assert.ok(start.has(name), name)
  for (const name of ['metroRails', 'metroVisit', 'metroGateKit', 'metroTrain', 'outingStage', 'sevanVisit', 'sevanMeetingCar', 'brutentsVisit', ...['Baghramyan', 'Barekamutyun', 'David', 'Andranik', 'Youth'].map((q) => 'metroGate' + q)])
    assert.ok(!start.has(name + '.js'), name)
  // Asking for all of three by name puts all of it into the start.
  assert.doesNotMatch(readFileSync(new URL('sevanMeeting.js', src), 'utf8'), /import\('three'\)/)
})
