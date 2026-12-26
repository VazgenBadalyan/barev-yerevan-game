import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, insidePolygon, size } from '../src/streets.js'
import { kinds } from '../src/treeShapes.js'
import { assign, lawns, streetRows } from '../src/treePlan.js'
import { alley, forumLamps, offAlley, onAlley } from '../src/sightcentreReserve.js'
import { avenueCoords } from '../src/northPlan.js'
import { forum } from '../src/sightcentrePlan.js'
import { hill } from '../src/sites.js'
import { city } from '../src/houseFacts/node.mjs'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('Below the Cascade grass grows under the trees and never between the slabs', () => {
  const green = lawns(net)
  let stones = 0, turf = 0
  for (let v = 2; v < 165; v += 1.3)
    for (let u = -19.5; u < 20; u += 1.3) {
      const { x, z } = hill.world(u, v), kind = onAlley(x, z)
      assert.ok(kind, 'outside the alley at ' + u + ', ' + v)
      if (kind === 'stone') {
        stones++
        assert.equal(green(x, z), 0, 'a tuft on the slabs at ' + u.toFixed(1) + ', ' + v.toFixed(1))
        assert.equal(green.dry(x, z), 0)
      } else if (green(x, z) > 0) turf++
    }
  assert.ok(stones > 1500 && turf > 200, stones + ' stones, ' + turf + ' lawn')
  // A walk of more than three metres between the lawn in the middle and the trees.
  assert.ok(alley.lawn[0] > 13.4 && alley.lawn[1] < 19)
})

test('No apricots in ripe fruit in the second row on the pavement of a large street', () => {
  let seen = 0
  for (const e of net.edges) {
    const { street: s } = e
    if (!/^(Abovyan Street|Tumanyan Street|Mesrop Mashtots Avenue)$/.test(s.en ?? '') || s.w < 7 || e.length < 20) continue
    for (const side of [-1, 1]) {
      const d = (s.w / 2 + 6.4) * side, x = (e.a.x + e.b.x) / 2 - e.nz * d, z = (e.a.z + e.b.z) / 2 + e.nx * d
      const i = Math.floor(x / size), j = Math.floor(z / size)
      const items = net.features(i, j)
      if (net.nearest(x, z).edge.street !== s || items.some((f) => f.type === 'park' && insidePolygon(f.pts, x, z))) continue
      const [tree] = assign([[x, z, 8, 1]], net, items)
      seen++
      assert.notEqual(tree[3], kinds.fruit, 'at ' + x.toFixed(0) + ', ' + z.toFixed(0))
    }
  }
  assert.ok(seen > 20, 'only ' + seen + ' places')
})

test('The lanterns of Freedom Square stand on its stones, off the asphalt and free of walls', () => {
  assert.ok(forumLamps.length >= 10)
  for (const p of forumLamps) {
    const q = net.nearest(p.x, p.z), [u, v] = avenueCoords(p)
    assert.ok(q.d - q.edge.street.w / 2 > 2, 'too close to a road')
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 1.2))
    assert.ok(insidePolygon(forum.map(([x, z]) => ({ x, z })), u, v), 'beside the paving at ' + u.toFixed(1) + ', ' + v.toFixed(1))
  }
})

test('A mapped walk is painted up to the alley and not across its slabs', () => {
  const at = (u, v) => hill.world(u, v)
  assert.equal(offAlley([at(-20, 20), at(20, 20)]).length, 0, 'a walk that stays on the alley')
  const far = [at(60, 20), at(60, 90)]
  assert.deepEqual(offAlley(far), [far])
  // Out at one side, over the slabs, and out again at the other.
  const runs = offAlley([at(-40, 60), at(0, 60), at(40, 60)])
  assert.equal(runs.length, 2)
  for (const run of runs) for (const p of run) assert.equal(onAlley(p.x, p.z), '')
})

test('A balcony has a floor, and no black blocks hang under it', async () => {
  // Koryun 25: the slabs were taken for window sills, only rails and brackets were left.
  const c = await city({ listen: true }), b = c.S.streets.blocks.find((q) => q.id === 217838523)
  const d = c.draw(b, [2]), out = { x: 0, z: 0 }
  const a = b.pts[2], e = b.pts[3], l = Math.hypot(e.x - a.x, e.z - a.z)
  out.x = -(e.z - a.z) / l
  out.z = (e.x - a.x) / l
  const deep = (p) => Math.abs((p[0] - a.x) * out.x + (p[2] - a.z) * out.z)
  // Level pieces that reach from the wall to the rail.
  const floors = d.panels.filter(({ pts }) => pts.every((p) => Math.abs(p[1] - pts[0][1]) < 0.01) && Math.max(...pts.map(deep)) > 0.75 && Math.min(...pts.map(deep)) < 0.05)
  assert.ok(floors.length >= 24, floors.length + ' floors')
  assert.equal(d.boxes.filter((q) => q[7] === 0x4d4540).length, 0)
})
