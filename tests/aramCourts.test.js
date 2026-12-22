import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south, vernissage } from '../src/streets.js'
import {
  aramParking,
  aramTrees,
  aramYardVisits,
  bankCourt,
  breweryCourt,
  breweryReturn,
  upperCourt,
  parpetsiCorner,
} from '../src/aramCourts.js'
import { bankStudy } from '../src/bankWalls.js'
import { ground } from '../src/terrain.js'
const net = makeNetwork(data)
function disk(x, z, r, label) {
  const h = ground(x, z)
  assert.ok(!net.solid(x, z, h) && !net.contact(x, z, r, h), label + ' at ' + [x - east, z - south])
}
const cars = aramParking.map(([x, z, yaw]) =>
  [-1.52, 0, 1.52].map((t) => [x + east + t * Math.sin(yaw), z + south + t * Math.cos(yaw)]),
)
test('The Aram courtyard cars and tree trunks leave the access roads open', () => {
  for (const [i, pts] of cars.entries()) {
    for (const [x, z] of pts) {
      disk(x, z, 1.04, 'car ' + i)
      const q = net.nearest(x, z, false)
      assert.ok(q.d > q.edge.street.w / 2 + 0.89, 'lane ' + i)
      for (const [j, other] of cars.entries())
        if (i !== j) for (const [u, v] of other) assert.ok(Math.hypot(x - u, z - v) > 2.01, 'cars ' + [i, j])
      for (const [u, v] of aramTrees)
        assert.ok(Math.hypot(x - east - u, z - south - v) > 1.29, 'tree at car ' + i)
    }
  }
})
function traverse(q, points, r = 1.14) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    const n = Math.ceil(Math.hypot(c - a, d - b) / 0.121)
    for (let j = 0; j <= n; j++) {
      const { x, z } = q.world(a + ((c - a) * j) / n, b + ((d - b) * j) / n)
      disk(x, z, r, 'passage')
      for (const p of cars)
        for (const [u, v] of p) assert.ok(Math.hypot(x - u, z - v) > r + 1, 'parked car at ' + [x, z])
      for (const [u, v] of aramTrees)
        assert.ok(Math.hypot(x - east - u, z - south - v) > r + 0.24, 'tree at ' + [x, z])
    }
  }
}
test('Travel targets start beside Aram and face each entrance on foot and by car', () => {
  for (const [i, q] of [breweryCourt, bankCourt, upperCourt].entries()) {
    const visit = aramYardVisits[i]
    assert.ok(vernissage.includes(visit))
    for (const p of [visit.lookout, visit.driveIn]) {
      assert.ok(Math.abs(q.local(p.x, p.z).x) < 0.01)
      assert.equal(p.yaw, q.angle)
    }
    traverse(q, [
      [0, 5.42],
      [0, -26],
    ])
  }
})
test('The angled service wall at 70 stops the player at the shutters and keeps the lane clear', () => {
  for (const z of [-21, -38, -56]) {
    const x = breweryReturn.x - (z - breweryReturn.z) * Math.tan(breweryReturn.angle)
    const p = breweryCourt.world(x, z)
    assert.ok(net.solid(p.x, p.z, ground(p.x, p.z)))
    const lane = breweryCourt.world(x - 1.8, z)
    disk(lane.x, lane.z, 1.14, 'shutter clearance')
  }
})
test('The turns behind the bank, the brewery and 90 are clear in both directions', () => {
  traverse(bankCourt, [
    [0, -22],
    [0, -27],
    [-13.9, -29.6],
    [-18.2, -32.4],
    [-47.8, -34],
    [-49.8, -46.2],
  ])
  traverse(breweryCourt, [
    [0, -23],
    [0, -28],
    [-4, -30.2],
    [-10, -30.2],
    [-14, -34],
    [-14, -41],
  ])
  traverse(upperCourt, [
    [0, -22],
    [0, -37],
    [-5, -40],
    [-11, -40],
  ])
  traverse(parpetsiCorner, [
    [0, 0],
    [0, -56],
  ])
})

test('Aram 54 connects both yards under the clinic while the jambs and rooms remain solid', () => {
  const clinic = net.blocks.find((b) => b.id === 82550763)
  const bank = net.blocks.find((b) => b.id === 82550759)
  assert.equal(bank.h, 17.6)
  assert.equal(clinic.h, bank.h)
  assert.deepEqual([...clinic.footway.openings.keys()], [0, 6])
  const lane = [
    [0, -22],
    [0, -28.8],
    [4.2, -38.6],
    [3.8, -52.1],
    [3.81, -86.5],
    [10, -89.5],
  ]
  traverse(bankCourt, lane, 1.22)
  traverse(bankCourt, lane.reverse(), 1.22)
  for (const v of [-62, -67, -73]) {
    const { x, z } = bankCourt.world(3.81, v)
    const y = ground(x, z) + 1.6
    const up = net.rayDistance({ x, y, z }, { x: 0, y: 1, z: 0 }, 20)
    assert.ok(Math.abs(up + y - clinic.footway.ceiling) < 0.02)
    assert.ok(net.solid(x, z, clinic.footway.ceiling + 0.25))
    for (const side of [-1, 1]) {
      const p = bankCourt.world(3.81 + 2.71 * side, v)
      assert.ok(net.solid(p.x, p.z, y))
    }
  }
  for (const k of [0, 1, 2, 3, 5, 6]) assert.equal(typeof bankStudy(clinic, k), 'function')
  for (const k of [4, 5]) assert.equal(typeof bankStudy({ id: 33292330 }, k), 'function')
})

test('The left branch reaches the hospital porch and the new steps and service wall stop the player', () => {
  for (const [x, z] of [
    [-42.22, -29.19],
    [-45.3, -26.7],
    [-42.7, -50.9],
  ]) {
    const p = bankCourt.world(x, z)
    assert.ok(net.solid(p.x, p.z, ground(p.x, p.z)))
  }
  traverse(
    bankCourt,
    [
      [-30, -34],
      [-40, -34],
      [-42.22, -31.86],
    ],
    0.47,
  )
  for (const k of [8, 10, 11, 12]) assert.equal(typeof bankStudy({ id: 33292330 }, k), 'function')
})
