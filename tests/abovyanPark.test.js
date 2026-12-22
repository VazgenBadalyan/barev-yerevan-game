import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { abovyan, makeNetwork } from '../src/streets.js'
import { studyFace } from '../src/yardFronts.js'
import { yardLabels, courtTitles } from '../src/courtHomes.js'
import {
  chemist,
  pickup,
  takeaway,
  clinic,
  streetPharmacy,
  glassShop,
  parkGrill,
  clinicWall,
  parkLabels,
} from '../src/abovyanPark.js'
import {
  shopRow,
  shadeSide,
  cafeGate,
  canopy,
  shadeColumns,
  dentist,
  abovyanFurniture,
  fruitStop,
  fruitStand,
  fruitWalls,
  eave,
} from '../src/abovyanWalk.js'
const net = makeNetwork(data)
const block = (id) => net.blocks.find((p) => p.id === id)

function walk(site, points, r = 0.54) {
  let [a, b] = points[0]
  for (const [x, z] of points.slice(1)) {
    const n = Math.ceil(Math.hypot(x - a, z - b) * 8)
    for (let i = 0; i <= n; i++) {
      const q = site.world(a + ((x - a) * i) / n, b + ((z - b) * i) / n)
      assert.ok(!net.solid(q.x, q.z, 0) && !net.contact(q.x, q.z, r, 0), `blocked at ${q.x}, ${q.z}`)
    }
    a = x
    b = z
  }
}
test('Both 36/2 records, the taller infill and the clinic have a separate treatment on every edge', () => {
  const signs = []
  for (const [id, draw] of [
    [chemist, streetPharmacy],
    [pickup, glassShop],
    [takeaway, parkGrill],
    [clinic, clinicWall],
  ]) {
    const b = block(id)
    for (let k = 0; k < b.pts.length; k++) {
      assert.equal(studyFace(b, k), draw)
      parkLabels(
        id,
        k,
        (key, x, y, w, h, d) => {
          assert.ok(courtTitles[yardLabels[key]])
          assert.ok(y - h / 2 > 0 && y + h / 2 < b.h && w > 0 && d > 0)
          signs.push([id, k, key])
        },
        0,
      )
    }
  }
  assert.equal(block(chemist).profile.number, '36/2')
  assert.equal(block(pickup).profile.number, '36/2')
  assert.deepEqual(
    signs.filter(([, , s]) => s === 'apteka').map(([, k]) => k),
    [2, 3],
  )
  assert.deepEqual(
    signs.filter(([, , s]) => s === 'clinicPlate').map(([id, k]) => [id, k]),
    [[clinic, 1]],
  )
  assert.equal(
    signs.some(([id]) => id === takeaway || id === pickup),
    false,
  )
})
test('The Modern entrance and the pergola beside the bust are open below the fascia', () => {
  walk(shopRow, [
    [13, 18],
    [13.37, 7],
    [14.11, 1],
    [14.06, -3],
    [11, -10],
    [10, -14],
  ])
  walk(shopRow, [
    [28, 8],
    [28, 0],
    [28, -8],
    [27, -15],
    [27, -19],
  ])
  walk(shopRow, [
    [38, 7],
    [38, 0],
    [31, 1.9],
    [22, 1.7],
    [18, 1.3],
    [14.33, 2],
  ])
  for (const [id, u, v] of [
    [cafeGate, 13.28, -3],
    [canopy, 27, -11],
  ]) {
    const p = shopRow.world(u, v)
    assert.ok(!net.solid(p.x, p.z, 1.88))
    assert.ok(net.solid(p.x, p.z, eave + 0.15))
    for (const col of shadeColumns(block(id).pts)) {
      const q = shopRow.world(col.x, col.z)
      assert.ok(net.contact(q.x, q.z, 0.15, 0))
    }
  }
  const signs = []
  shadeSide(cafeGate, 4, { panel() {}, quad() {} }, 4.47, 4.1, (key) => signs.push(key))
  assert.deepEqual(signs, ['modernCafe'])
  const bust = shopRow.world(38.14, -2.9)
  assert.ok(net.solid(bust.x, bust.z, 0))
})
test('Travel lands at the fruit stall on the sidewalk, with an aisle to the bakery and a clear uphill lane', () => {
  assert.ok(abovyan.includes(fruitStop))
  assert.equal(fruitStop.cafe.items.length, 2)
  const { x, z, yaw } = fruitStop.walk[0]
  const { x: tx, z: tz } = fruitStop.cafe
  assert.ok(Math.abs(Math.atan2(tx - x, z - tz) - yaw) < 0.01)
  const start = fruitStand.local(x, z),
    end = fruitStand.local(tx, tz)
  walk(
    fruitStand,
    [
      [start.x, start.z],
      [end.x, end.z],
      [0, end.z],
      [0, 0.7],
    ],
    0.476,
  )
  for (const wall of fruitWalls) {
    const p = fruitStand.world(wall.x, wall.z)
    assert.ok(net.solid(p.x, p.z, 0))
    const q = fruitStand.world(wall.x, wall.z + wall.d + 0.12)
    assert.ok(net.contact(q.x, q.z, 0.25, 0))
  }
  walk(dentist, [
    [-39.8, 26.8],
    [-39.8, 20.38],
    [-39.8, 12.11],
    [-35.5, 5.7],
    [-6.27, 5.7],
    [-6.27, 0.79],
  ])
  walk(
    dentist,
    [
      [-35.34, 42],
      [-35, 26],
      [-35, 6],
      [-6.27, 6],
      [-6.27, 2.28],
    ],
    1.15,
  )
})
test('The clinic planters sit on local grade and generated trees leave the passage clear', () => {
  const p = shopRow.world(14, -3),
    q = shopRow.world(-44, 1),
    boxes = [],
    trees = [
      [p.x, p.z, 8, 1],
      [q.x, q.z, 9, 1],
    ]
  abovyanFurniture(boxes, trees, () => true)
  assert.ok(!trees.some(([x, z]) => x === p.x && z === p.z))
  assert.ok(trees.some(([x, z]) => x === q.x && z === q.z))
  const planters = boxes.filter((b) => b[7] === 0x3f4343)
  assert.equal(planters.length, 3)
  for (const [, y, , , h] of planters) assert.ok(Math.abs(y - h / 2) < 0.04)
})
