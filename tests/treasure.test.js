import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync, statSync } from 'node:fs'
import {
  frames,
  stall,
  nearCamera,
  align,
  gap,
  bearing,
  nextBend,
  printable,
  density,
  bounty,
  deal,
} from '../src/treasurePlan.js'
import { atMarketGate, clearOfGate, gateRoom } from '../src/marketCrossing.js'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { market } from '../src/vernissagePlan.js'
import { stones, inStonePark } from '../src/khachkarPlan.js'
import { lower } from '../src/metroCourt.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('The three prints follow the same walk as the player, including the underground descent', () => {
  let y = 0,
    p = stall
  assert.ok(nearCamera(p))
  for (const f of frames) {
    assert.ok(gap(p, f.route[0]) < 0.02)
    assert.ok(statSync(new URL('../public/textures/roll-' + f.file + '.jpg', import.meta.url)).size > 10000)
    for (let i = 1; i < f.route.length; i++) {
      const a = f.route[i - 1],
        b = f.route[i],
        n = Math.ceil(gap(a, b) / 0.148)
      assert.ok(Number.isFinite(bearing(a, b)))
      assert.ok(gap(nextBend(f.route, a).point, b) < 0.02)
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          z = a.z + ((b.z - a.z) * j) / n
        const height = ground(x, z, y)
        assert.ok(Math.abs(height - y) < 0.38)
        y = height
        assert.ok(
          !net.contact(x, z, 0.43, y) && !net.solid(x, z, y),
          f.title + JSON.stringify(market.local(x, z)),
        )
      }
    }
    assert.equal(y, f.y)
    p = f
  }
  assert.equal(y, lower)
})
test('Prints need a matching view and level, including angles around the wrap', () => {
  for (const f of frames) {
    assert.ok(align(f, f, f.yaw + 2 * Math.PI, f.pitch).sharp)
    assert.ok(align(f, f, f.yaw + 0.15, f.pitch).match)
    assert.ok(!align(f, f, f.yaw + 0.15, f.pitch).sharp)
    assert.ok(!align(f, f, f.yaw + 0.22, f.pitch).match)
    assert.ok(!align(f, f, f.yaw, f.pitch + 0.17).match)
    assert.ok(!align(f, stall, f.yaw, f.pitch).match)
  }
  const f = frames[2]
  assert.ok(!align(f, { ...f, y: 0 }, f.yaw, f.pitch).match)
})
test('Crossing stays open through a stationary queue, cars clear the near lane and yield', () => {
  const gate = market.world(-4, -2.046),
    approach = market.world(6, 0.95)
  assert.ok(Math.abs(atMarketGate(gate).along) < 0.02)
  assert.ok(!clearOfGate(gate))
  assert.ok(clearOfGate(approach))
  assert.ok(gateRoom(approach, null, 13) < 6)
  assert.ok(gateRoom(approach, gate, 90) < 6)
  assert.equal(gateRoom(approach, null, 90), 90)
  assert.equal(gateRoom(gate, gate, 11), 11)
  assert.equal(gateRoom(stall, gate, 21), 21)
})
test('The carved slabs stand in the park outside the central passage', () => {
  assert.equal(stones.length, 13)
  for (let s of stones) {
    const p = market.world(s.x, s.z)
    assert.ok(inStonePark(p.x, p.z) && net.solid(p.x, p.z))
  }
})
test('Camera prices, a loan on an empty wallet, repeatable development and exact frame bonuses', () => {
  assert.equal(deal('accept', 1800, 2500).price, 1800)
  assert.equal(deal('bid', 1800, 2200).offer, 1350)
  assert.equal(deal('inspect', 1800, 2200).offer, 1100)
  assert.equal(deal('bid', 1100, 2200).price, 850)
  assert.ok(deal('accept', 1800, 500).loan)
  assert.equal(deal('accept', 1800, 500).price, 0)
  assert.equal(deal('accept', 1800, 950).price, undefined)
  assert.equal(bounty([{ sharp: true }, { sharp: false }, { sharp: true }], false), 3100)
  assert.equal(bounty([{}, {}, {}], true), 850)
  for (let i = 0; i < 4; i++) {
    const t = (i * 2 * Math.PI) / 2.63
    assert.equal(printable(density(t)), false)
    assert.equal(printable(density(t + 0.76)), true)
    assert.equal(printable(density(t + 1.2)), false)
  }
})
