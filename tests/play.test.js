// What a player runs into while playing: no trap on foot or in the car.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { freeSpot, touches } from '../src/roomForCar.js'
import { courtGuide } from '../src/courtAccess.js'

const net = makeNetwork(data)
const car = (x, z, yaw, more = {}) => ({ pos: { x, y: elevation(x, z), z }, group: { rotation: { y: Math.PI - yaw } }, ...more })
const road = (x, z) => {
  const r = net.nearest(x, z)
  return r && { x: r.x, z: r.z, d: r.d, yaw: r.yaw, w: r.edge.street.w }
}
const wall = (q) => [-1.35, 0, 1.35].some((s) => net.contact(q.x + Math.sin(q.yaw) * s, q.z - Math.cos(q.yaw) * s, 0.94) || net.solid(q.x + Math.sin(q.yaw) * s, q.z - Math.cos(q.yaw) * s))
const ask = (at, cars, me) => freeSpot(at, { height: elevation, closed: wall, taken: (q, roomy) => touches(q, cars, me, roomy), road })

test('R helps a car out that is wedged between a bus and parked cars on a hill', () => {
  // Baghramyan Avenue climbs here. Every other place counted as another level, so the
  // car was put back into the same gap, as often as one pressed.
  const at = net.nearest(-6431.4, 2270.1)
  assert.ok(Math.abs(elevation(at.x + Math.sin(at.yaw) * 5.6, at.z - Math.cos(at.yaw) * 5.6) - elevation(at.x, at.z)) > 0.1, 'a slope')
  const beside = (d, side) => car(at.x + Math.sin(at.yaw) * d + Math.cos(at.yaw) * side, at.z - Math.cos(at.yaw) * d + Math.sin(at.yaw) * side, at.yaw)
  const bus = { ...beside(1, -1), long: 12, wide: 2.5 },
    taxi = beside(-3.4, 1.4),
    others = [beside(4.6, 2.2), beside(9.6, 2.2)]
  const cars = [bus, taxi, ...others]
  const q = ask(at, cars)
  assert.ok(Math.hypot(q.x - at.x, q.z - at.z) > 5, 'somewhere else')
  assert.ok(!touches(q, cars, null, false), 'where no car stands')
  const r = net.nearest(q.x, q.z)
  assert.ok(r.d < r.edge.street.w / 2, 'on the road')
})

test('A car finds room on every road, also behind a queue of twelve', () => {
  let n = 0
  for (const e of net.edges) {
    if (e.length < 40 || e.street.w < 6) continue
    const yaw = Math.atan2(e.dx, -e.dz),
      x = (e.a.x + e.b.x) / 2,
      z = (e.a.z + e.b.z) / 2
    if (wall({ x, z, yaw })) continue
    const cars = Array.from({ length: 12 }, (_, i) => car(x + Math.sin(yaw) * (i - 6) * 5.2, z - Math.cos(yaw) * (i - 6) * 5.2, yaw))
    const q = ask({ x, z, yaw }, cars)
    n++
    assert.ok(!touches(q, cars, null, false), `${e.street.en} at ${x.toFixed()}, ${z.toFixed()}`)
    assert.ok(!wall(q), 'not in a wall')
    assert.ok(Math.abs(q.y - elevation(x, z)) < 0.1 + 0.17 * 57)
  }
  assert.ok(n > 3000, 'roads ' + n)
})

test('A free place is taken as it is', () => {
  const at = net.nearest(-6431.4, 2270.1)
  const q = ask(at, [])
  assert.equal(q.x, at.x)
  assert.equal(q.z, at.z)
  assert.equal(q.yaw, at.yaw)
})

test('the buttons stay in reach: under the long list of keys on a laptop, over a message on a phone', () => {
  const read = (name) => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
  // Only with a mouse or trackpad: a phone on its side is not as high as the buttons.
  assert.match(read('style.css'), /@media \(pointer: fine\)[^{]*\{\s*\.pauseMenu \.actions \{[^}]*position: sticky/)
  const above = Number(read('phone.css').match(/#hud > :is\(#touch, #actions, #prompt\) \{\s*z-index: (\d+)/)?.[1])
  const message = Number(read('sayBubble.css').match(/#sayBubble \{[^}]*z-index: (\d+)/)[1])
  assert.ok(above > message)
})

// Somebody who holds W on a guided walk, with the steps of move() in src/game.js.
function guided(walk, boxes, seconds = 60) {
  const inside = (x, z, r) =>
    boxes.some((b) => {
      const u = Math.abs((x - b.x) * Math.cos(b.a) + (z - b.z) * Math.sin(b.a)) - b.w / 2,
        v = Math.abs((z - b.z) * Math.cos(b.a) - (x - b.x) * Math.sin(b.a)) - b.d / 2
      return Math.hypot(Math.max(0, u), Math.max(0, v)) < r && u < r && v < r
    })
  const free = (x, z) => !inside(x, z, 0.298)
  const guide = courtGuide(),
    route = { walk, yaw: 0, pitch: 0, tour: true },
    p = { x: walk[0].x, z: walk[0].z }
  guide.start(route)
  let vx = 0,
    vz = 0
  for (let t = 0; t < seconds; t += 1 / 60) {
    const s = guide.update(1 / 60, p, route, true, false, 3.86, free)
    if (guide.arrived) return t
    if (!s) return `gave up at ${p.x.toFixed(1)}, ${p.z.toFixed(1)} after ${t.toFixed(1)} s`
    vx += (Math.sin(s.angle) * s.speed - vx) * (1 - Math.exp(-23 / 60))
    vz += (-Math.cos(s.angle) * s.speed - vz) * (1 - Math.exp(-23 / 60))
    if (free(p.x + vx / 60, p.z)) p.x += vx / 60
    if (free(p.x, p.z + vz / 60)) p.z += vz / 60
  }
  return `not there after ${seconds} s, at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`
}

test('a guided walk leads around a bench, a tub and a parked car', () => {
  const a = 0.52,
    along = (s, off) => ({ x: Math.cos(a) * s - Math.sin(a) * off, z: Math.sin(a) * s + Math.cos(a) * off })
  const walk = [along(0, 0), along(40, 0), along(40, -12)]
  const thing = (s, off, w, d) => ({ ...along(s, off), a, w, d })
  assert.ok(guided(walk, []) < 15)
  // A bench on the line with a car beside it, as on Isahakyan Street.
  const street = [thing(12, 0.1, 1.8, 0.7), thing(11, 1.75, 4.6, 1.9), thing(14.5, -0.1, 1, 1)]
  assert.ok(guided(walk, street) < 25, String(guided(walk, street)))
  // Something stands on the corner of the walk.
  const corner = guided(walk, [thing(40, 0, 1.6, 1.6)])
  assert.ok(corner < 25, String(corner))
  // Or on the last step of it.
  const end = guided(walk, [{ ...along(40, -12), a, w: 1, d: 1 }])
  assert.ok(end < 25, String(end))
  // Walled in: gives the keys back instead of holding on for ever.
  const shut = [thing(3, 0, 0.4, 8), thing(-3, 0, 0.4, 8), thing(0, 3.5, 7, 0.4), thing(0, -3.5, 7, 0.4)]
  assert.match(String(guided(walk, shut)), /gave up/)
})

test('Recovery beside a full queue keeps both bumpers on the road', () => {
  const at = { x: 0, z: 0, yaw: 0 }
  const find = (narrows) => freeSpot(at, {
    height: (x, z) => z * 0.2,
    taken: ({ x }) => Math.abs(x) < 2.03,
    closed: () => false,
    road: (x, z) => ({ x: 0, z, d: Math.abs(x), yaw: 0, w: narrows && z < -1 ? 6 : 7 }),
  })
  const parked = find(false)
  assert.ok(Math.abs(parked.x) > 2.03 && Math.abs(parked.x) + 1.1 <= 3.5)
  assert.equal(parked.z, 0)
  assert.deepEqual(find(true), { ...at, y: 0 })
})
