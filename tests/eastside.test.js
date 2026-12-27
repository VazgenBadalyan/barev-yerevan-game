// What a person would notice in Kanaker, Nork and Zeytun.
import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { civicIds } from '../src/civicPlan.js'
import { eastChurches, kanakerId, norkChurchId } from '../src/eastsideChurches.js'
import { planYard } from '../src/yardPlan.js'
import { lotsOf } from '../src/sightsouthLots.js'
import { city } from './typeBench.js'

const net = makeNetwork(data)
const block = (id) => net.blocks.find((b) => b.id === id)

test('the two churches of the hills are churches, not blocks of flats', () => {
  assert.deepEqual(eastChurches.map((q) => q.id), [kanakerId, norkChurchId])
  for (const { id, hy, draw } of eastChurches) {
    assert.ok(civicIds.has(id), hy)
    assert.match(hy, /եկեղեցի$/)
    const quads = []
    const pen = {
      panel: (x, lo, hi, z, w) => { assert.ok(w > 0 && hi > lo, 'a panel has a size'); quads.push([x - w / 2, lo, z], [x + w / 2, hi, z]) },
      quad: (pts) => { for (const p of pts) assert.ok(p.every(Number.isFinite)); quads.push(...pts) },
      box: (tint, x, y, z, w, h, d) => assert.ok([x, y, z, w, h, d].every(Number.isFinite)),
      shift: () => pen,
    }
    const b = block(id), site = eastChurches.find((q) => q.id === id).site
    let crosses = 0
    draw(pen, b.pts.map((p) => site.local(p.x, p.z)), () => 0, { cross: () => crosses++ })
    assert.ok(quads.length > 200, hy)
    assert.ok(Math.max(...quads.map((p) => p[1])) > 9, 'a church stands above the houses')
    assert.ok(crosses >= 1, 'with a cross on top')
  }
})
test('each church stands in its outline of the map', () => {
  const near = (v, list) => Math.min(...list.map((q) => Math.abs(q - v)))
  const [kanaker, nork] = eastChurches.map(({ id, site }) => block(id).pts.map((p) => site.local(p.x, p.z)))
  for (const { x, z } of kanaker) {
    assert.ok(Math.abs(Math.abs(x) - 7.5) < 0.2, 'half as wide as the outline')
    assert.ok(near(z, [0, -24.6]) < 0.4)
  }
  // The arms of the cross: the outline keeps to its two axes.
  for (let k = 0; k < nork.length; k++) {
    const a = nork[k], b = nork[(k + 1) % nork.length], l = Math.hypot(a.x - b.x, a.z - b.z)
    if (l > 3) assert.ok(Math.min(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) / l < 0.05, 'the walls run with the frame')
  }
})
test('a hall and a car park have no balconies, a vine is not made of blocks', async () => {
  const c = await city()
  const of = (id) => c.houses.find(([b]) => b.id === id)
  for (const id of [272094824, 55731081]) {
    const [b, s, type] = of(id)
    assert.equal(type, 'soviet')
    assert.equal(b.fact.design, 'ribbon')
    assert.deepEqual(b.fact.shops, [])
    assert.ok(c.draw(b, s, [b.profile.front]).panels.length > 40)
  }
  const [b, s] = of(590250172)
  const { boxes, panels } = c.draw(b, s, [b.profile.front])
  const rgb = (c) => (typeof c === 'number' ? [(c >> 16) & 255, (c >> 8) & 255, c & 255] : c)
  const green = (c) => { const [r, g, l] = rgb(c); return g > r * 1.08 && g > l * 1.5 }
  const leaves = panels.filter((p) => green(p.tint))
  assert.ok(leaves.length > 80, 'many small leaves')
  assert.equal(boxes.filter((o) => green(o[7])).length, 0, 'no green blocks')
})
test('no piece of a fence of one or two panels stands alone at a gate', () => {
  let groups = 0, loose = 0
  for (const [x, z] of [[-3400, 2500], [-4340, -690], [-4000, 850], [-2700, -2400]]) {
    const i = Math.floor(x / 144), j = Math.floor(z / 144), f = []
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of planYard(net, i + a, j + b).fences) if (q.kind !== 'post') f.push(q)
    const up = f.map((_, n) => n), root = (n) => { while (up[n] !== n) n = up[n]; return n }
    const ends = (q) => [[q.ax, q.az], [q.bx, q.bz]]
    const touch = (p, q) => ends(p).some(([x, z]) => {
      const l = Math.hypot(q.bx - q.ax, q.bz - q.az), t = Math.max(0, Math.min(1, ((x - q.ax) * (q.bx - q.ax) + (z - q.az) * (q.bz - q.az)) / l / l))
      return Math.hypot(x - q.ax - t * (q.bx - q.ax), z - q.az - t * (q.bz - q.az)) < 0.7
    })
    for (let a = 0; a < f.length; a++) for (let b = 0; b < f.length; b++) if (a !== b && Math.abs(f[a].ax - f[b].ax) < 6 && Math.abs(f[a].az - f[b].az) < 6 && touch(f[a], f[b])) up[root(a)] = root(b)
    const sets = new Map()
    f.forEach((q, n) => { const r = root(n); sets.has(r) || sets.set(r, []); sets.get(r).push(q) })
    for (const l of sets.values()) {
      groups++
      // Pieces at the rim of the sample go on outside of it.
      if (Math.abs(l[0].ax - i * 144 - 72) > 200 || Math.abs(l[0].az - j * 144 - 72) > 200) continue
      if (l.reduce((s, q) => s + Math.hypot(q.bx - q.ax, q.bz - q.az), 0) > 6.2) continue
      if (!l.some((q) => ends(q).some(([x, z]) => net.solid(x, z) || net.contact(x, z, 1)))) loose++
    }
  }
  assert.ok(groups > 400, `${groups} fences`)
  assert.ok(loose / groups < 0.03, `${loose} of ${groups} stand alone`)
})
test('a wide car park is not one row beside an empty field', () => {
  // Myasnikyan Avenue, 34 by 63 metres, and the field at Charents Street.
  for (const [x, z, most] of [[-4455, 2153, 70], [-4198, 3554, 70], [-4409, 560, 100]]) {
    const lot = lotsOf(net, Math.floor(x / 144), Math.floor(z / 144)).find((q) => Math.hypot(q.pts[0].x - x, q.pts[0].z - z) < 2)
    assert.ok(lot, `${x}/${z}`)
    assert.ok(lot.area / lot.stalls.length < most, `${lot.stalls.length} bays on ${Math.round(lot.area)} m²`)
    for (const [k, a] of lot.stalls.entries()) for (const b of lot.stalls.slice(k + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.2, 'two bays never share a place')
  }
})
