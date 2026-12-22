import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fountainWelcome, joinRadius, lilit } from '../src/fountainWelcome.js'
import { angle, cityPoint, overlook } from '../src/republicPlan.js'
import { keepInside, range, rounds, waterFight } from '../src/vardavarPlan.js'

const look = angle + 0.031
function walk(m) {
  return { x: overlook.x + Math.sin(look) * m, z: overlook.z - Math.cos(look) * m, y: 0 }
}
function setup() {
  const host = { body: { pos: { x: lilit.x, z: lilit.z, y: 0 }, group: { visible: true } } }
  return fountainWelcome(host)
}
test('The ordinary first walk reaches a greeting before the optional fight', () => {
  const { host, approach, canJoin } = setup()
  const greetings = [],
    prompts = []
  let progress = 0
  for (; progress < 20; progress += 0.1) {
    const p = walk(progress)
    approach(p, look, true, (who, line) => {
      assert.equal(who, host)
      assert.match(line.hy, /Վարդավա/)
      greetings.push(progress)
    })
    if (canJoin(host.body, p)) prompts.push(progress)
    host.hello = 0
  }
  assert.equal(greetings.length, 1)
  assert.ok(greetings[0] > 1 && greetings[0] < prompts[0])
  assert.ok(prompts.at(-1) - prompts[0] > 3)
  assert.ok(prompts.at(-1) < 12)
  approach(walk(28), look, true, assert.fail)
  approach(walk(5), look, true, () => greetings.push(progress))
  assert.equal(greetings.length, 2)
})
test('Leave other people, other activities and splash reactions alone', () => {
  const { host, approach, canJoin } = setup()
  const p = walk(7)
  approach(p, look, false, assert.fail)
  approach(p, look + Math.PI, true, assert.fail)
  assert.equal(canJoin(setup().host.body, p), false)
  for (const key of ['wet', 'hit']) {
    host[key] = 1
    approach(p, look, true, assert.fail)
    assert.equal(canJoin(host.body, p), false)
    host[key] = 0
  }
  host.body.group.visible = false
  approach(p, look, true, assert.fail)
  assert.equal(canJoin(host.body, p), false)
  host.body.group.visible = true
  assert.ok(canJoin(host.body, p))
  assert.equal(canJoin(host.body, { ...p, y: -4 }), false)
  Object.assign(host.body.pos, cityPoint(15, -60))
  assert.equal(canJoin(host.body, host.body.pos), false)
})
test('Joining from every side stays in the same spot and waits for a shot', () => {
  const { host, canJoin } = setup()
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    const p = {
      x: lilit.x + (joinRadius - 0.01) * Math.cos(a),
      z: lilit.z + (joinRadius - 0.01) * Math.sin(a),
      y: 0,
    }
    assert.ok(canJoin(host.body, p))
    const from = { ...p }
    keepInside(rounds[0], p)
    assert.deepEqual(p, from)
  }
  const game = waterFight(0, undefined, true)
  const p = walk(7)
  for (let f = 0; f < 180; f++) game.tick(1 / 60, p)
  assert.equal(game.phase, 'ready')
  assert.equal(game.time, 45)
  assert.ok(range(game.actors[0], lilit) < 0.01)
  game.tick(1 / 60, p, game.actors[0], true)
  assert.equal(game.phase, 'play')
  for (let f = 0; f < 60; f++) game.tick(1 / 60, p)
  assert.ok(game.score > 0)
  assert.ok(range(waterFight(0).actors[0], lilit) > 0.5)
})
