// What the houses of all streets have in common: shops one can read and look into, no
// black holes, plates in front of the glass, roofs with their chimneys on them.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { city } from '../src/houseFacts/node.mjs'
import { livingWalls, ownModel } from '../src/houseFacts/check.js'
import { apart } from '../src/frontDepth.js'
import { PanelWriter } from '../src/panelWriter.js'
import { shopRoom } from '../src/shopRoom.js'
import { boardOf, design, glassOf, topOf } from '../src/shopFronts.js'
import { archedDress, streetExtras, streetSigns } from '../src/shopPlan.js'
import { shopAlignment } from '../src/shopAlignment.js'
import { shopTaken } from '../src/living/plan.js'
import { specialOf } from '../src/shopSpecial.js'
import { shopColor } from '../src/dailyShops.js'
import { roofFaces, roofBits } from '../src/roofBits.js'
import { roofKind, sheetUv } from '../src/tinRoof.js'
import { rooftop } from '../src/roofscape.js'
import { roofSheet } from '../src/wallCode.js'
import { goodsOf } from '../src/houseFacts/index.js'
import * as places from '../src/streets.js'

const real = await city()
const living = await livingWalls()
const { blocks } = real.streets
const byId = new Map()
for (const b of blocks) byId.has(b.id) ? byId.get(b.id).push(b) : byId.set(b.id, [b])

// One wall as seen from the street: u along it, z out of it, y above the sea.
function wall(b, k) {
  const a = b.pts[k],
    d = b.pts[(k + 1) % b.pts.length],
    w = Math.hypot(d.x - a.x, d.z - a.z),
    s = b.profile.sign,
    n = [(s * (a.z - d.z)) / w, (s * (d.x - a.x)) / w],
    t = [(d.x - a.x) / w, (d.z - a.z) / w]
  const u = (x, z) => (x - a.x) * t[0] + (z - a.z) * t[1],
    out = (x, z) => (x - a.x) * n[0] + (z - a.z) * n[1]
  const r = real.draw(b, [k])
  const pieces = r.panels.map(({ pts, kind }) => {
    const us = pts.map((p) => u(p[0], p[2])),
      zs = pts.map((p) => out(p[0], p[2])),
      ys = pts.map((p) => p[1])
    return { kind, l: Math.min(...us), r: Math.max(...us), lo: Math.min(...ys), hi: Math.max(...ys), z: Math.max(...zs), back: Math.min(...zs) }
  })
  return { w, n, u, out, pieces, ...r }
}

// The shops of the map with their place, as storefronts.js sets them up in the browser.
const map = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const signs = streetSigns(map.shops).concat(streetExtras).filter((line) => !shopTaken(line))
const forward = shopAlignment(blocks, signs)
const shops = signs.map(([id, X, Z, nx, nz, w, d, kind, name, role, node]) => {
  const x = places.east + X / 10,
    z = places.south + Z / 10,
    f = forward(id, x, z, nx, nz, w)
  const seed = (id + Math.abs(X) * 3 + Math.abs(Z) * 17) % 10007
  return { id, x: x + nx * f, z: z + nz * f, nx, nz, w, d, kind, name, role: role || '', node, seed, accent: role ? shopColor(role, name) : null }
}).filter((q) => q.role !== 'atm' && !specialOf(q.id, q.node, q.name, archedDress(q.id, q.name)))

test('Nothing slim stands before the name of a shop, and no wall before its glass', () => {
  const cut = [],
    blind = [],
    panes = [],
    bands = []
  let seen = 0
  for (const q of shops) {
    const top = topOf(q.role),
      base = real.elevation(q.x, q.z)
    for (const b of byId.get(q.id) ?? []) {
      if (!b.profile?.door || ownModel(b)) continue
      const lived = living.get(real.nameOf(b)) ?? living.get(String(b.id))
      if (lived && !lived.walls.length) continue
      for (const [k, a] of b.pts.entries()) {
        const d = b.pts[(k + 1) % b.pts.length],
          w = Math.hypot(d.x - a.x, d.z - a.z)
        if (w < 1.5 || lived?.walls.includes(k)) continue
        const s = b.profile.sign / w
        if ((a.z - d.z) * s * q.nx + (d.x - a.x) * s * q.nz < 0.99) continue
        const v = wall(b, k),
          at = v.u(q.x, q.z),
          off = v.out(q.x, q.z)
        if (at < 0 || at > w || Math.abs(off) > 0.7) continue
        seen++
        const name = `${q.id}:${k} ${q.name}`,
          half = Math.min(q.w / 2, design(q).style === 'letters' ? 3 : 99) - 0.1
        const near = v.pieces.filter((o) => o.r > at - half && o.l < at + half && o.z - off < 1.2)
        // Piers, rain pipes and brackets before the letters.
        if (near.some((o) => o.r - o.l < 0.5 && o.z - o.back < 1 && o.z > off + boardOf(q.role) + 0.02 && o.lo < base + top - 0.16 && o.hi > base + top - 0.4 && Math.abs((o.l + o.r) / 2 - at) < half - 0.05)) cut.push(name)
        // Four rows of points on the glass.
        const flat = near.filter((o) => o.z - o.back < 0.003 && o.r - o.l > 0.3 && o.hi - o.lo > 0.3 && o.back > off + glassOf(q.role) && (o.kind < 2 || (o.kind > 20 && o.kind < 30) || (o.kind > 31 && o.kind < 48)))
        let hidden = 0
        for (let i = 0; i < 12; i++) for (const y of [0.6, 1.1, 1.6, 2.1]) {
          const x = at + (q.w - 0.4) * ((i + 0.5) / 12 - 0.5)
          if (flat.some((o) => o.l < x && o.r > x && o.lo < base + y && o.hi > base + y)) hidden++
        }
        if (hidden > 12) blind.push(name)
        // Windows of the house over the glass, and bands of stone that run across it.
        if (near.some((o) => o.kind > 5 && o.kind < 55 && o.r - o.l > 0.4 && o.z - o.back < 0.003 && o.back > off + glassOf(q.role) && o.z - off < 0.21 && o.lo < base + top - 1 && Math.min(o.r, at + half) - Math.max(o.l, at - half) > 0.5)) panes.push(name)
        if (near.some((o) => (o.kind < 2 || o.kind === 21) && o.hi - o.lo < 0.3 && o.hi - o.lo > 0.05 && o.l < at - half && o.r > at + half && o.z > off + glassOf(q.role) && o.z - off < 0.3 && o.lo > base + 0.3 && o.hi < base + top - 0.6)) bands.push(name)
      }
    }
  }
  assert.ok(seen > 1000, String(seen))
  // Drawn by hand like that: Next at King Pap 13 has the two dark posts of its photo, the
  // bakery a barred window of its own that stands before the wall.
  const others = (list) => list.filter((s) => !/^(218664808|1336645095):/.test(s))
  assert.deepEqual(others(cut), [])
  assert.deepEqual(others(blind), [])
  assert.deepEqual(others(panes), [])
  assert.deepEqual(others(bands), [])
})

const frame = (writer) => ({ X: 0, Z: 0, x: 0, z: 0, cos: 1, sin: 0, b: { writer } })
const grey = { r: 0.3, g: 0.3, b: 0.3 },
  red = { r: 0.6, g: 0.1, b: 0.1 }
test('An opening leaves the rest of the wall as it was', () => {
  const writer = new PanelWriter(8),
    f = frame(writer),
    { elevation } = real
  const base = elevation(0, 0)
  writer.rectangle(f, -10, 10, base - 1, base + 6, 0.12, 32, grey, 0.8, 1)
  writer.rectangle(f, -0.2, 0.2, base - 1, base + 6, 0.4, 21, red, 1, 1) // a pier in the middle
  const boxes = [[3, base + 3.1, 0.4, 0.2, 0.8, 0.4, 0, 0], [8, base + 3.1, 0.4, 0.2, 0.8, 0.4, 0, 0]]
  // shopRoom asks the real ground of the city.
  assert.ok(shopRoom(f, 0, boxes, 0, [{ x: 0, z: 0, w: 8, role: '' }], true) > 1)
  const pieces = []
  for (let n = 0; n < writer.count; n += 4) {
    const x = [0, 1, 2, 3].map((j) => writer.pos[(n + j) * 3]),
      y = [0, 1, 2, 3].map((j) => writer.pos[(n + j) * 3 + 1])
    pieces.push({ l: Math.min(...x), r: Math.max(...x), lo: Math.min(...y) - base, hi: Math.max(...y) - base, kind: writer.ids[n], u: writer.tex[n * 2] })
  }
  const stone = pieces.filter((o) => o.kind === 32)
  const area = stone.reduce((s, o) => s + (o.r - o.l) * (o.hi - o.lo), 0)
  assert.equal(stone.length, 3)
  assert.ok(Math.abs(area - (20 * 7 - 7.96 * (1 + topOf('') - 0.55))) < 0.01, String(area))
  // The stones go on where they were: the same picture at the same place.
  for (const o of stone) assert.ok(Math.abs(o.u - o.l / 4.8) < 0.001)
  const pier = pieces.find((o) => o.kind === 21)
  assert.ok(Math.abs(pier.lo - topOf('')) < 0.001 && Math.abs(pier.hi - 6) < 0.001)
  assert.ok(boxes[0][1] - boxes[0][4] / 2 > base + topOf('') - 0.001, 'the bracket over the shop')
  assert.equal(boxes[1][4], 0.8, 'the bracket beside it')
})

test('Two colours in one plane of a wall are drawn apart', () => {
  const writer = new PanelWriter(16),
    f = frame(writer)
  writer.rectangle(f, 0, 4, 0, 3, 0.05, 21, grey, 1, 1)
  writer.rectangle(f, 1, 2, 1, 2, 0.05, 21, red, 1, 1)
  writer.rectangle(f, 5, 6, 1, 2, 0.05, 21, red, 1, 1)
  assert.equal(apart(f, 0), 1)
  const z = [0, 4, 8].map((n) => writer.pos[n * 3 + 2])
  assert.ok(z[1] - z[0] > 0.008 && z[1] - z[0] < 0.031)
  assert.equal(z[2], z[0])
})

test('Enamel plates hang in front of the windows and shop boards', () => {
  const behind = []
  let n = 0
  for (const b of blocks) {
    if (!b.profile?.door || ownModel(b) || Math.hypot(b.pts[0].x + 6100, b.pts[0].z - 2600) > 1200) continue
    const v = wall(b, b.profile.front)
    for (const [x, y, z] of v.plates) {
      n++
      const u = v.u(x, z),
        t = v.out(x, z)
      if (v.pieces.some((o) => o.z - o.back < 0.003 && o.r - o.l > 0.2 && o.hi - o.lo > 0.1 && o.l < u && o.r > u && o.lo < y && o.hi > y && o.z > t && o.z < t + 0.05)) behind.push(`${b.id} ${b.profile.en} ${b.profile.number}`)
    }
  }
  assert.ok(n > 800, String(n))
  assert.deepEqual(behind, [])
})

test('Where the street falls away a tower has floors down to the pavement', () => {
  // Adonts 2/5 and 2/3: the shops hung a storey above the pavement over bare stone.
  for (const [id, k] of [[21178596, 3], [19850175, 0]]) {
    const b = byId.get(id)[0],
      v = wall(b, k),
      a = b.pts[k],
      d = b.pts[(k + 1) % b.pts.length]
    let drop = 0,
      bare = 0
    for (let i = 1; i < 20; i++) {
      const t = i / 20,
        y = real.elevation(a.x + (d.x - a.x) * t, a.z + (d.z - a.z) * t)
      if (v.ground - y < 2) continue
      drop++
      const x = v.w * t
      if (!v.pieces.some((o) => o.kind >= 48 && o.l < x + 1.5 && o.r > x - 1.5 && o.lo < y + 2.2 && o.hi > y + 1)) bare++
    }
    assert.ok(drop > 2, id + ' has no slope')
    assert.ok(bare <= drop / 4, `${id}: ${bare} of ${drop} places without a window`)
  }
})

test('Chimneys and lift houses stand on the traced roofs, not over them', () => {
  let n = 0
  for (const b of blocks) {
    const record = b.roofSurvey ?? b.earlierRoof
    if (!record || !b.profile) continue
    const faces = roofFaces(record, b.pts[0], 0)
    const made = roofBits(b, record, b.pts[0], 0, (x, y, z, w, h, d, turn, tone) => {
      assert.ok([x, y, z, w, h, d, turn].every(Number.isFinite) && w > 0 && h > 0 && d > 0 && tone > 0, String(b.id))
      // Over the highest point of the roof by no more than a lift house.
      assert.ok(y - h / 2 < Math.max(...faces.map((q) => q.at(1)[1])) + 2.8, String(b.id))
      n++
    }, null)
    assert.ok(made >= 0)
  }
  assert.ok(n > 500, String(n))
})

test('A row house of three storeys has no lift house', () => {
  const pts = [[0, 0], [14, 0], [14, 14], [0, 14]].map(([x, z]) => ({ x, z }))
  const high = (h) => {
    let most = 0
    rooftop(pts, [[0, 1, 2], [0, 2, 3]], 3, 0, (x, y, z, w) => (most = Math.max(most, w)), { quad() {} }, h)
    return most
  }
  assert.ok(high(20) > 3 && high(9) < 2)
})

test('Coloured roofs are sheet steel with folds down the slope, grey ones slate', () => {
  for (const c of [0x8d8d88, 0x77736d, 0xa9a59b]) assert.equal(roofKind(c), 25)
  for (const c of [0x9a4a3a, 0x55705d, 0x4b6076]) assert.equal(roofKind(c), roofSheet)
  // One fold every 36 cm along the eaves and none on the way down.
  const [a, b, c] = [sheetUv(0, 0), sheetUv(0.36, 0), sheetUv(0, 5)]
  assert.ok(Math.abs((b[0] - a[0]) * 6.9 - 0.15) < 1e-9)
  assert.equal(c[0], a[0])
})

test('A shop shows what its word promises', () => {
  for (const [word, kind] of [['ԴԵՂԱՏՈՒՆ', 57], ['ԾԱՂԻԿՆԵՐ', 58], ['ՄՐԳԵՐ', 59], ['ՕՊՏԻԿԱ', 60], ['ԲԱՆԿ', 62]]) assert.equal(goodsOf({ word }), kind, word)
})
