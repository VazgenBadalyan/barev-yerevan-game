import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork } from '../src/streets.js'
import { island, planterRadius, squareWalkers, squareCars, squareTrees } from '../src/sakharovPlan.js'
import { nalFace, nalHouse } from '../src/nalbandyanHomes.js'
import { checkFront } from './checkFront.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Nalbandyan and the two returns use their mapped edges including split footprints', () => {
  let pieces = 0
  for (const block of net.blocks) {
    const q = nalHouse(block)
    if (!q) continue
    pieces++
    let i = 0
    if (block.profile.floors) assert.equal(q.floors, block.profile.floors)
    else assert.ok(q.floors >= 1)
    checkFront(block, () => nalFace(q, i++))
  }
  assert.equal(pieces, 58)
})
test('traffic can circle the planter and cannot pass through the plinth', () => {
  let sections = 0
  for (const e of net.edges) {
    if (e.street.en !== 'Sakharov Square') continue
    sections++
    for (let i = 0; i <= 10; i++) {
      const x = e.a.x + ((e.b.x - e.a.x) * i) / 10,
        z = e.a.z + ((e.b.z - e.a.z) * i) / 10
      assert.ok(!net.contact(x, z, 2.25))
    }
  }
  assert.ok(sections > 20)
  for (let i = 0; i < 120; i++) {
    const t = (i * Math.PI) / 60
    const p = island.world(Math.sin(t) * planterRadius, Math.cos(t) * planterRadius)
    assert.ok(net.contact(p.x, p.z, 0.36))
  }
  assert.ok(net.solid(island.origin.x, island.origin.z))
})
test('pedestrians pass between the trees, façades and parked cars', () => {
  for (const [, u, v, s, t] of squareWalkers)
    for (let i = 0; i <= 200; i++) {
      const x = u + ((s - u) * i) / 200,
        z = v + ((t - v) * i) / 200
      assert.ok(!net.contact(east + x, south + z, 0.45))
      for (const [a, b] of squareTrees) assert.ok(Math.hypot(a - x, b - z) > 0.8)
      for (const [a, b, , yaw] of squareCars) {
        const lateral = (x - a) * Math.cos(yaw) - (z - b) * Math.sin(yaw)
        const along = (z - b) * Math.cos(yaw) + (x - a) * Math.sin(yaw)
        assert.ok(Math.abs(lateral) > 1.42 || Math.abs(along) > 2.87)
      }
    }
})
