import { test } from 'node:test'
import assert from 'node:assert/strict'
import { limits, pick, wishServer } from '../server/wishes.js'
import { sqlite } from '../server/local.mjs'
import worker from '../server/worker.js'

const key = 'a-key-only-for-this-test',
  day = 86400000,
  at = [-6154, 3770.4, 45.8, 5.7]
async function city() {
  const clock = { now: 1798000000000 }
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => clock.now })
  const ask = async (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) => {
    const r = await handle(new Request('http://city/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip)
    return { status: r.status, headers: r.headers, body: r.status === 204 ? null : await r.json() }
  }
  const admin = (method, path, body, sent = key) => ask(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + sent } })
  const add = (wish, more = {}, ip) => ask('POST', '', { body: { wish, name: 'Ani, Gyumri', place: 'Opera', at, ...more }, ip })
  const decide = (id, state) => admin('POST', id, { state })
  return { clock, db, handle, ask, admin, add, decide }
}

test('Nobody else can read a wish until it is approved', async () => {
  const { ask, admin, add, decide } = await city()
  const sent = await add('  More\n trees  ')
  assert.equal(sent.status, 201)
  const { id, lock } = sent.body
  assert.match(id, /^w_[0-9a-z]{10}$/)
  assert.match(lock, /^[0-9a-z]{24}$/)
  assert.equal((await ask('GET', id)).status, 404)
  assert.deepEqual((await ask('GET')).body, [])
  const waiting = (await admin('GET', 'list?state=waiting')).body
  assert.deepEqual(waiting.wishes.map((q) => [q.id, q.wish, q.name, q.place]), [[id, 'More trees', 'Ani, Gyumri', 'Opera']])
  assert.deepEqual(waiting.counts, { waiting: 1, shown: 0, refused: 0 })
  assert.equal((await decide(id, 'shown')).status, 200)
  assert.deepEqual((await ask('GET')).body, [[id, ...at]])
  const read = await ask('GET', id)
  assert.deepEqual(read.body, { id, wish: 'More trees', name: 'Ani, Gyumri', place: 'Opera', at })
  // The list has spots only, and nobody is told the lock again.
  assert.ok(!JSON.stringify(read.body).includes(lock))
  await decide(id, 'refused')
  assert.equal((await ask('GET', id)).status, 404)
  assert.deepEqual((await ask('GET')).body, [])
})

test('People who wait for the city read a few approved messages, each with a name and a city', async () => {
  const { ask, add, decide, clock } = await city()
  const ids = {}
  for (const [wish, name, ip] of [['Can I have this car in green?', 'Garen, LA', 'a'], ['Hi', 'Ani, Gyumri', 'b'], ['The words of somebody without a city', 'Ani', 'c'], ['Somebody who kept the example', 'Your name, City', 'd'], ['Nobody has read this one yet', 'Aram, Tbilisi', 'e']])
    ids[name + wish.length] = (await add(wish, { name }, ip)).body.id
  for (const [who, id] of Object.entries(ids)) if (!who.startsWith('Aram')) await decide(id, 'shown')
  const read = await ask('GET', 'welcome')
  assert.deepEqual(read.body, [{ wish: 'Can I have this car in green?', name: 'Garen, LA' }])
  assert.equal(read.headers.get('cache-control'), 'public, max-age=60')
  // One that is taken down is not shown to the next person either.
  await decide(Object.values(ids)[0], 'refused')
  assert.deepEqual((await ask('GET', 'welcome')).body, [])
  clock.now += 61000
  assert.deepEqual((await ask('GET', 'welcome')).body, [])
})

test('Only the right key opens the list of waiting wishes', async () => {
  const { ask, admin, add, decide } = await city()
  const { id } = (await add('Peace')).body
  for (const sent of ['', 'wrong', key + 'x', key.slice(1)]) {
    assert.equal((await admin('GET', 'list', undefined, sent)).status, 401)
    assert.equal((await admin('POST', id, { state: 'shown' }, sent)).status, 401)
  }
  assert.equal((await ask('GET', 'approve/list')).status, 401)
  assert.equal((await ask('GET', id)).status, 404)
  assert.equal((await decide(id, 'everywhere')).status, 400)
  assert.equal((await decide('w_0000000000', 'shown')).status, 404)
  // Other websites may read the city, but never the approval pages.
  assert.equal((await ask('GET')).headers.get('access-control-allow-origin'), '*')
  assert.equal((await admin('GET', 'list')).headers.get('access-control-allow-origin'), null)
  assert.throws(() => wishServer({ db: {}, key: 'short', salt: 's' }), /16 characters/)
})

test('The approval page runs only its own script', async () => {
  const { handle } = await city()
  const r = await handle(new Request('http://city/approve'), 'approve', '')
  const html = await r.text()
  const nonce = /nonce-([0-9a-z]{24})/.exec(r.headers.get('content-security-policy'))[1]
  assert.ok(html.includes(nonce) && !html.includes(key))
  new Function(/<script[^>]*>([\s\S]*)<\/script>/.exec(html)[1])
})

test('Empty, broken and huge messages are turned away', async () => {
  const { ask, add, handle } = await city()
  for (const [wish, more] of [['', {}], [' \n\u202e ', {}], ['Peace', { at: null }], ['Peace', { at: [1, 2] }], ['Peace', { at: ['x', 2, 3, 4] }], [undefined, {}]])
    assert.equal((await add(wish, more)).status, 400)
  for (const body of ['{', 'null', '[]', '"x"', JSON.stringify({ wish: 'x'.repeat(5000), at })]) {
    const r = await handle(new Request('http://city/', { method: 'POST', body }), '', '1')
    assert.equal(r.status, 400, body.slice(0, 9))
  }
  const long = await add('🌳'.repeat(500), { name: 'n'.repeat(500) })
  assert.equal(long.status, 201)
  assert.equal((await ask('GET', 'nothing/here/at/all')).status, 404)
  assert.equal((await ask('PUT')).status, 404)
  assert.equal((await ask('OPTIONS')).status, 204)
})

test('Words cannot reach the database as commands', async () => {
  const { ask, add, decide } = await city()
  const wish = `'); DROP TABLE wishes; -- <img src=x onerror=alert(1)>`
  const { id } = (await add(wish)).body
  await decide(id, 'shown')
  assert.equal((await ask('GET', id)).body.wish, wish)
  assert.equal((await ask('GET', "w_' OR 1=1 --")).status, 404)
})

test('One connection has a daily limit, and the city forgets who wrote what', async () => {
  const { clock, db, add } = await city()
  for (let i = 0; i < limits.perDay; i++) assert.equal((await add('Wish ' + i)).status, 201)
  const more = await add('One more')
  assert.equal(more.status, 429)
  assert.match(more.body.error, /tomorrow/)
  assert.equal((await add('Other home', {}, '10.0.0.2')).status, 201)
  // A home can use many IPv6 addresses. They count as one.
  await add('a', {}, '2a02:1:2:3::1')
  await add('b', {}, '2a02:1:2:3:9:9:9:9')
  const who = (await db.all('SELECT DISTINCT who FROM wishes')).map((q) => q.who)
  assert.equal(who.length, 3)
  assert.ok(who.every((q) => /^[0-9a-f]{24}$/.test(q)))
  clock.now += day
  assert.equal((await add('Next day')).status, 201)
  clock.now += 2 * day + 1
  await add('Later')
  assert.equal((await db.all("SELECT COUNT(*) AS n FROM wishes WHERE who <> ''"))[0].n, 1)
})

test('The writer can remove a wish, and nobody else can', async () => {
  const { ask, add, decide } = await city()
  const { id, lock } = (await add('Mine')).body
  await decide(id, 'shown')
  assert.equal((await ask('GET')).body.length, 1)
  for (const sent of [undefined, 'guess', lock.toUpperCase()])
    assert.equal((await ask('DELETE', id, { headers: sent ? { 'x-wish-lock': sent } : {} })).status, 404)
  assert.equal((await ask('DELETE', id, { headers: { 'x-wish-lock': lock } })).status, 200)
  assert.equal((await ask('GET', id)).status, 404)
  assert.deepEqual((await ask('GET')).body, [])
})

test('Three different people can take a wish down until it is checked again', async () => {
  const { ask, admin, add, decide } = await city()
  const { id } = (await add('Rude')).body
  assert.equal((await ask('POST', id + '/report')).status, 404)
  await decide(id, 'shown')
  for (let i = 0; i < 9; i++) await ask('POST', id + '/report', { ip: '10.0.0.5' })
  await ask('POST', id + '/report', { ip: '10.0.0.6' })
  assert.equal((await ask('GET', id)).status, 200)
  await ask('POST', id + '/report', { ip: '10.0.0.7' })
  assert.equal((await ask('GET', id)).status, 404)
  assert.deepEqual((await ask('GET')).body, [])
  const { wishes } = (await admin('GET', 'list?state=waiting')).body
  assert.equal(wishes[0].reports, 3)
  await decide(id, 'shown')
  assert.equal((await admin('GET', 'list?state=shown')).body.wishes[0].reports, 0)
})

test('Old refused wishes are deleted', async () => {
  const { clock, admin, add, decide } = await city()
  await decide((await add('No')).body.id, 'refused')
  await decide((await add('Yes')).body.id, 'shown')
  clock.now += 31 * day
  await add('New')
  assert.deepEqual((await admin('GET', 'list')).body.counts, { waiting: 1, shown: 1, refused: 0 })
})

test('Popular places show a few wishes, new ones first, and change them every day', () => {
  const now = 1798000000000
  const rows = Array.from({ length: 60 }, (_, i) => ({ id: 'w_' + String(i).padStart(10, '0'), at: `${i % 5},${i % 7},0,0`, decided: now - 9 * day }))
  const fresh = { id: 'w_fresh00000', at: '1,1,0,0', decided: now - 1000 }
  const today = pick([...rows, fresh], now)
  assert.equal(today.length, limits.nearby)
  assert.equal(today[0][0], fresh.id)
  assert.deepEqual(pick([...rows, fresh], now + 60000), today)
  assert.notDeepEqual(pick(rows, now), pick(rows, now + day))
  const wide = Array.from({ length: 900 }, (_, i) => ({ id: 'w_' + i, at: `${i * 100},0,0,0`, decided: 0 }))
  assert.equal(pick(wide, now).length, limits.shown)
})

test('The same server works through the Cloudflare adapter', async () => {
  // D1 answers in this shape. The real service has not been used here.
  const db = await sqlite(':memory:')
  const statement = (sql, values = []) => ({
    bind: (...next) => statement(sql, next),
    all: async () => ({ results: await db.all(sql, ...values) }),
    run: async () => ({ meta: { changes: await db.run(sql, ...values) } }),
  })
  const env = { DB: { prepare: (sql) => statement(sql) }, APPROVE_KEY: key, SALT: 'salt' }
  const ask = (path, options = {}) => worker.fetch(new Request('https://wishes.example' + path, { ...options, headers: { 'cf-connecting-ip': '10.0.0.1', ...options.headers } }), env)
  const { id } = await (await ask('/', { method: 'POST', body: JSON.stringify({ wish: 'Peace', at }) })).json()
  assert.equal((await ask('/approve/' + id, { method: 'POST', body: '{"state":"shown"}', headers: { authorization: 'Bearer ' + key } })).status, 200)
  assert.deepEqual(await (await ask('/wishes')).json(), [[id, ...at]])
  assert.equal((await (await ask('/wishes/' + id)).json()).wish, 'Peace')
})
