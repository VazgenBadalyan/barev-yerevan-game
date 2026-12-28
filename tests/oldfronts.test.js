import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { cut, floorsOf } from '../src/frontDress.js'
import { detail, sortOut, tierOf } from '../src/frontCells.js'
import { barRows } from '../src/frontIron.js'
import { PanelWriter, linear, seal } from '../src/panelWriter.js'
import { panelIndex } from '../src/panelIndex.js'
import { plainWall } from '../src/plainWalls.js'
import { repaint } from '../src/oldTints.js'
import { city } from './typeBench.js'

// The fronts that were drawn by hand, one street after the other, long before the
// drawings by type of house. frontDress.js works on what those drawings leave.
const { houses, draw } = await city()
const find = (id) => houses.filter(([b]) => b.id === id)
const stone = (k) => k < 2 || k === 21 || k === 22 || k === 23 || k === 24 || k === 27 || k === 32 || k === 34 || k === 40
const glass = (k) => (k > 5 && k < 21) || k === 48 || k === 49 || k === 50 || k === 52

// One wall seen from outside: x along the wall, z towards the street.
function wall(b, style, k) {
  const { pts } = b,
    p = pts[k],
    q = pts[(k + 1) % pts.length],
    w = Math.hypot(q.x - p.x, q.z - p.z)
  let turn = 0
  pts.forEach((a, i) => {
    const c = pts[(i + 1) % pts.length]
    turn += a.x * c.z - c.x * a.z
  })
  const s = Math.sign(turn),
    ux = (q.x - p.x) / w,
    uz = (q.z - p.z) / w
  const drawn = draw(b, style, [k]),
    faces = []
  for (const { kind, tint, pts: c } of drawn.panels) {
    const x = c.map((v) => (v[0] - p.x) * ux + (v[2] - p.z) * uz),
      y = c.map((v) => v[1]),
      z = c.map((v) => ((v[0] - p.x) * uz - (v[2] - p.z) * ux) * s)
    faces.push({ kind, tint, l: Math.min(...x), r: Math.max(...x), lo: Math.min(...y), hi: Math.max(...y), back: Math.min(...z), z: Math.max(...z) })
  }
  return { w, faces, ...drawn }
}
const area = (o) => (o.r - o.l) * (o.hi - o.lo)
const upright = (o) => o.z - o.back < 0.005 && o.hi - o.lo > 0.02 && o.r - o.l > 0.02
// Mashtots, Khanjyan, Arshakunyats, Komitas, Saryan, the yards: one house of each kind.
// A house that a fact (src/houseFacts) has given to a type of house is no longer drawn by hand.
const byHand = (id) => find(id).filter(([b]) => !b.fact?.type)
const known = [133142429, 476065678, 555912474, 375138508, 223099246, 48378248, 1229744480, 217834457, 631060830].filter((id) => byHand(id).length).slice(0, 7)
const front = (id) => {
  const [b, style] = find(id)[0],
    longest = [...b.pts.keys()].sort((i, j) => span(b, j) - span(b, i))[0]
  return wall(b, style, longest)
}
function span(b, k) {
  const p = b.pts[k],
    q = b.pts[(k + 1) % b.pts.length]
  return Math.hypot(p.x - q.x, p.z - q.z)
}

test('Windows of the old fronts are holes in the wall, not stickers on it', () => {
  let cutIn = 0,
    all = 0
  for (const id of known) {
    const { faces } = front(id),
      panes = faces.filter((o) => glass(o.kind) && upright(o) && area(o) > 0.5 && o.z < 0.2)
    assert.ok(panes.length > 5, `${id} has ${panes.length} windows`)
    for (const p of panes) {
      all++
      // The stone around the opening, and nothing of it before the glass.
      const x = (p.l + p.r) / 2,
        y = (p.lo + p.hi) / 2
      const before = faces.filter((o) => stone(o.kind) && upright(o) && o.z > p.z + 0.03 && o.l < x && o.r > x && o.lo < y && o.hi > y && area(o) > area(p))
      assert.equal(before.length, 0, `${id}: a wall covers a window`)
      if (p.z < -0.1 && p.z > -0.2) cutIn++
    }
  }
  assert.ok(cutIn / all > 0.9, `${cutIn} of ${all}`)
})

test('Every opening has a sill, and the sides of its stone are 12 to 18 cm deep', () => {
  for (const id of known) {
    const { faces } = front(id),
      panes = faces.filter((o) => glass(o.kind) && upright(o) && area(o) > 1 && o.z < -0.1)
    let sills = 0,
      sides = 0
    for (const p of panes) {
      const deep = faces.filter((o) => o.kind === 21 && o.r - o.l < 0.02 && o.z - o.back > 0.1 && o.hi > p.hi - 0.3 && o.lo < p.lo + 0.3 && (Math.abs(o.l - p.l) < 0.3 || Math.abs(o.l - p.r) < 0.3))
      if (deep.some((o) => o.z - o.back > 0.11 && o.z - o.back < 0.27)) sides++
      if (faces.some((o) => o.kind === 21 && o.z > 0.02 && o.z < 0.2 && Math.abs(o.hi - p.lo) < 0.12 && o.l < p.l && o.r > p.r)) sills++
    }
    assert.ok(sides / panes.length > 0.9, `${id}: ${sides} of ${panes.length} windows have sides`)
    assert.ok(sills / panes.length > 0.45, `${id}: ${sills} of ${panes.length} windows have a sill`)
  }
})

test('A wall is cut around its windows without losing a stone or doubling one', () => {
  let seed = 7
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let n = 0; n < 60; n++) {
    const o = { l: -next() * 20, r: next() * 20, lo: 0, hi: 5 + next() * 12 },
      holes = [],
      row = 2 + next()
    for (let y = 1; y < o.hi - 2; y += row + 1)
      for (let x = o.l + 1 + next(); x < o.r - 2; x += 2.2 + next() * 2) if (next() > 0.2) holes.push({ l: x, r: x + 1 + next(), lo: y + (next() > 0.8 ? 0.3 : 0), hi: y + row })
    holes.sort((a, b) => a.l - b.l)
    const parts = cut(o, holes),
      sum = (list) => list.reduce((s, p) => s + area(p), 0)
    assert.ok(Math.abs(sum(parts) + sum(holes) - area(o)) < 0.02 * area(o))
    for (const p of parts) for (const h of holes) assert.ok(!(p.l < h.r - 0.01 && p.r > h.l + 0.01 && p.lo < h.hi - 0.01 && p.hi > h.lo + 0.01))
  }
  assert.equal(cut({ l: 0, r: 4, lo: 0, hi: 3 }, []).length, 1)
})

test('Neighbours on a street have different colours', () => {
  const list = houses
    .filter(([b, s]) => b.h > 6 && !s.util && s.tint != null)
    .map(([b, s]) => ({ x: b.pts.reduce((a, p) => a + p.x, 0) / b.pts.length, z: b.pts.reduce((a, p) => a + p.z, 0) / b.pts.length, tint: s.tint, id: b.id }))
  const grid = new Map(),
    key = (x, z) => Math.floor(x / 50) + ',' + Math.floor(z / 50)
  for (const o of list) (grid.get(key(o.x, o.z)) ?? grid.set(key(o.x, o.z), []).get(key(o.x, o.z))).push(o)
  let same = 0,
    all = 0
  for (const o of list) {
    let best = null,
      far = 50
    for (const i of [-50, 0, 50])
      for (const j of [-50, 0, 50])
        for (const q of grid.get(key(o.x + i, o.z + j)) ?? []) {
          const d = Math.hypot(q.x - o.x, q.z - o.z)
          if (q.id !== o.id && d < far) [best, far] = [q, d]
        }
    if (!best) continue
    all++
    if (best.tint === o.tint) same++
  }
  assert.ok(all > 5000, String(all))
  assert.ok(same / all < 0.06, `${same} of ${all} look like the house beside them`)
})

test('A house has the same colour close by and in the far city', () => {
  const c = new T.Color()
  let good = 0,
    all = 0
  for (const id of known) {
    const [b, style] = find(id)[0],
      { faces } = front(id)
    c.set(style.tint)
    const big = faces.filter((o) => stone(o.kind) && o.kind !== 21 && upright(o) && o.lo > 6).sort((a, d) => area(d) - area(a))[0]
    if (!big) continue
    all++
    const k = big.tint[0] / c.r
    if (k > 0.8 && k < 1.06 && Math.abs(big.tint[1] / c.g - k) < 0.03 && Math.abs(big.tint[2] / c.b - k) < 0.03) good++
    assert.ok(b.h > 3)
  }
  assert.ok(good >= all - 1 && all > 3, `${good} of ${all}`)
})

test('The stones of a front change colour together, its iron and its signs do not', () => {
  const from = new T.Color(0xc89d7c),
    turn = repaint(from, 0xe5dac6),
    c = new T.Color(0xc89d7c)
  assert.ok(turn(c))
  assert.equal(c.getHex(), 0xe5dac6)
  c.set(0xc89d7c).multiplyScalar(0.8)
  assert.ok(turn(c), 'a shade of the wall')
  for (const other of [0x26282a, 0x1f5f9a, 0xb02a24, 0x2f6b46]) assert.ok(!turn(c.set(other)), other.toString(16))
  assert.equal(repaint(from, 0xc89d7c), null)
})

test('A house that a photo made lower or higher has the floors of the photo', () => {
  const plan = { floors: 7, front: 0 }
  assert.equal(floorsOf(plan, { floors: 2 }, 7.3).floors, 2)
  assert.equal(floorsOf(plan, { floors: 9 }, 30).floors, 9)
  assert.equal(floorsOf(plan, { floors: 7 }, 21), plan)
  assert.equal(floorsOf(plan, {}, 21), plan)
  // Nine floors do not fit into eighteen metres: the plan is right.
  assert.equal(floorsOf(plan, { floors: 9 }, 18), plan)
})

test('Two balconies side by side have a rail each, and lone bars are no rail', () => {
  const bar = (x) => ({ x, y: 4.5, z: 1.1, w: 0.04, h: 0.9, d: 0.03, gone: false, roll: 0 }),
    slab = (x) => ({ x, y: 4, z: 0.55, w: 3, h: 0.16, d: 1.1 })
  // Nine bars on a slab of 3 m, the next slab begins 3 cm further on.
  const nine = (m) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => bar(m + i / 3))
  const rows = barRows([...nine(0), ...nine(3.03)], [slab(0), slab(3.03)])
  assert.deepEqual(rows.map((g) => g.length), [9, 9])
  assert.equal(barRows([bar(0), bar(0.3), bar(0.6)]).length, 0)
})

// Some drawings made the bars of a rail of panels, half a metre apart, and the pattern
// of the house was only at the ends of the balcony.
test('No balcony has a rail that a child could walk through', () => {
  let seen = 0
  // Small houses have a drawing of their own (src/types), with other rails.
  for (const [b, style, type] of houses.filter(([b], i) => !b.fact?.type && (i % 40 === 0 || b.id === 1229744480))) {
    if (type === 'low') continue
    for (const k of b.pts.keys()) {
      if (span(b, k) < 5) continue
      const rails = []
      for (const o of wall(b, style, k).faces) {
        if (o.kind !== 21 || !upright(o) || o.z < 0.45 || o.r - o.l > 0.62 || o.hi - o.lo < 0.6 || o.hi - o.lo > 1.3) continue
        if (Math.max(...o.tint) > 0.12) continue
        let rail = rails.find((r) => Math.abs(r.z - o.z) < 0.03 && Math.abs(r.lo - o.lo) < 0.05)
        if (!rail) rails.push((rail = { z: o.z, lo: o.lo, bars: [] }))
        // Half way up: the bars of some patterns lean.
        rail.bars.push((o.l + o.r) / 2)
      }
      for (const { lo, bars } of rails) {
        bars.sort((p, q) => p - q)
        // Posts and frames stand further apart than the bars of any rail.
        const gaps = bars.slice(1).map((x, i) => x - bars[i]).filter((g) => g > 0.02 && g < 0.62).sort((p, q) => p - q)
        if (gaps.length < 5) continue
        seen++
        assert.ok(gaps[gaps.length >> 1] < 0.33, `${b.id}/${k} rail at ${lo.toFixed(1)}: ${gaps[gaps.length >> 1].toFixed(2)} m between two bars`)
      }
    }
  }
  assert.ok(seen > 60, String(seen))
})

test('Blank walls on a street have windows now, and only those walls were touched', () => {
  const list = JSON.parse(readFileSync(new URL('../src/plainWalls.json', import.meta.url)))
  let walls = 0
  for (const id of Object.keys(list).filter((i) => byHand(+i).length).slice(0, 14))
    for (const [b, style] of byHand(+id))
      for (const k of b.pts.keys()) {
        if (!plainWall(b, k)) continue
        walls++
        const { faces, w } = wall(b, style, k),
          light = faces.filter((o) => glass(o.kind) || o.kind > 47).reduce((s, o) => s + area(o), 0)
        assert.ok(light > 0.03 * w * b.h, `${id} wall ${k} has ${light.toFixed(1)} m2 of glass`)
      }
  assert.ok(walls > 12)
  // This house of Komitas Avenue is on the map in two parts with one number. The small one has a blank
  // side, the big one a supermarket: its shops and balconies must stay.
  const parts = find(50897607)
  if (byHand(50897607).length < 2) return
  assert.equal(parts.length, 2)
  const [b, style] = parts.find(([o]) => o.pts.length === 6),
    { faces } = wall(b, style, 2)
  assert.ok(!plainWall(b, 2))
  assert.ok(faces.some((o) => o.kind > 11 && o.kind < 21) || faces.length > 400, 'the shop windows are there')
})

test('Normals, ball and colours of the wall mesh are those that three.js works out', () => {
  const pos = [],
    n = 240
  let seed = 3
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < n; i++) {
    const x = next() * 90 - 6000,
      y = next() * 30 + 1000,
      z = next() * 90 + 3000,
      w = 0.2 + next() * 5,
      h = 0.2 + next() * 9,
      a = next() * 6.3,
      d = i % 5 ? 0 : 0.3
    pos.push(x, y, z, x + w * Math.cos(a), y, z + w * Math.sin(a), x + w * Math.cos(a) + d, y + h, z + w * Math.sin(a), x, y + h, z + d)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(new T.BufferAttribute(panelIndex(n * 4), 1))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  const { position, normal: own, ball: around } = seal(pos, n * 4),
    given = geo.attributes.normal.array
  // A few centimetres of a wall at 6 km from the middle of the map: single precision
  // of the renderer rounds the corners, ours are the exact ones.
  for (let i = 0; i < given.length; i++) {
    const v = own[Math.floor(i / 3) * 4 + (i % 3)] / 127
    assert.ok(Math.abs(v - given[i]) < 0.013, `${i}: ${v} ${given[i]}`)
  }
  assert.deepEqual(position, geo.attributes.position.array)
  const [x, y, z, r] = around,
    ball = geo.boundingSphere
  // The ball around the box is a little larger than the one around the corners.
  assert.ok(ball.center.distanceTo(new T.Vector3(x, y, z)) < 0.002 && r > ball.radius - 0.002 && r < ball.radius * 1.1)
  const c = new T.Color(),
    d = new T.Color()
  for (const hex of [0xd3b48a, 0x222222, 0xd3b48a, 0xffffff, 0]) assert.ok(linear(c, hex).equals(d.set(hex)))
  assert.ok(linear(c, d.set(0x336699)).equals(d))
})

test('Rails and sills are drawn close by only, walls and glass at any distance', () => {
  const w = new PanelWriter(8),
    frame = { X: 0, Z: 0, x: 0, z: 0, cos: 1, sin: 0 },
    c = new T.Color()
  // A block of 144 m: a wall, a window, a cornice, a sill and a bar every 12 m.
  const parts = [
    [12, 9, 0],
    [1.4, 1.6, 6],
    [12, 0.3, 32],
    [1.5, 0.2, 21],
    [0.02, 0.9, 21],
  ]
  for (let x = 0; x < 144; x += 12)
    parts.forEach(([wide, tall, kind], i) => {
      w.rectangle(frame, x, x + wide, 0, tall, i / 10, kind, c, 1, 1)
      if (i > 1) w.tier[w.count / 4 - 1] = tierOf(wide ** 2, tall ** 2)
    })
  const { index, coarse, cells } = sortOut(w),
    first = (list, from, to) => Array.from(list.slice(from, to)).filter((_, i) => i % 6 === 0),
    part = (n) => (n / 4) % 5
  assert.deepEqual([...new Set(first(index, 0, coarse).map(part))].sort(), [0, 1])
  assert.deepEqual([...new Set(first(index, coarse, index.length).map(part))], [2])
  // Nothing is lost and nothing drawn twice.
  const all = [...first(index, 0, index.length), ...cells.flatMap((o) => first(o.list, 0, o.list.length))].sort((a, b) => a - b)
  assert.deepEqual(all, Array.from({ length: w.count / 4 }, (_, i) => i * 4))
  assert.equal(cells.length, 2)
  const seen = (z) => cells.flatMap((o) => first(o.list, 0, detail(o, 30, z))).map(part)
  assert.equal(seen(10).filter((k) => k === 4).length, 12)
  assert.deepEqual([...new Set(seen(110))], [3])
  assert.equal(seen(200).length, 0)
  for (const { low, high, list } of cells)
    for (const n of list) for (let a = 0; a < 3; a++) assert.ok(w.pos[n * 3 + a] >= low[a] && w.pos[n * 3 + a] <= high[a])
})

test('The new fronts are not heavier than a house can afford', () => {
  let area = 0,
    triangles = 0
  houses.forEach(([b, style, type], i) => {
    if (i % 90 || type === 'tower' || style.util) return
    const o = draw(b, style)
    triangles += o.triangles
    for (const k of b.pts.keys()) area += span(b, k) * b.h
  })
  // 5.1 triangles for a square metre before the fronts had any depth.
  assert.ok(triangles / area < 5.1, (triangles / area).toFixed(2))
})
