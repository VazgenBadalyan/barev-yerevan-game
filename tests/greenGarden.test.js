import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { abovyan, makeNetwork } from '../src/streets.js'
import { garden, gardenStop, terrace, kitchen, dining, gardenWall } from '../src/greenGarden.js'
import { campusTap, springStop, springModel } from '../src/campusCourt.js'
import { school, danceFront, medicalEntry, medicalFront, schoolRoof } from '../src/campusFronts.js'
import { upperPlazas } from '../src/upperPlan.js'
import { studyFace } from '../src/yardFronts.js'
import { taps } from '../src/invitations.js'

const net = makeNetwork(data)
const block = (id) => net.blocks.find((p) => p.id === id)
function walk(points, r = 0.53) {
  let [a, b] = points[0]
  for (const [x, z] of points.slice(1)) {
    const n = Math.ceil(Math.hypot(x - a, z - b) * 8)
    for (let i = 0; i <= n; i++) {
      const u = a + ((x - a) * i) / n,
        v = b + ((z - b) * i) / n
      const p = garden.world(u, v)
      assert.ok(!net.solid(p.x, p.z, 0) && !net.contact(p.x, p.z, r, 0), 'obstacle at ' + [u, v])
    }
    a = x
    b = z
  }
}
test('Both pavilions, the dance studio and medical lobby keep their own walls on every edge', () => {
  for (const [id, draw] of [
    [kitchen, gardenWall],
    [dining, gardenWall],
    [school, danceFront],
    [medicalEntry, medicalFront],
  ]) {
    const b = block(id)
    for (const k of b.pts.keys()) assert.equal(studyFace(b, k), draw)
  }
})
test('Each facet of the curved canopy joins the next at the same eave', () => {
  const b = block(school)
  let prev
  for (let k = 3; k <= 8; k++) {
    const a = b.pts[k],
      d = b.pts[k + 1],
      dx = d.x - a.x,
      dz = d.z - a.z
    const w = Math.hypot(dx, dz)
    const edges = []
    schoolRoof(
      b,
      k,
      {
        quad(pts) {
          assert.ok(pts.flat().every(Number.isFinite))
          if (pts[0][2] === 1.648 && pts[2][2] === 1.648)
            for (const [x, , z] of pts.slice(0, 2))
              edges.push([a.x + dx * (0.5 + x / w) - (dz * z) / w, a.z + dz * (0.5 + x / w) + (dx * z) / w])
        },
      },
      w,
      b.h,
      0,
    )
    assert.equal(edges.length, 2)
    if (prev) assert.ok(Math.hypot(prev[0] - edges[0][0], prev[1] - edges[0][1]) < 1e-5)
    prev = edges[1]
  }
})
test('The Green Garden counter and park path are reachable separately from Abovyan', () => {
  assert.ok(upperPlazas.includes(terrace) && abovyan.includes(gardenStop))
  const { x, z } = garden.local(gardenStop.cafe.x, gardenStop.cafe.z)
  walk([
    [x, 15],
    [x, z],
  ])
  walk(
    [
      [7.25, 15],
      [7.25, -16],
    ],
    0.65,
  )
  const hedge = garden.world(2.41, 10.26)
  assert.ok(net.solid(hedge.x, hedge.z, 0))
})
test('Both university gates connect to the photographed spring. The hospital drive stays wide enough for a car', () => {
  const tap = garden.local(campusTap.x, campusTap.z)
  const approach = [tap.x, tap.z - 0.89]
  assert.ok(upperPlazas.includes(springModel) && abovyan.includes(springStop))
  assert.equal(taps.filter((t) => Math.hypot(t.x - campusTap.x, t.z - campusTap.z) < 1).length, 1)
  assert.ok(net.solid(campusTap.x, campusTap.z, 0))
  const visit = springStop.walk[0]
  walk([[-82.4, 43], [-82.4, 64], [-86, 64], [-86, 120], [-41, 120], [-41, 101], [tap.x, 101], approach])
  walk([[-4, 42], [-4, 94], [tap.x, 94], approach])
  walk(
    [
      [-4, 42],
      [-4, 88],
      [18.66, 88],
      [18.66, 112],
    ],
    1.24,
  )
  const start = garden.local(visit.x, visit.z)
  walk([[start.x, start.z], approach])
  assert.ok(Math.abs(Math.atan2(campusTap.x - visit.x, visit.z - campusTap.z) - visit.yaw) < 0.001)
})
