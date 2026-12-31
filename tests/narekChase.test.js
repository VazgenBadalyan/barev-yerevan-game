import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chase, reach, tumble, yard } from '../src/narekPlan.js'
import { makeNetwork, east, south } from '../src/streets.js'
import { towLine } from '../src/towLine.js'
import { lanePlan } from '../src/trafficFlow.js'
import { transitSegments } from '../tools/transit.mjs'
import { transitNear } from '../src/transit.js'
import { cascadeDrop } from '../src/sites.js'

const dt = 1 / 30
const route = JSON.parse(readFileSync(new URL('../src/towRoute.json', import.meta.url)))
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('The chase follows every lane before those streets load', () => {
  const streamed = towLine(route, transitNear(transitSegments(net)), lanePlan([]))
  const original = towLine(route, net.near, lanePlan([]))
  assert.equal(streamed.n, original.n)
  assert.deepEqual(streamed.leg, original.leg)
  for (let s = 0; s < original.n; s++) assert.deepEqual(streamed.at(s), original.at(s))
})

test('the tow truck keeps to real lanes, from the Cascade round the centre', () => {
  const names = new Set()
  let length = 0
  assert.deepEqual(route.path[0], route.path.at(-1))
  for (let i = 1; i < route.path.length; i++) {
    const [a, b] = [route.path[i - 1], route.path[i]].map(([x, z]) => ({ x: east + x, z: south + z }))
    const is = (p, q) => Math.abs(p.x - q.x) < 0.06 && Math.abs(p.z - q.z) < 0.06
    // Never against a one-way street.
    const e = net.near(b.x, b.z).find((e) => (is(e.a, a) && is(e.b, b)) || (!e.street.one && is(e.b, a) && is(e.a, b)))
    assert.ok(e, 'a street on its way was edited near ' + route.path[i])
    names.add(e.street.en)
    length += e.length
  }
  assert.ok(length > yard + 100)
  assert.ok(Math.hypot(east + route.path[0][0] - cascadeDrop.x, south + route.path[0][1] - cascadeDrop.z) < 90)
  for (const name of ['Mesrop Mashtots Avenue', 'Republic Square', 'Nalbandyan Street', 'Sayat-Nova Avenue']) assert.ok(names.has(name), name)
})
test('honking close by wakes him, and only then can the truck be stopped', () => {
  const c = chase()
  assert.equal(c.honk(reach + 1), false)
  // In front of a truck whose driver hears nothing: he waits, but nothing is won.
  for (let i = 0; i < 300; i++) c.step(dt, { ahead: 10, side: 0, speed: 0 })
  assert.equal(c.phase, 'sleep')
  let honks = 0
  while (c.phase === 'sleep' && honks < 200) { for (let i = 0; i < 15; i++) c.step(dt, { ahead: -10, side: 0, speed: c.v }); if (c.honk(10)) honks++ }
  assert.equal(c.phase, 'awake')
  assert.ok(honks > 20 && honks < 60, honks + ' honks')
  for (let i = 0; i < 400 && c.phase === 'awake'; i++) c.step(dt, { ahead: 14, side: 0.5, speed: 1 })
  assert.equal(c.phase, 'saved')
  assert.equal(c.stars, 3)
})
test('it can be lost, or reach the pound, and dents cost stars', () => {
  const far = chase()
  for (let i = 0; i < 400; i++) far.step(dt, { ahead: -200, side: 0, speed: 0 })
  assert.equal(far.phase, 'lost')
  const slow = chase()
  for (let i = 0; i < 30 * 600 && slow.running; i++) slow.step(dt, { ahead: -40, side: 0, speed: 15 })
  assert.equal(slow.phase, 'yard')
  const rough = chase()
  for (let i = 0; i < 6; i++) { rough.hit(true); for (let k = 0; k < 40; k++) rough.step(dt, { ahead: -8, side: 0, speed: 10 }) }
  assert.equal(rough.dents, 6)
})
test('he stops behind what stands in his way, and only pushes slowly past the player', () => {
  const c = chase()
  for (let i = 0; i < 300; i++) c.step(dt, { ahead: -20, side: 0, speed: 15 })
  let room = 40
  for (let i = 0; i < 300; i++) { c.step(dt, { ahead: -20, side: 0, speed: 15, room }); room -= c.v * dt }
  assert.ok(room > -0.3 && c.v < 0.3, room + ' ' + c.v)
  const d = chase()
  for (let i = 0; i < 300; i++) d.step(dt, { ahead: -20, side: 0, speed: 15 })
  let gap = 40
  while (gap > 3.9) { d.step(dt, { ahead: gap, side: 0, speed: 0 }); gap -= d.v * dt }
  assert.ok(d.v < 2.6, 'touched at ' + d.v)
})
test('what falls off comes to rest on the road', () => {
  for (const kind of ['cone', 'tyre']) {
    const o = { kind, r: 0.3, x: 0, y: 1.2, z: 0, vx: 2, vy: 1.6, vz: 6, spin: 0, still: false }
    for (let i = 0; i < 30 * 14 && !o.still; i++) tumble(o, dt, () => 0)
    assert.ok(o.still && Math.abs(o.y - 0.3) < 1e-6, kind)
  }
})

test('somebody who drives ahead of him does not make him stop, before or after Narek wakes', () => {
  for (const awake of [false, true]) {
    const c = chase()
    for (let i = 0; i < 200; i++) c.step(dt, { ahead: -20, side: 0, speed: 15 })
    if (awake) c.phase = 'awake'
    let gap = 12
    for (let i = 0; i < 300; i++) { c.step(dt, { ahead: gap, side: 0, speed: 16 }); gap = Math.min(20, gap + (16 - c.v) * dt) }
    assert.ok(c.v > 13 && c.running, awake + ' ' + c.v)
  }
})

test('fifty metres are the limit, and a hard ram throws Narek off', () => {
  const c = chase()
  for (let i = 0; i < 300; i++) c.step(dt, { ahead: -40, side: 0, speed: 0 })
  assert.ok(c.running && c.v === 0 && c.time === 0, 'he waits until somebody follows him')
  for (let i = 0; i < 90; i++) c.step(dt, { ahead: -40, side: 0, speed: 10 })
  assert.ok(c.v > 5 && c.v < 7, 'and pulls out slowly')
  c.step(dt, { ahead: -20, side: 0, speed: 15 })
  for (let i = 0; i < 30; i++) c.step(dt, { ahead: -55, side: 0, speed: 15 })
  assert.ok(c.running && c.away > 0)
  for (let i = 0; i < 90; i++) c.step(dt, { ahead: -55, side: 0, speed: 15 })
  assert.equal(c.phase, 'lost')
  const d = chase()
  d.hit(true, 3)
  assert.equal(d.phase, 'sleep')
  d.hit(false, 20)
  assert.equal(d.phase, 'sleep')
  d.hit(true, 8)
  assert.equal(d.phase, 'fell')
})
