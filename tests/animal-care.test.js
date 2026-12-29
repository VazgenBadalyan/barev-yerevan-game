// Petting, feeding and leading the dogs of the street, and the memorial for Gerda.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, insidePolygon, pins } from '../src/streets.js'
import { wayRound } from '../src/animalWay.js'
import { callIt, gapFor, mayFeed, mayPet, nextDog, reach, starsFor } from '../src/animalRules.js'
import { gerdaCard, gerdaGround, gerdaSite, gerdaStop, gerdaWater, atGerda, beds, onGerdaGround, seat, slab, trough } from '../src/gerdaMemorialPlan.js'
import { sightReserve } from '../src/sightcentreReserve.js'
import plan from '../src/animalPlan.json' with { type: 'json' }
import quests from '../src/animalQuestPlan.json' with { type: 'json' }
import fountains from '../src/pulpulakPlan.json' with { type: 'json' }

const read = (p) => readFileSync(new URL('../' + p, import.meta.url))
const net = makeNetwork(JSON.parse(read('public/map/kentron.json')))
const { hypot } = Math

test('the way round a bench is short, keeps off it and ends at the goal', () => {
  const wall = (x, z, r) => Math.abs(x) < 1 + r && Math.abs(z) < 0.3 + r
  const open = (x, z, r = 0.24) => !wall(x, z, r)
  const clear = (a, b, c, d, but, r) => { for (let i = 0; i <= 40; i++) if (!open(a + ((c - a) * i) / 40, b + ((d - b) * i) / 40, r)) return false; return true }
  const from = { x: 0.1, z: -2 }, to = { x: 0, z: 2 }, way = wayRound({ open, clear }, from, to)
  assert.ok(way.length > 1)
  assert.deepEqual(way.at(-1), to)
  let a = from, long = 0
  for (const b of way) {
    assert.ok(clear(a.x, a.z, b.x, b.z, 0, 0.1))
    long += hypot(b.x - a.x, b.z - a.z)
    a = b
  }
  assert.ok(long < 7)
  assert.equal(wayRound({ open, clear }, from, { x: 0, z: 40 }), null)
  // Nothing in between: straight on.
  assert.deepEqual(wayRound({ open, clear }, { x: 3, z: 0 }, { x: 5, z: 0 }), [{ x: 5, z: 0 }])
})
test('who may be stroked and fed', () => {
  const dog = { plan: { name: { en: 'Penny' } }, facts: {}, body: 'hound', temper: 'friendly', name: 'stand', doing: 'rest', speed: 0, world: { time: 10 } }
  assert.ok(mayPet(dog) && mayFeed(dog))
  assert.equal(callIt(dog), 'Penny')
  // A shy one has to know him first, and nobody is touched while it sleeps, runs or drinks.
  assert.ok(!mayPet({ ...dog, temper: 'shy' }) && mayPet({ ...dog, temper: 'shy', known: 1 }))
  for (const other of [{ name: 'side' }, { name: 'curl' }, { doing: 'flee' }, { doing: 'drinking' }, { speed: 2 }, { care: {} }, { sulks: 5 }]) assert.ok(!mayPet({ ...dog, ...other }), JSON.stringify(other))
  assert.ok(!mayFeed({ ...dog, full: 60 }) && !mayFeed({ ...dog, perch: 1 }))
  const cat = { ...dog, plan: {}, facts: { cat: true }, body: 'cat', temper: 'wary' }
  assert.ok(!mayPet(cat) && mayFeed(cat) && mayPet({ ...cat, known: 1 }) && mayPet({ ...cat, temper: 'tame' }))
  assert.equal(callIt(cat), 'the cat')
  assert.ok(reach.feed > reach.pet)
})
test('a dog crosses only when no car comes', () => {
  const a = { x: 0, z: 0 }, b = { x: 0, z: 7 }
  assert.ok(gapFor([], a, b, 1.4))
  assert.ok(!gapFor([{ x: -8, z: 2, vx: 8, vz: 0 }], a, b, 1.4), 'a car close by')
  assert.ok(gapFor([{ x: -60, z: 2, vx: 8, vz: 0 }], a, b, 1.4), 'a car far away can brake')
  assert.ok(gapFor([{ x: 8, z: 2, vx: 8, vz: 0 }], a, b, 1.4), 'a car that has passed')
  assert.ok(!gapFor([{ x: 0.5, z: 1, vx: 0, vz: 0 }], a, b, 1.4), 'a car that stands on the way')
})
test('the quest takes the nearest dog, another one the next time, and gives one to three stars', () => {
  const first = nextDog(quests, { x: -6452, z: 3352 }), second = nextDog(quests, { x: -6452, z: 3352 }, new Set([first.name.en]))
  assert.notEqual(first, second)
  // When all have been helped it begins again.
  assert.equal(nextDog(quests, { x: -6452, z: 3352 }, new Set(quests.map((q) => q.name.en))), first)
  assert.deepEqual([0, 1, 2, 5].map(starsFor), [3, 2, 1, 1])
})
test('every dog of the quest lives in the city and has a fountain near by, on a way that is free', () => {
  assert.ok(quests.length >= 30)
  assert.equal(new Set(quests.map((q) => q.name.en)).size, quests.length)
  for (const q of quests) {
    const dog = plan.dogs.find((d) => d.name?.en === q.name.en)
    assert.ok(dog && dog.temper, q.name.en)
    assert.ok(q.name.hy && q.name.ru && q.place, q.name.en)
    assert.ok(fountains[q.tap], q.name.en + ' has a fountain that is drawn')
    assert.ok(hypot(q.way[0][0] - dog.x, q.way[0][1] - dog.z) < 3, q.name.en)
    let long = 0
    for (let i = 1; i < q.way.length; i++) {
      const [a, b] = q.way.slice(i - 1, i + 1)
      long += hypot(b[0] - a[0], b[1] - a[1])
      for (let k = 0; k <= 20; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / 20, z = a[1] + ((b[1] - a[1]) * k) / 20
        // The last steps end at the stone of the fountain itself.
        if (i < q.way.length - 1) assert.ok(!net.blocks.some((h) => Math.abs(h.pts[0].x - x) < 90 && Math.abs(h.pts[0].z - z) < 90 && !h.custom && insidePolygon(h.pts, x, z)), `${q.name.en} goes through a house at ${x} ${z}`)
      }
    }
    assert.ok(long < 340, q.name.en + ' ' + long)
  }
})

const at = (u, v) => gerdaSite.world(u, v)
test('Gerda lies on the lawn of the park at Mashtots Avenue, beside its path', () => {
  const { x, z } = gerdaSite.origin
  const park = net.gardens.find((q) => insidePolygon(q.ring, x, z)) ?? null
  const road = net.nearest(x, z)
  assert.ok(road.d - road.edge.street.w / 2 > 15, 'away from the cars')
  for (const [u, v] of [...slab.ring, ...beds.flat(), [trough.u, trough.v], [seat.u, seat.v]]) {
    const p = at(u, v)
    assert.ok(!net.blocks.some((b) => insidePolygon(b.pts, p.x, p.z)))
    // Nobody has to walk round it: no stone of it stands on a path of the map.
    for (const f of net.footways ?? []) for (let i = 1; i < (f.pts?.length ?? 0); i++) {
      const a = f.pts[i - 1], b = f.pts[i], l = hypot(b.x - a.x, b.z - a.z) || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l / l))
      assert.ok(hypot(p.x - a.x - (b.x - a.x) * t, p.z - a.z - (b.z - a.z) * t) > (f.w ?? 2) / 2, `path at ${p.x} ${p.z}`)
    }
  }
  assert.ok(park === null || park.name)
  for (const q of Object.values(plan).flat()) assert.ok(hypot(q.x - x, q.z - z) > 3)
})
test('stone, bowl and bench are solid, the slabs before them are free', () => {
  for (const [u, v] of [[0, 0], [0.8, 0], [-0.8, 0], [trough.u, trough.v], [seat.u, seat.v]]) assert.ok(net.solid(at(u, v).x, at(u, v).z) || net.contact(at(u, v).x, at(u, v).z, 0.1), `${u} ${v}`)
  for (let u = -1; u < 1.4; u += 0.2) for (let v = 1.1; v < 3.2; v += 0.2) assert.ok(!net.contact(at(u, v).x, at(u, v).z, 0.2), `${u} ${v}`)
  const paved = gerdaGround.match(/-?\d+\.\d+/g).map(Number)
  assert.ok(paved.length >= 8 && paved.every(Number.isFinite))
  // No grass grows through the slabs and none through the stone.
  for (const [u, v] of [[0, 0], [0, 2], [2, 1], [-1.5, 0.5]]) assert.ok(onGerdaGround(at(u, v).x, at(u, v).z) && sightReserve(at(u, v).x + 6000, at(u, v).z - 3000))
  assert.ok(!onGerdaGround(at(5, 0).x, at(5, 0).z))
})
test('one can go to Gerda from the map, stands before her and can read about her', () => {
  assert.ok(pins.includes(gerdaStop))
  const [end] = gerdaStop.walk
  assert.ok(atGerda(end))
  assert.ok(!atGerda(at(0, -2)) && !atGerda(at(4, 1)) && !atGerda(at(0, 5)))
  // It looks at her.
  const eye = { x: end.x + Math.sin(end.yaw) * 2.4, z: end.z - Math.cos(end.yaw) * 2.4 }
  assert.ok(hypot(eye.x - gerdaSite.origin.x, eye.z - gerdaSite.origin.z) < 0.2)
  const from = net.nearest(end.x, end.z)
  for (let i = 0; i <= 200; i++) assert.ok(!net.contact(from.x + ((end.x - from.x) * i) / 200, from.z + ((end.z - from.z) * i) / 200, 0.4))
  assert.equal(gerdaCard.hy, 'Գերդա')
  assert.match(gerdaCard.story, /17 February 2026/)
  assert.equal(new URL(gerdaCard.more.link).hostname, 'gerda.am')
})
test('dogs find the low bowl from near by only', () => {
  const p = at(trough.u, trough.v), flat = () => 0
  const q = gerdaWater(p.x + 4, p.z, 11, flat)
  assert.ok(q.bowl && q.water < q.rim && q.rim < 0.25)
  assert.equal(gerdaWater(p.x + 40, p.z, 38, flat), null)
})
test('the bronze is there, and light enough for a phone', () => {
  const size = read('public/models/gerda.glb').length, near = read('public/models/gerda-near.glb').length
  assert.ok(size > 1e5 && size < 3e5, String(size))
  // The careful one is only for big screens.
  assert.ok(near > 4e5 && near < 8e5, String(near))
})

test('after kneeling he stands as high as before', async () => {
  const T = await import('three'), { carePose } = await import('../src/animalCarePose.js')
  const group = new T.Group(), root = new T.Group(), named = {}, bones = []
  group.add(root)
  // The joints of hero.js, each from the one it hangs on.
  const joint = (name, on, x, y, z) => {
    const b = (named[name] = new T.Bone())
    b.position.set(x, y, z)
    ;(on ? named[on] : root).add(b)
    bones.push(b)
  }
  joint('Hips', null, 0, -0.067, -0.038); joint('Spine', 'Hips', 0, 0.144, 0.01); joint('Chest', 'Spine', 0, 0.233, 0); joint('Head', 'Chest', 0, 0.28, 0)
  for (const [k, s] of [['_L', 1], ['_R', -1]]) {
    joint('UpperArm' + k, 'Chest', s * 0.2, 0.16, 0); joint('LowerArm' + k, 'UpperArm' + k, s * 0.06, -0.29, -0.02); joint('Hand' + k, 'LowerArm' + k, s * 0.02, -0.25, 0.04)
    joint('UpperLeg' + k, 'Hips', s * 0.1, -0.01, 0); joint('LowerLeg' + k, 'UpperLeg' + k, s * 0.015, -0.4, 0.01); joint('Foot' + k, 'LowerLeg' + k, 0, -0.37, -0.025)
  }
  root.position.y = 0.95
  const pose = carePose({ named, bones, group, obj: root, expression: new T.Vector4() }), before = named.Hips.position.toArray()
  pose.apply({ weight: 1 })
  assert.ok(named.Hips.position.y < before[1] - 0.3, 'he kneels')
  pose.rest()
  assert.deepEqual(named.Hips.position.toArray(), before)
})
