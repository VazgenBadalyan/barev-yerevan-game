import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { approach, court, datum, face, flights, landing, ledge, level, museumName, onMuseumGround, plinth, streetLevel, wing } from '../src/matenadaranPlan.js'
import { koryun, mashtots, pedestal, scholars, statueAt } from '../src/matenadaranStatuesPlan.js'
import { at, bays, onLetterWalk, wallName, wallTrees } from '../src/alphabetWallPlan.js'
import { letters } from '../src/alphabetWallLetters.js'
import { letterVisit, matenadaranCards } from '../src/matenadaranVisits.js'
import { castNames, knead } from '../src/sightcentreFigures.js'

const map = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(map)
const y0 = datum
const spot = (u, v) => {
  const p = court.world(u, v)
  return { ...p, y: ground(p.x, p.z) }
}
const free = (u, v, r = 0.35) => {
  const p = spot(u, v)
  return !net.solid(p.x, p.z, p.y) && !net.contact(p.x, p.z, r, p.y)
}

test('the front of the museum is solid, the steps lead to its door and the arcades are open', () => {
  for (const u of [-15, -9, 9, 15]) assert.ok(!free(u, face - 0.5), 'wall ' + u)
  for (const u of [-14, -6, 6, 14]) assert.ok(net.solid(spot(u, face + 0.7).x, spot(u, face + 0.7).z, y0 + landing), 'plinth ' + u)
  assert.ok(Math.abs(spot(0, flights.upper.foot - flights.upper.count * flights.upper.tread + 0.05).y - y0 - landing - flights.upper.top) < 1e-6)
  assert.ok(flights.main.top / flights.main.count < 0.2 && ledge.high > plinth.high)
  // Through the long arms and before the short ones one walks upright, on one floor.
  for (const k of [-1, 1]) for (let v = -0.5; v < 8.6; v += 0.4) {
    assert.ok(free(k * (wing.inner + wing.outer) / 2, v), 'arcade ' + [k, v])
    assert.ok(Math.abs(level(k * (wing.inner + wing.outer) / 2, v) - landing - wing.floor) < 1e-9)
  }
})
test('thirty-eight steps climb from Koryun Street to the court, on both sides of the rail', () => {
  assert.equal(approach.count, 38)
  for (const du of [-1.5, 1.5]) {
    let last = spot(approach.u + du, approach.foot + 0.3).y
    for (let v = approach.foot; v > approach.top - 1; v -= 0.1) {
      const h = spot(approach.u + du, v).y
      assert.ok(h - last < 0.2 && h - last > -0.03, 'step at ' + v)
      assert.ok(free(approach.u + du, v, 0.3), 'way at ' + v)
      last = h
    }
    assert.ok(Math.abs(last - y0 - streetLevel) < 0.001)
  }
})
test('every statue stands on its own stone and says its name', () => {
  assert.equal(scholars.length, 6)
  for (const [i, q] of scholars.entries()) {
    const p = spot(q.u, 2)
    assert.equal(statueAt(q.u, 2), q)
    assert.equal(museumName(p.x, p.z), q.name[0])
    assert.ok(net.solid(spot(q.u, pedestal.v).x, spot(q.u, pedestal.v).z, y0 + landing), q.name[0])
    if (i) assert.ok(q.u - scholars[i - 1].u > pedestal.w + 2)
  }
  assert.equal(museumName(spot(0, 20).x, spot(0, 20).z), 'Mashtots & Koryun')
  assert.equal(museumName(spot(0, 5).x, spot(0, 5).z), 'Matenadaran')
})
test('the stone figures are whole: no broken numbers, they stand on their feet, far ones are light', () => {
  for (const { figure } of [mashtots, koryun, ...scholars]) {
    assert.ok(castNames.includes(figure))
    const far = knead(figure, false), near = knead(figure, true)
    for (const g of [far, near]) assert.ok(g.position.every(Number.isFinite) && g.normal.every(Number.isFinite) && g.light.every((l) => l > 0.1 && l < 1.3), figure)
    assert.ok(far.index.length / 3 < 12000 && near.index.length / 3 < 60000, figure)
  }
  for (const { figure } of scholars) {
    const { position } = knead(figure, false)
    let low = 9, high = -9
    for (let i = 1; i < position.length; i += 3) { low = Math.min(low, position[i]); high = Math.max(high, position[i]) }
    assert.ok(Math.abs(low) < 0.04 && high > 1.5 && high < 1.85, figure + [low, high])
  }
})
test('no letter of Mashtots is missing on the wall, and its pavement can be walked', () => {
  // The letter Ւ is written on the wall as its later form ՈՒ.
  const alphabet = 'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՈՒՓՔ'
  assert.equal([...letters].map((q) => q.hy).join(''), alphabet)
  for (const q of bays) {
    const y = (d) => { const [x, z] = at(q, q.length / 2, d); return { x, z, h: ground(x, z) } }
    const wall = y(-0.1), way = y(3)
    if (!q.gate) assert.ok(net.solid(wall.x, wall.z, wall.h), 'wall at ' + q.letter?.hy)
    assert.ok(onLetterWalk(way.x, way.z) && !net.solid(way.x, way.z, way.h) && !net.contact(way.x, way.z, 0.4, way.h), 'pavement at ' + (q.letter?.hy ?? 'gate'))
    assert.equal(museumName(way.x, way.z), wallName[0])
  }
  for (const [x, z] of wallTrees) assert.ok(net.solid(x, z, ground(x, z)))
  const p = letterVisit.lookout
  assert.ok(!net.contact(p.x, p.z, 0.5) && net.route(net.nearest(-6000, 3000), net.nearest(p.x, p.z)).length)
})
test('cards tell of the museum, of eight people, of the eagle and of the wall, in Armenian too', () => {
  const words = JSON.parse(readFileSync(new URL('../public/words/ru.json', import.meta.url)))
  assert.equal(matenadaranCards.length, 11)
  for (const [p, h, name, hy, story, more] of matenadaranCards) {
    assert.ok(Number.isFinite(p.x + p.z) && h > 1 && name && /[Ա-ֆ]/.test(hy) && story.length > 40, name)
    if (more) assert.match(more.link, /^https:\/\//)
    if (words['The Eternal Alphabet']) assert.ok(words[name] && words[story], name)
  }
})
test('no planted tree and no lawn of the map grows on the court', () => {
  for (const [u, v] of [[0, 5], [0, 18], [20, 12.5], [-20, 17.5], [10, 30]]) {
    const p = court.world(u, v)
    assert.ok(onMuseumGround(p.x, p.z), [u, v].join())
  }
})
