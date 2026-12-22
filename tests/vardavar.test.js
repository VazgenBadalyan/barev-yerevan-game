import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { rounds, waterFight, keepInside, range, positions, balcony } from '../src/vardavarPlan.js'
import { market } from '../src/vernissagePlan.js'
import { hill } from '../src/sites.js'
import { plazaPoint } from '../src/republicPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Vardavar rounds occupy the mapped fountain apron, lower court and back of 14/2', () => {
  const [square, stairs, yard] = rounds
  const [x, z] = plazaPoint(square.start)
  assert.ok(Math.abs(x - 8) < 0.01 && Math.abs(z + 72) < 0.01)
  assert.ok(range(hill.world(0, 2.5), stairs.start) < 0.01)
  assert.ok(range(market.world(67, 111), yard.start) < 0.01)
  assert.ok(range(balcony, market.world(57.18, 111)) < 0.01 && balcony.y > 12)
  for (const round of rounds) {
    for (let tick = 0; tick < 1000; tick++) {
      for (const a of positions(round, tick * 0.091)) {
        assert.ok(!net.solid(a.x, a.z) && !net.contact(a.x, a.z, 0.32), round.name + ' lane ' + a.index)
        if (round === stairs) {
          const p = hill.local(a.x, a.z)
          assert.ok(Math.abs(p.x) < 15 && p.z > -13.24 && p.z < 5.3)
        }
      }
    }
    for (const u of [-45, 0, 45])
      for (const v of [-41, 0, 41]) {
        const p = round.world(u, v)
        keepInside(round, p)
        const local = round.local(p.x, p.z)
        assert.ok(Math.abs(local.x) < round.side + 0.01 && local.z >= -round.depth - 0.01 && local.z < 1.31)
      }
  }
})
function run(game, frames, act) {
  for (let n = 0; n < frames; n++) {
    const { p, aim, fire = false, bucket = false } = act?.(n) || {}
    game.tick(1 / 60, p || game.site.start, aim, fire, bucket)
  }
}
test('Openers wait for input and the short-range bucket cannot be spammed', () => {
  const game = waterFight(2)
  run(game, 1200)
  assert.equal(game.phase, 'ready')
  assert.equal(game.time, 45)
  assert.equal(game.attacks.length, 0)
  game.tick(0.016, game.site.start, null, false, true)
  assert.equal(game.score, 0)
  run(game, 29)
  const score = game.score
  assert.ok(score >= 2)
  run(game, 92, () => ({ bucket: true }))
  assert.equal(game.score, score)
  assert.equal(game.water, 8)
})
test('Soaked rivals have a grace period, and eight sprays refill automatically', () => {
  const g = waterFight(0)
  run(g, 63, () => ({ fire: true, aim: g.actors[0] }))
  assert.equal(g.score, 1)
  assert.equal(g.water, 5)
  run(g, 160, () => ({ fire: true }))
  assert.equal(g.water, 0)
  assert.ok(g.reload > 0)
  run(g, 120)
  assert.equal(g.water, 8)
  assert.equal(g.reload, 0)
  assert.equal(g.actors[0].dry, 0)
})
test('A stationary player loses and a balcony drenching costs two hits', () => {
  for (let i = 0; i < 3; i++) {
    const game = waterFight(i)
    game.start()
    run(game, 1000, () => ({ fire: true, aim: game.actors.find((a) => a.rival && !a.dry) }))
    assert.equal(game.phase, 'lost')
    assert.equal(game.prize, 0)
    const hits = game.events.filter((e) => e.type === 'land' && e.hit)
    assert.equal(
      game.hits,
      hits.reduce((s, e) => s + (e.atk.big ? 2 : 1), 0),
    )
    if (i === 2) assert.ok(hits.some((e) => e.atk.big))
    assert.equal(game.events.filter((e) => e.type === 'lost').length, 1)
  }
})
test('All three skills are achievable through movement and water controls. Prizes only pay once.', () => {
  for (let i = 0; i < 3; i++) {
    const g = waterFight(i)
    run(g, 2700, (n) => {
      const p = g.site.world(Math.sin(n * 0.02) * 4, 0)
      const aim = g.actors.find((a) => a.rival && !a.dry && range(a, p) < 21)
      return { p, aim, fire: true, bucket: n % 42 === 0 }
    })
    assert.equal(g.phase, 'won')
    assert.ok(g.score >= g.site.goal && g.prize > 0 && g.skill)
    assert.equal(g.events.filter((e) => e.type === 'won').length, 1)
    assert.equal(g.attacks.length, 0)
    if (i === 0) assert.ok(g.avoided > 0)
    if (i === 1) assert.ok(g.events.some((e) => e.type === 'bucket' && e.group.length >= 2))
    if (i === 2) assert.ok(g.events.some((e) => e.type === 'land' && e.atk.big && !e.hit))
  }
})

test('The courtyard camera sees the planted trunk without blocking the neighboring aisle', async () => {
  const { yardTree } = await import('../src/marketQuarter.js')
  const tree = market.world(69.9, 108.68),
    clear = market.world(69.9, 110.68)
  assert.ok(yardTree(tree.x, tree.z, 0.22))
  assert.ok(!yardTree(clear.x, clear.z, 0.22))
})

test('A bucket can interrupt the spray repeat delay without consuming a second shot', () => {
  const g = waterFight(2)
  g.tick(0.015, g.site.start, g.actors[6], true)
  assert.ok(g.wait > 0)
  g.tick(0.015, g.site.start, g.actors[3], true, true)
  assert.ok(g.cooldown > 5 && g.events.some((event) => event.type === 'bucket'))
  assert.equal(g.water, 7)
})
test('Three direct hits light the super bucket and a splash spends it only once', () => {
  const g = waterFight(0)
  const p = g.site.start
  for (let j = 0; j < 3; j++) {
    const a = g.actors[j]
    g.tick(1 / 60, p, a, true)
    for (let i = 0; i < 40; i++) g.tick(1 / 60, p, null)
  }
  assert.equal(g.chain, 0)
  assert.equal(g.torrent, true)
  assert.equal(g.events.filter((e) => e.type === 'torrent').length, 1)
  g.tick(1 / 60, p, null, false, true)
  const b = g.events.find((e) => e.type === 'bucket')
  assert.ok(b?.powered)
  assert.ok(b.group.some((a) => range(a, p) > 6.6))
  assert.equal(g.torrent, false)
  for (let i = 0; i < 42; i++) g.tick(1 / 60, p, null)
  assert.equal(g.chain, 0)
  assert.ok(g.cooldown > 0)
})
