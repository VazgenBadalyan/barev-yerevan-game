import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wishServer } from '../server/wishes.js'
import { sqlite } from '../server/local.mjs'

const key = 'a-key-only-for-this-test',
  at = [-6154, 3770.4, 45.8, 5.7],
  counts = { host: 'https://count.example', key: 'phc_test' }
async function city({ db, ...more } = {}) {
  db ??= await sqlite(':memory:')
  let now = 1798000000000,
    broken = false
  const sent = [],
    work = []
  const ask = async (url, options) => {
    if (broken) throw new Error('No answer')
    sent.push({ url, ...JSON.parse(options.body) })
    return new Response('{}')
  }
  const handle = wishServer({ db, key, salt: 'salt', now: () => ++now, counts, ask, ...more })
  const call = async (method, path, body, headers = {}) => {
    const r = await handle(new Request('https://city.example/' + path, { method, body: body && JSON.stringify(body), headers }), path, '10.0.0.1', (q) => work.push(q))
    await Promise.all(work.splice(0))
    return { status: r.status, body: await r.json() }
  }
  const add = (wish) => call('POST', '', { wish, name: 'Ani, Gyumri', place: 'Opera', at })
  return { db, sent, call, add, events: () => sent.flatMap((q) => q.batch), fail: (on) => (broken = on) }
}

test('The site counts every saved message and comment, and tells nothing about them', async () => {
  const { add, call, sent, events } = await city()
  const { body } = await add('Papik used to bring me here')
  await call('POST', body.id + '/comments', { words: 'Mine too', name: 'Aram' })
  assert.deepEqual(events().map((q) => q.event), ['message saved', 'comment saved'])
  assert.equal(sent[0].url, 'https://count.example/batch/')
  assert.equal(events()[0].properties.photo, false)
  assert.equal(new Date(events()[0].timestamp).getFullYear(), 2026)
  assert.doesNotMatch(JSON.stringify(sent), /Papik|Mine too|Ani|Aram|Gyumri|Opera|-6154|10\.0\.0\.1|w_|c_[0-9a-z]{10}/)
  // Something that was not saved is not counted.
  assert.equal((await add('')).status, 400)
  assert.equal(events().length, 2)
})

test('Messages saved earlier are counted once, with their own time', async () => {
  const before = await city({ counts: null })
  await before.add('From last week')
  await before.add('From yesterday')
  assert.equal(before.sent.length, 0)
  const { call, events } = await city({ db: before.db })
  const look = () => call('GET', 'approve/list', undefined, { authorization: 'Bearer ' + key })
  assert.equal((await look()).status, 200)
  assert.equal(events().length, 2)
  assert.ok(events()[0].timestamp < events()[1].timestamp)
  await look()
  assert.equal(events().length, 2)
})

test('When the counts do not answer, the message is safe and counted later', async () => {
  const { add, events, fail } = await city()
  const quiet = console.error
  console.error = () => {}
  fail(true)
  assert.equal((await add('First')).status, 201)
  console.error = quiet
  fail(false)
  await add('Second')
  assert.equal(events().length, 2)
})

test('A site without visit counts sends nothing', async () => {
  for (const counts of [null, undefined, { host: 'https://count.example' }]) {
    const { add, sent } = await city({ counts })
    await add('Quiet')
    assert.equal(sent.length, 0)
  }
})
