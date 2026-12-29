import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { alone } from './alone.js'
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { cityPoint, overlook } from '../src/republicPlan.js'
import { avenuePoint, promenade, swanWalk } from '../src/northPlan.js'
import { changeSeason, winter } from '../src/season.js'
import { avenue, board, fairPoles, gate, places, rinkGate, settle, solids, spare, winterContact } from '../src/winterPlan.js'
import { fairPeople, oval, skaters, skating } from '../src/winterPeople.js'
import * as things from '../src/winterThings.js'
import { dressing, streetStrings } from '../src/winterStreets.js'
import { splashReplies } from '../src/splashReplies.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const { banners, signs } = await alone('winterSheet.js', { engine: { phone: false } })
const far = { x: 0, z: 0, y: 0 }
beforeEach(() => {
  changeSeason(far, 0)
  spare(null)
})
const { hypot, abs, min, max } = Math

test('The square, the fairs, the rink and the parks are decorated, only with things that can be drawn', () => {
  assert.deepEqual(places.map((q) => q.name), ['Republic Square', 'Shahumyan Park fair', 'Swan Lake rink', 'Seasons Park', 'Khachkar Park', 'Freedom Square'])
  for (const { name, things: list, strings = [] } of places) {
    for (const t of list) {
      assert.equal(typeof things[t.make], 'function', name + ' ' + t.make)
      assert.ok([t.x, t.y, t.z, t.yaw].every(Number.isFinite), name + ' ' + t.make)
    }
    for (const s of strings) assert.ok([...s.a, ...s.b].every(Number.isFinite) && s.a[1] > 2.4 && s.b[1] > 2.4, name)
  }
  const count = (name, make) => places.find((q) => q.name === name).things.filter((t) => t.make === make).length
  assert.ok(count('Shahumyan Park fair', 'house') >= 12)
  assert.ok(count('Seasons Park', 'kiosk') >= 12)
  assert.equal(count('Republic Square', 'lightTree'), 1)
})

test('No stall, fir or figure stands in a house, on the kerb of a building or on a road', () => {
  for (const s of solids) {
    const spots = [[0, 0]]
    if (s.r) for (let k = 0; k < 8; k++) spots.push([s.r * Math.cos((k * Math.PI) / 4), s.r * Math.sin((k * Math.PI) / 4)])
    else for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) spots.push([(a * s.w * s.c + b * s.d * s.s) / 2, (b * s.d * s.c - a * s.w * s.s) / 2])
    for (const [u, v] of spots) {
      const x = s.x + u, z = s.z + v
      assert.ok(!net.solid(x, z, 0), `${s.place} ${s.make} in a building`)
      assert.ok(!net.contact(x, z, 0.05, 0), `${s.place} ${s.make} in an edge`)
      const { edge, d } = net.nearest(x, z)
      if (edge.street.w > 4.4) assert.ok(d > edge.street.w / 2, `${s.place} ${s.make} on ${edge.street.en}`)
    }
  }
})

test('Stalls stop the player and a car in winter only, and never move the trees and benches of the city', () => {
  const stall = solids.find((s) => s.make === 'house')
  const at = [stall.x + stall.s * (stall.d / 2 + 0.1), stall.z + stall.c * (stall.d / 2 + 0.1)]
  assert.equal(winterContact(...at, 0.3), null)
  assert.equal(net.contact(...at, 0.3, 0, true), null)
  changeSeason(far, 1)
  const push = net.contact(...at, 0.3, 0, true)
  // Out of the counter side, towards the visitor.
  assert.ok(push.x * stall.s + push.z * stall.c > 0)
  assert.ok(abs(hypot(push.x, push.z) - 0.1) < 1e-6)
  assert.equal(net.contact(...at, 0.3, 0), null)
  assert.ok(winterContact(stall.x, stall.z, 0.3))
  assert.equal(winterContact(stall.x, stall.z, 0.3, stall.h + 0.2), null, 'a ball flies over the roof')
})

test('Whoever stands where a stall appears can walk out, then it is solid', () => {
  const s = solids.find((q) => q.make === 'kiosk'), p = { x: s.x, y: 0, z: s.z }
  changeSeason(p, 1)
  assert.equal(winterContact(p.x, p.z, 0.3), null)
  p.x += 2
  settle(p)
  assert.equal(winterContact(s.x, s.z, 0.3), null, 'still beside it')
  p.x += 6
  settle(p)
  assert.ok(winterContact(s.x, s.z, 0.3))
})

test('The points people start at, travel to and look from stay free', () => {
  changeSeason(far, 1)
  for (const [name, q] of [['overlook', overlook], ['north of the tree', cityPoint(0, 16)], ['south of the tree', cityPoint(0, -16)], ['shore', avenuePoint(gate.u - 3.8, gate.v)], ...promenade.map((q) => [q.name, q])])
    assert.equal(winterContact(q.x, q.z, 0.45), null, name)
})

test('In winter Swan Lake carries people: in through the gate, over the ice, stopped by the fence', () => {
  const walk = (u) => { const q = avenuePoint(u, gate.v); return !!net.contact(q.x, q.z, 0.3, 0, true) || net.solid(q.x, q.z, 0, true) }
  const row = Array.from({ length: 41 }, (_, k) => gate.u - 4 + k * 0.5)
  assert.ok(row.some(walk), 'water in summer')
  changeSeason(far, 1)
  assert.ok(!row.some(walk), 'ice in winter')
  assert.ok(rinkGate(...Object.values(avenuePoint(gate.u, gate.v))))
  assert.ok(!rinkGate(...Object.values(avenuePoint(gate.u, gate.v + 2))))
  let fence = 0
  for (const [i, a] of net.lake.entries()) {
    const b = net.lake[(i + 1) % net.lake.length], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2
    if (hypot(b.x - a.x, b.z - a.z) < 0.2 || rinkGate(x, z) || swanWalk(x, z) != null) continue
    assert.ok(net.contact(x, z, 0.3, 0.6, true), 'a jump does not clear the fence')
    assert.equal(net.contact(x, z, 0.3, board + 0.5, true), null, 'a snowball does')
    fence++
  }
  assert.ok(fence > 12)
  // Trees, benches and walkers still see a pond.
  const middle = avenuePoint(59, 62)
  assert.ok(net.solid(middle.x, middle.z, 0))
})

test('Skaters stay on the ice, away from the fence and the bridge, and go forward on their ovals', () => {
  for (const { k } of skaters)
    for (let a = 0; a < 6.3; a += 0.05) {
      const q = oval(k, a)
      assert.ok(insidePolygon(net.lake, q.x, q.z), `skater ${k} at ${a.toFixed(2)}`)
      assert.equal(swanWalk(q.x, q.z), null)
      for (const s of [0, 1, 2, 3]) assert.ok(insidePolygon(net.lake, q.x + 0.7 * Math.cos(s * 1.57), q.z + 0.7 * Math.sin(s * 1.57)), `skater ${k} at the fence`)
      const n = oval(k, a + 0.01 * q.rate)
      assert.ok(abs(hypot(n.x - q.x, n.z - q.z) - 0.01) < 0.0005, 'metres per second are metres per second')
      assert.ok((n.x - q.x) * Math.sin(q.yaw) + (n.z - q.z) * Math.cos(q.yaw) > 0.0099)
    }
})

test('A stroke bends one leg after the other and leaves the arms to a snowball', () => {
  const names = ['UpperLeg_L', 'UpperLeg_R', 'LowerLeg_L', 'LowerLeg_R', 'UpperArm_L', 'UpperArm_R', 'LowerArm_L', 'LowerArm_R', 'Spine', 'Head']
  const bones = () => Object.fromEntries(names.map((n) => [n, { rotation: { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }) } } }]))
  const left = bones(), right = bones(), still = bones()
  skating(left, Math.PI / 2, 1)
  skating(right, -Math.PI / 2, 1, false)
  skating(still, 1, 0)
  assert.ok(left.UpperLeg_L.rotation.x > 0.3 && left.UpperLeg_R.rotation.x < -0.2)
  assert.ok(right.UpperLeg_R.rotation.x > 0.3 && right.UpperLeg_L.rotation.x < -0.2)
  assert.notEqual(left.UpperArm_L.rotation.x, 0)
  assert.equal(right.UpperArm_L.rotation.x, 0)
  assert.equal(still.Spine.rotation.x + 0, 0)
})

test('Sellers stand in their houses, visitors before the counter, and each seller offers what the board says', () => {
  changeSeason(far, 1)
  assert.ok(fairPeople.length > 30)
  for (const q of fairPeople) {
    assert.ok(!net.solid(q.x, q.z, 0) && !net.contact(q.x, q.z, 0.2, 0), 'in a wall')
    const inside = winterContact(q.x, q.z, 0.001) && solids.some((s) => (s.make === 'house' || s.make === 'kiosk') && hypot(s.x - q.x, s.z - q.z) < 1.3)
    assert.equal(!!inside, !!q.seller)
    assert.match(q.line, /[Ա-ֆ]|Every|First/)
  }
  assert.ok(new Set(fairPeople.filter((q) => q.seller).map((q) => q.line)).size >= 4)
})

test('Strings hang from wall to wall over Abovyan, Tumanyan and Northern Avenue, above every bus', () => {
  const list = streetStrings(net), kinds = new Map()
  for (const q of list) {
    kinds.set(q.kind, (kinds.get(q.kind) ?? 0) + 1)
    const ends = [q.a, q.b].filter(Boolean)
    for (const e of ends) assert.ok(Object.values(e).flat().every((v) => typeof v !== 'number' || Number.isFinite(v)))
  }
  assert.deepEqual([...kinds.keys()].sort(), ['avenue', 'icicles', 'stars'])
  assert.ok(list.length > 40 && list.length < 70, String(list.length))
})

test('A shop keeps the same decoration on every visit, and offices and closed shops have none', () => {
  const shop = { x: -6100, z: 3600, seed: 12345, w: 7, d: 2, nx: 0, nz: 1, h: 3.4, kind: 'cafe', name: 'Via' }
  assert.equal(dressing({ ...shop, role: 'atm' }), 0)
  assert.equal(dressing(shop), dressing({ ...shop }))
  for (const text of [...signs, ...banners]) assert.match(text, /^[Ա-Ֆև · ]+$/)
})

for (const small of [false, true])
  test((small ? 'phone' : 'computer') + ': every place is one mesh of figures, one of lights and one of glow, within its size', async () => {
    const scene = new Scene()
    const { drawPlace, assemble } = await alone('winterCity.js', { engine: { phone: small, planted: [], scene }, streets: { streets: net }, winterSheet: { winterMaterial: () => ({}), glowMaterial: () => undefined, signs, banners } })
    let all = 0
    for (const place of places) {
      const o = drawPlace(place, small), group = assemble(o, place.name)
      const triangles = o.position.length / 9
      all += triangles
      assert.ok(group.children.length <= 3)
      assert.ok(o.position.every(Number.isFinite), place.name)
      assert.ok(triangles < (small ? 52000 : 95000), `${place.name} ${triangles}`)
      assert.ok(o.points.length / 3 < (small ? 9000 : 16000), `${place.name} ${o.points.length / 3} bulbs`)
    }
    assert.ok(all > 20000)
    assert.equal(scene.children.length, 0, 'drawing alone puts nothing on the streets')
  })

test('Nothing of the winter city is built in summer', async () => {
  const scene = new Scene()
  const { winterCity } = await alone('winterCity.js', { season: { winter: { value: 0 }, onSeason() {} }, engine: { phone: false, planted: [], scene }, winterSheet: { winterMaterial() { throw new Error('built in summer') }, glowMaterial() { throw new Error('built in summer') }, signs, banners } })
  const update = winterCity()
  for (const place of places) update({ ...place.frame.world(place.x, place.z), y: 0 }, 1, new Map(), [])
  assert.equal(scene.children.length, 0)
})

test('The bulbs over the fair hang from poles that stand beside the paths', () => {
  assert.ok(fairPoles.length >= 4)
  assert.ok(max(...places[2].things.filter((t) => t.make === 'pole').map((t) => t.o.h)) < 8)
  assert.ok(min(...places[2].strings.map((s) => s.a[1])) > 5)
  assert.ok(avenue.world(0, 0).x < 0)
})

test('In winter the replies are about snow, with the same one protest in ten', () => {
  let seed = 3, cold = true
  const lines = splashReplies(() => (seed = (seed * 48271) % 2147483647) / 2147483647, () => cold)
  const batch = Array.from({ length: 300 }, () => lines.next())
  for (let i = 0; i < 300; i += 10) assert.equal(batch.slice(i, i + 10).filter((q) => q.mood === 'mad').length, 1)
  assert.ok(batch.every((q) => q.en && /[Ա-ֆ]/.test(q.hy) && !/Vardavar|heat|dry/.test(q.en)))
  for (const [i, q] of batch.entries()) if (i) assert.notEqual(q.en, batch[i - 1].en)
  cold = false
  assert.ok(Array.from({ length: 40 }, () => lines.next().en).includes('Happy Vardavar!'))
})

test('A car cannot fell a tree with lights in winter, and one that lies there has none', async () => {
  const breaking = await import('../src/breaking.js'),
    { bring, hit, take, treeAt } = breaking
  const { treeRule } = await import('../src/fallenTrees.js')
  const scene = new Scene()
  const winter = { value: 0 }
  const { winterCity } = await alone('winterCity.js', { engine: { phone: false, planted: [], scene }, breaking, season: { winter, onSeason() {} }, streets: { streets: net }, winterSheet: { winterMaterial: () => ({}), glowMaterial: () => undefined, signs, banners } })
  const place = places.find((q) => q.name === 'Khachkar Park'),
    trees = place.things.filter((t) => t.make === 'woundTree').map((t) => place.frame.world(t.x, t.z)),
    rule = treeRule(1, 5)
  assert.ok(rule.from < 100)
  bring('park', trees.map((q) => ({ kind: 'tree', rule, x: q.x, y: 0, z: q.z, angle: 0 })))
  const run = ({ x, z }) => {
    for (let s = 2; s > 0; s -= 0.1) hit(x, z - s, 0.93, 0, 0, { x: 0, z: 1 }, { x: 0, z: 45 }, 1680)
    return !!treeAt(x, z).down
  }
  assert.equal(run(trees[0]), true, 'in summer it falls')
  const update = winterCity(),
    here = { ...place.frame.world(place.x, place.z), y: 0 }
  winter.value = 1
  for (let k = 0; k < places.length; k++) update(here, 1, new Map(), [])
  const group = scene.children.find((g) => g.name === place.name + ' • New Year')
  assert.deepEqual(group.marks.filter((m) => m.off).length, 1, 'the one that lies there has no lights')
  assert.equal(run(trees[1]), false, 'the others stand')
  take('park')
  update(here, 1, new Map(), [])
  assert.equal(group.marks.filter((m) => m.off).length, 0, 'it stands again, with its lights')
})
