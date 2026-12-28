// Baghramyan Avenue as people know it: what somebody would notice who walks up the hill.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { factOf } from '../src/houseFacts/index.js'
import facts from '../src/houseFacts/baghramyan.js'
import { streetRows } from '../src/treePlan.js'
import { Pen } from '../src/living/pen.js'
import { accept, findBlock, furnish, newKit, reset, run, survey } from '../src/living/plan.js'
import * as n2 from '../src/living/streets/baghramyanhouse2.js'
import * as n52 from '../src/living/streets/baghramyanschool52.js'
import * as n58 from '../src/living/streets/baghramyanhouse58.js'

const load = () => makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const net = load()
// Builds one place on paper and answers its openings, its words and its highest point.
function build(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place "' + name + '"')
  const kit = newKit(net, new Pen()),
    said = [],
    parts = []
  const { find, line } = kit
  const listen = (at) => {
    const { words } = at
    at.words = function (points, face) {
      said.push(face.text)
      return words.call(this, points, face)
    }
    parts.push(at)
    return at
  }
  kit.find = (...a) => listen(find(...a))
  kit.line = (...a) => listen(line.apply(kit, a))
  const at = run(module, place, kit)
  const { pos, count } = kit.pen.stone
  let top = -Infinity
  for (let i = 1; i < count * 3; i += 3) top = Math.max(top, pos[i])
  return { at, said, parts, top: top - at.Y, height: at.height }
}
const light = (c) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3
const redness = (c) => (c >> 16) - (c & 255)

test('number 2 and the corner by the Opera are one house: one roof line, five gables, a dark foot', () => {
  const heights = [33169074, 217848034, 217848039].map((id) => findBlock(net, id).h)
  assert.ok(Math.max(...heights) - Math.min(...heights) < 0.05, 'heights ' + heights)
  const front = ['the corner by the Opera', 'Baghramyan 2, gable 4 and the shops below', 'Baghramyan 2, gable 3', 'Baghramyan 2, gable 2', 'Baghramyan 2, gable 1']
  for (const name of front) {
    const { at, top, height } = build(n2, name)
    const niches = at.holes.filter((q) => q.arch > 1 && q.hi - q.lo > 6)
    assert.equal(niches.length, 1, name + ' has ' + niches.length + ' round niches over two floors')
    assert.ok(top > height + 0.8 && top < height + 1.6, name + ' has no gable')
    const [foot, wall] = at.panels
    assert.equal(foot.kind, 'rough')
    assert.ok(light(foot.tone) + 25 < light(wall.tone), 'the foot is not darker than the tuff')
    assert.ok(redness(wall.tone) > 40, 'the tuff is not ochre')
  }
})
test('number 58 has five floors, round windows on top and two loggias under a balcony', () => {
  const { at } = build(n58, 'Baghramyan 58, the upper end')
  const round = at.holes.filter((q) => q.arch > 0.5 && q.lo > at.height - 6)
  assert.ok(round.length >= 7, 'only ' + round.length + ' round windows under the roof')
  assert.equal(at.holes.filter((q) => q.r - q.l > 2.5 && q.depth > 0.5 && q.lo > 3).length, 2)
})
test('one can walk through the archway of 58 into the yard', () => {
  const streets = load()
  const s = survey('baghramyanhouse58', n58, net)
  streets.registerSite(frame(0, 0, 0), s.solids)
  const front = build(n58, 'the archway of 58').parts.find((q) => q.length < 6)
  assert.ok(front.holes.some((q) => q.r - q.l > 4 && q.hi - q.lo > 5), 'no archway')
  for (let z = 3; z > -16; z -= 0.5) {
    const p = front.at(front.length / 2, z)
    assert.ok(!streets.contact(p.x, p.z, 0.4, 0), 'something stands in the archway ' + -z + ' m behind the street')
  }
})
test('school 52 has six round windows in a raised middle, and the alphabet is complete', () => {
  const { at, top, height } = build(n52, 'School 52, the front')
  assert.equal(at.holes.filter((q) => q.arch > 0.8).length, 6)
  assert.ok(top > height + 0.9)
  const letters = build(n52, 'School 52, the slope with the alphabet').said.join(' ').split(/\s+/)
  // 36 letters of Mashtots, then the three of the Middle Ages in today's order
  const all = [...'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔ', 'ԵՎ', 'Օ', 'Ֆ']
  assert.deepEqual(letters, all)
})
test('no tree stands in the middle of the avenue, the lamps and the trees at the sides stay', () => {
  reset()
  accept(survey('baghramyanhouse2', n2, net))
  const lines = n2.clear
  const far = ([x, z]) => Math.min(...lines.map(({ from: [a, b], to: [c, d] }) => {
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
    return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
  }))
  let sides = 0
  const tiles = new Set(lines.flatMap(({ from, to }) => [from, to]).map(([x, z]) => Math.floor(x / 144) + ',' + Math.floor(z / 144)))
  for (const tile of tiles) {
    const [i, j] = tile.split(',').map(Number)
    const wood = streetRows(net, i, j, net.features(i, j)),
      lamps = wood.filter((t) => far(t) < 2).map(([x, z]) => ({ x, z })),
      all = lamps.length
    const near = wood.filter((t) => far(t) > 9 && far(t) < 16).length
    furnish(i, j, wood, [], lamps)
    assert.equal(wood.filter((t) => far(t) < 2.9).length, 0, 'a tree in the middle in tile ' + tile)
    assert.equal(wood.filter((t) => far(t) > 9 && far(t) < 16).length, near)
    assert.equal(lamps.length, all)
    sides += near
  }
  assert.ok(sides > 150, 'only ' + sides + ' trees at the sides')
  reset()
})
test('neighbours differ in stone or in design', () => {
  const colour = (a, b) => [16, 8, 0].some((k) => Math.abs(((a >> k) & 255) - ((b >> k) & 255)) > 12)
  // The two sides, uphill
  const rows = [
    [82681424, 82681469, 82681483], [117953322, 98621598, 140419344], [117953359, 117953309], [110780143, 117953272, 117953281, 117953329, 117953362],
    [82681436, 82681467, 82681431, 82681475], [82681537, 82681494], [82681462, 117953338, 98621603, 1263560366, 82681454, 82681495], [480268558, 140368176, 114403723], [117953301, 117953315],
    [82662788, 82681402],
  ]
  for (const row of rows)
    for (let i = 1; i < row.length; i++) {
      const [p, q] = [facts[row[i - 1]], facts[row[i]]]
      assert.ok(p.design !== q.design || colour(p.wall, q.wall), row[i - 1] + ' and ' + row[i] + ' are twins')
    }
})
test('every fact names a house of the map, says where it was seen and is the one in use', () => {
  for (const [name, fact] of Object.entries(facts)) {
    // '117953329,-18774,-13256' names one outline of a house by its first corner.
    const [id, ...corner] = name.split(',').map(Number)
    const outlines = net.blocks.filter((b) => b.id === id && (!corner.length || factOf(id, corner) === fact))
    assert.ok(outlines.length, name)
    assert.ok(fact.source?.length > 10, name)
    assert.equal(factOf(id, corner.length ? corner : [0, 0]), fact, name + ' is overruled by another file')
    if (fact.height) for (const b of outlines) assert.equal(b.h, fact.height, name)
  }
})
