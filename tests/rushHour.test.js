import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south, pins, distance } from '../src/streets.js'
import { lamp, lanes, followGap, stopDistance } from '../src/junctions.js'
import { roofSpace } from '../src/roofscape.js'
import { teryanHomes } from '../src/teryanHomes.js'
import { koghHouse, koghFace } from '../src/koghHomes.js'
import { checkFront } from './checkFront.js'

const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const { arms } = map.signals
const approach = arms.find(
  (a) =>
    a.edge.street.en === 'Abovyan Street' && distance(a.node, { x: east + 205.6, z: south + 282.1 }) < 0.4,
)
test('Mapped signals coordinate opposing flows, have a clearance interval and respect one-way streets', () => {
  assert.ok(new Set(arms.map((q) => q.group)).size > 100)
  for (const a of arms) {
    assert.ok(!a.edge.street.one || a.dir === 1)
    const offsets = lanes(a.edge.street, a.dir)
    assert.ok(offsets.length > 0)
    for (const [i, offset] of offsets.entries()) {
      assert.ok(Math.abs(offset) < a.edge.street.w / 2)
      if (i) assert.ok(Math.abs(offsets[i - 1] - offset) >= 2.64)
    }
  }
  const cross = arms.filter((a) => a.node === approach.node && a !== approach)
  assert.equal(cross.length, 2)
  let clearance = false
  for (let j = 0; j < 240; j++) {
    const i = j / 10
    assert.equal(lamp(cross[0], i), lamp(cross[1], i))
    if (lamp(approach, i) !== 2) assert.equal(lamp(cross[0], i), 2)
    else if (lamp(cross[0], i) === 2) clearance = true
  }
  assert.ok(clearance)
})
test('A queue on Abovyan brakes at red, keeps bumper clearance and empties on green', () => {
  const { x, z, dx, dz } = approach
  const at = (d) => ({ x: x - dx * (d + 2.5), z: z - dz * (d + 2.5) })
  const limit = (d, t, s) => stopDistance([approach], t, at(d), dx, dz, s)
  assert.equal(lamp(approach, 0), 2)
  assert.equal(limit(-1, 0, 6), Infinity)
  assert.equal(limit(5, 8, 6), Infinity)
  assert.equal(stopDistance([approach], 0, at(5), -dx, -dz, 3), Infinity)
  const cars = [8, 15, 22].map((d) => ({ d, speed: 5 }))
  for (let j = 0; j < 14 * 24; j++) {
    for (const [i, c] of cars.entries()) {
      let room = limit(c.d, j / 24, c.speed)
      if (i) room = Math.min(room, c.d - cars[i - 1].d - 5.85)
      c.speed = followGap(c.speed, 8, room, 1 / 24).rolling
      c.d -= c.speed / 24
      if (i) assert.ok(c.d - cars[i - 1].d > 5.8)
      if (j < 144) assert.ok(c.d >= -0.001)
    }
    if (j === 143) {
      assert.ok(cars[0].d < 0.1)
      assert.ok(cars.every((q) => !q.speed))
    }
  }
  assert.ok(cars.every((q) => q.d < -10))
})
test('Apartment fronts use mapped Teryan walls and floors, and the hotel has a walkable approach', () => {
  for (const [id, row] of teryanHomes) {
    const blocks = map.blocks.filter((b) => b.id === id)
    assert.ok(blocks.length)
    for (const b of blocks) {
      const design = koghHouse(id, b.profile, b.h, row)
      if (b.profile.floors) assert.equal(design.floors, b.profile.floors)
      checkFront(b, (_, primary, w) => koghFace(design, primary, w))
    }
  }
  const hotel = pins.find((p) => p.id === 533016568)
  assert.ok(hotel)
  assert.equal(map.nearest(hotel.x, hotel.z).edge.street.en, 'Teryan Street')
  assert.ok(!map.contact(hotel.x, hotel.z, 0.55))
})
test('The rooftop attachment stays inside a triangle of an L-shaped block', () => {
  const pts = [
    [0, 0],
    [16, 0],
    [16, 6],
    [6, 6],
    [6, 14],
    [0, 14],
  ].map(([x, z]) => ({ x, z }))
  const q = roofSpace(pts, [
    [0, 1, 3],
    [1, 2, 3],
    [0, 3, 5],
    [3, 4, 5],
  ])
  assert.ok(q.r >= 1.15 && (q.x + q.r <= 6 || q.z + q.r <= 6))
})
test('Swan Lake ships a compressed casting with authored vertex shading, close and light', () => {
  const bytes = readFileSync(new URL('../public/models/babajanyan.glb', import.meta.url))
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
  assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'))
  const count = (name) => doc.accessors[doc.meshes.find((m) => m.name === name).primitives[0].indices].count / 3
  assert.ok(count('figure-near') > 45000 && count('figure-near') + count('stone-near') <= 60000)
  assert.ok(count('figure-far') + count('stone-far') < 7000)
  for (const mesh of doc.meshes) assert.ok(doc.accessors[mesh.primitives[0].attributes.COLOR_0])
})
