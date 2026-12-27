import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { about, arrival, counter, counting, declined, system, tally, timedId, touchFirst, trouble } from '../src/counting.js'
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
  // The pages around the game see shared links, which carry a message after the #.
  assert.doesNotMatch(readFileSync('web/visits.js', 'utf8'), /\.hash\b|textContent|\.value\b/)
})
test('the counter stands alone, because the front page gets this one file as it is', () => {
  assert.doesNotMatch(readFileSync('src/counting.js', 'utf8'), /^\s*(import|export .* from)\b|\bimport\(/m)
})
test('no file hides the counter behind a name of its own', () => {
  for (const file of readdirSync('src').filter((f) => f.endsWith('.js') && f !== 'counting.js')) {
    const code = readFileSync('src/' + file, 'utf8')
    if (!/tally\('/.test(code)) continue
    assert.match(code, /import \{ (\w+, )*tally \} from '\.\/counting\.js'/, file)
    assert.doesNotMatch(code, /\b(const|let|var|function)\s+tally\b|[(,]\s*tally\s*[,)=]/, file)
  }
})

test('tells the project link from the link to its maker', () => {
  assert.equal(about({ href: 'https://github.com/someone/barev-yerevan-game' }), 'project page opened')
  assert.equal(about({ href: 'https://example.com/' }), 'creator page opened')
})
test('every page around the game gets the counter only with a key', () => {
  for (const page of ['web/index.html', 'web/contribute.html']) {
    const html = readFileSync(page, 'utf8')
    assert.equal(html.split('<!-- visits -->').length, 2, page)
    assert.doesNotMatch(html, /visits\.js/, page)
  }
  // Scrolling has to stay smooth, so nothing may run on it.
  assert.doesNotMatch(readFileSync('web/visits.js', 'utf8'), /'(scroll|wheel|touchmove|mousemove|pointermove)'|setInterval/)
})

test('says how somebody arrived', () => {
  const here = 'https://yerevanbarev.com'
  const by = (search, before = '') => arrival(search, before, here)
  assert.equal(by('', here + '/'), 'play now')
  assert.equal(by(''), 'game link')
  assert.equal(by('', 'https://t.me/'), 'game link')
  // The front page passes a shared message on, so it is the page before.
  assert.equal(by('?start=wish&at=1,2,3,4', here + '/?start=wish&at=1,2,3,4'), 'message link')
  assert.equal(by('?start=wish', here + '/'), 'celebrate 2027')
  assert.equal(by('?start=card&card=la-boheme', here + '/'), 'highlight list')
  assert.equal(by('?start=card&card=la-boheme', here + '/cards/la-boheme/'), 'highlight link')
  assert.equal(by('?start=card&card=la-boheme'), 'highlight link')
  assert.equal(by('?start=card', here + '/'), 'highlight search')
  assert.equal(by('?start=vardavar', here + '/'), 'bingo')
  assert.equal(by('?start=vardavar', 'not an address'), 'place link')
})
test('an error is counted without words from the page or its link', () => {
  assert.equal(trouble(new SyntaxError('Unexpected token \'B\', "Barev papik" is not valid JSON')), 'SyntaxError: Unexpected token …, … is not valid JSON')
  assert.equal(trouble(new Error('Failed to load https://a.am/play?start=wish#m=abc now')), 'Error: Failed to load https://a.am/play now')
  assert.equal(trouble(undefined), 'unknown')
  assert.ok(trouble('x'.repeat(500)).length <= 120)
})
test('names the browser and the system', () => {
  const ios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)'
  assert.deepEqual(system(ios + ' Version/18.1 Mobile/15E148 Safari/604.1'), { $browser: 'Safari', $os: 'iOS' })
  assert.deepEqual(system(ios + ' Mobile/15E148 Instagram 350.0'), { $browser: 'Instagram', $os: 'iOS' })
  assert.deepEqual(system('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0'), { $browser: 'Microsoft Edge', $os: 'Windows' })
  assert.deepEqual(system(), { $browser: 'Other', $os: 'Other' })
})
test('smoothness and long visits', () => {
  const { c, clock, sent } = setup()
  c.open({})
  c.frame(4000)
  for (let i = 0; i < 300; i++) c.frame(20)
  c.frame(400)
  c.frame(9000)
  clock.at += 5 * 60e3 + 1000
  c.tick()
  clock.at += 60e3
  c.show(false)
  const times = sent.flatMap((q) => q.batch).filter((q) => q.event === 'time in the city').map(({ properties: { seconds, fps, freezes } }) => ({ seconds, fps, freezes }))
  assert.deepEqual(times, [{ seconds: 301, fps: 47, freezes: 1 }, { seconds: 60, fps: undefined, freezes: undefined }])
})
test('somebody who only saw the front page is the same person later, on their first visit', () => {
  const keep = store()
  const front = setup(undefined, keep)
  front.c.add('front page opened')
  front.c.flush()
  const game = setup(undefined, keep)
  game.c.open({})
  game.c.flush()
  const [a, b] = [front, game].map((q) => q.sent[0].batch[0].properties)
  assert.equal(a.distinct_id, b.distinct_id)
  assert.equal(b.visit, 1)
})

test('a mission is finished once, and a walk past a message is not a read message', () => {
  const game = readFileSync('src/game.js', 'utf8'), talk = readFileSync('src/cityTalk.js', 'utf8')
  assert.match(game, /if \(id !== 'vardavar' \|\| stars === 3\) tally\('mission finished'/)
  assert.match(talk, /counted\.has\(card\.id\)\) return/)
  assert.doesNotMatch(talk, /tally\('message written'[^\n]*place/)
})
test('counting costs the game almost nothing', () => {
  const { c } = setup()
  c.open({})
  const from = performance.now()
  for (let i = 0; i < 100000; i++) c.frame(16)
  const frame = (performance.now() - from) / 100000
  // A sixtieth of a second is 16.7 ms. This may take a ten-thousandth of it.
  assert.ok(frame < 0.0017, frame + ' ms for each frame')
})

test('An iPad counts as a touch device, also with a trackpad, and a Mac does not', () => {
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.5 Safari/605.1.15'
  assert.equal(touchFirst({ userAgent: mac, maxTouchPoints: 5 }, true), true)
  assert.equal(touchFirst({ userAgent: mac, maxTouchPoints: 5 }, false), true)
  assert.equal(touchFirst({ userAgent: mac, maxTouchPoints: 0 }, false), false)
  assert.equal(touchFirst({ userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/140.0', maxTouchPoints: 10 }, false), false)
})
