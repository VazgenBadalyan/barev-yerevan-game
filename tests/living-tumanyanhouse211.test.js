// Tumanyan 21/1, the black house with the red awnings. The general rules for all
// stretches are in livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { frame } from '../src/sites.js'
import { east, makeNetwork, south } from '../src/streets.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/tumanyanhouse211.js'

const house = 168367661
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('tumanyanhouse211', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const draw = (name) => {
  const kit = newKit(net, new Pen())
  return { kit, w: run(street, street.places.find((p) => p.name === name), kit) }
}
const front = draw('front'),
  rooms = draw('terraces'),
  kerb = draw('kerb'),
  wall = front.w
// The faces of a sheet, seen from the wall: corners as [x, y, z], colour, kind.
function faces(sheet) {
  return Array.from({ length: sheet.count / 4 }, (_, q) => {
    const p = [0, 1, 2, 3].map((i) => {
      const [x, y, z] = sheet.pos.slice((q * 4 + i) * 3, (q * 4 + i) * 3 + 3),
        [dx, dz] = [x - wall.X, z - wall.Z]
      return [dx * wall.cos + dz * wall.sin, y - wall.Y, dz * wall.cos - dx * wall.sin]
    })
    return Object.assign(p, { rgb: [...sheet.color.slice(q * 16, q * 16 + 3)], kind: Math.floor(sheet.kind[q * 4 * sheet.extra]) })
  })
}
const span = (p, a) => [Math.min(...p.map((c) => c[a])), Math.max(...p.map((c) => c[a]))]
const covers = (p, a, v) => span(p, a)[0] <= v + 0.002 && span(p, a)[1] >= v - 0.002
const stone = faces(front.kit.pen.stone),
  outside = faces(rooms.kit.pen.stone)
const openings = [...wall.holes].sort((a, b) => a.l - b.l),
  upper = openings.filter((q) => q.lo > 5),
  middle = (q) => (q.l + q.r) / 2
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes the street wall of 21/1 and nothing of its neighbours', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => [b.id, k]), [[house, 2]])
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  assert.ok(isTaken(block(house), 2) && !isTaken(block(house), 1) && !isTaken(block(house), 3))
  for (const id of [32804175, 48378247]) for (const k of block(id).pts.keys()) assert.ok(!isTaken(block(id), k))
  reset()
})
test('Eight openings upstairs stand where the picture has them', () => {
  // Middles measured in "Tumanyan Street 21-1 - 2021-12-03.jpg", in metres from the left
  // corner. The third is half hidden by a tree, the last one by an awning.
  const seen = [2.44, 5.03, 7.65, 10.3, 17.7, 20.2, 22.86, 25.7]
  assert.equal(upper.length, 8)
  for (const [i, x] of seen.entries()) assert.ok(Math.abs(middle(upper[i]) - x) < 0.15, 'Opening ' + (i + 1) + ' is at ' + middle(upper[i]).toFixed(2))
  // Door, window, window, door, then the panel, door, window, window, door
  assert.deepEqual(upper.map((q) => q.lo < 5.8), [true, false, false, true, true, false, false, true])
  assert.ok(upper.every((q) => Math.abs(q.r - q.l - 1.35) < 0.02 && Math.abs(q.hi - 8.42) < 0.02))
})
test('The heights are those of the picture', () => {
  const near = (y, seen, what) => assert.ok(Math.abs(y - seen) < 0.12, what + ' at ' + y.toFixed(2) + ' instead of ' + seen)
  near(upper[1].lo, 6.09, 'The sill upstairs')
  near(upper[0].lo, 5.56, 'The floor of the first balcony')
  // The largest ledge under the roof metal and the two edges of the belt
  const ledge = '74,68,66',
    flat = stone.filter((p) => p.rgb.join() === ledge && span(p, 0)[1] - span(p, 0)[0] > 6 && span(p, 2)[1] - span(p, 2)[0] < 0.01)
  near(Math.max(...flat.map((p) => span(p, 1)[1])), 9.55, 'The top of the cornice')
  const belt = flat.filter((p) => span(p, 1)[1] < 5.5 && span(p, 1)[0] > 4)
  near(Math.min(...belt.map((p) => span(p, 1)[0])), 4.72, 'The lower edge of the belt')
  near(Math.max(...belt.map((p) => span(p, 1)[1])), 5.2, 'The upper edge of the belt')
})
test('The house is nearly black, a little paler upstairs, its two ends stand a little forward', () => {
  const skin = wall.panels,
    light = ({ tone }) => ((tone >> 16) + ((tone >> 8) & 255) + (tone & 255)) / 3
  for (const p of skin) assert.ok(p.lo < 1 ? light(p) < 64 : light(p) > 70 && light(p) < 90, 'The stone from ' + p.lo + ' m has the lightness ' + light(p).toFixed(0))
  assert.deepEqual([...new Set(skin.map((p) => p.l))].map((l) => skin.find((p) => p.l === l).out), [0.15, 0, 0.15])
})
test('Four windows upstairs are dark behind their lower leaves, brown frames around all', () => {
  const inside = (p, q) => span(p, 0)[0] >= q.l - 0.01 && span(p, 0)[1] <= q.r + 0.01 && span(p, 1)[0] >= q.lo - 0.01 && span(p, 1)[1] <= q.hi + 0.01 && p[0][2] < 0
  const glass = faces(front.kit.pen.glass)
  const dark = upper.map((q) => stone.some((p) => inside(p, q) && p.rgb.every((c) => c < 90) && span(p, 0)[1] - span(p, 0)[0] > 1.3 && span(p, 1)[1] - span(p, 1)[0] > 1.5))
  assert.deepEqual(dark, [true, true, false, false, false, true, true, false])
  // Behind the others one looks into a room down to the sill.
  for (const [i, q] of upper.entries()) assert.ok(glass.some((p) => inside(p, q) && Math.abs(span(p, 1)[0] - (dark[i] ? 7.65 : q.lo)) < 0.01), 'No glass in opening ' + (i + 1))
  for (const q of upper) assert.ok(stone.filter((p) => inside(p, q) && p.rgb.join() === '67,38,31').length >= 6, 'No frame at x ' + middle(q).toFixed(2))
})
test('The pale metal sheets with the dark slats hang between the fourth and fifth opening', () => {
  const inside = stone.filter((p) => span(p, 0)[0] > upper[3].r + 0.5 && span(p, 0)[1] < upper[4].l - 0.5 && span(p, 1)[0] > 5.1)
  const slats = inside.filter((p) => p.rgb.every((c) => c < 40) && span(p, 1)[1] - span(p, 1)[0] > 3 && span(p, 0)[1] - span(p, 0)[0] < 0.08 && span(p, 0)[1] - span(p, 0)[0] > 0.03)
  assert.equal(slats.length, 10)
  const pale = inside.filter((p) => p.rgb.every((c) => c > 160) && span(p, 1)[1] - span(p, 1)[0] > 3.5 && span(p, 0)[1] - span(p, 0)[0] > 0.8)
  assert.equal(pale.length, 3)
  const [name] = faces(front.kit.pen.sign).filter((p) => front.kit.pen.texts[p.kind].text === 'TUFENKIAN')
  assert.ok(covers(name, 0, 14.05) && covers(name, 1, 7.45), 'The name is not on the bar')
})
test('Three small gables stand on the edge of the roof', () => {
  const panes = faces(front.kit.pen.glass).filter((p) => span(p, 1)[0] > 10)
  assert.equal(panes.length, 6)
  for (const x of [2.72, 17.08, 24.13]) assert.equal(panes.filter((p) => Math.abs(span(p, 0)[0] - x) < 0.7).length, 2)
})
test('Red awnings hang over both small shops, both terraces, the tavern and two balconies', () => {
  const cloth = (list) => list.filter((p) => p.kind === 8 && p.rgb[0] > 1.8 * p.rgb[1] && Math.abs(p[0][2] - p[3][2]) > 0.2 && span(p, 0)[1] - span(p, 0)[0] > 1.2)
  const over = (list, x, lo, hi) => cloth(list).some((p) => covers(p, 0, x) && span(p, 1)[0] > lo && span(p, 1)[1] < hi)
  for (const x of [2.4, 5.05]) assert.ok(over(stone, x, 3.8, 4.3), 'No awning over the shop at x ' + x)
  for (const x of [17.7, 25.7]) assert.ok(over(stone, x, 7.8, 9), 'No awning over the balcony at x ' + x)
  for (const x of [7.6, 11, 18, 26.5]) assert.ok(over(outside, x, 2.8, 4), 'No awning over the pavement at x ' + x)
})
test('The red terrace has three windows of small panes', () => {
  const bars = outside.filter((p) => p.rgb.every((c) => c > 180) && span(p, 0)[0] > 8.5 && span(p, 0)[1] < 13.3 && Math.abs(span(p, 2)[0] - 2.7) < 0.01)
  const upright = bars.filter((p) => span(p, 1)[1] - span(p, 1)[0] > 1)
  assert.equal(upright.length, 15)
  assert.equal(bars.length - upright.length, 6)
})
test('Nothing old looks out beside the new front', () => {
  // The walls around both corners have old pillars, belts and a cornice that reach up to
  // 0.35 m out. The new corner pieces stand in front of them.
  const hidden = (x, y, z) => stone.some((p) => span(p, 2)[1] - span(p, 2)[0] < 0.002 && p[0][2] > z && covers(p, 0, x) && covers(p, 1, y))
  for (let y = 0.05; y < 9.5; y += 0.2) {
    for (const x of [-0.4, -0.2, -0.05]) assert.ok(hidden(x, y, 0.4), 'The left corner is open at y ' + y.toFixed(1))
    for (const x of [0.1, 0.3]) assert.ok(hidden(wall.length + x, y, 0.1), 'The right corner is open at y ' + y.toFixed(1))
  }
  // The old cornice goes on around the left corner, the foot of the old pillar around the right one.
  for (const y of [9.1, 9.4, 9.6]) assert.ok(stone.some((p) => covers(p, 0, -0.4) && covers(p, 0, 1) && covers(p, 1, y) && p[0][2] > 0.2), 'The old cornice shows at y ' + y)
  for (let y = 0.05; y < 0.75; y += 0.1) assert.ok(hidden(wall.length + 0.45, y, 0.1), 'The foot of the old pillar shows at y ' + y.toFixed(2))
  // The gutter of the old roof lies 10.2 to 10.45 m high and up to 0.15 m before the wall.
  for (let x = -0.4; x < wall.length; x += 0.5) {
    for (const y of [10, 10.2, 10.45]) assert.ok(stone.some((p) => p.kind === 4 && covers(p, 0, x) && covers(p, 1, y) && span(p, 2)[0] > 0.17), 'The old gutter shows at x ' + x.toFixed(1))
    assert.ok(stone.some((p) => p.kind === 4 && covers(p, 0, x) && covers(p, 2, 0.1) && covers(p, 2, -0.9) && span(p, 1)[0] > 10.45), 'The old gutter shows from above at x ' + x.toFixed(1))
  }
})
test('Only names that the picture or the map data know stand on the signs', () => {
  // Mr. Gyros, Mer Taghe and Tumanyan Khinkali are on the map data for this house. The
  // other words say what is sold. The tavern had a name in 2021 that nothing confirms.
  const texts = [front, rooms, kerb].flatMap((q) => q.kit.pen.texts).map((q) => q.text)
  assert.deepEqual([...new Set(texts.filter((t) => t.length > 1))].sort(), ['21/1', 'MER TAGHE', 'Mr. GYROS', 'TAVERN', 'TUFENKIAN', 'Թումանյան 21/1', 'ԹՈՒՄԱՆՅԱՆ ԽԻՆԿԱԼԻ', 'ԽԻՆԿԱԼԻ', 'ՄԵՐ ԹԱՂԸ', 'Մր. ԳԻՐՈՍ', 'ՊԱՆԴՈԿ', 'ՊԱՆԴՈԿ • TAVERN'].sort())
  // The arch on the left is written with single letters.
  const arch = faces(front.kit.pen.sign).map((p) => front.kit.pen.texts[p.kind].text).filter((t) => t.length === 1)
  assert.equal(arch.join(''), 'TUMANYANKHINKALI')
})
test('All four doors can be reached from both ends of the pavement', () => {
  const step = 0.3,
    wide = Math.round((wall.length + 5) / step)
  const at = (i, j) => wall.at(i * step - 1, 0.5 + j * step)
  assert.equal(stretch.doors.length, 4)
  for (const start of [0, wide]) {
    const seen = new Set(),
      queue = [[start, 14]]
    assert.ok(free(at(start, 14)), 'The end of the pavement is blocked')
    while (queue.length) {
      const [i, j] = queue.pop(),
        key = i * 100 + j
      if (i < 0 || j < 0 || i > wide || j > 21 || seen.has(key) || !free(at(i, j))) continue
      seen.add(key)
      queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
    }
    for (const p of stretch.doors) assert.ok([...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.5 }), p.name + ' cannot be reached')
  }
})
test('A lane between the terraces and the trees stays free, and the lane beside the house too', () => {
  for (let x = -1; x < wall.length + 3; x += 0.25) for (const z of [3.4, 3.6]) assert.ok(free(wall.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z)
  for (let x = 31; x < 34; x += 0.25) assert.ok(free(wall.at(x, 0.5)) && free(wall.at(x, 2)), 'The way to the lane is blocked at x ' + x)
  const lane = Array.from({ length: 30 }, (_, i) => wall.at(29.3, -0.5 - i * 0.25)).filter((p) => !net.contact(p.x, p.z, 0.36, 0))
  assert.ok(lane.length > 10 && lane.every((p) => free(p)), 'The lane beside the house is blocked')
})
test('The drinking fountain of the map stands free', () => {
  const at = data.fixtures.filter((f) => f[0] === 'drinking_water').map((f) => ({ x: east + f[1] / 10, z: south + f[2] / 10 }))
  const [tap] = at.filter((p) => Math.hypot(p.x - wall.at(15, 1.6).x, p.z - wall.at(15, 1.6).z) < 1)
  assert.ok(tap, 'The map has no fountain here')
  assert.ok(free(tap, 0.45), 'Something stands on the fountain')
  const [u, v] = [(tap.x - wall.X) * wall.cos + (tap.z - wall.Z) * wall.sin, (tap.z - wall.Z) * wall.cos - (tap.x - wall.X) * wall.sin]
  for (const p of outside.filter((p) => span(p, 1)[0] < 1.4)) assert.ok(span(p, 0)[0] > u + 0.42 || span(p, 0)[1] < u - 0.42 || span(p, 2)[0] > v + 0.42 || span(p, 2)[1] < v - 0.42, 'The terrace cuts into the fountain')
})
test('Everything on the pavement stays off the road and out of the houses', () => {
  const count = (name) => stretch.solids.filter((q) => q.living === name).length
  assert.deepEqual(['tree', 'terrace', 'fence', 'lantern', 'bin', 'piano'].map(count), [3, 4, 2, 1, 1, 1])
  for (const q of stretch.solids)
    for (const u of [-0.98, 0, 0.98])
      for (const v of [-0.9, 0, 0.98]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road')
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
})
test('The trees are whole and thinly leaved', () => {
  const bark = faces(kerb.kit.pen.stone).filter((p) => p.kind === 9),
    green = faces(kerb.kit.pen.leaf)
  for (const x of [7.68, 15.35, 21.3])
    for (let y = 0; y < 10; y += 0.1) assert.ok(bark.some((p) => Math.abs(p[0][0] - x) < 3 && covers(p, 1, y)), 'The tree at x ' + x + ' is cut at ' + y.toFixed(1))
  const points = bark.flat()
  for (const p of green.filter((p) => span(p, 1)[0] > 4)) {
    const [x, y, z] = [0, 1, 2].map((i) => p.reduce((n, c) => n + c[i] / 4, 0))
    assert.ok(points.some((c) => Math.hypot(c[0] - x, c[1] - y, c[2] - z) < 1.3), 'Leaves float at x ' + x.toFixed(1) + ', y ' + y.toFixed(1))
    assert.ok(z > 0.3 || y > 9.7, 'Leaves grow into the wall at x ' + x.toFixed(1) + ', y ' + y.toFixed(1))
  }
})
test('It looks the same each time and stays cheap', () => {
  for (const [name, old, near, far] of [['front', front, 6300, 1050], ['terraces', rooms, 2500, 300], ['kerb', kerb, 7300, 800]]) {
    const again = draw(name)
    for (const sheet of ['stone', 'glass', 'sign', 'leaf']) assert.deepEqual(again.kit.pen[sheet].pos, old.kit.pen[sheet].pos)
    const cost = again.kit.pen.triangles
    assert.ok(cost.near < near && cost.far < far, name + ' has ' + cost.near + ' and ' + cost.far + ' triangles')
  }
})
