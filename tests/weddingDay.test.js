import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { translator } from '../src/words.js'
import { captions } from '../src/weddingDay/captions.js'
import { chapters, dayBook, hearsay, order, patience } from '../src/weddingDay/chapters.js'
import { missions, scoreBook, story } from '../src/missionBook.js'
import * as suit from '../src/weddingDay/suitPlan.js'
import { parts, scoldNames, voice } from '../src/weddingDay/suitVoices.js'
import * as ring from '../src/weddingDay/ringPlan.js'
import * as door from '../src/weddingDay/doorPlan.js'
import * as convoy from '../src/weddingDay/convoyPlan.js'
import * as shoe from '../src/weddingDay/shoePlan.js'
import * as khash from '../src/weddingDay/khashPlan.js'

const jar = (text) => ({ text, getItem() { return this.text ?? null }, setItem(k, v) { this.text = v } })
// The same dice each time.
const dice = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646

test('One chapter opens the next, and what was won before the story began stays open', () => {
  const scores = {}, store = jar(), book = dayBook(() => scores, store)
  assert.ok(book.open('narek') && !book.open('suit') && !book.open('cake'))
  assert.equal(book.next.id, 'narek')
  scores.narek = 1
  assert.ok(book.open('suit') && !book.open('ring'))
  assert.equal(book.next.id, 'suit')
  scores.cake = 2
  assert.ok(book.open('cake') && book.open('wedding') && !book.open('convoy'))
  // Not the cake that he already has.
  assert.equal(book.next.id, 'suit')
  for (let i = 1; i <= patience; i++) {
    assert.ok(!book.canSkip('suit'))
    assert.equal(book.failed('suit'), i)
  }
  assert.ok(book.canSkip('suit'))
  book.skip('suit')
  book.mark({ suit: 'blue' })
  const later = dayBook(() => scores, store)
  assert.ok(later.skipped('suit') && later.open('ring') && later.marks.suit === 'blue')
  scores.suit = 3
  assert.ok(!later.skipped('suit') && later.passed('suit'))
  for (const bad of ['x', '[]', '{"skipped":7}', '{"fails":{"nope":2,"suit":"a"},"marks":[1]}']) assert.ok(dayBook(() => ({}), jar(bad)).open('narek'), bad)
})
test('Every chapter but the album is a mission with stars, and each can be told by somebody else', () => {
  for (const id of order.slice(0, -1)) {
    assert.ok(missions.some((q) => q[0] === id), id)
    assert.ok(scoreBook(jar()).record(id, 1), id)
    assert.ok(hearsay[id], id)
  }
  assert.equal(new Set(order).size, chapters.length)
})
test('The black suit hangs highest, every step up to it is one he can climb, and garages hide him', () => {
  const [crates, one, two, shed, doves] = suit.blocks
  assert.ok(one.top - 0 < 2.45 + 1.2 && one.top - crates.top < 2.45 && shed.top - two.top < 2.45 && doves.top - shed.top < 2.45)
  assert.ok(shed.top > 3.65 && doves.top > 3.65)
  for (const [k, q] of Object.entries(suit.suits)) assert.equal(suit.topAt(q.u, q.v, q.y), q.y, k)
  // The way over the gap between the garages.
  assert.ok(two.u - two.w / 2 - (one.u + one.w / 2) < 2.2)
  assert.ok(!suit.sees({ u: 0, v: -5.6 }, { u: -5, v: 6.5, y: 0 }) && suit.sees({ u: 0, v: -5.6 }, { u: -5, v: 2, y: 2.5 }))
  assert.ok(suit.solidAt(-4.9, 2.2, 0.3, 0) && !suit.solidAt(-4.9, 2.2, 0.3, 2.5) && !suit.solidAt(suit.start.u, suit.start.v, 0.3, 0) && !suit.solidAt(suit.narek.u, suit.narek.v, 0.4, 0))
})
test('She only throws at whoever is after the washing, hits who stands still and misses who runs', () => {
  const quiet = suit.climb(dice(3))
  for (let i = 0; i < 1500; i++) assert.equal(quiet.step(0.03, { u: -8, v: -5, y: 0, vu: 0, vv: 0 }), null)
  const still = suit.climb(dice(5))
  for (let i = 0; i < 4000 && still.phase === 'climb'; i++) still.step(0.03, { u: -5, v: 2, y: 2.5, vu: 0, vv: 0 })
  assert.equal(still.phase, 'caught')
  const quick = suit.climb(dice(7))
  let u = -7, way = 4
  for (let i = 0; i < 1800; i++) {
    if (i % 45 === 0) way = -way
    u += way * 0.03
    quick.step(0.03, { u, v: 2, y: 2.5, vu: way, vv: 0 })
  }
  assert.ok(quick.hits < 4, String(quick.hits))
  const s = suit.climb(dice(2))
  assert.equal(s.near({ u: 8.9, v: 4.7, y: 6.8 }), 'black')
  s.take('black')
  assert.ok(s.home({ ...suit.narek, y: 0 }))
  assert.equal(s.give(), 3)
  const o = { from: { u: 0, v: -5, y: 2 }, to: { u: 4, v: 3, y: 2.5 }, flight: 1.2, age: 1.2 }
  assert.ok(Math.abs(suit.flying(o).y - 2.6) < 1e-9 && suit.flying({ ...o, age: 0.5 }).y > 2.6)
})
test('The witnesses lead to the dog, a second question and a wrong name cost something', () => {
  const s = ring.inquiry()
  for (const w of ring.witnesses) assert.ok(s.ask(w.id, 0))
  assert.ok(s.ready && !s.extra && s.notes.length === 3)
  s.ask('taxi', 1)
  s.ask('taxi', 1)
  assert.equal(s.extra, 1)
  assert.equal(s.accuse('nardi'), false)
  assert.equal(s.accuse('dog'), true)
  assert.equal(ring.stars(s, { startled: 0 }), 2)
  assert.equal(ring.stars({ extra: 0, wrong: 0 }, { startled: 2 }), 3)
  for (const q of ring.accused) assert.ok(q.no || q.yes)
})
test('The dog runs from whoever runs, and comes for the meat of whoever waits', () => {
  const wild = ring.befriend()
  wild.wait = 0
  assert.equal(wild.step(0.03, 6, 5), 'bolt')
  const d = ring.befriend()
  let near = 7
  for (let i = 0; i < 6000 && !d.ready(near); i++) {
    if (!d.food && d.offer({ x: 0, z: 0 })) d.reached()
    const e = d.step(0.03, near, 0)
    assert.notEqual(e, 'bolt')
    if (e === 'eaten') near = Math.max(1.6, near - 2)
  }
  assert.ok(d.ready(near) && d.meat >= 0, `${d.trust} ${d.meat}`)
})
test('A good ear brings the price of the bride down, a bad one costs a heart', () => {
  for (let n = 1; n < 30; n++) {
    const good = door.haggle(dice(n)), bad = door.haggle(dice(n))
    while (!good.done) {
      const three = good.offers()
      assert.equal(new Set(three).size, 3)
      assert.ok(three.includes(good.tell.best))
      assert.ok(good.say(good.tell.best))
      bad.say(bad.offers().find((k) => k !== bad.tell.best))
    }
    assert.ok(good.price <= door.purse && good.cost() === 0 && bad.cost() === 1)
    for (const [i, q] of good.list.entries()) assert.ok(!i || q.mood !== good.list[i - 1].mood)
    const three = door.pickQuestions(dice(n))
    assert.equal(new Set(three.map((q) => q.q)).size, 3)
    for (const q of three) assert.deepEqual([...q.order].sort(), [0, 1, 2])
  }
})
test('Whispering works while they look away, and dancing on the beat', () => {
  const quiet = door.whisper(dice(4)), loud = door.whisper(dice(4))
  for (let i = 0; i < 3000 && !quiet.done; i++) quiet.step(0.02, quiet.look === 'away')
  assert.ok(quiet.done && !quiet.caught)
  for (let i = 0; i < 400 && !loud.done; i++) loud.step(0.02, true)
  assert.ok(loud.caught > 0)
  const d = door.dance(dice(8))
  while (!d.done) {
    d.step(0.016)
    const q = d.notes.find((n) => n.hit === null && n.at <= d.time)
    if (q) assert.notEqual(d.press(q.step), 'wrong')
  }
  assert.equal(d.share, 1)
  const lazy = door.dance(dice(8))
  while (!lazy.done) lazy.step(0.016)
  assert.ok(!lazy.good() && lazy.share === 0)
})
test('The cars follow in your tracks, get lost behind somebody who races, and come back to the horn', () => {
  const t = convoy.tracks()
  for (let i = -60; i < 1500; i++) t.add(i, Math.sin(i / 40) * 20)
  const mid = t.at(100.2)
  assert.ok(t.near(mid.x, mid.z).d < 1.6)
  const slow = convoy.convoy(), fast = convoy.convoy()
  for (const [c, pace] of [[slow, 11], [fast, 30]]) {
    let head = 60
    c.set(head)
    for (let i = 0; i < 1000; i++) c.step(0.033, (head += pace * 0.033), () => 60, () => 20)
  }
  assert.equal(slow.together, 3)
  assert.ok(slow.cars[0].s > slow.cars[1].s + 6 && slow.cars[1].s > slow.cars[2].s + 6)
  assert.equal(fast.together, 0)
  assert.equal(fast.honk(0, () => 10), 'found')
  assert.equal(fast.together, 1)
  for (let i = 0; i < 60; i++) (slow.honk(3, () => 0), slow.step(1.2, slow.cars[0].s + 10, () => 0, () => 20))
  slow.time = 100
  for (const q of slow.cars) q.lost = false
  assert.equal(slow.arrive(0), 3)
  assert.equal(convoy.convoy().arrive(0) > 0, true)
})
test('Of five guests exactly one can be the liar', () => {
  const seen = new Set()
  for (let n = 1; n < 120; n++) {
    const q = shoe.mystery(dice(n * 7919))
    assert.equal(q.said.length, 5)
    seen.add(q.thief)
    for (const line of q.lines) assert.ok(line.length > 20)
  }
  assert.equal(seen.size, 5)
})
test('Whoever keeps running catches the thief, whoever stops loses him', () => {
  const run = shoe.pursuit(400, dice(5)), rest = shoe.pursuit(400, dice(5))
  let me = -8
  for (let i = 0; i < 4000 && run.phase === 'run'; i++) {
    me += 0.95 * shoe.sprint * 0.033
    run.step(0.033, Math.max(0, run.s - me))
  }
  assert.equal(run.phase, 'caught')
  for (let i = 0; i < 4000 && rest.phase === 'run'; i++) rest.step(0.033, rest.s + 8)
  assert.equal(rest.phase, 'lost')
})
test('A calm driver brings four healthy people to the khash, a racing driver none', () => {
  const calm = khash.ride(), wild = khash.ride()
  for (let i = 0; i < 6000; i++) calm.step(0.033, i % 300 < 40 ? -1.9 : 1, i % 200 < 60 ? 1.4 : 0)
  assert.equal(calm.sick, 0)
  assert.equal(calm.arrive(), 3)
  for (let i = 0; i < 3000 && wild.phase === 'drive'; i++) wild.step(0.033, i % 60 < 25 ? -8 : 5, 5)
  assert.equal(wild.phase, 'mess')
  const air = khash.ride()
  assert.ok(air.open() && !air.open())
})

test('The wedding day speaks Russian and Armenian', () => {
  const quote = (q) => '“' + q + '”'
  const said = [
    ...chapters.flatMap((q) => [q.title, q.tease]), ...Object.values(hearsay), ...story.flatMap((q) => q.slice(1)),
    ...Object.values(suit.suits).map((q) => quote(q.says)), ...Object.values(suit.suits).flatMap((q) => ['Take ' + q.name.toLowerCase(), 'Swap for ' + q.name.toLowerCase()]), ...suit.scolds,
    ...ring.witnesses.flatMap((q) => [q.who, q.hello, ...q.ask.flat()]), ...ring.accused.flatMap((q) => [q.name, quote(q.no ?? q.yes)]),
    ...door.tells.map((q) => quote(q.line)), ...Object.values(door.tactics).flatMap((q) => [q.label, q.good, q.bad]),
    ...door.questions.flatMap((q) => [`“Narek! ${q.q}”　Narek looks at you. He has no idea.`, ...q.a, ...q.says]),
    ...convoy.crew.flatMap((q) => [q.who, q.line]), ...khash.riders.flatMap((q) => [q.who, ...q.lines, q.sick]),
    ...shoe.guests.flatMap((q) => [q.name, `It was you, ${q.name}!`, `After ${q.name}!`]), ...shoe.denials.map(quote), ...shoe.mystery(dice(9)).lines.flatMap((q) => [q, quote(q)]),
    '“Six salads, not a drop spilled! Aram, jan, you drive like a real uncle.”　·　3:20　·　2 dents', '5 pieces of khorovats', '2 of 5 have talked', '0:33　·　2 hits', 'First: The suit', 'Opens after “The suit”.',
  ]
  const book = { marks: {}, skipped: () => false, passed: () => true }
  for (const marks of [{}, { dents: 5, suit: 'blue', ring: 2, price: 16000, lost: 1, thief: 'Karo', sick: 1 }, { suit: 'velvet', sick: 2 }, { suit: 'black' }]) {
    Object.assign(book, { marks })
    for (const id of order.slice(0, -1)) said.push(captions(id, book))
  }
  for (const lang of ['ru', 'hy']) {
    const t = translator(Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)))
    const bad = said.filter((line) => { const to = t(line); return !to || /[a-z]{3}/i.test(to) })
    assert.deepEqual(bad, [], lang)
  }
})

test('A roof of the wedding day holds him up, also while he walks on it', () => {
  const game = readFileSync('src/game.js', 'utf8')
  assert.match(game, /let support = .*day\.top\(p\.x, p\.z, p\.y\)/)
  for (const b of suit.blocks.slice(0, 4)) for (const k of [-0.45, 0, 0.45]) {
    const u = b.u - Math.abs(k) * b.w, v = b.v + k * b.d
    assert.equal(suit.topAt(u, v, b.top), b.top)
    assert.ok(!suit.solidAt(u, v, 0, b.top) || b.kind === 'shed')
  }
})

test('Every line of the suit has a voice, and Auntie says what fits', () => {
  const said = ['roof', 'crates', 'tracksuit', ...Object.keys(suit.suits)].map((q) => 'narek-' + q)
  for (const q of ['black', 'switch', 'suit', ...suit.kinds]) said.push(voice('aram-' + q), voice('aram-' + q, 1))
  assert.equal(scoldNames.length, suit.scolds.length)
  for (const name of [...said, ...scoldNames, 'auntie-eat']) assert.ok(parts[name], name)
  // No line reaches into the next one.
  const line = Object.values(parts).sort((a, b) => a[0] - b[0])
  line.forEach(([from, long], i) => assert.ok(long > 0.5 && (!line[i + 1] || from + long < line[i + 1][0])))
  assert.equal(suit.scolding([]), 0)
  assert.equal(suit.scolding([0], { next: 'pan', y: 5 }), 5)
  assert.equal(suit.scolding([0], { carrying: 'black' }), 6)
  assert.equal(suit.scolding([0], { y: 5 }), 4)
  const told = []
  for (let i = 0; i < 14; i++) told.push(suit.scolding(told, { y: 5, carrying: 'blue' }))
  assert.equal(new Set(told.slice(0, 7)).size, 7)
  assert.equal(new Set(told.slice(7)).size, 7)
})
