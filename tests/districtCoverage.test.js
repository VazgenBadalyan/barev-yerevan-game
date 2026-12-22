import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { arabkirArea } from '../src/sites.js'
import { makeNetwork, pins, east, south } from '../src/streets.js'
import { elevation, streetFloor } from '../src/elevation.js'
import { davtashen, deckHeight } from '../src/davtashenPlan.js'
import { roadLevel } from '../src/gorgePlan.js'

const net = makeNetwork(data)
const square = pins.find(p => p.name === 'Republic Square')

test('Western and northern Arabkir streets route to and from Republic Square', () => {
  assert.equal(data.roadClass.length, data.roads.length)
  assert.match(data.roadClass, /^[ABCDE]+$/)
  assert.ok(!arabkirArea(square))
  for (const name of [
    'Hamo Sahyan Street', 'Nikol Duman Street', 'Sevkaretsi Sako Street',
    'Anna Ter-Avetikyan Street', 'Tbilisian Highway lane', 'Yerevan-Kanakeravan highway',
  ]) {
    const edges = net.edges.filter(e => e.street.en === name && arabkirArea(e.a))
    assert.ok(edges.length, name)
    const p = edges[Math.floor(edges.length / 2)].a
    assert.ok(net.contains(p.x, p.z))
    for (const path of [net.route(square, p), net.route(p, square)]) {
      assert.ok(path.length > 3, name)
      for (let i = 2; i < path.length - 1; i++)
        assert.ok(path[i - 1].links.some(l => l.to === path[i] && (!l.edge.street.one || l.sign > 0)))
    }
  }
})

test('Both halves of Davtashen bridge connect through the interchange, clear of the river road', () => {
  const edges = net.edges.filter(e => e.street.en === 'Davtashen bridge')
  assert.equal(new Set(edges.map(e => e.street)).size, 2)
  for (const e of edges) {
    const mid = { x: e.a.x + e.dx / 2, z: e.a.z + e.dz / 2 }
    assert.ok(net.route(square, mid).length > 3)
    assert.ok(net.route(mid, square).length > 3)
    for (let s = 0; s <= 1; s += 0.02) {
      const x = e.a.x + e.dx * s, z = e.a.z + e.dz * s
      assert.ok(Math.abs(streetFloor(x, z) - deckHeight(davtashen.local(x, z).x)) < 0.6)
    }
  }
  const {x, z} = davtashen.world(-52, 6)
  const y = elevation(x, z)
  assert.ok(streetFloor(x, z) - y > 30)
  assert.equal(streetFloor(x, z, null, y), y)
  assert.equal(net.nearest(x, z, false, y).edge.street.en, 'Hrazdan Riverbank Road')
  assert.equal(roadLevel(net.nearest(x, z, false, y).edge.street), -Infinity)
  assert.equal(net.nearest(x, z, false, deckHeight(-52)).edge.street.en, 'Davtashen bridge')
})

test('Northern terrain joins the original tile continuously, with a finite tyre grade', () => {
  for (const u of [720, 1550, 1920, 2348]) {
    const x = east + u, wheel = {}
    for (const seam of [-4560, -4680]) {
      const a = elevation(x, south + seam - 0.01, wheel)
      const b = elevation(x, south + seam + 0.01, wheel)
      assert.ok(Math.abs(a - b) < 0.02)
      assert.ok(Number.isFinite(wheel.grade) && Number.isFinite(wheel.gradeX))
    }
    assert.notEqual(elevation(x, south - 4800), elevation(x, south - 5100))
  }
})

test('Expanding the local road search gives the same distance as scanning the full graph', () => {
  for (const [u, v] of [[-2200,-2180],[-1501,-3060],[4150,-5110],[1800,-5580],[-880,220],[1200,1000]]) {
    const x = east + u, z = south + v
    let best = Infinity
    for (const e of net.edges) {
      const s = Math.max(0, Math.min(e.length, (x-e.a.x)*e.nx + (z-e.a.z)*e.nz))
      best = Math.min(best, Math.hypot(x-e.a.x-s*e.nx, z-e.a.z-s*e.nz))
    }
    assert.ok(Math.abs(best - net.nearest(x,z).d) < 1e-6)
  }
})

test('The road under Davtashen bridge stays level across both lanes', () => {
  const edges = net.edges.filter(e => e.street.en === 'Hrazdan Riverbank Road' &&
    Math.abs(e.a.x + 7838) < 100 && Math.abs(e.a.z - 325) < 100)
  assert.ok(edges.length > 0)
  for (const e of edges) {
    for (let u = 0; u < Math.min(85, e.length); u += 2) {
      const x = e.a.x + u * e.nx, z = e.a.z + u * e.nz
      const low = (x,z) => streetFloor(x,z,null,roadLevel(e.street))
      assert.ok(Math.abs(low(x-3*e.nz,z+3*e.nx) - low(x+3*e.nz,z-3*e.nx)) < 0.42)
      assert.ok(Math.abs(low(x+e.nx,z+e.nz) - low(x,z)) < 0.09)
    }
  }
})
