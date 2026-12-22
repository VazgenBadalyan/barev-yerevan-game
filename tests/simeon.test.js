import { ground, tyreSurface } from '../src/terrain.js'
import { simeon } from '../src/simeon.js'
import { simeonStair, kondTread } from '../src/kondSteps.js'
import { studyFace } from '../src/yardFronts.js'
import { sideStudy } from '../src/passageSides.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Simeon Yerevantsi and the Rustaveli turn fronts have finite surfaces and follow local grades', () => {
  const ids = new Set()
  const counts = new Map()
  let faces = 0
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = simeon(b, k)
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

  assert.equal(ids.size, 78)
  assert.equal(faces, 152)
  assert.equal(counts.size, ids.size)
  for (const [id, quads] of counts) assert.ok(quads < 3600, id + ' has ' + quads / 2 + ' quads')
})
test('The Paronyan stair follows the mapped footway and wheels bridge each joint', () => {
  const a = simeonStair
  const { x, z, nx, nz, run, treads, length } = a
  assert.ok(Math.abs(x - east + 1335.3) < 0.001 && Math.abs(z - south - 316.4) < 0.001)
  assert.ok(
    Math.abs(x + nx * length - east + 1328.9) < 0.001 && Math.abs(z + nz * length - south - 317.3) < 0.001,
  )
  assert.equal(treads.length, 10)
  for (const off of [-0.53, 0, 0.53]) {
    let last = null
    for (let i = -2; i <= 102; i++) {
      const u = (length * (i + 0.5)) / 100,
        px = x + nx * u - nz * off,
        pz = z + nz * u + nx * off
      const step = kondTread(px, pz)
      const y = ground(px, pz)
      const w = {}
      tyreSurface(px, pz, w, y)
      assert.ok(!streets.contact(px, pz, 0.4, y) && !streets.solid(px, pz, y))
      if (u >= 0 && u < length) {
        assert.equal(step, treads[Math.floor(u / run)])
        assert.equal(y, step)
      } else assert.equal(step, -Infinity)
      assert.ok(Math.abs(w.floor - y) < 0.122)
      assert.ok(Number.isFinite(w.grade) && Number.isFinite(w.gradeX))
      if (last) {
        assert.ok(Math.abs(w.floor - last.wheel) < 0.13)
        assert.ok(Math.abs(y - last.y) < 0.197)
      }
      last = { y, wheel: w.floor }
    }
  }
  assert.equal(kondTread(x + 3 * nx - 1.37 * nz, z + 3 * nz + 1.37 * nx), -Infinity)
})
