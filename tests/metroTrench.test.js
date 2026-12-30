import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { heightOf, riserOf, trench, treadOf } from '../src/metroTrench.js'
import { cutClear, cutDry, cutFloor, cutHoles, cuts, cutsAt, cutStair } from '../src/metroCuts.js'
import { curl, marshalCut } from '../src/metroGateBaghramyanPlan.js'
import { friendshipCut } from '../src/metroGateBarekamutyunPlan.js'
import { metroHouse } from '../src/metroGateYard.js'
import { elevation } from '../src/elevation.js'
import { makeNetwork } from '../src/streets.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('A stair goes down evenly, a covered way counts only from below and leaves the ground closed', () => {
  const stair = { x: 0, z: -5, w: 3, d: 6, down: 'z+', y0: 10, y1: 7, count: 20 }
  const q = trench({ name: 'try', x: 100, z: 200, angle: 0, parts: [stair, { x: 0, z: 1, w: 3, d: 6, y: 7, under: 9.6 }] })
  assert.ok(Math.abs(riserOf(stair) - 0.15) < 1e-9 && Math.abs(treadOf(stair) - 0.3) < 1e-9)
  assert.ok(Math.abs(heightOf(stair, 0, -7.9) - 9.85) < 1e-9)
  assert.ok(Math.abs(heightOf(stair, 0, -2.01) - 7) < 1e-9)
  let last = 10
  for (let z = -7.99; z < -2; z += 0.1) {
    const h = q.floor(100, 200 + z, last)
    assert.ok(h <= last + 1e-9 && last - h < 0.16, `step at ${z}`)
    last = h
  }
  assert.equal(q.floor(100, 201, 7), 7)
  assert.equal(q.floor(100, 201, 10), null)
  assert.equal(q.floor(104, 201, 7), null)
  assert.equal(q.holes.length, 1)
  assert.ok(q.dry(100, 201, 8.5) && !q.dry(100, 201, 11) && !q.dry(100, 195, 8.5))
})

test('Only tiles beside an entrance ask for its hole, the rest of the city keeps its ground', () => {
  assert.equal(new Set(cuts.map((q) => q.name)).size, cuts.length)
  for (const q of cuts) assert.match(q.name, /^\S+$/)
  assert.equal(cutsAt(-5600, 3300, 102), '')
  assert.equal(cutHoles(''), '')
  for (const q of [marshalCut, friendshipCut]) {
    const { x, z } = q.site.origin
    assert.ok(cutsAt(x, z, 10).split(' ').includes(q.name))
    assert.match(cutHoles(q.name), /discard/)
    assert.equal(cutFloor(x + 400, z + 400, 50), null)
  }
})

test('Both ways down to Barekamutyun are free from the pavement to the doors', () => {
  const { site } = friendshipCut
  const line = (points) => {
    let y = null
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1)
      for (let k = 0; k <= n; k++) {
        const p = site.world(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)
        const h = cutFloor(p.x, p.z, y ?? Infinity) ?? elevation(p.x, p.z)
        assert.ok(y === null || Math.abs(h - y) < 0.24, `no jump at ${points[i]}: ${y} to ${h}`)
        y = h
        assert.ok(!streets.contact(p.x, p.z, 0.39, y), `free at ${site.local(p.x, p.z).x.toFixed(1)}, ${site.local(p.x, p.z).z.toFixed(1)}`)
      }
    }
    return y
  }
  const below = line([[-6.9, -26], [-6.9, 0], [6.4, 0]])
  assert.ok(Math.abs(line([[1, 17], [1, 0], [6.4, 0]]) - below) < 0.01)
  const over = site.world(0, 0), y = elevation(over.x, over.z)
  assert.ok(y - below > 4 && !streets.contact(over.x, over.z, 0.39, y), 'the pavement above the room stays free')
  const wall = site.world(-8.75, 0)
  assert.ok(streets.contact(wall.x, wall.z, 0.39, below))
  const stair = site.world(-6.9, -18)
  assert.ok(cutStair(stair.x, stair.z, cutFloor(stair.x, stair.z, Infinity)))
  assert.ok(cutClear(stair.x, stair.z, 0))
})

test('At Marshal Baghramyan the bridge and the way to the doors lie above each other', () => {
  const at = (x, z) => metroHouse.world(x, z), floor = (x, z, y) => { const p = at(x, z); return cutFloor(p.x, p.z, y) }
  assert.ok(floor(0, -4, 28) - floor(0, -4, 24) > 3)
  assert.ok(floor(0, 12, 28) > 26, 'the bridge goes through the house')
  const r = (curl.r0 + curl.r1) / 2
  for (const side of [-1, 1]) {
    let last = floor(side * curl.x, curl.z - r, 27)
    assert.ok(last > 26)
    for (let a = curl.from; a < curl.to; a += 0.02) {
      const h = floor(side * (curl.x + r * Math.cos(a)), curl.z + r * Math.sin(a), last)
      assert.ok(h <= last + 0.01 && last - h < 0.24, `even steps at ${a}`)
      last = h
    }
    const foot = at(side * (curl.x + r * Math.cos(curl.to)), curl.z + r * Math.sin(curl.to))
    assert.ok(Math.abs(last - elevation(foot.x, foot.z)) < 0.24, 'ends on the ground')
  }
  const inside = at(0, 12), yard = at(0, 45), door = at(0, -2)
  assert.ok(cutDry({ ...door, y: 23.2 }) && !cutDry({ ...door, y: 28 }))
  assert.ok(cutDry({ ...inside, y: 28 }) && !cutDry({ ...yard, y: 26 }))
})
