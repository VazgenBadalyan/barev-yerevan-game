import test from 'node:test'
import assert from 'node:assert/strict'
import { routes, stops } from '../src/metroLine.js'
import { dayAt, inOpen, mouths, toOpen, tubes } from '../src/metroTunnelPlan.js'
import { around, beside, charbakh, chunk, david, frame, inYard, keyAt, land, offLine, paths, wallAt, zone } from '../src/metroYardsLand.js'

const { main, shuttle } = routes
const stop = (route, id) => route.stops.find((q) => stops[q.i].id === id)

test('a tunnel piece ends at a hall or at the sky, and never runs through a hall', () => {
  for (const route of [main, shuttle]) for (let s = 0; s < route.way.length; s += 97) for (const part of tubes(route, s - 100, s + 100)) {
    assert.ok(part.to > part.from)
    for (const q of route.stops) assert.ok(q.s < part.from || q.s > part.to, `stop ${q.i} lies in a tube`)
    assert.ok(!inOpen(route, (part.from + part.to) / 2))
  }
  const last = tubes(main, 4600, 5300).at(-1)
  assert.equal(last.last, 'sky')
})
test('daylight comes at the mouths and stays in the open', () => {
  for (const m of mouths.main) {
    const out = m === mouths.main[0] ? 1 : -1
    assert.equal(dayAt(main, m + out * 5), 1)
    assert.ok(dayAt(main, m - out * 60) < 0.01)
  }
  assert.ok(dayAt(main, 6357) < 0.2)
  assert.equal(dayAt(shuttle, charbakh), 1)
  assert.equal(toOpen(main, david), 0)
  assert.ok(toOpen(main, stop(main, 'nzhdeh').s) > 1000)
})
test('walls keep free of the trains', () => {
  for (const path of paths) for (let s = path.from; s < path.to; s += 10) for (const side of [-1, 1]) assert.ok(wallAt(path, s, side) > 1.9, `${zone(path, s)} at ${s}`)
})
test('houses belong to the stretch beside them, and none stands in the yard of Charbakh', () => {
  let houses = 0
  for (const [key, q] of beside()) for (const h of q.houses) {
    houses++
    assert.ok(!inYard(h.x, h.z))
    if (houses % 40 === 0) assert.equal(keyAt(q.x, q.z), key)
  }
  assert.ok(houses > 400)
  assert.ok([...around().values()].every((q) => q.houses.every((h) => !inYard(h.x, h.z))))
  assert.ok(beside().size >= (paths[0].to - paths[0].from) / chunk)
})
test('the line is found to the centimetre, and the ground above the short tunnel is a low hill', () => {
  const q = frame(paths[0], 7000, 6)
  assert.ok(Math.abs(offLine(q.x, q.z) - 6) < 0.15)
  const over = frame(paths[0], 6357)
  assert.ok(land(over.x, over.z) > 0.9)
  assert.equal(land(over.x + 900, over.z), 0)
})
