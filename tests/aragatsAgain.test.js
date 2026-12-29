import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { alone } from './alone.js'
import { whyClosed } from '../src/whyClosed.js'

globalThis.location = { pathname: '/play' }
const running = 'https://yerevanbarev.com/assets/index-BCfWVJ2b.js?again=1'
const page = (game, ok = true) => async () => ({ ok, status: ok ? 200 : 503, text: async () => `<script data-game="./assets/${game}.js"></script><link href="./assets/index-u2jaHkCH.css">` })

test('The page tells a lost connection from a site that was renewed', async () => {
  const asked = []
  const why = (ask, patience) => whyClosed({ running, ask: (...how) => (asked.push(how), ask()), patience })
  assert.equal(await why(page('index-BCfWVJ2b')), 'here')
  assert.equal(await why(page('index-pfVZL9-c')), 'renewed')
  assert.equal(await why(page('index-pfVZL9-c', false)), 'dropped')
  assert.equal(await why(async () => { throw TypeError('Failed to fetch') }), 'dropped')
  assert.equal(await why(() => new Promise(() => {}), 20), 'dropped', 'nobody waits forever')
  assert.deepEqual(asked[0], ['/play', { cache: 'no-store' }], 'never an answer from before')
  // Run from the sources there is no name to compare.
  assert.equal(await whyClosed({ running: 'http://localhost:5173/src/whyClosed.js', ask: page('index-pfVZL9-c') }), 'here')
})

// answers: what the site says each time. opens: whether the mountain's file is there.
async function walk({ answers, opens = [], alone: letGo = false, inside = false }) {
  const seen = [], pages = [], file = { get aragatsVisit() { return visit } }
  const visit = ({ stuck }) => ({
    async begin(...how) {
      seen.push(['up', ...how])
      if (inside && !opens.shift()) await stuck(Error('no map'))
    },
    close: () => seen.push('close'),
    dispose: async () => seen.push('free'),
  })
  if (!inside) Object.defineProperty(file, 'aragatsVisit', { get() { if (opens.shift()) return visit; throw TypeError('Failed to fetch') } })
  globalThis.document = { getElementById: () => ({ hidden: false }) }
  const loading = { show() {}, at() {}, hide: () => seen.push('hide'), prepare() {}, failed: (why, again) => (seen.push(why), pages.push(again)), snowed: (go) => (seen.push('snow'), pages.push(go)) }
  const { aragatsTrip } = await alone('aragats.js', { aragatsVisit: file, aragatsLoading: { aragatsLoading: () => loading }, whyClosed: { whyClosed: async () => answers.shift() }, 'aragats.css': {} })
  const reopened = []
  const trip = aragatsTrip({ away() {}, cityReady: () => true, leave: () => seen.push('in the city'), alone: () => letGo, reopen: (...where) => reopened.push(where), closed: (why) => seen.push('counted ' + why) })
  const rest = () => new Promise((ok) => setTimeout(ok, 130))
  return { trip, seen, reopened, rest, again: () => pages.at(-1)() }
}
const quiet = (t) => t.mock.method(console, 'error', () => {})

test('A tab from before a release opens the new game and goes straight up, but only once', async (t) => {
  quiet(t)
  const at = { x: 1, z: 2 }
  const old = await walk({ answers: ['renewed'] })
  await old.trip.begin(false, 'storm', at)
  await old.rest()
  assert.deepEqual(old.reopened, [[null, [false, 'storm', at]]], 'to the same mission and message')
  assert.deepEqual(old.seen, ['counted renewed'])
  // The new page did not help: it never goes round in circles.
  const anew = await walk({ answers: ['renewed', 'here'] })
  await anew.trip.begin(false, 'storm', at, { anew: true })
  await anew.rest()
  assert.deepEqual(anew.reopened, [])
  assert.deepEqual(anew.seen, ['counted renewed', 'Mount Aragats didn’t open.'])
  anew.again()
  await anew.rest()
  assert.equal(anew.reopened.length, 1, 'unless you ask for it')
})
test('After a lost connection you try again on the same page', async (t) => {
  quiet(t)
  for (const inside of [false, true]) {
    const q = await walk({ answers: ['dropped', 'dropped'], opens: [false, false, true], inside })
    await q.trip.begin(true, null, null)
    assert.equal(q.seen.at(-1), 'The connection dropped.')
    q.again()
    await q.rest()
    assert.equal(q.seen.at(-1), 'The connection dropped.')
    q.again()
    await q.rest()
    assert.deepEqual(q.seen.at(-1), ['up', true, null, null])
    assert.deepEqual(q.reopened, [])
    // Every mountain that did not open is out of memory before the next one comes.
    assert.equal(q.seen.filter((s) => s === 'free').length, inside ? 2 : 0)
  }
})
test('A browser that never asks twice for the same file gets a new page', async (t) => {
  quiet(t)
  const q = await walk({ answers: ['dropped', 'here'] })
  await q.trip.begin()
  q.again()
  await q.rest()
  assert.deepEqual(q.reopened, [[null, [false, null, null]]])
  assert.equal(q.trip.leave(), false, 'the new page is on its way')
})
test('Whoever turns back meanwhile stays in the city', async (t) => {
  quiet(t)
  let tell
  const q = await walk({ answers: [new Promise((ok) => (tell = ok))] })
  const going = q.trip.begin()
  await q.rest()
  assert.equal(q.trip.leave(), true)
  tell('renewed')
  await going
  await q.rest()
  assert.deepEqual([q.reopened, q.seen], [[], ['hide', 'in the city']])
})
test('A phone that has let go of Yerevan needs a new page to try again', async (t) => {
  quiet(t)
  const q = await walk({ answers: ['dropped'], opens: [false], inside: true, alone: true })
  await q.trip.begin(false, 'aragats')
  q.again()
  await q.rest()
  assert.deepEqual(q.reopened, [[null, [false, 'aragats', null]]])
  assert.deepEqual(q.seen.slice(-2), ['close', 'free'])
})
test('In winter you make it summer first, or stay where you are', async () => {
  const q = await walk({ answers: [], opens: [true, true] })
  const go = () => { seen.push('summer'); q.trip.begin(false, 'storm') }, { seen } = q
  q.trip.snowedIn(go)
  assert.equal(q.trip.active, true)
  q.trip.press('Escape')
  assert.equal(q.trip.active, false)
  assert.deepEqual(seen, ['snow', 'hide'], 'nobody was away, so nobody is back')
  q.again()
  assert.deepEqual(seen, ['snow', 'hide'], 'a page that is gone does nothing')
  q.trip.snowedIn(go)
  q.again()
  await q.rest()
  assert.deepEqual(seen.slice(2), ['snow', 'hide', 'summer', ['up', false, 'storm', null]])
})
test('Every way up from the city asks for the season, a link does not', () => {
  const game = readFileSync('src/game.js', 'utf8')
  assert.match(game, /setOff\(\(\) => visitAragats\(false, id\)\)/)
  assert.match(game, /'KeyA'\) setOff\(visitAragats\)/)
  assert.match(game, /callTaxi = \(\) => setOff\(/)
  assert.match(game, /rideToAragats = \(\) => setOff\(/)
  assert.match(game, /onAragats\(q\)\) \{\s*visitAragats\(false, null, q\)/)
  // The season you chose stays: the city is in summer when you come back.
  assert.match(game, /snowedIn\(\(\) => \{\s*changeSeason\(p, 0\)\s*go\(\)/)
})
