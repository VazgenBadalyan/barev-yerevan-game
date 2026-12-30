import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courtSite, metroFlights, pointOnFlight, lower as court } from '../src/metroCourt.js'
import { base, brim, doorway, fins, flights, low, onFlight, planter, soil, street, string, youth } from '../src/metroGateYouthPlan.js'
import { stations } from '../src/metroPlan.js'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const body = 0.3
// Goes along the points in short steps. Nothing may stand in the way, no step may be high.
function walk(name, points, start) {
  let y = start
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1)
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n, z = a.z + ((b.z - a.z) * k) / n, h = ground(x, z, y + 0.5)
      assert.ok(Math.abs(h - y) < 0.36, `${name}: a step of ${(h - y).toFixed(2)} m in part ${i}`)
      y = h
      assert.ok(!net.contact(x, z, body, y), `${name}: something stands in part ${i}`)
    }
  }
  return y
}

test('All stairs of Republic Square and Yeritasardakan lead from the street to the doors', () => {
  const C = (p) => courtSite.world(...p), door = [3.75, 22.6]
  const ways = [[[-10, 19]], [[-16, -4], [-10, 19]], [[20.35, 19], [10, 19]]]
  for (const [i, q] of metroFlights.entries()) {
    const way = [pointOnFlight(q, -4), pointOnFlight(q, 0), pointOnFlight(q, q.length + 1), ...ways[i], door].map(C)
    assert.ok(Math.abs(walk('Republic Square ' + i, way, ground(way[0].x, way[0].z)) - court) < 0.05)
  }
  for (const [i, q] of flights.entries()) {
    const way = [onFlight(q, -3), onFlight(q, 0), onFlight(q, q.run + 0.8), [i ? -1 : 2.2, 1.2], [doorway.x, doorway.z]].map((p) => youth.world(...p))
    assert.ok(Math.abs(walk('Yeritasardakan ' + i, way, ground(way[0].x, way[0].z)) - base - low) < 0.05)
  }
})

test('There is a way out of every corner of the forecourt at Yeritasardakan', () => {
  // Whoever can get to a place from the street, also by falling, must get to the door on foot.
  const step = 0.2, free = new Map(), key = (i, j) => i + ' ' + j
  for (let i = -34; i <= 50; i++)
    for (let j = -8; j <= 40; j++) {
      const p = youth.world(i * step, j * step), y = ground(p.x, p.z)
      if (!net.contact(p.x, p.z, body, y)) free.set(key(i, j), { i, j, y })
    }
  const spread = (first, can) => {
    const seen = new Set([first]), list = [first]
    while (list.length) {
      const { i, j, y } = free.get(list.pop())
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = key(i + a, j + b), q = free.get(k)
        if (q && !seen.has(k) && can(q.y - y)) { seen.add(k); list.push(k) }
      }
    }
    return seen
  }
  const door = key(Math.round(doorway.x / step), Math.round(doorway.z / step)), pavement = key(10, 40)
  assert.ok(free.has(door) && free.has(pavement))
  const comes = spread(pavement, (up) => up < 0.36), leaves = spread(door, (up) => Math.abs(up) < 0.36)
  assert.ok(comes.has(door) && leaves.has(pavement))
  assert.deepEqual([...comes].filter((k) => !leaves.has(k)).map((k) => k.split(' ').map((v) => (v * step).toFixed(1)).join(',')), [])
})

test('The walls at Yeritasardakan stand on the climbing street, not in it', () => {
  for (const [x, z] of planter) {
    const h = brim(x) - street(x, z)
    assert.ok(h > 0.8 && h < 1.1, `the planter is ${h.toFixed(2)} m high at ${x}`)
    assert.ok(soil(x) > street(x, z))
  }
  for (const [x, , top] of string) assert.ok(top > (x > 7 ? flights[0].y0 : low))
  for (const fin of fins) { const [x, z, top] = fin.at(-1); assert.ok(top > street(x, z) + 0.2) }
})

test('The metro still leaves you before the doors of both stations', () => {
  for (const name of ['republic', 'yeritasardakan']) {
    const { exit, door } = stations.find((q) => q.id === name)
    for (const p of [exit, door]) assert.ok(!net.contact(p.x, p.z, body, p.y), name)
    assert.ok(Math.abs(ground(exit.x, exit.z, exit.y) - exit.y) < 0.05)
  }
})
