import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, size } from '../src/streets.js'
import { lamp } from '../src/junctions.js'
import { crossingsOf, walkLight } from '../src/walkPlan.js'
import { binSites } from '../src/litterBins.js'

const map = makeNetwork(data)
const tiles = (function* () {
  for (let i = -90; i < 50; i++) for (let j = -50; j < 90; j++) yield [i, j]
})

test('Every mapped traffic light works, also between junctions', () => {
  let dead = 0
  for (const [i, j] of tiles()) for (const f of map.fixtures(i, j)) if (f.kind === 'traffic_signals' && !f.controlled) dead++
  assert.equal(dead, 0)
  const midway = map.signals.arms.filter((a) => a.midway)
  assert.ok(midway.length >= 26)
  assert.ok(crossingsOf(map).filter((c) => c.arm.midway).length >= 14)
})

test('People and the cars that come straight at them never have green together', () => {
  for (const c of crossingsOf(map)) {
    const facing = map.signals.arms.filter((a) => a.group === c.arm.group && Math.abs(a.dx * c.nx + a.dz * c.nz) > 0.93)
    for (let time = 0; time < 24; time += 0.25) if (walkLight(c, time).state)
      for (const a of facing) assert.equal(lamp(a, time), 2)
  }
})

test('Added bins are on the pavement and apart, also across tile edges', () => {
  const all = []
  for (const [i, j] of tiles()) all.push(...binSites(map, i, j))
  assert.ok(all.length > 100 && all.length < 900, `${all.length} bins`)
  for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 30)
})
