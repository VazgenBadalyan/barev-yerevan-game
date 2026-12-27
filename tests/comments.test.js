import { test } from 'node:test'
import assert from 'node:assert/strict'
import { limits, wishServer } from '../server/wishes.js'
import { first, sqlite, withDrafts } from '../server/local.mjs'
import { cityWishes } from '../src/cityWishes.js'
import { commentShelf, draftShelf, fresh, together } from '../src/commentShelf.js'
import { wishLimit } from '../src/wishLink.js'

const key = 'a-key-only-for-this-test',
  day = 86400000,
  at = [-6154, 3770.4, 45.8, 5.7]
async function city() {
  const clock = { now: 1798000000000 }
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => clock.now, first: (id) => (id === 'first-1' ? { wish: 'Get ready', name: 'Ani', place: 'Opera' } : null) })
  const ask = async (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) => {
    const r = await handle(new Request('http://city/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip)
    return { status: r.status, body: await r.json() }
  }
  const admin = (method, path, body) => ask(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + key } })
  const decide = (id, state) => admin('POST', id, { state })
  const add = async (state = 'shown') => {
    const { id, lock } = (await ask('POST', '', { body: { wish: 'We met here', name: 'Ani', place: 'Opera', at } })).body
    await decide(id, state)
    return { id, lock }
  }
  const say = (id, words, more = {}, ip) => ask('POST', id + '/comments', { body: { words, ...more }, ip })
  return { clock, db, ask, admin, decide, add, say }
}

test('A comment waits for a yes, then everybody reads it under its message', async () => {
  const { ask, admin, decide, add, say } = await city()
  const { id } = await add()
  const sent = await say(id, '  me\n too )))\u202e ', { name: 'Vahe, LA' })
  assert.equal(sent.status, 201)
  assert.match(sent.body.id, /^c_[0-9a-z]{10}$/)
  assert.deepEqual((await ask('GET', id + '/comments')).body.comments, [])
  const { wishes, counts } = (await admin('GET', 'list?state=waiting')).body
  assert.deepEqual(wishes.map((q) => [q.id, q.wish, q.name, q.place, q.under, q.about]), [[sent.body.id, 'me too )))', 'Vahe, LA', 'Opera', id, 'We met here']])
  assert.deepEqual(counts, { waiting: 1, shown: 1, refused: 0 })
  assert.equal((await decide(sent.body.id, 'shown')).status, 200)
  assert.deepEqual((await ask('GET', id + '/comments')).body.comments, [{ id: sent.body.id, words: 'me too )))', name: 'Vahe, LA' }])
  // A comment never becomes a message of its own.
  assert.equal((await ask('GET')).body.length, 1)
  assert.equal((await ask('GET', sent.body.id)).status, 404)
  await decide(sent.body.id, 'refused')
  assert.deepEqual((await ask('GET', id + '/comments')).body.comments, [])
})

test('People can comment on the first messages, and nothing else can be commented on', async () => {
  const { ask, admin, decide, add, say } = await city()
  const { body } = await say('first-1', 'Come!')
  assert.equal((await admin('GET', 'list')).body.wishes[0].about, 'Get ready')
  await decide(body.id, 'shown')
  assert.equal((await ask('GET', 'first-1/comments')).body.comments[0].words, 'Come!')
  assert.equal((await say('first-2', 'x')).status, 404)
  assert.equal((await say('w_0000000000', 'x')).status, 404)
  assert.equal((await say(body.id, 'x')).status, 404)
  assert.equal((await say((await add('refused')).id, 'x')).status, 404)
  assert.equal((await say('first-1', ' \n ')).status, 400)
  assert.equal((await say('first-1', 'x'.repeat(5000))).status, 400)
  // A friend answers from a link before the message has its yes.
  const early = await add('waiting')
  assert.equal((await say(early.id, 'Me too')).status, 201)
  assert.equal((await ask('GET', early.id + '/comments')).status, 404)
})

test('Only its writer removes a comment, and a removed message takes its comments along', async () => {
  const { ask, db, decide, add, say } = await city()
  const message = await add()
  const a = (await say(message.id, 'one')).body,
    b = (await say(message.id, 'two')).body
  for (const q of [a, b]) await decide(q.id, 'shown')
  const remove = (id, lock) => ask('DELETE', id, { headers: { 'x-wish-lock': lock } })
  assert.equal((await remove(a.id, b.lock)).status, 404)
  assert.equal((await remove(a.id, message.lock)).status, 404)
  assert.equal((await remove(a.id, a.lock)).status, 200)
  assert.deepEqual((await ask('GET', message.id + '/comments')).body.comments.map((q) => q.words), ['two'])
  assert.equal((await remove(message.id, message.lock)).status, 200)
  assert.equal((await db.all('SELECT * FROM comments')).length, 0)
})

test('Comments have a daily limit, only the newest are sent, and the city forgets who wrote them', async () => {
  const { clock, db, ask, decide, add, say } = await city()
  const { id } = await add()
  for (let i = 0; i < limits.commentsPerDay; i++) {
    clock.now += 1000
    const { status, body } = await say(id, 'n' + i)
    assert.equal(status, 201)
    await decide(body.id, 'shown')
  }
  assert.equal((await say(id, 'more')).status, 429)
  const shown = (await ask('GET', id + '/comments')).body.comments.map((q) => q.words)
  assert.equal(shown.length, limits.comments)
  assert.equal(shown.at(-1), 'n' + (limits.commentsPerDay - 1))
  clock.now += 3 * day
  await say(id, 'later')
  assert.equal((await db.all("SELECT COUNT(*) AS n FROM comments WHERE who <> ''"))[0].n, 1)
})

test('Words in a comment cannot reach the database as commands', async () => {
  const { ask, decide, add, say } = await city()
  const { id } = await add(),
    words = `'); DROP TABLE comments; -- <img src=x>`
  await decide((await say(id, words)).body.id, 'shown')
  assert.equal((await ask('GET', id + '/comments')).body.comments[0].words, words)
})

test('The game on this computer passes comments on a first message through', async () => {
  const drafts = () => [{ id: 'first-1', state: 'yes', show: 'en', en: 'Hi', hy: 'Բարև', name: 'Ani', place: 'Opera', at }, { id: 'first-2', state: 'no', show: 'en', en: 'No' }]
  assert.deepEqual(first('first-1', drafts), { wish: 'Hi', name: 'Ani', place: 'Opera' })
  assert.equal(first('first-2', drafts), null)
  assert.equal(first('w_0000000000', drafts), null)
  const asked = []
  const handle = withDrafts(async (r, path) => (asked.push(path), Response.json([])), drafts)
  await handle(new Request('http://city/first-1/comments'), 'first-1/comments', '')
  assert.deepEqual(asked, ['first-1/comments'])
  assert.equal((await (await handle(new Request('http://city/first-1'), 'first-1', '')).json()).wish, 'Hi')
})

test('The game asks for comments once a minute at most, and not at all without a server', async () => {
  const asked = []
  let answer = () => Response.json({ hearts: 3, comments: [{ id: 'c_abcdefghij', words: 'me too\u202e', name: 'Vahe' }, { id: 'bad', words: 'x' }, null, { id: 'c_abcdefghi2' }] })
  const city = cityWishes(async (path) => (asked.push(path), path === '/wishes' ? Response.json([]) : answer()), [])
  assert.deepEqual(await city.talk('first-1'), { hearts: 0, comments: [] })
  await city.open('/wishes')
  asked.length = 0
  assert.deepEqual(await city.talk('first-1'), { hearts: 3, comments: [{ id: 'c_abcdefghij', words: 'me too', name: 'Vahe', hearts: 0 }] })
  await city.talk('first-1')
  assert.deepEqual(asked, ['/wishes/first-1/comments'])
  answer = () => Response.json({ error: 'no' }, { status: 404 })
  assert.deepEqual(await city.talk('w_abcdefghij'), { hearts: 0, comments: [] })
  answer = () => Response.json({}, { status: 500 })
  await assert.rejects(city.talk('first-3'))
  answer = () => Response.json([])
  assert.deepEqual(await city.talk('first-3'), { hearts: 0, comments: [] })
})

test('Signing out keeps the comment but never suggests its profile name for another one', () => {
  const saved = {}
  const store = { getItem: (k) => saved[k], setItem: (k, v) => (saved[k] = v) }
  const shelf = commentShelf(store)
  shelf.save({ id: 'c_abcdefghij', on: 'first-1', words: 'Me too', name: 'Ani', signed: true })
  const again = commentShelf(store)
  assert.equal(again.name, '')
  assert.equal(again.on('first-1')[0].name, 'Ani')
  again.save({ id: 'c_0123456789', on: 'first-1', words: 'What time?', name: 'Aram' })
  assert.equal(again.name, 'Aram')
})

test('Words that were not sent survive a game that closed while somebody signed in', () => {
  const saved = {}
  const store = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => (saved[k] = v), removeItem: (k) => delete saved[k] }
  const drafts = draftShelf(store)
  drafts.set('first-1', 'me too')
  assert.deepEqual(saved, {}, 'nothing is kept before the window opens')
  drafts.hold('first-1')
  drafts.set('first-1', 'me too, every Sunday')
  drafts.set('first-2', 'another one')
  const again = draftShelf(store)
  assert.equal(again.get('first-1'), 'me too, every Sunday')
  assert.equal(again.get('first-2'), '')
  again.delete('first-1')
  assert.deepEqual(saved, {}, 'sent words do not come back')
  // A new message is longer than a comment and has no id yet.
  again.set(fresh, 'x'.repeat(200))
  again.hold(fresh)
  assert.equal(draftShelf(store).get(fresh).length, wishLimit)
  again.delete(fresh)
  assert.deepEqual(saved, {})
  for (const q of ['{broken', 'null', '7', JSON.stringify({ on: 'bad', words: 'x' }), JSON.stringify({ on: 'first-1', words: {} })]) assert.equal(draftShelf({ getItem: () => q }).get('first-1'), '', q)
})

test('Your own comment shows at once, and only once after its yes', () => {
  const saved = {}
  const store = { getItem: (k) => saved[k], setItem: (k, v) => (saved[k] = v) }
  const shelf = commentShelf(store)
  assert.equal(shelf.save({ id: 'bad', on: 'first-1', words: 'x' }), null)
  shelf.save({ id: 'c_abcdefghij', on: 'first-1', words: ' me too ', name: 'Vahe', lock: 'k' })
  const again = commentShelf(store)
  assert.equal(again.name, 'Vahe')
  const [own] = again.on('first-1')
  assert.deepEqual(own, { id: 'c_abcdefghij', on: 'first-1', words: 'me too', name: 'Vahe', lock: 'k' })
  const other = { id: 'c_0000000000', words: 'hi', name: 'Ani' }
  assert.deepEqual(together([other], [own]).map((q) => [q.id, !!q.mine, !!q.waits]), [[other.id, false, false], [own.id, true, true]])
  assert.deepEqual(together([{ id: own.id, words: 'me too', name: 'Vahe' }, other], [own]).map((q) => [q.id, !!q.mine, !!q.waits, q.lock]), [[own.id, true, false, 'k'], [other.id, false, false, undefined]])
  again.remove(own.id)
  assert.deepEqual(commentShelf(store).on('first-1'), [])
  assert.deepEqual(commentShelf({ getItem: () => '{broken' }).on('first-1'), [])
})
