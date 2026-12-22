import test from 'node:test'
import assert from 'node:assert/strict'
import { portraitFace, positionInLine, portraitCast, portraitSeconds } from '../src/photoLine.js'
import { avenueCoords } from '../src/northPlan.js'
import { elevation } from '../src/elevation.js'
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }

const at = (t) => portraitCast.map((_, i) => positionInLine(i, t, {}))

test('The red dress leads, then three people get one clear portrait apiece before the line repeats', () => {
  assert.deepEqual(
    portraitCast.map((g) => g.model),
    [2, 5, 7, 6],
  )
  assert.equal(new Set(portraitCast.map((g) => g.face)).size, 4)
  for (let i = 0; i < 5; i++) {
    for (const time of [4.5, 5, 5.15, 5.8]) {
      const line = at(i * portraitSeconds + time)
      const posing = line.filter((person) => person.pose === 1)
      const waiting = line.filter((person) => person.waiting === 1)
      assert.equal(posing.length, 1)
      assert.equal(posing[0], line[i % 4])
      assert.ok(posing[0].x === 0 && posing[0].z === 1.25 && posing[0].speed === 0)
      assert.equal(waiting.length, 3)
      assert.ok(waiting.every((p) => p.x > 1.3 && p.speed === 0))
    }
  }
})

test('The handoff stays between the glass canopy and the planters without crossings, jumps or sudden spins', () => {
  const net = makeNetwork(data)
  const c = Math.cos(0.08),
    s = Math.sin(0.08)
  let previous = at(0)
  for (let frame = 1; frame <= Math.ceil(4 * portraitSeconds * 50) + 1; frame++) {
    const group = at(frame / 50)
    for (const [i, p] of group.entries()) {
      const last = previous[i]
      assert.ok(Math.hypot(p.x - last.x, p.z - last.z) < 0.035)
      assert.ok(Math.abs(Math.sin((p.yaw - last.yaw) / 2)) < 0.09)
      assert.ok(p.speed >= 0 && p.speed < 1.7)
      for (const other of group.slice(i + 1)) assert.ok(Math.hypot(p.x - other.x, p.z - other.z) > 1)
      if (frame % 4) continue
      const x = -6025.69 + c * p.x + s * p.z,
        z = 3346.16 - s * p.x + c * p.z,
        y = elevation(x, z)
      const [across, along] = avenueCoords({ x, z })
      assert.ok(across > 3.3 && across < 8 && along > 346 && along < 352)
      assert.ok(!net.contact(x, z, 0.38, y) && !net.solid(x, z, y))
    }
    previous = group
  }
})

test('Portrait expressions stay bounded and blink after the exposure at any frame rate', () => {
  for (const hz of [20, 30, 60, 120, 144]) {
    const face = { x: 1, z: -0.42, w: 0.25 }
    let closed = 0
    for (let i = 0; i < hz * 6.5; i++) {
      const t = i / hz
      portraitFace(face, t, at(t)[0].pose, Math.min(1, t / 3.9))
      assert.ok(face.w >= 0 && face.w <= 1)
      if (t >= 5 && t <= 5.14) {
        assert.ok(Math.abs(face.w - 0.68) < 1e-6)
        assert.ok(face.x === 0 && face.z === 0)
      }
      if (t > 5.14) closed = Math.max(closed, face.x)
    }
    assert.ok(closed > 0.8)
    const waiting = { x: 0.72, z: -0.32, w: 0.18 }
    portraitFace(waiting, 5, 0, 1)
    assert.deepEqual(waiting, { x: 0.72, z: -0.32, w: 0.18 })
  }
})
