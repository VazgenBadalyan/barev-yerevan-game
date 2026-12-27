import { test, afterEach } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, size } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { streetExtras, streetSigns } from '../src/shopPlan.js'
import { around, Kit } from '../src/living/kit.js'
import { fillIndex, layoutTexts, Pen, signGap, stateAt, visible, ALWAYS, CAST, FAR, MIDDLE, NEAR } from '../src/living/pen.js'
import * as plan from '../src/living/plan.js'
import { goods, roomCode } from '../src/living/rooms.js'
import { frame } from '../src/sites.js'
import * as example from '../src/living/streets/example.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const house = 82550763
afterEach(() => plan.reset())
const kit = () => plan.newKit(net, new Pen())
const near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) < e, a + ' is not ' + b)

test('Metres along a wall land on the mapped wall, seen from the street', () => {
  const b = plan.findBlock(net, house)
  const w = kit().wall(house, 0)
  const { left, right } = plan.wallEnds(b, 0)
  near(w.at(0).x, left.x)
  near(w.at(w.length).z, right.z)
  // z leads out of the house, look leads back to the wall.
  const out = w.at(6, 1.5),
    back = w.at(6, -1.5)
  assert.ok(!net.solid(out.x, out.z) && net.solid(back.x, back.z))
  const a = (w.look * Math.PI) / 180
  near((back.x - out.x) / 3, Math.sin(a))
  near((back.z - out.z) / 3, -Math.cos(a))
})
test('A flat face looks at the person in front of it', () => {
  const k = kit(),
    w = k.wall(house, 0)
  w.quad([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 'pink')
  const { normal } = k.pen.stone,
    p = w.at(0, 1)
  near(normal[0] / 127, p.x - w.at(0).x, 0.02)
  near(normal[2] / 127, p.z - w.at(0).z, 0.02)
})
test('Stone leaves every opening free and covers all the rest once', () => {
  const wall = { l: 0, r: 10, lo: 0, hi: 6 }
  const holes = [
    { l: 1, r: 2, lo: 1, hi: 3 },
    { l: 4, r: 6, lo: -1, hi: 2.5 },
    { l: 5, r: 7, lo: 2, hi: 4 },
    { l: 9, r: 11, lo: 5, hi: 7 },
  ]
  const parts = around(wall, holes)
  for (let x = 0.05; x < 10; x += 0.1)
    for (let y = 0.05; y < 6; y += 0.1) {
      const inside = (q) => x > q.l && x < q.r && y > q.lo && y < q.hi
      assert.equal(parts.filter(inside).length, holes.some(inside) ? 0 : 1, x + ', ' + y)
    }
})
test('The drive through a house stays open without being asked for', () => {
  const k = kit(),
    w = k.wall(house, 0)
  const [{ from, to, top }] = w.passages
  assert.ok(to - from > 3 && top > 3)
  w.stone()
  k.finish()
  const { pos, count } = k.pen.stone
  const p = w.at((from + to) / 2, 0)
  for (let v = 0; v < count; v += 4) {
    const us = [0, 1, 2, 3].map((i) => (pos[(v + i) * 3] - w.X) * w.cos + (pos[(v + i) * 3 + 2] - w.Z) * w.sin)
    const ys = [0, 1, 2, 3].map((i) => pos[(v + i) * 3 + 1] - w.Y)
    const u = (p.x - w.X) * w.cos + (p.z - w.Z) * w.sin
    assert.ok(Math.min(...us) > u || Math.max(...us) < u || Math.min(...ys) > 1.5 || Math.max(...ys) < 1.5)
  }
})
test('Solid parts stop people where they are drawn, also when turned', () => {
  const k = new Kit({ net, elevation, pen: new Pen(true), find: plan.buildWall })
  const s = k.ground(-6364, 3317, 43)
  s.hedge({ w: 5, turn: 30 })
  const own = makeNetwork(data)
  own.registerSite(frame(0, 0, 0), k.solids)
  const t = s.spot(0, 0, 30)
  for (const [x, z, hit] of [[0, 0, true], [2.3, 0, true], [-2.3, 0, true], [0, 1.2, false], [3.4, 0, false]]) {
    const p = t.at(x, z)
    assert.equal(!!(own.contact(p.x, p.z, 0.4, 0) || own.solid(p.x, p.z, 0)), hit, x + ', ' + z)
  }
})
test('A taken wall and its shops go, every other wall and shop stays', () => {
  const abovyan = 217834442
  const stretch = { takes: [[abovyan, 3]], places: [{ wall: [abovyan, 3] }], build: (w) => w.stone() }
  plan.accept(plan.survey('test', stretch, net))
  const b = plan.findBlock(net, abovyan)
  assert.deepEqual([0, 1, 2, 3].map((k) => plan.isTaken(b, k)), [false, false, false, true])
  const shops = streetSigns(data.shops).concat(streetExtras)
  const gone = shops.filter(plan.shopTaken)
  assert.ok(gone.length >= 2 && gone.length < 6)
  for (const [id, x, z] of gone) {
    assert.equal(id, abovyan)
    const w = kit().wall(abovyan, 3)
    const out = -(-6000 + x / 10 - w.X) * w.sin + (3000 + z / 10 - w.Z) * w.cos
    assert.ok(Math.abs(out) < 1.6)
  }
  plan.reset()
  assert.ok(!shops.some(plan.shopTaken) && !plan.isTaken(b, 3))
})
test('A wall that keeps its old look can give up a part of its ground floor', () => {
  const b = plan.findBlock(net, 217834442),
    places = [{ spot: [-6364, 3317] }],
    build = () => {}
  assert.ok(!plan.isCovered(b, 3, 5))
  plan.accept(plan.survey('test', { covers: [[b.id, 3, 0, 10]], places, build }, net))
  assert.deepEqual([[3, 5], [3, 11], [1, 5]].map(([k, x]) => plan.isCovered(b, k, x)), [true, false, false])
  assert.ok(!plan.isTaken(b, 3))
  for (const bad of [[b.id, 3, 5, 5], [b.id, 3, 0, 900], [b.id, 3]]) assert.throws(() => plan.survey('test', { covers: [bad], places, build }, net), /"covers" needs/)
  const both = { takes: [[house, 0]], covers: [[house, 0, 0, 2]], places: [{ wall: [house, 0] }], build: (w) => w.stone() }
  assert.throws(() => plan.survey('test', both, net), /is taken/)
})
test('The kerb of a bed has no open end', () => {
  const k = kit()
  k.ground(-6364, 3317).bed({ w: 4, d: 2, plants: 'grass' })
  // Seen from the left and the right: the long kerbs reach 0.06 m past the short ones.
  const { pos, count } = k.pen.stone,
    ends = []
  for (let v = 0; v < count; v += 4) {
    const x = [0, 1, 2, 3].map((i) => pos[(v + i) * 3] + 6364)
    if (Math.max(...x) - Math.min(...x) < 0.001 && Math.abs(Math.abs(x[0]) - 2.06) < 0.001) ends.push(Math.sign(x[0]))
  }
  assert.deepEqual(ends.filter((s) => s > 0).length >= 3 && ends.filter((s) => s < 0).length >= 3, true)
})
test('Mistakes in a stretch are found before the game starts', () => {
  const build = () => {}
  const place = { wall: [house, 0] }
  const cases = {
    'needs "export const places': { build },
    'No building 12345': { takes: [[12345, 0]], places: [], build },
    'would have a hole': { takes: [[house, 0]], places: [{ spot: [-6364, 3317] }], build },
    'Several buildings': { takes: [[217834435, 0]], places: [], build },
    'a landmark': { takes: [[82550759]], places: [], build },
    'Unknown sign style': { places: [place], build: (w) => w.sign({ text: 'a', y: 3, style: 'neon' }) },
    'needs a number for "y"': { places: [place], build: (w) => w.window({ x: 3 }) },
    'broken on purpose': { places: [place], build: () => { throw new Error('broken on purpose') } },
    'either "wall" or "spot"': { places: [{ name: 'nowhere' }], build },
  }
  for (const [message, stretch] of Object.entries(cases)) assert.throws(() => plan.survey('test', stretch, net), (e) => e.message.includes(message), message)
  assert.throws(() => roomCode('spaceships'), /Unknown goods/)
  const good = { takes: [[house, 0]], places: [place], build: (w) => w.stone() }
  plan.accept(plan.survey('one', good, net))
  assert.throws(() => plan.accept(plan.survey('two', good, net)), /already belongs/)
  assert.deepEqual(plan.open, ['one'])
})
test('The address of the page chooses the stretches', () => {
  const names = ['example', 'opera', 'saryan']
  assert.deepEqual(plan.wanted(names, ''), ['opera', 'saryan'])
  assert.deepEqual(plan.wanted(names, '?start=abc&living=0'), [])
  assert.deepEqual(plan.wanted(names, '?living=example'), ['example'])
  assert.deepEqual(plan.wanted(names, '?living=nothing'), [])
})
test('Cleared strips lose trees, lamps and benches, but never the kerb', () => {
  const s = plan.survey('test', { places: [{ spot: [-6364, 3317] }], build: (g) => (g.lantern(), g.tree({ x: 4, kind: 'maple' })), clear: [{ from: [-6380, 3300], to: [-6340, 3300], width: 6 }] }, net)
  plan.accept(s)
  const i = Math.floor(-6364 / size),
    j = Math.floor(3317 / size)
  const wood = [[-6360, 3301, 8, 1], [-6360, 3309, 8, 1]],
    poles = [{ x: -6350, z: 3300 }, { x: -6350, z: 3310 }]
  const boxes = [
    [-6350.2, 2, 3300, 0.1, 4, 0.1],
    [-6350, 2, 3310, 0.1, 4, 0.1],
    [-6355, 0.4, 3301, 1, 0.4, 0.4],
    [-6355, 0.06, 3301, 1, 0.122, 0.2],
  ]
  plan.furnish(i, j, wood, boxes, poles)
  assert.deepEqual(wood.map((t) => t[3]), [1, 4])
  assert.equal(wood[0][1], 3309)
  assert.deepEqual(boxes.slice(0, 2).map((q) => q[2]), [3310, 3301])
  assert.equal(poles.length, 2)
  // The new lantern is made of the usual boxes, so it glows at night like the rest.
  assert.ok(boxes.length > 25)
})
test('A wheel lantern gives light like the others but draws its own post', () => {
  const x = -5964,
    z = 3317
  const s = plan.survey('wheel', { places: [{ spot: [x, z] }], build: (g) => g.lantern({ style: 'wheel' }) }, net)
  assert.throws(() => plan.survey('wrong', { places: [{ spot: [x, z] }], build: (g) => g.lantern({ style: 'moon' }) }, net), /Unknown lantern/)
  assert.equal(s.solids.filter((q) => q.living === 'lantern').length, 1)
  plan.accept(s)
  const boxes = [],
    poles = []
  plan.furnish(Math.floor(x / size), Math.floor(z / size), [], boxes, poles)
  assert.equal(poles.length, 1)
  assert.equal(boxes.length, 0)
})
test('Only strips that ask for it are paved, without a mark on the next picture', () => {
  const strip = { from: [-6380, 3300], to: [-6340, 3300], width: 6 },
    places = [{ spot: [-6364, 3317] }],
    build = () => {}
  const painted = () => {
    const log = []
    const c = new Proxy({}, { get: (o, key) => o[key] ?? ((...a) => log.push([key, ...a])), set: (o, key, v) => (log.push([key, v]), true) })
    plan.paveLiving(c)
    return log
  }
  assert.deepEqual(painted(), [])
  plan.accept(plan.survey('plain', { clear: [strip], places, build }, net))
  assert.deepEqual(painted(), [])
  plan.accept(plan.survey('paved', { clear: [{ ...strip, pave: true }], places, build }, net))
  const log = painted()
  assert.ok(log[0][0] === 'save' && log.at(-1)[0] === 'restore')
  assert.deepEqual(log.filter(([k]) => ['lineWidth', 'moveTo', 'lineTo', 'stroke'].includes(k)), [['lineWidth', 6], ['moveTo', -6380, 3300], ['lineTo', -6340, 3300], ['stroke']])
})
test('Far away only the plain parts are drawn, and thin parts cast no shadow', () => {
  assert.equal(stateAt(10), 0)
  assert.equal(stateAt(80), 1)
  assert.equal(stateAt(200), 2)
  assert.equal(stateAt(46, 0), 0)
  assert.equal(stateAt(46, 1), 1)
  const seen = (state) => [ALWAYS, MIDDLE, NEAR, FAR, CAST].filter((l) => visible(l, state))
  assert.deepEqual(seen(0), [ALWAYS, MIDDLE, NEAR, CAST])
  assert.deepEqual(seen(1), [ALWAYS, MIDDLE, FAR])
  assert.deepEqual(seen(2), [ALWAYS, FAR])
  const index = new Uint16Array(60)
  const levels = [NEAR, ALWAYS, FAR, CAST]
  assert.deepEqual(fillIndex(index, [{ levels, first: 0, state: 0 }, { levels, first: 16, state: 2 }]), { count: 30, shadow: 24 })
  assert.deepEqual([...index.slice(0, 6)], [4, 5, 6, 4, 6, 7])
  assert.equal(index[24], 0)
})
test('Signs of a tile share one page without touching', () => {
  // The widest sign the kit makes is 1000 dots.
  const texts = [{ pw: 1000, ph: 40 }, ...Array.from({ length: 40 }, (_, i) => ({ pw: 90 + ((i * 137) % 600), ph: 30 + ((i * 53) % 150) }))]
  const { width, height } = layoutTexts(texts)
  for (const [i, a] of texts.entries()) {
    assert.ok(a.px >= 0 && a.py >= 0 && a.px + a.pw <= width && a.py + a.ph <= height)
    const g = signGap
    for (const b of texts.slice(i + 1)) assert.ok(a.px + a.pw + g <= b.px || b.px + b.pw + g <= a.px || a.py + a.ph + g <= b.py || b.py + b.ph + g <= a.py)
  }
})
test('The example shows every part of the kit', () => {
  const text = readFileSync(new URL('../src/living/streets/example.js', import.meta.url), 'utf8')
  const parts = 'stone plinth band cornice pier window windows balcony display door sign awning lamp aircon pipe tree hedge bed bush lantern advert bench bin terrace planter bollards car'
  for (const part of parts.split(' ')) assert.match(text, new RegExp('w\\.' + part + '\\('), part)
  for (const style of ['board', 'letters', 'lightbox', 'hanging', 'plate', 'stone', 'iron', 'glazed']) assert.ok(text.includes("'" + style + "'"), style)
  assert.ok(example.places.length === 2 && Object.keys(goods).length > 20)
})
