import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, moskovyan } from '../src/streets.js'
import {
  serviceId,
  service,
  axis,
  serviceStop,
  lintel,
  serviceWall,
  serviceLabels,
} from '../src/moskovyanCourts.js'
import {
  office,
  officeId,
  officeWall,
  cellarId,
  cellarWall,
  gateStop,
  serviceWalls,
} from '../src/moskovyanGardens.js'
import { studyFace } from '../src/yardFronts.js'
const net = makeNetwork(data)
const building = (id) => net.blocks.find((b) => b.id === id)
function path(points, r) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const dx = b.x - a.x,
      dz = b.z - a.z,
      steps = Math.ceil(Math.hypot(dx, dz) * 6)
    for (let j = 0; j <= steps; j++) {
      const x = a.x + (dx * j) / steps,
        z = a.z + (dz * j) / steps
      assert.ok(!net.solid(x, z, 0) && !net.contact(x, z, r, 0), `blocked at ${x}, ${z}`)
    }
  }
}
test('Moskovyan 28/4 keeps the L plan and puts the garage and the translation office on different walls', () => {
  const b = building(serviceId)
  assert.equal(b.pts.length, 6)
  assert.equal(b.profile.estimate, 1)
  assert.ok(b.h > 4 && b.h < 5)
  for (const [i, p] of b.pts.entries()) {
    assert.equal(studyFace(b, i), serviceWall)
    if (i <= 1) assert.ok(Math.abs(service.local(p.x, p.z).z) < 0.01)
  }
  const labels = []
  for (let k = 0; k < 6; k++)
    serviceLabels(
      k,
      (name) => labels.push([k, name]),
      0,
      b.h,
      () => 0,
    )
  assert.deepEqual(labels, [
    [0, 'bayHy'],
    [0, 'bayRu'],
    [5, 'dar'],
    [5, 'translations'],
  ])
})
test('Moskovyan drivers can pull into the bay from Travel, under the lintel and between solid walls', () => {
  assert.ok(moskovyan.includes(serviceStop))
  assert.equal(serviceStop.driveIn.yaw, service.angle)
  path([serviceStop.driveIn, service.world(axis, -4.9)], 1.18)
  for (const [u, v, y] of [
    [axis, -3, lintel + 0.1],
    [axis - 2.7, -3, 0],
    [axis + 2.7, -3, 0],
    [axis, -7.8, 0],
  ]) {
    const { x, z } = service.world(u, v)
    assert.ok(net.solid(x, z, y))
  }
  path(serviceStop.walk, 0.55)
  path([service.world(-18, -11), service.world(-9.45, -11)], 0.54)
  for (const wall of serviceWalls) {
    const p = service.world(wall.x, wall.z)
    assert.ok(net.contact(p.x, p.z, 0.27, 0))
  }
})
test('No. 24 keeps its pedestrian and service gates clear beside the iron fence', () => {
  assert.ok(moskovyan.includes(gateStop))
  for (const k of [1, 2]) assert.equal(studyFace(building(officeId), k), officeWall)
  path([gateStop, office.world(-0.24, 8.53), office.world(-0.318, 0.82)], 0.58)
  path([office.world(-17, 13), office.world(-17, 1)], 1.15)
  for (const u of [-8, 9]) {
    const p = office.world(u, 8.53)
    assert.ok(net.contact(p.x, p.z, 0.4, 0))
  }
})
test('The short walls beside the Tumanyan Museum steps use the No. 38 treatment', () => {
  const b = building(cellarId)
  assert.equal(b.pts.length, 7)
  for (const k of [0, 4, 5, 6]) assert.equal(studyFace(b, k), cellarWall)
})

test('Window bars stay outside the visible garage opening', () => {
  const b = building(serviceId)
  const [a, c] = b.pts
  const w = Math.hypot(c.x - a.x, c.z - a.z)
  serviceWall(
    b,
    0,
    {
      panel(x, y, top, z, width) {
        if (z >= 0 && y < 3.1) assert.ok(Math.abs(x - axis) - width / 2 >= 2.33, `obstruction at ${x}, ${y}`)
      },
      quad() {},
    },
    w,
    b.h,
    () => 0,
  )
})
