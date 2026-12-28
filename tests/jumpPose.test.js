import test from 'node:test'
import assert from 'node:assert/strict'
import { jumpArc, jumpArm, jumpLeg, leapPhase, pull, push, thud } from '../src/jumpPose.js'

// The same integration as the walk in game.js.
function fly({ hz = 60, speed = 0, cycle = 0, from = 0, v = push, after = 0.8 }) {
  const arc = jumpArc(), dt = 1 / hz, frames = []
  let y = from
  arc.step(dt, y, 0, speed, cycle)
  for (let rest = after; rest > 0; ) {
    if (y > 0 || v > 0) {
      y = Math.max(0, y + v * dt - (pull / 2) * dt * dt)
      v -= pull * dt
      if (y === 0) v = 0
    } else rest -= dt
    frames.push({ ...arc.step(dt, y, Math.min(1, y * 2), speed, cycle), y })
  }
  return frames
}

test('the pose travels from takeoff to touchdown at any frame rate', () => {
  for (const hz of [20, 30, 60, 120]) {
    const air = fly({ hz }).filter((f) => f.flying)
    assert.ok(air[0].s > 0.85 && air.at(-1).s < -0.85)
    for (let i = 1; i < air.length; i++) assert.ok(air[i].s <= air[i - 1].s + 1e-6)
  }
})
test('he lands once, bends his knees and stands up again', () => {
  for (const hz of [20, 30, 60, 120]) {
    const frames = fly({ hz, after: 1.6 })
    assert.equal(frames.filter((f) => f.landed).length, 1)
    assert.ok(Math.max(...frames.map((f) => f.sink)) > 0.6)
    assert.ok(frames.filter((f) => f.flying).every((f) => f.sink === 0))
    assert.ok(frames.at(-1).sink < 0.01 && frames.at(-1).weight === 0)
  }
})
test('a jump gets him onto the roof of a saloon', () => {
  const air = fly({ hz: 120, after: 1.4 }).filter((f) => f.flying)
  const top = Math.max(...air.map((f) => f.y))
  assert.ok(top > 1.15 && top < 1.25)
  assert.ok(air.length / 120 < 0.95)
})
test('an ordinary jump is no fall: he only flails on a longer drop, but lands with a thud', () => {
  const fall = Math.max(...fly({}).map((f) => f.fall))
  assert.ok(fall > thud && fall < 1.3 * push)
})
test('standing jumps use both feet, running jumps lead with the free leg', () => {
  assert.equal(fly({ speed: 0 })[0].leap, 0)
  assert.equal(fly({ speed: 7.5 })[0].leap, 1)
  assert.equal(fly({ speed: 7.5, cycle: 0.1 })[0].lead, 1)
  assert.equal(fly({ speed: 7.5, cycle: 0.6 })[0].lead, 0)
})
test('a roof he only just reaches does not throw his body up', () => {
  for (const hz of [30, 60, 120]) {
    const arc = jumpArc(), dt = 1 / hz
    arc.step(dt, 1.1, 1, 3.86, 0)
    arc.step(dt, 1.1, 1, 3.86, 0)
    assert.ok(Math.abs(arc.step(dt, 1.4, 0, 3.86, 0).tuck - 0.3) < 1e-6)
    for (let i = 0; i < hz * 0.4; i++) arc.step(dt, 1.4, 0, 3.86, 0)
    assert.ok(arc.tuck < 0.01)
  }
  assert.ok(fly({}).every((f) => f.tuck === 0))
})
test('a short drop barely bends the knees, and a teleport is not a fall', () => {
  assert.ok(Math.max(...fly({ from: 0.15, v: 0 }).map((f) => f.sink)) < 0.45)
  const arc = jumpArc()
  arc.step(1 / 60, 0, 0, 0, 0)
  arc.step(1 / 60, 0.1, 0.2, 0, 0)
  arc.step(1 / 60, -80, 0, 0, 0)
  assert.ok(arc.fall < 20)
})
test('knees never bend backwards and hands stay outside the jacket', () => {
  for (let s = -1; s <= 1.001; s += 0.05)
    for (const trailing of [false, true]) {
      assert.ok(jumpLeg(s, trailing)[1] > 0)
      const [, out, elbow] = jumpArm(s, trailing)
      assert.ok(out > 0 && elbow < 0)
    }
})
test('a running jump ends exactly where the next step begins', () => {
  assert.equal(leapPhase(-1, 1), 0.5)
  assert.equal(leapPhase(-1, 0), 0)
  for (let s = -0.9; s <= 1; s += 0.1) assert.ok(leapPhase(s, 1) < leapPhase(s - 0.1, 1))
})
