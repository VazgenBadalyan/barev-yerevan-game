import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { kingPap, makeNetwork, east, south, distance } from '../src/streets.js'
import { kingHomes, kingHouse, kingFace, plotKey } from '../src/kingPapHomes.js'
import {
  avenueViews,
  conductor,
  papWalkers,
  papTrees,
  atMural,
  institute,
  instituteFloor,
  collegeLeft,
  collegeRight,
} from '../src/kingPapPlan.js'
import { civicIds } from '../src/civicPlan.js'
import { facades } from '../src/republicPlan.js'
import { aramHomes } from '../src/aramPlan.js'
import { conduct, pulse } from '../src/muralMusic.js'
import { addressIndex, key } from '../src/address.js'
import { ground } from '../src/terrain.js'
import { checkFront } from './checkFront.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('King Pap, Amiryan, Byuzand and Zakian have plans across both sides and their split wings', () => {
  const pieces = net.blocks.filter((b) => /^(King Pap|Amiryan|Zakian|Byuzand)/i.test(b.profile.en))
  assert.equal(pieces.length, 74)
  for (const b of pieces)
    assert.ok(
      kingHomes.has(b.id) || civicIds.has(b.id) || facades.has(b.id) || aramHomes.has(b.id),
      String(b.id),
    )
  const arts = net.blocks.filter((b) => kingHomes.has(b.id))
  assert.equal(arts.length, 71)
  assert.equal(new Set(arts.map(plotKey)).size, arts.length)
  const seen = new Set()
  for (const b of arts) {
    const q = kingHouse(b)
    assert.equal(q.surfaces.length, b.pts.length)
    assert.ok(q.surfaces[q.edge])
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let k = 0
    checkFront(b, (id, p, w) => {
      const row = kingFace(q, k++, w)
      if (row) seen.add(row.type)
      return row
    })
  }
  assert.deepEqual(seen, new Set([...kingHomes.values()].map((q) => q.type)))
})
test('Both street names take the player to the cinema institute. The conductor sits on the shared wall corner', () => {
  const index = addressIndex(net)
  for (const name of ['26 Amiryan', 'King Pap 26', 'Ամիրյան 26', 'Պապ Թագավորի 26']) {
    const match = index.matches.get(key(name))
    assert.equal(index.locate(match).name, 'Theatre and Cinema')
  }
  for (const q of avenueViews) assert.ok(kingPap.includes(q))
  assert.equal(avenueViews.length, 23)
  const col = net.blocks.find((q) => q.id === conductor.id)
  for (const [s, i] of [
    [collegeLeft, 0],
    [collegeRight, 2],
  ]) {
    assert.ok(distance(s.origin, col.pts[1]) < 0.001)
    assert.ok(Math.abs(s.local(col.pts[i].x, col.pts[i].z).z) < 0.001)
  }
  assert.ok(atMural(conductor.lookout))
  assert.ok(!atMural(avenueViews[2]))
})
test('Theatre institute steps rise by four equal treads and meet the doors', () => {
  let last = 0,
    n = 0
  for (let i = 0; i < 235; i++) {
    const p = institute.world(0.36, 2.84 - i * 0.01)
    const y = ground(p.x, p.z)
    assert.ok(!net.contact(p.x, p.z, 0.43, y))
    assert.ok(y >= last && y - last < 0.147)
    if (y - last > 0.14) n++
    last = y
  }
  assert.equal(n, 4)
  assert.ok(Math.abs(last - 0.572) < 0.001)
  const a = institute.world(-2.4, 0.8)
  assert.equal(instituteFloor(a.x, a.z), undefined)
})
function margin(p) {
  const near = net.nearest(p.x, p.z)
  return near.d - near.edge.street.w / 2
}
test('Added walkers stay on pavement, clear of façades, traffic and new tree trunks', () => {
  const trees = papTrees.map(([x, z]) => ({ x: x + east, z: z + south }))
  for (const p of trees) assert.ok(margin(p) > 0.7 && !net.contact(p.x, p.z, 0.49, 0))
  for (const [s, , x, z, u, v] of papWalkers) {
    for (let k = 0; k <= 240; k++) {
      const p = s.world(x + ((u - x) * k) / 240, z + ((v - z) * k) / 240)
      assert.ok(margin(p) > 0.7 && !net.contact(p.x, p.z, 0.49, 0))
      for (const q of trees) assert.ok(distance(p, q) > 0.9)
    }
  }
  for (const q of avenueViews) for (const p of trees) assert.ok(distance(p, q) > 1)
})
test('The complete 6/8 cue plays once per beat. A miss cannot be overwritten by key repeats', () => {
  const music = conduct()
  let notes = []
  const play = (n) => notes.push(n)
  function run(first, hits) {
    assert.equal(music.tap(first), 'start')
    let result
    for (let k = 0; k < 12; k++) {
      const t = first + (k + (k === 11 ? 0.56 : 0.02)) * pulse
      result = music.update(t, true, play)
      if (k >= 3 && k < 11) {
        const when = k < hits + 3 ? t : t + 0.218
        assert.equal(music.tap(when), k < hits + 3 ? 'hit' : 'miss')
        assert.equal(music.tap(when + 0.004), undefined)
      }
    }
    assert.equal(music.hits, hits)
    assert.equal(music.active, false)
    return result.reward
  }
  assert.equal(run(2, 5), 0)
  assert.deepEqual(notes, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(run(16, 6), 1200)
  assert.equal(run(30, 8), 0)
})
test('Leaving the mural cancels the score and resets the next count-in', () => {
  const m = conduct()
  m.tap(1)
  m.tap(1 + 3 * pulse)
  assert.equal(m.hits, 1)
  assert.equal(
    m.update(4, false, () => assert.fail()),
    undefined,
  )
  assert.ok(!m.active)
  assert.equal(m.tap(8), 'start')
  assert.equal(m.hits, 0)
  assert.match(m.hint(8.15), /Get ready/)
})
