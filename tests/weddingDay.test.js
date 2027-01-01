import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { translator } from '../src/words.js'
import { captions } from '../src/weddingDay/captions.js'
import { chapters, dayBook, hearsay, order, patience, shown } from '../src/weddingDay/chapters.js'
import { missions, scoreBook, story } from '../src/missionBook.js'
import * as suit from '../src/weddingDay/suitPlan.js'
import { parts, recorded, scoldNames } from '../src/weddingDay/suitVoices.js'
import * as chase from '../src/narekVoices.js'
import * as ring from '../src/weddingDay/ringPlan.js'
import * as door from '../src/weddingDay/doorPlan.js'
import * as convoy from '../src/weddingDay/convoyPlan.js'
import * as shoe from '../src/weddingDay/shoePlan.js'
import * as ringVoices from '../src/weddingDay/ringVoices.js'
import * as khash from '../src/weddingDay/khashPlan.js'

const jar = (text) => ({ text, getItem() { return this.text ?? null }, setItem(k, v) { this.text = v } })
// The same dice each time.
const dice = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646

test('One chapter opens the next, and what was won before the story began stays open', () => {
  const scores = {}, store = jar(), book = dayBook(() => scores, store, order.length)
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
  const later = dayBook(() => scores, store, order.length)
  assert.ok(later.skipped('suit') && later.open('ring') && later.marks.suit === 'blue')
  scores.suit = 3
  assert.ok(!later.skipped('suit') && later.passed('suit'))
  for (const bad of ['x', '[]', '{"skipped":7}', '{"fails":{"nope":2,"suit":"a"},"marks":[1]}']) assert.ok(dayBook(() => ({}), jar(bad), order.length).open('narek'), bad)
})
test('Only the first three chapters can be played for now', () => {
  const scores = { narek: 1, cake: 3, wedding: 2 }, book = dayBook(() => scores, jar())
  assert.ok(book.open('narek') && book.open('suit') && book.more && book.after('narek').id === 'suit')
  scores.suit = scores.ring = 1
  assert.ok(book.after('suit').id === 'ring' && !book.after('ring') && !book.next && book.done === 3)
  for (const id of order.slice(3)) assert.ok(!book.open(id) && !book.ready(id), id)
  assert.deepEqual(shown.map((q) => q.id), ['narek', 'suit', 'ring'])
})
test('Every chapter but the album is a mission with stars, and each can be told by somebody else', () => {
  for (const id of order.slice(0, -1)) {
    assert.ok(missions.some((q) => q[0] === id), id)
    assert.ok(scoreBook(jar()).record(id, 1), id)
    assert.ok(hearsay[id], id)
  }
  assert.equal(new Set(order).size, chapters.length)
})
test('The crates are the only way up, and the roofs are open', () => {
  const [crates, right, left] = suit.blocks
  assert.ok(crates.top < 2.4 && suit.roof - crates.top < 2.45 && suit.roof > 3.65)
  // One jump over the gap between the garages.
  const gap = right.u - right.w / 2 - (left.u + left.w / 2)
  assert.ok(gap > 1 && gap < 2.2)
  const seen = (u, v, y = suit.roof) => suit.sees(suit.rail(), { u, v, y })
  // On the roofs there is nowhere to hide.
  for (const b of suit.blocks.slice(1)) for (const i of [-0.4, 0, 0.4]) for (const k of [-0.4, 0, 0.4]) assert.ok(seen(b.u + b.w * i, b.v + b.d * k))
  // The line runs over both roofs.
  for (const u of [-7, -4, 1, 5]) {
    const s = ((u - suit.line.from.u) / (suit.line.to.u - suit.line.from.u)) * suit.line.long, q = suit.onLine(s)
    assert.equal(suit.topAt(q.u, q.v, suit.roof), suit.roof)
  }
  assert.ok(!suit.solidAt(suit.start.u, suit.start.v, 0.3, 0) && suit.solidAt(-4.9, 4.6, 0.3, 0) && !suit.solidAt(-4.9, 4.6, 0.3, suit.roof))
})
test('She pulls the line in once, sees him when he climbs, and throws', () => {
  // She pulls once. Then the black one hangs over the far end of the far roof, and stays there.
  for (const seed of [3, 4]) {
    const s = suit.theft(dice(seed)), me = { u: 6, v: -7, y: 0, vu: 0, vv: 0 }, what = []
    while (s.time < 90) what.push(s.step(0.03, me)?.kind)
    assert.deepEqual(what.filter(Boolean), ['pull'])
    assert.ok(s.phase === 'steal' && !s.spotted && s.moved === suit.shift)
    const at = Object.fromEntries(Object.keys(suit.suits).map((k) => [k, s.at(k)]))
    for (const q of Object.values(at)) assert.equal(suit.topAt(q.u, q.v, suit.roof), suit.roof)
    assert.ok(at.blue.u > at.velvet.u && at.velvet.u > 0 && at.black.u < -6)
    assert.equal(s.step(0.03, { ...me, y: 1.5 }).kind, 'seen')
  }
  // Who stands still on the roof: slippers first, then she calls for the pan, and only the pan ends it.
  const s = suit.theft(dice(5)), what = []
  for (let i = 0; i < 6000 && s.phase === 'steal'; i++) {
    const busy = s.pull > 0.03, e = s.step(0.03, { u: -7.2, v: 5.6, y: suit.roof, vu: 0, vv: 0 })
    if (e) what.push(e.kind + (e.with ? ' ' + e.with : ''))
    assert.ok(!busy || e?.kind !== 'throw', 'nothing flies while she pulls')
  }
  assert.equal(s.phase, 'out')
  assert.ok(what[0] === 'seen' && what.indexOf('hit slipper') < what.indexOf('pan') && what.includes('pull'))
  assert.ok(what.indexOf('pan') < what.indexOf('throw pan') && what.at(-1) === 'hit pan')
  for (let i = 0; i < 100; i++) s.step(0.03, { u: -7.2, v: 5.6, y: suit.roof, vu: 0, vv: 0 })
  assert.equal(s.phase, 'caught')
  // Who runs when she calls gets away from the pan.
  let away = 0
  for (let k = 1; k <= 12; k++) {
    const q = suit.theft(dice(k * 31)), me = { u: -7.2, v: 5.6, y: suit.roof, vu: 0, vv: 0 }
    for (let i = 0; i < 9000 && q.phase === 'steal'; i++) {
      const pan = q.thrown.some((o) => o.kind === 'pan' && o.age < o.flight)
      me.vu = pan ? -4 : 0
      me.u = pan ? me.u - 0.12 : -7.2
      const e = q.step(0.03, me)
      if (e?.kind === 'miss' && !pan) continue
      if (e?.kind === 'miss') { away++; break }
    }
  }
  assert.ok(away >= 10, String(away))
})
test('With the suit in his hand she lets go of the line and throws, and the car is the way home', () => {
  const s = suit.theft(dice(2)), at = s.at('black'), me = { ...at, y: suit.roof, vu: 0, vv: 0 }
  assert.equal(s.near(me), 'black')
  s.take('black')
  for (let i = 0; i < 400; i++) s.step(0.03, { u: 5, v: -8, y: 0, vu: 0, vv: 0 })
  assert.ok(s.thrown.length)
  assert.ok(!s.hanging('black'))
  s.hits = 0
  assert.equal(s.give(), 3)
  const other = suit.theft(dice(4))
  other.take('blue')
  assert.equal(other.give(), 1)
  const o = { from: { u: 0, v: -5, y: 2 }, to: { u: 4, v: 3, y: 2.5 }, flight: 1.2, age: 1.2 }
  assert.ok(Math.abs(suit.flying(o).y - 2.6) < 1e-9 && suit.flying({ ...o, age: 0.5 }).y > 2.6)
})
test('The three witnesses lead to the dog, and a wrong name costs something', () => {
  const s = ring.inquiry()
  assert.equal(s.next, 'garnik')
  s.hear('rafik')
  assert.ok(s.next === 'garnik' && !s.ready && s.notes.length === 1)
  for (const w of ring.witnesses) s.hear(w.id)
  assert.ok(s.ready && !s.next && s.notes.length === 3)
  assert.equal(s.accuse('rafik'), false)
  assert.equal(s.accuse('dog'), true)
  assert.equal(ring.stars(s, { startled: 0 }), 2)
  assert.equal(ring.stars({ wrong: 0 }, { startled: 2 }), 3)
  for (const q of ring.accused) assert.ok(q.no || q.id === 'dog')
  for (const w of ring.witnesses) assert.ok(ring.talks[w.id].length)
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
    ...Object.values(ring.talks).flat(2), ...Object.values(ring.calls), ...ring.witnesses.flatMap((q) => [q.name, q.note, 'Talk to ' + q.name]), ...ring.accused.flatMap((q) => [q.name, q.no ?? q.name]),
    'Take the bag', 'Give him the ring', 'Take the ring to Narek', 'In front of Vernissage', 'Ask around', 'Kolobak kept it safe all night.　·　3:20　·　2 wrong names',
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
  for (const b of suit.blocks) for (const k of [-0.45, 0, 0.45]) {
    const u = b.u - Math.abs(k) * b.w, v = b.v + k * b.d
    assert.equal(suit.topAt(u, v, b.top), b.top)
    assert.ok(!suit.solidAt(u, v, 0, b.top) || false)
  }
})

test('Every recorded line of the suit is in the file, and Auntie says what fits', () => {
  const code = readFileSync(new URL('../src/weddingDay/suit.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/weddingDay/suitPlan.js', import.meta.url), 'utf8')
  assert.equal(scoldNames.length, suit.scolds.length)
  for (const name of [...Object.values(recorded), ...scoldNames]) assert.ok(parts[name], name)
  assert.equal(new Set([...Object.values(recorded), ...scoldNames]).size, Object.keys(parts).length)
  for (const text of Object.keys(recorded)) assert.ok(code.includes(text), text)
  // No line reaches into the next one.
  const line = Object.values(parts).sort((a, b) => a[0] - b[0])
  line.forEach(([from, long], i) => assert.ok(long > 0.5 && (!line[i + 1] || from + long < line[i + 1][0])))
  assert.equal(suit.scolding([]), 0)
  assert.equal(suit.scolding([0], { y: 5 }), 4)
  const told = []
  for (let i = 0; i < 12; i++) told.push(suit.scolding(told, { y: 5 }))
  assert.equal(new Set(told.slice(0, 5)).size, 5)
  assert.ok(!told.includes(5))
})
test('Every line of the chase has its recording, and the file has nothing else', () => {
  const code = ['../src/narekChase.js', '../src/narekPlan.js', '../src/narekEnding.js', '../src/weddingDay/opening.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('')
  for (const [text, name] of Object.entries(chase.recorded)) assert.ok(code.includes(text) && chase.parts[name], text)
  assert.equal(new Set(Object.values(chase.recorded)).size, Object.keys(chase.parts).length)
  const line = Object.values(chase.parts).sort((a, b) => a[0] - b[0])
  line.forEach(([from, long], i) => assert.ok(!line[i + 1] || from + long < line[i + 1][0]))
})
test('Every line of the ring has its recording, by the one who says it', () => {
  const said = [...Object.values(ring.talks).flat(), ...Object.values(ring.calls).map((q) => ['', q]), ...ring.accused.filter((q) => q.no).map((q) => [q.name.split(',')[0], q.no])]
  for (const [who, text] of said) {
    const name = ringVoices.recorded[text]
    assert.ok(ringVoices.parts[name] && name.startsWith(who.toLowerCase()), text)
  }
  assert.equal(new Set(Object.values(ringVoices.recorded)).size, Object.keys(ringVoices.parts).length)
  assert.equal(said.length, Object.keys(ringVoices.parts).length)
  const line = Object.values(ringVoices.parts).sort((a, b) => a[0] - b[0])
  line.forEach(([from, long], i) => assert.ok(!line[i + 1] || from + long < line[i + 1][0]))
})
