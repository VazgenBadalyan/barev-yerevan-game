import { approachFront } from '../src/stationFronts.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { metroFloor } from '../src/metroCourt.js'
import { stations, platformAt, metroVisits, lobbyCamera } from '../src/metroPlan.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('All Metro walk destinations land at accessible doors on the right floor', () => {
  const city = streets
  for (const [i, s] of stations.entries()) {
    assert.equal(metroVisits[i].walk.at(-1), s.door)
    const { x, y, z } = s.door
    assert.equal(platformAt(s.door), i)
    assert.equal(platformAt({ x, y: y + 3, z }), -1)
    assert.ok(!city.solid(x, z, y) && !city.contact(x, z, 0.39, y), s.name)
  }
  const { x, y, z } = stations[2].door
  assert.equal(metroFloor(x, z, y), y)
  assert.equal(platformAt({ x, z, y: 0 }), -1)
})
test('The five station street fronts have finite surfaces and follow local grades', () => {
  const ids = new Set()
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = approachFront(b, k)
      if (!draw) continue
      ids.add(b.id)
      const d = b.pts[(k + 1) % b.pts.length]
      const w = Math.hypot(p.x - d.x, p.z - d.z)
      const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
      const grade = (x) =>
        elevation((p.x + d.x) / 2 + (x * (d.x - p.x)) / w, (p.z + d.z) / 2 + (x * (d.z - p.z)) / w) - base
      const wall = {
        panel(x, lo, hi, z, width, color, kind) {
          assert.ok(
            hi > lo && width > 0 && [x, lo, hi, z, width, color, kind].every(Number.isFinite),
            [b.id, k, x, lo, hi, z, width].join(','),
          )
        },
        quad(points, kind, color) {
          assert.ok([...points.flat(), kind, color].every(Number.isFinite))
        },
      }
      draw(b, k, wall, w, b.h, grade, () => false)
      if (b.id === 1077986481) assert.ok(b.h < 4)
    }
  assert.equal(ids.size, 5)
})

test('Street exits keep the chase camera clear of the glazed lobbies', () => {
  for (const [i, { door, exit }] of stations.entries()) {
    assert.equal(platformAt(exit), i)
    assert.ok(!streets.contact(exit.x, exit.z, 0.52, exit.y) && !streets.solid(exit.x, exit.z, exit.y))
    const dx = 4.72 * Math.sin(door.yaw),
      dz = -4.72 * Math.cos(door.yaw)
    assert.equal(lobbyCamera(door, -dx, -dz), 1)
    for (const p of [door, exit]) {
      const boom = lobbyCamera(p, dx, dz)
      assert.ok(boom > 0.5 && boom < 1)
      const x = p.x + dx * boom,
        z = p.z + dz * boom
      assert.ok(!streets.solid(x, z, p.y + 1.87))
      assert.ok(Math.hypot(x - door.x, z - door.z) < 2.63)
    }
  }
})
