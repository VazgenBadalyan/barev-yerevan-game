// Tigran Mets Avenue, Khorenatsi Street, Arshakunyats Avenue, Agatangeghos Street and the
// station: the facts of their houses and the three houses built by hand (the fork, the
// corner of Agatangeghos Street, the government house of the First Republic).
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/tigranmets.js'
import { shopWords } from '../src/houseFacts/index.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as fork from '../src/living/streets/tigranmetsfork.js'
import * as corner from '../src/living/streets/tigranmetscorner.js'
import * as governor from '../src/living/streets/tigranmetsgovernor.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { fork, corner, governor }
const house = (id) => net.blocks.find((b) => String(b.id) === String(id))
// Everything one place draws: the kit with its walls.
function draw(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place called ' + name)
  const kit = newKit(net, new Pen()),
    walls = []
  for (const way of ['find', 'line']) {
    const ask = kit[way]
    kit[way] = (...q) => {
      const w = ask.apply(kit, q)
      walls.push(w)
      return w
    }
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
  for (const [id, height] of [[223099237, 17.4], [473426849, 14.2], [473426850, 14.2], [31663181, 17.1]])
    assert.ok(Math.abs(house(id).h - height) < 0.01, id + ' is ' + house(id).h + ' m high')
})
test('The lantern of Agatangeghos 29 stands clear of the gable', () => {
  const y = top(draw(corner, 'Agatangeghos 29, fifth floor and lantern'))
  assert.ok(y > 23 && y < 31, 'lantern and aerial end at ' + y.toFixed(1) + ' m')
  for (const p of corner.places.slice(0, 3)) assert.ok(top(draw(corner, p.name)) < 16, p.name + ' is higher than the orange cornice')
})
test('The way into the government house is not closed by a window', () => {
  let ways = 0
  for (const p of governor.places)
    for (const w of draw(governor, p.name).walls)
      for (const d of w.holes ?? [])
        if (d.lo < 0.3 && d.hi > 2) {
          ways++
          for (const q of w.holes) if (q !== d && q.lo < d.hi - 0.05 && q.hi > d.lo + 0.05) assert.ok(q.r <= d.l + 0.02 || q.l >= d.r - 0.02, p.name + ': an opening stands in the door at ' + q.l.toFixed(1))
        }
  assert.ok(ways >= 2, 'both streets have a door, found ' + ways)
})
test('Signs carry names of the map or a plain word', () => {
  const names = new Set(streetSigns(data.shops).concat(streetExtras).map((s) => s[8])),
    plain = new Set(Object.keys(shopWords))
  // Read in the photos of the fork and of the government house, in small letters here.
  const seen = new Set(['տաշիր պիցցա', 'tashir pizza', 'araratbank']),
    read = (text) => seen.has(text.toLowerCase().replace(/\s+/g, ' '))
  for (const [file, module] of Object.entries(files))
    for (const p of module.places) for (const { text } of draw(module, p.name).kit.pen.texts) assert.ok(plain.has(text) || names.has(text) || read(text), file + ': "' + text + '" is neither on the map, nor in a photo, nor a plain word')
})
test('The round board of the pizzeria leaves the pavement free', () => {
  const solids = survey('tigranmetsgovernor', governor, net).solids
  assert.equal(solids.length, 1)
  const [q] = solids,
    w = newKit(net, new Pen()).wall(31663181, 6),
    [dx, dz] = [q.x - w.X, q.z - w.Z]
  // 1.8 m between the board and the wall.
  assert.ok(-dx * w.sin + dz * w.cos > 2, 'the board stands too near to the wall')
})
test('Neighbours do not look the same', () => {
  // In the order of the street, one row for each side of a block.
  for (const row of [
    [220513126, 221354917, 220513117, 217842018, 220513115, 220513119],
    [31728453, 424490252, 31728454, 424490254, 424490255, 31728455],
    [32389466, 993972873, 32389050, 223099242, 32389049, 223099244, 32389040, 223099245, 1101305829, 223099257],
    [514689599, 32388306, 32388305, 32388304, 32388303, 474872264, 532541196, 543276840, 543277151],
    [222273302, 222273304, 216061423, 473426850],
    [32389467, 223099231, 993985261, 32389463, 223099233, 32389462, 477080106, 477080107, 477080108, 495462420, 32389038],
    [32388501, 32388498, 32388314, 32388495, 223099247, 32388308, 32388312, 32388311, 32388309, 32384205],
    [1074553837, 1011874363, 218664819, 218697574, 218703442, 218697577],
    [801991980, 218664818, 218697573, 218703440, 218703426, 218697575, 218703427],
    [475435002, 222396086, 82072432, 32389468],
    [222273287, 222273290, 222273299],
    [473048640, 727206732, 473048632, 473048635, 473048636, 473048637, 525104783, 525104784],
    [525104771, 534287237, 525104772, 540006997],
    [525104764, 735204302, 735204303, 380515485, 763015296, 763015297, 763015298, 763015300],
    [173301314, 33046508],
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
test('A house of the avenue is dark or brown tuff, never white', () => {
  // The photos show no light front between the square and the fork.
  for (const id of [220513126, 220513117, 217842018, 220513115]) {
    const c = facts[id].wall
    assert.ok(((c >> 16) & 255) < 130, id + ' is lighter than in the photo')
  }
})
