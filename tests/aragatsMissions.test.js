import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { aragatsGround } from '../src/aragatsGround.js'
import { detectors, sheet } from '../src/stationArray.js'
import { shower, stormRun } from '../src/stormRun.js'
import { hot, khashRun, steps, warmth } from '../src/khashRun.js'

test('Khash: photo, a warm bowl and a whole car give a star each', () => {
  const run = khashRun()
  assert.equal(run.sit(), false)
  assert.equal(run.snap(), false)
  run.order()
  run.tick(400)
  assert.equal(run.sit(), false, 'no table without the photo')
  assert.ok(run.snap())
  assert.equal(run.snap(), false, 'one photo')
  run.crash(1.2)
  run.tick(300)
  assert.ok(run.sit())
  run.tick(9999)
  assert.ok(run.degrees > hot, 'at the table the clock stands still')
  for (let i = 0; i < steps.length; i++) assert.ok(run.eat())
  assert.equal(run.eat(), null)
  assert.equal(run.total, 3)
})
test('Khash: late and dented is still a meal, and once more starts clean', () => {
  const run = khashRun()
  run.order()
  run.crash(6)
  run.tick(1000)
  run.snap()
  run.tick(1000)
  run.sit()
  assert.deepEqual(run.s.stars, { photo: true, hot: false, clean: false })
  assert.equal(run.total, 1)
  run.order()
  assert.equal(run.s.dents + run.s.time, 0)
  assert.equal(run.total, 0)
})
test('The bowl allows a careful drive up and down, and not a long break', () => {
  assert.equal(Math.round(warmth(0)), 90)
  assert.ok(warmth(13 * 60) > hot)
  assert.ok(warmth(18 * 60) < hot)
})
test('Every detector stands on land, on the wall map and clear of the houses', () => {
  const ground = aragatsGround(JSON.parse(readFileSync('public/map/aragats.json')))
  for (const { id, x, z } of detectors) {
    assert.ok(ground.offshore(x, z) < -5, 'dry ' + id)
    assert.ok(x > sheet.x0 && x < sheet.x1 && z > sheet.z0 && z < sheet.z1)
    for (const { ring } of ground.map.buildings)
      for (let i = 0; i < ring.length; i += 2) assert.ok(Math.hypot(ring[i] - x, ring[i + 1] - z) > 3, 'house at ' + id)
  }
})
test('Showers: the counts point at the centre, and the silent box sits right beside it', () => {
  for (let seed = 0; seed < 25; seed++) {
    const { x, z, counts, silent } = shower(seed)
    assert.equal(counts[silent], 0)
    const near = detectors.map((d) => Math.hypot(d.x - x, d.z - z))
    assert.equal(near.indexOf(Math.min(...near)), silent)
    // The next two boxes have seen it clearly, so the puzzle can be solved.
    const others = near.map((d, i) => [d, counts[i]]).filter((_, i) => i !== silent).sort((a, b) => a[0] - b[0])
    assert.ok(others[0][1] > 120, `${seed}: ${others[0]}`)
    assert.ok(others[0][1] >= Math.max(...counts) * 0.75)
  }
})
test('Storm: a clean run earns three stars', () => {
  const run = stormRun(), { s } = run
  run.begin()
  assert.equal(run.split(2), false)
  assert.ok(run.split(14))
  const miss = run.centre(s.air.x - 60, s.air.z)
  assert.equal(miss.way, 'east')
  assert.equal(run.centre(s.air.x + 5, s.air.z), null)
  assert.ok(run.silent(s.air.silent))
  for (let i = 0; i < 3; i++) run.fix()
  assert.ok(run.blackout())
  run.tick(20)
  assert.deepEqual([run.diesel(), run.diesel(), run.diesel()], ['tap', 'heat', 'coughs'])
  run.diesel()
  run.tick(2.8)
  assert.equal(run.diesel(), 'runs')
  assert.ok(run.listen())
  run.tick(s.end * 0.8)
  assert.ok(run.save())
  assert.equal(run.total, 3)
  const old = s.seed
  run.begin()
  assert.equal(s.seed, old + 1, 'another shower next time')
})
test('Storm: greed loses the burst to lightning, and the mission still ends', () => {
  const run = stormRun(), { s } = run
  run.begin()
  run.split(10)
  for (let i = 0; i < 3; i++) run.centre(0, 0)
  run.centre(s.air.x, s.air.z)
  run.silent((s.air.silent + 1) % 16)
  run.silent(s.air.silent)
  run.fix(), run.fix(), run.fix()
  run.blackout()
  run.tick(90)
  run.diesel(), run.diesel()
  assert.equal(run.tick(9), 'burnt')
  run.diesel()
  run.tick(2.6)
  run.diesel()
  run.listen()
  assert.equal(run.tick(30), 'cut')
  assert.equal(s.phase, 'tea')
  assert.equal(run.total, 0)
})
