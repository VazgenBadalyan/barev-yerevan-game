import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import rows from '../src/yardUses.json' with { type: 'json' }
import fronts from '../previews/Kentron/Yards/Fronts.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
import { addressGuide } from '../src/addressGuide.js'
import { yardStops } from '../src/yardGuide.js'
import { yardFacade } from '../src/yardFronts.js'
import { pavilion } from '../src/pavilions.js'
const net = makeNetwork(data)
const structures = net.blocks.filter((b) => b.yardUse)

test('Yard records attach only to their own polygons and respect mapped capacities', () => {
  const counts = {},
    matches = new Set()
  let tagged = 0
  for (const b of structures) {
    const r = b.yardUse,
      key = plotId(b, east, south)
    assert.deepEqual(rows[key], [r.use, r.capacity])
    assert.ok(!matches.has(key))
    matches.add(key)
    counts[r.use] = (counts[r.use] || 0) + 1
    if (r.capacity) tagged++
    assert.ok(r.faces[r.front])
  }
  assert.equal(matches.size, Object.keys(rows).length)
  assert.equal(tagged, 100)
  assert.deepEqual(counts, {
    garage: 291,
    utility: 41,
    wash: 7,
    vacant: 42,
    ruin: 2,
    picnic: 8,
    bus: 1,
    gazebo: 2,
  })
  for (const b of structures.filter((b) => [467715762, 1011874378].includes(b.id))) {
    const { front: k, capacity, faces } = b.yardUse
    let doors = 0
    const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
    const count = {
      panel(x, low, hi, z, w, c) {
        if (c === 0x302c28) doors++
      },
      quad() {},
    }
    const draw = (occupied) => yardFacade(b, k, count, faces[k].w, base, b.h, () => base, occupied)
    draw(() => true)
    assert.equal(doors, 0)
    draw(() => false)
    assert.equal(doors, capacity)
  }
})
test('The 11 open roofs allow an uninterrupted walk in, with solid furniture, posts and roof', () => {
  const shelters = structures.filter((b) => b.yardUse.pavilion)
  assert.equal(shelters.length, 11)
  for (const b of shelters) {
    const p = b.yardUse.pavilion,
      q = plotVisit(net, b)
    assert.ok(q)
    const n = Math.ceil(Math.hypot(p.x - q.x, p.z - q.z) / 0.09)
    for (let j = 0; j <= n; j++) {
      const x = q.x + (Math.sin(q.yaw) * Math.hypot(p.x - q.x, p.z - q.z) * j) / n,
        z = q.z - (Math.cos(q.yaw) * Math.hypot(p.x - q.x, p.z - q.z) * j) / n
      const y = elevation(x, z)
      assert.ok(!net.contact(x, z, 0.375, y) && !net.solid(x, z, y), b.id + ' along aisle at ' + j)
    }
    assert.ok(net.solid(p.x, p.z, p.eave))
    assert.ok(!net.solid(p.x, p.z, p.top + 0.06))
    assert.ok(p.items.some((it) => it.kind === 'bench'))
    for (const it of p.items) {
      const pos = p.site.world(it.x, it.z)
      assert.ok(net.solid(pos.x, pos.z, it.y + 0.18), b.id + ' ' + it.kind)
    }
  }
})
test('All new walk stops have an information card. Only four comparisons use exterior photographs.', () => {
  const book = addressGuide(net.blocks),
    stops = yardStops(net)
  assert.equal(stops.length, 15)
  for (const s of stops) {
    const cards = []
    book.nearby(s.x, s.z, (q) => {
      if (q.id === s.id && q.named) cards.push(q)
    })
    assert.equal(cards.length, 1, s.name)
    assert.ok(cards[0].story.length > 75 && !cards[0].story.includes('undefined'))
    assert.ok(s.hy && s.walk.length === 1)
  }
  assert.equal(fronts.filter((f) => f.source === 'street').length, 4)
  for (const f of fronts) {
    const key = [f.id, f.x, f.z].join(',')
    const b = net.blocks.find((b) => b.id === f.id && plotId(b, east, south) === key)
    assert.ok(b && plotVisit(net, b))
    if (f.source === 'street') assert.ok(f.reference.includes('map_action=pano'))
    else assert.ok(f.source === 'use' && rows[key] && f.reference.endsWith('/way/' + f.id))
  }
})
test('Every courtyard and utility elevation produces finite surfaces with positive dimensions', () => {
  let walls = 0,
    n = 0,
    pieces = 0,
    count = 0,
    e = []
  for (const b of net.blocks) {
    const q = b.yardUse
    if (!q && b.id !== 472698228) continue
    if (b.id === 49770046) continue
    const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
    const f = {
      panel(x, lo, hi, z, w, c, k) {
        if (![x, lo, hi, z, w, c, k].every(Number.isFinite) || hi <= lo || w <= 0)
          e.push([b.id, x, lo, hi, z, w, c, k])
        count++
      },
      quad(v, k, col) {
        if (v.length !== 4 || ![...v.flat(), k, col].every(Number.isFinite)) e.push([b.id, k, col])
        count++
      },
    }
    n++
    if (q?.pavilion) {
      pavilion(f, q.pavilion)
      continue
    }
    for (const [k, a] of b.pts.entries()) {
      const d = b.pts[(k + 1) % b.pts.length],
        w = Math.hypot(d.x - a.x, d.z - a.z)
      if (w < 1.78) continue
      const grade = (x) =>
        elevation(
          a.x + (d.x - a.x) * (0.5 + (b.profile.sign * x) / w),
          a.z + (d.z - a.z) * (0.5 + (b.profile.sign * x) / w),
        )
      if (yardFacade(b, k, f, w, base, b.h, grade, () => false)) walls++
    }
    pieces++
  }

  assert.deepEqual(e.slice(0, 4), [])
  assert.equal(n, 394)
  assert.equal(pieces, 383)
  assert.equal(walls, 1828)
  assert.ok(count > 0)
})
