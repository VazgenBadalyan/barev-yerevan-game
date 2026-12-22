import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south, pins, distance } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { ground } from '../src/terrain.js'
import { firstLaneHomes } from '../src/firstLaneHomes.js'
import { laneGates, laneCars, laneTrees } from '../src/firstLanePlan.js'
import { laneVisit } from '../src/firstLaneVisits.js'
import { alba, albaStop, albaId, duckSpots, deck, poolside, sprayDuck, pondGame } from '../src/albaPlan.js'

const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const blocks = map.blocks.filter((b) => b.profile.en === 'Proshyan Street 1st lane')
test('Proshyan 1st lane retains each footprint, the shared number at 20/14 and the separate hotel', () => {
  const designs = new Map(firstLaneHomes)
  assert.equal(designs.size, 98)
  assert.equal(blocks.length, 62)
  for (const b of blocks) {
    if (b.id === albaId) continue
    const h = designs.get(b.id)
    assert.equal(h.number, b.profile.number || '', String(b.id))
    assert.ok(h.gate && h.wall && h.trim && Number.isFinite(h.material))
    if (h.number) assert.ok(laneVisit(h.id))
  }
  const hotel = blocks.find((b) => b.id === albaId)
  assert.equal(hotel.profile.number, '32')
  for (const p of hotel.pts) {
    const q = alba.local(p.x, p.z)
    assert.ok(Math.abs(Math.abs(q.x) - 9.9) < 0.18 && Math.min(Math.abs(q.z), Math.abs(q.z + 8.7)) < 0.2)
  }
})
test('All sixty searchable house numbers connect to Cascade and have clear approaches on foot', () => {
  const book = addressIndex(map)
  const numbered = new Set()
  for (const { profile: p } of blocks) {
    if (!p.number) continue
    numbered.add(p.number)
    const entry = book.matches.get(key('Proshyan 1st lane ' + p.number))
    assert.ok(entry, p.number)
    assert.equal(entry, book.matches.get(key(p.hy + ' ' + p.number)))
    const q = entry.id === albaId ? albaStop : book.locate(entry)
    assert.ok(q.walk?.at(-1).visit, p.number)
    const curb = q.curb || q.walk[0],
      road = map.nearest(curb.x, curb.z)
    assert.ok(map.route(pins[2], road).length && map.route(road, pins[2]).length, p.number)
    let start = road
    for (const end of q.walk) {
      const n = Math.max(1, Math.ceil(distance(start, end) / 0.12))
      let y = ground(start.x, start.z)
      for (let i = 0; i <= n; i++) {
        const x = start.x + ((end.x - start.x) * i) / n,
          z = start.z + ((end.z - start.z) * i) / n
        const why = p.number + ' at ' + [x - east, z - south]
        assert.ok(!map.contact(x, z, 0.46, y) && !map.solid(x, z, y), why)
        const h = ground(x, z, y)
        assert.ok(Math.abs(h - y) < 0.32, why)
        y = h
        assert.ok(!laneTrees.some(([a, b]) => Math.hypot(x - east - a, z - south - b) < 0.765), why)
        for (const [a, b, , alpha] of laneCars)
          for (const k of [-1.37, 0, 1.37])
            assert.ok(
              Math.hypot(x - east - a - k * Math.sin(alpha), z - south - b - k * Math.cos(alpha)) > 1.54,
              why,
            )
      }
      start = end
    }
  }
  assert.equal(numbered.size, 60)
})
test('The garden walls stay behind the kerb and parking bays have an opening', () => {
  assert.equal(laneGates.length, 48)
  assert.equal(laneGates.filter((g) => g.kind === 'parking').length, laneCars.length)
  for (const { site, w, kind, start } of laneGates) {
    for (let u = -w; u <= w; u += 0.15) {
      const p = site.world(u, 0),
        road = map.nearest(p.x, p.z)
      assert.ok(road.d > road.edge.street.w / 2 + 0.49)
    }
    if (kind === 'parking') {
      const p = site.world(start, 0)
      assert.ok(!map.contact(p.x, p.z, 1.1) && !map.solid(p.x, p.z))
    }
  }
})
test('Walk through the doors, stop the car and use a real water ray above the mosaic rim', () => {
  const q = alba.world(0, 0)
  assert.ok(!map.contact(q.x, q.z, 0.46, deck) && map.contact(q.x, q.z, 0.92, deck))
  const p = albaStop.walk.at(-1)
  assert.ok(poolside(p))
  assert.ok(!poolside(q))
  assert.equal(ground(p.x, p.z), deck)
  for (const [i, d] of duckSpots.entries()) {
    const o = { x: p.x, y: deck + 1.42, z: p.z }
    const dx = d.x - o.x,
      dy = d.y - o.y,
      dz = d.z - o.z,
      l = Math.hypot(dx, dy, dz)
    const dir = { x: dx / l, y: dy / l, z: dz / l }
    const t = map.rayDistance(o, dir, 16)
    assert.equal(sprayDuck(o, dir, t)?.i, i)
    assert.equal(sprayDuck(o, dir, l - 0.3), undefined)
  }
})
test('Only distinct pool toys hit in twelve seconds pay, replays never pay twice', () => {
  const game = pondGame()
  assert.equal(game.lineUp(0), duckSpots[0])
  game.splash(0, 1)
  assert.equal(game.splash(0, 2), undefined)
  game.splash(2, 7)
  assert.equal(game.splash(1, 13).reward, undefined)
  assert.equal(game.lineUp(13), duckSpots[0])
  assert.equal(game.splash(0, 14).reward, 750)
  assert.equal(game.lineUp(15), duckSpots[0])
  game.splash(0, 16)
  game.splash(1, 17)
  assert.equal(game.splash(2, 18).reward, 0)
})
