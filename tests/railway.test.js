import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import {
  stops,
  track,
  trackLength,
  boreStart,
  boreEnd,
  arrival,
  fromPassage,
  passageLength,
  railTour,
  enterRail,
  advance,
  signals,
  nextBoard,
  byTrain,
} from '../src/railwayPlan.js'
import { kondParcel } from '../tools/surveys/kondHomes.js'
import parcels from '../src/kondLanesData.json' with { type: 'json' }
import { civicIds } from '../src/civicPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}

test('Both pedestrian portals and all three stations have return routes, clear approaches and boarding space', () => {
  assert.equal(railTour.length, 8)
  for (let [i, q] of railTour.entries()) {
    const p = q.lookout,
      a = q.walk[0],
      drop = net.nearest(a.x, a.z, false)
    assert.ok(p.visit && Number.isFinite(p.yaw + p.pitch), q.name)
    assert.ok(net.route(pins[2], drop).length && net.route(drop, pins[2]).length, q.name)
    clear([drop, ...q.walk], q.name)
    const action = enterRail(q.walk.at(-1))
    if (i === 3 || i === 4) assert.equal(action.passage, i - 3)
    else if (i !== 5) assert.equal(action.station, i < 3 ? 0 : i - 5, q.name)
  }
  for (let [i, stop] of stops.entries()) {
    assert.ok(civicIds.has(stop.id))
    const p = stop.platform
    assert.equal(enterRail(p).station, i)
    assert.ok(!byTrain(p.x, p.z, i, 0.45))
    const pt = track(stop.s)
    assert.ok(byTrain(pt.x, pt.z, i, 0.3))
    assert.ok(!net.contact(p.x, p.z, 0.46, 0))
  }
  assert.ok(Math.abs(passageLength - 446) < 1)
  assert.equal(enterRail(arrival[0]).passage, 0)
  assert.equal(enterRail(arrival[1]).passage, 1)
  clear(fromPassage, 'Gorge to station')
  assert.equal(enterRail(fromPassage.at(-1)).station, 0)
})
test('Continuous track has room for the full train, including through the stone tunnel', () => {
  assert.ok(trackLength > 1062 && trackLength < 1063)
  assert.ok(Math.abs(boreEnd - boreStart - 40.82) < 0.1)
  for (let d = 0; d < trackLength; d += 0.31) {
    const a = track(d),
      b = track(d + 0.2)
    assert.ok(Math.abs(distance(a, b) - 0.2) < 0.003)
    assert.ok(Math.abs(distance(track(d, 0.375), track(d, -0.375)) - 0.75) < 0.00001)
    for (let offset of [-1.3, 0, 1.3]) {
      const { x, z } = track(d, offset)
      assert.equal(ground(x, z), 0)
      assert.ok(!net.solid(x, z, 0) && !net.contact(x, z, 0.089, 0), 'obstacle at ' + d)
    }
  }
})
test('Service brakes at the middle and end platforms in either direction', () => {
  for (let direction of [-1, 1])
    for (let boost of [false, true]) {
      const state = { s: stops[1 - direction].s, speed: 0, direction, target: 1 }
      const points = new Set()
      for (let target of [1, 1 + direction]) {
        state.target = target
        let done = false
        for (let i = 0; i < 3000 && !done; i++) {
          done = advance(state, 0.045, boost, i > 147 && i < 262)
          assert.ok(state.speed >= 0 && state.speed <= 19.201)
          if (i === 259) assert.equal(state.speed, 0)
          for (let d of signals(direction)) if (Math.abs(state.s - d) < 1) points.add(d)
        }
        assert.ok(done)
        assert.equal(state.s, stops[target].s)
        assert.equal(state.speed, 0)
      }
      assert.equal(points.size, 3)
    }
})
test('Kond parcels use original polygon edges and keep the recorded entrance when available', () => {
  const seen = new Set()
  for (let [i, [id, h, c]] of data.blocks.entries()) {
    const plan = kondParcel(id, c[0], c[1])
    if (!plan) continue
    const [code, face, area] = plan,
      p = data.profiles[i]
    assert.equal(p[4], -1)
    assert.equal(code.length, c.length / 2)
    assert.ok(/^[0123]+$/.test(code))
    assert.ok(face >= -1 && face < code.length && area >= 0)
    if (p[7] || p[5]) assert.equal(face, p[6])
    else if (face >= 0) assert.notEqual(code[face], '0')
    assert.ok(!seen.has(plan))
    seen.add(plan)
  }
  assert.equal(seen.size, Object.keys(parcels).length)
  assert.equal(seen.size, 988)
})

test('Whistle prompts stay on the current leg and clear when sounded or passed', () => {
  for (let direction of [-1, 1]) {
    const [first] = signals(direction)
    const s = stops[1].s
    const state = { s: first - 6 * direction, direction, target: 1 }
    assert.equal(nextBoard(state, new Set()), first)
    assert.notEqual(nextBoard(state, new Set([first])), first)
    assert.equal(nextBoard({ ...state, s: s - direction * 14 }, new Set()), undefined)
    assert.equal(nextBoard({ ...state, s: first + direction * 15 }, new Set()) === first, false)
  }
})
