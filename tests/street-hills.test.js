// The old quarters on the hills: Kond, Nork, Noragyugh, Sari Tagh, Kanaker, Myasnikyan Avenue, Saralanj.
import test from 'node:test'
import assert from 'node:assert/strict'
import { city } from './typeBench.js'
import facts from '../src/houseFacts/hills.js'
import { lowDesign } from '../src/types/lowPlan.js'
import { quarterOf, quarterSkin, rust } from '../src/types/lowQuarter.js'
import { places } from '../src/living/streets/hillssaralanj.js'

const { houses, draw } = await city()
const inside = houses.filter(([b, , t]) => t === 'low' && quarterOf(b.profile))
const mine = houses.filter(([b]) => facts[b.id])
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255]

test('Every fact of the hills belongs to one house in its quarter', () => {
  const ids = Object.keys(facts).map(Number)
  assert.ok(ids.length > 3500, String(ids.length))
  assert.equal(new Set(mine.map(([b]) => b.id)).size, ids.length)
  assert.equal(mine.length, ids.length)
  for (const [b] of mine) assert.deepEqual(b.fact, facts[b.id])
  for (const [b] of mine) assert.ok(quarterOf(b.profile), String(b.id))
})

test('The far city gets the colour that the house has close by', () => {
  for (const [b, s] of mine) {
    if (b.fact.design === 'hall') continue
    assert.equal(b.fact.design, lowDesign(b.id, s, b.profile), String(b.id))
    assert.equal(b.fact.wall, quarterSkin(quarterOf(b.profile), b.fact.design, b.id).wall, String(b.id))
  }
})

test('Nobody there paints a house pink or polishes its stone', () => {
  for (const [b] of mine) {
    const [r, g, bl] = rgb(b.fact.wall)
    assert.ok(Math.max(r, g, bl) < 0xd0 && r - g < 40 && r - bl < 64, b.id + ' ' + b.fact.wall.toString(16))
    if (b.fact.roofColor != null) assert.ok(rust.includes(b.fact.roofColor), String(b.id))
  }
})

test('Houses on the hills stay cheap, and tin roofs on posts stand over some flat roofs', () => {
  let sum = 0,
    n = 0,
    high = 0
  for (const [i, [b, s]] of inside.entries()) {
    if (i % 25) continue
    const { triangles, panels, top } = draw(b, s)
    for (const q of panels) assert.ok(q.pts.flat().every(Number.isFinite), String(b.id))
    sum += triangles
    n++
    // Tin that hangs two metres above the roof edge and slopes over the house.
    if (panels.some((q) => Math.floor(q.kind) === 42 && Math.min(...q.pts.map((p) => p[1])) > top + 1.3 && Math.max(...q.pts.map((p) => p[1])) - Math.min(...q.pts.map((p) => p[1])) > 0.4)) high++
  }
  assert.ok(n > 150)
  assert.ok(sum / n < 560, String(sum / n))
  assert.ok(high > n * 0.03 && high < n * 0.4, `${high} of ${n}`)
})

test('Saralanj is open to the valley: parapets, walls, rails and painted concrete', () => {
  const sum = {}
  for (const p of places) {
    assert.ok(p.long > 4 && p.long < 40, p.name)
    sum[p.kind] = (sum[p.kind] ?? 0) + p.long
  }
  assert.ok(sum.steps > 500 && sum.basalt > 800 && sum.rail > 250 && sum.blocks > 500, JSON.stringify(sum))
})
