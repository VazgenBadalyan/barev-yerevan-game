// Tumanyan and Pushkin Street: the facts of their houses and the three houses whose
// street fronts are built by hand (Tumanyan 15 and 23, Pushkin 56).
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/tumanyan.js'
import { shopWords } from '../src/houseFacts/index.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as number15 from '../src/living/streets/tumanyannumber15.js'
import * as number23 from '../src/living/streets/tumanyannumber23.js'
import * as pushkin56 from '../src/living/streets/tumanyanpushkin56.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { number15, number23, pushkin56 }
const house = (name) => net.blocks.find((b) => String(b.id) === String(name))
// Everything one place draws: the kit with its walls, and the points of the stone.
function draw(place, module) {
  const kit = newKit(net, new Pen()),
    walls = [],
    find = kit.find
  kit.find = (...ask) => {
    const w = find(...ask)
    walls.push(w)
    return w
  }
  run(module, place, kit)
  const { pos, count } = kit.pen.stone
  const points = Array.from({ length: count }, (_, i) => ({ x: pos[i * 3], y: pos[i * 3 + 1] - walls[0].Y, z: pos[i * 3 + 2] }))
  return { kit, walls, at: walls[0], points }
}
const all = Object.entries(files).flatMap(([file, module]) => module.places.map((place) => ({ file, place, ...draw(place, module) })))
const highest = (list) => list.reduce((y, p) => Math.max(y, p.y), -Infinity)

test('The three houses are as high as in the photos', () => {
  for (const [id, height] of [[31869260, 16.75], [614287923, 13], [82681426, 10.6]]) assert.ok(Math.abs(house(id).h - height) < 0.01, id + ' is ' + house(id).h + ' m high')
})
test('The round tower of number 23 stands on its house, behind the eaves', () => {
  const { points } = all.find((q) => q.place.part === 'corner'),
    dome = points.filter((p) => p.y > 14.6)
  assert.ok(highest(points) > 17 && highest(points) < 19, 'the dome ends at ' + highest(points).toFixed(1) + ' m')
  const [x, z] = ['x', 'z'].map((k) => (Math.min(...dome.map((p) => p[k])) + Math.max(...dome.map((p) => p[k]))) / 2)
  assert.ok(net.solid(x, z, 0), 'the middle of the tower is over the house')
  const wide = Math.max(...dome.map((p) => Math.hypot(p.x - x, p.z - z)))
  assert.ok(wide > 4 && wide < 5.4, 'the tower is ' + (wide * 2).toFixed(1) + ' m wide')
})
test('Only one tower stands at that corner', () => {
  // The older one was wider and lower and looked out under the new dome.
  assert.ok(!readFileSync(new URL('../src/civic.js', import.meta.url), 'utf8').includes('cornerLantern'))
})
test('The great loggia of number 15 has three open arches over three', () => {
  const { at } = all.find((q) => q.place.name === 'Tumanyan 15, great loggia')
  const open = at.holes.filter((q) => q.depth > 1)
  assert.equal(open.length, 5, 'three rooms above, two and a glazed one below')
  for (const q of open) assert.ok(q.l > 21 && q.r < 29.2, 'a room at ' + q.l.toFixed(1))
})
test('Signs carry names of the map, words of a photo or a plain word', () => {
  // The household shop: "Tumanyan Street, 15.png", February 2023. MEAT in yellow letters:
  // "Tumanyan street 23, Yerevan.jpg", August 2025. The rest are plates. A board leaves
  // out the LTD of the name on the map, as the shop signs of the game do.
  const seen = new Set([...Object.keys(shopWords), 'ԱՄԵՆ ԻՆՉ ՏԱՆ ՀԱՄԱՐ', 'MEAT', 'Թումանյան փողոց', '15', '+'])
  const names = streetSigns(data.shops).concat(streetExtras).flatMap((s) => [s[8], s[8]?.replace(/ (LTD|ՍՊԸ)$/u, '')])
  for (const { file, kit } of all) for (const { text } of kit.pen.texts) assert.ok(seen.has(text) || names.includes(text), file + ': "' + text + '" is neither on the map nor a plain word')
})
test('Neighbours do not look the same, and every fact says where it was seen', () => {
  for (const [a, b] of [[31859029, 217810460], [217783927, 662370477], [18715073, 168367694], [218703438, 217848042], [82681426, 173303002]]) assert.ok(facts[a].design !== facts[b].design && facts[a].wall !== facts[b].wall, a + ' and ' + b)
  for (const [id, f] of Object.entries(facts)) assert.ok(f.source?.length > 8, id + ' has no source')
})
