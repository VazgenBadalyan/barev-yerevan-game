import test from 'node:test'
import assert from 'node:assert/strict'
import { groundStride } from '../src/groundStride.js'
import { pavement } from '../src/pavement.js'

function cycle(player, speed, depth, skirt = false, hz = 120) {
  const step = groundStride(player, .096, 0, skirt)
  const [hip, shin, shoe] = Array.from({ length: 3 }, () => ({ rotation: { x: 0 } }))
  const out = []
  for (let j = 0; j < hz * 2; j++) {
    const t = step.advance(1 / hz, speed, depth)
    const yaw = -.088 * Math.cos(2 * Math.PI * t)
    step.pose(0, hip, shin, shoe, yaw, 1)
    const a = hip.rotation.x, b = a + shin.rotation.x, pitch = b + shoe.rotation.x
    const z = player
      ? -.404 * Math.sin(a) + .009 * Math.cos(a) - .367 * Math.sin(b) - .025 * Math.cos(b)
      : -.412 * Math.sin(a) + .006 * Math.cos(a) - .365 * Math.sin(b) - .016 * Math.cos(b)
    const y = player
      ? .404 * Math.cos(a) + .009 * Math.sin(a) + .367 * Math.cos(b) - .025 * Math.sin(b)
      : .412 * Math.cos(a) + .006 * Math.sin(a) + .365 * Math.cos(b) - .016 * Math.sin(b)
    const sole = step.height() - (player ? .079 : .073) - y -
      .096 * Math.cos(pitch) - (pitch < 0 ? -.067 : player ? .239 : .215) * Math.sin(pitch)
    const foot = z * Math.cos(yaw) - .099 * Math.sin(yaw)
    out.push({ t, sole, foot, pitch, thigh: a, knee: shin.rotation.x, world: speed * j / hz + depth * foot })
  }
  return out
}

test('mid-stance sole stays on the same patch of pavement at walking and running speeds', () => {
  for (const [player, speed, depth] of [
    [false, -1.34, 1.07], [false, -.8, .86], [false, .8, .86], [false, 1.25, 1.06], [false, 1.63, .97], [false, 3.6, .93],
    [true, 2.13, .969], [true, 3.86, .969], [true, 7.5, .969], [true, 10.8, .969],
  ]) {
    const frames = cycle(player, speed, depth)
    let checks = 0
    for (const [i, f] of frames.entries()) {
      assert.ok(f.sole > -.0001 && f.sole < .45)
      assert.ok(f.knee >= 0 && f.knee < 2.65)
      if (i && Math.abs(f.pitch) < .0001 && Math.abs(frames[i-1].pitch) < .0001) {
        assert.ok(Math.abs(f.world - frames[i-1].world) < .001)
        assert.ok(Math.abs(f.sole) < .001)
        checks++
      }
    }
    assert.ok(checks > 8)
    assert.ok(frames.some(f => f.sole > .04))
  }
})

test('nearby residents straighten the supporting knee and clear the paving without marching', () => {
  for (const hz of [20, 30, 60, 120]) {
    for (const [speed, depth, skirt] of [[.8, .86], [1.25, .93], [1.45, 1.02], [1.1, .91, true]]) {
      const frames = cycle(false, speed, depth, skirt, hz)
      const knees = frames.map(f => f.knee)
      assert.ok(Math.min(...knees) < .26)
      assert.ok(Math.max(...knees) < .94)
      assert.ok(Math.max(...frames.map(f => f.sole)) < .055)
      assert.ok(frames.some(f => f.sole > .035))
      for (let i = 1; i < frames.length; i++)
        assert.ok(Math.abs(knees[i] - knees[i-1]) * hz < 7)
    }
  }
})

test('stopping mid-step settles both legs smoothly without advancing or losing the phase', () => {
  for (const hz of [20, 30, 60, 120]) {
    for (const phase of [0, .23, .5, .72, .91]) {
      const step = groundStride(false, .096, phase)
      const legs = Array.from({ length: 2 }, () =>
        Array.from({ length: 3 }, () => ({ rotation: { x: 0 } })))
      function frame(speed) {
        const t = step.advance(1 / hz, speed, .93)
        legs.forEach((leg, side) => step.pose(side, ...leg, 0, 1))
        return t
      }
      const t = frame(1.25)
      const knees = () => legs.map(leg => leg[1].rotation.x)
      for (let i = 0; i < hz / 4; i++) {
        const previous = knees()
        assert.equal(frame(0), t)
        knees().forEach((k, j) => assert.ok(k <= previous[j] && (previous[j] - k) * hz < 6))
      }
      assert.ok(legs.flat().every(joint => Math.abs(joint.rotation.x) < 1e-8))
      assert.ok(Math.abs(step.height() - .946) < 1e-8)
      assert.notEqual(frame(1.25), t)
      assert.ok(knees().every(k => k * hz < 6))
    }
  }
})

test('the everyday hero stride stays low, with a separate sprint recovery', () => {
  for (const hz of [20, 30, 60, 120]) {
    const jog = cycle(true, 3.86, .969, false, hz)
    const sprint = cycle(true, 7.5, .969, false, hz)
    const peak = (frames, key) => Math.max(...frames.map(f => f[key]))
    // Limit swing speed in radians per second so a dropped frame
    // doesn't produce a straight-knee snap on the next footfall.
    const span = Math.max(1, Math.round(hz / 30))
    for (const [frames, maxRate] of [[jog, 12], [sprint, 19]]) {
      for (let i = span; i < frames.length; i++)
        assert.ok(Math.abs(frames[i].knee - frames[i-span].knee) * hz / span < maxRate)
    }
    assert.ok(peak(jog, 'sole') < .11)
    assert.ok(peak(jog, 'knee') < 1.52)
    assert.ok(jog.every(f => f.thigh > -.87))
    assert.ok(peak(sprint, 'sole') > peak(jog, 'sole') + .045)
    assert.ok(peak(sprint, 'sole') < .21)
    assert.ok(peak(sprint, 'knee') < 2.05)
    assert.ok(sprint.every(f => f.thigh > -1.1))
  }
})

test('shorter steps for a long hem, same step phase across different frame rates', () => {
  const reach = skirt => Math.max(...cycle(false, 1.25, .91, skirt).map(f => f.foot))
  assert.ok(reach(true) + .05 < reach(false))
  for (const speed of [1.25, 2.13, 3.86, 7.5]) {
    const steps = [24, 60, 120].map(hz => cycle(true, speed, .969, false, hz).at(-1).foot)
    assert.ok(Math.max(...steps) - Math.min(...steps) < 1e-8)
  }
})

const point = (x, z, y = 0) => ({ x, y, z })
const far = point(50, 50)
const walker = (x, z) => ({ body: { pos: point(x, z) } })
const level = () => 0

test('walkers on the same line pass on opposite sides and get back on course', () => {
  for (const hz of [15, 30, 60]) {
    const path = pavement(), a = walker(0, -4), b = walker(0, 4)
    const p = a.body.pos, q = b.body.pos
    path.near.push(a, b)
    for (let j = 0; j < 6 * hz; j++) {
      path.walk(a, far, 1 / hz, point(0, 4), 1.35, level)
      path.walk(b, far, 1 / hz, point(0, -4), 1.35, level)
      assert.ok(Math.hypot(p.x - q.x, p.z - q.z) >= .64)
    }
    assert.ok(p.z > 3.5 && q.z < -3.5)
    assert.ok(Math.abs(p.x) < .1 && Math.abs(q.x) < .1)
  }
})

test('walkers go around the player, give customers space and ignore the metro floor below', () => {
  const path = pavement(), guest = walker(0, 4), a = walker(0, -4), player = point(0, 0)
  const p = a.body.pos, q = guest.body.pos
  path.near.push(a, guest)
  for (let j = 0; j < 320; j++) {
    path.walk(a, player, 1/30, point(0, 8), 1.2, level)
    assert.ok(Math.hypot(p.x, p.z) >= .76)
    assert.ok(Math.hypot(p.x - q.x, p.z - q.z) >= .64)
  }
  assert.ok(p.z > 7.8)
  const upstairs = walker(0, 3)
  path.walk(upstairs, point(0, 3.7, -5.76), .04, point(0, 6), 1, level)
  assert.ok(upstairs.body.pos.x !== 0)
  path.near.length = 0
  const alone = walker(0, 3)
  path.walk(alone, point(0, 3.7, -5.76), .04, point(0, 6), 1, level)
  assert.equal(alone.body.pos.x, 0)
})

test('walkers stop short of a blocked lane, then resume when it clears', () => {
  const path = pavement(), a = walker(0, -2), p = a.body.pos
  for (let i = 0; i < 120; i++)
    path.walk(a, far, 1/30, point(0, 3), 1.5, (_x, z) => z < 0 ? 0 : undefined)
  assert.ok(p.z < 0 && p.z > -.6)
  for (let i = 0; i < 60; i++) path.walk(a, far, 1/30, point(0, 3), 1.5, level)
  assert.ok(p.z > 2)
})
