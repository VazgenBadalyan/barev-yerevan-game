import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { PlaneGeometry } from 'three'
import { makeNetwork, size } from '../src/streets.js'
import { layout } from '../src/roadMarkings.js'
import { isStreet, joints, look } from '../src/roadPlan.js'
import { kerbArrays, kerbRuns, segments, stone, stoneHeight } from '../src/kerbs.js'
import { groundNet } from '../src/groundMesh.js'
import { kinds, paintArrays, paintPlan, settle } from '../src/roadPaint.js'

const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const signals = map.signals.arms

// Every kerb and every line of one tile, as kentron.js asks for them.
function tile(i, j) {
  const items = map.features(i, j)
  const network = items.filter((f) => isStreet(f)).sort((a, b) => a.w - b.w)
  const fixtures = [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => map.fixtures(i + a, j + b)))
  const zebras = [...new Set(fixtures.filter((p) => p.kind === 'crossing'))]
  const posts = map.fixtures(i, j).filter((p) => p.kind !== 'crossing')
  const joint = joints(network, posts)
  const others = items.filter((f) => (f.type === 'road' && !isStreet(f) && f.en !== 'Republic Square') || f.type === 'driveway' || f.type === 'path')
  const box = { x: i * size, z: j * size, size }
  const runs = (crossed) => kerbRuns(network, joint, others, crossed, box)
  return { network, posts, joint, box, ...paintPlan({ streets: network, joint, zebras, arms: signals, runs, box }) }
}
// The centre, Komitas, Arabkir, the highways and villas at the edge.
const places = [[-43, 20], [-44, 21], [-41, 22], [-40, 23], [-48, 5], [-52, 7], [-36, 24], [-54, 29], [-28, -13], [-36, 0], [-48, 18], [-47, 30]]
const tiles = places.map(([i, j]) => tile(i, j)).filter((t) => t.network.length)
const depth = (walls, x, z) => {
  let best = Infinity
  for (const e of walls) {
    const t = Math.max(0, Math.min(e.l, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    best = Math.min(best, Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.f.w / 2)
  }
  return best
}

test('no kerb stone lies in a street, and people keep room to walk behind it', () => {
  assert.ok(tiles.length >= 10)
  let metres = 0,
    inside = 0
  for (const t of tiles) {
    const walls = segments(t.network)
    for (const q of t.runs)
      for (let s = q.from + 0.1; s < q.to - 0.1; s += 1.5) {
        const x = q.x + q.dx * s + q.ox * 0.08,
          z = q.z + q.dz * s + q.oz * 0.08
        const d = depth(walls, x, z)
        assert.ok(d > -0.4, 'stone on the asphalt at ' + [x, z])
        if (d < -0.1) inside++
        metres += 1.5
      }
  }
  assert.ok(metres > 3000, metres + ' m of kerb')
  // Where two streets run into each other at a flat angle a hand's width is left.
  assert.ok(inside * 1.5 < metres * 0.002, inside + ' places inside a street')
  // passersbyPlan.js walks people from 0.85 m on.
  assert.ok(stone.ramp < 0.7 && stone.height >= 0.1 && stone.height <= 0.15)
})

test('round corners leave mapped trees and lamps on the footway', () => {
  let bends = 0
  for (const t of tiles)
    for (const q of t.joint.bends) {
      bends++
      assert.ok(q.r <= 5)
      for (const p of t.posts) {
        const u = p.x - q.corner.x,
          v = p.z - q.corner.z
        const a = -u * q.a.dz + v * q.a.dx,
          b = u * q.b.dz - v * q.b.dx
        if (a < 0.05 || b < 0.05 || q.r <= 1) continue
        const inCut = u * q.a.dx + v * q.a.dz < Math.hypot(q.from.x - q.corner.x, q.from.z - q.corner.z) && u * q.b.dx + v * q.b.dz < Math.hypot(q.to.x - q.corner.x, q.to.z - q.corner.z)
        if (inCut) assert.ok(Math.hypot(p.x - q.o.x, p.z - q.o.z) < q.r, 'a ' + p.kind + ' on the asphalt at ' + [p.x, p.z])
      }
    }
  assert.ok(bends > 40)
})

test('the kerb goes down at zebras and where cars drive in', () => {
  let checked = 0
  for (const t of tiles)
    for (const zebra of t.zebras)
      for (const q of t.runs) {
        // Where the middle of the zebra meets a straight kerb.
        if (q.ex !== undefined || Math.abs(q.dx * zebra.dx + q.dz * zebra.dz) < 0.95) continue
        const u = zebra.x - q.x,
          v = zebra.z - q.z
        const s = u * q.dx + v * q.dz
        if (Math.abs(v * q.dx - u * q.dz) > 11 || s < q.from || s > q.to) continue
        if (Math.abs(v * q.dx - u * q.dz) > zebra.half + 1) continue
        assert.ok(stoneHeight(q.low, s) <= 0.03)
        checked++
      }
  assert.ok(checked > 10, checked + ' kerbs at zebras')
  assert.ok(stoneHeight([], 5) === stone.height && stoneHeight([[4, 6]], 5) < 0.03)
})

// A plain crossing: a main street from west to east, a side street from north
// to south, lights on the main street.
const node = { x: 0, z: 0 }
const main = { type: 'road', en: 'Main Street', hy: '', w: 13.6, one: 0, pts: [{ x: -90, z: 0 }, node, { x: 90, z: 0 }], marking: layout(13.6, 0) }
const side = { type: 'road', en: 'Side Street', hy: '', w: 9.6, one: 0, pts: [{ x: 0, z: -90 }, node, { x: 0, z: 90 }], marking: layout(9.6, 0) }
const small = { type: 'road', en: '', hy: '', w: 6, one: 0, pts: [{ x: -80, z: 60 }, { x: 80, z: 60 }], marking: layout(6, 0) }
const light = (street, dx, dz, back) => ({ node, edge: { street }, dx, dz, back, x: -dx * back, z: -dz * back })
const arms = [light(main, 1, 0, 7.6), light(main, -1, 0, 7.6), light(side, 0, 1, 9.6), light(side, 0, -1, 9.6)]
const network = [small, side, main]
const joint = joints(network)
const plan = paintPlan({ streets: network, joint, arms, runs: (crossed) => kerbRuns(network, joint, [], crossed) })
const span = (poly, axis) => Math.max(...poly.map((p) => p[axis])) - Math.min(...poly.map((p) => p[axis]))
const paint = plan.shapes.filter((q) => q.kind === kinds.white || q.kind === kinds.yellow)

test('lines are 12 cm wide, bars of a zebra 45 cm, and small streets have neither', () => {
  const along = paint.filter(({ poly }) => poly.every((p) => Math.abs(p[1]) < 6.6 && Math.abs(p[0]) > 8) && span(poly, 0) > 2.9 && span(poly, 1) < 0.2)
  assert.ok(along.length > 20)
  for (const { poly } of along) assert.ok(Math.abs(span(poly, 1) - 0.12) < 0.001 || Math.abs(span(poly, 1) - 0.1) < 0.001)
  const bars = paint.filter(({ poly }) => Math.abs(span(poly, 0) - 2.4) < 0.001 && poly.every((p) => Math.abs(p[0]) < 9))
  assert.ok(bars.length >= 26, bars.length + ' bars')
  for (const { poly } of bars) assert.ok(span(poly, 1) >= 0.4 && span(poly, 1) <= 0.5)
  for (const { poly } of paint) assert.ok(!poly.every((p) => Math.abs(p[1] - 60) < 3.2 && Math.abs(p[0]) > 6), 'paint on the small street')
  assert.equal(look(small).lines, 0)
})

test('the crossing itself stays free of lines, and cars wait at the stop line', () => {
  const inner = paint.filter(({ poly }) => poly.some((p) => Math.abs(p[0]) < 4.7 && Math.abs(p[1]) < 6.7))
  assert.equal(inner.length, 0)
  // Cars come from the west on the southern half and stop 7.6 m before.
  const stop = paint.find(({ poly }) => poly.every((p) => p[0] <= -7.6 && p[0] >= -8.1 && p[1] > -0.2) && span(poly, 1) > 3)
  assert.ok(stop, 'no stop line from the west')
  // The painted zebra lies between that line and the crossing.
  const west = plan.zebras.find((q) => q.x < 0 && Math.abs(q.z) < 1)
  assert.ok(west && west.x - west.depth / 2 > -7.7 && west.x + west.depth / 2 < -4.5)
})

test('a mapped zebra under the first waiting car moves in front of it', () => {
  const [near, far] = settle([{ x: -11, z: 0, angle: 0, value: 130 }, { x: -40, z: 0, angle: 0, value: 130 }], arms)
  assert.ok(near.x - near.depth / 2 >= -7.65 && near.x < -5)
  assert.equal(far.x, -40)
})

test('kerbs and paint lie on the slope of the ground and show their front to the sky', () => {
  const cuts = 48
  const geometry = new PlaneGeometry(size, size, cuts, cuts)
  const pos = geometry.attributes.position
  for (let n = 0; n < pos.count; n++) pos.setZ(n, 0.05 * pos.getX(n) + 2 * Math.sin(pos.getY(n) / 17))
  geometry.computeVertexNormals()
  const net = groundNet(geometry, size, cuts)
  const { position } = paintArrays(plan.shapes, net, -size / 2, -size / 2)
  assert.ok(position.length > 3000)
  for (let n = 0; n < position.length; n += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = position.slice(n, n + 9)
    const turn = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    assert.ok(turn > -1e-6, 'a shape shows its back')
    const u = (ax + bx + cx) / 3,
      v = (ay + by + cy) / 3
    assert.ok(Math.abs(net.height(u + size / 2, size / 2 - v) - (az + bz + cz) / 3) < 0.002, 'a shape floats or sinks')
  }
  const kerb = kerbArrays(plan.runs, net, -size / 2, -size / 2)
  for (let n = 0; n < kerb.position.length; n += 3) {
    const h = kerb.position[n + 2] - net.height(kerb.position[n] + size / 2, size / 2 - kerb.position[n + 1])
    assert.ok(h > -0.06 && h < 0.16, 'stone ' + h.toFixed(3) + ' m above the street')
  }
  for (let n = 0; n < kerb.index.length; n += 3) {
    const [a, b, c] = kerb.index.slice(n, n + 3).map((k) => kerb.position.slice(k * 3, k * 3 + 2))
    assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > -1e-4, 'a stone shows its inside')
  }
})

test('lines go on across the border of two tiles', () => {
  const box = (x) => paintPlan({ streets: network, joint, arms, box: { x, z: -72, size } })
  const key = ({ kind, poly }) => kind + ':' + poly.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ')
  const right = new Set(box(20).shapes.map(key))
  const shared = box(20 - size).shapes.filter(({ poly }) => poly.some((p) => p[0] > 20.01) && poly.some((p) => p[0] < 19.99))
  assert.ok(shared.length > 2)
  for (const q of shared) assert.ok(right.has(key(q)), 'cut at the border: ' + key(q))
})

test('streets with a name have a kerb even when narrow, yard drives and dead ends have none', () => {
  const road = (en, w) => ({ type: 'road', en, w })
  assert.ok(isStreet(road('Proshyan Street', 4.5)) && isStreet(road('', 6)))
  for (const f of [road('', 4.5), road('Zakian Street 1st lane', 4.6), road('Nersisyan deadlock', 4.6), road('Kond Street', 3), road('Republic Square', 12)]) assert.ok(!isStreet(f), f.en)
})

test('two carriageways that nearly touch have no stones between them', () => {
  const lane = (z, en) => ({ type: 'road', en, hy: '', w: 7, one: 1, pts: [{ x: -50, z }, { x: 50, z }], marking: layout(7, 1) })
  const between = (gap) => {
    const pair = [lane(0, 'North Side'), lane(7 + gap, 'South Side')]
    return kerbRuns(pair, joints(pair), []).filter((q) => q.z > 1 && q.z < 6 + gap).length
  }
  assert.equal(between(0.3), 0)
  assert.equal(between(2), 2)
})
