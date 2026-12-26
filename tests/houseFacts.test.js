import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { files, goodsOf, shopWords } from '../src/houseFacts/index.js'
import { designs, faults, livingWalls } from '../src/houseFacts/check.js'
import { city } from '../src/houseFacts/node.mjs'
import { wordWidth } from '../src/types/stalinLetters.js'

const folder = new URL('../src/houseFacts/', import.meta.url)
const facts = Object.entries(files).flatMap(([file, list]) => Object.entries(list).map(([name, fact]) => ({ file, name, fact })))
const real = await city({ listen: true })
const { blocks } = real.streets
// By number, and by number and place: there are thousands of facts to look up.
const named = new Map()
for (const b of blocks)
  for (const name of new Set([real.nameOf(b), String(b.id)])) named.has(name) ? named.get(name).push(b) : named.set(name, [b])
const housesOf = (name) => named.get(name) ?? []

test('Every facts file is read by the game, and no house is described twice', () => {
  const tools = ['index.js', 'check.js']
  const there = readdirSync(folder).filter((f) => f.endsWith('.js') && !tools.includes(f))
  assert.deepEqual(there.sort(), Object.keys(files).map((f) => f + '.js').sort(), 'a new file also belongs in index.js')
  const wrong = []
  // Twice in one file: JavaScript keeps the last one without a word.
  for (const f of there) {
    const seen = new Set()
    for (const [, name] of readFileSync(new URL(f, folder), 'utf8').matchAll(/^\s*'?(\d{4,}(?:,-?\d+,-?\d+)?)'?\s*:/gm))
      seen.has(name) ? wrong.push(`${name} stands twice in ${f}`) : seen.add(name)
  }
  const first = new Map()
  for (const { file, name } of facts) {
    const id = name.split(',')[0]
    for (const [other, where] of first)
      if (where !== file && (other === name || other === id || (name === id && other.startsWith(id + ',')))) wrong.push(`${name} stands in ${where}.js and in ${file}.js`)
    first.set(name, file)
  }
  assert.deepEqual(wrong, [])
})

test('Every fact belongs to a house of the map and says something possible', async (t) => {
  const wrong = [],
    living = await livingWalls()
  for (const { file, name, fact } of facts) {
    const list = housesOf(name)
    if (!list.length) wrong.push(`${file}.js ${name}: no such house, see "node house.mjs id ${name}" in ideas/run`)
    if (list.length > 1) t.diagnostic(`${file}.js ${name}: ${list.length} outlines have this number and all of them get the fact`)
    for (const b of list) {
      const type = real.typeOf(b, real.character(b))
      for (const fault of faults(fact, b, type)) wrong.push(`${file}.js ${name}: ${fault}`)
      const taken = living.get(real.nameOf(b)) ?? living.get(String(b.id))
      if (!taken || !fact.type) continue
      if (!taken.walls.length) wrong.push(`${file}.js ${name}: has no effect, src/living/streets/${taken.file} draws the house. Remove it`)
      else t.diagnostic(`${file}.js ${name}: walls ${taken.walls.join(', ')} are drawn by src/living/streets/${taken.file} and stay as they are`)
    }
  }
  assert.deepEqual([...new Set(wrong)], [])
})

test('Mistakes in a fact are named', () => {
  const b = { id: 1, h: 17, pts: [{}, {}, {}, {}], profile: { floors: 5 } }
  const told = (fact, type) => faults(fact, b, type ?? fact.type).join('; ')
  assert.equal(told({ type: 'stalin', design: 'attic', floors: 5, wall: 0xd9b09c, shops: [{ from: 0, to: 0.4, word: 'ՀԱՑ' }], source: 'photo' }), '')
  assert.match(told({ type: 'gothic' }), /no type "gothic"/)
  assert.match(told({ type: 'soviet', design: 'attic' }), /no design "attic"/)
  assert.match(told({ design: 'attic' }), /needs a type/)
  assert.match(told({ colour: 1 }), /no field "colour"/)
  assert.match(told({ wall: '#fff' }), /not a colour/)
  assert.match(told({ floors: 41 }), /from 1 to 40/)
  assert.match(told({ floors: 9 }), /1\.9 m each/)
  assert.match(told({ type: 'low', shops: [] }), /stalin and soviet/)
  assert.match(told({ type: 'stalin', shops: [{ from: 0, to: 1, word: 'BREAD' }] }), /no shop word "BREAD"/)
})

test('Every shop word of the facts can be written and has something to sell', () => {
  for (const word of Object.keys(shopWords)) {
    assert.ok(wordWidth(word) > 1, word)
    assert.equal(typeof goodsOf({ word }), 'number', word)
  }
})

// Four houses whose fronts were made by hand, on four main streets.
const made = {
  82550784: { type: 'stalin', design: 'attic', wall: 0xcfa79c, floors: 5, shops: [{ from: 0, to: 0.4, word: 'ԳՐԱՏՈՒՆ' }] }, // Mashtots 34
  49643693: { type: 'soviet', design: 'gallery', trim: 0x8fa3a8, shops: [{ from: 0.3, to: 0.5, word: 'ԳՐԱՏՈՒՆ' }] }, // Komitas 3
  533016571: { type: 'tower', design: 'frame', floors: 16, height: 52 }, // Koghbatsi 28
  133144295: { type: 'low', design: 'old', roof: 'hipped', roofColor: 0x8a4b3a }, // Aram 42
}
const plain = await city({ listen: true, facts: Object.fromEntries(Object.keys(made).map((id) => [id, {}])) })
const typed = await city({ listen: true, facts: made })
const pick = (c, id) => c.streets.blocks.find((b) => b.id === +id)
// Files that belong to no single house: doors, plans of the types, roofs.
const shared = /^(entrances|types\/index|roofscape|roofSurvey|lowRoof)\.js$/
// What drew by hand: anything else that answered yes or is called a wall.
const byHand = ({ calls }) => [...new Set(calls.filter(([file, name, yes]) => !shared.test(file) && (yes === true || /(Wall|Facade|Elevation|Upper)$/.test(name))).map(([file, name]) => `${file} ${name}`))]

for (const [id, fact] of Object.entries(made))
  test(`A made-up fact hands a whole house to "${fact.type}"`, () => {
    const old = pick(plain, id),
      b = pick(typed, id),
      p = b.profile
    assert.ok(byHand(plain.draw(old)).length, 'this house should have an old front by hand')
    const style = typed.character(b)
    assert.equal(typed.typeOf(b, style), fact.type)
    assert.equal(typed.designOf(b, style), fact.design)
    assert.deepEqual(faults(fact, b, fact.type), [])
    for (const k of b.pts.keys()) {
      const a = b.pts[k],
        d = b.pts[(k + 1) % b.pts.length]
      if (Math.hypot(a.x - d.x, a.z - d.z) < 1.78 || b.passageWalls?.has(k)) continue
      const { calls } = typed.draw(b, [k])
      assert.ok(calls.some(([, name, yes]) => name === 'typeWall' && yes), `wall ${k} is drawn by the type`)
      assert.deepEqual(byHand({ calls }), [], `wall ${k} has nothing left of the old front`)
    }
    // The way in, the number and the name of the street are still there.
    const { panels, plates } = typed.draw(b),
      way = p.gate ?? p.door,
      y = typed.elevation(way.x, way.z)
    const middle = ({ pts }) => [0, 1, 2].map((i) => pts.reduce((s, q) => s + q[i], 0) / 4)
    const near = panels.map(middle).filter(([u, v, w]) => Math.hypot(u - way.x, w - way.z) < 1.3 && v > y && v < y + 2.8)
    // Another module draws the shops with real names, the type leaves them room.
    const { east, south } = typed.S
    const shop = typed.streets.data.shops.some(([i, u, v, , , w]) => i === +id && Math.hypot(east + u / 10 - way.x, south + v / 10 - way.z) < w / 2 + 1)
    assert.ok(shop || near.length >= 2, 'a door or a real shop at the way in')
    const plate = (width) => plates.some(([u, , w, l]) => Math.abs(l - width) < 0.02 && Math.hypot(u - way.x, w - way.z) < 6)
    assert.ok(plate(0.49), 'the number')
    assert.ok(plate(1.72), 'the name of the street')
    // The address record says the same as the wall, for the far city and the guide.
    if (fact.floors) assert.deepEqual([p.floors, style.floors], [fact.floors, fact.floors])
    if (fact.height) assert.equal(b.h, fact.height)
    if (fact.wall) assert.deepEqual([p.wallColor, style.tint], [fact.wall, fact.wall])
    if (fact.roof) assert.deepEqual([p.roof, p.roofColor, b.roofSurvey], [fact.roof, fact.roofColor, undefined])
    // Books stand only where the fact says so.
    if (fact.shops) {
      const books = panels.filter((q) => q.kind === 18).map(middle)
      assert.ok(books.length, 'the shop of the fact')
      const a = b.pts[p.front],
        d = b.pts[(p.front + 1) % b.pts.length],
        w = Math.hypot(a.x - d.x, a.z - d.z)
      const [l, r] = p.sign === 1 ? [a, d] : [d, a]
      for (const [u, , v] of books) {
        const at = ((u - l.x) * (r.x - l.x) + (v - l.z) * (r.z - l.z)) / w / w
        assert.ok(at > fact.shops[0].from - 0.05 && at < fact.shops[0].to + 0.05, `a shop at ${at.toFixed(2)} of the wall`)
      }
    }
  })

test('Each design a fact can name is a design of its type', () => {
  for (const [type, names] of Object.entries(designs)) {
    const id = Object.keys(made).find((k) => made[k].type === type),
      b = pick(typed, id),
      { fact } = b
    for (const design of names) {
      // The plans remember a building, so each design gets a copy of it.
      const copy = { ...b, profile: { ...b.profile }, fact: { ...fact, design, shops: undefined } }
      assert.equal(typed.designOf(copy, typed.character(copy)), design, type)
    }
  }
})
