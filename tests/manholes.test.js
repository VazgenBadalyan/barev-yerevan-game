import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Mesh, PlaneGeometry, Raycaster, Vector3 } from 'three'
import { distance, makeNetwork, size } from '../src/streets.js'
import { nearCrossing, streetConditions } from '../src/asphaltRepairs.js'
import { coverGeometry, manholeSites } from '../src/manholes.js'
import { raisedRoad } from '../src/gorgePlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('Citywide covers stay clear of markings, crossings, decks and asphalt fillings', () => {
  const plan = manholeSites(net)
  const condition = streetConditions(net)
  const sites = []
  const cols = net.outline.map((p) => Math.floor(p.x / size))
  const rows = net.outline.map((p) => Math.floor(p.z / size))
  for (let i = Math.min(...cols); i <= Math.max(...cols); i++) {
    for (let j = Math.min(...rows); j <= Math.max(...rows); j++) {
      const tile = plan(i, j)
      if (!tile.length) continue
      const repairs = net.features(i, j).filter((f) => f.type === 'road').flatMap((f) => condition(f).repairs)
      for (const site of tile) {
        const { x, z, street } = site
        assert.equal(Math.floor(x / size), i)
        assert.equal(Math.floor(z / size), j)
        assert.ok(!raisedRoad(street))
        assert.notEqual(street.en, 'Simeon Yerevantsi Street')
        assert.ok(!nearCrossing(net, x, z, 0.48))
        const { edge, d } = net.nearest(x, z)
        assert.ok(edge.street === street)
        assert.ok(d + 0.48 < street.w / 2)
        const offset = (z - edge.a.z) * edge.nx - (x - edge.a.x) * edge.nz
        const { count, min, span } = street.marking
        for (let k = 0; k <= count; k++) assert.ok(Math.abs(offset - min - k * span) > 0.7)
        for (const { points } of repairs) {
          assert.ok(points.every((p) => p.x < x - 0.48) || points.every((p) => p.x > x + 0.48) ||
            points.every((p) => p.z < z - 0.48) || points.every((p) => p.z > z + 0.48))
        }
        sites.push(site)
      }
    }
  }
  assert.ok(sites.some((p) => p.street.en === 'King Pap Street'))
  assert.ok(sites.some((p) => p.street.en === 'Nikoghayos Adonts Street'))
  assert.ok(sites.some((p) => !p.street.en))
  sites.sort((a, b) => a.x - b.x)
  for (let i = 0; i < sites.length; i++)
    for (let j = i + 1; j < sites.length && sites[j].x < sites[i].x + 10; j++)
      assert.ok(distance(sites[i], sites[j]) >= 10)
})

test('Streaming order has no effect on cover positions at neighbouring tiles', () => {
  const first = manholeSites(net), second = manholeSites(net)
  const tiles = [[-45, 25], [-44, 25], [-45, 24], [-44, 24]]
  const expected = tiles.map(([i, j]) => first(i, j))
  assert.ok(expected.flat().length)
  const reversed = tiles.reverse().map(([i, j]) => second(i, j))
  assert.deepEqual(reversed.reverse(), expected)
})

test('Cover follows both triangles of a changing grade with 3 mm clearance', () => {
  const ground = new Mesh(new PlaneGeometry(size, size, 48, 48))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(-6408, -0.012, 3672)
  const pos = ground.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i)) + Math.cos(pos.getY(i)))
  ground.updateMatrixWorld()
  const site = { x: -6408, z: 3672, priority: 0.66 }
  const geometry = coverGeometry(ground, [site], () => ({ wear: 0.6 }))
  const cover = new Mesh(geometry)
  for (const attr of Object.values(geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
  for (const value of geometry.attributes.uv.array) assert.ok(value >= -1e-6 && value <= 1.000001)
  for (const dx of [-0.27, 0.08, 0.23]) {
    for (const dz of [-0.19, 0.12, 0.25]) {
      const ray = new Raycaster(new Vector3(site.x + dx, 10, site.z + dz), new Vector3(0, -1, 0))
      const road = ray.intersectObject(ground)[0]
      const lid = ray.intersectObject(cover)[0]
      assert.ok(Math.abs(lid.point.y - road.point.y - 0.003) < 0.0005)
    }
  }
})
