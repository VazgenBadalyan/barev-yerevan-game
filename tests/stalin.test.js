import { glassOf } from '../src/shopGlass.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { city } from './typeBench.js'
import { makeNetwork } from '../src/streets.js'
import { stalin, takesFront } from '../src/types/stalin.js'
import { designs, housePlan, useCity } from '../src/types/stalinPlan.js'
import { plates, trades, words, wordWidth, write } from '../src/types/stalinLetters.js'
import drawn from '../src/types/stalinMap.json' with { type: 'json' }

const { houses } = await city()
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
useCity(net)
const tuff = houses.filter(([, , t]) => t === 'stalin')
const isGlass = (k) => (k >= 48 && k < 64) || (k >= 12 && k < 21)

// A wall on flat ground with nothing around it, and a list of all that is drawn.
function sheet({ w = 24, h = 15, floors = 4, formal = false, shop = false, use = 'apartments', street = 'Mesrop Mashtots Avenue', number = '20', tint = 0xd0a999, id = 101, door = null, taken = [], slope = 0, whole = true, road = true, front = true } = {}) {
  const pts = [
    { x: 0, z: 0 },
    { x: 0, z: 14 },
    { x: w, z: 14 },
    { x: w, z: 0 },
  ].reverse()
  // Counted the other way round the front lies towards the street at z = 24.
  const building = { id, pts, h, profile: { use, en: street, number, sign: 1, front: 1 } }
  const n = pts.length
  for (let k = 0; k < n; k++) {
    const a = pts[k],
      d = pts[(k + 1) % n]
    if (a.z === 14 && d.z === 14) building.profile.front = k
  }
  const k = building.profile.front,
    a = pts[k],
    d = pts[(k + 1) % n]
  building.profile.sign = a.z - d.z || d.x - a.x > 0 ? 1 : -1
  useCity({
    near: () => (road ? [{ street: { en: street, w: 12 }, a: { x: -100, z: 24 }, dx: 1, dz: 0, nx: 1, nz: 0, length: 300 }] : []),
    solid: (x, z) => x > 0 && x < w && z > 0 && z < 14,
  })
  if (!front) building.profile.front = (k + 2) % n
  const quads = [],
    boxes = []
  const f = {
    width: w,
    sin: 0,
    cos: building.profile.sign,
    point: (x, z) => [w / 2 + x * building.profile.sign, 14 + z],
    x: 0,
    z: 0,
    face: (p, kind, colour) => quads.push({ p, kind: Math.floor(kind), colour }),
    quad: (p, kind, colour) => quads.push({ p, kind: Math.floor(kind), colour }),
    panel: (x, lo, hi, z, l, colour, kind) =>
      l > 0 &&
      hi > lo &&
      quads.push({ p: [[x - l / 2, lo, z], [x + l / 2, lo, z], [x + l / 2, hi, z], [x - l / 2, hi, z]], kind: Math.floor(kind), colour }),
  }
  const style = { formal, shop, floors, tint, roof: 'flat' }
  const wall = {
    b: { kind: 0, edge: () => f, writer: null }, f, building, style, k, w, h, ground: 0, top: h, floors, step: h / floors, tint,
    add: (...q) => boxes.push(q), primary: true, side: true, door, whole,
    grade: (x) => (x + w / 2) * slope,
    reserved: (x, r) => taken.some(([m, half]) => Math.abs(m - x) < half + r),
    solid: () => false,
  }
  const answer = stalin(wall)
  useCity(net)
  return { answer, quads, boxes, plan: housePlan(building, style), ...wall }
}
const box = ({ p }) => {
  const [x, y, z] = [0, 1, 2].map((i) => p.map((q) => q[i]))
  return { l: Math.min(...x), r: Math.max(...x), lo: Math.min(...y), hi: Math.max(...y), z: Math.max(...z) }
}

test('Tuff houses follow at least seven different designs, and next door looks different', () => {
  const plans = new Map(tuff.filter(([b, s, t]) => takesFront(b, s, t)).map(([b, s]) => [b, housePlan({ ...b, pts: b.pts }, s, true)]))
  assert.ok(plans.size > 60, String(plans.size))
  const count = {}
  for (const p of plans.values()) count[p.name] = (count[p.name] ?? 0) + 1
  assert.ok(Object.keys(count).length >= 7, JSON.stringify(count))
  for (const n of Object.values(count)) assert.ok(n < plans.size * 0.35, JSON.stringify(count))
  // Every number of an avenue that nobody has drawn yet.
  for (const street of ['Mesrop Mashtots Avenue', 'Abovyan Street', 'Marshal Baghramyan Avenue']) {
    let last
    for (let n = 2; n < 40; n += 2) {
      const { name } = sheet({ street, number: String(n), id: n }).plan
      assert.notEqual(name, last, `${street} ${n}`)
      last = name
    }
  }
})

test('A house keeps the stone colour that the far city has', () => {
  let own = 0
  for (const [b, s] of tuff) {
    const { wall, name } = housePlan(b, s)
    if (name === 'guest') continue
    assert.equal(wall, s.tint)
    own++
  }
  assert.ok(own > 100, String(own))
})

test('Every design is drawn with sane pieces, real depth and windows inside the wall', () => {
  const seen = new Set()
  for (let id = 1; id < 260; id += 3)
    for (const [w, floors] of [[3, 3], [9, 4], [31, 5], [64, 6]]) {
      const formal = id % 5 === 0,
        tint = id % 7 ? 0xd0a999 : 0x5a504b
      const o = sheet({ id, w, floors, h: floors * 3.5, formal, tint, use: formal ? (id % 2 ? 'school' : 'civic') : 'apartments', number: String(id), street: ['Moskovyan Street', 'Mesrop Mashtots Avenue', 'Sayat-Nova Avenue'][(id >> 1) % 3], slope: (id % 4) * 0.02 })
      assert.equal(o.answer, true)
      seen.add(o.plan.name)
      for (const q of o.quads) assert.ok(q.p.flat().every(Number.isFinite), `${o.plan.name} ${id}`)
      for (const q of o.boxes) assert.ok(q.every(Number.isFinite), `${o.plan.name} ${id}`)
      const reach = Math.max(...o.quads.map((q) => box(q).z))
      assert.ok(reach > 0.5 && reach < 2, `${o.plan.name} ${reach}`)
      const panes = o.quads.filter((q) => isGlass(q.kind)).map(box)
      if (w > 8) assert.ok(panes.length >= floors * 2, `${o.plan.name} ${w} ${panes.length}`)
      for (const q of panes) assert.ok(q.l > -w / 2 && q.r < w / 2 && q.hi < o.top, `${o.plan.name} window over the edge`)
    }
  assert.deepEqual([...seen].sort(), Object.keys(designs).filter((n) => n !== 'guest').sort())
})

test('Real shops and mapped doors keep their place on the ground floor', () => {
  for (let id = 2; id < 80; id += 7) {
    const taken = [[-6, 2], [5, 0.7]]
    const { quads } = sheet({ id, number: String(id), taken })
    for (const q of quads) {
      const { l, r, lo, hi, z } = box(q)
      if (z < 0.1 || lo > 2.4 || hi < 0.1) continue
      for (const [x, half] of taken) assert.ok(r <= x - half + 0.02 || l >= x + half - 0.02, `${id}: something at ${l} to ${r} in front of the shop at ${x}`)
    }
  }
})

test('The way in stays open and stands on the pavement', () => {
  for (const x of [-7, 0, 8]) {
    const { quads } = sheet({ door: { x, y: 0.3 }, slope: 0.01 })
    const leaves = quads.filter((q) => q.kind === 43).map(box)
    assert.equal(leaves.length, 2)
    for (const q of leaves) assert.ok(Math.abs((q.l + q.r) / 2 - x) < 0.6 && Math.abs(q.lo - 0.33) < 0.05)
    // Nothing but the leaves, their handles and the step.
    for (const q of quads.map(box)) if (q.z > 0.16 && q.l < x + 0.7 && q.r > x - 0.7 && q.hi > 0.5) assert.ok(q.lo > 2.2, JSON.stringify(q))
  }
})

test('Shops have plain words over the door, public buildings only what the map says', () => {
  for (const word of [...words.flat(), ...Object.values(plates)]) {
    let n = 0
    const count = { panel: () => n++, quad: (p) => (n++, assert.ok(p.flat().every(Number.isFinite))) }
    write(count, word, 0, 0, 0.3, 0.3, 0)
    assert.ok(n >= word.length && wordWidth(word) > word.length * 0.6, word)
  }
  assert.deepEqual(Object.keys(plates).sort(), ['hospital', 'school'])
  // The picture behind the glass belongs to the word: no cakes at the chemist's.
  const picture = { ՍՈՒՐՃ: 12, ՀԱՑ: 13, ՍՐՃԱՐԱՆ: 14, ԿՈՇԻԿ: 17, ԳՐԱՏՈՒՆ: 18, ԴԵՂԱՏՈՒՆ: glassOf.pharmacy, ՎԱՐՍԱՎԻՐԱՆՈՑ: glassOf.beauty, ԾԱՂԻԿՆԵՐ: glassOf.flowers, ՕՊՏԻԿԱ: glassOf.optics, ՄՐԳԵՐ: glassOf.produce }
  for (const [[word], glass] of trades) if (word !== 'ԽԱՆՈՒԹ') assert.equal(glass, picture[word], word)
})

test('Walls with another house in front of them have no windows', () => {
  for (const [b, s] of tuff.slice(0, 120)) for (const e of housePlan(b, s).edges) if (e.hidden) assert.equal(e.front, false)
})

test('The list of walls that others draw fits the map', () => {
  const byId = new Map()
  for (const b of net.blocks) byId.set(String(b.id), b).set(b.id + '/' + b.pts.length, b)
  for (const [name, list] of Object.entries(drawn.others)) {
    const b = byId.get(name)
    assert.ok(b, name)
    assert.ok(list.every((k) => k < b.pts.length), name)
  }
})

// Two flat pieces of different look flicker from afar when they lie in one plane
// or almost.
function clashes(quads) {
  const found = [],
    flat = []
  for (const q of quads) {
    const depth = q.p.map((v) => v[2])
    if (Math.max(...depth) - Math.min(...depth) < 0.001)
      flat.push({ ...box(q), lo: Math.max(q.p[0][1], q.p[1][1]), hi: Math.min(q.p[2][1], q.p[3][1]), look: q.kind + '/' + Number(q.colour).toString(16) })
  }
  flat.sort((a, b) => a.z - b.z)
  for (const [i, a] of flat.entries())
    for (let j = i + 1; j < flat.length && flat[j].z - a.z < 0.0189; j++) {
      const b = flat[j]
      if (a.look !== b.look && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.02 && Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo) > 0.02)
        found.push(`${a.look} and ${b.look} at ${a.z.toFixed(3)} and ${b.z.toFixed(3)}`)
    }
  return found
}
test('Pieces of different colour stand 2 cm apart, so that nothing flickers', () => {
  const bad = new Set(),
    seen = new Set()
  for (let id = 1; id < 260; id += 3)
    for (const [w, floors] of [[3, 3], [9, 4], [31, 5], [64, 6]])
      for (const front of [true, false]) {
        const formal = id % 5 === 0,
          street = ['Moskovyan Street', 'Mesrop Mashtots Avenue', 'Sayat-Nova Avenue'][(id >> 1) % 3]
        const o = sheet({ id, w, floors, h: floors * 3.5, formal, front, street, tint: id % 7 ? 0xd0a999 : 0x5a504b, use: formal ? (id % 2 ? 'school' : 'civic') : 'apartments', number: String(id), slope: (id % 4) * 0.02, door: w > 8 && id % 2 ? { x: w * 0.2, y: 0 } : null })
        seen.add(o.plan.name)
        for (const q of clashes(o.quads)) bad.add(`${o.plan.name} ${front ? 'front' : 'rear'} ${q}`)
      }
  assert.ok(seen.size > 8)
  assert.deepEqual([...bad], [])
})

test('Street walls cost no more than 1.6 times the old ones', () => {
  // The old drawing: 73 triangles for every metre of street wall.
  let near = 0,
    metres = 0
  for (let id = 1; id < 200; id += 3) {
    const w = 14 + (id % 40)
    const { quads, boxes, plan } = sheet({ id, w, floors: 3 + (id % 4), h: (3 + (id % 4)) * 3.5, number: String(id), door: { x: 0, y: 0 } })
    const cost = quads.length * 2 + boxes.length * 12
    assert.ok(cost / w < 215, `${plan.name} ${cost / w}`)
    near += cost
    metres += w
  }
  assert.ok(near / metres < 73 * 1.6, String(near / metres))
})

test('Walls to the yard cost no more than before', () => {
  // The old drawing: 10.1 triangles for every metre.
  let cost = 0,
    n = 0
  for (let id = 1; id < 200; id += 3) {
    const { quads, boxes, plan } = sheet({ id, w: 24, road: false, front: false })
    assert.notEqual(plan.name, 'guest')
    cost += quads.length * 2 + boxes.length * 12
    n++
  }
  assert.ok(cost / n / 24 < 10.1, String(cost / n / 24))
})
