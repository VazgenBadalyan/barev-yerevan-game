// Mashtots 9, the long pink and brown house. The general rules for all stretches are in
// livingStreets.test.js, here is what matters at this place: the sizes and the rhythm
// measured in the pictures, the names on the shops, and that nothing of the old house
// shows above the terrace.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { taps } from '../src/invitations.js'
import { FAR, Pen } from '../src/living/pen.js'
import { Spot, Wall } from '../src/living/kit.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/mashtotshouse9.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('mashtotshouse9', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const house = 49735115
const old = [0, 1, 2, 3].map((k) => newKit(net, new Pen(true)).wall(house, k))
const front = old[0],
  middle = front.length / 2
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const near = (a, b, gap, what) => assert.ok(Math.abs(a - b) <= gap, what + ' is ' + a.toFixed(2) + ', in the pictures ' + b)
// Metres along a wall, up, and out of it
const seen = (w, [x, y, z]) => [(x - w.X) * w.cos + (z - w.Z) * w.sin, y - w.Y, -(x - w.X) * w.sin + (z - w.Z) * w.cos]

// Everything the parts are asked for, with its place
const parts = [],
  words = []
for (const part of ['window', 'door', 'display']) {
  const draw = Wall.prototype[part]
  Wall.prototype[part] = function (o) {
    parts.push({ part, wall: this, ...o })
    return draw.call(this, o)
  }
}
const write = Spot.prototype.words
Spot.prototype.words = function (points, o) {
  words.push({ ...o, points: points.map(([x, y, z]) => ({ ...this.at(x, z), y: y + this.Y })) })
  return write.call(this, points, o)
}
const drawn = stretch.pieces.map(({ place }) => {
  const kit = newKit(net, new Pen())
  run(street, place, kit)
  return { place, pen: kit.pen }
})
// All flat pieces of the houses, not of the pavement, as boxes on the front
const faces = drawn
  .filter(({ place }) => place.wall[1] === 0 && !/pavement/.test(place.name))
  .flatMap(({ pen: { stone } }) =>
    stone.levels.map((level, i) => {
      const c = [0, 1, 2, 3].map((k) => seen(front, stone.pos.subarray((i * 4 + k) * 3, (i * 4 + k) * 3 + 3)))
      return { level, lo: [0, 1, 2].map((k) => Math.min(...c.map((p) => p[k]))), hi: [0, 1, 2].map((k) => Math.max(...c.map((p) => p[k]))) }
    }),
  )
// Openings of the front: x along wall 0, also for those in the pink wall behind it
const openings = parts
  .map((q) => ({ ...q, p: seen(front, [q.wall.at(q.x).x, 0, q.wall.at(q.x).z]) }))
  .filter((q) => Math.abs(q.wall.cos - front.cos) < 0.001)
  .map((q) => ({ ...q, u: q.p[0], out: q.p[2] }))
const floor = (lo, hi) => openings.filter((q) => q.y >= lo && q.y < hi).sort((a, b) => a.u - b.u)

test('Takes the front on the avenue and both ends. The yard keeps its old wall', () => {
  assert.deepEqual([...stretch.walls.keys()].map((k) => k.replace(/,.*\//, '/')).sort(), ['49735115/0', '49735115/1', '49735115/3'])
  reset()
  accept(stretch)
  const block = net.blocks.find((b) => b.id === house)
  assert.deepEqual([0, 1, 2, 3].map((k) => !!isTaken(block, k)), [true, true, false, true])
  reset()
  assert.ok(!isTaken(block, 0), 'Without living streets the old front must come back')
  // The avenue runs in front of wall 0 and not in front of wall 2.
  const avenue = (w) => { const p = w.at(w.length / 2, 14); return net.near(p.x, p.z).some((e) => /Mashtots Ave/.test(e.street.en) && Math.abs((p.x - e.a.x) * e.nz - (p.z - e.a.z) * e.nx) < 8) }
  assert.ok(avenue(front) && !avenue(old[2]))
})
test('Four floors of windows, the same on both sides of the middle', () => {
  const { bays, heights } = street
  const right = [0, bays.near, ...bays.balconies, bays.far, bays.porch, ...bays.ends],
    axes = [...right.slice(1).map((u) => middle - u), ...right.map((u) => middle + u)].sort((a, b) => a - b)
  assert.equal(axes.length, 15)
  // Worked out from six pictures, from the left end
  for (const [i, x] of [3.14, 6.55, 11.4, 16.17, 20.73, 25.29, 30.06, 34.74, 39.4, 44.17, 48.74, 53.3, 58.07, 62.93, 66.33].entries()) near(axes[i], x, 0.15, 'Column ' + i)
  // Second, third and fourth floor. The glass room hides one window of the second.
  for (const [name, lo, hi, missing] of [['second', 5.2, 7, 9], ['third', 8.5, 10, -1], ['fourth', 12.4, 13.6, -1]]) {
    const list = floor(lo, hi).filter((q) => q.part === 'window'),
      want = axes.filter((_, i) => i !== missing - 1)
    assert.equal(list.length, want.length, 'The ' + name + ' floor')
    for (const [i, q] of list.entries()) near(q.u, want[i], 0.02, 'A window of the ' + name + ' floor')
    // The ends stand forward, the wall between them lies back behind the terrace.
    for (const q of list) near(q.out, q.u < 10.2 || q.u > front.length - 10.2 ? 0 : -1.8, 0.01, 'The wall at ' + q.u.toFixed(1))
  }
  assert.ok(heights.terrace > 5 && heights.terrace < 5.5 && heights.eaves > 16 && heights.eaves < 16.4)
  // A tall window under a hood on each side of the porch
  for (const s of [-1, 1]) near(floor(8.5, 9.1).find((q) => Math.abs(q.u - middle - s * bays.near) < 0.1).h, 2.8, 0.1, 'The tall window')
})
test('Three house doors, the door of Elen and two shop doors', () => {
  const doors = openings.filter((q) => q.part === 'door'),
    houses = doors.filter((q) => !q.goods)
  assert.deepEqual(houses.map((q) => +q.u.toFixed(1)).sort((a, b) => a - b), [11.4, 34.7, 58.1])
  assert.equal(doors.length, 6)
  // Dark boards over the doors of the house. The kit puts a lit pane there.
  for (const { u } of houses)
    for (const y of [2.55, 2.75, 2.95]) assert.ok(faces.some((q) => q.level !== FAR && q.lo[2] > -0.39 && q.hi[2] < -0.3 && q.lo[0] < u - 0.55 && q.hi[0] > u + 0.55 && q.lo[1] < y && q.hi[1] > y), 'A lit pane over the door at ' + u.toFixed(1))
  // Entrances of the map along this wall. It has a fifth one at 38.66, where the
  // pictures show a shop window. The middle door is 4 m to the left of it.
  for (const x of [11.75, 17.55, 49.93, 62.33]) assert.ok(doors.some((q) => Math.abs(q.u - x) < 1.9), 'No door near ' + x)
})
test('Eight stone balconies on the pink wall and four on each end', () => {
  // The slab of a balcony: 2.55 m wide and about a metre deep
  const slabs = (list) => list.filter((q) => q.hi[1] - q.lo[1] < 0.001 && Math.abs(q.hi[0] - q.lo[0] - 2.55) < 0.01 && q.hi[2] - q.lo[2] > 1)
  const count = (k) => drawn
    .filter(({ place }) => place.wall[1] === k && !/pavement/.test(place.name))
    .reduce((n, { pen: { stone } }) => n + slabs(stone.levels.map((_, i) => {
      const c = [0, 1, 2, 3].map((j) => seen(old[k], stone.pos.subarray((i * 4 + j) * 3, (i * 4 + j) * 3 + 3)))
      return { lo: [0, 1, 2].map((j) => Math.min(...c.map((p) => p[j]))), hi: [0, 1, 2].map((j) => Math.max(...c.map((p) => p[j]))) }
    })).length, 0)
  // Each slab has an upper and a lower side.
  assert.deepEqual([0, 1, 3].map(count), [16, 8, 8])
})
test('The room behind the old wall face is closed: floor, back wall and boards under the roof', () => {
  const lies = (from, to, x, z) => faces.some((q) => q.level !== FAR && q.lo[1] >= from && q.hi[1] <= to && x >= q.lo[0] - 0.01 && x <= q.hi[0] + 0.01 && z >= q.lo[2] - 0.01 && z <= q.hi[2] + 0.01)
  const upright = (x, y) => faces.some((q) => Math.abs(q.lo[2] + 1.8) < 0.01 && Math.abs(q.hi[2] + 1.8) < 0.01 && x >= q.lo[0] && x <= q.hi[0] && y >= q.lo[1] && y <= q.hi[1])
  const inWindow = (x, y) => openings.some((q) => q.out < -1 && Math.abs(q.u - x) < (q.w ?? 1.3) / 2 + 0.01 && y > q.y - 0.01 && y < q.y + q.h + 0.01)
  for (let x = 10.4; x < front.length - 10.4; x += 0.4) {
    for (const z of [-1.7, -0.9, -0.05]) {
      assert.ok(lies(street.heights.terrace - 0.03, street.heights.terrace + 0.03, x, z), 'No floor on the terrace at ' + x.toFixed(1))
      assert.ok(lies(front.height - 0.13, front.height - 0.015, x, z), 'The old roof is open from below at ' + x.toFixed(1))
    }
    for (let y = 5.4; y < 17; y += 0.4) assert.ok(upright(x, y) || inWindow(x, y), 'The pink wall is open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
  }
})
test('The cornice runs along the front and round both ends at one height, and stands out little', () => {
  const lip = street.heights.eaves + 0.9
  for (const [k, w] of [[0, front], [1, old[1]], [3, old[3]]]) {
    const top = []
    let far = 0
    for (const { place, pen: { stone } } of drawn.filter(({ place }) => place.wall[1] === k && !/pavement/.test(place.name)))
      for (let i = 0; i < stone.count; i++) {
        const [u, y, out] = seen(w, stone.pos.subarray(i * 3, i * 3 + 3))
        if (Math.abs(y - lip) < 0.002 && out > 0.5) top.push(u)
        if (y > lip - 0.12 && y < lip + 0.01) far = Math.max(far, out)
      }
    assert.ok(Math.min(...top) < 0.1 && Math.max(...top) > w.length - 0.1, 'The cornice of wall ' + k + ' is too short')
    // 0.42 to 0.58 in three pictures. The pipes hang before it.
    near(far, 0.55, 0.25, 'How far the cornice and its pipes stand out')
  }
})
test('Attics, chimneys and red gables show over the roof edge from across the avenue', () => {
  const { attics, chimneys, dormers } = street.roofs,
    eye = [33, 2.5],
    // Height of the line from a person over the edge of the roof, z metres from the wall
    line = (z) => eye[1] + ((street.roofEdge.top - eye[1]) * (eye[0] - z)) / (eye[0] - street.roofEdge.z)
  const shows = (l, r, least, wide = 0) => {
    const list = faces.filter((q) => q.lo[0] > l && q.hi[0] < r && q.hi[0] - q.lo[0] > wide && q.hi[1] > 18 && q.hi[2] < -0.8)
    const over = Math.max(...list.map((q) => q.hi[1] - line(q.hi[2])))
    assert.ok(over > least && over < 2.5, 'At ' + l.toFixed(1) + ' only ' + over.toFixed(2) + ' m show')
  }
  // The dark openings stand 1.2 m over the edge in the pictures, the wall between them 0.7.
  for (const [l, r] of attics) shows(l - 0.2, r + 0.2, r - l < 3 ? 0.9 : 0.5, (r - l) * 0.9)
  for (const [x] of chimneys) shows(x - 0.3, x + 0.3, 0.8)
  for (const x of dormers) shows(x - 0.6, x + 0.6, 0.15)
  // The brick chimney stands above the left end, between its two windows.
  near(chimneys[0][0], 4.05, 0.3, 'The chimney of the left end')
  assert.equal(attics.length, 3)
})
test('The single stones of the brown courses differ in tone', () => {
  const tones = new Map()
  for (const { place, pen: { stone } } of drawn.filter(({ place }) => /end|half/.test(place.name) && !/pavement/.test(place.name)))
    for (let i = 0; i < stone.levels.length; i++) {
      const c = [0, 1, 2, 3].map((k) => stone.pos.subarray((i * 4 + k) * 3, (i * 4 + k) * 3 + 3)),
        high = Math.max(...c.map((p) => p[1])) - Math.min(...c.map((p) => p[1]))
      // Only the faces of rock-faced stones
      if (Math.floor(stone.kind[i * 4] + 0.001) !== 2 || high < 0.22 || high > 0.29) continue
      const colour = [...stone.color.subarray(i * 16, i * 16 + 3)].join()
      tones.set(place.name, (tones.get(place.name) ?? new Set()).add(colour))
    }
  assert.equal(tones.size, 4)
  for (const [name, set] of tones) assert.ok(set.size >= 5, name + ' has only ' + set.size + ' tones')
})
test('The shops carry the names of the map, the others a plain word', () => {
  const texts = [...new Set(words.map((q) => q.text))]
  for (const name of ['ԷԼԵՆ', 'ЭЛЕН', 'ELEN', 'ՀԵՐՄԻՏԱԺ', 'HERMITAGE', 'ՍՐՃԱՐԱՆ', '9']) assert.ok(texts.includes(name), name + ' is missing')
  // The dentist's name was last seen in 2021 and is in no newer list.
  assert.ok(!texts.some((t) => /ԱՐԱՔՍ/.test(t)))
  // Elen has its pin 16.9 m from the left end.
  const door = openings.find((q) => q.part === 'door' && q.goods === 'restaurant')
  near(door.u, 16.9, 1.3, 'The door of Elen')
  // One name over each red awning, in three languages
  const over = street.elen.map(({ u, text }) => {
    const sign = words.find((q) => q.text === text && Math.abs(seen(front, [q.points[0].x, q.points[0].y, q.points[0].z])[0] - (middle - u)) < 1.2)
    return sign?.text
  })
  assert.deepEqual(over, ['ԷԼԵՆ', 'ЭЛЕН', 'ELEN'])
})
test('The pavement stays free: along the house, at the doors and at the fountain', () => {
  // Pots and steps stand within 1.6 m of the door of Elen, the trees at the kerb.
  for (let x = 0; x < front.length; x += 0.4) for (const z of [2.6, 3.2, 3.8, 4.4]) assert.ok(free(front.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z)
  for (const p of stretch.doors) assert.ok(free(p, 0.3), p.name + ' is blocked')
  assert.equal(stretch.doors.length, 6)
  const tap = taps.find((q) => q.id === 10981686247)
  assert.ok(tap && free(tap, 0.9), 'Something stands on the drinking fountain at the corner')
})
test('Eight trees in a row at the kerb, as in the pictures', () => {
  const list = stretch.solids.filter((q) => q.living === 'tree')
  assert.equal(list.length, 8)
  for (const q of list) {
    const [u, , out] = seen(front, [q.x, 0, q.z])
    assert.ok(out > 5 && out < 6.5, 'A tree stands ' + out.toFixed(1) + ' m from the wall')
    // Not before a door
    for (const p of stretch.doors) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > 2, 'A tree at ' + u.toFixed(1) + ' blocks ' + p.name)
  }
  // The old trees and lawns go, the lamps stay.
  assert.deepEqual(street.clear.map((c) => [c.keep, c.pave]), [[['lamps'], true]])
  // The strip lies in front of the house and not behind it.
  const { from, to } = street.clear[0]
  for (const [x, z] of [from, to]) {
    const [, , out] = seen(front, [x, 0, z])
    assert.ok(out > 3.5 && out < 7, 'The cleared strip lies ' + out.toFixed(1) + ' m from the wall')
  }
})
test('Costs less than the rules allow, close by and from afar', () => {
  let near = 0,
    far = 0
  for (const { place, pen } of drawn) {
    assert.ok(pen.triangles.near <= 12000 && pen.triangles.far <= 2500, place.name)
    near += pen.triangles.near
    far += pen.triangles.far
  }
  assert.ok(near < 46000 && far < 8200, near + ' and ' + far + ' triangles')
})
