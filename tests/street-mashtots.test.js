// Mashtots Avenue from the Victory Bridge to the Matenadaran: the facts of its houses
// and the three stretches built by hand (towers at the bridge, market, Markaryan).
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/mashtots.js'
import { shopWords } from '../src/houseFacts/index.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as towers from '../src/living/streets/mashtotstowers.js'
import * as market from '../src/living/streets/mashtotsmarket.js'
import * as markaryan from '../src/living/streets/mashtotsmarkaryan.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { towers, market, markaryan }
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
  return { kit, walls, at: walls[0] }
}
function top({ kit, at }) {
  const { pos, count } = kit.pen.stone
  let y = -Infinity
  for (let i = 0; i < count; i++) y = Math.max(y, pos[i * 3 + 1] - at.Y)
  return y
}

test('The houses have the heights of the photos', () => {
  for (const [id, height] of [[1009503965, 17], [218664812, 17], [218635811, 15.6], [543673139, 16.8], [532546018, 12.6], [33292330, 11]]) assert.ok(Math.abs(house(id).h - height) < 0.01, id + ' is ' + house(id).h + ' m high')
})
test('Towers, loggia and round corner rise above their wings', () => {
  for (const [module, name, low, high] of [
    [towers, 'Paronyan 1, tower', 25, 26.5],
    [towers, 'Mashtots 4, tower', 25, 26.5],
    [market, 'Mashtots 8, left half', 17.4, 20],
    [market, 'Mashtots 5B, loggia on the roof', 21, 24.5],
    [markaryan, 'Mashtots 22, top of the round corner', 13.4, 15],
  ]) {
    const y = top(draw(module, name))
    assert.ok(y >= low && y <= high, name + ' ends at ' + y.toFixed(1) + ' m')
  }
})
test('No window or shop closes a drive', () => {
  let drives = 0
  for (const module of Object.values(files))
    for (const place of module.places)
      for (const w of draw(module, place.name).walls)
        for (const d of w.passages ?? []) {
          drives++
          for (const q of w.holes) if (!q.passage && q.hi - q.lo > 0.5 && q.lo < d.top - 0.2) assert.ok(q.r <= d.from + 0.01 || q.l >= d.to - 0.01, place.name + ': an opening stands in the drive at ' + q.l.toFixed(1))
        }
  assert.ok(drives > 0, 'the drives of Paronyan 1 and Mashtots 4 are open')
})
test('Signs carry names of the map or a plain word', () => {
  // Plain words that no list of the game has: karaoke, as in photo 04.
  const plain = new Set([...Object.keys(shopWords), 'ԳՐՔԵՐ', 'ԿԱՐԱՈԿԵ'])
  const names = new Set(streetSigns(data.shops).concat(streetExtras).map((s) => s[8]))
  for (const [file, module] of Object.entries(files))
    for (const place of module.places) for (const { text } of draw(module, place.name).kit.pen.texts) assert.ok(plain.has(text) || names.has(text), file + ': "' + text + '" is neither on the map nor a plain word')
})
test('The shops of the map keep their names at number 5B', () => {
  const texts = ['Mashtots 5B, left half', 'Mashtots 5B, three arches'].flatMap((n) => draw(market, n).kit.pen.texts.map((t) => t.text))
  for (const name of ['Ալֆա Ֆարմ', 'Gabrieli', 'Roberto Piraloff', 'Bogatto', 'RG Pharm']) assert.ok(texts.includes(name), name + ' is missing')
})
test('Neighbours on the avenue do not look the same', () => {
  // In the order of the street, odd side and even side.
  for (const row of [
    [1009503964, 1009503965],
    [218635811, 543673138],
    [218664820, 218664810, 218664812, 133142437],
    [474450621, '33045819,-9114,7990', '33045819,-8576,7647', '33045821,-8099,7033', '33045821,-7691,6677', 133142445],
    [33291484, 532546018, 33292330],
    [445336952, 1013678633, 33230613],
  ])
    for (let i = 1; i < row.length; i++) {
      const [a, b] = [facts[row[i - 1]], facts[row[i]]]
      assert.ok(a && b, 'facts for ' + row[i - 1] + ' and ' + row[i])
      assert.ok(a.design !== b.design || a.wall !== b.wall, row[i - 1] + ' and ' + row[i] + ' have the same design and colour')
    }
})
test('Every fact says where it was seen', () => {
  for (const [id, f] of Object.entries(facts)) assert.ok(f.source?.length > 8, id + ' has no source')
})
test('The garden at Buzand Street leaves the ways between its beds free', () => {
  const s = survey('mashtotsmarkaryan', markaryan, net),
    beds = s.solids.filter((q) => q.living === 'bed')
  assert.equal(beds.length, 4)
  // The path between the beds at the avenue and the inner beds, end to end.
  for (let t = -13; t <= 13; t += 1) {
    const x = -6508.86 + t * 0.656,
      z = 3294.57 - t * 0.755
    for (const b of beds) {
      const [dx, dz] = [x - b.x, z - b.z],
        u = Math.abs(dx * Math.cos(b.angle) + dz * Math.sin(b.angle)),
        v = Math.abs(-dx * Math.sin(b.angle) + dz * Math.cos(b.angle))
      assert.ok(u > b.w + 0.35 || v > b.d + 0.35, 'a bed closes the path at ' + x.toFixed(1) + ', ' + z.toFixed(1))
    }
  }
})
