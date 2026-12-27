// Abovyan Street as people know it: what somebody would notice who walks up the street.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { factOf } from '../src/houseFacts/index.js'
import facts from '../src/houseFacts/abovyan.js'
import { Pen } from '../src/living/pen.js'
import { findBlock, newKit, run } from '../src/living/plan.js'
import * as lower from '../src/living/streets/abovyan1.js'
import * as n20 from '../src/living/streets/abovyannumber20.js'
import * as n27 from '../src/living/streets/abovyannumber27.js'
import * as n35 from '../src/living/streets/abovyannumber35.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
// Builds one place on paper and answers its walls, openings and highest point.
function build(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place "' + name + '"')
  const kit = newKit(net, new Pen()),
    walls = [],
    { find, line } = kit
  kit.find = (...a) => walls[walls.push(find(...a)) - 1]
  kit.line = (...a) => walls[walls.push(line.apply(kit, a)) - 1]
  const at = run(module, place, kit)
  const { pos, count } = kit.pen.stone
  let top = -Infinity
  for (let i = 1; i < count * 3; i += 3) top = Math.max(top, pos[i])
  return { at, walls, top: top - at.Y, height: at.height }
}
const light = (c) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3
const redness = (c) => (c >> 16) - (c & 255)

test('20, the house beside it and 22 have one roof line, only the bank stands higher', () => {
  const [a, b, c] = [217834442, 1015338623, '217834444,3079,2172'].map((id) => findBlock(net, id).h)
  assert.ok(Math.abs(a - b) < 0.5 && Math.abs(b - c) < 0.5, `heights ${a}, ${b}, ${c}`)
  const bank = build(n20, 'Abovyan 20, the bank under the arches')
  assert.ok(bank.top > a + 1.5, 'the part with the arches is a good metre and a half higher')
  assert.ok(build(n20, 'Abovyan 20, columns 7 to 12').top < a + 0.5)
})
test('the bank has three great arches over two floors and a door below the middle one', () => {
  const { at } = build(n20, 'Abovyan 20, the bank under the arches')
  const arches = at.holes.filter((q) => q.arch > 1 && q.hi - q.lo > 5)
  assert.equal(arches.length, 3)
  const middle = (arches[1].l + arches[1].r) / 2
  assert.ok(at.holes.some((q) => q.hi - q.lo > 3.8 && q.lo < 1.5 && Math.abs((q.l + q.r) / 2 - middle) < 0.3), 'no high door in the middle')
})
test('the wing of 20 has twelve columns of windows and a stack of loggias before the corner', () => {
  const holes = [1, 2].flatMap((i) => build(n20, n20.places[i].name).at.holes)
  const second = new Set(holes.filter((q) => q.lo > 4 && q.lo < 4.6).map((q) => Math.round((q.l + q.r) / 2)))
  assert.equal(second.size, 12)
  assert.ok(holes.some((q) => q.depth > 1 && q.hi - q.lo > 4.5), 'no loggia over two floors')
})
test('27 is orange with a grey arcade, and its corner tower stands a floor above the roofs', () => {
  const tower = build(n27, 'Abovyan 27, the tower'),
    wing = build(n27, 'Abovyan 27, columns 1 to 4')
  assert.ok(tower.top > wing.height + 3.5, 'the tower is only ' + (tower.top - wing.height).toFixed(1) + ' m higher')
  const [foot, wall] = wing.at.panels
  assert.ok(redness(wall.tone) > 45, 'the upper floors are not orange')
  assert.ok(redness(foot.tone) < 25, 'the arcade is not grey')
  const arches = n27.places.slice(0, 2).flatMap((p) => build(n27, p.name).at.holes.filter((q) => q.lo < 0 && q.arch > 0.6))
  assert.ok(arches.length >= 8, 'eight arches or more to Abovyan Street, not ' + arches.length)
})
test('35 is a dark house of rough blocks with a raised corner', () => {
  const front = build(n35, 'Abovyan 35, the front to Abovyan'),
    corner = build(n35, 'Abovyan 35, the corner')
  assert.equal(front.at.panels[0].kind, 'rough')
  assert.ok(light(front.at.panels[0].tone) < 135)
  assert.ok(corner.top > front.height + 0.9 && corner.top < front.height + 2)
})
test('neighbours differ: 33 and 35, 42 and 44, 13 and the narrow brown house beside it', () => {
  for (const [a, b] of [[217836309, 223127181], [217836313, 995267341], ['217834435,2428,2068', 1015338624]]) {
    const [p, q] = [facts[a], facts[b]]
    assert.ok(p.design !== q.design, a + ' and ' + b + ' have the same design')
    assert.ok([16, 8, 0].some((k) => Math.abs(((p.wall >> k) & 255) - ((q.wall >> k) & 255)) > 18), a + ' and ' + b + ' have the same colour')
  }
})
test('every fact names a house of the map, says where it was seen and is the one in use', () => {
  for (const [name, fact] of Object.entries(facts)) {
    const b = findBlock(net, name.includes(',') ? name : +name)
    assert.ok(fact.source?.length > 10, name)
    const [id, x, z] = name.split(',')
    assert.equal(factOf(+id, x ? [+x, +z] : [0, 0]), fact, name + ' is overruled by another file')
    if (fact.height) assert.equal(b.h, fact.height, name)
  }
})
test('the shops of the lower house are high and stay below its first belt', () => {
  const { at } = build(lower, 'lower house')
  const shops = at.holes.filter((q) => q.lo < 1.2 && q.hi - q.lo > 3)
  assert.ok(shops.length >= 5)
  assert.ok(shops.every((q) => q.hi < 5.8))
})
