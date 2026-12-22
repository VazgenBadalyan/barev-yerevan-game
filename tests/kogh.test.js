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

import { kogh, school, median, koghHeights, atSchool, koghFloor, terraces } from '../src/koghPlan.js'
import { koghHomes, koghHouse, koghFace, koghFront } from '../src/koghHomes.js'
import { civicIds } from '../src/civicPlan.js'
test('Each named Koghbatsi outline has a dedicated model or its own front and the recorded floors', () => {
  const plots = net.blocks.filter((b) => /Koghba(ts|c)i/.test(b.profile?.en))
  assert.equal(plots.length, 24)
  for (let id of koghHeights.keys()) assert.ok(civicIds.has(id))
  assert.equal(koghHomes.size, 22)
  for (let { id, profile: p, h, pts } of plots) {
    if (koghHeights.has(id)) continue
    const q = koghHouse(id, p, h)
    assert.equal(p.floors, q.floors)
    const w = distance(pts[p.front], pts[(p.front + 1) % pts.length])
    const front = koghFace(q, true, w)
    assert.equal(front.bays, q.rhythm.length, p.number)
    let draws = 0
    const tools = new Proxy(
      {},
      {
        get:
          () =>
          (...args) => {
            draws++
            assert.ok(args.every(Number.isFinite), p.number)
          },
      },
    )
    koghFront({ ...front, grade: () => 0 }, w, h, () => false, tools)
    assert.ok(draws > 0)
    assert.ok(kogh.some((q) => q.id === id))
  }
})
test('Koghbatsi landmarks, hotels and all residential stops have reachable two-way routes and pavement views', () => {
  assert.equal(kogh.length, 30)
  for (const q of kogh) {
    const a = q.lookout,
      // Courtyard routes start on Koghbatsi. The closest road to the
      // last point can be on the wrong side of the Buzand street wall.
      d = net.nearest(q.walk[0].x, q.walk[0].z, false)
    assert.ok(Number.isFinite(a.yaw + a.pitch))
    assert.ok(net.route(pins[2], d).length && net.route(d, pins[2]).length, q.name)
    clear([d, ...q.walk], q.name)
  }
  assert.ok(atSchool(kogh[0].walk.at(-1)) && !atSchool(kogh[0].lookout))
})
test('The rendered stairs meet the school and hotel landings, pillars and planter boxes are solid', () => {
  for (let { f, cx, count, rise, depth, run } of terraces) {
    clear([f.world(cx, depth + 0.45), f.world(cx, 0.575)], 'Stair')
    for (let k = 0; k < count; k++) {
      const { x, z } = f.world(cx, depth - (k + 0.5) * run)
      assert.equal(koghFloor(x, z), (k + 1) * rise)
      assert.equal(ground(x, z), (k + 1) * rise)
    }
  }
  for (let { x, z } of [school.world(3.49, 2.41), median.world(0.48, 3.83)])
    assert.ok(net.solid(x, z, ground(x, z)))
})
