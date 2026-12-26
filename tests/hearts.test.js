import { test } from 'node:test'
import assert from 'node:assert/strict'
import { limits, wishServer } from '../server/wishes.js'
import { sqlite } from '../server/local.mjs'
import { cleanJpeg, fromText, toText } from '../server/jpeg.js'
import { cityWishes } from '../src/cityWishes.js'
import { heartShelf } from '../src/hearts.js'
import { answerBook, tellNews, whatIsNew } from '../src/answers.js'
import { fitInside } from '../src/photoPrep.js'
import { wishShelf } from '../src/wishShelf.js'

const key = 'a-key-only-for-this-test',
  day = 86400000,
  at = [-6154, 3770.4, 45.8, 5.7],
  me = (n) => 'abcdefghijklmnop' + n
async function city() {
  const clock = { now: 1798000000000 }
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => clock.now, first: (id) => (id === 'first-1' ? { wish: 'Get ready', name: 'Ani', place: 'Opera' } : null) })
  const raw = (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) =>
    handle(new Request('http://city/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip)
  const ask = async (...q) => {
    const r = await raw(...q)
    return { status: r.status, body: await r.json() }
  }
  const auth = { authorization: 'Bearer ' + key }
  const decide = (id, state) => ask('POST', 'approve/' + id, { body: { state }, headers: auth })
  const add = async (state = 'shown', more = {}, ip) => {
    const { status, body } = await ask('POST', '', { body: { wish: 'We met here', name: 'Ani', place: 'Opera', at, ...more }, ip })
    if (body.id && state !== 'waiting') await decide(body.id, state)
    return { ...body, status }
  }
  const heart = (id, n, on = true, ip) => ask('POST', id + '/heart', { body: { me: me(n), on }, ip })
  return { clock, db, raw, ask, auth, decide, add, heart }
}
const piece = (mark, ...data) => [0xff, mark, (data.length + 2) >> 8, (data.length + 2) & 255, ...data]
const letters = (s) => Array.from(s, (q) => q.charCodeAt(0))
// The smallest file with the parts of a photo, and what a phone hides in it.
const jpeg = (w = 640, h = 480, hidden = 'Exif GPS 40.18') =>
  Uint8Array.from([
    ...[0xff, 0xd8],
    ...piece(0xe0, ...letters('JFIF')),
    ...piece(0xe1, ...letters(hidden)),
    ...piece(0xed, ...letters('Home address')),
    ...piece(0xfe, ...letters('My phone')),
    ...piece(0xdb, 1, 2, 3),
    ...piece(0xc0, 8, h >> 8, h & 255, w >> 8, w & 255, 3),
    ...piece(0xda, 1, 2),
    ...[7, 7, 0xff, 0, 7, 0xff, 0xd9],
    ...letters('<script>after the picture'),
  ])
const photo = toText(jpeg())

test('One browser gives one heart, takes it back, and nobody has to approve it', async () => {
  const { ask, add, heart } = await city()
  const { id } = await add()
  assert.equal((await heart(id, 1)).body.hearts, 1)
  assert.equal((await heart(id, 1)).body.hearts, 1)
  assert.equal((await heart(id, 2)).body.hearts, 2)
  assert.deepEqual((await ask('GET', id + '/comments')).body, { hearts: 2, comments: [] })
  assert.equal((await heart(id, 1, false)).body.hearts, 1)
  assert.equal((await heart(id, 1, false)).body.hearts, 1)
  // The first messages in the city can be liked too.
  assert.equal((await heart('first-1', 1)).body.hearts, 1)
  assert.equal((await ask('GET', 'first-1/comments')).body.hearts, 1)
  assert.equal((await heart('first-2', 1)).status, 404)
  assert.equal((await heart((await add('refused')).id, 1)).status, 404)
  assert.equal((await ask('POST', id + '/heart', { body: { me: "x' OR 1=1" } })).status, 400)
  assert.equal((await ask('POST', id + '/heart')).status, 400)
})

test('Hearts say nothing about the person, have a daily limit and go with their message', async () => {
  const { clock, db, add, heart, ask } = await city()
  const a = await add(),
    b = await add()
  await heart(a.id, 1)
  await heart(b.id, 1)
  const rows = await db.all('SELECT * FROM hearts')
  assert.notEqual(rows[0].me, rows[1].me)
  assert.ok(!JSON.stringify(rows).includes(me(1)) && !JSON.stringify(rows).includes('10.0.0.1'))
  for (let i = 2; i < limits.heartsPerDay; i++) await heart('first-1', i)
  assert.equal((await heart('first-1', 9999)).status, 429)
  assert.equal((await heart('first-1', 9999, true, '10.0.0.2')).status, 200)
  assert.equal((await ask('DELETE', a.id, { headers: { 'x-wish-lock': a.lock } })).status, 200)
  assert.equal((await db.all('SELECT * FROM hearts WHERE wish = ?', a.id)).length, 0)
  clock.now += 3 * day
  await add()
  assert.equal((await db.all("SELECT * FROM hearts WHERE who <> ''")).length, 0)
  assert.equal((await db.all('SELECT * FROM hearts WHERE wish = ?', b.id)).length, 1)
})

test('One question brings the news about all of your own messages', async () => {
  const { ask, add, heart, decide } = await city()
  const a = await add(),
    b = await add('waiting')
  await heart(a.id, 1)
  const c = (await ask('POST', a.id + '/comments', { body: { words: 'me too', name: 'Aram' } })).body
  assert.deepEqual((await ask('GET', 'news?of=' + a.id)).body, [[a.id, { hearts: 1, comments: [] }]])
  await decide(c.id, 'shown')
  const { body } = await ask('GET', `news?of=${a.id},${b.id},bad,w_0000000000,${a.id}`)
  assert.deepEqual(body, [[a.id, { hearts: 1, comments: [{ id: c.id, words: 'me too', name: 'Aram' }] }]])
  assert.deepEqual((await ask('GET', 'news')).body, [])
})

test('You hear about an answer once, never about your own, and the mark stays until you look', () => {
  const saved = {}
  const store = { getItem: (k) => saved[k], setItem: (k, v) => (saved[k] = v) }
  const a = 'w_aaaaaaaaaa',
    b = 'w_bbbbbbbbbb',
    say = (n) => ({ id: 'c_000000000' + n, words: 'hi ' + n, name: n === 2 ? '' : 'Aram' })
  const book = answerBook(store),
    own = (id) => (id === a ? ['c_0000000001'] : [])
  assert.deepEqual(book.fresh([[a, { hearts: 0, comments: [say(1)] }]], own), [])
  const talks = [[b, { hearts: 4, comments: [] }], [a, { hearts: 1, comments: [say(1), say(2), say(3)] }]]
  const news = book.fresh(talks, own)
  assert.deepEqual(news.map((q) => [q.id, q.comments.length, q.hearts]), [[a, 2, 1], [b, 0, 4]])
  // The game was closed before the note could show, so it is still news.
  assert.equal(answerBook(store).fresh(talks, own).length, 2)
  book.told(news)
  const later = answerBook(store)
  assert.deepEqual(later.fresh(talks, own), [])
  assert.ok(later.waits(a) && later.waits(b))
  later.opened(a, talks[1][1])
  assert.ok(!later.waits(a) && !answerBook(store).waits(a) && answerBook(store).waits(b))
  // Somebody took a heart back: that is not news.
  assert.deepEqual(whatIsNew({ hearts: 2, comments: [] }, { hearts: 4, comments: [] }), { hearts: 0, comments: [] })
  saved['yerevan.answers.v1'] = '{"w_aaaaaaaaaa":{"comments":"x"},"bad":1}'
  assert.ok(!answerBook(store).waits(a))
  const card = { wish: 'We met here', place: 'Opera' }
  const note = tellNews(news[0], card, 1)
  assert.equal(note.label, 'Aram answered you')
  assert.equal(note.line, 'hi 3')
  assert.equal(note.detail, 'Under your message at Opera: “We met here” And 1 more answer and 1 new heart. 1 other message has news too.')
  assert.equal(tellNews({ comments: [say(2)], hearts: 0 }, card).label, 'Somebody answered you')
  assert.deepEqual(tellNews({ comments: [], hearts: 5 }, card), { label: '5 new hearts', line: 'We met here', detail: 'People like your message at Opera.' })
})

test('A photo loses everything the phone hid in it', () => {
  const clean = cleanJpeg(jpeg(640, 480))
  assert.deepEqual([clean.wide, clean.tall], [640, 480])
  const text = String.fromCharCode(...clean.bytes)
  for (const secret of ['GPS', 'Home address', 'My phone', '<script>']) assert.ok(!text.includes(secret), secret)
  assert.deepEqual([...clean.bytes.slice(-2)], [0xff, 0xd9])
  assert.deepEqual(fromText(toText(clean.bytes)), clean.bytes)
  for (const bad of [[], [0xff, 0xd8], letters('<svg onload=alert(1)>'), jpeg().slice(0, 30), [0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]]) assert.equal(cleanJpeg(Uint8Array.from(bad)), null)
})

test('A photo waits for a yes with its message', async () => {
  const { raw, ask, auth, decide, add } = await city()
  const { id, lock } = await add('waiting', { photo })
  assert.equal((await raw('GET', id + '/photo')).status, 404)
  assert.equal((await raw('GET', id + '/photo', { headers: { 'x-wish-lock': 'wrong' } })).status, 404)
  assert.equal((await raw('GET', `approve/${id}/photo`)).status, 401)
  const mine = await raw('GET', id + '/photo', { headers: { 'x-wish-lock': lock } })
  assert.deepEqual([mine.status, mine.headers.get('content-type'), mine.headers.get('cache-control')], [200, 'image/jpeg', 'no-store'])
  assert.equal((await raw('GET', `approve/${id}/photo`, { headers: auth })).status, 200)
  assert.equal((await ask('GET', 'approve/list?state=waiting', { headers: auth })).body.wishes[0].photo, 1)
  await decide(id, 'shown')
  const seen = await raw('GET', id + '/photo')
  assert.equal(seen.status, 200)
  assert.equal(seen.headers.get('x-content-type-options'), 'nosniff')
  assert.ok(!Buffer.from(await seen.arrayBuffer()).includes('GPS'))
  assert.deepEqual((await ask('GET', id)).body.photo, [640, 480])
  assert.deepEqual((await ask('GET')).body, [[id, ...at, 'photo']])
  const plain = await add()
  assert.equal((await ask('GET', plain.id)).body.photo, undefined)
  assert.equal((await raw('GET', plain.id + '/photo')).status, 404)
})

test('One report hides a photo, and a removed or refused message takes its photo along', async () => {
  const { clock, db, raw, ask, add, decide } = await city()
  const a = await add('shown', { photo }),
    b = await add('shown', { photo }),
    c = await add('refused', { photo })
  await ask('POST', a.id + '/report', { ip: '10.9.9.9' })
  assert.equal((await raw('GET', a.id + '/photo')).status, 404)
  const words = await add()
  await ask('POST', words.id + '/report', { ip: '10.9.9.9' })
  assert.equal((await ask('GET', words.id)).status, 200)
  await decide(a.id, 'shown')
  assert.equal((await raw('GET', a.id + '/photo')).status, 200)
  await ask('DELETE', b.id, { headers: { 'x-wish-lock': b.lock } })
  clock.now += 2 * day
  await add()
  assert.deepEqual((await db.all('SELECT wish FROM photos')).map((q) => q.wish), [a.id])
  assert.equal((await raw('GET', c.id + '/photo')).status, 404)
})

test('Only small, real photos get in, and not too many a day', async () => {
  const { db, add } = await city()
  const fat = new Uint8Array(limits.photoBytes + 400)
  fat.set(jpeg().slice(0, -30))
  fat.set([0xff, 0xd9], fat.length - 2)
  for (const bad of ['hello', btoa('<svg/>'), toText(jpeg(4000, 3000)), toText(fat), { a: 1 }, 'x'.repeat(400000)]) assert.equal((await add('waiting', { photo: bad })).status, 400)
  assert.equal((await db.all('SELECT * FROM wishes')).length, 0)
  // Only a photo makes a long message all right.
  assert.equal((await add('waiting', { extra: 'x'.repeat(5000), photo })).status, 400)
  for (let i = 0; i < limits.photosPerDay; i++) assert.equal((await add('waiting', { photo })).status, 201)
  assert.equal((await add('waiting', { photo })).status, 429)
  assert.equal((await add('waiting')).status, 201)
  assert.equal((await add('waiting', { photo }, '10.0.0.7')).status, 201)
})

test('A photo that cannot be kept leaves no half message behind', async () => {
  const db = await sqlite(':memory:')
  const broken = { ...db, run: (sql, ...q) => (sql.startsWith('INSERT INTO photos') ? Promise.reject(new Error('full')) : db.run(sql, ...q)) }
  const handle = wishServer({ db: broken, key, salt: 's' })
  const quiet = console.error
  console.error = () => {}
  const r = await handle(new Request('http://city/', { method: 'POST', body: JSON.stringify({ wish: 'Hi', at, photo }) }), '', '1.1.1.1')
  console.error = quiet
  assert.equal(r.status, 500)
  assert.equal((await db.all('SELECT * FROM wishes')).length, 0)
})

test('The game keeps your hearts, asks for news in one go and reads photo spots', async () => {
  const saved = {}
  const store = { getItem: (k) => saved[k], setItem: (k, v) => (saved[k] = v) }
  const mine = heartShelf(store)
  assert.match(mine.me, /^[0-9a-z]{24}$/)
  mine.set('first-1', true)
  mine.set('w_aaaaaaaaaa', true)
  mine.set('first-1', false)
  const again = heartShelf(store)
  assert.ok(again.me === mine.me && again.has('w_aaaaaaaaaa') && !again.has('first-1'))
  saved['yerevan.hearts.v1'] = '{"me":"<b>","ids":[1,"w_aaaaaaaaaa"]}'
  assert.match(heartShelf(store).me, /^[0-9a-z]{24}$/)

  const asked = []
  const game = cityWishes(async (path, o) => {
    asked.push((o?.method || 'GET') + ' ' + path)
    if (path === '/wishes') return Response.json([['w_aaaaaaaaaa', ...at, 'photo'], ['w_bbbbbbbbbb', ...at]])
    if (path.includes('news')) return Response.json([['w_aaaaaaaaaa', { hearts: 2, comments: [] }], ['w_cccccccccc', { hearts: 9 }], null])
    if (path.endsWith('heart')) return Response.json({ hearts: 7 })
    return Response.json({ id: 'w_aaaaaaaaaa', wish: 'Hi', at, photo: [640, 480] })
  }, [])
  assert.deepEqual(await game.news(['w_aaaaaaaaaa']), [])
  await game.open('/wishes')
  assert.deepEqual(game.all().map((q) => !!q.pictured), [true, false])
  assert.deepEqual(game.all()[0].spot, game.all()[1].spot)
  assert.deepEqual((await game.read('w_aaaaaaaaaa')).photo, [640, 480])
  assert.deepEqual(await game.news(['w_aaaaaaaaaa', 'bad']), [['w_aaaaaaaaaa', { hearts: 2, comments: [] }]])
  assert.equal((await game.talk('w_aaaaaaaaaa')).hearts, 2)
  assert.deepEqual(await game.heart('w_aaaaaaaaaa', mine.me, true), { hearts: 7 })
  assert.deepEqual(asked, ['GET /wishes', 'GET /wishes/w_aaaaaaaaaa', 'GET /wishes/news?of=w_aaaaaaaaaa', 'POST /wishes/w_aaaaaaaaaa/heart'])
  assert.equal(await game.photo('w_aaaaaaaaaa'), '/wishes/w_aaaaaaaaaa/photo')
})

test('Your own message remembers the shape of its photo', () => {
  const saved = {}
  const store = { getItem: (k) => saved[k], setItem: (k, v) => (saved[k] = v) }
  const spot = { x: -6154, z: 3770.4, yaw: 0.8, pitch: 0.1 }
  wishShelf(store).save({ wish: 'Hi', name: '', place: 'Opera', spot, id: 'w_aaaaaaaaaa', lock: 'x', photo: [640, 480] })
  assert.deepEqual(wishShelf(store).all()[0].photo, [640, 480])
  assert.deepEqual(fitInside(4032, 3024, 1000), [1000, 750])
  assert.deepEqual(fitInside(300, 900, 1000), [300, 900])
})
