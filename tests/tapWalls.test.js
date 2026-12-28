import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { carWalls } from '../src/carWalls.js'
import { taps, tapWall } from '../src/invitations.js'
import { makeNetwork } from '../src/streets.js'

const none = (n) => Array.from({ length: n }, () => [])
const wall = carWalls({ boxes: none(7), posts: none(4) }),
  stones = taps.filter((q) => !q.existing)
wall.bring('springs', stones.map((q) => tapWall(q, 0)))

test('A car stops at every pulpulak of the streets', () => {
  assert.ok(stones.length > 400)
  for (const { x, z } of stones) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    assert.ok(wall(x + a, z + b, 0.93, 0), 'into it at ' + x + ' ' + z)
    assert.equal(wall(x + a * 1.25, z + b * 1.25, 0.93, 0), null, 'beside it at ' + x + ' ' + z)
  }
})

test('No pulpulak closes the lane of a named street', () => {
  const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  for (const { x, z } of stones) for (const e of net.near(x, z)) {
    if (!e.street.en || e.street.w < 5) continue
    const t = Math.min(e.length, Math.max(0, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    const off = Math.hypot(x - e.a.x - e.nx * t, z - e.a.z - e.nz * t)
    assert.ok(off > 1.8, e.street.en + ' ' + x + ' ' + z + ': ' + off.toFixed(2))
  }
})
