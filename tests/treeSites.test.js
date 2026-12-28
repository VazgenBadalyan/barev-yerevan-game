import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { trees, quarter } from '../src/hillsidePlan.js'
import { roomForTree } from '../src/treeSites.js'
import { monuments } from '../src/museumPlan.js'
import { courtLimes } from '../src/sightcentrePlan.js'
import { dolmama, dolmamaTree } from '../src/pushkinPlan.js'

const place = ([u, v]) => ({ x: east + u, z: south + v })
test('A tree is not removed because of its own solid trunk', () => {
  const map = makeNetwork(data)
  const room = () => trees.map((t) => { const p = place(t); return roomForTree(map, p.x, p.z) })
  const before = room()
  // What demirchyan.js adds while the game loads.
  map.registerSite(quarter, trees.map((t) => {
    const p = place(t), { x, z } = quarter.local(p.x, p.z)
    return { x, z, w: 0.215, d: 0.215, y: -0.3, top: 3.9 }
  }))
  assert.deepEqual(room(), before)
  assert.ok(before.filter(Boolean).length < trees.length * 0.05)
  // The trunk still stops people, and another tree beside it has no room.
  const p = place(trees[before.indexOf('')])
  assert.ok(map.solid(p.x, p.z) && map.contact(p.x, p.z, 0.3))
  assert.equal(roomForTree(map, p.x + 0.6, p.z), 'wall')
})

// Trees planted by hand at a sight, one by one. The blocks move theirs, see stepAside.test.js.
test('No tree at a sight stands on a street', () => {
  const map = makeNetwork(data),
    aram = monuments.find((m) => m.key === 'aram').site
  for (const { x, z } of [...courtLimes.map(([u, v]) => aram.world(u, v)), dolmama.world(...dolmamaTree)]) {
    const gap = Math.min(...map.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }))
    assert.ok(gap > 0.55, `${x.toFixed(1)}, ${z.toFixed(1)}: ${gap.toFixed(2)} from the kerb`)
  }
})
