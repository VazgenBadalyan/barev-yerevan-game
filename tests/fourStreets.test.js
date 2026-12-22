import { centralWalks } from '../src/centralWalks.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { centralExtension } from '../src/centralFronts.js'
import { centralFront } from '../src/fourStreets.js'
import { saryanStair, runs } from '../src/saryanPlan.js'
import { studyFace } from '../src/yardFronts.js'
import { sideStudy } from '../src/passageSides.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, abovyan, tumanyan, moskovyan } from '../src/streets.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Seven central streets’ façades have finite surfaces and follow local grades', () => {
  const ids = new Set()
  const counts = new Map()
  let faces = 0
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = centralFront(b, k) || centralExtension(b, k)
      if (!draw) continue
      assert.ok(!civicIds.has(b.id), 'Civic renderer would hide wall ' + b.id)
      assert.ok(!b.passageWalls?.has(k) && !sideStudy(b, k))
      assert.equal(studyFace(b, k), draw)
      assert.ok(b.pts[(k + 1) % b.pts.length])
      faces++
      ids.add(b.id)
      const d = b.pts[(k + 1) % b.pts.length]
      const w = Math.hypot(p.x - d.x, p.z - d.z)
      const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
      const grade = (x) =>
        elevation((p.x + d.x) / 2 + (x * (d.x - p.x)) / w, (p.z + d.z) / 2 + (x * (d.z - p.z)) / w) - base
      const wall = {
        panel(x, lo, hi, z, width, color, kind) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok(
            hi > lo && width > 0 && [x, lo, hi, z, width, color, kind].every(Number.isFinite),
            [b.id, k, x, lo, hi, z, width].join(','),
          )
        },
        quad(points, kind, color) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok([...points.flat(), kind, color].every(Number.isFinite))
        },
      }
      draw(b, k, wall, w, b.h, grade, () => false)
      draw(b, k, wall, w, b.h, grade, () => true)
    }

  assert.equal(ids.size, 112)
  assert.ok(ids.has(801961275) && ids.has(662434121))
  assert.equal(counts.size, ids.size)
  assert.ok(faces >= 220)
  for (const [id, quads] of counts) assert.ok(quads < 18000, id + ' has ' + quads / 2 + ' quads')
})
test('The two sides of the Saryan stair connect both ends at grade with rail collision and rolling contact', () => {
  const a = saryanStair
  for (const x of [-1.57, 1.57]) {
    let prev = 0,
      up = 0,
      down = 0
    for (let z = 7; z >= -23; z -= 0.059) {
      const p = a.world(x, z),
        y = ground(p.x, p.z),
        wheel = {}
      tyreSurface(p.x, p.z, wheel, y)
      assert.ok(!streets.solid(p.x, p.z, y) && !streets.contact(p.x, p.z, 0.48, y))
      assert.ok(Math.abs(y - prev) < 0.157 && Math.abs(wheel.floor - y) < 0.164)
      if (y > prev + 0.1) up++
      if (y < prev - 0.1) down++
      prev = y
    }
    assert.deepEqual([up, down, prev], [24, 24, 0])
  }
  for (const [x, z] of [
    [0, 2],
    [3.01, -6],
    [-3.01, -15],
  ]) {
    const p = a.world(x, z)
    assert.ok(streets.solid(p.x, p.z, ground(p.x, p.z)))
  }
  const gate = streets.blocks.find((b) => b.id === 1515355733).profile.gate
  const x = gate.x + gate.nx * 1.09,
    z = gate.z + gate.nz * 1.09
  assert.ok(!streets.contact(x, z, 0.44, ground(x, z)))
  assert.equal(runs.length, 7)
})

test('The walkers stay clear of doors, walls and traffic along the priority streets', () => {
  for (const { a, b, name } of centralWalks(streets.blocks)) {
    for (let i = 0; i <= 120; i++) {
      const x = a.x + ((b.x - a.x) * i) / 120,
        z = a.z + ((b.z - a.z) * i) / 120,
        y = ground(x, z)
      const road = streets.nearest(x, z, false, y)
      assert.ok(!streets.solid(x, z, y) && !streets.contact(x, z, 0.46, y), name + ' at ' + i)
      assert.ok(road.d - road.edge.street.w / 2 > 0.47, name + ' at road ' + i)
    }
  }
})

test('All five new stops face their own building from a clear walkable point', () => {
  const ids = [375365229, 821217182, 614287923, 133142441, 1013678619]
  for (const id of ids) {
    const site = [...abovyan, ...tumanyan, ...moskovyan].find((q) => q.id === id && !q.cafe)
    const p = site.walk.at(-1),
      y = ground(p.x, p.z)
    const drop = streets.nearest(p.x, p.z, true)
    assert.ok(streets.route(pins[2], drop).length, site.name)
    assert.ok(!streets.contact(p.x, p.z, 0.68, y) && !streets.solid(p.x, p.z, y), site.name)
    const near = streets.nearest(p.x, p.z)
    assert.ok(near.d > near.edge.street.w / 2 + 1.05, site.name)
    const block = streets.blocks.find((b) => b.id === id)
    let rayHit = false
    for (let k = 0; k < block.pts.length; k++) {
      const a = block.pts[k],
        b = block.pts[(k + 1) % block.pts.length]
      const lateral = (q) => (q.x - p.x) * Math.cos(p.yaw) + (q.z - p.z) * Math.sin(p.yaw)
      if (lateral(a) * lateral(b) > 0) continue
      const t = lateral(a) / (lateral(a) - lateral(b))
      const d =
        (a.x + (b.x - a.x) * t - p.x) * Math.sin(p.yaw) - (a.z + (b.z - a.z) * t - p.z) * Math.cos(p.yaw)
      if (d > 0 && d < 39) rayHit = true
    }
    assert.ok(rayHit, site.name)
  }
})
