// What a guest of the metro, the lake and the workshop ran into.
import assert from 'node:assert/strict'
import test from 'node:test'
import { floorPlan } from '../src/outingPlan.js'
import { skating } from '../src/skating.js'
import { glazing } from '../src/vaseCraft.js'
import { signs, stations } from '../src/metroPlan.js'
import { stops } from '../src/metroLine.js'
import { ground } from '../src/terrain.js'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'

test('a jump goes on over the floor and never over an edge', () => {
  const plan = floorPlan()
  plan.floor(0, 0, 4, 20)
  plan.floor(4, 0, 4, 20, -1.2)
  const p = { x: 0, y: 1, z: 0 }
  assert.ok(plan.walk(p, 0, -0.1) > 0.09, 'on along the platform')
  p.x = 1.98
  plan.walk(p, 0.1, 0)
  assert.equal(p.x, 1.98, 'not down to the tracks')
})
test('a pose that is held when the music ends counts', () => {
  const k = skating({ ground: () => ({ on: true, snow: 0, edge: 999 }) })
  k.put(0, 0, 0, 5)
  k.begin()
  k.input.push = 0
  k.input.spiral = true
  for (let i = 0; i < 60 * 2; i++) k.step(1 / 60)
  assert.equal(k.score.points, 0)
  const end = k.end()
  assert.ok(end.points > 0 && end.kinds >= 1)
  assert.equal(k.end().points, end.points, 'once')
})
test('in the first steps the brake only stops', () => {
  const k = skating({ ground: () => ({ on: true, snow: 0, edge: 999 }) })
  k.put(0, 0, 0, 0.9)
  Object.assign(k.input, { plain: true, brake: 1 })
  for (let i = 0; i < 60 * 4; i++) k.step(1 / 60)
  assert.ok(!k.s.back && k.s.speed < 0.05, `${k.s.speed}`)
})
test('whoever lets go of the vase too early may dip it again', () => {
  const g = glazing(), run = (seconds, hold) => { for (let i = 0; i < seconds * 60; i++) g.tick(1 / 60, hold) }
  run(0.5, true)
  run(0.1, false)
  assert.ok(!g.s.lets)
  run(3.6, true)
  run(2, false)
  assert.ok(g.done && g.coat === 1)
})
test('every station of the line has a way up to the city', () => {
  for (const { id } of stops) assert.ok(stations.some((q) => q.id === id), id)
  assert.equal(signs.length, 4)
  makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  for (const q of signs) assert.ok(Math.abs(ground(q.x, q.z, 0) - q.y) < 0.02, `${q.id} ${ground(q.x, q.z, 0)}`)
})

test('What goes on in the city ends when a trip begins', () => {
  const read = (path) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8')
  const game = read('game.js'), at = game.indexOf('    begin() {\n      // Whatever you are in the middle of'), begin = game.slice(at, game.indexOf('    back(id, where', at))
  assert.ok(at > 0)
  for (const call of ['endPerformance()', 'endPiano()', 'visit.reset()', 'home.hush()', 'scooter.leave()']) assert.ok(begin.includes(call), call)
  // The home comes later than the game; until then a small stand-in answers for it.
  const home = read('storyHome.js')
  for (const [, name] of game.matchAll(/\bhome\.(\w+)\(/g)) assert.match(home, new RegExp('\\b' + name + '\\b'), name)
})
