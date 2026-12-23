import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { counter, counting, declined, tally, timedId } from '../src/counting.js'
import { countingPlace } from '../tools/counting.mjs'

const store = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }
}
function setup(start = Date.UTC(2026, 11, 23), keep = store(), sitting = store()) {
  const clock = { at: start },
    sent = []
  const c = counter({ key: 'phc_test', host: 'https://eu.i.posthog.com' }, { keep, sitting, now: () => clock.at, post: (url, body, leaving) => sent.push({ url, leaving, ...JSON.parse(body) }) })
  return { c, clock, sent, keep, sitting }
}

test('nothing is counted without a key', () => {
  assert.equal(counting, null)
  assert.doesNotThrow(() => tally('mission finished', { mission: 'cake' }))
  assert.equal(countingPlace({}), null)
})
test('only a public project key and a known region are accepted', () => {
  const key = 'phc_' + 'a'.repeat(40)
  assert.deepEqual(countingPlace({ YEREVAN_POSTHOG: key, YEREVAN_POSTHOG_REGION: 'EU' }), { key, host: 'https://eu.i.posthog.com' })
  assert.throws(() => countingPlace({ YEREVAN_POSTHOG: 'phx_' + 'a'.repeat(40), YEREVAN_POSTHOG_REGION: 'eu' }), /phc_/)
  assert.throws(() => countingPlace({ YEREVAN_POSTHOG: key }), /eu or us/)
})
test('a sitting id starts with its time, as PostHog needs', () => {
  const at = Date.UTC(2026, 11, 23, 10)
  const id = timedId(at, new Uint8Array(16).fill(255))
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(parseInt(id.replaceAll('-', '').slice(0, 12), 16), at)
})
test('counts a visit, its time on screen and a return the next day', () => {
  const { c, clock, sent, keep } = setup()
  c.open({ phone: true, language: 'hy' })
  clock.at += 90e3
  c.add('mission finished', { mission: 'cake', stars: 3 })
  c.show(false)
  // Away for ten minutes: that time does not count.
  clock.at += 600e3
  c.show(false)
  c.show(true)
  clock.at += 30e3
  c.show(false)
  const all = sent.flatMap((q) => q.batch)
  assert.deepEqual(all.map((q) => q.event), ['city opened', 'mission finished', 'time in the city', 'time in the city'])
  assert.deepEqual(all.filter((q) => q.event === 'time in the city').map((q) => q.properties.seconds), [90, 30])
  assert.ok(sent.every((q) => q.url === 'https://eu.i.posthog.com/batch/' && q.api_key === 'phc_test' && q.leaving))
  assert.equal(new Set(all.map((q) => q.properties.$session_id)).size, 1)
  assert.ok(all.every((q) => q.properties.$process_person_profile === false))
  const next = setup(clock.at + 24 * 3600e3, keep)
  next.c.open({})
  next.c.flush()
  const [again] = next.sent[0].batch
  assert.equal(again.properties.distinct_id, all[0].properties.distinct_id)
  assert.equal(again.properties.visit, 2)
  assert.notEqual(again.properties.$session_id, all[0].properties.$session_id)
})
test('a long pause or a whole day starts a new sitting', () => {
  const { c, clock, sent } = setup()
  c.add('a')
  clock.at += 29 * 60e3
  c.add('b')
  clock.at += 31 * 60e3
  c.add('c')
  for (let i = 0; i < 26 * 3; i++) {
    clock.at += 20 * 60e3
    c.add('d')
  }
  c.flush()
  const seats = sent[0].batch.map((q) => [q.properties.$session_id, Date.parse(q.timestamp)])
  assert.equal(sent[0].batch.length, 60)
  const first = new Map()
  for (const [id, at] of seats) {
    const start = parseInt(id.replaceAll('-', '').slice(0, 12), 16)
    assert.ok(at >= start && at < start + 24 * 3600e3)
    first.set(id, start)
  }
  assert.equal(first.size, 2)
})
test('works when the browser remembers nothing', () => {
  const broken = { getItem() { throw new Error('no') }, setItem() { throw new Error('no') } }
  const { c, sent } = setup(undefined, broken, undefined)
  c.open({})
  c.flush()
  c.flush()
  assert.equal(sent.length, 1)
})
test('respects a browser that asks not to be followed', () => {
  assert.equal(declined({ globalPrivacyControl: true }), true)
  assert.equal(declined({ doNotTrack: '1' }), true)
  assert.equal(declined({ doNotTrack: null }), false)
})
test('no event carries words or names a player typed', () => {
  for (const file of readdirSync('src').filter((f) => f.endsWith('.js') && f !== 'counting.js'))
    for (const [call] of readFileSync('src/' + file, 'utf8').matchAll(/tally\('[^\n]*/g))
      assert.doesNotMatch(call, /\b(wish|words|name|text|draft|said|email|card)\b(?!:)/, file + ': ' + call)
})
test('no file hides the counter behind a name of its own', () => {
  for (const file of readdirSync('src').filter((f) => f.endsWith('.js') && f !== 'counting.js')) {
    const code = readFileSync('src/' + file, 'utf8')
    if (!/tally\('/.test(code)) continue
    assert.match(code, /import \{ tally \} from '\.\/counting\.js'/, file)
    assert.doesNotMatch(code, /\b(const|let|var|function)\s+tally\b|[(,]\s*tally\s*[,)=]/, file)
  }
})
