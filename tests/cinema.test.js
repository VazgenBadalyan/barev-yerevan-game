import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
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

import {
  movieNight,
  atCinema,
  layout,
  aisle,
  lobbyOpen,
  ticketDesk,
  wing,
  seat,
  shot,
  floorAt,
  reels,
  seconds,
} from '../src/cinemaPlan.js'
import { palace, findStar } from '../src/aznavourPlan.js'

test('The cinema entrance is walkable from the Cascade route and separate from the stars', () => {
  const q = movieNight
  const drop = net.nearest(q.curb.x, q.curb.z, false)
  assert.ok(net.route(pins[2], drop).length && net.route(drop, pins[2]).length)
  clear([drop, ...q.walk], q.name)
  assert.equal(atCinema(q.lookout), false)
  assert.equal(atCinema(q.walk.at(-1)), true)
  assert.ok(!findStar(q.lookout))
  assert.ok(!atCinema(palace.world(12, 2)))
  assert.ok(!atCinema(palace.world(0, -2)))
})
test('Clear paths to the counter and both wings, side aisles, unique seats, stepped floors', () => {
  assert.ok(ticketDesk(0, -2.31))
  for (let z = 5.617; z >= -2.4; z -= 0.1) assert.ok(lobbyOpen(0, z))
  assert.ok(!lobbyOpen(0, -5.89))
  for (let i of [0, 1]) {
    const a = layout(i),
      positions = new Set(),
      x = (i === 0 ? -1 : 1) * (8.6 - 1.146)
    for (let u = 0; u <= 8.6; u += 0.11) assert.ok(lobbyOpen(u * Math.sign(x), 0))
    for (let z = 0; z >= -5; z -= 0.1) assert.ok(lobbyOpen(x, z))
    assert.equal(wing(x, -5), i)
    assert.ok(!lobbyOpen(Math.sign(x) * 8.6, -3.15))
    for (let z = -2; z < a.back + 1.2; z += 0.1) assert.ok(aisle(a, a.side, z) && aisle(a, -a.side, z))
    for (let tier = 0; tier < 2; tier++)
      for (let r = 0; r < (tier ? 4 : a.rows); r++)
        for (let j = 0; j < (tier ? a.balcony : a.seats); j++) {
          const p = seat(i, tier, r, j)
          assert.ok(Math.abs(p.x) < a.half)
          if (tier) assert.ok(p.y > a.level + 2.8)
          else {
            assert.equal(floorAt(a, p.z), p.y)
            assert.equal(aisle(a, p.x, p.z), false)
          }
          positions.add([p.x, p.y, p.z].join('/'))
        }
    assert.equal(positions.size, a.total)
    assert.equal(a.total, [470, 354][i])
  }
})
test('Both films keep the camera clear of the ground, walls and street objects at 20 samples a second', () => {
  for (let [i, reel] of reels.entries())
    for (let j = 0; j < reel.length; j++) {
      for (let k = 0; k < seconds * 20; k++) {
        const t = j * seconds + k / 20,
          {
            point: [x, y, z],
            focus,
            name,
            fade,
          } = shot(i, t)
        assert.equal(name, reel[j][0])
        assert.ok(fade >= 0 && fade <= 1 && focus.every(Number.isFinite))
        assert.ok(
          y - ground(x, z) > 0.5 && !net.solid(x, z, y) && !net.contact(x, z, 0.16, y),
          name + ' ' + t,
        )
      }
    }
})
