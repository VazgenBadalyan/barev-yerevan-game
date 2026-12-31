import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, insidePolygon, size, east, south } from '../src/streets.js'
import { vegetation } from '../src/vegetation.js'
import { grow, kinds, nameOf, species, tuft } from '../src/treeShapes.js'
import { assign, capped, gardenTrees, lawns, limed, lowPlants, species as kindAt, steepness, streetRows, streetTree, wildPlants } from '../src/treePlan.js'
import { frame } from '../src/sites.js'
import { designed } from '../src/yardPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
// Mashtots, Abovyan, Komitas, Sayat-Nova, a park, private houses in the south, Tumanyan.
const spots = [[-6278, 3086], [-6122, 3644], [-6332, 559], [-5561, 3022], [-6473, 2361], [-3577, -2099], [-5133, 3790], [-5800, 3300]]
const tiles = [...new Set(spots.flatMap(([x, z]) => [0, 1].map((k) => Math.floor(x / size) + k + ',' + Math.floor(z / size))))].map((q) => {
  const [i, j] = q.split(',').map(Number),
    items = net.features(i, j)
  const rows = streetRows(net, i, j, items),
    gardens = gardenTrees(net, i, j, items)
  const entries = items.flatMap((b) => b.profile?.entrances ?? [])
  return { i, j, items, rows, gardens, entries, low: lowPlants(net, i, j, items, { entries, trees: rows }) }
})
const roadDistance = (x, z, skip) => {
  let best = Infinity
  for (const e of net.near(x, z)) {
    if (skip?.(e.street)) continue
    const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    best = Math.min(best, Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2)
  }
  return best
}

test('Trees stand in rows beside green streets, off the road and off the zebra', () => {
  let n = 0
  for (const { i, j, rows } of tiles) {
    const zebras = net.fixtures(i, j).filter((q) => q.kind === 'crossing')
    for (const [x, z, h] of rows) {
      n++
      assert.ok(roadDistance(x, z) > 0.7, 'on the road at ' + x + ', ' + z)
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 1.3), 'too close to a wall at ' + x + ', ' + z)
      assert.ok(zebras.every((q) => Math.hypot(q.x - x, q.z - z) > 4), 'on a crossing at ' + x + ', ' + z)
      assert.ok(h > 3 && h < 18, 'a tree of ' + h + ' m')
    }
  }
  assert.ok(n > 300, 'only ' + n + ' trees in ' + tiles.length + ' tiles')
})

test('A person can pass between a row tree and the house', () => {
  for (const { rows } of tiles)
    for (const [x, z] of rows) {
      const q = net.nearest(x, z)
      const ox = x - q.x, oz = z - q.z, l = Math.hypot(ox, oz) || 1
      // One metre behind the trunk nothing stands in the way.
      assert.ok(!net.solid(x + (ox / l) * 1.1, z + (oz / l) * 1.1), 'no way past ' + x + ', ' + z)
    }
})

test('Rows of the same street keep their places from visit to visit, and no two trees share one', () => {
  for (const { i, j, items, rows } of tiles) {
    assert.deepEqual(streetRows(net, i, j, items), rows)
    for (const [x, z] of rows) assert.ok(Math.floor(x / size) === i && Math.floor(z / size) === j)
  }
})

test('Each avenue has its own tree, and planes are for the big ones', () => {
  const street = (en) => net.edges.find((e) => e.street.en === en).street
  for (const en of ['Mesrop Mashtots Avenue', 'Abovyan Street', 'Marshal Baghramyan Avenue', 'Sayat-Nova Avenue']) assert.equal(streetTree(street(en)), kinds.plane, en)
  assert.equal(streetTree(street('Tumanyan Street')), kinds.elm)
  const count = {}
  for (const e of net.edges) if (e.street.w < 7 && e.street.en) count[streetTree(e.street)] = (count[streetTree(e.street)] ?? 0) + 1
  const all = Object.values(count).reduce((a, b) => a + b, 0)
  assert.ok(Object.keys(count).length >= 5, 'small streets have too few kinds of trees')
  assert.ok((count[kinds.plane] ?? 0) / all < 0.35, 'planes are everywhere again')
})

test('Generic trees get a species by place, trees with a name keep it', () => {
  const seen = { park: new Set(), garden: new Set(), yard: new Set() }
  for (let k = 0; k < 400; k++) for (const ground in seen) seen[ground].add(kindAt(k * 13.7, k * 5.1, { ground }))
  assert.ok(seen.park.has(kinds.pine) && seen.park.has(kinds.thuja))
  assert.ok(seen.garden.has(kinds.fruit) && !seen.garden.has(kinds.plane))
  const wet = new Set(Array.from({ length: 200 }, (_, k) => kindAt(k * 7.3, k, { water: true })))
  assert.ok(wet.has(kinds.willow))
  const { items } = tiles[0],
    x = tiles[0].i * size + 20,
    z = tiles[0].j * size + 20
  const list = [[x, z, 12, kinds.poplar], [x + 9, z, 8, kinds.spruce], [x + 18, z, 9, kinds.maple], [x + 27, z, 25, 1]]
  assign(list, net, items)
  assert.deepEqual(list.slice(0, 3).map((t) => t[3]), [kinds.poplar, kinds.spruce, kinds.maple])
  assert.ok(list[3][2] <= 21 && list.every((t) => t[4] === 0 || t[4] === 1))
  assert.equal(capped(kinds.fruit, 14), 5.6)
})

test('Whitewash belongs to whole streets, not to single trees by chance', () => {
  const names = new Map()
  for (const e of net.edges) {
    if (!e.street.en || e.street.w >= 16) continue
    const old = names.get(e.street.en) ?? limed(e.street)
    assert.equal(limed(e.street), old, e.street.en)
    names.set(e.street.en, old)
  }
  const share = [...names.values()].filter(Boolean).length / names.size
  assert.ok(share > 0.2 && share < 0.65, 'share of limed streets: ' + share)
})

test('Hedges and bushes leave roads, paths, doorways and walls alone', () => {
  let hedges = 0, bushes = 0
  for (const { i, j, low, items, entries } of tiles) {
    const paths = items.filter((f) => f.type === 'path')
    for (const [x, z, h, kind] of low) {
      kind === kinds.hedge ? hedges++ : bushes++
      assert.ok(kind >= kinds.bush && h > 0.4 && h < 2.6)
      assert.ok(roadDistance(x, z) > 0.6, 'on a road at ' + x + ', ' + z)
      assert.ok(!net.solid(x, z), 'inside a house at ' + x + ', ' + z)
      for (const e of entries) assert.ok(Math.hypot(e.x - x, e.z - z) > 1.9, 'in a doorway at ' + x + ', ' + z)
      for (const f of paths)
        for (let k = 1; k < f.pts.length; k++) {
          const a = f.pts[k - 1], b = f.pts[k], dx = b.x - a.x, dz = b.z - a.z
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
          assert.ok(Math.hypot(x - a.x - t * dx, z - a.z - t * dz) > f.w / 2 + 0.4, 'on a path at ' + x + ', ' + z)
        }
    }
    assert.ok(low.length < 420, 'too many in tile ' + i + ', ' + j)
  }
  assert.ok(hedges > 60 && bushes > 60, hedges + ' hedges, ' + bushes + ' bushes')
})

test('Wild bushes grow on slopes and waste land, never where people walk, live or water the grass', () => {
  // The gorge below Kievyan, the gorge at Halabyan, the plain at Ulnetsi, Mashtots.
  const places = { gorge: [-6470, -1040], cliff: [-6262, -1100], slope: [-8566, 1212], plain: [-4686, -1858], avenue: [-6278, 3086] }
  const count = {}
  for (const [name, [x, z]] of Object.entries(places)) {
    count[name] = 0
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const i = Math.floor(x / size) + a, j = Math.floor(z / size) + b,
        items = net.features(i, j), entries = items.flatMap((f) => f.profile?.entrances ?? [])
      const all = wildPlants(net, i, j, items, { entries })
      assert.deepEqual(wildPlants(net, i, j, items, { entries }), all, 'other bushes on the second visit')
      const paths = items.filter((f) => f.type === 'path'), parks = items.filter((f) => f.type === 'park' && f.w !== 2)
      count[name] += all.length
      for (const [u, v, h, kind] of all) {
        assert.ok([kinds.bush, kinds.scrub, kinds.weeds].includes(kind) && h > 0.4 && h < 4)
        assert.ok(roadDistance(u, v) > 3.5, 'too near a road at ' + u + ', ' + v)
        assert.ok(!net.solid(u, v) && !net.contact(u, v, 6), 'too near a wall at ' + u + ', ' + v)
        assert.ok(!designed(u, v), 'in a place built by hand at ' + u + ', ' + v)
        for (const e of entries) assert.ok(Math.hypot(e.x - u, e.z - v) > 6.5, 'before a door at ' + u + ', ' + v)
        for (const f of paths) for (let k = 1; k < f.pts.length; k++) {
          const a = f.pts[k - 1], b = f.pts[k], dx = b.x - a.x, dz = b.z - a.z
          const t = Math.max(0, Math.min(1, ((u - a.x) * dx + (v - a.z) * dz) / (dx * dx + dz * dz || 1)))
          assert.ok(Math.hypot(u - a.x - t * dx, v - a.z - t * dz) > f.w / 2 + 1, 'on a path at ' + u + ', ' + v)
        }
        if (steepness(u, v) < 0.1) assert.ok(!parks.some((f) => insidePolygon(f.pts, u, v)), 'in a watered park at ' + u + ', ' + v)
      }
      assert.ok(all.length < 260, all.length + ' in one tile')
    }
  }
  assert.ok(count.gorge > 120 && count.slope > 120, JSON.stringify(count))
  assert.ok(count.plain > 20 && count.avenue < 40, JSON.stringify(count))
})

test('Fruit trees stand behind private houses, clear of the street', () => {
  const all = tiles.flatMap((t) => t.gardens)
  assert.ok(all.length > 5)
  for (const [x, z] of all) assert.ok(!net.solid(x, z) && roadDistance(x, z) > 2)
})

test('Grass grows on lawns only', () => {
  const lawn = lawns(net)
  let green = 0
  for (const { i, j, items } of tiles) {
    const water = items.filter((f) => f.type === 'park' && f.w === 2)
    for (let a = 1; a < size; a += 5.3)
      for (let b = 1; b < size; b += 5.3) {
        const x = i * size + a, z = j * size + b
        const g = lawn(x, z)
        assert.ok(g >= 0 && g <= 1)
        if (!g) continue
        green++
        assert.ok(roadDistance(x, z) > 0.3 && !net.solid(x, z) && vegetation(x - east, z - south) > 0.2)
        assert.ok(!water.some((f) => insidePolygon(f.pts, x, z)))
      }
  }
  assert.ok(green > 50)
  // The middle of Mashtots and its pavement.
  const e = net.edges.find((e) => e.street.en === 'Mesrop Mashtots Avenue' && e.length > 40)
  for (let t = 2; t < e.length; t += 3) for (const o of [0, e.street.w / 2 + 1.5]) assert.equal(lawn(e.a.x + e.nx * t - e.nz * o, e.a.z + e.nz * t + e.nx * o), 0)
})

test('A house makes a yard around it, a fence or a bench does not', () => {
  const city = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))),
    lawn = lawns(city)
  // The lawn at Ghapantsian Street, nine metres from the next house.
  const [x, z] = [-6234, -941]
  assert.ok(lawn(x, z) > 0 && !lawn.yard(x, z))
  const wall = { x, z: z + 3, w: 4, d: 0.09, angle: 0, top: 200 }
  city.registerSite(frame(0, 0, 0), [wall])
  assert.ok(city.contact(x, z, 7), 'the fence is there')
  assert.ok(!lawn.yard(x, z), 'the lawn before a fence went bare')
  // Every wall of a house has its yard, also across the border of two tiles.
  let houses = 0
  for (const b of tiles[0].items.filter((f) => f.type === 'block')) {
    const [a, c] = b.pts
    assert.ok(lawn.yard((a.x + c.x) / 2 + 0.5, (a.z + c.z) / 2 + 0.5))
    houses++
  }
  assert.ok(houses > 3)
})

test('Every species has a light version for the distance with the same crown', () => {
  for (const [name, kind] of Object.entries(kinds)) {
    const key = nameOf(kind)
    assert.ok(species[key], name)
    for (let v = 0; v < species[key].variants; v++) {
      const near = grow(key, v, true),
        middle = grow(key, v, false)
      assert.ok(near.triangles < 1900, name + ' has ' + near.triangles + ' triangles')
      assert.ok(middle.triangles <= near.triangles / 2.8, name + ' is not lighter from afar')
      const top = (g) => g.position.reduce((m, y, k) => (k % 3 === 1 ? Math.max(m, y) : m), 0)
      const wide = (g) => g.position.reduce((m, y, k) => (k % 3 === 1 ? m : Math.max(m, Math.abs(y))), 0)
      assert.ok(Math.abs(top(near) - top(middle)) < 0.12 * species[key].h + 0.25, name + ' changes its height')
      assert.ok(Math.abs(wide(near) - wide(middle)) < 0.3 * wide(near), name + ' changes its width')
      for (const g of [near, middle]) {
        assert.ok(g.position.every(Number.isFinite) && g.normal.every(Number.isFinite), name)
        assert.ok(g.index.every((k) => k < g.position.length / 3), name)
        assert.ok(g.uv.every((q) => q >= 0 && q <= 1), name)
      }
    }
  }
  assert.ok(tuft().triangles <= 8)
})

test('the flat pictures of far trees get every value that the leaves are cut out with', () => {
  // One value left out hid all trees beyond a hundred metres, without any error.
  const text = readFileSync(new URL('../src/foliage.js', import.meta.url), 'utf8')
  const common = text.slice(text.indexOf('const common'), text.indexOf('float share('))
  const names = [...common.matchAll(/varying \w+ ([^;]+);/g)].flatMap((q) => q[1].split(',').map((n) => n.trim()))
  assert.ok(names.length >= 5)
  const card = text.slice(text.indexOf('export function cardMaterial'))
  for (const name of names) assert.match(card, new RegExp(`${name} = `), name)
})

test('Yard checks see a short wall across a drawing seam and keep the strict distance limit', () => {
  // The building appears only in the tile on the negative side of x=0.
  const house = { type:'block', id:1, profile:{}, h:5, pts:[
    { x:-5, z:4 }, { x:-1, z:4 }, { x:-1, z:7 }, { x:-5, z:7 },
  ] }
  const lawn = lawns({ features:(i,j) => i===-1 && j===0 ? [house] : [] })
  assert.ok(lawn.yard(1.39999, 5))
  assert.ok(!lawn.yard(1.4, 5))
  assert.ok(!lawn.yard(1.40001, 5))
  assert.ok(lawn.yard(.5, 8))
  assert.ok(!lawn.yard(1, 9))
})
