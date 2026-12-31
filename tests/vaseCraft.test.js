import test from 'node:test'
import assert from 'node:assert/strict'
import {
  brushing, centring, dial, glazing, goal, goalOnWheel, kneading, ownRows, presses, putOnShelf, readShelf, starsFor, throwing, trimmed, worth,
} from '../src/vaseCraft.js'
import { knows, krunkOutline, rowsOn, texts, wall, written } from '../src/vaseLetters.js'

const dt = 1 / 60
// Works with the keys like a patient beginner: to the place that is most wrong, and there
// out or in until it is right.
function byKeys(clay, seconds = 90) {
  const miss = (y) => goalOnWheel(y) / 15 - clay.at(y * clay.s.high) / clay.s.high
  let up = 1, aim, wait = 0
  for (let n = 0; n < seconds * 60 && !clay.good; n++) {
    if (clay.s.part === 'open') {
      clay.tick(dt, { up: -1 })
      continue
    }
    if (clay.s.part === 'raise') {
      if (clay.s.hand.y > clay.s.high - 0.1) up = -1
      if (clay.s.hand.y < 0.6) up = 1
      clay.tick(dt, { up })
      continue
    }
    if (aim === undefined || Math.abs(miss(aim)) < 0.012 || ++wait > 100) {
      aim = [...Array(24).keys()].map((i) => (i + 4) / 27).reduce((a, b) => (Math.abs(miss(b)) > Math.abs(miss(a)) ? b : a))
      wait = 0
    }
    const way = aim * clay.s.high - clay.s.hand.y
    clay.tick(dt, Math.abs(way) > 0.8 ? { up: Math.sign(way) } : { out: Math.sign(miss(aim)) })
  }
  return clay
}
// A finger that goes along the faint line, up and down.
function byFinger(clay, seconds = 60, speed = 5) {
  let y = 0.5, way = 1
  for (let n = 0; n < seconds * 60 && !clay.good; n++) {
    if (clay.s.part === 'open') clay.tick(dt, { to: { y: 0, r: 1 } })
    else if (clay.s.part === 'raise') {
      y = y > clay.s.high + 1 ? 0.5 : y + 8 * dt
      clay.tick(dt, { to: { y } })
    } else {
      if (y > 15) way = -1
      if (y < 1.5) way = 1
      y += way * speed * dt
      clay.tick(dt, { to: { y, r: goalOnWheel(y / 15) } })
    }
  }
  return clay
}

test('five calm presses make the clay ready, hammering on the key does not help', () => {
  const calm = kneading(), wild = kneading()
  let deep = 0
  for (let i = 0; i < presses; i++) {
    calm.tick(1)
    deep += calm.press()
  }
  assert.equal(deep, presses)
  assert.ok(!calm.done, 'the last press is still going in')
  calm.tick(1)
  assert.ok(calm.done && calm.share === 1)
  for (let i = 0; i < 60 && !wild.done; i++) {
    wild.tick(0.1)
    wild.press()
  }
  assert.ok(wild.done, 'it is never stuck')
  assert.ok(wild.share < 0.8)
})

test('the lump comes to rest when it is held as firmly as it wants', () => {
  for (const seed of [1, 2, 3, 4]) {
    const c = centring(seed)
    let n = 0
    for (; !c.done && n < 6000; n++) c.tick(dt, { pedal: true, push: -c.says })
    assert.ok(n / 60 > 6 && n / 60 < 20, 'about a quarter of a minute, not ' + n / 60)
    assert.ok(c.mark > 0.9)
  }
})
test('without the pedal nothing turns, and somebody who only holds on gets there too', () => {
  const still = centring(), lazy = centring()
  for (let n = 0; n < 600; n++) still.tick(dt, { push: 1 })
  assert.ok(still.share < 0.001)
  lazy.tick(dt, { pedal: true, to: 0.55 })
  let n = 0
  for (; !lazy.done && n < 6000; n++) lazy.tick(dt, { pedal: true, to: 0.55 })
  assert.ok(n < 60 * 60)
})

test('with the keys alone a beginner gets a round vase in about a minute', () => {
  const clay = byKeys(throwing(), 110)
  assert.equal(clay.s.part, 'round')
  assert.ok(clay.share > 0.8, 'share ' + clay.share)
})
test('a finger along the faint line makes the vase of the line', () => {
  const clay = byFinger(throwing())
  assert.ok(clay.good, 'share ' + clay.share)
  const pts = clay.finish(), high = pts.at(-1)[1], widest = Math.max(...pts.map(([r]) => r))
  assert.ok(high > 0.13 && high < 0.17)
  assert.ok(widest / high > 0.52 && widest / high < 0.64, 'nearly a ball')
  assert.ok(pts.at(-1)[0] < 0.045, 'with a narrow mouth')
})
test('a slow and unsteady finger on a phone gets there as well, without any hurry', () => {
  const clay = throwing()
  let y = 0.5, way = 1, n = 0
  for (; n < 150 * 60 && !clay.good; n++) {
    // It is lifted every six seconds and rests for a second.
    if (n % 420 > 360) clay.tick(dt)
    else if (clay.s.part === 'open') clay.tick(dt, { to: { y: 0, r: 1 } })
    else if (clay.s.part === 'raise') {
      y = y > clay.s.high ? 0.5 : y + 3.5 * dt
      clay.tick(dt, { to: { y } })
    } else {
      if (y > 14.6) way = -1
      if (y < 1.5) way = 1
      y += way * 2.5 * dt
      clay.tick(dt, { to: { y, r: goalOnWheel(y / 15) + 1.1 * Math.sin(n / 47) + 0.5 * Math.sin(n / 13) } })
    }
  }
  assert.ok(clay.good, `share ${clay.share} after ${n / 60} s`)
  assert.ok(n / 60 < 100, n / 60 + ' s')
})
test('the outline is what the player made, also when it is no ball', () => {
  const clay = throwing()
  while (clay.s.part === 'open') clay.tick(dt, { up: -1 })
  clay.go('round')
  for (let n = 0; n < 240; n++) clay.tick(dt, { to: { y: 3, r: 9 } })
  for (let n = 0; n < 240; n++) clay.tick(dt, { to: { y: clay.s.high, r: 3 } })
  const pts = clay.finish(), side = wall(pts), widest = pts.reduce((a, b) => (b[0] > a[0] ? b : a))
  assert.ok(widest[1] / pts.at(-1)[1] < 0.6 && widest[0] > 0.07, 'broad below, where it was pressed out')
  assert.ok(side.long > 0.05)
  assert.ok(clay.mark < 0.9, 'and worth less')
})
test('clay stays clay: it never tears, whatever two hands do', () => {
  let seed = 7
  const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  for (let k = 0; k < 12; k++) {
    const clay = throwing()
    let u = 0, o = 0, to = null
    for (let n = 0; n < 3000; n++) {
      if (n % 20 === 0) [u, o, to] = [Math.round(roll()), Math.round(roll()), roll() > 0 ? { y: roll() * 25, r: roll() * 25 } : null]
      clay.tick(dt, { up: u, out: o, to })
    }
    for (const [r, y] of clay.outline()) assert.ok(r >= 1.5 && r <= 10.7 && y >= 0 && y < 22 && Number.isFinite(r))
    assert.ok(clay.mark >= 0 && clay.mark <= 1)
    assert.ok(clay.finish().every(([r, y]) => r > 0.01 && y >= 0))
  }
})
test('hurry makes it sway, and rest makes it quiet again', () => {
  const clay = throwing()
  while (clay.s.part === 'open') clay.tick(dt, { up: -1 })
  for (let n = 0; n < 120; n++) clay.tick(dt, { to: { y: n % 20 < 10 ? 0.5 : 9 } })
  const wild = clay.s.sway
  assert.ok(wild > 0.2, 'sway ' + wild)
  for (let n = 0; n < 240; n++) clay.tick(dt)
  assert.ok(clay.s.sway < wild * 0.2)
})
test('the hands of the master bring it most of the way', () => {
  const clay = throwing()
  while (clay.s.part === 'open') clay.tick(dt, { up: -1 })
  assert.equal(clay.askHelp(), false, 'not before there is something to help with')
  clay.go('round')
  const before = clay.share
  assert.ok(clay.askHelp())
  assert.equal(clay.askHelp(), false, 'one after the other')
  for (let n = 0; n < 150; n++) clay.tick(dt)
  assert.ok(clay.share > before + 0.3)
})
test('her own vase would get every point for its shape', () => {
  const pts = trimmed(Array.from({ length: 28 }, (_, i) => [goalOnWheel(i / 27), (i / 27) * 15]))
  for (const [r, y] of pts.slice(6)) {
    const near = goal.reduce((a, b) => (Math.abs(b[1] - y * 100) < Math.abs(a[1] - y * 100) ? b : a))
    assert.ok(Math.abs(near[0] - r * 100) < 1.9, `at ${y}`)
  }
})

test('every letter of the three texts has its strokes', () => {
  for (const { id, lines } of texts) for (const c of lines.join('')) assert.ok(knows(c), id + ' ' + c)
})
test('the letters go round from the mouth to the foot and never over their own beginning', () => {
  for (const { id } of texts) {
    const { strokes, lines } = written(id, 3, krunkOutline)
    assert.ok(lines.length >= 10 && lines.length <= 14, lines.length + ' rows')
    for (const line of lines) {
      const turns = strokes.filter((q) => q.row === line.row).map((q) => q.turn)
      assert.ok(Math.max(...turns) - Math.min(...turns) < Math.PI * 2, 'row ' + line.row)
    }
    // The song begins again when it ends: no hole near the foot.
    assert.ok(lines.at(-1).words.length > 3)
  }
})
test('a strange vase gets its rows as well', () => {
  const jug = [[0.03, 0], [0.05, 0.02], [0.1, 0.05], [0.03, 0.09], [0.02, 0.12]]
  const { rows } = rowsOn(jug), { strokes } = written('krunk', 1, jug)
  assert.ok(rows.length >= 3)
  assert.ok(strokes.every((q) => q.pts.every((p) => p.every(Number.isFinite))))
})

const row = (() => {
  const { lines } = written('krunk', 1)
  const own = lines.slice(0, ownRows)
  const place = (pos) => {
    const line = own.find((q) => pos <= q.to) ?? own.at(-1), share = (pos - line.from) / (line.to - line.from)
    return { row: line.row, share, turn: line.begin + share * 6 }
  }
  return { own, place }
})()
function write({ follow = 1, dips = true, seconds = 200 } = {}) {
  const b = brushing(row.own, row.place)
  let n = 0
  for (; !b.done && n < seconds * 60; n++) {
    if (dips && b.s.ink < 0.15) b.dip()
    const off = b.want - b.s.y
    b.tick(dt, { hold: true, move: Math.abs(off) > 0.04 ? Math.sign(off) * follow : 0 })
  }
  return { b, time: n / 60 }
}
test('three rows take about a minute, and a quiet hand gets everything for them', () => {
  const { b, time } = write()
  assert.ok(b.done && time > 40 && time < 80, time + ' s')
  assert.ok(b.mark > 0.9, 'mark ' + b.mark)
  assert.ok(b.s.dips >= 2 && b.s.dips <= 7, b.s.dips + ' dips')
})
test('without looking at the line, and without ink, it is worth less, but it is written', () => {
  const { b } = write({ follow: 0, dips: false })
  assert.ok(b.done)
  assert.ok(b.mark < 0.7 && b.mark > 0.05, 'mark ' + b.mark)
  assert.ok(b.s.ink < 0.01)
})

test('three seconds in the bucket are right, one leaves a bare rim, ten run', () => {
  const dip = (seconds) => {
    const g = glazing()
    for (let n = 0; n < 60 * 30 && !g.done; n++) g.tick(dt, n < seconds * 60)
    assert.ok(g.done)
    return g
  }
  assert.ok(dip(3).mark > 0.99)
  assert.ok(dip(0.7).coat < 0.7)
  assert.ok(dip(0.7).mark < 0.7)
  assert.ok(dip(10).runs > 0.9)
})
test('the dial clicks every fifty degrees and stops at the end', () => {
  const d = dial(1000)
  let clicks = 0
  for (let i = 0; i < 100; i++) clicks += d.turn(10)
  assert.ok(clicks >= 15 && clicks <= 20)
  while (!d.right) d.turn(5)
  assert.equal(d.mark, 1)
  for (let i = 0; i < 100; i++) d.turn(50)
  assert.equal(d.s.degrees, 1300)
})

test('three stars from 80 points, two from 55, and always one', () => {
  assert.deepEqual([0, 54, 55, 79, 80, 100].map(starsFor), [1, 1, 2, 2, 3, 3])
  const best = worth({ knead: 1, centre: 1, shape: 1, letters: 1, glaze: 1, fire: 1 })
  assert.equal(best.points, 100)
  assert.equal(worth({}).stars, 1)
})
test('the shelf keeps the last six vases and survives a broken note', () => {
  let list = []
  for (let i = 0; i < 9; i++) list = putOnShelf(list, { outline: krunkOutline, text: 'krunk', seed: i, stars: 3 })
  assert.equal(list.length, 6)
  assert.equal(readShelf(JSON.stringify(list)).at(-1).seed, 8)
  for (const bad of [null, '', '{', '{}', '[1,null,{"outline":[]}]']) assert.deepEqual(readShelf(bad), [])
})

const opened = () => {
  const clay = throwing()
  for (let i = 0; i < 900 && clay.s.part === 'open'; i++) clay.tick(1 / 60, { up: -1 })
  assert.equal(clay.s.part, 'raise')
  return clay
}
test('Whoever only holds the key brings the wall up: the hands begin again at the foot', () => {
  const clay = opened()
  let t = 0
  for (; t < 12 && clay.s.part === 'raise'; t += 1 / 60) clay.tick(1 / 60, { up: 1 })
  assert.equal(clay.s.part, 'round')
  assert.ok(clay.s.passes > 1 && t > 2)
})
test('A finger brings the wall up in a few strokes from the bottom', () => {
  const clay = opened()
  let strokes = 0
  for (; strokes < 10 && clay.s.part === 'raise'; strokes++) {
    const from = clay.s.hand.y
    for (let i = 0; i < 70 && clay.s.part === 'raise'; i++) clay.tick(1 / 60, { to: { y: from + i / 6 } })
    for (let i = 0; i < 45; i++) clay.tick(1 / 60, {})
  }
  assert.equal(clay.s.part, 'round')
  assert.ok(strokes < 7, strokes + ' strokes')
})
test('A short tap does not end the dipping', () => {
  const g = glazing(), hold = (s, on) => { for (let i = 0; i < s * 60; i++) g.tick(1 / 60, on) }
  hold(0.2, true)
  hold(2, false)
  assert.ok(!g.done)
  hold(1.5, true)
  hold(2, false)
  assert.ok(g.done && g.coat === 1)
})
