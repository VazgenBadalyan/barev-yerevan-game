import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork } from '../src/streets.js'
import needs from '../community/streets.json' with { type: 'json' }
import { courtVisit } from '../src/courtAccess.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('An inspection URL identifies one ring, even when neighbouring shops share a way', () => {
  assert.equal(new Set(net.blocks.map((b) => plotId(b, east, south))).size, net.blocks.length)
  assert.equal(plotVisit(net, undefined), undefined)
  assert.equal(plotVisit(net, { type: 'underground' }), undefined)
  for (const id of [416540117, 173301839]) {
    const b = net.blocks.find((b) => b.id === id)
    assert.deepEqual(plotVisit(net, b), plotVisit(net, b))
    assert.ok(plotVisit(net, b))
  }
})
test('Curb views face their wall or open pavilion, outside traffic lanes and solid buildings', () => {
  let checked = 0
  for (let i = 0; i < net.blocks.length; i += 107) {
    const b = net.blocks[i],
      spot = plotVisit(net, b)
    if (!spot) continue
    checked++
    const { x, z, yaw, pitch, face } = spot,
      y = elevation(x, z)
    const a = b.pts[face],
      d = b.pts[(face + 1) % b.pts.length]
    assert.equal(net.solid(x, z, y), false)
    assert.equal(net.contact(x, z, 0.7, y), null)
    const road = net.nearest(x, z, false, y)
    assert.ok(road.d > road.edge.street.w / 2 + 0.79)
    assert.ok(pitch >= -0.28 && pitch <= 0.49)
    // An open pavilion has no front wall. Its walking route targets
    // the centre between the posts, also checked in yardUses.test.js.
    const target = b.yardUse?.pavilion ?? { x: (a.x + d.x) / 2, z: (a.z + d.z) / 2 }
    assert.equal(yaw, Math.atan2(target.x - x, z - target.z))
    assert.ok(spot.visit)
  }
  assert.ok(checked > 110)
})

test('Each community link identifies a unique footprint with an accessible approach', () => {
  const index = new Map(net.blocks.map(b => [plotId(b, east, south), b]))
  const seen = new Set()
  for (const { id, rings, street } of needs) {
    assert.ok(street && rings.length && !seen.has(id), String(id))
    seen.add(id)
    for (const pair of rings) {
      const key = [id, ...pair].join(',')
      const b = index.get(key)
      assert.ok(b, key)
      const spot = courtVisit(b, key, east, south) ?? plotVisit(net, b)
      assert.ok(spot && Number.isFinite(spot.yaw), key)
      assert.ok(!net.solid(spot.x, spot.z, elevation(spot.x, spot.z)), key)
    }
  }
})
