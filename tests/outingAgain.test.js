import test from 'node:test'
import assert from 'node:assert/strict'
import { alone } from './alone.js'
import { agreed, askedTwice } from '../src/outingPlaces.js'

// answers: what whyClosed() says each time. opens: whether the code of the place is there.
async function walk({ answers = [], opens = [], twice = false, building = null }) {
  const seen = [], pages = [], reopened = [], stages = []
  globalThis.document = { getElementById: () => ({ hidden: false }) }
  const outingStage = (options) => {
    const stage = {
      options, here: false, place: null,
      async begin(build, how) {
        await building?.(stage)
        stage.place = { now: { station: 'david', platform: true } }
        stage.here = true
        seen.push(['here', how])
      },
      close: () => seen.push('close'),
      dispose: async () => seen.push('free'),
    }
    stages.push(stage)
    return stage
  }
  const place = { name: 'The metro', load: async () => { if (opens.shift() === false) throw TypeError('Failed to fetch'); return { default() {} } } }
  const { outings } = await alone('outing.js', {
    outingStage: { outingStage },
    outingPlaces: { outingPlaces: { metro: { ...place, map: true }, sevan: place }, askedTwice: () => twice },
    outingLoading: { outingLoading: () => ({ show() {}, at() {}, hide() {}, failed: (why, again) => (seen.push(why), pages.push(again)) }) },
    whyClosed: { whyClosed: async () => answers.shift() ?? 'here' },
    'outing.css': {},
  })
  const outing = outings({ reopen: (...where) => reopened.push(where), closed: (id, why) => seen.push('counted ' + why), back: () => seen.push('in the city') })
  return { outing, seen, reopened, stages, again: () => pages.at(-1)() }
}
const quiet = (t) => t.mock.method(console, 'error', () => {})

test('A tab from before a release opens the new game and goes straight there, but only once', async (t) => {
  quiet(t)
  const how = { station: 'republic', gate: 0 }
  const old = await walk({ answers: ['renewed'], opens: [false] })
  await old.outing.begin('metro', how)
  assert.deepEqual(old.reopened, [['metro', how]])
  assert.deepEqual(old.seen, ['counted renewed'])
  const anew = await walk({ answers: ['renewed', 'renewed'], opens: [false] })
  await anew.outing.begin('metro', { ...how, anew: true })
  assert.deepEqual(anew.reopened, [])
  assert.equal(anew.seen.at(-1), 'This place didn’t open.')
  await anew.again()
  assert.deepEqual(anew.reopened, [['metro', how]], 'unless you ask for it')
})
test('Without a connection the button waits, and then the page opens again', async (t) => {
  quiet(t)
  const q = await walk({ answers: ['dropped', 'dropped', 'here'], opens: [false] })
  await q.outing.begin('sevan', { mission: 'sevan' })
  assert.equal(q.seen.at(-1), 'The connection dropped.')
  assert.equal(await q.again(), false)
  assert.deepEqual(q.reopened, [])
  await q.again()
  assert.deepEqual(q.reopened, [['sevan', { mission: 'sevan' }]])
})
test('A game that was asked for twice never gets a second one from these places', async (t) => {
  quiet(t)
  const site = 'https://yerevanbarev.com/assets/'
  assert.ok(askedTwice(site + 'index-BCfWVJ2b.js?again=1'))
  assert.ok(!askedTwice(site + 'index-BCfWVJ2b.js'))
  assert.ok(!askedTwice('http://localhost:5173/src/outingPlaces.js?t=1767'))
  const q = await walk({ twice: true, opens: [] })
  await q.outing.begin('sevan', { mission: 'sevan' })
  assert.deepEqual([q.reopened.length, q.stages.length], [1, 0])
  const anew = await walk({ twice: true, answers: ['here'] })
  await anew.outing.begin('sevan', { anew: true })
  assert.deepEqual([anew.reopened.length, anew.stages.length, anew.seen.at(-1)], [0, 0, 'This place didn’t open.'])
})
test('A part that does not come while you are there tells why, or opens the newer game', async (t) => {
  quiet(t)
  const q = await walk({ answers: ['dropped', 'here', 'renewed'] })
  await q.outing.begin('metro', { station: 'republic' })
  const { trouble } = q.stages[0].options, on = { station: 'david', platform: true }
  assert.equal(await trouble(Error('no hall'), on), 'dropped')
  assert.equal(await trouble(Error('no hall'), on), 'here')
  assert.deepEqual(q.reopened, [])
  assert.equal(await trouble(Error('no hall'), on), 'again')
  assert.deepEqual(q.reopened, [['metro', on]])
})
test('When the graphics come back empty you begin again where you are', async () => {
  const q = await walk({})
  await q.outing.begin('metro', { station: 'republic', gate: 1 })
  assert.ok(q.outing.here && q.outing.map)
  q.stages[0].options.again()
  await new Promise((ok) => setTimeout(ok, 20))
  assert.deepEqual(q.seen, [['here', { station: 'republic', gate: 1 }], 'close', 'free', ['here', { station: 'david', gate: 1, platform: true }]])
})
test('A mission of a company that did not agree is nowhere to be found', async () => {
  const book = (say) => alone('missionBook.js', { outingPlaces: { agreed: say } })
  const ids = ({ missions }) => missions.map(([id]) => id)
  assert.ok(['sevan', 'brutents'].every((id) => agreed[id] !== undefined))
  const all = ids(await book({ sevan: true, brutents: true })), one = ids(await book({ sevan: false, brutents: true }))
  assert.deepEqual(all.filter((id) => !one.includes(id)), ['sevan'])
})
