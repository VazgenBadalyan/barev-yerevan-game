import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { splashReplies, beginChase, chaseStep } from '../src/splashReplies.js'
import { waterFight } from '../src/vardavarPlan.js'
import { sipResult, sipWindows, jetDrop, liquidPosition, brothSpill } from '../src/broth.js'

test('nine playful replies per ten encounters, with no adjacent protests or repeated greetings', () => {
  let seed = 3
  const lines = splashReplies(() => (seed = seed * 48271 % 2147483647) / 2147483647)
  const batch = Array.from({length: 500}, () => lines.next())
  const mad = line => line.mood === 'mad'
  for (let i = 0; i < batch.length; i += 10)
    assert.equal(batch.slice(i, i + 10).filter(mad).length, 1)
  for (const [i, line] of batch.entries()) {
    assert.ok(line.en && /[Ա-ֆ]/.test(line.hy))
    if (!i) continue
    assert.notEqual(line.en, batch[i-1].en)
    assert.ok(!mad(line) || !mad(batch[i-1]))
  }
  assert.equal(new Set(batch.slice(0,20).filter(line => !mad(line)).map(line => line.en)).size, 18)
  assert.equal(new Set(Array.from({length:5}, () => lines.greet().en)).size, 5)
})

const start = { x: 0, y: 0, z: 0 }
function chase(fps, floor, interrupt = Infinity, distance = 6) {
  const pos = {...start}, player = {...start, x: distance}
  const s = beginChase(pos, 0)
  let tosses = 0, furthest = 0
  for (let i = 0; i < fps * 13 && s.phase !== 'done'; i++) {
    const previous = pos.x
    if (chaseStep(s, pos, player, 1/fps, floor, s.time >= interrupt)) tosses++
    assert.ok(Math.abs(pos.x - previous) < 4.66/fps + 0.045)
    furthest = Math.max(pos.x, furthest)
  }
  assert.equal(s.phase, 'done')
  return { pos, tosses, furthest }
}
test('the runner approaches, tosses once and returns at different frame rates', () => {
  for (const fps of [20, 60, 120]) {
    const { pos, tosses, furthest } = chase(fps, () => 0)
    assert.ok(furthest > 4 && furthest < 4.4)
    assert.equal(tosses, 1)
    assert.deepEqual(pos, start)
  }
})
test('chase respects cliffs, blocked paths, parked cars and interruption', () => {
  for (const height of [undefined, 2, -1]) {
    const run = chase(60, x => x < 1.2 ? 0 : height, Infinity, 10)
    assert.ok(run.furthest < 1.2)
    assert.equal(run.tosses, 0)
    assert.deepEqual(run.pos, start)
  }
  const pause = chase(60, () => 0, 1)
  assert.ok(pause.furthest > 0)
  assert.equal(pause.tosses, 0)
  assert.deepEqual(pause.pos, start)
  const parked = chase(60, (x,z,y,back) => back && x < 2 ? undefined : 0)
  assert.ok(parked.pos.x >= 2 && parked.pos.x < 2.1)
})
test('Vardavar counts one wet opponent once and gives the chaser a dodge warning', () => {
  const g = waterFight(0, splashReplies(() => 0))
  const a = g.actors[0], p = g.site.start
  const distance = () => Math.hypot(p.x - a.x, p.z - a.z)
  const initial = distance()
  for (let i = 0; i < 90; i++) g.tick(1/60, p, a, i < 40)
  assert.equal(g.score, 1)
  assert.equal(g.events.find(e => e.type === 'soak').reply.mood, 'mad')
  assert.equal(a.pursuit, true)
  assert.ok(distance() < initial - 2)
  for (let i = 0; i < 90; i++) g.tick(1/60, p, a)
  assert.equal(a.pursuit, false)
  assert.ok(g.events.some(e => e.type === 'danger'))
})

test('both edges of each of the three sip windows count as clean', () => {
  for (const [i, [lo,hi]] of sipWindows.entries()) {
    assert.equal(sipResult(i, lo - 0.001), 'early')
    assert.equal(sipResult(i, lo), 'clean')
    assert.equal(sipResult(i, hi), 'clean')
    assert.equal(sipResult(i, hi + 0.001), 'late')
  }
})
test('broth starts at the bite, travels away from it and stops on the plate', () => {
  for (const early of [true, false]) {
    const pos = new Vector3()
    const lip = new Vector3(1,2,3)
    const d = jetDrop(7, lip, -1, 1, early)
    assert.equal(liquidPosition(pos, d, d.birth), false)
    assert.deepEqual(pos, lip)
    lip.x = 10
    assert.equal(liquidPosition(pos, d, 1.5), true)
    assert.ok(pos.x < 1 && Math.abs(pos.y - 0.045) < 1e-6)
  }
})
test('one splash sound per miss, pooled broth stays between bites, a fresh table is clean', () => {
  for (const fps of [20, 60, 120]) {
    const scene = new Scene()
    const { draw, drops } = brothSpill(scene)
    const lip = new Vector3(0,2,1)
    assert.equal(scene.children.length, 1)
    assert.equal(drops.count, 0)
    for (const [index,kind] of ['early','late','early'].entries()) {
      let impacts = 0
      for (let i = 0; i < fps * 1.41; i++) {
        lip.x = Math.sin(i/fps) * 0.8
        if (draw(lip, index, i/fps, kind, 1)) impacts++
        assert.ok(drops.count <= drops.instanceMatrix.count)
        assert.ok(drops.instanceMatrix.array.every(Number.isFinite))
      }
      assert.equal(impacts, 1)
      assert.equal(draw(lip, index, 0, 'clean', 1), false)
      assert.equal(drops.count, (index+1)*8)
    }
  }
})
