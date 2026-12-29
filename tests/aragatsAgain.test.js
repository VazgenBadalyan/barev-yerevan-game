import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { alone } from './alone.js'
import { whyClosed } from '../src/whyClosed.js'
import { mountainCode } from '../src/aragatsCode.js'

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
  const anew = await walk({ answers: ['renewed'] })
  await anew.trip.begin(false, 'storm', at, { anew: true })
  await anew.rest()
  assert.deepEqual(anew.reopened, [])
  assert.deepEqual(anew.seen, ['counted renewed', 'Mount Aragats didn’t open.'])
  await anew.again()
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
test('When the site is there, one more try happens by itself, and then you decide', async (t) => {
  quiet(t)
  // A browser that never asks twice for the same file, right after the connection is back.
  const safari = await walk({ answers: ['dropped', 'here'], opens: [false, false, true] })
  await safari.trip.begin(false, 'storm')
  safari.again()
  await safari.rest()
  assert.deepEqual(safari.seen.at(-1), ['up', false, 'storm', null])
  assert.deepEqual(safari.reopened, [])
  // Also right after the page was opened anew.
  const anew = await walk({ answers: ['here'], opens: [false, true] })
  await anew.trip.begin(false, null, null, { anew: true })
  await anew.rest()
  assert.deepEqual(anew.seen.at(-1), ['up', false, null, null])
  const broken = await walk({ answers: ['here', 'here'] })
  await broken.trip.begin()
  await broken.rest()
  assert.deepEqual(broken.seen, ['counted here', 'counted here', 'Mount Aragats didn’t open.'])
  await broken.again()
  await broken.rest()
  assert.deepEqual(broken.reopened, [[null, [false, null, null]]])
  assert.equal(broken.trip.leave(), false, 'the new page is on its way')
})
test('The next try asks for the file under an address the browser has not seen', async () => {
  const site = 'https://yerevanbarev.com/assets/', asked = []
  // As it stands in the built game.
  const first = Object.assign(async () => { throw TypeError('Failed to fetch') }, { toString: () => '()=>XU0(()=>import("./aragatsVisit-ZP_juo-B.js"),[],import.meta.url)' })
  const code = mountainCode({ first, running: site + 'index-BCfWVJ2b.js', get: async (url) => { asked.push(url); if (asked.length < 2) throw TypeError('Load failed'); return 'mountain' } })
  await assert.rejects(code())
  await assert.rejects(code())
  assert.equal(await code(), 'mountain')
  assert.equal(await code(), 'mountain')
  assert.deepEqual(asked, [1, 2].map((n) => `${site}aragatsVisit-ZP_juo-B.js?again=${n}`), 'and never again once it is there')
})
test('A game that was asked for twice never gets a second one from the mountain', async (t) => {
  const site = 'https://yerevanbarev.com/assets/', running = site + 'index-BCfWVJ2b.js?again=1'
  const first = Object.assign(() => assert.fail('it names the plain address'), { toString: () => 'import("./aragatsVisit-ZP_juo-B.js")' })
  let text
  t.mock.method(URL, 'createObjectURL', (blob) => ((text = blob.text()), 'blob:1'))
  const freed = t.mock.method(URL, 'revokeObjectURL', () => {})
  const replies = [{ ok: false, status: 404 }, { ok: true, text: async () => 'import{a as b,T as c}from"./index-BCfWVJ2b.js";export{b as aragatsVisit}' }], asked = []
  const code = mountainCode({ first, running, ask: async (url) => (asked.push(url), replies.shift()), get: async (url) => url })
  await assert.rejects(code(), { status: 404 })
  assert.equal(await code(), 'blob:1')
  assert.equal(await text, `import{a as b,T as c}from"${running}";export{b as aragatsVisit}`)
  assert.deepEqual(asked, [site + 'aragatsVisit-ZP_juo-B.js', site + 'aragatsVisit-ZP_juo-B.js?again=1'])
  assert.equal(freed.mock.callCount(), 1)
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
  const q = await walk({ answers: ['dropped', 'dropped', 'here'], opens: [false], inside: true, alone: true })
  await q.trip.begin(false, 'aragats')
  await q.again()
  await q.rest()
  assert.deepEqual(q.reopened, [], 'a new page would stay empty without a connection')
  await q.again()
  await q.rest()
  assert.deepEqual(q.reopened, [[null, [false, 'aragats', null]]])
  assert.deepEqual(q.seen.slice(-2), ['close', 'free'])
})
test('In winter you make it summer first, or stay where you are', async () => {
  const q = await walk({ answers: [], opens: [true, true] })
  const go = () => { seen.push('summer'); q.trip.begin(false, 'storm') }, { seen } = q
  const over = () => seen.push('over')
  q.trip.snowedIn(go, over)
  assert.equal(q.trip.active, true)
  q.trip.press('Escape')
  assert.equal(q.trip.active, false)
  assert.deepEqual(seen, ['snow', 'hide', 'over'], 'nobody was away, so nobody is back')
  q.again()
  assert.deepEqual(seen, ['snow', 'hide', 'over'], 'a page that is gone does nothing')
  // Whatever takes you somewhere else closes the page as well.
  q.trip.snowedIn(go, over)
  assert.equal(q.trip.close(), true)
  assert.deepEqual(seen.splice(0), ['snow', 'hide', 'over', 'snow', 'hide', 'over'])
  q.trip.snowedIn(go, over)
  q.again()
  await q.rest()
  assert.deepEqual(seen, ['snow', 'hide', 'over', 'summer', ['up', false, 'storm', null]])
})
test('Every way up from the city asks for the season, a link does not', () => {
  const game = readFileSync('src/game.js', 'utf8')
  assert.match(game, /setOff\(\(\) => visitAragats\(false, id\)\)/)
  assert.match(game, /'KeyA'\) setOff\(visitAragats\)/)
  assert.match(game, /callTaxi = \(\) => setOff\(/)
  assert.match(game, /rideToAragats = \(\) => setOff\(/)
  assert.match(game, /onAragats\(q\)\) \{\s*visitAragats\(false, null, q\)/)
  // Behind the page the engine and the radio are quiet, until it is gone.
  assert.match(game, /quiet\(true\)\s*aragats\.snowedIn\([^]*?\}, \(\) => quiet\(false\)\)/)
  // The season you chose stays: the city is in summer when you come back.
  assert.match(game, /snowedIn\(\(\) => \{\s*changeSeason\(p, 0\)\s*go\(\)/)
})
