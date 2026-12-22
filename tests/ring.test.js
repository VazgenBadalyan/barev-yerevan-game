import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, ringWalk, distance } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { vardanantsCottages, kondVisit, rustaveliHouse, rustaveliFace } from '../src/rustaveliHomes.js'
import { ringHomes } from '../src/ringHomes.js'
import { ringTrees, ringMonument, ringWalkers, horse, poet, pool } from '../src/ringPlan.js'
import { kingHouse, kingFace, plotKey } from '../src/kingPapHomes.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const pieces = net.blocks.filter((b) => ringHomes.has(b.id) || vardanantsCottages.has(b.id))
const homes = pieces.filter((b) => vardanantsCottages.has(b.id))
function pass(a, b, id) {
  const n = Math.max(1, Math.ceil(distance(a, b) / 0.14))
  let h = ground(a.x, a.z)
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    const where = id + ' at ' + [x + 6000, z - 3000]
    assert.ok(!net.contact(x, z, 0.46, h) && !net.solid(x, z, h), where)
    const y = ground(x, z, h)
    assert.ok(Math.abs(y - h) < 0.31, where + ' height ' + [y, h])
    h = y
  }
}
test('Larger blocks along Circular Park have front walls, windows and the recorded floor count', () => {
  const bigger = pieces.filter((b) => ringHomes.has(b.id))
  assert.equal(new Set(bigger.map(plotKey)).size, 107)
  for (const b of bigger) {
    const q = kingHouse(b)
    assert.ok(q.ring)
    assert.equal(q.surfaces.length, b.pts.length)
    assert.ok(q.surfaces[q.edge], String(b.id))
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let i = 0
    checkFront(b, (id, primary, w) => kingFace(q, i++, w))
  }
})
test('37 small houses have one gate on an exposed wall and finite window and balcony geometry', () => {
  assert.equal(homes.length, 37)
  for (const b of homes) {
    const q = rustaveliHouse(b)
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    const gates = Object.values(q.faces).join('').match(/[agd]/g) || []
    assert.equal(gates.length, q.approach ? 1 : 0)
    for (const [k, line] of Object.entries(q.faces)) {
      assert.match(line, /^[.gadwsifm]+$/)
      const w = distance(b.pts[k], b.pts[(Number(k) + 1) % b.pts.length])
      assert.ok(w / line.length > 1.67, b.id + ' on ' + k)
    }
    if (q.gallery != null) assert.ok(q.floors > 1 && q.faces[q.gallery], String(b.id))
    let i = 0
    checkFront(b, () => rustaveliFace(q, i++))
  }
})
test('37 approaches connect to a road, have a safe starting view and face the drawn gate', () => {
  let routes = 0,
    lanes = 0
  for (const { profile: p, id } of homes) {
    const s = kondVisit(id)
    if (!s) continue
    routes++
    const view = s.lookout || s
    if (s.lookout) lanes++
    const r = net.nearest(view.x, view.z)
    assert.ok(r.d - r.edge.street.w * 0.5 > 0.49, String(id))
    const road = net.nearest(s.curb.x, s.curb.z)
    assert.ok(net.route(pins[2], road).length, String(id))
    let a = road
    for (const b of s.walk) {
      pass(a, b, id)
      a = b
    }
    const { gate: g } = p
    assert.ok(Math.abs(Math.sin(Math.atan2(g.x - a.x, a.z - g.z) - s.yaw)) < 0.016, String(id))
    pass(a, { x: g.x + g.nx * 0.97, z: g.z + g.nz * 0.97 }, id)
  }
  assert.equal(routes, 37)
  assert.equal(lanes, 14)
})
test('Twelve stops and pedestrian paths are accessible and trees clear the roads', () => {
  assert.equal(ringWalk.length, 12)
  for (const q of ringWalk) {
    const r = net.nearest(q.x, q.z)
    assert.ok(r.d - r.edge.street.w / 2 > 0.495, q.name)
    const drop = net.nearest(q.x, q.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    let a = drop
    for (const b of q.walk) {
      pass(a, b, q.name)
      a = b
    }
  }
  for (const [f, , x, z, u, v] of ringWalkers) pass(f.world(x, z), f.world(u, v), 'walker')
  for (const [x, z] of ringTrees) {
    const a = net.nearest(x - 6000, z + 3000)
    assert.ok(a.d - a.edge.street.w / 2 > 0.51 && !net.solid(x - 6000, z + 3000), [x, z].join(','))
  }
})
test('Both sculptures and the reflecting pool stop vehicles and keep both side paths open', () => {
  for (const [f, x, z] of [
    [horse, -2, 0],
    [poet, 0, 0],
    [poet, 0, pool.end - 1],
  ]) {
    const a = f.world(x, z)
    assert.ok(net.solid(a.x, a.z))
  }
  for (const stop of ringWalk.slice(0, 2)) assert.equal(ringMonument(stop).id, stop.id)
  for (const s of [-1, 1]) {
    pass(poet.world(s * 6, 34), poet.world(s * 6, -2), 'pool')
    pass(horse.world(-15, s * 5), horse.world(12, s * 5), 'square')
  }
})

import { khanBridge, flights, deck, length, half } from '../src/khanjyanBridge.js'
import { crossingSteel } from '../src/bridgeSteel.js'
test('Khanjyan has a continuous crossing in both directions with 40 and 36 risers and a clear road below', () => {
  const world = khanBridge.world
  assert.deepEqual(
    flights.map((f) => f.count),
    [40, 36],
  )
  for (const [q, foot] of [
    [flights[0], [204, 1233.05]],
    [flights[1], [243.03, 1249.66]],
  ]) {
    const p = world(q.side * q.run, q.z)
    assert.ok(distance(p, { x: foot[0] - 6000, z: foot[1] + 3000 }) < 0.2)
    const other = flights[Number(q.side === -1)]
    const path = [world(q.x(-1.53), q.z), world(0, q.z), world(0, other.z), world(other.x(-1.53), other.z)]
    let h = 0,
      up = 0,
      down = 0
    for (const [i, a] of path.slice(0, 3).entries()) {
      const b = path[i + 1],
        n = Math.ceil(distance(a, b) / 0.124)
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          z = a.z + ((b.z - a.z) * j) / n
        const y = ground(x, z, h)
        assert.ok(!net.contact(x, z, 0.35, y) && !net.solid(x, z, y), [i, j, x, z, y].join('/'))
        assert.ok(Math.abs(h - y) < 0.183, [h, y].join('>'))
        if (y - h > 0.01) up++
        if (h - y > 0.01) down++
        if (i === 1) assert.equal(y, deck)
        h = y
      }
    }
    assert.equal(h, 0)
    assert.equal(up, q.count)
    assert.equal(down, other.count)
  }
  for (let z = 4; z < length - 4; z += 0.33) {
    for (let x = -3; x <= 3; x += 0.23) {
      const p = world(x, z)
      assert.equal(ground(p.x, p.z, 0), 0)
      assert.equal(net.contact(p.x, p.z, 1.026, 0.3), null)
      assert.equal(net.solid(p.x, p.z, 0), false)
      if (Math.abs(Math.abs(x) - half) < 0.16) assert.ok(net.contact(p.x, p.z, 0.26, deck))
    }
  }
  let surfaces = 0
  crossingSteel({
    panel(x, y, top, d, w, tint) {
      assert.ok(top > y && w > 0 && [x, y, top, d, w, tint].every(Number.isFinite))
      surfaces++
    },
    quad(points, k, c) {
      assert.ok(points.length === 4 && points.flat().every(Number.isFinite) && Number.isFinite(k + c))
    },
  })
  assert.ok(surfaces > 1000)
})
