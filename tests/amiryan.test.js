import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork, distance, kingPap } from '../src/streets.js'
import { centreSites } from '../src/centrePlan.js'
import { frame } from '../src/sites.js'
import { hotelWing, hotelTrees } from '../src/kingPapPlan.js'
import { kingFace, kingHouse } from '../src/kingPapHomes.js'
import { amiryanHome } from '../src/amiryanHomes.js'
import { amiryanVisit, upperNational } from '../src/amiryanPlan.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const block = (id) => net.blocks.find((b) => b.id === id)
test('The two open passages, recessed arcade and Sherep approach stay walkable', () => {
  for (const [u, v, d] of [
    [-5.57, 24, 46],
    [18.41, 4, -21],
    [51.08, 4, -6],
    [0, 5.75, 1.44],
  ]) {
    for (let i = 0; i <= 160; i++) {
      const p = hotelWing.world(u, v + ((d - v) * i) / 160)
      assert.ok(!net.solid(p.x, p.z, 0) && !net.contact(p.x, p.z, 0.456, 0))
      for (const [x, z] of hotelTrees) assert.ok(distance(p, { x: x + east, z: z + south }) > 1.1)
    }
  }
  const view = kingPap.find((q) => q.name === 'King Pap 3').walk[0]
  const target = hotelWing.world(51.08, -7.53)
  assert.ok(Math.abs(view.yaw - Math.atan2(target.x - view.x, view.z - target.z)) < 0.001)
})
test('National keeps its mapped back corners above a lower street wall', () => {
  const q = centreSites.find((s) => s.key === 'national'),
    site = frame(east + q.x, south + q.z, q.angle)
  const b = block(q.id),
    wall = b.pts.map((p) => site.local(p.x, p.z))
  const top = upperNational.ring(wall)
  assert.equal(b.profile.floors, 12)
  assert.ok(upperNational.base < q.height)
  assert.ok(top.every((p) => p.z < -15))
  assert.equal(top.filter((p) => !wall.includes(p)).length, 2)
  for (const p of wall.filter((p) => p.z < -20)) assert.ok(top.includes(p))
  assert.ok(wall.some((p) => p.z > -0.1))
})
function trace(id, k, firstX) {
  const b =
      firstX == null
        ? block(id)
        : net.blocks.find((q) => q.id === id && Math.round((q.pts[0].x - east) * 10) === firstX),
    w = distance(b.pts[k], b.pts[(k + 1) % b.pts.length])
  const design = kingFace(kingHouse(b), k, w),
    panels = [],
    kindCounts = {},
    solids = []
  const draw = amiryanHome(design, w, b.h, () => true, {
    panel(tone, x, lo, hi, z, width) {
      assert.ok(hi > lo && width > 0)
      panels.push({ x, lo, hi, z, width })
    },
    quad(points, kind) {
      kindCounts[kind] = (kindCounts[kind] || 0) + 1
      assert.ok(points.flat().every(Number.isFinite))
      solids.push(...points)
    },
  })
  assert.ok(draw && panels.length && solids.length)
  return { w, panels, solids, kindCounts }
}
test('The five connected faces of No. 3 keep their galleries above reserved shops', () => {
  for (const k of [6, 7, 8, 9, 10]) {
    const { panels, solids, w } = trace(1011241619, k)
    assert.ok(solids.every(([x]) => Math.abs(x) < w / 2 + 0.13))
    assert.ok(panels.every((p) => p.lo > 3.5 || p.z < 0.1))
    if (k === 8) {
      const piers = panels.filter((p) => p.hi - p.lo > 6 && p.z > 1 && p.width > 0.5 && p.width < 1)
      assert.equal(piers.length, 4)
    }
  }
})
test('Only exposed floors get windows on the shared wall above the school', () => {
  const { panels, solids } = trace(173656561, 4)
  const roof = block(424058576).h
  assert.ok(panels.every((q) => q.lo > roof))
  assert.ok(solids.every(([, y]) => y > roof))
})

test('Every linked comparison opens on pavement beside its own map outline', () => {
  const gallery = JSON.parse(
    readFileSync(new URL('../previews/Kentron/Amiryan/Fronts.json', import.meta.url)),
  )
  const used = new Set()
  for (const { view, id, x } of gallery) {
    const pose = amiryanVisit(view)
    const b = net.blocks.find((q) => q.id === id && Math.round((q.pts[0].x - east) * 10) === x)
    assert.ok(b, view)
    assert.ok(pose.visit && Number.isFinite(pose.yaw + pose.pitch), view)
    const edge = net.nearest(pose.x, pose.z)
    assert.ok(edge.d - edge.edge.street.w / 2 > 0.73, view)
    assert.ok(!net.contact(pose.x, pose.z, 0.6, 0), view)
    assert.ok(
      b.pts.some((p) => distance(p, pose) < 43),
      view,
    )
    for (const [u, v] of hotelTrees) assert.ok(distance(pose, { x: u + east, z: v + south }) > 1.3, view)
    used.add(JSON.stringify(pose))
  }
  assert.equal(used.size, gallery.length)
  assert.deepEqual(amiryanVisit('unknown'), amiryanVisit('Courtyard'))
})

test('A car can pass below each apartment span, with overhead collision above the lane', () => {
  for (const [u, v, end, ceiling] of [
    [244.2, 21, 43, 5.69],
    [278.28, 20, 43, 4.63],
    [289.05, 1, -23, 3.88],
    [562, 16, 42, 5.69],
    [544.61, 16, 45, 3.756],
  ]) {
    for (let i = 0; i <= 128; i++) {
      const p = hotelWing.world(u, v + ((end - v) * i) / 128)
      for (const y of [0, 1.65, 2.94]) {
        assert.ok(!net.contact(p.x, p.z, 1.28, y) && !net.solid(p.x, p.z, y), u + ' at ' + i)
      }
    }
    const p = hotelWing.world(u, (v + end) / 2)
    assert.ok(net.solid(p.x, p.z, ceiling + 0.32))
  }
})
test('The gate and the hotel lane are open and the flower displays and shop piers stop the camera', () => {
  for (const [u, v, end] of [
    [218.45, 3, -11.8],
    [193.6, 3, -21.8],
  ]) {
    for (let i = 0; i <= 160; i++) {
      const p = hotelWing.world(u, v + ((end - v) * i) / 160)
      assert.ok(!net.contact(p.x, p.z, 0.49, 0) && !net.solid(p.x, p.z, 0))
    }
  }
  for (const [u, v] of [
    [208, -2.5],
    [229, -5.21],
    [285.14, 25.97],
    [381.53, -4.11],
    [198, -22.34],
  ]) {
    const p = hotelWing.world(u, v)
    assert.ok(net.solid(p.x, p.z, 1.34), String(u))
  }
  assert.ok(kingPap.find((q) => q.id === 32851909).aliases.includes('School 67'))
})
test('The five spans are overhead in the mesh too. The screens at No. 12 are one quad each', () => {
  for (const [id, k, end, min, x0] of [
    [416536432, 0, -1, 3.696],
    [416540117, 3, 1, 4.5],
    [218664806, 1, -1, 3.75],
    [173656567, 0, -1, 3.69, -7269],
    [173656567, 2, 1, 3.75, -7269],
  ]) {
    const { panels, solids, w, kindCounts } = trace(id, k, x0)
    const beyond = ([x]) => x * end > w / 2 + 0.32 && x * end < w / 2 + 5.65
    const bridge = solids.filter(beyond)
    assert.ok(bridge.length > 6, String(id))
    assert.ok(bridge.every(([, y]) => y >= min))
    for (const p of panels) if (beyond([p.x])) assert.ok(p.lo >= min)
    if (id === 416540117) assert.equal(kindCounts[30], 48)
  }
})
test('The school, shop bays and both sides of the café emit finite individual walls', () => {
  for (const [id, k] of [
    [32851909, 1],
    [32851909, 2],
    [32851909, 3],
    [532546013, 0],
    [463557810, 5],
    [463557810, 6],
    [218664808, 4],
    [532546016, 0],
    [532546016, 5],
  ]) {
    const { panels } = trace(id, k)
    assert.ok(panels.every((p) => Number.isFinite(p.x + p.z)))
  }
})
test('No. 15 has two visible shop levels and open balcony edges above the lower roof', () => {
  const low = block(1290538573)
  assert.ok(low.h > 7 && low.h < 8)
  assert.equal(block(173301841).profile.floors, 16)
  for (const k of [5, 7, 8, 9, 10, 11]) {
    const { panels, solids } = trace(173301841, k)
    assert.ok(panels.every((p) => p.lo > low.h))
    assert.ok(solids.every(([, y]) => y > low.h))
    assert.ok(solids.some(([, y, z]) => y > 44 && z > 1))
  }
  const { panels } = trace(1290538573, 8)
  assert.ok(!panels.some((p) => p.z > 0.05 && p.lo < 3 && p.hi > 0 && p.x + p.width * 0.5 > 6.527))
})
test('The institute keeps the working entrance and each new destination opens off road', () => {
  const { panels } = trace(133142429, 7)
  assert.ok(!panels.some((p) => Math.abs(p.x) < 5.33 && p.z > 0.3 && p.lo < 3.2))
  for (const name of ['Amiryan 15', 'Amiryan arch', 'Amiryan courtyard', 'Blue glass']) {
    const pose = kingPap.find((p) => p.name === name).walk[0]
    const road = net.nearest(pose.x, pose.z)
    assert.ok(road.d > road.edge.street.w / 2 + 0.73)
    assert.ok(!net.contact(pose.x, pose.z, 0.6, 0))
  }
})
