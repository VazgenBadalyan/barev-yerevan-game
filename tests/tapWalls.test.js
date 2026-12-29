import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { carWalls } from '../src/carWalls.js'
import { taps } from '../src/invitations.js'
import { fountainAt, wallsOf } from '../src/pulpulakPlaces.js'
import { makeNetwork } from '../src/streets.js'

const none = (n) => Array.from({ length: n }, () => [])
const wall = carWalls({ boxes: none(7), posts: none(4) }),
  stones = taps.map(fountainAt).filter(Boolean)
wall.bring('springs', stones.flatMap(wallsOf))

test('A car stops at every pulpulak, whatever its shape and however it is turned', () => {
  assert.ok(stones.length > 400)
  for (const { x, z, y, half, C, S } of stones)
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const at = (far) => wall(x + (u * C + v * S) * far, z + (v * C - u * S) * far, 0.93, y)
      assert.ok(at(0.9), 'into it at ' + x + ' ' + z)
      assert.equal(at((u ? half[0] : half[1]) + 0.95), null, 'beside it at ' + x + ' ' + z)
    }
})

test('No pulpulak closes the lane of a named street', () => {
  const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  for (const f of stones) for (const { x, z, w, d, c, s } of wallsOf(f)) for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const a = x + i * w * c - j * d * s, b = z + i * w * s + j * d * c
    for (const e of net.near(a, b)) {
      if (!e.street.en || e.street.w < 5) continue
      const t = Math.min(e.length, Math.max(0, (a - e.a.x) * e.nx + (b - e.a.z) * e.nz))
      const off = Math.hypot(a - e.a.x - e.nx * t, b - e.a.z - e.nz * t)
      assert.ok(off > 1.8, e.street.en + ' ' + x + ' ' + z + ': ' + off.toFixed(2))
    }
  }
})
