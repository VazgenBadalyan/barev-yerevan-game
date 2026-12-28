// What a walker in the north of the city notices: Komitas, Arabkir, the gorge.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, size, east, south } from '../src/streets.js'
import { kinds } from '../src/treeShapes.js'
import { lowPlants, steepness, wildPlants } from '../src/treePlan.js'
import { planYard } from '../src/yardPlan.js'
import { onAsphalt } from '../src/openLandGround.js'
import { davtashenDeck } from '../src/davtashenPlan.js'
import { hillGLSL } from '../src/hillCover.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const tilesOf = (x0, z0, x1, z1) => {
  const list = []
  for (let i = Math.floor(x0 / size); i <= Math.floor(x1 / size); i++) for (let j = Math.floor(z0 / size); j <= Math.floor(z1 / size); j++) list.push([i, j])
  return list
}

test('No garden hedge stands in the gorge below the Davtashen bridge', () => {
  let looked = 0
  for (const [i, j] of tilesOf(-8060, 60, -7640, 480)) {
    looked++
    for (const [x, z, , kind] of lowPlants(net, i, j, net.features(i, j))) if (kind === kinds.hedge) assert.equal(davtashenDeck(x, z, 4), undefined, `hedge under the bridge at ${x}, ${z}`)
  }
  assert.ok(looked > 6)
})

test('No bush grows out of old asphalt where cars stand', () => {
  let n = 0
  for (const [i, j] of tilesOf(-5700, 1300, -5300, 1700)) {
    for (const [x, z] of wildPlants(net, i, j, net.features(i, j))) {
      n++
      if (steepness(x, z) < 0.1) assert.ok(!onAsphalt(net, x, z, east, south), `bush on asphalt at ${x}, ${z}`)
    }
  }
  assert.ok(n > 5, 'the waste land still has bushes')
})

test('A cliff mixes two pictures, never two places: that tore the rock into a fine net', () => {
  assert.doesNotMatch(hillGLSL, /mix\(p\.x,\s*p\.y/)
  assert.match(hillGLSL, /mix\(basalt,rockFace\(/)
})

test('A row of hedge closes, on flat ground and on a slope', async () => {
  const text = readFileSync(new URL('../src/streetTrees.js', import.meta.url), 'utf8')
  // Pieces stand two metres apart and are 2.04 m long before they are scaled.
  assert.match(text, /long: kind === plants\.hedge \? 1\.02/)
  const tile = tilesOf(-6812, 1360, -6790, 1400).flatMap(([i, j]) => lowPlants(net, i, j, net.features(i, j))).filter(([, , , kind]) => kind === kinds.hedge)
  assert.ok(tile.length > 10)
  const near = tile.map((a) => Math.min(...tile.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))))
  assert.ok(near.filter((d) => d < 2.05).length > near.length * 0.9)
})

test('Carpets are beaten in the yard, not on the pavement of a street', () => {
  let n = 0
  for (const [i, j] of tilesOf(-8000, 600, -6700, 1300))
    for (const t of planYard(net, i, j).things) {
      if (t.kind !== 'beater') continue
      n++
      for (const e of net.near(t.x, t.z)) {
        if (e.street.w < 6 || !e.street.en) continue
        const q = Math.max(0, Math.min(e.length, (t.x - e.a.x) * e.nx + (t.z - e.a.z) * e.nz))
        assert.ok(Math.hypot(t.x - e.a.x - q * e.nx, t.z - e.a.z - q * e.nz) > e.street.w / 2 + 8.9, `rack beside the street at ${t.x}, ${t.z}`)
      }
    }
  assert.ok(n > 15, 'yards still have racks')
})
