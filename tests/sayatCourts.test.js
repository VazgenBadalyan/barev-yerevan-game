import assert from 'node:assert/strict'
import { test } from 'node:test'
import data from '../public/map/kentron.json' with { type: 'json' }
import { abovyan, sayatNova, makeNetwork, east, south, pins } from '../src/streets.js'
import { garageFront, nurseryFront, yardObstacles, yardTrees } from '../src/sayatYards.js'
import { abovyanBacks, sayatBacks } from '../src/sayatCourts.js'
import { studyFace } from '../src/yardFronts.js'
import { centralWalks } from '../src/centralWalks.js'

const net = makeNetwork(data)
const block = (id) => net.blocks.find((b) => b.id === id)
const gap = (p) => {
  const road = net.nearest(p.x, p.z)
  return road.d - road.edge.street.w / 2
}

test('The lane from Abovyan to Sayat-Nova has eight distinct mapped buildings with the right street-facing walls', () => {
  for (const [id, height, sides] of [
    [32805745, 16.72, [0, 2, 3, 4]],
    [49734481, 21.91, [0, 1, 2, 3]],
    [217810441, 33.3, [0, 1, 3]],
    [217810442, 33.3, [0, 3]],
    [821231707, 6.58, [0, 1, 2, 3, 4, 5]],
    [1106849083, 4.09, [0, 1, 2, 3, 4, 5]],
    [49734483, 17.1, [3, 5]],
    [476146147, 7.3, [4, 6]],
  ]) {
    const b = block(id)
    assert.equal(b.h, height, String(id))
    const walls = b.pts.map((p, k) => abovyanBacks(b, k) || sayatBacks(b, k))
    assert.deepEqual(
      walls.flatMap((face, k) => (face ? [k] : [])),
      sides,
    )
    for (const k of sides) assert.equal(studyFace(b, k), walls[k])
  }
  assert.equal(block(1106849083).profile.estimate, 1)
  assert.equal(block(821231707).profile.downtown.floors, 2)
  const paths = centralWalks(net.blocks)
  for (const id of [32805745, 821231707]) assert.ok(paths.some((p) => p.id === id))
})

test('The two courtyard frames coincide with their host walls and both sides of the gate are solid', () => {
  for (const [id, k, site] of [
    [32805745, 0, garageFront],
    [1106849083, 1, nurseryFront],
  ]) {
    const edge = block(id)
      .pts.slice(k, k + 2)
      .map((p) => site.local(p.x, p.z))
    for (const p of edge) assert.ok(Math.abs(p.z) < 1e-6)
    assert.ok(edge[0].x < 0 && Math.abs(edge[0].x + edge[1].x) < 1e-6)
  }
  for (const [site, items] of yardObstacles) {
    for (const { x, z, w, d, top } of items) {
      const p = site.world(x, z)
      assert.ok(net.solid(p.x, p.z, 0))
      assert.ok(!net.solid(p.x, p.z, top + 0.3))
      const near = site.world(x, z + d + 0.25)
      for (const radius of [0.43, 1.11]) assert.ok(net.contact(near.x, near.z, radius, 0))
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++) assert.ok(gap(site.world(x + (w * i) / 8, z + (d * j) / 8)) > 0.35)
    }
  }
  for (let z = 1; z < 12; z += 0.1) {
    const p = nurseryFront.world(3.23, z)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.68))
  }
  for (const [x, z] of yardTrees) {
    const p = { x: x + east, z: z + south }
    assert.ok(gap(p) > 1.85 && !net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.85))
  }
})

test('All four arrivals route from the centre to the correct side of the building', () => {
  for (const [list, id] of [
    [abovyan, 32805745],
    [abovyan, 49734481],
    [sayatNova, 821231707],
    [sayatNova, 1106849083],
  ]) {
    const stop = list.find((q) => q.id === id)
    const p = stop.walk.at(-1)
    assert.ok(gap(p) > 0.49 && !net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.7), stop.name)
    assert.ok(net.route(pins[2], net.nearest(p.x, p.z, true)).length > 0)
    const points = block(id).pts,
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw)
    const dx = (q) => (q.x - p.x) * c + (q.z - p.z) * s
    const forward = (q) => (q.x - p.x) * s - (q.z - p.z) * c
    assert.ok(
      points.some((a, k) => {
        const b = points[(k + 1) % points.length]
        return studyFace(block(id), k) && dx(a) * dx(b) < 0 && forward(a) > 0 && forward(b) > 0
      }),
      stop.name,
    )
  }
})
