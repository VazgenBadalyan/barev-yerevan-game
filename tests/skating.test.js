import assert from 'node:assert/strict'
import test from 'node:test'
import { length, moves, novelty, skating, stars, starsFor, top } from '../src/skating.js'
import { bars, chords, tune } from '../src/skateMusic.js'

const { PI, abs, hypot, max, min, sin, cos } = Math
// Skates for some seconds. keys(t, skater) says what the hands do.
function run(keys, { secs = 10, fps = 60, v = 0, ground, k = skating(ground ? { ground } : {}) } = {}) {
  if (v) k.put(0, 0, 0, v)
  const log = []
  for (let i = 0; i < secs * fps; i++) {
    const t = i / fps
    Object.assign(k.input, { push: 0, brake: 0, steer: 0, jump: false, spin: false, spiral: false, low: false }, keys(t, k))
    k.step(1 / fps)
    for (const e of k.take()) log.push({ t, ...e })
  }
  return { k, s: k.s, log, moves: log.filter((e) => e.type === 'move').map((e) => e.id) }
}

test('Pushing brings speed up to a limit, and a glide lasts very long', () => {
  const { s, k } = run(() => ({ push: 1 }), { secs: 14 })
  assert.ok(s.speed > 5.8 && s.speed < top, 'speed ' + s.speed)
  const before = s.speed
  run(() => ({}), { secs: 10, k })
  assert.ok(s.speed > before * 0.6, 'after ten seconds still ' + s.speed)
  run(() => ({}), { secs: 120, k })
  assert.equal(s.speed, 0)
})

test('Whoever leans draws a curve: the faster, the wider', () => {
  const wide = (v) => {
    const { s } = run(() => ({ steer: 1 }), { v, secs: 1.5 }), course = s.course, before = s.speed
    const k = skating()
    Object.assign(k.s, s)
    run(() => ({ steer: 1 }), { k, secs: 0.5 })
    return ((before + k.s.speed) / 2) * 0.5 / (k.s.course - course)
  }
  const slow = wide(3), fast = wide(6.5)
  assert.ok(slow > 1 && slow < 4, 'slow ' + slow)
  assert.ok(fast > slow * 1.6, `${fast} against ${slow}`)
  const right = run(() => ({ steer: 1 }), { v: 5, secs: 1 }).s, left = run(() => ({ steer: -1 }), { v: 5, secs: 1 }).s
  assert.ok(right.lean > 0.2 && right.course > 0.3 && right.x > 0)
  assert.ok(abs(left.course + right.course) < 1e-9)
})

test('The same hands skate the same line at 30, 60 and 144 pictures a second', () => {
  const keys = (t) => ({ push: +(t < 6 || t > 12), steer: t > 3 && t < 5 ? 1 : t > 8 && t < 10 ? -0.6 : 0, jump: t > 6 && t < 6.5, spiral: t > 10 && t < 12, spin: t > 14 && t < 17, low: t > 20 && t < 22, brake: +(t > 25) })
  const all = [30, 60, 144].map((fps) => run(keys, { fps, secs: 28 }))
  for (const q of all.slice(1)) {
    assert.ok(hypot(q.s.x - all[0].s.x, q.s.z - all[0].s.z) < 2.5, 'where one ends, some 150 m later')
    assert.deepEqual(q.moves, all[0].moves)
    assert.ok(abs(q.k.score.points - all[0].k.score.points) <= 15)
  }
  assert.ok(all[0].moves.length >= 5, all[0].moves.join())
})

test('Jumps: straight up, half a turn, one turn, two turns', () => {
  const jump = (turn, hold = 0.3, v = 6) => run((t) => ({ jump: t < hold, steer: t > hold && t < hold + turn ? 1 : 0 }), { v, secs: 1.6 })
  assert.deepEqual(jump(0).moves, ['hop'])
  assert.deepEqual(jump(0.14).moves, ['waltz'])
  // Bent knees in a curve turn you round first: then it is a single or a double.
  const from = (hold, turn, v) => run((t) => ({ jump: t < hold, steer: t < hold + turn ? 1 : 0 }), { v, secs: 2 })
  assert.ok(from(0.45, 0.3, 5).moves.includes('single'))
  assert.ok(from(0.6, 0.65, 7).moves.includes('double'))
  const high = run((t) => ({ jump: t < 0.45 }), { v: 6, secs: 0.8 }).s.y, low = run((t) => ({ jump: t < 0.05 }), { v: 6, secs: 0.4 }).s.y
  assert.ok(high > low * 0.9 && high < 1.2)
  // The landing is soft: the glide goes on.
  assert.ok(jump(0.14).s.speed > 4.5)
})

test('A jump that turns too far may end on the trousers, and one gets up again', () => {
  let falls = 0, all = 0
  for (let hold = 0.05; hold < 0.7; hold += 0.02)
    for (const v of [3, 4.5, 6]) {
      const { log, s } = run((t) => ({ jump: t < hold, steer: 1 }), { v, secs: 6 })
      all++
      if (!log.some((e) => e.type === 'fall')) continue
      falls++
      assert.ok(log.some((e) => e.type === 'up'))
      assert.notEqual(s.mode, 'fall')
    }
  assert.ok(falls > 0 && falls < all * 0.35, `${falls} of ${all}`)
})

test('Spins: arms and foot come in, it gets faster, and it ends gliding backwards', () => {
  let slow = 0, fast = 0
  const { moves: done, s, log } = run((t, k) => {
    if (t > 0.6 && t < 0.8) slow = abs(k.s.whirl)
    fast = max(fast, abs(k.s.whirl))
    return { spin: t < 3.6 }
  }, { v: 4, secs: 5 })
  assert.deepEqual(done, ['onefoot'])
  assert.ok(fast > slow * 1.4, `${fast} against ${slow}`)
  assert.ok(log.find((e) => e.type === 'move').turns >= 4)
  assert.ok(s.back && s.speed > 0.8)
  assert.deepEqual(run((t) => ({ spin: t < 1.6 }), { v: 2, secs: 4 }).moves, ['spin'])
})

test('Poses: spiral, low glide in a curve, shoot the duck, one leg up when it is slow', () => {
  const pose = (what, v = 5) => run((t) => (t < 2.5 ? what : {}), { v, secs: 3.4 }).moves
  assert.deepEqual(pose({ spiral: true }), ['spiral'])
  assert.deepEqual(pose({ low: true, steer: 1 }), ['hydro'])
  assert.deepEqual(pose({ low: true }), ['duck'])
  assert.deepEqual(pose({ spiral: true }, 1.4), ['clown'])
})

test('A tap on the brake turns you round, holding it stops you with spray', () => {
  const turned = run((t) => ({ brake: +(t < 0.1) }), { v: 5, secs: 1.2 })
  assert.deepEqual(turned.moves, ['three'])
  assert.ok(turned.s.back)
  let spray = 0
  const stopped = run((t, k) => {
    spray = max(spray, k.s.spray)
    return { brake: 1 }
  }, { v: 5.5, secs: 1.6 })
  assert.ok(stopped.moves.includes('stop') && spray > 0.5)
  assert.ok(stopped.s.speed < 0.8)
  // Standing and pulling back: backward swizzles.
  assert.ok(run(() => ({ brake: 1 }), { secs: 6 }).moves.includes('swizzle'))
})

test('Circles and eights are recognised, a wavy line is not', () => {
  const round = run(() => ({ push: 1, steer: 0.8 }), { v: 5, secs: 14 })
  assert.ok(round.moves.includes('circle'))
  const line = round.log.find((e) => e.id === 'circle').line
  assert.ok(line.length > 20 && hypot(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) < 6)
  // Once round to the right until the circle is praised, then to the left.
  let way = 1, circles = 0
  const k = skating()
  k.put(0, 0, 0, 5)
  const seen = []
  for (let i = 0; i < 60 * 24; i++) {
    Object.assign(k.input, { push: 1, steer: way })
    k.step(1 / 60)
    for (const e of k.take()) if (e.type === 'move') {
      seen.push(e.id)
      if (e.id === 'circle' && !circles++) way = -1
    }
  }
  assert.ok(seen.includes('eight'), seen.join())
  const wavy = run((t) => ({ push: 1, steer: sin(t * 2) }), { v: 5, secs: 20 })
  assert.ok(!wavy.moves.includes('circle') && !wavy.moves.includes('eight'))
})

test('A combination grows with different moves, and a fall ends it', () => {
  const { k, log } = run((t) => ({ push: +(t < 12), spiral: t > 1 && t < 3, jump: t > 4 && t < 4.3, low: t > 7 && t < 9 }), { v: 5, secs: 11 })
  const list = log.filter((e) => e.type === 'move')
  assert.deepEqual(list.map((e) => e.factor), list.map((_, i) => min(5, i + 1)))
  assert.ok(k.score.longest >= 3)
  k.fall('test')
  assert.equal(k.score.factor, 1)
  assert.equal(k.score.chain.length, 0)
  assert.ok(k.score.points > 0, 'the points stay')
})

test('The same move again is worth less, but never nothing', () => {
  const { log } = run((t) => ({ push: 1, jump: t % 4 < 0.3 && t < 23 }), { v: 5, secs: 24 })
  const hops = log.filter((e) => e.id === 'hop').map((e) => e.points / e.factor)
  assert.ok(hops.length >= 4 && hops[0] > hops[2] && hops.at(-1) > 0)
  assert.deepEqual([...novelty].sort((a, b) => b - a), novelty)
  for (const q of Object.values(moves)) assert.ok(q.name && q.points > 0)
})

test('A varied programme wins, one trick alone does not, and nobody fails', () => {
  const programme = (keys) => {
    const k = skating()
    k.begin()
    run(keys, { k, secs: length })
    return k.end()
  }
  const only = programme(() => ({ push: 1 })), nothing = programme(() => ({}))
  const spirals = programme((t) => ({ push: 1, spiral: t % 6 > 3 })), jumps = programme((t) => ({ push: 1, jump: t % 3 < 0.35, steer: t % 3 < 0.55 ? 1 : 0 }))
  const varied = programme((t) => {
    const u = t % 36
    return { push: +(u % 6 < 2 || u > 30), steer: u > 7 && u < 9 ? 1 : u > 25 && u < 28 ? -1 : 0, spiral: u > 3 && u < 5.6, jump: u > 8 && u < 8.5, spin: u > 14 && u < 17, low: u > 25.5 && u < 28, brake: +(u > 20.5 && u < 20.6) }
  })
  assert.equal(nothing.stars, 1)
  assert.equal(only.stars, 1)
  assert.equal(varied.stars, 3, JSON.stringify(varied))
  assert.ok(varied.points > max(spirals.points, jumps.points) * 1.3, `${varied.points}, ${spirals.points}, ${jumps.points}`)
  assert.ok(spirals.stars < 3 && jumps.stars < 3)
  assert.equal(starsFor(stars[2], 3), 2, 'three stars need different things')
})

test('Near the markers the curve leads back by itself', () => {
  // The line runs from north to south at x 60: the ice is on its western side.
  const ground = (x) => ({ on: true, snow: 0, edge: 60 - x, inward: -PI / 2 })
  const k = skating({ ground })
  k.put(0, 0, PI / 2, 6)
  let far = 0
  const { log } = run((_, q) => {
    far = max(far, q.s.x)
    return { push: 1 }
  }, { k, secs: 20 })
  assert.ok(log.some((e) => e.type === 'markers'))
  assert.ok(far < 64, 'as far as ' + far)
})

test('The shore leads back too, without a whistle, and never turns somebody who stands', () => {
  const ground = (x) => ({ on: x < 63, snow: 0, edge: (60 - x) * 1.5, inward: -PI / 2, shore: true })
  const k = skating({ ground })
  k.put(0, 0, PI / 2, 6)
  let far = 0
  const { log } = run((_, q) => {
    far = max(far, q.s.x)
    return { push: 1 }
  }, { k, secs: 20 })
  assert.ok(!log.some((e) => e.type === 'markers'))
  assert.ok(far < 62, 'as far as ' + far)
  const m = skating({ ground })
  m.put(59, 0, PI / 2, 0)
  run(() => ({}), { k: m, secs: 3 })
  assert.ok(abs(m.s.course - PI / 2) < 0.05)
})

test('Something that stands in the way turns the glide aside', () => {
  const k = skating()
  k.put(0, 0, 0, 5)
  k.bump(0.6, 0.8, 0.1)
  const vx = sin(k.s.course) * k.s.speed, vz = -cos(k.s.course) * k.s.speed
  assert.ok(vx * 0.6 + vz * 0.8 >= -0.01, 'no more into it')
  assert.ok(k.s.speed > 2)
})

test('The waltz has a chord for every bar and ends with the programme', () => {
  assert.equal(chords.length, bars)
  for (const [i, q] of tune.entries()) if (i) assert.ok(q.at >= tune[i - 1].at + tune[i - 1].long - 1e-9)
  const end = tune.at(-1)
  assert.ok(end.at + end.long <= bars * 3 && end.at + end.long > bars * 3 - 9)
})
