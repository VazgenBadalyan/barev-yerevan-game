import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { printHouse } from '../src/southernBlocks.js'
import { plotVisit } from '../src/plotVisit.js'

const net = makeNetwork(data)

test('Yerevan Mall has one outline and a return route from the avenue at 34/3', () => {
  const mall = net.blocks.filter(b => b.id === 33771226)
  assert.equal(mall.length, 1)
  assert.equal(mall[0].profile.number, '34/3')
  const {id,profile,h} = mall[0]
  assert.ok(profile.pin)
  assert.equal(printHouse(id,profile,h).front,profile.front)
  const p = plotVisit(net, mall[0])
  const road = net.nearest(p.x, p.z, true)
  const station = net.nearest(-6593, 6353, true)
  assert.equal(road.edge.street.en, 'Arshakuniats Avenue')
  assert.ok(net.route(station, road).length > 1)
  assert.ok(net.route(road, station).length > 1)
})

test('the lane into the mall and the through road at 53A stay open under the roof', () => {
  // End points on the two mapped service roads. The first lane ends
  // inside the mall at the underground ramp, the second crosses the block.
  for (const [id, ax, az, bx, bz] of [
    [33771226, -7292.8, 6202, -7346.3, 6172.4],
    [154837547, -7350.2, 6647.4, -7345.5, 6633.5],
  ]) {
    const sections = net.blocks.filter(b => b.id === id && b.overRoad)
    assert.equal(sections.length, 1)
    const { ceiling, top } = sections[0].overRoad
    assert.ok(top > ceiling)
    for (let i = 1; i < 80; i++) {
      const x = ax + (bx - ax) * i / 80, z = az + (bz - az) * i / 80
      const y = elevation(x, z)
      assert.ok(ceiling - y >= 3.4, String(id))
      assert.ok(!net.contact(x, z, 1.085, y) && !net.solid(x, z, y), String(id))
      if (i > 5 && i < 75) {
        assert.ok(net.solid(x, z, ceiling + 0.05), String(id))
        assert.ok(!net.solid(x, z, ceiling - 0.05), String(id))
        const d = net.rayDistance({ x, y: y + 1.5, z }, { x: 0, y: 1, z: 0 }, 20)
        assert.ok(Math.abs(y + 1.5 + d - ceiling) < 0.02, String(id))
      }
    }
  }
})
