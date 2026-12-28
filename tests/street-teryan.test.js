// Teryan and Nalbandyan Streets: the facts of their houses and the three stretches built
// by hand (Republic Square end, the twins at Tumanyan Street, Teryan 62, 66 and 69).
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/teryan.js'
import { shopWords } from '../src/houseFacts/index.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as nalbandyan from '../src/living/streets/teryannalbandyan.js'
import * as courts from '../src/living/streets/teryancourts.js'
import * as corners from '../src/living/streets/teryancorners.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { nalbandyan, courts, corners }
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
  for (const [id, height] of [[475880208, 20.4], [412964768, 16], [137377158, 19.4], [31869257, 9], [582499571, 9], [32804448, 9], [217810452, 15.4], [217839597, 14.6], [217850628, 17.1], [168367914, 42]])
    assert.ok(Math.abs(house(id).h - height) < 0.01, id + ' is ' + house(id).h + ' m high')
})
test('The red and the salmon twin are the same house in two colours', () => {
  const [a, b, c] = [facts[31869257], facts[582499571], facts[32804448]]
  assert.deepEqual([a.type, a.design, a.floors, a.height], [c.type, c.design, c.floors, c.height])
  assert.equal(a.wall, b.wall, 'both halves of number 21 have one colour')
  assert.notEqual(a.wall, c.wall)
})
test('The corner rooms of the twins rise above the wings, the round corner of Teryan 62 ends at its cornice', () => {
  for (const [module, name, low, high] of [
    [courts, 'Nalbandyan 21, middle of the court', 11, 15.5], // with its chimneys
    [courts, 'Nalbandyan 23, middle of the court', 11, 15.5],
    [corners, 'Teryan 62, round corner', 17, 19],
    [corners, 'Teryan 66, hollow front', 41, 46],
    [corners, 'Teryan 69', 15.5, 17], // the gable over its cornice
  ]) {
    const y = top(draw(module, name))
    assert.ok(y >= low && y <= high, name + ' ends at ' + y.toFixed(1) + ' m')
  }
})
test('No window or shop closes a drive', () => {
  for (const module of Object.values(files))
    for (const place of module.places)
      for (const w of draw(module, place.name).walls)
        for (const d of w.passages ?? []) for (const q of w.holes) if (!q.passage && q.hi - q.lo > 0.5 && q.lo < d.top - 0.2) assert.ok(q.r <= d.from + 0.01 || q.l >= d.to - 0.01, place.name + ': an opening stands in the drive at ' + q.l.toFixed(1))
})
test('The way between Nalbandyan 5 and 7 stays open under the new bay', () => {
  // The bay is a bridge: nothing solid between the two houses, and nothing drawn in the way.
  const s = survey('teryannalbandyan', nalbandyan, net),
    { kit, at } = draw(nalbandyan, 'Nalbandyan 5, bay over the drive'),
    far = kit.wall(137377158, 1).at(0, 0),
    near = at.at(at.length, 0),
    d = Math.hypot(far.x - near.x, far.z - near.z),
    [ux, uz] = [(far.x - near.x) / d, (far.z - near.z) / d]
  assert.ok(d > 4 && d < 8, 'the gap is ' + d.toFixed(1) + ' m wide')
  for (const q of s.solids) for (let t = 1; t < d - 0.9; t += 0.5) assert.ok(Math.hypot(q.x - near.x - ux * t, q.z - near.z - uz * t) > 0.8, 'something solid stands in the drive')
  const { pos, count } = kit.pen.stone
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [pos[i * 3] - near.x, pos[i * 3 + 1] - at.Y, pos[i * 3 + 2] - near.z],
      along = x * ux + z * uz,
      off = Math.abs(x * uz - z * ux)
    if (off < 9 && along > 0.75 && along < d - 0.75) assert.ok(y < 0.05 || y > 3.6, 'stone at ' + y.toFixed(1) + ' m over the drive')
  }
})
test('Both courts of the twins can be entered from the street', () => {
  const { solids } = survey('teryancourts', courts, net)
  // Lines from the crossing to the stairs, on both sides of the middle of a court.
  for (const [[ax, az], [bx, bz]] of [[[-5648, 3430], [-5670, 3430.5]], [[-5648, 3438.5], [-5670, 3438.5]], [[-5627, 3418], [-5627, 3400]], [[-5636, 3418], [-5636, 3400]]])
    for (let t = 0; t <= 1; t += 0.04) {
      const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t]
      for (const b of solids) {
        const [dx, dz] = [x - b.x, z - b.z],
          a = b.angle ?? 0,
          u = Math.abs(dx * Math.cos(a) + dz * Math.sin(a)),
          v = Math.abs(-dx * Math.sin(a) + dz * Math.cos(a))
        assert.ok(u > (b.w ?? b.r ?? 0) + 0.3 || v > (b.d ?? b.r ?? 0) + 0.3, `${b.living ?? 'something'} closes the way at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      }
    }
})
test('Signs carry names of the map or a plain word', () => {
  // Plain words that no list of the game has: travel, books, flowers.
  const plain = new Set([...Object.keys(shopWords), 'ՏՈՒՐԻԶՄ', 'ԳՐԱՏՈՒՆ', 'ԾԱՂԻԿՆԵՐ']),
    // Teryan 69 carries these in the photo of June 2023, the name of the bank one letter below the other.
    seen = new Set(['ՏԱՇԻՐ', 'ТАШИР', ...'ՀԱՅԲԻԶՆԵՍԲԱՆԿARMBUSINESSBANK']),
    names = new Set(streetSigns(data.shops).concat(streetExtras).map((s) => s[8].toUpperCase()))
  for (const [file, module] of Object.entries(files))
    for (const place of module.places) for (const { text } of draw(module, place.name).kit.pen.texts) assert.ok(/^\d+$/.test(text) || plain.has(text) || (file === 'corners' && seen.has(text)) || names.has(text.toUpperCase()), file + ': "' + text + '" is neither on the map nor a plain word')
})
test('A shop of the map keeps its name on a wall that was built anew', () => {
  // The game takes the old shop front away as soon as a wall is taken (shopTaken in living/plan.js).
  const rows = streetSigns(data.shops).concat(streetExtras)
  let met = 0
  for (const [file, module] of Object.entries(files)) {
    const words = new Set(module.places.flatMap((p) => draw(module, p.name).kit.pen.texts.map((t) => t.text.toUpperCase())))
    const kit = newKit(net, new Pen())
    for (const [id, ...ks] of module.takes)
      for (const k of ks) {
        const w = kit.wall(id, k),
          a = w.at(0, 0),
          b = w.at(w.length, 0),
          [dx, dz] = [(b.x - a.x) / w.length, (b.z - a.z) / w.length]
        for (const [shop, x, z, nx, nz, , , , name] of rows) {
          if (shop !== w.building.id || nz * dx - nx * dz < 0.9) continue
          const [u, v] = [x / 10 - 6000 - a.x, z / 10 + 3000 - a.z],
            along = u * dx + v * dz
          if (along < -1 || along > w.length + 1 || Math.abs(v * dx - u * dz) > 1.6) continue
          met++
          assert.ok(words.has(name.toUpperCase()), `${name} was at ${along.toFixed(1)} m of wall ${id}/${k}, ${file} does not show it`)
        }
      }
  }
  assert.ok(met >= 5, 'only ' + met + ' shops found, the search is wrong')
})
test('Neighbours do not look the same', () => {
  for (const row of [
    ['475880208,27,6831', 412964768],
    [412964768, 137377158],
    [31869257, 32804448],
    [821224754, 1336645096],
    [217810452, 821224754],
  ]) {
    const [a, b] = row.map((k) => facts[k])
    assert.ok(a.design !== b.design || a.wall !== b.wall, row.join(' and ') + ' have the same design and colour')
  }
})
test('Every fact says where it was seen', () => {
  for (const [id, f] of Object.entries(facts)) assert.ok(f.source?.length > 8, id + ' has no source')
})
