import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import survey from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { yard, homeBlock, entrance } from '../src/sites.js'
import { ground } from '../src/terrain.js'
import { houses, doubled, lobby, chalet, sail, park, yerazPlace, wayHome, yerazTrees, level, onPaving, yardLane } from '../src/yerazPlan.js'
import { lake, waterLevel } from '../src/yerazGround.js'
import * as yards from '../src/yerazYards.js'

const net = makeNetwork(survey)
const ring = (id) => houses.find((q) => q.id === id)
function free(u, v, r = 0.48) {
  const { x, z } = yard.world(u, v),
    y = ground(x, z)
  return !net.solid(x, z, y + 1) && !net.contact(x, z, r, y)
}
function walk(points, steepest = 0.12) {
  let last = null
  for (let j = 1; j < points.length; j++) {
    const [a, b] = points[j - 1],
      [u, v] = points[j]
    const samples = Math.max(1, Math.ceil(Math.hypot(u - a, v - b) / 0.24))
    for (let k = 0; k <= samples; k++) {
      const i = a + ((u - a) * k) / samples,
        l = b + ((v - b) * k) / samples,
        { x, z } = yard.world(i, l),
        y = ground(x, z)
      assert.ok(free(i, l), 'blocked at ' + [i.toFixed(1), l.toFixed(1)])
      if (last !== null) assert.ok(Math.abs(y - last) < steepest, 'step at ' + [i.toFixed(1), l.toFixed(1)])
      last = y
    }
  }
}
test('the ten ring houses keep their numbers, stages and closed yards', () => {
  assert.deepEqual(houses.map((q) => q.number), ['6/1', '6', '4', '6/2', '4/3', '2/4', '2/5', '2/6', '2/7', '2/3'])
  assert.deepEqual(houses.filter((q) => q.stage !== 'home').map((q) => q.number + ' ' + q.stage), ['2/6 new', '2/7 shell', '2/3 frame'])
  for (const q of houses) assert.equal(String(net.blocks.find((b) => b.id === q.id).profile.number), q.number)
  // The front of No. 6 has no gap any more: the yard opens to the sides only.
  for (let u = 172; u <= 246; u += 0.5) assert.ok(!free(u, 87), 'front wing open at ' + u)
  assert.equal(ring(homeBlock).portals.length, 4)
})
test('every tunnel is open from end to end, with a ceiling above and solid walls beside it', () => {
  const portals = houses.flatMap((q) => q.portals.map((g) => ({ ...g, number: q.number })))
  assert.ok(portals.length >= 27)
  for (const { a, b, width, ceiling, number } of portals) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz),
      r = (width / 2 - 0.65) / length
    for (const s of [-1, 0, 1]) walk([a, b].map(([u, v]) => [u - s * r * dz, v + s * r * dx]))
    const [u, v] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      p = yard.world(u, v),
      floor = ground(p.x, p.z)
    assert.ok(net.solid(p.x, p.z, ceiling + 1.5), number + ' is open to the sky')
    const up = net.rayDistance({ ...p, y: floor + 1.6 }, { x: 0, y: 1, z: 0 }, 9)
    assert.ok(Math.abs(up - (ceiling - floor - 1.6)) < 0.03 && ceiling - floor > 4, number + ' ceiling ' + up)
    for (const s of [-1, 1]) {
      const k = (s * (width / 2 + 0.75)) / length
      assert.ok(!free(u - k * dz, v + k * dx), number + ' has no wall')
    }
  }
})
test('Adonts Street leads round both corners, through the tunnels and up to the lift', () => {
  walk([[208, 114], [208, 96.6], [150, 96.6], [150, 72.75], [163, 72.75], [184, 72.7]])
  walk([[208, 114], [208, 96.6], [262, 96.6], [262, 72], [252, 72], [232, 72]])
  walk([[156, 72.75], [156, 35.5], [164, 35.5], [184, 35.5], [208, 35.5], [208, 22.3]])
  walk([[232, 72], [232, 33.6], [257, 32.8], [257, 72], [252, 72]])
  assert.ok(!free(208, lobby.back), 'wall behind the lift')
})
test('the guide sends a walker to a corner, a tunnel and then the door', () => {
  const at = (u, v) => yard.world(u, v),
    next = (u, v) => {
      const q = wayHome(at(u, v)),
        l = yard.local(q.x, q.z)
      return [Math.round(l.x), Math.round(l.z)]
    }
  assert.deepEqual([[208, 114], [150, 80], [208, 60], [740, -150], [600, -10], [60, 60]].map((q) => yerazPlace(at(...q))), ['street', 'side', 'yard', 'park', 'site', ''])
  assert.deepEqual(next(200, 110), [150, 93])
  assert.deepEqual(next(216, 110), [266, 93])
  assert.deepEqual(next(150, 80), [164, 73])
  assert.deepEqual(next(262, 40), [252, 33])
  assert.deepEqual(wayHome(at(200, 60)), entrance)
  // Each hint is a place where someone can stand.
  for (const q of [[200, 110], [216, 110], [150, 80], [150, 40], [262, 80], [262, 40], [208, 60]]) assert.ok(free(...next(...q), 0.4), 'hint inside a wall for ' + q)
})
test('Yeraz park has a level lake with a dry rim, and its café house, sail and deck can be walked round', () => {
  for (const [u, v] of lake) assert.ok(Math.abs(level(u, v) - waterLevel) < 1.2, 'rim at ' + [u, v])
  const { x, z } = yard.world(715, -240)
  assert.ok(ground(x, z) < waterLevel - 0.5 && !free(715, -240), 'nobody walks on the lake')
  for (const id of [chalet.id, sail]) assert.ok(net.blocks.find((b) => b.id === id).custom)
  assert.ok(free(735.5, -110), 'the sail is open below')
  for (const k of ['pavilion', 'plaza']) assert.ok(free(park[k][0] + 1.2, park[k][1] + 4))
  for (const k of ['heart', 'tree', 'piano']) assert.ok(!free(...park[k]))
  walk([[773, -166], [770, -180], [768, -194], [764.6, -208]])
  walk([[757, -168], [760, -176], [756, -184]], 0.4)
})
test('no tree of Yeraz stands in a wall or a tunnel', () => {
  for (const [u, v] of yerazTrees) {
    assert.ok(free(u, v, 0.2), 'tree in a wall at ' + [u.toFixed(0), v.toFixed(0)])
    for (const q of houses)
      for (const { a, b, width } of q.portals) {
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          d2 = dx * dx + dz * dz,
          t = ((u - a[0]) * dx + (v - a[1]) * dz) / d2,
          off = Math.abs((u - a[0]) * dz - (v - a[1]) * dx) / Math.sqrt(d2)
        assert.ok(t < -0.25 || t > 1.25 || off > width / 2 + 0.6, `tree before a tunnel of ${q.number} at ` + [u.toFixed(0), v.toFixed(0)])
      }
  }
})
test('a jumping player cannot get stuck on the building site', () => {
  // Every spot that is free to stand on has a free neighbour.
  for (let u = 480; u < 700; u += 2)
    for (let v = -150; v < 96; v += 2) {
      if (!free(u, v)) continue
      let ways = 0
      for (let k = 0; k < 16; k++) if (free(u + 0.5 * Math.cos((k * Math.PI) / 8), v + 0.5 * Math.sin((k * Math.PI) / 8))) ways++
      assert.ok(ways > 1, 'trap at ' + [u, v])
    }
  for (const id of doubled) assert.ok(net.blocks.some((b) => b.id === id), 'address kept')
})

const inside = (ring, x, z) => {
  let odd = false
  ring.forEach(([a, b], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) odd = !odd
  })
  return odd
}
const middle = (points) => points.reduce(([a, b], [x, z]) => [a + x / points.length, b + z / points.length], [0, 0])
const oblong = ({ x, z, w, d }) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]
test('the playgrounds and courts lie where the map shows them, clear of trees, lamps and house walls', () => {
  // Centres of the seven play areas and six courts on the city map.
  const play = [[212.5, 40.6], [99.4, 61.1], [312.7, 63], [157.6, -39], [142.2, -40.1], [291.3, -44.3], [470.4, 61.6], [421.9, -43.4]]
  assert.equal(yards.grounds.length, play.length)
  for (const [u, v] of play)
    assert.ok(yards.grounds.some((q) => Math.hypot(middle(q.ring)[0] - u, middle(q.ring)[1] - v) < 5), 'playground ' + [u, v])
  const pitches = [[195, 40.6], [69, 39.3], [336.4, 61.3], [264.5, -21.6], [468, 37.5], [419.3, -66.4]]
  assert.equal(yards.courts.length, pitches.length)
  for (const [u, v] of pitches) assert.ok(yards.courts.some((q) => Math.hypot(q.x - u, q.z - v) < 2.5), 'court ' + [u, v])
  const open = [...yards.grounds.map((q) => q.ring), ...yards.courts.map(oblong)]
  for (const ring of open) {
    for (const [u, v] of [...yards.trees, ...yards.thujas, ...yards.lamps, ...yards.rings, ...yards.benches, ...yerazTrees])
      assert.ok(!inside(ring, u, v), 'something stands on a playground at ' + [u, v])
    for (const [u, v] of ring)
      for (const q of houses) assert.ok(!q.wings.some((wing) => inside(wing, u, v)), 'playground inside ' + q.number)
  }
  for (const [kind, u, v] of yards.gear)
    if (kind !== 'gym') assert.ok(yards.grounds.some((q) => inside(q.ring, u, v)), kind + ' off its playground')
})
test('a player can walk into every netted court, playground and gazebo and cannot get stuck there', () => {
  // Flood the yard from the pavement. Every open spot must be connected.
  const step = 0.4
  const reach = (from, [x0, z0, x1, z1]) => {
    const key = (i, j) => i * 4096 + j,
      seen = new Set(),
      queue = [[Math.round((from[0] - x0) / step), Math.round((from[1] - z0) / step)]]
    seen.add(key(...queue[0]))
    while (queue.length) {
      const [i, j] = queue.pop()
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const u = i + a,
          v = j + b
        if (u < 0 || v < 0 || x0 + u * step > x1 || z0 + v * step > z1 || seen.has(key(u, v))) continue
        if (!free(x0 + u * step, z0 + v * step, 0.42)) continue
        seen.add(key(u, v))
        queue.push([u, v])
      }
    }
    return (x, z) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => seen.has(key(Math.round((x - x0) / step) + a, Math.round((z - z0) / step) + b))))
  }
  for (const [from, area] of [
    [[205.2, 53], [184, 29, 236, 78]],
    [[88, 60], [50, 29, 118, 78]],
    [[322, 53], [299, 30, 352, 76]],
    [[452, 48], [424, 26, 488, 68]],
    [[403, -56], [375, -78, 439, -36]],
    [[155, -36], [138, -56, 173, -26]],
    [[255, -36], [243, -55, 303, -12]],
  ]) {
    const reached = reach(from, area),
      here = ([x, z]) => x > area[0] && x < area[2] && z > area[1] && z < area[3]
    const goals = [
      ...yards.courts.map((q) => [q.x, q.z]),
      ...yards.gazebos.map(([x, z]) => [x, z]),
      ...yards.grounds.filter((q) => q.fence).map((q) => [q.ring[0][0] + 1, q.ring[0][1] + 1]),
      ...yards.springs.map(([, x, z]) => [x, z + 0.9]),
    ].filter(here)
    assert.ok(goals.length)
    for (const [x, z] of goals) assert.ok(reached(x, z), 'cannot reach ' + [x, z])
    // No open pocket is closed off from the rest.
    for (let x = area[0] + 1; x < area[2] - 1; x += 0.8)
      for (let z = area[1] + 1; z < area[3] - 1; z += 0.8)
        if (free(x, z, 0.5) && !houses.some((q) => q.wings.some((w) => inside(w, x, z))))
          assert.ok(reached(x, z), 'closed pocket at ' + [x.toFixed(1), z.toFixed(1)])
  }
  // Everything is taller than a jump, so nobody lands on top of it.
  for (const q of yards.yardWalls) assert.ok(q.top >= 2.1)
})
test('ways outside the paved streets are still drawn', () => {
  const line = (...points) => points.map(([u, v]) => yard.world(u, v))
  assert.ok(!yardLane(line([37, 80], [21, 89])), 'driveway west of 6/1')
  assert.ok(!onPaving(line([38, 98], [36, 87])), 'footway west of 6/1')
  assert.ok(yardLane(line([82, 96], [82, 81])) && yardLane(line([421, 25], [434, 53])))
  assert.ok(onPaving(line([140, 90], [140, 40])))
})

test('the nine surveyed Adonts wings have separate visible and solid heights', () => {
  // Interior points, one per tagged part, well clear of the through passages.
  const samples = [
    [16234424, 579131187, 10, 110, 90], [16234424, 1174149791, 8, 49, 60],
    [16234425, 952750298, 8, 310, 87], [16234425, 1174146621, 10, 380, 86],
    [1201358637, 822961824, 8, 226, -40], [1201358637, 822961827, 8, 288, -14],
    [1201358637, 952750299, 9, 300, -65], [1201358637, 952750300, 9, 331, -19],
    [1201358637, 1174146636, 8, 319, -42],
  ]
  assert.equal(houses.filter(q => q.roof).length, 3)
  for (const [house, part, floors, u, v] of samples) {
    const q = ring(house)
    const { sections, outer, garden } = q.roof
    const s = sections.find(w => w.id === part)
    assert.equal(s.floors, floors)
    const b = net.blocks.find(p => p.id === house)
    assert.equal(b.profile.floors, Math.max(...sections.map(w => w.floors)))
    assert.equal(b.profile.estimate, 0)
    assert.equal(b.h, Math.max(...sections.map(w => w.h)))
    const { x, z } = yard.world(u, v)
    const y = q.base + ({ 8: 26.89, 9: 30.01, 10: 33.13 })[floors]
    assert.ok(net.solid(x, z, y - 0.1), 'missing wall ' + part)
    assert.ok(!net.solid(x, z, y + 0.1), 'phantom floor ' + part)
    // Every outside edge must belong to exactly one drawn section. The
    // reverse of each internal edge must be present on the other roof.
    const uses = (a, c) => sections.filter(({ ring }) =>
      ring.some((p, i) => p === a && ring[(i + 1) % ring.length] === c)).length
    for (const edge of [outer, garden])
      edge.forEach((p, i) => assert.equal(uses(p, edge[(i + 1) % edge.length]), 1))
    s.ring.forEach((p, i) => {
      const c = s.ring[(i + 1) % s.ring.length]
      const exterior = [outer, garden].some(r => r.some((a, j) => a === p && r[(j + 1) % r.length] === c))
      assert.equal(uses(c, p), exterior ? 0 : 1)
    })
  }
})

test('stepped wings do not block a car or the camera in the Adonts passages', () => {
  const changed = houses.filter(q => q.roof)
  assert.equal(changed.flatMap(q => q.portals).length, 7)
  for (const q of changed) {
    for (const { a, b } of q.portals)
      for (let t = 0; t <= 40; t++)
        assert.ok(free(a[0] + (b[0] - a[0]) * t / 40, a[1] + (b[1] - a[1]) * t / 40, 1.1), q.number)
    if (!q.garden) continue
    const { x, z } = yard.world(q.x, q.z)
    assert.equal(net.rayDistance({ x, z, y: q.base + 2 }, { x: 0, y: 1, z: 0 }, 45), 45)
    assert.ok(!net.solid(x, z, q.base + 28))
  }
})

test('camera rays clear the lower terrace but meet the raised wing along every roof step', () => {
  let steps = 0
  for (const q of houses.filter(q => q.roof)) {
    for (const { ring, h } of q.roof.sections) {
      if (h === q.cornice) continue
      ring.forEach((a, i) => {
        const c = ring[(i + 1) % ring.length]
        if (!q.roof.sections.some(s => s.h < h && s.ring.some((v, j) => v === c && s.ring[(j + 1) % s.ring.length] === a))) return
        steps++
        const dx = c[0] - a[0], dz = c[1] - a[1], length = Math.hypot(dx, dz)
        const u = (a[0] + c[0]) / 2, v = (a[1] + c[1]) / 2
        const p = yard.world(u - dz / length, v + dx / length)
        const target = yard.world(u, v)
        const dir = { x: target.x - p.x, z: target.z - p.z, y: 0 }
        const ray = y => net.rayDistance({ ...p, y }, dir, 2)
        assert.ok(!net.solid(p.x, p.z, q.top + 1))
        assert.ok(Math.abs(ray(q.top + 1) - 1) < 0.01)
        assert.equal(ray(q.base + h + 1), 2)
      })
    }
  }
  assert.equal(steps, 8)
})
