import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import made from '../src/carWalls.json' with { type: 'json' }
import { carWall, carWalls } from '../src/carWalls.js'
import { elevation } from '../src/elevation.js'
import { crossingsOf } from '../src/walkPlan.js'
import { signalHeads } from '../src/signalHeads.js'
import { standing, trunks } from '../src/standing.js'
import * as city from '../src/streets.js'
import { ground } from '../src/terrain.js'

const file = (name) => readFileSync(new URL('../public/map/' + name, import.meta.url), 'utf8')
globalThis.window = {}
globalThis.location = { search: '', hash: '' }
globalThis.fetch = async (url) => new Response(file(/roofs/.test(url) ? 'roofs.json' : 'kentron.json'))
await city.loadStreets()

const flat = () => 0
const empty = () => carWalls({ boxes: Array.from({ length: 7 }, () => []), posts: Array.from({ length: 4 }, () => []) })
const lamp = (x, z) => [[x, 3.33, z, 0.117, 6.66, 0.117, 0, 0], [x, 0.44, z, 0.25, 0.88, 0.25, 0, 0], [x, 6.68, z, 0.75, 0.16, 0.41, 0, 0]]

test('A lamp is one thing for a car, as wide as its foot and as high as its mast', () => {
  const list = standing(lamp(5, 7), flat)
  assert.equal(list.length, 1)
  const [o] = list
  assert.deepEqual([o.x, o.z, o.w, o.d], [5, 7, 0.125, 0.125])
  assert.ok(Math.abs(o.low) < 1e-9 && Math.abs(o.top - 6.66) < 1e-9)
  assert.ok(Math.abs(standing(lamp(5, 7), () => 30)[0].top - 36.66) < 1e-9, 'on a hill')
})

test('A car takes a kerb and passes under a sign, and two benches stay two', () => {
  assert.deepEqual(standing([[0, 0.1, 0, 3, 0.3, 3, 0, 0], [0, 2.4, 0, 1, 0.5, 0.2, 0, 0]], flat), [])
  const bench = (x) => [[x, 0.45, 0, 1.8, 0.08, 0.5, 0, 0], [x - 0.7, 0.22, 0, 0.08, 0.44, 0.4, 0, 0], [x + 0.7, 0.22, 0, 0.08, 0.44, 0.4, 0, 0]]
  assert.equal(standing([...bench(0), ...bench(3)], flat).length, 2)
})

test('What is turned stops a car where it is drawn', () => {
  // Four metres long and turned by 30 degrees, the way three.js turns it.
  const hit = empty(), a = Math.PI / 6
  hit.bring(1, standing([[0, 0.5, 0, 4, 1, 0.2, a, 0]], flat))
  const end = new T.Vector3(1.8, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), a)
  assert.ok(hit(end.x, end.z, 0.3, 0))
  assert.equal(hit(end.x, -end.z, 0.3, 0), null)
})

test('A trunk stops a car, as thick as the tree is drawn', () => {
  const tree = (x, z, h, kind, width) => Object.assign([x, z, h, kind], width && { card: { width } })
  const hit = empty()
  hit.bring(1, trunks([tree(0, 0, 14, 1), tree(20, 0, 2, 2)], () => 12))
  // About 30 cm around the middle of a plane of 14 metres, and nothing up in its crown.
  assert.ok(hit(1.15, 0, 0.93, 12))
  assert.equal(hit(1.3, 0, 0.93, 12), null)
  assert.ok(hit(20.9, 0, 0.93, 12), 'a young poplar')
  assert.equal(hit(20, 0, 0.93, 30), null)
  // The card of a tree in the street says how much wider it is drawn.
  const [thin, wide] = trunks([tree(0, 0, 10, 1, 0.84), tree(0, 0, 10, 1, 1.14)], () => 0)
  assert.ok(thin.w < 0.16 && wide.w > 0.2)
  for (const kind of [0, 1, 2, 3, 4]) assert.ok(trunks([tree(0, 0, 10, kind)], () => 0)[0].w > 0.09)
})

test('Things come with their block of the city and go with it', () => {
  const hit = empty()
  // On the border, so both blocks have something in the same square of the map.
  hit.bring(1, standing(lamp(143.8, 20), flat))
  hit.bring(2, standing(lamp(144.4, 21), flat))
  assert.ok(hit(143.8, 19.5, 0.93, 0) && hit(144.4, 21.5, 0.93, 0))
  hit.take(1)
  assert.equal(hit(143.8, 19.5, 0.93, 0), null)
  assert.ok(hit(144.4, 21.5, 0.93, 0))
  hit.bring(2, standing(lamp(150, 21), flat))
  assert.equal(hit(144.4, 21.5, 0.93, 0), null, 'a block that is built again leaves nothing behind')
  hit.take(2)
  hit.take(2)
  assert.equal(hit(150, 21, 0.93, 0), null)
})

test('Every traffic light in the city stops a car, and none of them closes a street', () => {
  const boxes = []
  signalHeads(new T.Group(), boxes, () => true)
  const masts = boxes.filter(([, , , w, h]) => h > 4 && w < 0.13).map(([x, , z]) => [x, z])
  assert.ok(masts.length > 300, masts.length + '')
  const hit = empty()
  hit.bring(1, standing(boxes, elevation))
  for (const [x, z] of masts) assert.ok(hit(x + 0.5, z, 0.93, elevation(x, z)), x + ' ' + z)
  for (const e of city.streets.edges) {
    if (!e.street.en) continue
    for (let k = 0; k < e.length; k += 1.5)
      for (const q of [0, 1.7, -1.7]) {
        if (Math.abs(q) > e.street.w / 2 - 1.2) continue
        const x = e.a.x + e.nx * k - e.nz * q, z = e.a.z + e.nz * k + e.nx * q
        assert.equal(hit(x, z, 0.93, ground(x, z)), null, e.street.en + ' ' + x + ' ' + z)
      }
  }
})

test('The list has no traffic lights of its own, because they move when a street changes', () => {
  const [dx, dz, w, d, , , h] = made.boxes, found = []
  let x = 0, z = 0
  for (let i = 0; i < w.length; i++) {
    x += dx[i]
    z += dz[i]
    if (Math.max(w[i], d[i]) < 8 && [626, 417, 324].some((v) => Math.abs(h[i] - v) < 3)) found.push([x / 100, z / 100])
  }
  assert.deepEqual(found, [])
  for (const c of crossingsOf(city.streets)) for (const p of c.posts) if (p && Math.hypot(p.x + 6400, p.z - 3622) < 30)
    assert.equal(carWall(p.x, p.z, 0.3, ground(p.x, p.z)), null, 'before its block is there')
})
