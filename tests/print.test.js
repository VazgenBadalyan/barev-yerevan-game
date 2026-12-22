import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { arshak, makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { addresses, byArena, byMuseum, museum, frontage, komitasPool } from '../src/printPlan.js'
import { flight, gravity, fountains } from '../src/arenaJets.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { printHouse } from '../src/southernBlocks.js'
import { yardFace } from '../src/noragyugh.js'
import { checkFront } from './checkFront.js'
import { civicIds } from '../src/civicPlan.js'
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

test('A route from Cascade and a walk from the road to every Arena destination', () => {
  assert.equal(arshak.length, 51)
  for (const [i, q] of arshak.entries()) {
    const p = q.lookout || q.walk.at(-1)
    assert.ok(p.visit, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const start = q.curb || q.walk[0],
      drop = net.nearest(start.x, start.z)
    assert.ok(net.route(pins[2], drop).length, q.name)
    clear([drop, ...q.walk], q.name)
    if (i >= 11) {
      const b = net.blocks.find((b) => b.id === q.id)
      assert.ok(b.profile.southPlot, q.name)
      assert.equal(q.aliases[0], b.profile.en + ' ' + b.profile.number, q.name)
    }
  }
})

test('The nine custom landmarks use their street footprints and the two approaches reach the right prompts', () => {
  assert.equal(addresses.length, 9)
  for (const [, id, name, , , , , h] of addresses) {
    assert.ok(civicIds.has(id), name)
    assert.equal(net.blocks.find((b) => b.id === id).h, h, name)
  }
  for (const [index, check] of [
    [0, byArena],
    [6, byMuseum],
  ]) {
    const place = arshak[index],
      p = place.lookout,
      door = place.walk.at(-1)
    assert.ok(!check(p))
    assert.ok(check(door))
    const d = distance(p, door)
    const ahead = { x: p.x + d * Math.sin(p.yaw), z: p.z - d * Math.cos(p.yaw) }
    clear([p, ahead], place.name)
    assert.ok(check(ahead))
    assert.deepEqual(arshak[index + 1].walk.at(-1), door)
  }
  assert.equal(komitasPool.length, 8)
  for (const p of [museum.world(2.95, 18.6), frontage('press').world(0, 1.78)]) assert.ok(net.solid(p.x, p.z))
})

test('Southern plots have one clearance per wall and front details fit the rendered geometry', () => {
  let n = 0
  const drives = new Set()
  for (const b of net.blocks) {
    const q = printHouse(b.id, b.profile, b.h)
    if (!q || civicIds.has(b.id)) continue
    const { x, z } = b.pts[0]
    for (const f of net.features(Math.floor(x / 144), Math.floor(z / 144)))
      if (f.type === 'driveway') drives.add(f)
    assert.equal(q.edges.length, b.pts.length)
    assert.match(q.edges, /^[0-3]+$/)
    assert.ok(q.front >= 0 && q.front < b.pts.length)
    if (b.profile.pin) {
      assert.equal(b.profile.front, q.front)
      assert.equal(b.profile.gate, undefined)
    }
    if (b.profile.gate) {
      const a = b.pts[q.front],
        d = b.pts[(q.front + 1) % b.pts.length]
      assert.ok(Math.abs(distance(a, b.profile.gate) + distance(b.profile.gate, d) - distance(a, d)) < 0.0001)
    }
    if (!/[123]/.test(q.edges)) continue
    n++
    let k = 0
    checkFront(b, (_, primary, w) => {
      const f = yardFace(q, k === q.front, w, k++)
      return f?.depth ? f : null
    })
  }
  assert.ok(n >= 1700)
  assert.ok(drives.size > 300)
  for (const f of drives) {
    const p = f.pts.at(-1)
    assert.ok(f.w > 1.4 && f.w < 3)
    for (let t = 0.25; t < 1; t += 0.125) {
      const a = f.pts[0]
      assert.ok(!net.solid(a.x * (1 - t) + p.x * t, a.z * (1 - t) + p.z * t))
    }
  }
})

test('A nozzle burst travels with newly emitted water and dissipates without moving older droplets', () => {
  const v = 13
  assert.ok(Math.abs(flight(v, v / gravity) - (v * v) / (2 * gravity)) < 1e-7)
  assert.ok(Math.abs(flight(v, (2 * v) / gravity)) < 1e-7)
  const a = fountains(),
    b = fountains()
  a.update(1, 0)
  b.update(1, 0)
  a.play(0, 1)
  a.update(1.4, 0)
  b.update(1.4, 0)
  const sample = (jets, i, age, t = 1.4) => jets.jet(t, i, 0, 0, age / 3.43, [])
  assert.deepEqual(sample(a, 0, 0.42), sample(b, 0, 0.42))
  assert.deepEqual(sample(a, 1, 0.11), sample(b, 1, 0.11))
  assert.ok(sample(a, 0, 0.11)[1] > sample(b, 0, 0.11)[1])
  assert.ok(sample(a, 0, 0.02)[3] > 6)
  a.update(2.5, 0)
  assert.equal(sample(a, 0, 0.1, 2.5)[3], 0)
  a.update(2.8, 0.5)
  assert.ok(sample(a, 0, 0.1, 2.8)[3] > 1)
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 100; k++) assert.ok(a.jet(2.8, k % 16, k, j, k / 100, []).every(Number.isFinite))
})
test('The hotel handrails flank a climbable flight and the museum treads support walking and wheels', () => {
  for (let [site, x, z, d, n, top, step] of [
    ['maison', -1.28, 0.99, 0.28, 17, 3.261, 3.261 / 17],
    ['museum', 0, 1.003, 0.411, 9, 0.3875, 0.022],
  ]) {
    const f = frontage(site)
    const path = []
    for (let j = n - 1; j >= 0; j--) {
      const p = f.world(x, z + j * d)
      const y = ground(p.x, p.z)
      assert.ok(Math.abs(y - (top - j * step)) < 0.003)
      const w = {}
      tyreSurface(p.x, p.z, w)
      assert.ok(Math.abs(w.floor - y - 0.008) < 0.001)
      path.push(p)
    }
    clear(path, site)
  }
})
