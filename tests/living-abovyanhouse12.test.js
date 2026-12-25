// Abovyan 12, the house with the tea house. The general rules for all stretches are
// in livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { historicStops } from '../src/oldTownPlan.js'
import { frame } from '../src/sites.js'
import { east, makeNetwork, south } from '../src/streets.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse12.js'

const house = 1256986040
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyanhouse12', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const draw = (name) => {
  const kit = newKit(net, new Pen())
  return { kit, w: run(street, street.places.find((p) => p.name === name), kit) }
}
const front = draw('front'),
  kerb = draw('pavement'),
  wall = front.w
// The faces of a sheet, seen from the wall: their corners as [x, y, z].
function faces(sheet, wanted = () => true) {
  return Array.from({ length: sheet.count / 4 }, (_, q) => q).filter((q) => wanted(sheet.kind[q * 4])).map((q) =>
    [0, 1, 2, 3].map((i) => {
      const [x, y, z] = sheet.pos.slice((q * 4 + i) * 3, (q * 4 + i) * 3 + 3),
        [dx, dz] = [x - wall.X, z - wall.Z]
      return [dx * wall.cos + dz * wall.sin, y - wall.Y, dz * wall.cos - dx * wall.sin]
    }),
  )
}
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes the street wall of number 12 and nothing of its neighbours', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => [b.id, k]), [[house, 3]])
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  assert.ok(isTaken(block(house), 3))
  for (const id of [119521897, 32804172, 473409346]) for (const k of block(id).pts.keys()) assert.ok(!isTaken(block(id), k))
  reset()
})
test('Eight openings upstairs and seven below stand in the order of the pictures', () => {
  const holes = [...wall.holes].sort((a, b) => a.l - b.l),
    middle = (q) => (q.l + q.r) / 2
  const up = holes.filter((q) => q.lo > 2.5),
    down = holes.filter((q) => q.lo < 2.5)
  assert.equal(up.length, 8)
  assert.equal(down.length, 7)
  // The first two are wider, the fifth is the balcony door and begins lower.
  assert.ok(up.every((q, i) => i < 2 === q.r - q.l > 1.1))
  assert.deepEqual(up.map((q) => q.lo < 3.5), [false, false, false, false, true, false, false, false])
  // Wide arch, door, window, tea house, window, two doors
  assert.deepEqual(down.map((q) => q.lo < 0.1), [true, true, false, true, false, true, true])
  assert.ok(down[0].r - down[0].l > 2)
  // The tea house has its door below the balcony door, the left arch stands between the large windows.
  assert.ok(Math.abs(middle(down[3]) - middle(up[4])) < 0.5)
  assert.ok(middle(down[0]) > middle(up[0]) && middle(down[0]) < middle(up[1]))
  for (let i = 1; i < down.length; i++) assert.ok(down[i].l - down[i - 1].r > 0.5, 'Two openings touch at x ' + down[i].l.toFixed(1))
})
test('The wall is closed around every flat arch', () => {
  const list = faces(front.kit.pen.stone)
  for (const q of wall.holes.filter((q) => q.lo < 2.5)) {
    const width = q.r - q.l
    for (const x of [q.l + 0.01 * width, q.r - 0.01 * width]) {
      const face = q.r < 5.66 ? 0.1 : 0
      const covered = list.some((p) => p.every((c) => Math.abs(c[2] - face) < 0.001) && Math.min(...p.map((c) => c[0])) <= x && Math.max(...p.map((c) => c[0])) >= x && Math.min(...p.map((c) => c[1])) < q.hi - 0.09 && Math.max(...p.map((c) => c[1])) >= q.hi)
      assert.ok(covered, 'The corner of the arch at x ' + x.toFixed(2) + ' is open')
    }
  }
})
test('The left part of the wall stands out and ends between the second and third window', () => {
  const plaster = wall.panels.filter((p) => p.kind === 'plaster')
  const left = plaster.filter((p) => p.out > 0),
    right = plaster.filter((p) => !p.out)
  assert.equal(left.length, 2)
  assert.equal(right.length, 2)
  for (const p of left) assert.equal(p.r, right[0].l)
  const [, second, third] = wall.holes.filter((q) => q.lo > 2.5).sort((a, b) => a.l - b.l)
  assert.ok(left[0].r > second.r && left[0].r < third.l)
})
test('The heights are those of the picture', () => {
  // Shares of the whole height from the pavement to the top of the cornice, measured
  // in "Abovyan Street 12 - 2021-12-03 - f1.jpg".
  const top = Math.max(...wall.panels.map((p) => p.hi)),
    near = (y, share, what) => assert.ok(Math.abs(y / top - share) < 0.035, what + ' at ' + (y / top).toFixed(3) + ' instead of ' + share)
  const [, , third, , door] = wall.holes.filter((q) => q.lo > 2.5).sort((a, b) => a.l - b.l),
    [arch, , , tea] = wall.holes.filter((q) => q.lo < 2.5).sort((a, b) => a.l - b.l)
  near(third.lo, 0.43, 'The sill upstairs')
  near(third.hi, 0.68, 'The top of the windows')
  near(door.lo, 0.33, 'The floor of the balcony')
  near(arch.hi, 0.265, 'The wide arch')
  near(tea.hi, 0.23, 'The door of the tea house')
})
test('Nothing old shows through the new front', () => {
  // The roof of the house has an edge 0.1 to 0.2 m before the wall, from 8.9 to 9.4 m.
  // At the right corner the belt of the wall behind sticks out at 4.55 m.
  const list = faces(front.kit.pen.stone)
  const hidden = (x, y, z) => list.some((p) => p.every((c) => c[2] > z - 0.001) && p.every((c) => Math.abs(c[2] - p[0][2]) < 0.001) && Math.min(...p.map((c) => c[0])) <= x && Math.max(...p.map((c) => c[0])) >= x && Math.min(...p.map((c) => c[1])) <= y && Math.max(...p.map((c) => c[1])) >= y)
  for (let x = 0.05; x < wall.length; x += 0.4) for (let y = 8.85; y < 9.43; y += 0.05) assert.ok(hidden(x, y, 0.2), 'The roof edge shows at x ' + x.toFixed(1) + ', y ' + y.toFixed(2))
  for (const x of [19.35, 19.7]) assert.ok(hidden(x, 4.55, 0.07))
  // The wall stands out on the left. One must not look into the house between it and
  // the frames of the large windows.
  for (const q of wall.holes.filter((q) => q.lo > 2.5 && q.r < 5.66))
    for (const y of [q.lo, q.hi]) assert.ok(list.some((p) => p.every((c) => Math.abs(c[1] - y) < 0.002 && c[0] > q.l - 0.01 && c[0] < q.r + 0.01) && Math.min(...p.map((c) => c[2])) < 0.001 && Math.max(...p.map((c) => c[2])) > 0.099), 'The opening is not closed at y ' + y)
})
test('All five doors can be reached from both ends of the pavement', () => {
  const step = 0.3,
    wide = Math.round((wall.length + 3) / step)
  const at = (i, j) => wall.at(i * step - 1.5, 0.5 + j * step)
  assert.equal(stretch.doors.length, 5)
  for (const start of [0, wide]) {
    const seen = new Set(),
      queue = [[start, 2]]
    assert.ok(free(at(start, 2)), 'The end of the pavement is blocked')
    while (queue.length) {
      const [i, j] = queue.pop(),
        key = i * 100 + j
      if (i < 0 || j < 0 || i > wide || j > 7 || seen.has(key) || !free(at(i, j))) continue
      seen.add(key)
      queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
    }
    for (const p of stretch.doors) assert.ok([...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.5 }), p.name + ' cannot be reached')
  }
})
test('A lane along the house and the café counter of the game stay free', () => {
  for (let x = -1; x < wall.length + 1; x += 0.25) for (const z of [1, 1.4]) assert.ok(free(wall.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z)
  const stop = historicStops(east, south).find((q) => q.id === house)
  assert.ok(free(stop.cafe, 0.55) && free(stop.entrance, 0.55))
})
test('Everything at the kerb stays off the road and out of the house', () => {
  assert.equal(stretch.trees.length, 0)
  const count = (name) => stretch.solids.filter((q) => q.living === name).length
  assert.deepEqual(['lantern', 'tree', 'railing', 'advert'].map(count), [1, 3, 3, 1])
  for (const q of stretch.solids)
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road')
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
})
test('The trees stand on the ground, without gaps, and every tuft of leaves has its limb', () => {
  const bark = faces(kerb.kit.pen.stone, (kind) => kind === 9),
    green = faces(kerb.kit.pen.leaf)
  assert.ok(green.length > 300)
  for (const [x, top] of [[0.7, 5], [9.8, 4.9], [13.9, 10]])
    for (let y = 0; y < top; y += 0.1) assert.ok(bark.some((p) => p.every((c) => Math.abs(c[0] - x) < 5) && Math.min(...p.map((c) => c[1])) <= y && Math.max(...p.map((c) => c[1])) >= y), 'The tree at x ' + x + ' is cut at ' + y.toFixed(1))
  for (const p of green) {
    const [x, y, z] = [0, 1, 2].map((i) => p.reduce((n, c) => n + c[i] / 4, 0))
    assert.ok(bark.flat().some((c) => Math.hypot(c[0] - x, c[1] - y, c[2] - z) < 1.3), 'Leaves float at x ' + x.toFixed(1) + ', y ' + y.toFixed(1))
    assert.ok(z > 0.4 || y > 9.45, 'Leaves grow into the wall at x ' + x.toFixed(1))
  }
})
test('Only the house itself has a name, all other signs say what is sold', () => {
  // The pictures are from 2021. "Աբովյան 12" is on OpenStreetMap at this wall.
  const { texts, sign } = front.kit.pen
  const words = [...new Set([...texts, ...kerb.kit.pen.texts].map((q) => q.text))].filter((t) => t.length > 1)
  assert.deepEqual(words.sort(), ['12', 'GATA', 'TEA HOUSE\nԹԵՅԱՏՈՒՆ', 'ԱԲՈՎՅԱՆ', 'Աբովյան', 'Աբովյան 12', 'ԲԱՐԻ', 'ԳԱԹԱ', 'ԳԱԼՈՒՍՏ', 'ԵՐԵՎԱՆ\nիմ քաղաք', 'համեղ\nթեյ և գաթա', 'ձեռագործ', 'փողոց'].sort())
  // The word over the wide arch is made of single letters.
  const letter = (kind) => texts[Math.floor(kind)].text
  const arch = Array.from({ length: sign.count / 4 }, (_, q) => sign.kind[q * 4]).map(letter).filter((t) => t.length === 1)
  assert.equal(arch.join(''), 'ՀՈՒՇԱՆՎԵՐՆԵՐ')
})
test('It looks the same each time and stays cheap', () => {
  for (const [name, old, near, far] of [['front', front, 5000, 600], ['pavement', kerb, 4800, 900]]) {
    const again = draw(name)
    for (const sheet of ['stone', 'glass', 'sign', 'leaf']) assert.deepEqual(again.kit.pen[sheet].pos, old.kit.pen[sheet].pos)
    const cost = again.kit.pen.triangles
    assert.ok(cost.near < near && cost.far < far, name + ' has ' + cost.near + ' and ' + cost.far + ' triangles')
  }
})
