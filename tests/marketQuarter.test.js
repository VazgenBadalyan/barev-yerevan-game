import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance, east, south } from '../src/streets.js'
import { market, marketSight, bazaar, marketTrees } from '../src/vernissagePlan.js'
import { quarterCars, quarterLeg, hoops, throwMark, yardStop, pitch } from '../src/marketQuarter.js'
import { marketHomes, marketGarages } from '../src/marketHomes.js'
import { neighbours } from '../src/marketLife.js'
import { freeThrows } from '../src/yardShot.js'
import { koghHouse, koghFace } from '../src/koghHomes.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
function clear(list, r = 0.46) {
  for (let j = 1; j < list.length; j++) {
    const a = list[j - 1],
      b = list[j],
      steps = Math.ceil(distance(a, b) / 0.21) || 1
    for (let i = 0; i <= steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps,
        z = a.z + ((b.z - a.z) * i) / steps
      assert.ok(!net.solid(x, z) && !net.contact(x, z, r), JSON.stringify(market.local(x, z)))
    }
  }
}
test('Vernissage approaches reach the Vardanants play areas through the passage at 14/1', () => {
  for (const target of [yardStop, hoops]) {
    for (const p of [market.world(5.62, 22.68), ...bazaar, market.world(-9.8, 144), market.world(9.8, 257)]) {
      const path = quarterLeg(p, target.lookout)
      assert.ok(path)
      assert.equal(path.at(-1), target.lookout)
      clear(path)
    }
  }
  assert.ok(net.contact(...Object.values(pitch.world(7, 3)), 0.46))
  assert.equal(distance(hoops, throwMark) < 0.01, true)
})
test('Public walking lines and planted edges stay free of posts, stalls and play equipment', () => {
  for (const q of neighbours) if (!['chess', 'nardi', 'offer'].includes(q.role)) clear([q.p, q.q], 0.34)
  for (const [u, v] of marketTrees)
    assert.ok(!net.solid(east + u, south + v) && !net.contact(east + u, south + v, 0.22))
})
test('Taxi and parking bays clear the traffic lane, the buildings and each other', () => {
  for (const [j, [x, z]] of quarterCars.entries()) {
    for (const d of [-1.76, 0, 1.76]) {
      const p = market.world(x, z + d),
        r = net.nearest(p.x, p.z)
      assert.ok(r.d - r.edge.street.w / 2 > 1.0, [x, z, d].join(','))
      assert.ok(!net.contact(p.x, p.z, 1.1) && !net.solid(p.x, p.z))
    }
    for (const [u, v] of quarterCars.slice(j + 1)) assert.ok(Math.abs(x - u) > 2.55 || Math.abs(v - z) > 5.14)
  }
})
test('Mapped houses and garages match the district, with finite street and courtyard details', () => {
  const seen = new Set()
  for (const b of net.blocks) {
    const q = marketHomes.get(b.id)
    if (marketGarages.has(b.id)) seen.add(b.id)
    if (!q) continue
    seen.add(b.id)
    assert.ok(q.door < q.rhythm.length)
    checkFront(b, (id, primary, w) => koghFace(koghHouse(id, b.profile, b.h, q), primary, w))
  }
  assert.deepEqual(seen, new Set([...marketHomes.keys(), ...marketGarages.keys()]))
})
test('Market visibility preserves cross-aisles, overhead views and the near field', () => {
  const from = (x, z, y = 1.8) => marketSight({ ...market.world(x, z), y })
  const model = (x, z) => ({ ...market.world(x, z), y: 0 })
  assert.equal(from(0, 55)(model(20, 55), 2.89), true)
  assert.equal(from(0, 80)(model(20, 80), 2.89), false)
  assert.equal(from(0, 55)(model(8, 55), 0.61), false)
  assert.equal(from(0, 55, 4), null)
  assert.equal(from(0, 55)(model(20, 76), 0.65), true)
})
test('Three timed throws pay once, a miss breaks the streak and travel clears the shot', () => {
  const game = freeThrows(),
    p = throwMark
  let t = 1
  for (const [streak, reward] of [
    [1, 0],
    [2, 0],
    [3, 500],
    [0, 0],
    [1, 0],
  ]) {
    game.tap(p, t)
    t += streak ? Math.PI / 7.14 : 0.018
    game.tap(p, t)
    const peak = game.ball(t + 0.71)
    assert.ok(peak[1] > 3.6)
    assert.equal(game.update(p, t + 1.2, true), null)
    assert.deepEqual(game.update(p, t + 1.24, true), { hit: streak !== 0, streak, reward })
    assert.equal(game.update(p, t + 1.36, true), null)
    game.update(p, t + 2.2, true)
    t += 3
  }
  game.tap(p, t)
  game.update(bazaar[0], t + 0.1, true)
  assert.equal(game.ball(t + 0.4), null)
})
