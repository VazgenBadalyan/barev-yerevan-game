import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { vegetation, vegetationExtent, vegetationGrid, treeHeight } from '../src/vegetation.js'
import { makeNetwork, insidePolygon, east, south, size } from '../src/streets.js'
import areas from '../src/hardscape.json' with { type: 'json' }
import { ayasTrees, ayasBounds } from '../src/ayasField.js'
import { elevation } from '../src/elevation.js'
import { ringStops } from '../src/ringPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Summer raster is south-positive and samples the same texel centres as the terrain shader', () => {
  const { width, height, spacing } = vegetationExtent
  assert.equal(vegetationGrid.length, width * height)
  for (let j = 0; j < height; j += 37)
    for (let i = 0; i < width; i += 29) {
      const x = (i - width / 2 + 0.5) * spacing,
        z = (j - height / 2 + 0.5) * spacing
      assert.equal(vegetation(x, z), vegetationGrid[j * width + i] / 340)
      assert.ok(vegetation(x, z) >= 0 && vegetation(x, z) <= 0.75)
    }
  assert.ok(vegetation(-192, 811) < 0.1, 'Republic Square')
  assert.ok(vegetation(602, 936) < 0.25, 'Khanjyan lot')
  assert.ok(vegetation(819, 595) > 0.55, 'Circular Park')
  for (const name of ['Lovers’ Park', 'Saryan Park', 'English Park']) {
    const park = net.gardens.find((p) => p.name === name)
    const xs = park.ring.map((p) => p.x),
      zs = park.ring.map((p) => p.z)
    let sum = 0,
      n = 0
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 7)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 7) {
        if (!insidePolygon(park.ring, x, z)) continue
        sum += vegetation(x - east, z - south)
        n++
      }
    assert.ok(n > 12 && sum / n > 0.5, name)
  }
})
test('Only generated trees can disappear, surveyed heights survive, and bare plots stay clear', () => {
  for (let n = 0; n <= 0.75; n += 0.05) {
    assert.equal(treeHeight(n, 13, 'measured'), 13)
    for (const source of ['mapped', 'designed']) assert.ok(treeHeight(n, 9, source) > 0)
  }
  for (const source of ['street', 'infill', 'park']) {
    assert.equal(treeHeight(0.04, 12, source, 0.02), 0)
    assert.equal(treeHeight(0.7, 12, source, 0.99), 12)
    assert.ok(treeHeight(0.31, 11, source, 0.1) > 0 && treeHeight(0.31, 11, source, 0.1) < 11)
  }
})
test('Hard surfaces use complete rings, remain walkable, and are shared across tile boundaries', () => {
  assert.ok(areas.filter(([k]) => k === 'lot').length > 450)
  for (const [, ...rings] of areas)
    for (const ring of rings) {
      assert.ok(ring.length >= 6 && ring.length % 2 === 0 && ring.every(Number.isFinite))
    }
  for (const [name, kind, q] of [
    ['Khanjyan 29/1', 'lot', ringStops.find((p) => p.name === 'Khanjyan 29/1')],
    ['Court by Levon Shant School', 'court', { x: east + 909, z: south + 581 }],
  ]) {
    const tile = (p) => net.features(Math.floor(p.x / size), Math.floor(p.z / size))
    const surface = tile(q).find(
      (f) => f.type === 'surface' && f.kind === kind && insidePolygon(f.pts, q.x, q.z),
    )
    assert.ok(surface, name)
    for (const p of surface.pts) assert.ok(tile(p).includes(surface))
    assert.ok(!net.solid(q.x, q.z))
  }
})
test('The two poet shortcuts take visitors to different locations', () => {
  const load = (name) =>
    readFileSync(new URL('../' + name + '.html', import.meta.url), 'utf8').match(/start=([\w-]+)/)[1]
  assert.equal(load('Tumanyan Steps'), 'poet')
  assert.equal(load('Yeghishe Charents'), 'charents-monument')
})

test('Ayas orchard rows clear walls, service roads, other trunks and the 114 stop', () => {
  assert.equal(ayasTrees.length, 288)
  for (const [i, [u, v, h]] of ayasTrees.entries()) {
    const x = east + u,
      z = south + v,
      y = elevation(x, z)
    assert.ok(ayasBounds(Math.floor(x / size) * size - east, Math.floor(z / size) * size - south, size))
    assert.ok(h > 4 && h < 10)
    assert.ok(!net.contact(x, z, 1.95, y) && !net.solid(x, z, y))
    const q = net.nearest(x, z, false, y)
    assert.ok(q.d > q.edge.street.w * 0.5 + 1.91)
    assert.ok(Math.hypot(u + 2435.61, v - 1062.89) > 3.5)
    for (let j = 0; j < i; j++) assert.ok(Math.hypot(u - ayasTrees[j][0], v - ayasTrees[j][1]) > 4.23)
  }
  assert.ok(!ayasBounds(-144, 432, size))
})
