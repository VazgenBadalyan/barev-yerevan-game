import { approachFront } from '../src/stationFronts.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { metroFloor } from '../src/metroCourt.js'
import { journey, seconds, stations, platformAt, metroVisits, lobbyCamera } from '../src/metroPlan.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('All three Metro walk destinations land at accessible doors on the right floor', () => {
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
function finish(j, phase) {
  assert.equal(j.state.phase, phase)
  j.step(seconds[phase] + 0.001)
}
function board(origin, destination) {
  const j = journey(origin)
  finish(j, 'arrive')
  finish(j, 'open')
  j.select(origin)
  assert.equal(j.state.phase, 'choose')
  j.select(destination)
  finish(j, 'board')
  finish(j, 'close')
  return j
}
test('Both directions stop at Yeritasardakan before reaching the other end', () => {
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 3; b++) {
      if (a === b) continue
      const j = board(a, b)
      if (Math.abs(a - b) > 1) {
        assert.equal(j.state.next, 1)
        finish(j, 'travel')
        finish(j, 'open')
        assert.equal(j.state.from, 1)
        finish(j, 'stop')
        finish(j, 'close')
      }
      assert.equal(j.state.next, b)
      finish(j, 'travel')
      finish(j, 'open')
      assert.equal(j.state.phase, 'exit')
      j.press()
      finish(j, 'alight')
      assert.equal(j.state.phase, 'outside')
      assert.equal(j.state.from, b)
    }
})
test('Board early, skip only one leg and alight during the intermediate dwell', () => {
  const j = journey(2)
  j.select(0)
  finish(j, 'arrive')
  finish(j, 'open')
  finish(j, 'board')
  finish(j, 'close')
  j.press()
  j.step(0.01)
  finish(j, 'open')
  assert.equal(j.state.phase, 'stop')
  j.press()
  finish(j, 'alight')
  assert.equal(j.state.from, 1)
  assert.equal(j.state.phase, 'outside')
})
test('Leaving before boarding stays at the entrance and leaving in transit waits for a platform', () => {
  const j = journey(1)
  j.cancel()
  assert.equal(j.state.phase, 'outside')
  assert.equal(j.state.from, 1)
  const k = board(0, 2)
  k.cancel()
  finish(k, 'travel')
  finish(k, 'open')
  assert.equal(k.state.phase, 'exit')
  assert.equal(k.state.from, 1)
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

test('Street exits keep the chase camera clear of all three glazed lobbies', () => {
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
