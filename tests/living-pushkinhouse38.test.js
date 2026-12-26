// Pushkin 38, the house of Araqel Afrikyan. The general rules for all stretches are in
// livingStreets.test.js, here is what makes this house the one in the picture.
// The numbers called "photo" were measured in the picture of 2012 for this test, not
// taken from the file that draws the house.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, shopTaken, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/pushkinhouse38.js'

const id = 168367696
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('pushkinhouse38', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const wall = newKit(net, new Pen(true)).wall(id, 0)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const close = (a, b, by = 0.1) => Math.abs(a - b) <= by

const photo = {
  axes: [2.35, 5.94, 8.12, 10.33, 12.52, 14.7, 16.92, 19.13, 22.72],
  balconies: [[0.69, 3.82], [9.16, 15.71], [21.04, 24.18]],
  crenels: [7.13, 9.25, 11.47, 13.63, 15.78, 17.95],
}
const doors = [0, 3, 4, 5, 8] // upstairs, behind the balconies

// Every place drawn, with the corners and the colour of all faces in the frame of the wall.
const drawn = street.places.map((place) => {
  const kit = newKit(net, new Pen()),
    texts = [],
    find = kit.find
  let w
  kit.find = (...ask) => {
    w = find(...ask)
    const words = w.words
    w.words = (points, o) => (texts.push(o.text), words.call(w, points, o))
    return w
  }
  run(street, place, kit)
  const faces = {}
  for (const name of ['stone', 'glass']) {
    const { pos, count, levels, color } = kit.pen[name]
    faces[name] = Array.from({ length: count / 4 }, (_, q) => {
      const points = [0, 1, 2, 3].map((i) => {
        const [x, y, z] = pos.subarray((q * 4 + i) * 3, (q * 4 + i) * 3 + 3),
          [a, c] = [x - w.X, z - w.Z]
        return [a * w.cos + c * w.sin, y - w.Y, c * w.cos - a * w.sin]
      })
      const [x, y, z] = [0, 1, 2].map((k) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))])
      return { x, y, z, level: levels[q], tone: [...color.slice(q * 16, q * 16 + 3)] }
    })
  }
  return { place, kit, w, texts, faces }
})
const part = (name) => drawn.find((q) => q.place.part === name)
const highest = (faces, from, to) => Math.max(...faces.filter(({ x }) => x[0] > from && x[1] < to).map(({ y }) => y[1]))

test('Takes only the front to Pushkin Street, and the shop pin without a sign goes with it', () => {
  assert.deepEqual([...stretch.walls.keys()], ['168367696,-1609,2793/0'])
  const pin = data.shops.find((line) => line[0] === id)
  reset()
  accept(stretch)
  const block = net.blocks.find((b) => b.id === id)
  assert.ok(isTaken(block, 0))
  for (const k of [1, 2, 3]) assert.ok(!isTaken(block, k))
  assert.ok(pin && shopTaken(pin))
  reset()
  assert.ok(!isTaken(block, 0))
})
test('Nine narrow openings on both floors, where the photo has them', () => {
  for (const name of ['ground', 'upper']) {
    const holes = part(name).w.holes.map(({ l, r, lo, hi }) => ({ x: (l + r) / 2, w: r - l, lo, hi })).sort((a, b) => a.x - b.x)
    assert.equal(holes.length, 9)
    for (const [i, { x, w, lo, hi }] of holes.entries()) {
      const what = name + ' opening ' + i
      assert.ok(close(x, photo.axes[i], 0.15), what + ' at x ' + x.toFixed(2))
      if (name === 'ground' && i === 8) assert.ok(close(w, 1.5) && close(lo, 0.25) && close(hi, 4.67), 'The door is as high as the windows beside it')
      else {
        // 1.2 to 1.3 m wide in the picture, and more than twice as high.
        assert.ok(close(w, 1.24, 0.06), what + ' is ' + w.toFixed(2) + ' m wide')
        const [foot, top] = name === 'ground' ? [2, 4.67] : [doors.includes(i) ? 6.45 : 7.3, 9.97]
        assert.ok(close(lo, foot) && close(hi, top), what + ' goes from ' + lo + ' to ' + hi)
      }
    }
  }
})
test('A bay at each end stands out by a quarter of a metre', () => {
  for (const name of ['ground', 'upper']) {
    const [left, main, right] = part(name).w.panels
    assert.ok(close(left.r, 4.85) && close(right.l, 20.2) && close(right.r, wall.length, 0.01))
    assert.ok(main.l === left.r && right.l === main.r)
    for (const bay of [left, right]) assert.ok(close(bay.out - main.out, 0.25, 0.03))
  }
})
test('All in one grey-brown stone. No green iron, no yellow frames', () => {
  for (const { place, faces } of drawn)
    for (const { x, y, tone } of faces.stone) {
      const [r, g, b] = tone
      if (x[1] - x[0] > 1.5 && y[1] - y[0] > 0.25 && y[1] < 12) assert.ok(r >= g && g >= b && r - b < 32 && r > 65 && r < 170, place.name + ' has a big face of ' + tone + ' at x ' + x[0].toFixed(1))
      if (place.part === 'iron') assert.ok(g <= r + 4 || r < 0x50, 'Green balcony: ' + tone)
    }
})
test('Cornice at 12 m, six crenels over the pillars and higher blocks over the bays', () => {
  const list = part('roof').faces.stone
  for (const x of photo.crenels) {
    assert.ok(close(highest(list, x - 0.75, x + 0.75), 13.7), 'No crenel at x ' + x)
    // The sky shows between them: only thin iron stands there.
    for (const q of list.filter((q) => q.x[0] > x + 0.7 && q.x[1] < x + 1.45 && q.y[0] > 12.1)) assert.ok(Math.min(q.x[1] - q.x[0], q.y[1] - q.y[0]) < 0.2, 'A block fills the gap after the crenel at ' + x)
  }
  for (const [from, to] of [[-0.3, 1.5], [3.3, 4.95], [20.1, 21.6], [23.4, 25.1]]) assert.ok(close(highest(list, from, to), 13.6, 0.13))
  const lip = Math.max(...list.filter(({ y }) => y[0] > 11.7 && y[1] < 12.1).map(({ z }) => z[1]))
  assert.ok(lip > 1.1 && lip < 1.4, 'The cornice reaches ' + lip.toFixed(2))
})
test('No piece of the old house shows: glass and doors lie before the edge of its roof', () => {
  // roofSurvey.js draws that edge at 9.5 m, up to 0.058 m before the old wall. Only the
  // panes upstairs reach it, the ones below have to clear the wall itself.
  for (const { faces, place } of drawn) for (const { y, z } of faces.glass) assert.ok(z[0] > (y[1] > 9.4 ? 0.07 : 0.03), place.name + ', glass at ' + z[0].toFixed(3))
  const parts = drawn.flatMap(({ w }) => [...w.panels.filter((p) => p.out > 0.07), ...w.holes])
  for (let x = 0.05; x < wall.length; x += 0.2) for (let y = 0.05; y < 12; y += 0.2) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
})
test('A long balcony before three doors and a short one on each bay, over the heads of people', () => {
  const list = part('iron').faces.stone
  // The hand rails along the street
  const rails = list.filter(({ x, y, z }) => x[1] - x[0] > 2 && y[0] > 7.3 && z[0] > 1.6).map(({ x }) => x).sort((a, b) => a[0] - b[0])
  assert.equal(rails.length, 3)
  for (const [i, [l, r]] of rails.entries()) assert.ok(close(l, photo.balconies[i][0], 0.2) && close(r, photo.balconies[i][1], 0.2), 'Balcony ' + i + ' from ' + l.toFixed(2) + ' to ' + r.toFixed(2))
  assert.ok(Math.max(...list.map(({ z }) => z[1])) < 2.2, 'The balconies stay over the pavement')
  assert.ok(Math.min(...list.map(({ y }) => y[0])) > 5.8)
})
test('Every window downstairs has a pale grille, the door has none before it', () => {
  const list = part('ground').faces.stone
  for (const [i, at] of photo.axes.entries()) {
    const bars = list.filter(({ x, y, z }) => x[1] - x[0] < 0.025 && y[1] - y[0] > 2 && z[1] - z[0] < 0.01 && z[0] > 0.3 && Math.abs(x[0] - at) < 0.75)
    assert.equal(bars.length, i < 8 ? 9 : 0, 'Bars at x ' + at)
    for (const { tone } of bars) assert.ok(Math.min(...tone) > 150)
  }
})
test('Number plate, plaque, the one name of the map and no other words', () => {
  assert.deepEqual(drawn.flatMap(({ texts }) => texts), ['38', 'ԱՅՍ ՏԱՆԸ 1918-20 ԹԹ. ԱՊՐԵԼ Է', 'ՍԱՐԴԱՐԱՊԱՏԻ ՃԱԿԱՏԱՄԱՐՏԻ', 'ՀԵՐՈՍ ԳԵՆԵՐԱԼ ՄՈՎՍԵՍ ՍԻԼԻԿՈՎԸ', '(ՍԻԼԻԿՅԱՆ) 1862-1937 ԹԹ.', 'ՌՈՒՄԶ'])
})
test('One can walk along the house and up to the door', () => {
  for (let x = -0.5; x < wall.length; x += 0.3) for (let z = 1.9; z <= 4.4; z += 0.5) assert.ok(free(wall.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z)
  assert.equal(stretch.doors.length, 1)
  assert.ok(free(stretch.doors[0]))
  const door = wall.at(photo.axes[8], 2)
  assert.ok(Math.hypot(stretch.doors[0].x - door.x, stretch.doors[0].z - door.z) < 0.3)
  // The foot of the wall stands out by half a metre. Nobody walks into it.
  for (const x of [1, 3.5, 8, 12, 16, 21]) assert.ok(!free(wall.at(x, 0.6)), 'One can walk into the stones at x ' + x)
})
test('Costs little and draws the same thing twice', () => {
  const sum = (key) => drawn.reduce((n, { kit }) => n + kit.pen.triangles[key], 0)
  assert.ok(sum('near') < 17000 && sum('far') < 2500, sum('near') + ' and ' + sum('far') + ' triangles')
  for (const { place, kit } of drawn) {
    const again = newKit(net, new Pen())
    run(street, place, again)
    assert.deepEqual(again.pen.stone.pos, kit.pen.stone.pos)
  }
})
