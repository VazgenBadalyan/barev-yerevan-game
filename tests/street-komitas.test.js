// Komitas Avenue and Azatutyan Avenue: what somebody would notice who walks along them.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { factOf } from '../src/houseFacts/index.js'
import facts from '../src/houseFacts/komitas.js'
import { Pen } from '../src/living/pen.js'
import { findBlock, newKit, run } from '../src/living/plan.js'
import { shopWords } from '../src/houseFacts/index.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as market from '../src/living/streets/komitasmarket.js'
import * as corner from '../src/living/streets/komitascorner.js'
import * as factory from '../src/living/streets/komitasfactory.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const modules = { market, corner, factory }
// Builds one place on paper: its wall, its openings, its words and its highest point.
function build(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place "' + name + '"')
  const kit = newKit(net, new Pen()),
    walls = [],
    { find } = kit
  kit.find = (...a) => walls[walls.push(find(...a)) - 1]
  const at = run(module, place, kit)
  const { pos, count } = kit.pen.stone
  let [low, top] = [Infinity, -Infinity]
  for (let i = 1; i < count * 3; i += 3) {
    top = Math.max(top, pos[i])
    low = Math.min(low, pos[i])
  }
  return { at, walls, top: top - at.Y, low: low - at.Y, height: at.height, texts: kit.pen.texts.map((t) => t.text) }
}
const rgb = (c) => [c >> 16, (c >> 8) & 255, c & 255]
const redness = (c) => rgb(c)[0] - rgb(c)[2]
const apart = (a, b) => Math.max(...rgb(a).map((v, k) => Math.abs(v - rgb(b)[k])))
const block = (name) => findBlock(net, String(name).includes(',') ? name : +name)

test('the market is a high gabled hall between low porches', () => {
  assert.equal(block(57872903).h, 7.9)
  const hall = build(market, 'market, hall'),
    porch = build(market, 'market, porches')
  // The mast on the roof is the highest thing, the gable itself ends near 15 m.
  assert.ok(hall.top > 14.9 && hall.top < 22, 'the hall ends at ' + hall.top.toFixed(1))
  assert.ok(porch.top < 9.2, 'the porches are ' + porch.top.toFixed(1) + ' m high')
  assert.ok(hall.at.holes.some((q) => q.arch > 2 && q.hi > 9.5), 'no great arch in the middle')
  assert.deepEqual([...new Set(hall.texts)], ['ՇՈՒԿԱ'])
})
test('four equal towers stand at even steps on the low hall beside the market', () => {
  const towers = market.places.filter((p) => p.part.name === 'tower')
  assert.equal(towers.length, 4)
  const hall = block('1217584914,964,-25285')
  for (const p of towers) {
    const t = build(market, p.name)
    assert.ok(t.top > 45 && t.top < 53, p.name + ' ends at ' + t.top.toFixed(1))
    assert.ok(t.low <= hall.h && t.low > hall.h - 2, `${p.name} starts at ${t.low.toFixed(1)}, the hall is ${hall.h} m high`)
  }
  const steps = towers.slice(1).map((p, i) => Math.hypot(p.spot[0] - towers[i].spot[0], p.spot[1] - towers[i].spot[1]))
  assert.ok(Math.max(...steps) - Math.min(...steps) < 1, 'steps ' + steps.map((s) => s.toFixed(1)))
})
test('Komitas 12 has five floors and a bank, 12/1 behind it is more than twice as high', () => {
  assert.equal(block(117960825).h, 17)
  assert.equal(block(117960810).h, 38)
  assert.ok(build(corner, 'Komitas 12, bank').texts.includes('ԲԱՆԿ'))
  const { holes } = build(corner, 'Komitas 12, bank').at
  const rows = new Set(holes.filter((q) => q.lo > 4).map((q) => Math.round(q.lo / 3.2)))
  assert.ok(rows.size >= 4, 'four rows of windows above the shops, not ' + rows.size)
  assert.ok(build(corner, 'Komitas 12/1, front').top > 38.9)
})
test('Azatutyan 24 is red, 24/1 a cube of lattice that is much higher, and 24/9 has a watch tower', () => {
  const red = build(factory, 'Azatutyan 24, arches')
  assert.ok(redness(red.at.panels[0].tone) > 60, 'the old factory is not red')
  assert.ok(red.at.holes.filter((q) => q.arch > 1 && q.lo < 1).length === 4, 'four round shop windows')
  const cube = build(factory, 'Azatutyan 24/1, avenue')
  assert.ok(cube.height > red.height + 8, `cube ${cube.height}, red house ${red.height}`)
  const watch = build(factory, 'Azatutyan 24/9, tower')
  assert.ok(watch.top > watch.height + 5, 'the tower is only ' + (watch.top - watch.height).toFixed(1) + ' m higher')
})
test('Komitas is brown with a touch of violet, upper Azatutyan orange red', () => {
  const tones = (list) => list.map((id) => redness(facts[id].wall))
  const azatutyan = tones([119516106, '119516094,10883,-25448', '167949745,12256,-26287', 167949762])
  const komitas = tones([49643692, 56995006, 57872411, 117960825, 56995026, 81645796])
  assert.ok(Math.min(...azatutyan) > Math.max(...komitas) + 25, `${azatutyan} against ${komitas}`)
})
test('neighbours on Komitas do not look the same', () => {
  // In the order of the street, north side and south side.
  for (const row of [
    ['514938695,-19750,-16936', '514938695,-18842,-17422', '50897607,-18314,-17886'],
    [49643692, 49643712, 49643690],
    [49205983, 56995006, 56995007, 56995027, 223153487, 56995029],
    [82685020, 119516079, 218609583, 481327572, 119516122, 218609589, '151543126,7508,-23817', '151543126,8149,-23770', 151543149],
    [220740481, 117960833, '117960782,-17986,-17156', 117960825],
    [17719269, 50005042, 117967730, 49774757, 49774765],
    [48719563, 56995004, 56995025, 56995026, 479309657, '479308746,-374,-23680', '479308746,154,-23651', '271061839,837,-23621'],
    ['80507102,2594,-23517', 82683561, 81645796, 134047382],
    [167949751, '119516094,10883,-25448', 119516106],
  ])
    for (let i = 1; i < row.length; i++) {
      const [a, b] = [facts[row[i - 1]], facts[row[i]]]
      assert.ok(a && b, 'facts for ' + row[i - 1] + ' and ' + row[i])
      const far = apart(a.wall, b.wall)
      assert.ok(far >= (a.design === b.design ? 14 : 8), `${row[i - 1]} and ${row[i]} look alike (${far})`)
    }
})
test('every fact names a house of the map, says where it was seen and is the one in use', () => {
  for (const [name, fact] of Object.entries(facts)) {
    const b = block(name)
    assert.ok(b, name + ' is not on the map')
    assert.ok(fact.source?.length > 10, name + ' has no source')
    const [id, x, z] = name.split(',')
    assert.equal(factOf(+id, x ? [+x, +z] : [0, 0]), fact, name + ' is overruled by another file')
    if (fact.height) assert.equal(b.h, fact.height, name)
  }
})
test('signs carry a plain word or a name of the map', () => {
  // Words no list of the game has. They stood on the boards of 2019: market, heating,
  // cooling, department store, goods, carpets.
  const plain = new Set([...Object.keys(shopWords), 'ՇՈՒԿԱ', 'ՋԵՌՈՒՑՈՒՄ', 'ՀՈՎԱՑՈՒՄ', 'ՀԱՆՐԱԽԱՆՈՒԹ', 'ՄԹԵՐՔ', 'ԳՈՐԳԵՐ', 'ԲԱՆԿ'])
  const names = new Set(streetSigns(net.data.shops).concat(streetExtras).map((s) => s[8]))
  for (const [file, module] of Object.entries(modules))
    for (const place of module.places)
      for (const text of build(module, place.name).texts) assert.ok(plain.has(text) || names.has(text) || /^\d+(\/\d+)?$/.test(text), file + ': "' + text + '" is neither on the map nor a plain word')
})
