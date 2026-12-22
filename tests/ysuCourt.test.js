import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, distance } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { garden } from '../src/greenGarden.js'
import { ysu, glassSteps, seats, summitOffset, universityStop } from '../src/ysuCourt.js'
import { buildingEight, ysuFront, clinicYard, annex, serviceWing } from '../src/ysuFront.js'
import { campusTap, clinicParking } from '../src/campusCourt.js'
import { centralExtension } from '../src/centralFronts.js'
import { returnStudy } from '../src/centralReturns.js'
const net = makeNetwork(data)
const hall = net.blocks.find((b) => b.id === buildingEight)
const datum = Math.max(...hall.pts.map((p) => elevation(p.x, p.z)))
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.002, [a, b].join(' vs '))
test('Abovyan 52Ա, 54/5 and 58/2 use their own designs on all 29 sides', () => {
  for (const [id, n] of [
    [buildingEight, 16],
    [annex, 9],
    [serviceWing, 4],
  ]) {
    const b = net.blocks.find((b) => b.id === id)
    assert.equal(b.pts.length, n)
    for (const k of b.pts.keys()) {
      const draw = centralExtension(b, k) || returnStudy(b, k)
      assert.equal(draw, id === buildingEight ? ysuFront : clinicYard, [id, k].join('/'))
      if (id !== buildingEight || k < 7 || k > 13) continue
      const w = distance(b.pts[k], b.pts[(k + 1) % n]),
        faces = []
      draw(
        b,
        k,
        {
          panel(...v) {
            faces.push(v)
          },
          quad() {},
        },
        w,
        b.h,
        () => -4,
      )
      const glass = faces.filter((v) => Math.floor(v[6]) === 28)
      close(glass[0][1], summitOffset)
      close(glass[0][4], w)
      assert.ok(glass[1][1] > glass[0][2] + 1.7)
      assert.ok(faces.filter((v) => v[4] < 0.06 && v[2] - v[1] > 6).length >= 2)
      if (k === 10) assert.ok(glass.length >= 3)
    }
  }
})
test('the tops of the front steps agree with the walking and driving surfaces on the slope', () => {
  const origin = elevation(ysu.origin.x, ysu.origin.z)
  let tops = 0,
    exposed = 0
  glassSteps({
    quad(points) {
      const y = points[0][1]
      if (!points.every((p) => p[1] === y)) return
      const [u, , v] = points[0]
      if (u > 0 || points[1][0] < 1.42 || points[1][2] !== v || points[2][2] === v) return
      const { x, z } = ysu.world(1.419, v - 0.12),
        expected = Math.max(elevation(x, z), y + origin)
      const wheel = {}
      tyreSurface(x, z, wheel)
      close(ground(x, z), expected)
      close(wheel.floor, expected + 0.008)
      if (y + origin > elevation(x, z)) exposed++
      tops++
    },
    shift() {
      return { box() {} }
    },
  })
  assert.equal(tops, 12)
  assert.ok(exposed >= 7 && exposed < 12)
})
test('the approach is clear from the stop to the landing and the seats have collision', () => {
  const start = ysu.local(universityStop.x, universityStop.z)
  for (let v = start.z; v > 0.72; v -= 0.125) {
    const p = ysu.world(start.x, v)
    assert.ok(!net.contact(p.x, p.z, 0.32) && !net.solid(p.x, p.z), String(v))
    if (v < 1.9) close(ground(p.x, p.z), datum + summitOffset)
  }
  for (const [u, v, a] of seats) {
    const p = ysu.world(u, v)
    assert.ok(net.solid(p.x, p.z))
    const lip = ysu.world(u - 0.38 * Math.sin(a), v + 0.38 * Math.cos(a))
    assert.ok(net.contact(lip.x, lip.z, 0.2, datum + summitOffset))
  }
  close(ground(campusTap.x, campusTap.z), elevation(campusTap.x, campusTap.z))
})
test('parking bays leave the driveway and walk to the spring clear', () => {
  for (const [u, v] of clinicParking) {
    for (const du of [-1.1, 0, 1.1])
      for (const dv of [-2.35, 0, 2.35]) {
        const { x, z } = garden.world(u + du, v + dv),
          road = net.nearest(x, z)
        assert.ok(!net.contact(x, z, 0.18) && !net.solid(x, z))
        assert.ok(road.d > road.edge.street.w / 2 + 0.1, [u, v].join('/'))
        assert.ok(Math.hypot(x - campusTap.x, z - campusTap.z) > 2)
      }
  }
})
