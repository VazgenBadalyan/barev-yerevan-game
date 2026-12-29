import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import made from '../src/carWalls.json' with { type: 'json' }
import { carWall, carWalls } from '../src/carWalls.js'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { stands } from '../src/driverPlan.js'
import { slideAlong } from '../src/dynamics.js'
import { gtAtGarden, gardenCircuit } from '../src/cascadeRoute.js'
import { pickup, stops } from '../src/cakePlan.js'
import { breweryCourt } from '../src/aramCourts.js'

const none = (n) => Array.from({ length: n }, () => [])
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' is not ' + b)

test('A bench stops a car at its edge and lets it back out', () => {
  // Two metres long and half a metre deep, turned by 30 degrees.
  const hit = carWalls({ boxes: [[1000], [-2000], [100], [25], [300], [0], [50]], posts: none(4) })
  const at = (u, v) => [10 + u * Math.cos(Math.PI / 6) - v * 0.5, -20 + u * 0.5 + v * Math.cos(Math.PI / 6)]
  assert.equal(hit(...at(0, 1.2), 0.93, 0), null)
  const side = hit(...at(0, 1), 0.93, 0)
  close(Math.hypot(side.x, side.z), 0.75)
  close(side.x, -0.75 * 0.5)
  const end = hit(...at(1.6, 0), 0.93, 0)
  close(Math.hypot(end.x, end.z), 0.6)
  // Whoever stands in the middle of it is not held: the way out has no direction.
  const middle = hit(...at(0, 0), 0.93, 0)
  close(middle.x, 0)
  close(middle.z, 0)
})

test('A car drives over what is low, under what is high and past a post', () => {
  const hit = carWalls({ boxes: [[0], [0], [100], [100], [0], [200], [100]], posts: [[2000], [0], [0], [100]] })
  assert.equal(hit(1.5, 0, 0.93, 0), null, 'a roof two metres up')
  assert.ok(hit(1.5, 0, 0.93, 1.5), 'the same roof, from a terrace')
  assert.equal(hit(1.5, 0, 0.93, 2.9), null, 'on top of it')
  assert.ok(hit(20.5, 0, 0.93, 0))
  assert.equal(hit(21, 0, 0.93, 0), null)
  assert.equal(hit(20.5, 0, 0.93, 0.9), null, 'over the post in a jump')
  assert.ok(hit(20.5, 0, 0.93, 0.7), 'a jump that is too low')
})

test('The list can be lifted out and put back, and the walls of a block stay', () => {
  const hit = carWalls({ boxes: none(7), posts: [[500], [500], [0], [100]] })
  hit.bring('block', [{ x: 9, z: 5, w: 0.2, d: 0.2, c: 1, s: 0, low: 0, top: 1 }])
  const list = hit.take('list')
  assert.equal(list.length, 1)
  assert.equal(hit(5.5, 5, 0.93, 0), null)
  assert.ok(hit(9.5, 5, 0.93, 0))
  hit.bring('list', list)
  assert.ok(hit(5.5, 5, 0.93, 0))
})

test('Things on the border of two squares of the map are found from both', () => {
  const hit = carWalls({ boxes: none(7), posts: [[800, -2400], [800, -805], [0, 0], [100, 100]] })
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    assert.ok(hit(8 + a * 0.5, 8 + b * 0.5, 0.93, 0))
    assert.ok(hit(-16 + a * 0.5, b * 0.5, 0.93, 0))
  }
})

test('The list is whole and lies in the city', () => {
  const net = makeNetwork(data)
  for (const [name, columns] of [['boxes', 7], ['posts', 4]]) {
    const list = made[name], n = list[0].length
    assert.equal(list.length, columns)
    assert.ok(n > 1000 && list.every((c) => c.length === n && c.every(Number.isInteger)), name)
    let x = 0, z = 0
    for (let i = 0; i < n; i++) {
      x += list[0][i]
      z += list[1][i]
      assert.ok(net.contains(x / 100, z / 100), name + ' ' + i)
      assert.ok(list.at(-1)[i] > 0, name + ' ' + i)
      if (columns === 7) assert.ok(list[2][i] < 15000 && list[3][i] < 15000)
    }
  }
})

test('Nothing invisible stands on the hillsides of the gorge and the north', () => {
  // The coarse ground under these hills once ended up in the list, in rows of posts.
  for (const [x, z] of [[-7233.9, -57.8], [-7155, -140.8], [-7190.5, -107.2], [-3684.8, -3047.5], [-3651.5, -3038.8], [-3698.1, -3036.2], [-3591.7, -2704]])
    assert.equal(carWall(x, z, 0.93, ground(x, z)), null, x + ' ' + z)
})

test('Named streets, the garden circuit and the taxi stands stay open', () => {
  const net = makeNetwork(data)
  const shut = (x, z) => carWall(x, z, 0.93, ground(x, z))
  for (const e of net.edges) {
    if (!e.street.en) continue
    // The middle of the street and one lane to each side.
    for (let k = 0; k < e.length; k += 1.5)
      for (const q of [0, 1.7, -1.7]) {
        if (Math.abs(q) > e.street.w / 2 - 1.2) continue
        const x = e.a.x + e.nx * k - e.nz * q, z = e.a.z + e.nz * k + e.nx * q
        assert.ok(!shut(x, z), e.street.en + ' ' + x.toFixed(1) + ' ' + z.toFixed(1))
      }
  }
  const route = [gtAtGarden, ...gardenCircuit]
  for (const [i, b] of gardenCircuit.entries()) {
    const a = route[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 4)
    for (let k = 0; k <= n; k++) assert.ok(!shut(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n), 'circuit ' + i)
  }
  for (const s of stands) assert.ok(!shut(s.x, s.z), s.name)
})

test('The wedding cake reaches Dvin, and the arch on Aram Street stays a way through', () => {
  const net = makeNetwork(data)
  const open = (a, b, about) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)))
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n, z = a.z + ((b.z - a.z) * k) / n
      assert.ok(!carWall(x, z, 0.93, ground(x, z)), about + ' ' + x.toFixed(1) + ' ' + z.toFixed(1))
    }
  }
  const way = [pickup, ...stops]
  for (let i = 1; i < way.length; i++) {
    const path = net.route(way[i - 1], way[i])
    assert.ok(path.length > 1)
    for (let k = 1; k < path.length; k++) open(path[k - 1], path[k], stops[i - 1].name)
    open(way[i], way[i], stops[i - 1].name)
  }
  // Its striped arm lifts for whoever comes.
  open(breweryCourt.world(-0.08, -16), breweryCourt.world(-0.08, -3), 'arch')
})

test('A car that rolled onto something low goes on, but the next thing stops it', () => {
  // Two benches in a row, 1.5 m apart, each 2 m wide.
  const contact = carWalls({ boxes: [[0, 350], [0, 0], [100, 100], [25, 25], [0, 0], [0, 0], [80, 80]], posts: none(4) })
  for (const step of [0.05, -0.05]) assert.equal(contact(step, 0.2, 0.93, 0, 0, 0.2), null)
  assert.ok(contact(1.7, 0, 0.93, 0, 1.65, 0), 'the second bench still stops it')
  // At 180 km/h a step is 0.42 m. The car was free before it, so the bench stops it.
  assert.ok(contact(0, -0.8, 0.93, 0, 0, -1.22))
  // Only a car that came down on a bench stands in it, not one that drove up to it.
  assert.ok(contact.standsIn(0, 0.2, 0.93, 0))
  assert.ok(!contact.standsIn(0, -1, 0.93, 0))
  assert.ok(!contact.standsIn(0, 0.2, 0.93, 0.7), 'in the air above it')
})

test('A car pressed against a wall slides along it and turns away, but never goes through', () => {
  // A long wall with its face at x = 1.
  const wall = carWalls({ boxes: [[200], [0], [100], [5000], [0], [0], [200]], posts: [[], [], [], []] })
  const probes = [-1.32, 0, 1.32], ahead = { x: 0, z: -1 }
  const touches = (x, z) => [wall(x, z, 0.93, 0)]
  let p = { x: 0.07, z: 0 }
  // The hill pushes to the right, the car wants to go ahead.
  for (let i = 0; i < 240; i++) p = slideAlong(p, { x: 0.05, z: -1.5 }, ahead, ahead, 1 / 120, probes, 0.93, touches) ?? p
  assert.ok(p.z < -2.9, 'it gets on: ' + p.z)
  assert.ok(p.x <= 0.0701, 'and stays outside: ' + p.x)
  // Turning away swings the tail into the wall. The car moves off it.
  const turn = (a) => ({ x: Math.sin(a), z: -Math.cos(a) })
  let a = 0
  for (let i = 0; i < 60; i++) {
    const next = a - 0.005, q = slideAlong(p, { x: 0, z: -1.5 }, turn(next), turn(a), 1 / 120, probes, 0.93, touches)
    if (q) [p, a] = [q, next]
  }
  assert.ok(a < -0.25, 'it turns: ' + a)
  for (const s of probes) assert.ok(!wall(p.x + turn(a).x * s, p.z + turn(a).z * s, 0.929, 0))
  // Straight into the wall there is no way.
  const stay = slideAlong({ x: 0.07, z: 0 }, { x: 3, z: 0 }, ahead, ahead, 1 / 120, probes, 0.93, touches)
  assert.ok(!stay || stay.x <= 0.0701)
})

test('on foot nobody walks through a bench, steps lead up, and he can jump on it', () => {
  // A bench of 1.8 by 0.5 m, half a metre high, a kerb, and a flight of steps.
  const walls = carWalls({ boxes: [[0, 1000, 1000], [0, 0, 0], [90, 90, 90], [25, 25, 25], [0, 0, 0], [0, 0, 0], [50, 15, 80]], posts: [[], [], [], []] })
  const flat = () => 0, stops = (z, from, y = 0, floor = flat, x = 0) => walls.stops(x, z, 0.22, y, x, from, floor)
  assert.ok(stops(-0.4, -0.5))
  assert.ok(!stops(-0.6, -0.7), 'beside it')
  // Whoever is in it gets out on his side.
  assert.ok(!stops(-0.2, -0.1) && stops(0, -0.1))
  assert.ok(!stops(-0.4, -0.5, 0, flat, 10), 'a kerb')
  assert.ok(stops(-0.4, -0.5, 0, flat, 20))
  assert.ok(!stops(-0.4, -0.5, 0, () => 0.8, 20), 'the ground goes up there')
  // From above he lands on it, and walks over it.
  assert.equal(walls.top(0, 0, 0.7), 0.5)
  assert.equal(walls.top(0, 0, 0), -Infinity)
  assert.ok(!stops(0, -0.3, 0.5))
})
