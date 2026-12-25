import { pianoSite, pianoPost, atPiano, arnoStop, pianoWalk } from '../src/babajanyanPlan.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance, pins, east, south } from '../src/streets.js'
import {
  avenueCoords,
  avenuePoint,
  northBuildings,
  coffeeKioskId,
  northCoffee,
  northDining,
  promenade,
  swanWalk,
  galleries,
  crossings,
  yieldAtCrossing,
  lakeCentre,
  avenueNames,
} from '../src/northPlan.js'
import { destinations, overlook } from '../src/republicPlan.js'

const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
function clear(a, b, r) {
  const steps = Math.ceil(distance(a, b) * 5)
  for (let i = 0; i <= steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps,
      z = a.z + ((b.z - a.z) * i) / steps
    assert.ok(!map.solid(x, z) && !map.contact(x, z, r), 'blocked at ' + avenueCoords({ x, z }))
  }
}

test('Northern Avenue building elevations line up with mapped footprints', () => {
  for (const [id, [h]] of northBuildings) {
    const block = map.blocks.find((b) => b.id === id)
    assert.equal(block?.h, h, 'block ' + id)
    for (const p of block.pts) assert.ok(distance(p, avenuePoint(...avenueCoords(p))) < 1e-7)
  }
})

test('The 12/1 takeaway hatch faces the avenue and can be reached without entering the kiosk', () => {
  const b = map.blocks.find((q) => q.id === coffeeKioskId)
  assert.equal(b.profile.number, '12/1')
  assert.equal(b.h, 3.27)
  const stand = northCoffee.walk.at(-1)
  const { cafe } = northCoffee
  const [front] = avenueCoords(b.pts[1])
  const [u, v] = avenueCoords(stand)
  assert.ok(distance(stand, cafe) < 2.44 && u > front)
  const inside = avenuePoint(front - 0.45, v)
  assert.ok(map.solid(inside.x, inside.z))
  assert.ok(
    Math.hypot(
      Math.sin(stand.yaw) - (cafe.x - stand.x) / distance(stand, cafe),
      -Math.cos(stand.yaw) - (cafe.z - stand.z) / distance(stand, cafe),
    ) < 0.01,
  )
  assert.deepEqual(cafe.items[0], ['Espresso', 600, 19])
  assert.ok(avenueNames.includes(northCoffee))
  clear(stand, cafe, 0.34)
})

test('seven gallery entrances block passage, with room to drive on both sides', () => {
  assert.equal(galleries.length, 7)
  for (const { v, width } of galleries) {
    const centre = avenuePoint(0, v),
      edge = avenuePoint(width * 0.5 + 0.04, v)
    assert.ok(map.solid(centre.x, centre.z))
    assert.ok(map.contact(edge.x, edge.z, 0.3))
  }
  for (const u of [-5.7, 5.7]) clear(avenuePoint(u, 94), avenuePoint(u, 550), 1.32)
})

test('every segment of the run past Swan Lake to Freedom Square is clear on foot', () => {
  for (let i = 1; i < promenade.length; i++) clear(promenade[i - 1], promenade[i], 0.33)
})

test('both ends of the Swan Lake bridge are reachable on foot and the water blocks cars', () => {
  assert.ok(map.lake.length > 20)
  assert.ok(map.solid(lakeCentre.x, lakeCentre.z))
  const start = avenuePoint(81.78, 37.79),
    end = avenuePoint(81.78, 29.67),
    mid = avenuePoint(81.78, 34.19)
  clear(avenuePoint(73, 37.79), start, 0.298)
  clear(start, end, 0.298)
  assert.ok(map.contact(start.x, start.z, 1.32))
  assert.ok(swanWalk(mid.x, mid.z) > 1.2)
  for (const q of [start, end]) assert.ok(swanWalk(q.x, q.z) < 0.25)
})

test('the promenade crosses four named roads and all drop-offs route from the fountains', () => {
  for (const [v, name] of [
    [85, 'Tumanyan'],
    [221, 'Teryan'],
    [406, 'Pushkin'],
    [563, 'Abovyan'],
  ]) {
    const p = avenuePoint(0, v),
      road = map.nearest(p.x, p.z, true)
    assert.equal(road.edge.street.en, name + ' Street')
    assert.ok(road.d < 1.5)
  }
  for (const p of avenueNames) {
    const road = map.nearest(p.x, p.z, true)
    assert.ok(road.d < 1.5 && !map.contact(road.x, road.z, 1.32), p.name)
    assert.ok(map.route(overlook, p).length >= 2, p.name)
    let start = road
    for (const step of p.walk) {
      clear(start, step, 0.31)
      start = step
    }
  }
})

test('cars yield on approach to occupied crosswalks and can drive clear once inside', () => {
  for (const { centre, v, a } of crossings) {
    const here = avenuePoint(-13, v - 13 * Math.tan(a))
    const dx = centre.x - here.x,
      dz = centre.z - here.z
    assert.ok(yieldAtCrossing(here, dx, dz, centre))
    assert.ok(!yieldAtCrossing(here, -dx, -dz, centre))
    assert.ok(!yieldAtCrossing(here, dx, dz, avenuePoint(5, v + 21)))
    assert.ok(!yieldAtCrossing(centre, dx, dz, avenuePoint(4, v)))
  }
})
test('The Arno Babajanyan pin at Swan Lake reaches the player side of the piano from Tumanyan', () => {
  const p = pianoSite.origin
  assert.ok(
    distance(p, { x: east + (44.5155787 - 44.515) * 85160, z: south + (40.185 - 40.184054) * 111040 }) < 0.02,
  )
  assert.ok(pins.includes(arnoStop))
  assert.equal(arnoStop.hy, 'Առնո Բաբաջանյան')
  const hall = destinations.find((q) => q.name === 'Arno Babajanyan Concert Hall')
  assert.notEqual(hall.hy, arnoStop.hy)
  assert.match(hall.hy, /համերգասրահ/)
  const view = arnoStop.lookout,
    road = map.nearest(view.x, view.z, false)
  assert.equal(road.edge.street.en, 'Tumanyan Street')
  assert.ok(map.route(pins[0], road).length && map.route(road, pins[0]).length)
  clear(road, view, 0.49)
  assert.ok(!atPiano(road) && atPiano(view))
  const middle = pianoSite.world(-0.3, 0),
    d = distance(middle, view)
  assert.ok(
    distance(middle, { x: view.x + d * Math.sin(view.yaw), z: view.z - d * Math.cos(view.yaw) }) < 0.001,
  )
  clear(view, pianoSite.world(0.2, 2.5), 0.47)
  for (const [x, z] of [
    [0, 0],
    [-2.5, 0], // the pianist
    [4.3, -0.2], // the leg of the piano
    [pianoPost.x, pianoPost.z], // the painted lamp post
  ]) {
    const q = pianoSite.world(x, z)
    assert.ok(map.solid(q.x, q.z))
    assert.ok(map.contact(q.x, q.z, 0.95))
  }
})

test('Walking from the Opera follows Swan Lake without taking the one-way street detour', () => {
  const spawn = { x: east + 2, z: south - 24 }
  for (const a of [spawn, avenuePoint(27.55, 60), avenuePoint(0, 110)]) {
    const path = pianoWalk(map, a)
    assert.equal(path.at(-1), arnoStop.lookout)
    let length = 0
    for (let i = 1; i < path.length; i++) {
      const from = path[i - 1],
        to = path[i]
      clear(from, to, 0.46)
      length += distance(from, to)
      for (let j = 1; j < 9; j++) {
        const b = { x: from.x + ((to.x - from.x) * j) / 9, z: from.z + ((to.z - from.z) * j) / 9 }
        assert.equal(pianoWalk(map, b)?.at(-1), arnoStop.lookout)
      }
    }
    assert.ok(length < 155)
  }
  assert.equal(pianoWalk(map, { ...spawn, y: -5 }), null)
  assert.equal(pianoWalk(map, pins[2]), null)
})

import { avenueFace } from '../src/northFronts.js'
import { addressIndex, key } from '../src/address.js'
test('Both spellings of Northern Avenue find the same 12 mapped addresses', () => {
  const { matches } = addressIndex(map)
  const blocks = map.blocks.filter((b) => b.profile?.en === 'Northern Avenue')
  assert.equal(blocks.length, 13)
  const numbers = new Set(blocks.map((b) => b.profile.number))
  assert.equal(numbers.size, 12)
  for (const number of numbers) {
    const en = matches.get(key('Northern Avenue ' + number))
    const hy = matches.get(key('Հյուսիսային պողոտա ' + number))
    assert.ok(en, number)
    assert.equal(en.id, hy.id)
  }
})
test('Northern Avenue retail bays and upper storeys stay on their assigned walls', () => {
  const seen = new Set()
  let count = 0
  for (const b of map.blocks)
    if (northBuildings.has(b.id))
      b.pts.forEach((a, i) => {
        const profile = avenueFace(b.id, i)
        if (!profile) return
        const { draw, base } = profile
        const w = distance(a, b.pts[(i + 1) % b.pts.length])

        const key = b.id + '/' + i
        seen.add(b.id)
        assert.ok(w > 4.07 || (b.id === 625886134 && w > 0.85), key)
        const check = ([x, y, z]) => {
          assert.ok([x, y, z].every(Number.isFinite), key)
          assert.ok(
            Math.abs(x) <= w * 0.5 + 0.78 && y >= -0.08 && y < b.h + 1 && z < 2.11,
            key + ' ' + [x, y, z] + ' / ' + w,
          )
        }
        const face = {
          panel(x, y, top, z, span, tint) {
            assert.ok(span > 0 && top > y && Number.isFinite(tint), key)
            check([x - span / 2, y, z])
            check([x + span / 2, top, z])
            count++
          },
          quad(points) {
            points.forEach(check)
          },
        }
        draw(face, b.h, w, base)
      })
  assert.equal(seen.size, 11)
  assert.ok(count > 3000)
})

test('A clear approach connects all five Northern Avenue café menus to the promenade', () => {
  assert.equal(northDining.length, 5)
  for (const q of northDining) {
    assert.ok(avenueNames.includes(q))
    const end = q.walk.at(-1),
      k = Math.sign(q.u)
    assert.ok(distance(end, q.cafe) < 2.44, q.name)
    assert.ok(q.cafe.items.length > 0)
    clear(avenuePoint(k * 6.08, q.v), end, 0.292)
    clear(end, q.cafe, 0.292)
    const seat = avenuePoint(q.u - k * 1.56, q.v + k * 1.44)
    assert.ok(map.solid(seat.x, seat.z), q.name)
  }
})
