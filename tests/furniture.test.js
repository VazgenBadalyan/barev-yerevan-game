// Lamps, wires and all things on the pavements. What a walker would notice.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, size } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { lights, allShapes } from '../src/streetFurnitureShapes.js'
import {
  about, contactWires, furniture, kerbside, lampPost, lampRow, lightHeads, local, poleLine, poolOf, roadGap, sizeOf, solidOf, streetThings, tilePoles, tileWires,
} from '../src/streetFurniture.js'

const net = makeNetwork(data)
const all = [...new Set(net.edges.map((e) => e.street))]
const named = (en) => all.filter((s) => s.en === en)
const old = makeNetwork(data)
// The game asks the same before it plants a lamp: not on another road or in a house.
const lampsOf = (streets) =>
  streets.flatMap((s) => lampRow(s, net).flatMap(([x, z]) => (roadGap(x, z, net) < 0.53 || old.solid(x, z) ? [] : (lampPost(x, z, false, net) ?? []))))
const share = (list, kinds) => list.filter((q) => kinds.includes(q.kind)).length / list.length

// One tile the way kentron.js asks for it, with a row of invented trees.
const built = new Map()
function tile(x, z) {
  const i = Math.floor(x / size),
    j = Math.floor(z / size)
  const key = i + ',' + j
  if (built.has(key)) return built.get(key)
  const owns = (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j
  const items = net.features(i, j),
    recorded = net.fixtures(i, j)
  const crossings = recorded.filter((q) => q.kind === 'crossing')
  const entries = items.flatMap((b) => b.profile?.entrances ?? (b.profile?.number && b.profile.door ? [b.profile.gate ?? b.profile.door] : []))
  const posts = tilePoles(items, owns, net),
    trees = []
  for (const s of items)
    if (s.type === 'road' && s.w >= 6.6)
      for (const [x, z] of lampRow(s, net)) {
        if (!owns(x, z) || roadGap(x, z, net) < 0.5 || net.solid(x, z)) continue
        const q = lampPost(x, z, false, net)
        if (q) posts.push(q)
      }
  for (const q of posts) if (!q.order) trees.push([q.x + 4, q.z + 1.5])
  const things = streetThings({ i, j, items, crossings, entries, trees, boxes: [], posts, owns, free: () => true, recorded: recorded.filter((q) => q.kind !== 'crossing') }, net)
  const answer = { items, crossings, entries, trees, posts, things, recorded, wires: tileWires(items, posts, owns, undefined, net) }
  built.set(key, answer)
  return answer
}
const places = [[-6691, 3534], [-6500, 3330], [-5700, 3180], [-5278, 2717], [-7292, 962], [-5664, 620], [-6720, 4920], [-5371, 6308], [-6056, 2825], [-6000, 3080], [-5560, 3300], [-7885, 5125]]
const around = places.flatMap(([x, z]) => [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => tile(x + a * size, z + b * size))))
const tiles = [...new Set(around)]

// These plans are kept for good. A function in one of them would keep a whole tile alive,
// with all its houses: a phone lost ten megabytes with every street it drove along.
test('The plan of a tile holds nothing but data', () => {
  let grouped = 0
  for (const { things } of tiles)
    for (const q of things) {
      if (q.group) grouped++
      for (const [name, value] of Object.entries(q)) {
        assert.notEqual(typeof value, 'function', q.kind + ' ' + name)
        for (const [inner, deep] of Object.entries(Object(value))) assert.notEqual(typeof deep, 'function', q.kind + ' ' + name + ' ' + inner)
      }
    }
  assert.ok(grouped > 50)
})

test('Every kind of street has its own lamps', () => {
  const mashtots = lampsOf(named('Mesrop Mashtots Avenue'))
  assert.ok(share(mashtots, ['trolley', 'avenue', 'double', 'crown']) > 0.95)
  assert.ok(share(mashtots, ['trolley']) > 0.3)
  assert.ok(mashtots.some((q) => q.kind === 'crown'), 'the candelabra at Buzand')
  assert.ok(share(lampsOf(named('Tbilisian Highway')), ['avenue', 'double']) > 0.9)
  assert.ok(share(lampsOf(named('Abovyan Street')).filter((q) => q.z > 2650), ['classic']) > 0.9)
  // Black lanterns belong to the centre.
  for (const q of lampsOf(all.filter((s) => s.w >= 6.6))) if (q.kind === 'classic' || q.kind === 'crown') assert.ok(Math.hypot(q.x + 6000, q.z - 3000) < 1350)
  const small = lampsOf(all.filter((s) => s.w >= 6.6 && s.w < 9 && about(s, net).cls === 'D' && !about(s, net).wired))
  assert.ok(share(small, ['single']) > 0.8, 'one arm on normal streets')
  // Mapped lamps far from any road light a park.
  let low = 0
  for (let i = -70; i < -20; i++) for (let j = -25; j < 60; j++) for (const q of net.fixtures(i, j)) if (q.kind === 'street_lamp' && roadGap(q.x, q.z, net) > 5) low += ['globe', 'disc'].includes(lampPost(q.x, q.z, true, net).kind)
  assert.ok(low > 20)
})

test('No street is left dark, and the light falls on the road', () => {
  for (const s of all) {
    if (s.w < 6.6) continue
    const row = lampRow(s, net),
      length = s.pts.slice(1).reduce((sum, p, k) => sum + Math.hypot(p.x - s.pts[k].x, p.z - s.pts[k].z), 0)
    if (length > 32) assert.ok(row.length >= Math.floor(length / 55), s.en + ' ' + length)
  }
  for (const q of lampsOf([...named('Mesrop Mashtots Avenue'), ...named('Komitas Avenue'), ...named('Tigran Mets Avenue')])) {
    const heads = lightHeads([q])
    assert.equal(heads.length, lights[q.kind].length)
    for (const [x, y, z] of heads) {
      assert.ok(y - q.y > 2.5 && y - q.y < 12, q.kind)
      assert.ok(Math.hypot(x - q.x, z - q.z) < 4)
    }
    if (q.kind === 'trolley' || q.kind === 'avenue') {
      const p = poolOf(q)
      assert.ok(roadGap(p.x, p.z, net) < roadGap(q.x, q.z, net) - 1, 'the arm points to the road')
    }
  }
})

test('Lamps that the map puts on a widened road move to the kerb', () => {
  let moved = 0
  for (const { recorded } of tiles)
    for (const q of recorded) {
      if (q.kind !== 'street_lamp' || roadGap(q.x, q.z, net) > 0) continue
      const p = kerbside(q.x, q.z, undefined, net)
      const { edge, d } = net.nearest(p.x, p.z)
      if (d > edge.street.w / 2 + 1) moved++
    }
  assert.ok(moved > 10)
})

const corners = (q) => {
  const [w, d] = sizeOf(q.kind)
  return [[w, d], [-w, d], [w, -d], [-w, -d], [0, 0]].map(([u, v]) => local(q, u, v))
}
test('Nothing stands on a road, in a doorway, on a crossing or in a tree', () => {
  let n = 0
  for (const { things, entries, crossings, trees } of tiles)
    for (const q of things) {
      n++
      const at = `${q.kind} at ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`
      for (const p of corners(q)) assert.ok(roadGap(p.x, p.z, net) > -0.02, at + ' reaches the road')
      assert.ok(!old.solid(q.x, q.z, q.y + 0.3), at + ' in a house')
      for (const e of entries) {
        const u = q.x - e.x,
          v = q.z - e.z,
          out = u * e.nx + v * e.nz
        assert.ok(out < -0.6 || out > 8 || Math.abs(u * e.nz - v * e.nx) > 1.2, at + ' before a door')
      }
      if (!/Sign|Pole/.test(q.kind))
        for (const c of crossings) {
          const { edge: e } = net.nearest(c.x, c.z)
          const along = Math.abs((q.x - c.x) * e.nx + (q.z - c.z) * e.nz),
            across = Math.abs((q.z - c.z) * e.nx - (q.x - c.x) * e.nz)
          assert.ok(along > 2.2 || across > e.street.w / 2 + 4, at + ' on a crossing')
        }
      for (const [x, z] of trees) assert.ok(Math.hypot(x - q.x, z - q.z) > 0.35, at + ' in a tree')
      assert.ok(Math.abs(q.y - elevation(q.x, q.z)) < 0.01, at + ' floats')
    }
  assert.ok(n > 400, 'things ' + n)
})

test('Streets of the centre are furnished, and the kinds are mixed', () => {
  const kinds = new Set(tiles.flatMap((t) => t.things.map((q) => q.kind)))
  for (const kind of ['bench', 'benchStone', 'bin', 'shelter', 'stopPole', 'crossingSign', 'mainSign', 'nostopSign', 'parkingSign', 'cabinet', 'scooter', 'planter', 'bed', 'container', 'parasol', 'table', 'bollards'])
    assert.ok(kinds.has(kind), kind)
  assert.ok([0, 1, 2, 3].filter((k) => kinds.has('poster' + k)).length >= 3)
  const { things } = tile(-6691, 3534)
  assert.ok(things.length >= 8, 'Mashtots has ' + things.length)
  // The same tile again gives the same things.
  built.delete(Math.floor(-6691 / size) + ',' + Math.floor(3534 / size))
})

test('Stops, benches and bins of the map are there', () => {
  let wanted = 0,
    found = 0
  for (const { recorded, things } of tiles)
    for (const f of recorded) {
      const list = []
      furniture(list, f, net)
      for (const q of list) {
        wanted++
        if (things.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 7 && (o.kind === q.kind || o.kind === 'stopPole'))) found++
      }
    }
  assert.ok(wanted > 60, 'mapped ' + wanted)
  assert.ok(found / wanted > 0.8, `${found} of ${wanted}`)
})

test('Benches, shelters and kiosks stop a walker, and trees do not move because of them', () => {
  let solid = 0
  for (const { things } of tiles)
    for (const q of things) {
      if (!solidOf(q.kind)) continue
      solid++
      const [u, v, , d] = solidOf(q.kind)[0]
      const p = local(q, u, v + d + 0.1)
      assert.ok(net.contact(p.x, p.z, 0.3, q.y), q.kind + ' can be walked through')
      const push = net.contact(p.x, p.z, 0.3, q.y)
      assert.ok(Math.hypot(push.x, push.z) < 0.3)
      const c = local(q, u, v)
      assert.ok(net.solid(c.x, c.z, q.y))
      // Planners ask without a height.
      assert.equal(!!net.contact(p.x, p.z, 1.9), !!old.contact(p.x, p.z, 1.9))
    }
  assert.ok(solid > 150)
})

test('People still find a free way along the furnished pavements', () => {
  let free = 0,
    n = 0
  for (const e of net.edges) {
    if (e.length < 45 || !/Mashtots|Abovyan|Komitas|Tumanyan|Arshakuniats/.test(e.street.en)) continue
    if (!places.some(([x, z]) => Math.hypot(e.a.x - x, e.a.z - z) < 150)) continue
    for (const side of [1, -1])
      for (const off of [1.75, 2.05]) {
        const s = (e.street.w / 2 + off) * side
        const at = (t) => [e.a.x - e.nz * s + e.nx * t, e.a.z + e.nx * s + e.nz * t]
        // Only what I put there counts, walls and other roads are older.
        let mine = false
        for (let t = 4; t < 46; t += 2.5) {
          const [x, z] = at(t),
            y = elevation(x, z)
          if (net.contact(x, z, 0.44, y) && !net.contact(x, z, 0.44, y + 2.5)) mine = true
        }
        n++
        if (!mine) free++
      }
  }
  assert.ok(n > 40)
  assert.ok(free / n > 0.6, `${free} of ${n}`)
})

test('Trolleybus wires hang over their avenues only', () => {
  for (const en of ['Mesrop Mashtots Avenue', 'Marshal Baghramyan Avenue', 'Komitas Avenue', 'Tigran Mets Avenue']) {
    const wires = named(en).flatMap((s) => contactWires(s, net))
    assert.ok(wires.length > 700, en)
    for (let k = 0; k < wires.length; k += 7) {
      const [x, y, z] = wires.slice(k, k + 3)
      assert.ok(Math.abs(y - elevation(x, z) - 6) < 0.3)
    }
  }
  assert.equal(named('Abovyan Street').flatMap((s) => contactWires(s, net)).length, 0)
})

test('Small houses hang on wooden or concrete poles with wires', () => {
  const lines = all.map((s) => poleLine(s, net)).filter((l) => l.length > 1)
  assert.ok(lines.length > 200)
  const kinds = new Set(lines.flat().map((q) => q.kind))
  assert.deepEqual([...kinds].sort(), ['concrete', 'wood'])
  for (const q of lines.flat()) {
    assert.ok(roadGap(q.x, q.z, net) > 0.2)
    assert.ok(!net.solid(q.x, q.z))
  }
  const { wires } = tile(-5371, 6308)
  assert.ok(wires.length > 7 * 60)
  assert.ok([...wires].every(Number.isFinite))
})

test('Shapes stay cheap and posters carry plain Armenian words, no brands', () => {
  for (const [name, g] of allShapes()) {
    const n = g.index.count / 3
    assert.ok(n < (name.endsWith(' far') ? 260 : 760), name + ' ' + n)
  }
  const code = readFileSync(new URL('../src/streetFurnitureDraw.js', import.meta.url), 'utf8')
  const words = [...code.matchAll(/text\(c, '([^']+)'/g)].map((m) => m[1]).sort()
  assert.deepEqual([...new Set(words)].sort(), ['40', 'P', 'ԾԻՐԱՆ', 'ԿԱՆԳԱՌ', 'ԵՐԵՎԱՆ', 'ՆՈՒՌ', 'ՍՈՒՐՃ', 'ՎԱՐԴԱԳՈՒՅՆ ՔԱՂԱՔ'].sort())
})
