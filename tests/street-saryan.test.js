// Saryan, Amiryan and Moskovyan Streets: the facts of their houses and the three stretches
// built by hand (Saryan 10 and 16 with the red gate, Moskovyan 35, Amiryan 15).
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import facts from '../src/houseFacts/saryan.js'
import { city } from '../src/houseFacts/node.mjs'
import { Pen } from '../src/living/pen.js'
import { newKit, run, survey } from '../src/living/plan.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import * as amiryan from '../src/living/streets/saryanamiryan15.js'
import * as moskovyan from '../src/living/streets/saryanmoskovyan35.js'
import * as saryan from '../src/living/streets/saryanpushkin.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const { streets: net } = await city()
const files = { amiryan, moskovyan, saryan }
// Everything one place draws: the kit with its walls, and the points of the stone.
function draw(module, place) {
  const kit = newKit(net, new Pen()),
    walls = [],
    signs = [],
    find = kit.find
  kit.find = (...ask) => {
    const w = find(...ask)
    walls.push(w)
    const sign = w.sign
    w.sign = function (o) {
      signs.push(o)
      return sign.call(this, o)
    }
    return w
  }
  run(module, place, kit)
  return { kit, walls, signs, at: walls[0] }
}
const place = (module, name) => {
  const p = module.places.find((q) => q.name === name)
  assert.ok(p, 'no place called ' + name)
  return p
}
function top({ kit, at }) {
  const { pos, count } = kit.pen.stone
  let y = -Infinity
  for (let i = 0; i < count; i++) y = Math.max(y, pos[i * 3 + 1] - at.Y)
  return y
}

test('Every fact says where it was seen', () => {
  for (const [id, fact] of Object.entries(facts)) assert.match(fact.source ?? '', /Commons|look of the street/, id)
})
test('The new roofs end where the houses end', () => {
  for (const [module, name, low, high] of [
    [moskovyan, 'Moskovyan 35, round corner', 26, 30], // the lantern with its glass dome
    [moskovyan, 'Moskovyan 35, Moskovyan Street, far half', 23, 24.2],
    [saryan, 'Saryan 16, end wall at Pushkin Street', 16.8, 17.6],
    [saryan, 'Saryan 10, street front', 13.5, 14.3],
    [saryan, 'Red gate between Saryan 10 and 12', 3, 3.6],
    [amiryan, 'Amiryan 15, side of Amiryan Street', 52, 55], // the iron frame on the roof
  ]) {
    const y = top(draw(module, place(module, name)))
    assert.ok(y >= low && y <= high, name + ' ends at ' + y.toFixed(1) + ' m')
  }
})
test('No window or shop closes a drive', () => {
  for (const module of Object.values(files))
    for (const p of module.places)
      for (const w of draw(module, p).walls)
        for (const d of w.passages ?? []) for (const q of w.holes) if (!q.passage && q.hi - q.lo > 0.5 && q.lo < d.top - 0.2) assert.ok(q.r <= d.from + 0.01 || q.l >= d.to - 0.01, p.name + ': an opening stands in the drive')
})
test('Shop windows and doors of one front do not overlap', () => {
  for (const module of Object.values(files)) {
    const seen = new Map()
    for (const p of module.places)
      for (const w of draw(module, p).walls) {
        if (!p.wall) continue
        const key = p.wall.join('/')
        const list = seen.get(key) ?? []
        for (const q of w.holes) if (!q.passage && q.lo < 2) list.push({ ...q, place: p.name })
        seen.set(key, list)
      }
    for (const list of seen.values()) {
      list.sort((a, b) => a.l - b.l)
      for (let i = 1; i < list.length; i++) {
        // Doors with a pane over them share their edge, never their middle.
        const [a, b] = [list[i - 1], list[i]]
        assert.ok(b.l >= a.r - 0.05 || b.lo >= a.hi - 0.05 || a.lo >= b.hi - 0.05, `${a.place}: openings at ${a.l.toFixed(2)} and ${b.l.toFixed(2)} m overlap`)
      }
    }
  }
})
test('Shops with a name on the map keep it, others say only what they sell', () => {
  const known = new Set(streetSigns(data.shops).concat(streetExtras).map((s) => s.name ?? s.text).filter(Boolean))
  const names = new Set(data.shops.map((s) => (Array.isArray(s) ? s[8] : s?.name)).filter(Boolean))
  const plain = ['ԾԱՂԻԿՆԵՐ', 'ԳԻՆԻ', 'ՍՈՒՐՃ', 'ՕՊՏԻԿԱ', 'ՄԹԵՐՔ', 'ԿՈՇԻԿ', 'ՍՐՃԱՐԱՆ', 'ՀՈՒՇԱՆՎԵՐՆԵՐ', 'ԱՐՎԵՍՏ', 'ԱՐԾԱԹ', 'ՎԱՐՍԱՎԻՐԱՆՈՑ']
  const daily = readFileSync(new URL('../src/dailyShops.json', import.meta.url), 'utf8')
  const written = new Set()
  for (const module of Object.values(files)) for (const p of module.places) for (const s of draw(module, p).signs) if (s.style !== 'plate') written.add(s.text)
  for (const text of written) assert.ok(names.has(text) || known.has(text) || daily.includes(`"${text}"`) || plain.includes(text), 'the sign ' + text + ' is neither on the map nor a plain word')
  for (const text of ['Zanzibar', 'Romina', 'Curation', 'Գրտնակ', 'Նավատ', 'ՕՍՏ']) assert.ok(written.has(text), text + ' has lost its sign')
})
test('The red gate stands beside the shops of number 10 and leaves the pavement free', () => {
  const s = survey('saryanpushkin', saryan, net),
    { at } = draw(saryan, place(saryan, 'Red gate between Saryan 10 and 12')),
    middle = at.at(0.4, 0.3),
    wall = s.solids.filter((q) => Math.hypot(q.x - middle.x, q.z - middle.z) < 1.5)
  assert.equal(wall.length, 1, 'the wall of the gate is solid')
  const front = draw(saryan, place(saryan, 'Saryan 10, street front')).at
  for (const q of front.holes) if (q.lo < 3) assert.ok(q.l > 1.6, 'an opening behind the gate')
})
test('Every corner of Amiryan 15 has its balcony on all fourteen floors', () => {
  // A balcony reaches 1.1 m over the corner, 14 times one above the other.
  for (const [name, x] of [['Amiryan 15, notch, right', null], ['Amiryan 15, side of Amiryan Street', null], ['Amiryan 15, side of Mashtots Avenue', null]]) {
    const { kit, at } = draw(amiryan, place(amiryan, name)),
      { pos, count } = kit.pen.stone,
      tip = at.at((x ?? at.length) + 1.1, 1.1),
      heights = new Set()
    for (let i = 0; i < count; i++) if (Math.hypot(pos[i * 3] - tip.x, pos[i * 3 + 2] - tip.z) < 0.03) heights.add(Math.round(((pos[i * 3 + 1] - at.Y - 9.3 + 0.22) / 3.03) * 100) / 100)
    for (let i = 0; i < 14; i++) assert.ok(heights.has(i), name + ': no balcony on floor ' + i)
  }
})
test('Houses with a hand made front only change their colour, and neighbours differ', () => {
  const row = [482805050, 217689343, 82550747], // Saryan 12, 18 and 20
    apart = (a, b) => [16, 8, 0].reduce((sum, s) => sum + Math.abs(((a >> s) & 255) - ((b >> s) & 255)), 0)
  for (const id of [...row, 32851909, 32851910]) assert.equal(facts[id].type, undefined, id + ' would lose its front')
  for (const [a, b] of [[row[0], row[1]], [row[1], row[2]], [32851909, 32851910]]) assert.ok(apart(facts[a].wall, facts[b].wall) >= 25, `${a} and ${b} look the same`)
})
