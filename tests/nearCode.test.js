// Sights whose code comes only when somebody gets near to them.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { ahead, nearCode } from '../src/nearCode.js'

const settle = () => new Promise((ok) => setTimeout(ok))
test('nothing is asked for from far away, and only once from near', async () => {
  let asked = 0, built = 0, ran = 0
  const run = nearCode(null, (p) => p.d, () => (built++, () => ran++), { get: async () => void asked++ })
  run({ d: ahead + 1 })
  assert.equal(asked, 0)
  run({ d: ahead - 1 })
  run({ d: 0 })
  await settle()
  assert.deepEqual([asked, built], [1, 1])
  run({ d: 5000 })
  assert.equal(ran, 1, 'from then on it decides itself what to show')
})
test('a lost connection is tried again after a while', async () => {
  let time = 0, asked = 0
  const warn = console.warn
  console.warn = () => {}
  const run = nearCode(null, () => 0, () => null, { get: async () => { if (++asked === 1) throw new Error('lost') }, now: () => time })
  run({})
  await settle()
  console.warn = warn
  run({})
  assert.equal(asked, 1)
  time = 6e3
  run({})
  await settle()
  assert.equal(asked, 2)
})
test('the city does not carry the drawings of the metro from the start', () => {
  const src = (name) => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
  for (const name of ['places.js', 'metroGates.js', 'game.js', 'main.js', 'metroCuts.js', 'metroPlan.js'])
    assert.doesNotMatch(src(name), /^import .*from '\.\/(metroRails|metroRailsKit|metroGate(Baghramyan|Barekamutyun|David|Andranik|Youth|Kit)|metroVisit)\.js'/m, name)
  // Asking for all of three by name puts all of it into the start.
  assert.doesNotMatch(src('sevanMeeting.js'), /import\('three'\)/)
})
