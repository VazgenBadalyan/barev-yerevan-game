// The side streets of Arabkir: what somebody would notice who walks along them.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { factOf, shopWords } from '../src/houseFacts/index.js'
import facts from '../src/houseFacts/arabkir.js'
import { Pen } from '../src/living/pen.js'
import { findBlock, newKit, run } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import { planYard } from '../src/yardPlan.js'
import * as mall from '../src/living/streets/arabkirmall.js'
import * as towers from '../src/living/streets/arabkirtowers.js'
import * as medical from '../src/living/streets/arabkirmedical.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const modules = { mall, towers, medical }
// Builds one place on paper: its wall, its words and the points it reaches.
function build(module, place) {
  const kit = newKit(net, new Pen())
  const at = run(module, place, kit)
  const points = []
  for (const pen of Object.values(kit.pen)) {
    if (!pen?.pos || !(pen.count > 0)) continue
    for (let i = 0; i < pen.count * 3; i += 3) points.push([pen.pos[i], pen.pos[i + 1] - at.Y, pen.pos[i + 2]])
  }
  return { at, points, texts: kit.pen.texts.map((t) => t.text) }
}
const named = (module, name) => module.places.filter((p) => p.name.startsWith(name))
const block = (name) => findBlock(net, String(name).includes(',') ? name : +name)
const rgb = (c) => [c >> 16, (c >> 8) & 255, c & 255]
const apart = (a, b) => Math.max(...rgb(a).map((v, k) => Math.abs(v - rgb(b)[k])))
const highest = (points) => points.reduce((h, p) => Math.max(h, p[1]), -Infinity)

test('Rio Mall is a low long house with its name in big letters on the roof', () => {
  const b = block(50900022)
  assert.equal(b.h, 11.6)
  const wide = Math.max(...b.pts.map((p) => p.x)) - Math.min(...b.pts.map((p) => p.x))
  assert.ok(wide > 60, 'the mall is only ' + wide)
  for (const p of [...named(mall, 'mall, Kochar Street, portal'), ...named(mall, 'mall, car park')]) {
    const top = highest(build(mall, p).points)
    assert.ok(top > 15 && top < 17.5, `${p.name} ends at ${top.toFixed(1)}`)
  }
})
test('the mall names the shops of the map', () => {
  const texts = named(mall, 'mall, Papazyan').flatMap((p) => build(mall, p).texts)
  for (const shop of ['iSpace', 'Skechers', 'UNO Shoes', 'Aray']) assert.ok(texts.includes(shop), shop + ' has no sign')
})
test('the two towers of the Northern Ray lean towards each other and do not touch', () => {
  const low = new Map(),
    high = new Map()
  for (const p of named(towers, 'tower,')) {
    const { points } = build(towers, p)
    for (const [x, y] of points) {
      if (y < 0) continue
      const m = y < 10 ? low : y > 42 ? high : null
      if (!m) continue
      const [l, r] = m.get(p.id) ?? [Infinity, -Infinity]
      m.set(p.id, [Math.min(l, x), Math.max(r, x)])
    }
  }
  const gap = (m) => {
    const [a, b] = [...m.values()].sort((p, q) => p[0] - q[0])
    return b[0] - a[1]
  }
  assert.ok(gap(low) > 15, 'at the foot they are ' + gap(low).toFixed(1) + ' m apart')
  assert.ok(gap(high) > 1.5 && gap(high) < 6, 'at the top they are ' + gap(high).toFixed(1) + ' m apart')
  for (const id of [168360103, 168360111]) assert.equal(block(id).h, 51)
})
test('the row houses under the towers open to the lane with tall arches', () => {
  const lanes = towers.places.filter((p) => p.name.endsWith(', lane'))
  assert.equal(lanes.length, 13)
  for (const p of lanes) {
    const { at, texts } = build(towers, p)
    assert.ok(at.holes.filter((q) => q.lo > 6 && q.hi - q.lo > 3 && q.arch > 0.5).length === 4, p.name + ' has no loggia of four arches')
    assert.deepEqual(texts, [String(at.building.profile.number)])
  }
})
test('the medical centre has arched windows in its upper row and its name over the door', () => {
  for (const p of medical.places.filter((q) => q.part.name === 'front')) {
    const { at } = build(medical, p)
    const upper = at.holes.filter((q) => q.lo > 7)
    assert.ok(upper.length >= 8 && upper.every((q) => q.arch > 0), 'the upper windows are not arched')
  }
  assert.ok(build(medical, named(medical, 'medical centre, door')[0]).texts.includes('ԱՐԱԲԿԻՐ ԲԺՇԿԱԿԱՆ ՀԱՄԱԼԻՐ'))
})
test('nobody dries the washing in the garden of the medical centre', () => {
  const [x, z] = [-5221, 317]
  for (let i = Math.floor((x - 30) / 144); i <= Math.floor((x + 30) / 144); i++)
    for (let j = Math.floor((z - 20) / 144); j <= Math.floor((z + 20) / 144); j++) {
      const plan = planYard(net, i, j, [], [], undefined, undefined, medical.clear)
      const near = [...plan.things, ...plan.cars].filter((q) => Math.abs(q.x - x) < 17 && Math.abs(q.z - z) < 11)
      assert.deepEqual(near.map((q) => q.kind ?? 'car'), [])
    }
})
test('two houses side by side do not look the same', () => {
  const list = Object.entries(facts).filter(([, f]) => f.wall && f.type).map(([name, f]) => ({ name, f, b: block(name) }))
  const close = (a, b) => a.pts.some((p) => b.pts.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 25))
  let pairs = 0
  for (const [i, a] of list.entries())
    for (const b of list.slice(i + 1)) {
      // Halves of one house share its number, and Adonts 2/3 is on the map twice.
      if (a.name.split(',')[0] === b.name.split(',')[0] || !close(a.b, b.b) || (a.name === '19850175' && b.name === '1451403214')) continue
      pairs++
      // The row houses of the Northern Ray and the Yeraz blocks are families: a shade is enough.
      const least = a.f.source !== 'look of the street' || b.f.source !== 'look of the street' ? 3 : a.f.design === b.f.design ? 10 : 6
      const far = apart(a.f.wall, b.f.wall)
      assert.ok(far >= least || (least === 3 && a.f.design !== b.f.design), `${a.name} and ${b.name} look alike (${far})`)
    }
  assert.ok(pairs > 30, 'only ' + pairs + ' pairs of neighbours')
})
test('no house of these streets is loud or nearly black', () => {
  for (const [name, f] of Object.entries(facts)) {
    if (!f.wall) continue
    const c = rgb(f.wall),
      light = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255
    assert.ok(light > 0.4 && light < 0.86, name + ' has a lightness of ' + light.toFixed(2))
    assert.ok(Math.max(...c) - Math.min(...c) < 110, name + ' is as loud as a toy')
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
  // Words no list of the game has: welcome, good shopping, cinema, games, books, clothes,
  // gifts, the letters on the front of the medical centre as in the photo.
  const plain = new Set([...Object.keys(shopWords), 'ԲԱՐԻ\nԳԱԼՈՒՍՏ', 'ԲԱՐԻ\nԳՆՈՒՄՆԵՐ', 'ԿԻՆՈ', 'ԽԱՂԵՐ', 'ՍՐՃԱՐԱՆ', 'ԳՐՔԵՐ', 'ՀԱԳՈՒՍՏ', 'ՆՎԵՐՆԵՐ', 'ԱՐԱԲԿԻՐ ԲԺՇԿԱԿԱՆ ՀԱՄԱԼԻՐ', 'ARABKIR MEDICAL CENTER'])
  const names = new Set(streetSigns(net.data.shops).concat(streetExtras).map((s) => s[8]))
  for (const [file, module] of Object.entries(modules))
    for (const place of module.places)
      for (const text of build(module, place).texts) assert.ok(plain.has(text) || names.has(text) || /^\d+$/.test(text), file + ': "' + text + '" is neither on the map nor a plain word')
})
