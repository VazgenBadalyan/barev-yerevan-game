import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { streetFloor } from '../src/elevation.js'
import { ahead, byHour, crowdOf, ease, enter, goesHome, howMany, inner, kerbField, mayCross, most, nextOnPath, nextUp, openLeg, outer, pathKey, pathsOf, wayAcross } from '../src/passersbyPlan.js'

// The people in the streets walk where people walk: on the pavements, over the
// zebras and on the paths of the parks.
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
const named = (name) => net.edges.filter((e) => e.street.en === name && e.length > 8)
// Every metre of a way, corner cuts included.
function* along(places) {
  for (let i = 1; i < places.length; i++) {
    const a = places[i - 1],
      b = places[i],
      l = Math.hypot(b.x - a.x, b.z - a.z)
    for (let s = 0; s < l; s += 1) yield { x: a.x + ((b.x - a.x) * s) / l, z: a.z + ((b.z - a.z) * s) / l }
  }
}

test('nobody walks on the asphalt, through a wall or between two carriageways', () => {
  const rnd = dice(7)
  let ways = 0,
    metres = 0
  const bad = []
  for (const name of ['Mesrop Mashtots Avenue', 'Abovyan Street', 'Khanjyan Street', 'Tigran Mets Avenue', 'Sayat-Nova Avenue', 'Komitas Avenue', 'Marshal Baghramyan Avenue', 'Tumanyan Street', 'Proshyan Street', 'Argishti Street']) {
    const list = named(name)
    assert(list.length, name + ' is on the map')
    let here = 0
    for (let i = 0; i < 70; i++) {
      const e = list[Math.floor(rnd() * list.length)],
        way = rnd() > 0.5 ? 1 : -1
      const first = enter(net, e, rnd() * e.length, rnd() > 0.5 ? 1 : -1, way > 0 ? outer : inner, way)
      if (!first) continue
      here++
      for (const p of along([first.from, ...ease(first.from, first.places)])) {
        metres++
        const y = streetFloor(p.x, p.z)
        if (kerbField(net, p.x, p.z).d < 0.4) bad.push(`${name}: on the asphalt at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
        else if (net.solid(p.x, p.z, y)) bad.push(`${name}: in a wall at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
      }
    }
    assert(here > 12, `${name} has room for walkers (${here} of 70)`)
    ways += here
  }
  assert(ways > 250 && metres > 4000)
  assert(bad.length <= metres * 0.002, bad.slice(0, 5).join('\n'))
})

const crossings = new Set()
for (let i = -90; i < 30; i++) for (let j = -60; j < 80; j++) for (const q of net.fixtures(i, j) ?? []) if (q.kind === 'crossing') crossings.add(q)
const ways = [...crossings].map((q) => wayAcross(net, q)).filter(Boolean)

test('people cross on the stripes from pavement to pavement, also where the two halves are set off', () => {
  assert(ways.length > 600, ways.length + ' crossings can be used')
  assert(ways.some((w) => w.via.length))
  for (const w of ways) {
    for (const end of [w.a, w.b]) assert(kerbField(net, end.x, end.z).d > 0.6, 'starts and ends on a pavement')
    let bare = 0
    for (const p of along([w.a, ...w.via, w.b])) {
      const on = w.row.some((q) => Math.abs((p.x - q.x) * w.dx + (p.z - q.z) * w.dz) < q.depth / 2 + 0.8 && Math.abs((p.z - q.z) * w.dx - (p.x - q.x) * w.dz) < q.half + 0.5)
      if (!on && kerbField(net, p.x, p.z).d < -0.3) bare++
    }
    assert(bare <= 5, `${bare} m beside the stripes at ${w.a.x.toFixed(0)}, ${w.a.z.toFixed(0)}`)
  }
})

test('at lights they go only when all cars of the street have red, and get to the other side', () => {
  const lit = ways.filter((w) => w.arms.length)
  assert(lit.length > 40, lit.length + ' crossings have lights')
  let walked = 0
  for (const w of lit.slice(0, 60))
    for (let t = 0; t < 24; t += 0.5) {
      if (!mayCross(w, t)) continue
      walked++
      for (const m of w.arms) {
        const tick = (t + m.offset) % 24
        assert(tick > 10.9 && tick < 24, 'the cars have red')
        // A long one may take a little of the red and yellow.
        assert(tick + Math.min(w.length, 16) / 1.35 < 25.5, 'enough time')
      }
    }
  assert(walked > 60)
})

test('a lively avenue has many people, a lane few and a highway hardly any', () => {
  const mean = (name) => {
    const list = named(name)
    return list.reduce((n, e) => n + crowdOf(e, net) * e.length, 0) / list.reduce((n, e) => n + e.length, 0)
  }
  const main = mean('Mesrop Mashtots Avenue'),
    lane = mean('Muratsan Street'),
    fast = mean('Tbilisian Highway')
  assert(main > 7 && main < 20, 'Mashtots ' + main)
  assert(lane < main / 3 && lane > 0, 'Muratsan ' + lane)
  assert(fast < 1, 'highway ' + fast)
  assert(byHour[3] < byHour[1] / 2, 'fewer at night')
})

test('the paths of a park lead on from corner to corner', () => {
  const rnd = dice(3)
  const legs = []
  for (let i = -46; i < -36; i++) for (let j = 16; j < 30; j++) legs.push(...pathsOf(net, i, j).filter((l) => l.length > 3 && openLeg(net, l)))
  assert(legs.length > 100)
  let steps = 0
  for (const leg of legs.slice(0, 80)) {
    let from = leg.a,
      at = leg.b
    for (let k = 0; k < 6; k++) {
      const next = nextOnPath(net, from, at, rnd)
      if (!next) break
      steps++
      assert.notEqual(pathKey(next), pathKey(at))
      assert(kerbField(net, (at.x + next.x) / 2, (at.z + next.z) / 2).d > 0.4, 'no path over a street')
      ;[from, at] = [at, next]
    }
  }
  assert(steps > 60)
})

test('the reach of the view is for the city only, rooms are drawn whole', () => {
  const draw = readFileSync(new URL('../src/perfDraw.js', import.meta.url), 'utf8')
  const air = readFileSync(new URL('../src/air.js', import.meta.url), 'utf8')
  assert.match(air, /!sights\.inCity/)
  assert.match(draw, /onBeforeRender = function[\s\S]*?sights\.inCity = true/)
  assert.match(draw, /onAfterRender = function[\s\S]*?sights\.inCity = false/)
})

test('a crowded avenue is thinned out, a quiet lane keeps its people', () => {
  // As many people on the streets around as they were counted on the map.
  const noon = (n) => howMany(n, 1)
  assert(noon(95) >= 50 && noon(95) <= most, 'Mashtots ' + noon(95))
  assert(noon(61) >= 42 && noon(61) < noon(95), 'Abovyan ' + noon(61))
  assert(noon(6) >= 8 && noon(6) <= 11, 'a lane ' + noon(6))
  assert.equal(noon(0), 0)
  assert(howMany(95, 3) < noon(95), 'fewer at night')
})

test('whoever comes next has not been seen for long and looks different', () => {
  const rnd = dice(5)
  const pool = Array.from({ length: 40 }, (_, i) => ({ index: i % 7, turn: i }))
  const out = pool.filter((a) => a.index < 6 && a.turn > 20)
  const idle = pool.filter((a) => !out.includes(a))
  const next = nextUp(idle, out, rnd)
  assert.equal(next.index, 6, 'the kind that is missing')
  assert(next.turn < 21, 'one of those who have been away the longest')
  assert.equal(nextUp([], out, rnd), null)
})

test('people go home behind the player only, not close by, and not all of them', () => {
  // The camera at the origin looks along negative z.
  const m = new Array(16).fill(0)
  m[10] = 1
  const eye = { x: 0, z: 0 }
  assert(ahead(3, -40, eye, m) && ahead(30, -30, eye, m))
  assert(!ahead(0, 40, eye, m) && !ahead(40, 0, eye, m))
  const one = (time, far) => ({ route: { aside: time, far } })
  const inView = Array.from({ length: 6 }, () => one(0, true))
  const old = one(20, true)
  const behind = [one(9, true), old, one(30, false), one(2, true), one(8, true)]
  assert.equal(goesHome([...inView, ...behind], 11), old)
  // Few enough behind: they stay, the street must not be empty when one turns round.
  assert.equal(goesHome([...inView, ...behind.slice(0, 2)], 8), null)
  // When night falls fewer are wanted.
  assert.equal(goesHome([...inView, ...behind.slice(0, 2)], 5), old)
  assert.equal(goesHome([...inView, one(30, false), one(40, false), one(3, true), one(2, true)], 8), null)
})
