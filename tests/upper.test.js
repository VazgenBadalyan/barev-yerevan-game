import { isMissing } from '../src/missingHouses.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  east,
  south,
  makeNetwork,
  distance,
  insidePolygon,
  pins,
  abovyan,
  mashtots,
  boulevard,
} from '../src/streets.js'
import {
  upperFace,
  upperSites,
  upperSteps,
  upperHomes,
  upperCounters,
  upperWalks,
  metronomeId,
  portals,
} from '../src/upperPlan.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { frame } from '../src/sites.js'
import { elevation } from '../src/elevation.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { oldTown } from '../src/oldTownPlan.js'
import { northBuildings } from '../src/northPlan.js'
import { facades, abovyanHeights } from '../src/republicPlan.js'
import { addressIndex } from '../src/address.js'
import { checkFront } from './checkFront.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const blocks = net.blocks.filter((b) => b.profile.en.toLowerCase() === 'abovyan street' && !isMissing(b.id))
test('each Abovyan footprint has a design, and new infill emits usable geometry on the slope', () => {
  assert.equal(blocks.length, 95)
  const existing = [oldTown, northBuildings, civicIds, facades, abovyanHeights]
  for (const b of blocks) assert.ok(upperHomes.has(b.id) || existing.some((m) => m.has(b.id)), String(b.id))
  const built = new Set()
  for (const b of net.blocks.filter((b) => upperHomes.has(b.id))) {
    checkFront(b, upperFace)
    built.add(b.id)
  }
  assert.deepEqual(built, new Set(upperHomes.keys()))
})
test('street fronts face outward on the correct ten footprints', () => {
  assert.equal(upperSites.length, 10)
  for (const q of upperSites) {
    const b = net.blocks.find((b) => b.id === q.id),
      f = frame(east + q.x, south + q.z, q.angle)
    for (const s of [-1, 1]) {
      const p = f.world(0, 1.07 * s)
      assert.equal(insidePolygon(b.pts, p.x, p.z), s < 0, q.name)
    }
    assert.equal(b.h, q.height)
  }
})
function clear(a, b, name, sidewalk = false) {
  for (let i = 0; i <= 100; i++) {
    const x = a.x + ((b.x - a.x) * i) / 100,
      z = a.z + ((b.z - a.z) * i) / 100
    assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.452), name + ' at ' + [x - east, z - south])
    if (sidewalk) {
      const nearest = net.nearest(x, z)
      assert.ok(nearest.d - nearest.edge.street.w * 0.5 > 0.492, name)
    }
  }
}
test('Metronome retains the address without a surface barrier across the road', () => {
  assert.ok([...addressIndex(net).matches.values()].some((q) => q.id === metronomeId))
  const pieces = net.blocks.filter((b) => b.id === metronomeId)
  assert.equal(pieces.length, 7)
  for (const b of pieces) {
    const x = b.pts.reduce((sum, a) => sum + a.x, 0) / b.pts.length,
      z = b.pts.reduce((sum, a) => sum + a.z, 0) / b.pts.length
    assert.ok(!net.solid(x, z))
  }
  for (const [x, z, angle] of portals) {
    const site = frame(east + x, south + z, angle)
    for (const s of [-1, 1])
      clear(site.world(s * 1.384, -3.444), site.world(s * 1.384, 3.444), 'portal', true)
  }
})
test('each Abovyan stop has an approach from Cascade and a safe visit position', () => {
  assert.equal(abovyan.length, 45)
  assert.equal(abovyan.find((q) => q.id === 1077986486).cafe.items[1][0], 'Coffee and gata')
  const slots = civicParking(net, [...new Set([...pins, ...abovyan, ...boulevard, ...mashtots])])
  for (const q of abovyan) {
    const p = q.walk.at(-1),
      d = q.entrance || p
    const drop = net.nearest(d.x, d.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    clear(p, p, q.name, true)
    if (q.z < south) {
      clear(drop, d, q.name)
      if (q.entrance) clear(p, d, q.name)
      assert.ok(
        slots.every((car) => distance(p, car) > 7.99),
        q.name,
      )
    }
  }
  for (const c of upperCounters) {
    assert.equal(
      data.shops.filter(([id, x, z]) => id === c.id && Math.hypot(x / 10 - c.x, z / 10 - c.z) < 0.36).length,
      1,
    )
    const q = abovyan.find((q) => q.name === c.name)
    assert.equal(q.cafe.items.length, 2)
    const p = q.walk[0],
      r = distance(p, q.cafe)
    assert.ok(distance({ x: p.x + r * Math.sin(p.yaw), z: p.z - r * Math.cos(p.yaw) }, q.cafe) < 0.25, q.name)
  }
})
test('the book buyers, students and commuters stay off the carriageway', () => {
  for (const [i, x, z, u, v] of upperWalks)
    clear({ x: east + x, z: south + z }, { x: east + u, z: south + v }, [i, x, z].join('/'), true)
})
test('university, clinic and hotel steps carry pedestrians and wheels at the rendered height', () => {
  for (const [x, z, a, , start, base, top, n, d, u] of upperSteps) {
    const site = frame(east + x, south + z, a)
    for (let i = 0; i < n; i++) {
      const p = site.world(u, start + (i + 0.5) * d)
      const target = elevation(east + x, south + z) + top - (i * (top - base)) / n
      const wheel = {}
      tyreSurface(p.x, p.z, wheel)
      assert.ok(Math.abs(ground(p.x, p.z) - target) < 0.006, [x, i].join('/'))
      assert.ok(Math.abs(wheel.floor - target - 0.008) < 0.006)
    }
  }
})
