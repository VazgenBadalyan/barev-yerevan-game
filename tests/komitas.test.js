import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { komitasFace, komitasWall } from '../src/komitas.js'
import { komitas, komitasParking, komitasWalks } from '../src/komitasPlan.js'
import { elevation } from '../src/elevation.js'

const net = makeNetwork(data)
test('Komitas connects Baghramyan, Barekamutyun and the Lambada approach in driving order', () => {
  let previous = net.nearest(east - 971, south - 809, true)
  const journey = []
  for (const q of komitas) {
    const target = net.nearest(q.x, q.z, true)
    assert.equal(target.edge.street.en, 'Komitas Avenue')
    assert.ok(target.edge.nx > 0 && target.d > target.edge.street.w / 2 + 0.8)
    assert.ok(net.contains(q.x, q.z) && !net.solid(q.x, q.z) && !net.contact(q.x, q.z, 0.8))
    const leg = net.route(previous, target)
    assert.ok(leg.length > 1)
    journey.push(...leg)
    previous = target
  }
  assert.ok(journey.some((p) => Math.hypot(p.x - east + 1858, p.z - south + 1425) < 35))
  assert.ok(journey.some((p) => Math.hypot(p.x - east + 1190, p.z - south + 2088) < 18))
  for (const p of journey) assert.ok(net.contains(p.x, p.z))
  // Without a via point the shortest return cuts south across Arabkir.
  const west = net.nearest(east - 1588, south - 1877, true)
  const back = net.route(net.nearest(east + 654, south - 2369, true), west)
  const down = net.route(west, net.nearest(east - 1155, south - 820, true))
  assert.ok(back.length > 20 && back.some((p) => Math.hypot(p.x - east + 1394, p.z - south + 1984) < 12))
  assert.ok(down.length > 20 && down.some((p) => p.x < east - 1800))
})
test('Komitas pavements, marked parking bays and crossings have clearance', () => {
  const spaces = komitasParking(net)
  assert.ok(spaces.length >= 15 && spaces.length <= 36)
  for (const [i, p] of spaces.entries()) {
    const near = net.nearest(p.x, p.z)
    assert.equal(near.edge.street.en, 'Komitas Avenue')
    assert.ok(near.d - 0.93 >= near.edge.street.marking.max)
    assert.ok(!spaces.slice(0, i).some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 6.2))
    assert.ok(
      !net.data.fixtures.some(
        ([kind, u, v]) => kind === 'crossing' && Math.hypot(east + u / 10 - p.x, south + v / 10 - p.z) < 7,
      ),
    )
  }
  for (const [, x, z, u, v] of komitasWalks)
    for (let i = 0; i <= 50; i++) {
      const a = east + x + ((u - x) * i) / 50,
        c = south + z + ((v - z) * i) / 50,
        r = net.nearest(a, c)
      assert.ok(!net.contact(a, c, 0.52) && !net.solid(a, c) && r.d > r.edge.street.w / 2 + 0.65, [x, i])
    }
})
test('Komitas walls share the atlas, respect shop reservations and have finite geometry', () => {
  const ids = new Set()
  let total = 0
  for (const b of net.blocks)
    for (const [k, p] of b.pts.entries()) {
      if (!komitasFace(b, k)) continue
      ids.add(b.id)
      const q = b.pts[(k + 1) % b.pts.length]
      const width = Math.hypot(q.x - p.x, q.z - p.z)
      const grade = (x) =>
        elevation(
          (q.x + p.x) / 2 + ((q.x - p.x) * x * b.profile.sign) / width,
          (q.z + p.z) / 2 + ((q.z - p.z) * x * b.profile.sign) / width,
        )
      let count = 0
      const f = {
        width,
        panel(x, lo, hi, z, w, tone, kind) {
          count++
          assert.ok([x, lo, hi, z, w, tone, kind].every(Number.isFinite) && lo < hi && w > 0, String(b.id))
        },
        quad(points) {
          count++
          assert.ok(points.flat().every(Number.isFinite))
        },
      }
      const top = Math.max(...b.pts.map((v) => elevation(v.x, v.z))) + b.h
      komitasWall(
        b,
        k,
        f,
        top,
        grade,
        () => true,
        () => assert.fail('Overlapping shop'),
      )
      komitasWall(
        b,
        k,
        f,
        top,
        grade,
        () => false,
        () => {},
      )
      assert.ok(count < 21000)
      total += count / 2
    }
  assert.ok(ids.size >= 110 && total < 550000)
})

test('Komitas photographic studies stay on their own address and the new walking views are clear', () => {
  const signs = new Map()
  for (const b of net.blocks)
    for (const [k, p] of b.pts.entries()) {
      if (!komitasFace(b, k)) continue
      const a = b.pts[(k + 1) % b.pts.length],
        width = Math.hypot(a.x - p.x, a.z - p.z)
      const top = b.h + Math.max(...b.pts.map((t) => elevation(t.x, t.z)))
      const grade = (x) =>
        elevation((p.x + a.x) / 2 + ((a.x - p.x) * x) / width, (p.z + a.z) / 2 + ((a.z - p.z) * x) / width)
      komitasWall(
        b,
        k,
        { width, panel() {}, quad() {} },
        top,
        grade,
        () => false,
        (i) => {
          if (i < 12) return
          assert.ok(!signs.has(i), i)
          signs.set(i, [b.id, k])
        },
      )
    }
  assert.deepEqual(
    [...signs].sort((a, b) => a[0] - b[0]).map((s) => s[1]),
    [
      [50897607, 2],
      [50897607, 0],
      [49863560, 0],
      [49863560, 0],
      [401842306, 9],
      [32401034, 0],
      [49643693, 2],
      [48484741, 1],
      [48484742, 1],
      [49205980, 3],
      [48426826, 3],
      [48426822, 3],
      [48426830, 3],
      [48430094, 3],
      [48430093, 1],
    ],
  )
  for (const {
    lookout: { x, z },
  } of komitas) {
    assert.ok(!net.contact(x, z, 0.79) && !net.solid(x, z))
    const road = net.nearest(x, z)
    assert.ok(road.d > road.edge.street.w / 2 + 0.58)
  }
})

test('The two Komitas lookouts face the correct buildings from clear pavements', () => {
  for (const [name, ids] of [
    ['Komitas · No. 29', [48430093, 48430092]],
    ['Komitas · twin towers', [48481040, 48481108]],
  ]) {
    const { lookout: view } = komitas.find((p) => p.name === name)
    for (const id of ids) {
      const block = net.blocks.find((b) => b.id === id)
      const k = block.profile.front
      const a = block.pts[k],
        b = block.pts[(k + 1) % block.pts.length]
      const dx = (a.x + b.x) / 2 - view.x,
        dz = (a.z + b.z) / 2 - view.z
      const distance = Math.hypot(dx, dz)
      const forward = Math.sin(view.yaw) * dx - Math.cos(view.yaw) * dz
      assert.ok(forward > distance * 0.77 && distance < 70, name + ' ' + id)
      assert.ok(komitasFace(block, k))
    }
  }
})
