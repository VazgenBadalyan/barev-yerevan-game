import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { aragatsGround } from '../src/aragatsGround.js'
import { alone } from './alone.js'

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

  const { line } = ground.track, places = []
  for (const share of [0.3, 0.6]) {
    const [x, z] = line[Math.round(line.length * share)]
    crowd.update(0.001, 2000, { x, y: ground.height(x, z), z }, true, () => {}, () => {}, () => 0)
    const s = [...new Set(crowd.people.map((q) => q.group).filter(Boolean))].map((g) => g.s)
    places.push(s.map((q) => q - s[0]))
  }
  assert.ok(places[0].some((q, i) => Math.abs(q - places[1][i]) > 1), 'the same distances after every jump')
})
