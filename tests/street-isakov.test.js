import { plotId } from '../src/plotVisit.js'
// Kievyan Street, Isakov Avenue and the head of the bridge as people know them: what
// somebody would notice who walks from the bridge up to Barekamutyun.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import facts from '../src/houseFacts/isakov.js'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/isakovkievyan.js'
import * as towers from '../src/living/streets/isakovtowers.js'
import * as statue from '../src/living/streets/isakovstatue.js'

const load = () => makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const net = load()
// Builds one place on paper and answers its parts, its words and its highest point.
function build(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place "' + name + '"')
  const kit = newKit(net, new Pen()),
    said = [],
    parts = []
  const { find, line, ground } = kit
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
  kit.ground = (...a) => listen(ground.apply(kit, a))
  const at = run(module, place, kit)
  const { pos, count } = kit.pen.stone
  let top = -Infinity
  for (let i = 1; i < count * 3; i += 3) top = Math.max(top, pos[i])
  return { at, said, parts, top, roof: at.Y + (at.height ?? 0) }
}
const near = (a, b, d, words) => assert.ok(Math.abs(a - b) <= d, words + ': ' + a.toFixed(2) + ' and ' + b.toFixed(2))

test('two towers of the same height with an open lantern stand at the head of the bridge', () => {
  const [n, s] = ['the northern tower, side of the bridge', 'the southern tower'].map((name) => build(towers, name))
  near(n.top, s.top, 1.5, 'the two lanterns')
  assert.ok(n.top > n.roof + 5.5, 'no lantern on the northern tower')
  assert.ok(s.top > s.roof + 15, 'the southern tower does not rise above number 2')
})
test('the roofs step as in the photos: 14 and 14A, 12, and the two halves of 10 run on', () => {
  const roof = (name) => build(street, name).roof
  near(roof('Kievyan 10'), roof('Kievyan 10, side of Orbeli Brothers Street'), 0.3, 'number 10')
  near(roof('Kievyan 8, behind the lawn'), roof('Kievyan 8, the lower part'), 0.05, 'number 8')
  assert.ok(roof('Kievyan 14') > roof('Kievyan 12, beside 14') + 1.5, '14 is a floor higher than 12')
  // Below the top floor of 24 runs its main cornice. The eaves of 22 meet it.
  near(roof('Kievyan 22, beside 24'), roof('Kievyan 24, the three arches') - 3.35, 0.9, 'the eaves of 22 and the main cornice of 24')
  for (const [tower, beside] of [['Kievyan 14, the tower', 'Kievyan 14'], ['Kievyan 7, the tower over the archway', 'Kievyan 7, beside the school']])
    assert.ok(build(street, tower).top > roof(beside) + 4, 'no tower on ' + beside)
})
test('number 7 has three tall arches in a row, number 8 three in its gable', () => {
  // A house over an archway consists of several walls.
  const tall = (name) => build(street, name).parts.flatMap((p) => p.holes ?? []).filter((q) => q.arch > 1 && q.hi - q.lo > 6 && q.depth > 0.3 && q.depth < 1)
  assert.equal(tall('Kievyan 7, the three arches').length, 3)
  const gable = build(street, 'Kievyan 8, the gable over the archway')
  assert.equal(tall('Kievyan 8, the gable over the archway').length, 3)
  assert.ok(gable.top > gable.roof + 2, 'no gable')
})
test('one can walk through all archways of the street into the yards', () => {
  const streets = load()
  for (const [name, m] of [['isakovkievyan', street], ['isakovtowers', towers], ['isakovstatue', statue]]) streets.registerSite(frame(0, 0, 0), survey(name, m, net).solids)
  const gates = [
    ...towers.places.filter((p) => p.number).map((p) => build(towers, p.name)),
    ...['Kievyan 7, the tower over the archway', 'Kievyan 8, the gable over the archway', 'Kievyan 22, the gable over the archway'].map((name) => build(street, name)),
  ]
  // The piece between two houses, which the map does not have, holds the archway.
  const ways = gates.map(({ parts }) => parts.find((q) => q.holes?.some((h) => h.depth > 5 && h.r - h.l > 2.5)))
  assert.equal(ways.filter(Boolean).length, 8)
  for (const [i, at] of ways.entries())
    for (let z = 2.5; z > -13; z -= 0.5) {
      const p = at.at(at.length / 2, z)
      assert.ok(!streets.contact(p.x, p.z, 0.4, 0), 'something stands in archway ' + i + ', ' + -z + ' m behind the street')
    }
})
test('Admiral Isakov stands in the ring of paths on his terrace and one can walk round him', () => {
  const { at, top, said } = build(statue, 'Admiral Isakov')
  assert.ok(top - at.Y > 4.8 && top - at.Y < 6, 'the monument is ' + (top - at.Y).toFixed(1) + ' m high')
  assert.ok(said.some((text) => /ԻՍԱԿՈՎ/.test(text)), 'no name on the granite')
  const streets = load()
  streets.registerSite(frame(0, 0, 0), survey('isakovstatue', statue, net).solids)
  for (const [x, z] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) assert.ok(streets.contact(at.X + x, at.Z + z, 0.4, 0), 'one can walk into the granite')
  // The paths of the map: from the junction, round the monument and out to the avenue
  const paths = [
    [[-8663.3, 5034.1], [-8644.8, 5030.7], [-8640.3, 5028.3], [-8639.5, 5023], [-8636.9, 5020.6], [-8634.3, 5019.8], [-8629.6, 5020.8], [-8620.8, 5014.3]],
    [[-8640.3, 5028.3], [-8635.1, 5030.7], [-8631.2, 5029.6], [-8629.1, 5027.8], [-8628.4, 5024.9], [-8629.6, 5020.8]],
  ]
  for (const path of paths)
    for (let i = 1; i < path.length; i++)
      for (let t = 0; t <= 1; t += 0.1) {
        const [x, z] = [0, 1].map((k) => path[i - 1][k] + (path[i][k] - path[i - 1][k]) * t)
        assert.ok(!streets.contact(x, z, 0.4, 0), 'the path is blocked at ' + x.toFixed(1) + ', ' + z.toFixed(1))
      }
})
test('neighbours differ in stone or in design, and no ground floor is black', () => {
  const colour = (a, b) => [16, 8, 0].some((k) => Math.abs(((a >> k) & 255) - ((b >> k) & 255)) > 12)
  // Both sides, from the bridge to Barekamutyun. Numbers 10, 12, 14 and 22, 24 are one house or one pair in the photos.
  const rows = [
    ['117953300,-26067,-8991', '15868958,-24432,-10238'],
    ['117953313', '223145472,-25315,-8714', '117953265', '223145474,-24498,-9294', '463804457', '223145464,-23318,-10362'],
    ['117953370', '110780146', '117953267', '117953271', '15665021,-20644,-12324'],
    ['117953280', '117953297,-19748,-13032', '117953371', '117953275'],
  ]
  for (const row of rows)
    for (let i = 0; i < row.length; i++) {
      const [p, q] = [facts[row[i - 1]], facts[row[i]]]
      assert.ok(q, 'no fact for ' + row[i])
      if (p) assert.ok(p.design !== q.design || colour(p.wall, q.wall), row[i - 1] + ' and ' + row[i] + ' are twins')
    }
  const light = (c) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3
  for (const [name, { wall, base }] of Object.entries(facts)) if (base) assert.ok(light(base) > light(wall) * 0.75, 'the ground floor of ' + name + ' is black')
})
test('every fact names a house of the map, says where it was seen and is the one in use', () => {
  for (const [name, fact] of Object.entries(facts)) {
    const outlines = net.blocks.filter(b => String(b.id) === name || plotId(b, -6000, 3000) === name)
    for (const b of outlines) assert.deepEqual(b.fact, fact, name)
    assert.ok(outlines.length, name + ' is not in use')
    assert.ok(fact.source?.length > 10, name)
    if (fact.height) for (const b of outlines) assert.equal(b.h, fact.height, name)
  }
})
