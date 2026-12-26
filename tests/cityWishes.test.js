import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cityWishes } from '../src/cityWishes.js'
import { edit } from '../server/drafts.mjs'
import { withDrafts } from '../server/local.mjs'
import { check, files, inGame, readDrafts } from '../tools/first-wishes.mjs'
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }

const at = [-6154, 3770.4, 45.8, 5.7],
  id = 'w_abcdefghij'
function server(answers) {
  const asked = []
  const get = async (path, { method = 'GET', body, headers } = {}) => {
    asked.push(method + ' ' + path)
    const q = answers[method + ' ' + path]
    if (!q) throw new TypeError('offline')
    const [status, value] = typeof q === 'function' ? q({ body, headers }) : q
    return new Response(JSON.stringify(value), { status })
  }
  return { get, asked }
}

test('The game asks for the spots once and for a wish only when somebody opens it', async () => {
  const { get, asked } = server({
    'GET /wishes': [200, [[id, ...at], ['bad', ...at], [id, 1], null, 'x']],
    ['GET /wishes/' + id]: [200, { id, wish: 'Peace\u202e', name: 'Ani', place: 'Opera', at }],
  })
  const city = cityWishes(get, [])
  assert.equal(city.on, false)
  await city.open('/wishes')
  assert.equal(city.on, true)
  assert.deepEqual(city.all().map((q) => [q.id, q.from]), [[id, 'city']])
  assert.deepEqual(asked, ['GET /wishes'])
  const [a, b] = await Promise.all([city.read(id), city.read(id)])
  assert.equal(a, b)
  assert.deepEqual([a.wish, a.name, a.place, a.spot.x], ['Peace', 'Ani', 'Opera', at[0]])
  assert.equal(asked.length, 2)
})

test('A message approved during a game appears without a reload, and a removed one leaves', async () => {
  const other = 'w_bcdefghijk',
    answers = { 'GET /wishes': [200, []] }
  const { get } = server(answers)
  const city = cityWishes(get, [['first-1', ...at]])
  await city.open('/wishes')
  assert.deepEqual(city.all().map((q) => q.id), ['first-1'])
  answers['GET /wishes'] = [200, [[id, ...at], [other, ...at]]]
  await city.renew()
  assert.deepEqual(city.all().map((q) => q.id), ['first-1', id, other])
  // The same answer again leaves the markers alone.
  const before = city.changes
  await city.renew()
  assert.equal(city.changes, before)
  // Without an answer the city keeps what it has.
  delete answers['GET /wishes']
  await city.renew()
  assert.equal(city.all().length, 3)
  answers['GET /wishes'] = [200, [[other, ...at]]]
  await city.renew()
  assert.deepEqual(city.all().map((q) => q.id), ['first-1', other])
  assert.ok(city.changes > before)
})

test('The words of a link count only when the city has the same ones', async () => {
  const link = { id, wish: 'Peace', name: 'Ani', place: 'Opera' }
  const { get, asked } = server({
    'GET /wishes': [200, []],
    [`POST /wishes/${id}/same`]: ({ body }) => [200, { same: JSON.parse(body).wish === 'Peace' }],
  })
  const city = cityWishes(get, [])
  // A copy without a server has nobody to ask.
  assert.equal(await city.same(link), true)
  await city.open('/wishes')
  assert.equal(await city.same(link), true)
  assert.equal(await city.same({ ...link, wish: 'Insult' }), false)
  assert.equal(asked.length, 3)
  assert.equal(await city.same({ ...link, id: '' }), false)
  assert.equal(asked.length, 3)
  await assert.rejects(city.same({ ...link, id: 'w_bcdefghijk' }))
})

test('Without a server nothing is asked and the first wishes still open', async () => {
  const { get, asked } = server({ 'GET ./notes/first.json': [200, { 'first-1': { wish: 'Խաղաղություն', also: 'Peace', name: 'Ani, Gyumri', place: 'Opera' } }] })
  const city = cityWishes(get, [['first-1', ...at], ['first-2', ...at]])
  await city.open('')
  assert.equal(city.on, false)
  assert.equal(city.all().length, 2)
  assert.deepEqual(asked, [])
  const q = await city.read('first-1')
  assert.deepEqual([q.wish, q.also, q.first, q.from], ['Խաղաղություն', 'Peace', true, 'city'])
  await assert.rejects(city.read('first-2'))
  assert.deepEqual(asked, ['GET ./notes/first.json'])
})

test('A server that is down never stops the game, and a wish can be sent again', async () => {
  const answers = {}
  const { get } = server(answers)
  const city = cityWishes(get, [])
  await city.open('/wishes')
  assert.deepEqual(city.all(), [])
  await assert.rejects(city.send({ wish: 'Peace' }, at), (error) => !error.told)
  await assert.rejects(city.read(id))
  answers['POST /wishes'] = ({ body }) => (assert.deepEqual(JSON.parse(body), { wish: 'Peace', name: '', place: '', at }), [201, { id, lock: 'k' }])
  answers['GET /wishes/' + id] = [200, { wish: 'Peace', at }]
  assert.deepEqual(await city.send({ wish: ' Peace ' }, at), { id, lock: 'k' })
  assert.equal((await city.read(id)).wish, 'Peace')
  answers['POST /wishes'] = [429, { error: 'Come back tomorrow.' }]
  await assert.rejects(city.send({ wish: 'Peace' }, at), (error) => error.told && error.message === 'Come back tomorrow.')
})

test('A reported wish disappears for that player, and removing one twice is fine', async () => {
  const { get } = server({
    'GET /wishes': [200, [[id, ...at]]],
    [`POST /wishes/${id}/report`]: [200, {}],
    ['GET /wishes/' + id]: [404, { error: 'gone' }],
    ['DELETE /wishes/' + id]: ({ headers }) => (assert.equal(headers['x-wish-lock'], 'k'), [404, { error: 'gone' }]),
  })
  const city = cityWishes(get, [])
  await city.open('/wishes')
  const before = city.changes
  await city.report(id)
  assert.deepEqual(city.all(), [])
  assert.ok(city.changes > before)
  await city.remove(id, 'k')
  assert.equal(await city.shown(id), false)
})

test('The first wishes are complete, stand in the open, and only a yes reaches the game', () => {
  const list = readDrafts(),
    streets = makeNetwork(data)
  assert.equal(new Set(list.map((q) => q.id)).size, list.length)
  for (const q of list) {
    assert.deepEqual(check(q), [], q.id)
    const [x, z, , , y] = q.at
    assert.ok(streets.contains(x, z), q.id + ' is outside the map')
    assert.ok(y !== undefined || !streets.solid(x, z, 0.5), q.id + ' is inside a building')
  }
  const made = inGame(list)
  assert.equal(readFileSync(files.pins, 'utf8'), made.pins, 'Run npm run wishes')
  assert.equal(readFileSync(files.words, 'utf8'), made.words, 'Run npm run wishes')
  const some = [{ ...list[0], state: 'yes', show: 'en' }, { ...list[1], state: 'no' }, { ...list[2], state: 'new' }]
  const { [list[0].id]: only, ...rest } = JSON.parse(inGame(some).words)
  assert.deepEqual(rest, {})
  assert.deepEqual([only.wish, only.also], [list[0].en, list[0].hy])
})

test('An edit changes the words and the choice, never the spot', () => {
  const list = [structuredClone(readDrafts()[0])]
  const spot = [...list[0].at]
  assert.ok(edit(list, 'nope', {}).error)
  assert.match(edit(list, list[0].id, { hy: ' ' }).error, /the Armenian/)
  edit(list, list[0].id, { hy: 'Նոր  բառեր', state: 'yes', at: [1, 2, 3, 4], id: 'first-9' })
  assert.deepEqual([list[0].hy, list[0].state], ['Նոր բառեր', 'yes'])
  assert.deepEqual(list[0].at, spot)
  assert.notEqual(list[0].id, 'first-9')
})

test('On the maker’s computer the waiting ones can be read in the game too', async () => {
  const at = [-6140, 3764, 42, 9]
  const drafts = () => [
    { id: 'first-1', state: 'yes', show: 'hy', hy: 'Նոր բառեր', en: 'New words', name: 'Ani', place: 'Opera', at },
    { id: 'first-2', state: 'no', show: 'hy', hy: 'ա', en: 'a', name: 'B', place: 'Opera', at },
    { id: 'first-3', state: 'new', show: 'en', hy: 'բ', en: 'b', name: 'C', place: 'Opera', at },
  ]
  const others = async (request, path) => Response.json(path ? { at, wish: 'Hello', name: '', place: 'Opera' } : [['w_abcdefghij', ...at]])
  const handle = withDrafts(others, drafts)
  const mine = cityWishes((url, options) => handle(new Request('http://city' + url, { method: options?.method }), url.replace(/^\/wishes\/?/, ''), '1'), [['first-1', 1, 2, 3, 4]])
  await mine.open('/wishes')
  assert.deepEqual(mine.all().map((q) => [q.id, !!q.first]), [['first-1', true], ['first-3', true], ['w_abcdefghij', false]])
  const [first, waiting] = await Promise.all([mine.read('first-1'), mine.read('first-3')])
  assert.deepEqual([first.wish, first.also, first.spot.x], ['Նոր բառեր', 'New words', -6140])
  assert.deepEqual([waiting.wish, waiting.also], ['b', 'բ'])
  await assert.rejects(mine.read('first-2'))
  assert.equal((await mine.read('w_abcdefghij')).wish, 'Hello')
})
