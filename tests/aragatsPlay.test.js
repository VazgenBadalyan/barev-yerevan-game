import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { aragatsGround } from '../src/aragatsGround.js'
import { alone } from './alone.js'

const pen = new Proxy({}, { get: () => () => {}, set: () => true })
async function table() {
  const { billiardTable } = await alone('stationTable.js', {
    engine: { damp: (a, b) => b },
    sound: { ballSound() {}, chime() {} },
    stationRooms: { O: 0, pool: { x: 0, z: 0 } },
  })
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  try {
    const root = new T.Group()
    return { root, q: billiardTable({ rooms: { root, solid() {} }, player: { group: {} }, camera: { aspect: 1 }, held: () => 0 }) }
  } finally {
    delete globalThis.document
  }
}
const run = (q, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) q.update(1 / 60)
}
// Steps away while the white ball is on its way into a corner pocket.
async function leftRolling() {
  const { q, root } = await table()
  q.press()
  for (const b of q.game.balls) if (b.id > 1) Object.assign(b, { x: -0.3, z: -0.6 + b.id * 0.07 })
  Object.assign(q.game.balls[1], { x: 0, z: -0.9 })
  Object.assign(q.game.cue, { x: 0.35, z: 1 })
  q.mode.angle = Math.atan2(0.27, -0.24)
  q.press()
  q.mode.power = 0.2
  q.press()
  assert.equal(q.mode.state, 'roll')
  q.leave()
  return { q, root }
}

test('The white ball is back when you return to the billiard table', async () => {
  const { q } = await leftRolling()
  run(q, 20)
  assert.ok(q.game.cue.down && !q.game.moving(), 'it fell while nobody played')
  q.press()
  assert.equal(q.game.cue.down, false)
  assert.equal(q.mode.state, 'aim')
  q.press()
  q.press()
  assert.ok(q.game.moving(), 'the next shot counts')
})
test('It also comes back when you return before it has fallen', async () => {
  const { q } = await leftRolling()
  q.press()
  assert.equal(q.game.cue.down, false)
  assert.equal(q.prompt({ x: 0, z: 0 }), null, 'no stroke while balls roll')
  run(q, 20)
  assert.equal(q.game.cue.down, false)
  assert.equal(q.mode.state, 'aim')
})
test('A table that was cleared after you stepped away has a new rack', async () => {
  const { q } = await leftRolling()
  run(q, 20)
  for (const b of q.game.balls) b.down = true
  q.game.s.down = 15
  q.press()
  assert.ok(q.game.balls.every((b) => !b.down))
  assert.equal(q.game.s.down, 0)
})

test('Hikers on Aragats change what they say, and stand elsewhere after every jump', async () => {
  const names = ['Chest', 'Head', 'Spine', ...['UpperArm', 'LowerArm', 'UpperLeg', 'LowerLeg', 'Foot'].flatMap((q) => [q + '_L', q + '_R'])]
  const { aragatsPeople, greetings } = await alone('aragatsPeople.js', {
    engine: { arrival() {}, faces: [] },
    actors: { blob: null },
    residents: {
      resident(look, blob, style, { parent }) {
        const group = new T.Group()
        parent.add(group)
        return { group, pos: group.position, root: new T.Group(), bones: Object.fromEntries(names.map((q) => [q, new T.Group()])), expression: { w: 0 }, move() {} }
      },
    },
    sleeves: { palmOffset() {} },
    mushegh: { mushegh() {} },
  })
  const ground = aragatsGround(JSON.parse(readFileSync('public/map/aragats.json', 'utf8')))
  const crowd = aragatsPeople({ ground, scene: new T.Group() }, false)
  const chatting = crowd.people.find((q) => q.pose === 'chat'), heard = new Set()
  const p = chatting.body.pos.clone().add(new T.Vector3(0.5, 0, 0.5))
  // Somebody who stays by the lake for half an hour, with chases that may run anywhere.
  for (let t = 60; t < 1860; t += 10) crowd.update(0.1, t, p, false, (person, words) => person === chatting && heard.add(greetings.indexOf(words)), () => {}, () => 0)
  assert.ok(heard.size >= 3 && !heard.has(-1), [...heard].join())

  // Hasmik welcomes you to her mission. She does not wish you a good way right after it.
  const { cook } = crowd, beside = cook.body.pos.clone().add(new T.Vector3(-1.5, 0, -1.5)), over = []
  const stand = (from, to) => {
    for (let t = from; t < to; t += 1) crowd.update(0.1, t, beside, false, (person) => person === cook && over.push(t), () => {}, () => 0)
  }
  cook.said = 1900
  stand(1900, 1940)
  assert.deepEqual(over, [], 'her welcome stays')
  stand(1951, 1960)
  assert.equal(over.length, 1, 'after a while she says something again')
  assert.match(readFileSync('src/aragatsVisit.js', 'utf8'), /giver\.said = t\s+speak\(giver, guides/)

  const { line } = ground.track, places = []
  for (const share of [0.3, 0.6]) {
    const [x, z] = line[Math.round(line.length * share)]
    crowd.update(0.001, 2000, { x, y: ground.height(x, z), z }, true, () => {}, () => {}, () => 0)
    const s = [...new Set(crowd.people.map((q) => q.group).filter(Boolean))].map((g) => g.s)
    places.push(s.map((q) => q - s[0]))
  }
  assert.ok(places[0].some((q, i) => Math.abs(q - places[1][i]) > 1), 'the same distances after every jump')
})
