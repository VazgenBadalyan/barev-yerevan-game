import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wishServer } from '../server/wishes.js'
import { muteFor } from '../server/mutes.js'
import { sqlite } from '../server/local.mjs'
import { packWords } from '../src/wishLink.js'

const key = 'a-key-only-for-this-test',
  day = 86400000,
  at = [-6154, 3770.4, 45.8, 5.7],
  [troll, private_, guest] = ['t', 'p', 'g'].map((q) => q.repeat(24))
async function city() {
  const clock = { now: 1798000000000 },
    db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => ++clock.now, first: (id) => (id === 'first-1' ? { wish: 'Get ready 😄', name: 'Ani, Glendale', place: 'Opera' } : null) })
  const ask = async (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) => {
    const r = await handle(new Request('http://city/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip)
    const text = await r.text()
    return { status: r.status, body: r.headers.get('content-type') === 'application/json' ? JSON.parse(text) : text }
  }
  const admin = async (method, path, body) => (await ask(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + key } }))
  const add = async (wish, me, ip) => (await ask('POST', '', { body: { wish, name: 'Ani', place: 'Opera', at, ...(me && { me }) }, ip })).body.id
  const say = async (on, words, me, ip) => (await ask('POST', on + '/comments', { body: { words, me }, ip })).body.id
  const mute = (id, on = true) => admin('POST', id, { mute: on })
  const list = async (state) => (await admin('GET', 'list?state=' + state)).body.wishes
  const states = async () => Object.fromEntries((await db.all('SELECT wish AS words, state FROM wishes UNION ALL SELECT words, state FROM comments')).map((q) => [q.words, q.state]))
  return { clock, db, ask, admin, add, say, mute, list, states }
}

test('A mute refuses what waits from one writer and what they send next', async () => {
  const { add, say, mute, states, admin } = await city()
  const open = await add('A good one', guest, '9.9.9.9')
  await admin('POST', open, { state: 'shown' })
  const before = await add('Before', troll, '1.1.1.1')
  await admin('POST', before, { state: 'shown' })
  const id = await add('Insult 1', troll, '1.1.1.1')
  const other = await add('Insult 2', troll, '1.1.1.1')
  const comment = await say(open, 'Insult 3', troll, '1.1.1.1')
  await add('Hello', guest, '9.9.9.9')
  const { status, body } = await mute(id)
  assert.equal(status, 200)
  assert.deepEqual(new Set(body.refused), new Set([id, other, comment]))
  await add('Insult 4', troll, '1.1.1.1')
  // Another connection does not help, and neither does a private window.
  await add('Insult 5', troll, '2.2.2.2')
  await add('Insult 6', private_, '1.1.1.1')
  await add('Insult 7', '', '1.1.1.1')
  await say(open, 'Insult 8', troll, '3.3.3.3')
  await add('Hello again', guest, '9.9.9.9')
  assert.deepEqual(await states(), {
    // What already has its yes stays.
    'A good one': 'shown', Before: 'shown', Hello: 'waiting', 'Hello again': 'waiting',
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ['Insult ' + n, 'refused'])),
  })
})

test('A muted writer gets the same answers as everybody', async () => {
  const { ask, add, mute } = await city()
  await mute(await add('Insult', troll))
  const send = (me, ip) => ask('POST', '', { body: { wish: 'Hello', name: 'Ani', place: 'Opera', at, me }, ip })
  const muted = await send(troll, '1.1.1.1'),
    free = await send(guest, '9.9.9.9')
  assert.equal(muted.status, free.status)
  assert.deepEqual(Object.keys(muted.body), Object.keys(free.body))
  assert.equal((await ask('GET', muted.body.id)).status, (await ask('GET', free.body.id)).status)
  // Its page says that it is on its way, like for a message that waits, and never its words.
  const [a, b] = [await ask('GET', 'm/' + muted.body.id), await ask('GET', 'm/' + free.body.id)]
  assert.equal(a.status, 200)
  const plain = (html) => html.replace(/nonce="[^"]*"/g, '').replaceAll(muted.body.id, 'ID').replaceAll(free.body.id, 'ID')
  assert.equal(plain(a.body), plain(b.body).replace(/nonce-[^']*/g, ''))
  // They can still take it back.
  assert.equal((await ask('DELETE', muted.body.id, { headers: { 'x-wish-lock': muted.body.lock } })).status, 200)
})

test('The person who decides sees why a message was refused, and can lift the mute', async () => {
  const { add, mute, list, admin, states } = await city()
  const id = await add('Insult', troll)
  assert.equal((await list('waiting'))[0].mutable, true)
  await mute(id)
  await add('Same browser', troll, '2.2.2.2')
  const neighbour = await add('Same connection', guest)
  const why = Object.fromEntries((await list('refused')).map((q) => [q.wish, q.why]))
  assert.match(why.Insult, /^You muted this writer\. The mute ends on \d+ \w+\.$/)
  assert.match(why['Same browser'], /^From a writer you muted\./)
  assert.match(why['Same connection'], /can be somebody else/)
  // A yes for one message is not the end of the mute.
  await admin('POST', neighbour, { state: 'shown' })
  await add('Still muted', troll)
  assert.equal((await states())['Still muted'], 'refused')
  // Any message the mute caught can lift it.
  assert.equal((await mute(neighbour, false)).status, 200)
  assert.equal((await mute(id, false)).status, 404)
  await add('Free again', troll)
  assert.equal((await states())['Free again'], 'waiting')
  assert.ok((await list('refused')).every((q) => !q.why && q.mutable))
})

test('A mute ends by itself, and the codes are gone after two days', async () => {
  const { clock, db, add, mute, states } = await city()
  const id = await add('Insult', troll, '203.0.113.7'),
    late = await add('Never decided', guest, '198.51.100.4')
  await mute(id)
  const everything = async () => JSON.stringify([await db.all('SELECT * FROM writers'), await db.all('SELECT * FROM mutes'), await db.all('SELECT * FROM wishes')])
  for (const secret of ['203.0.113.7', troll, guest]) assert.ok(!(await everything()).includes(secret))
  clock.now += 3 * day
  await add('Still muted', troll, '2.2.2.2')
  assert.equal((await states())['Still muted'], 'refused')
  assert.deepEqual(await db.all('SELECT DISTINCT line, browser FROM writers WHERE id IN (?, ?)', id, late), [Object.assign(Object.create(null), { line: '', browser: '' })])
  const old = await mute(late)
  assert.equal(old.status, 409)
  assert.match(old.body.error, /too old/)
  assert.equal((await states())['Never decided'], 'waiting')
  clock.now += muteFor
  await add('A month later', troll)
  assert.equal((await states())['A month later'], 'waiting')
  assert.deepEqual(await db.all('SELECT * FROM mutes'), [])
  assert.equal((await db.all('SELECT COUNT(*) AS n FROM writers WHERE id = ?', id))[0].n, 0)
})

test('Only the approval key can mute, and an unknown message mutes nobody', async () => {
  const { ask, add, mute, db } = await city()
  const id = await add('Hello', guest)
  assert.equal((await ask('POST', 'approve/' + id, { body: { mute: true } })).status, 401)
  assert.equal((await mute('w_0000000000')).status, 409)
  assert.deepEqual(await db.all('SELECT * FROM mutes'), [])
})

test('Words in a link count only when the city has the same ones', async () => {
  const { ask, admin, add, mute } = await city()
  const same = async (id, q) => (await ask('POST', id + '/same', { body: q })).body.same
  const mine = { wish: 'Peace', name: 'Ani', place: 'Opera' },
    id = await add('Peace', guest)
  assert.equal(await same(id, mine), true)
  for (const forged of [{ ...mine, wish: 'Insult' }, { ...mine, name: 'Insult' }, { ...mine, place: 'Insult' }, {}, null]) assert.equal(await same(id, forged), false)
  assert.equal(await same('w_0000000000', mine), false)
  await admin('POST', id, { state: 'shown' })
  assert.equal(await same(id, mine), true)
  await admin('POST', id, { state: 'refused' })
  assert.equal(await same(id, mine), false)
  // The messages that came with the game too.
  assert.equal(await same('first-1', { wish: 'Get ready 😄', name: 'Ani, Glendale', place: 'Opera' }), true)
  assert.equal(await same('first-1', mine), false)
  await mute(await add('Insult', troll))
  const next = await add('Insult again', troll)
  assert.equal(await same(next, { ...mine, wish: 'Insult again' }), false)
})

// Runs the page's own script with only the parts of a browser it touches.
async function openPage(ask, id, hash) {
  const { body: html } = await ask('GET', 'm/' + id)
  const { runInNewContext } = await import('node:vm')
  const parts = {}
  const el = (name) => (parts[name] ??= { textContent: '', hidden: true, style: {}, classList: { toggle() {}, remove() {} }, setAttribute() {}, elements: { words: { value: '' }, name: {} }, querySelector: () => ({}), querySelectorAll: () => [], append() {} })
  el('h1').textContent = html.match(/<h1>([^<]*)/)[1]
  el('#spot').hidden = /id="spot"[^>]* hidden/.test(html)
  const asked = []
  const script = html.match(/<script nonce="[^"]+">([^]*?)<\/script>/)[1]
  runInNewContext(script, {
    document: { getElementById: () => ({ textContent: html.match(/id="message">([^]*?)<\/script>/)[1] }), querySelector: el, querySelectorAll: () => [], createElement: () => el('new') },
    addEventListener() {}, sessionStorage: { getItem: () => null, removeItem() {} },
    localStorage: { getItem: () => null, setItem() {} }, location: { hash }, URLSearchParams, atob, crypto, AbortSignal, CustomEvent, dispatchEvent() {}, JSON,
    fetch: async (path, { body }) => (asked.push(path), { json: async () => (await ask('POST', path.replace('/wishes/', ''), { body: JSON.parse(body) })).body }),
  })
  await new Promise((done) => setTimeout(done, 30))
  return { words: el('h1').textContent, spot: el('#spot'), asked, visible: el('.bubble').style.visibility !== 'hidden' }
}
test('The page of a message shows the words of its link only when they are the real ones', async () => {
  const { ask, add } = await city()
  const id = await add('Peace', guest),
    link = (...q) => '#at=' + at.join(',') + '&m=' + packWords([...q, id].join('\n'))
  const real = await openPage(ask, id, link('Peace', 'Opera', 'Ani'))
  assert.equal(real.words, 'Peace')
  assert.equal(real.spot.hidden, false)
  for (const q of [link('Insult', 'Opera', 'Ani'), link('Peace', 'Opera', 'Insult')]) {
    const forged = await openPage(ask, id, q)
    assert.equal(forged.words, 'This message is on its way')
    assert.deepEqual([forged.spot.hidden, forged.visible, forged.asked.length], [true, true, 1])
  }
  // One that came with the game always shows its own words.
  assert.equal((await openPage(ask, 'first-1', link('Insult', 'Opera', 'Ani'))).words, 'Get ready 😄')
  assert.equal((await openPage(ask, 'first-1', link('Get ready 😄', 'Opera', 'Ani, Glendale'))).spot.hidden, false)
})
