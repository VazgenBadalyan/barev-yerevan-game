// Sayat-Nova Avenue, Khanjyan, Isahakyan and Yervand Kochar Street: the facts of their
// houses, the two groups built by hand and the green strip near the Opera.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/sayatnova.js'
import { shopWords } from '../src/houseFacts/index.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import { clearSpot } from '../src/passersbyPlan.js'
import * as ensemble from '../src/living/streets/sayatnovaensemble.js'
import * as nalbandyan from '../src/living/streets/sayatnovanalbandyan.js'
import * as strip from '../src/living/streets/sayatnovastrip.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { ensemble, nalbandyan }
const house = (name) => net.blocks.find((b) => String(b.id) === String(name).split(',')[0])
// Everything one place draws: the kit with its walls, and the points of the stone.
function draw(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place called ' + name)
  const kit = newKit(net, new Pen()),
    walls = [],
    find = kit.find
  kit.find = (...ask) => {
    const w = find(...ask)
    walls.push(w)
    return w
  }
  run(module, place, kit)
  return { kit, at: walls[0] }
}
const windows = ({ at }, low, high) => at.holes.filter((q) => !q.passage && q.lo >= low && q.lo < high)

test('The houses have the heights of the photos', () => {
  for (const [id, height] of [[820116223, 15.5], [820116224, 19.6], [493510221, 15.5], [217810443, 17.7], [217810447, 17.7]]) assert.ok(Math.abs(house(id).h - height) < 0.01, id + ' is ' + house(id).h + ' m high')
})
test('Number 5 has ten great arches and ten pairs of round windows under the roof', () => {
  const halves = ['Sayat-Nova 5, bays 1 to 5', 'Sayat-Nova 5, bays 6 to 10'].map((n) => draw(ensemble, n))
  const arches = halves.flatMap((h) => windows(h, 8.5, 9.5)),
    small = halves.flatMap((h) => windows(h, 15.2, 16.2))
  assert.equal(arches.length, 10)
  assert.equal(small.length, 20)
  for (const a of arches) assert.ok(a.hi - a.lo > 5, 'an arch goes over two floors')
})
test('The corner at Teryan Street has an open loggia on each of its three faces', () => {
  for (const name of ['Sayat-Nova 7, avenue', 'Sayat-Nova 7, corner']) {
    const open = windows(draw(ensemble, name), 8.5, 9.2).filter((q) => q.hi - q.lo > 4.5)
    assert.equal(open.length, 1, name)
  }
})
test('Numbers 25 and 27/25 have three upper floors over a ground floor on a high foot', () => {
  const avenue = draw(nalbandyan, 'Sayat-Nova 27/25, avenue, corner part')
  for (const [low, high] of [[2.2, 2.6], [5.6, 7], [10.3, 11.5], [13.8, 14.9]]) assert.equal(windows(avenue, low, high).length, 4, 'windows between ' + low + ' and ' + high + ' m')
})
test('Signs carry names of the map or a plain word', () => {
  // The map writes the jeweller of number 7 with a mistake in the first word.
  const plain = new Set([...Object.keys(shopWords), 'ԶԱՐԴ ԷԼԻՏ'])
  const names = new Set(streetSigns(data.shops).concat(streetExtras).map((s) => s[8].toUpperCase()))
  for (const [file, module] of Object.entries(files))
    for (const place of module.places) for (const { text } of draw(module, place.name).kit.pen.texts) assert.ok(plain.has(text) || names.has(text.toUpperCase()), file + ': "' + text + '" is neither on the map nor a plain word')
})
test('Neighbours do not look the same', () => {
  // In the order of the street, both sides.
  for (const row of [
    [678756169, 678756168],
    [217834456, 217810435, 217834434, 217834438, '636293807,5508,4246', '636293807,5671,4425', 488747931],
    [133085784, 217810443],
    [217810446, 217810448, 217810449, 217810451, 802701844, 802701845, 83704773],
    // Khanjyan Street from the station to the Vernissage
    [678730225, '822275852,6138,8321', '822275852,5939,8715', 822275853, '822275854,6382,7809', '822275854,6522,7472', 217810453, 223131990, 217810455, 98621069, 217810457, 217810458, 217810459],
    [217836308, 32850010],
    // Yervand Kochar Street: 5 and 7 are twins, and so are the towers 19 and 23.
    [31651601, 31832726, 49455701],
    [31832724, 31822897, 31822901, 31822900, 32390017, 31822902],
    [257620773, 49455698, 49455697],
  ])
    for (let i = 1; i < row.length; i++) {
      const [a, b] = [facts[row[i - 1]], facts[row[i]]]
      assert.ok(a && b, 'facts for ' + row[i - 1] + ' and ' + row[i])
      assert.ok(a.design !== b.design && a.wall !== b.wall, row[i - 1] + ' and ' + row[i] + ' look the same')
    }
})
test('Every fact says where it was seen', () => {
  for (const [id, f] of Object.entries(facts)) assert.ok(f.source?.length > 8, id + ' has no source')
})
test('Nobody walks on the lawn between the two roads', () => {
  // The middle line from the Opera to Teryan Street.
  for (let t = 6; t < 250; t += 12) {
    const x = -5964 + 0.559 * t, z = 2779 + 0.829 * t
    assert.ok(!clearSpot(net, x, z), 'a walker may go at ' + x.toFixed(0) + ', ' + z.toFixed(0))
  }
})
test('Trees, beds and hedges of the strip stand off the road', () => {
  const s = survey('sayatnovastrip', strip, net)
  assert.ok(s.solids.length > 10, s.solids.length + ' things')
  for (const q of s.solids) {
    const near = net.nearest(q.x, q.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.35, (q.living ?? 'a thing') + ' at ' + q.x.toFixed(1) + ', ' + q.z.toFixed(1) + ' stands on ' + near.edge.street.en)
  }
})
