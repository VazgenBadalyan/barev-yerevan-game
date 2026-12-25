// Abovyan 3, the dark house of the AOKS with its two domed bays. The general rules for all
// stretches are in livingStreets.test.js, here is what matters at this house.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse3.js'

const house = 473409346
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const stretch = survey('abovyanhouse3', street, net)
const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
streets.registerSite(frame(0, 0, 0), stretch.solids)
const front = newKit(net, new Pen(true)).wall(house, 1)
const free = (x, z, r = 0.36) => {
  const p = front.at(x, z)
  return !streets.contact(p.x, p.z, r, 0) && !streets.solid(p.x, p.z)
}
const bay = 5.4 // width of the two corner bays

// Builds one place and keeps the walls it made for itself.
function build(part) {
  const kit = newKit(net, new Pen()),
    line = kit.line,
    walls = [],
    said = []
  kit.line = (...a) => {
    const w = line.apply(kit, a),
      words = w.words
    w.words = (points, o) => (said.push(o.text), words.call(w, points, o))
    walls.push(w)
    return w
  }
  const at = run(street, street.places.find((p) => p.part === part), kit)
  return { kit, walls, at, said }
}
// All corners of a sheet, in metres along the front, up, and out of it.
function corners({ pos, count }) {
  return Array.from({ length: count }, (_, i) => {
    const [dx, dy, dz] = [pos[i * 3] - front.X, pos[i * 3 + 1] - front.Y, pos[i * 3 + 2] - front.Z]
    return { x: dx * front.cos + dz * front.sin, y: dy, z: -dx * front.sin + dz * front.cos }
  })
}
const parts = Object.fromEntries(['middle', 'left', 'right', 'pavement'].map((p) => [p, build(p)]))
const sides = Object.fromEntries(['alleySide', 'plainSide'].map((p) => [p, build(p)]))
// The faces of a sheet: size and place along the front, mean colour, normal.
function faces(sheet) {
  const c = corners(sheet)
  return Array.from({ length: sheet.count / 4 }, (_, i) => {
    const q = c.slice(i * 4, i * 4 + 4),
      [x, y, z] = ['x', 'y', 'z'].map((k) => q.map((p) => p[k]))
    return { l: Math.min(...x), r: Math.max(...x), lo: Math.min(...y), hi: Math.max(...y), z: Math.max(...z), light: (sheet.color[i * 16] + sheet.color[i * 16 + 1] + sheet.color[i * 16 + 2]) / 3 }
  })
}

test('Takes the front and the two sides at the gaps, but not the yard', () => {
  assert.deepEqual([...stretch.walls.keys()].sort(), [0, 1, 2].map((k) => '473409346,456,4072/' + k))
  reset()
  accept(stretch)
  const block = net.blocks.find((b) => b.id === house)
  assert.ok(block.pts.length > 3)
  for (const k of block.pts.keys()) assert.equal(isTaken(block, k), k < 3)
  reset()
})
test('The house is nearly black, with grey blocks at its foot', () => {
  const lights = (w) => {
    const c = w.panels[0].tone
    return [(c >> 16) & 255, (c >> 8) & 255, c & 255]
  }
  for (const w of [parts.middle.at, ...parts.left.walls, ...parts.right.walls, sides.alleySide.at, sides.plainSide.at]) {
    const [r, g, b] = lights(w)
    assert.ok(r < 0x60 && r >= g && g >= b && r - b < 20, 'A wall of another stone: ' + [r, g, b])
  }
  // Nothing large on the front is light but the glass, and the foot, which has the dark door
  for (const name of ['middle', 'left', 'right'])
    for (const f of faces(parts[name].kit.pen.stone)) if (f.lo > 1.1 && f.hi < 10.6 && f.r - f.l > 1.5 && f.hi - f.lo > 0.4) assert.ok(f.light < 110, name + ' has a light field at ' + f.l.toFixed(1) + ', ' + f.lo.toFixed(1))
  for (const name of ['middle', 'left']) {
    const foot = faces(parts[name].kit.pen.stone).filter((f) => f.lo < 0.5 && f.hi < 1.03 && f.hi - f.lo > 0.3 && f.r - f.l > 1)
    assert.ok(foot.length > 0 && foot.every((f) => f.light > 120), name + ' has a dark foot')
  }
})
test('The front and the walls of the bays are closed from the ground to the cornice', () => {
  const list = [parts.middle.at, ...parts.left.walls, ...parts.right.walls]
  // Front, inner side and outer side of a bay, and the back of its niche
  assert.equal(list.length, 9)
  for (const [i, w] of list.entries()) {
    const all = [...w.panels, ...w.holes],
      from = Math.min(...w.panels.map((q) => q.lo))
    assert.ok(from < 0.01 || Math.abs(from - 6.31) < 0.01, 'Wall ' + i + ' starts at ' + from)
    for (let x = 0.06; x < w.length; x += 0.2) for (let y = from + 0.06; y < w.height; y += 0.2) assert.ok(all.some((q) => x >= q.l - 0.001 && x <= q.r + 0.001 && y >= q.lo && y <= q.hi), 'Wall ' + i + ' is open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
  }
})
test('The four parts stay small', () => {
  let near = 0,
    far = 0
  for (const [name, { kit }] of Object.entries(parts)) {
    const t = kit.pen.triangles
    assert.ok(t.near <= 9000 && t.far <= 800, name + ' has ' + t.near + ' and ' + t.far + ' triangles')
    near += t.near
    far += t.far
  }
  assert.ok(near < 23000 && far < 2500, near + ' and ' + far + ' triangles')
  for (const [name, { kit }] of Object.entries(sides)) {
    const t = kit.pen.triangles
    assert.ok(t.near <= 1200 && t.far <= 400, name + ' has ' + t.near + ' and ' + t.far + ' triangles')
  }
})
test('Seven horseshoe windows between the bays, one large in each bay', () => {
  const wide = (sheet, low, high) => {
    const c = corners(sheet),
      found = []
    for (let i = 0; i < c.length; i += 4) {
      const q = c.slice(i, i + 4),
        y = q.map((p) => p.y),
        x = q.map((p) => p.x)
      if (Math.min(...y) > low && Math.max(...y) < high && Math.max(...x) - Math.min(...x) > 1) found.push((Math.min(...x) + Math.max(...x)) / 2)
    }
    return found.sort((a, b) => a - b)
  }
  const [middle, left, right] = ['middle', 'left', 'right'].map((p) => wide(parts[p].kit.pen.glass, 6, 10))
  assert.equal(middle.length, 7)
  const centre = front.length / 2
  for (let i = 0; i < 7; i++) assert.ok(Math.abs(middle[i] + middle[6 - i] - 2 * centre) < 0.02, 'The axes lie evenly around the middle')
  assert.ok(left.length === 1 && Math.abs(left[0] - bay / 2) < 0.02)
  assert.ok(right.length === 1 && Math.abs(right[0] - front.length + bay / 2) < 0.02)
})
test('Each window of the upper floor has a round head that is wider than the slim part', () => {
  for (const [w, count] of [[parts.middle.at, 7], ...[...parts.left.walls, ...parts.right.walls].filter((w) => w.holes.some((q) => q.lo > 6 && q.depth === 0)).map((w) => [w, 1])]) {
    const holes = w.holes.filter((q) => q.lo > 6 && q.depth === 0),
      slim = holes.filter((q) => Math.abs(q.lo - 6.31) < 0.01)
    assert.equal(slim.length, count)
    for (const q of slim) {
      const head = holes.find((h) => h.lo === q.hi && Math.abs(h.l + h.r - q.l - q.r) < 0.01)
      assert.ok(head, 'No round head at ' + q.l.toFixed(1))
      assert.ok(head.r - head.l > (q.r - q.l) * 1.1 && Math.abs(head.hi - head.lo - (head.r - head.l)) < 0.5, 'The head is not round at ' + q.l.toFixed(1))
      assert.ok(q.hi - q.lo > q.r - q.l, 'The slim part is not slim')
    }
  }
})
test('Seven windows below stand under those above, a double one in the left bay and the door in the right', () => {
  const low = (w) => w.holes.filter((q) => q.lo < 3).sort((a, b) => a.l - b.l),
    size = (q) => [q.r - q.l, q.hi - q.lo]
  const [middle, left, right] = [low(parts.middle.at), low(parts.left.walls[0]), low(parts.right.walls[0])]
  const upper = parts.middle.at.holes.filter((q) => Math.abs(q.lo - 6.31) < 0.01).sort((a, b) => a.l - b.l)
  assert.equal(middle.length, 7)
  for (const [i, q] of middle.entries()) {
    assert.ok(Math.abs(q.l + q.r - upper[i].l - upper[i].r) < 0.02)
    assert.ok(size(q)[0] < 1.3 && size(q)[1] > 2)
  }
  assert.ok(left.length === 1 && size(left[0])[0] > 1.8)
  assert.ok(right.length === 1 && right[0].lo < 0.4 && size(right[0])[1] > 3.5)
})
test('Behind the row of ornaments the pink rim of the roof of the map is hidden', () => {
  const rim = 12.14
  const list = faces(parts.middle.kit.pen.stone).filter((f) => f.hi >= rim)
  for (let x = bay + 0.1; x < front.length - bay; x += 0.2) assert.ok(list.some((f) => f.l <= x && f.r >= x && f.lo < 11.6 && f.z > 0.13), 'The rim shows at ' + x.toFixed(1))
  for (const [name, { kit }] of Object.entries(sides)) assert.ok(faces(kit.pen.stone).some((f) => f.hi >= rim && f.lo < 11.6), name)
})
test('On the cornice of each bay stand a wide gable, two small ones and a star above', () => {
  for (const [part, x] of [['left', bay / 2], ['right', front.length - bay / 2]]) {
    const all = corners(parts[part].kit.pen.stone)
    // Highest corner of a stone that stands on the cornice, so far beside the middle
    const top = (from, to) => Math.max(0, ...all.filter((p) => p.z > 1.55 && Math.abs(p.x - x) >= from && Math.abs(p.x - x) <= to).map((p) => p.y))
    assert.ok(top(0, 0.1) > 12.85 && top(0, 0.1) < 13.1, part + ' has no gable')
    assert.ok(top(1.4, 1.55) < 12.45, 'The gable does not fall to its ends')
    assert.ok(top(2.1, 2.25) > 12.5 && top(2.1, 2.25) < 12.7, part + ' has no small gables')
    // The star stands upright before the slope of the dome.
    const star = all.filter((p) => p.y > 13.4 && p.y < 14.5 && Math.abs(p.x - x) < 0.5 && p.z > 1 && p.z < 1.1)
    assert.ok(star.length > 40, part + ' has no star')
  }
})
test('A dome stands on each bay, above the roof of the map', () => {
  for (const [part, x] of [['left', bay / 2], ['right', front.length - bay / 2]]) {
    const top = corners(parts[part].kit.pen.stone).filter((p) => p.y > 14.8)
    assert.ok(top.length > 20, part)
    for (const p of top) assert.ok(Math.abs(p.x - x) < 1.6, part + ' has a piece beside its dome at ' + p.x.toFixed(1))
  }
})
test('The door is in the right bay and both plates name the society', () => {
  assert.equal(stretch.doors.length, 1)
  const [door] = stretch.doors,
    p = front.at(front.length - bay / 2, 2)
  assert.ok(Math.hypot(door.x - p.x, door.z - p.z) < 1, 'The door is not where the photo shows it')
  assert.deepEqual(parts.right.said, [
    'ARMENIAN SOCIETY FOR',
    'FRIENDSHIP AND CULTURAL',
    'RELATIONS WITH FOREIGN COUNTRIES',
    'ԱՐՏԱՍԱՀՄԱՆՅԱՆ ԵՐԿՐՆԵՐԻ ՀԵՏ',
    'ԲԱՐԵԿԱՄՈՒԹՅԱՆ ԵՎ ՄՇԱԿՈՒԹԱՅԻՆ',
    'ԿԱՊԻ ՀԱՅԿԱԿԱՆ ԸՆԿԵՐՈՒԹՅՈՒՆ',
  ])
  // No shop has a name on this house in the photos
  for (const { said } of [parts.left, parts.middle, parts.pavement, ...Object.values(sides)]) assert.deepEqual(said, [])
})
test('Four metres of paving stay free between the house and the trees', () => {
  for (let x = 0; x <= front.length; x += 0.4) for (let z = 3; z <= 7.4; z += 0.4) assert.ok(free(x, z), 'Blocked at x ' + x.toFixed(1) + ', z ' + z.toFixed(1))
})
test('One can walk along the house, from the kerb to the door and to the figures in the alley', () => {
  const step = 0.3,
    size = [Math.round(32 / step), Math.round(13 / step)]
  const at = (i, j) => [i * step - 3, j * step - 3]
  const seen = new Set(),
    queue = [[Math.round(3 / step), Math.round(8 / step)]]
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 1000 + j
    if (i < 0 || j < 0 || i > size[0] || j > size[1] || seen.has(key) || !free(...at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = (x, z, r) => [...seen].some((key) => {
    const [u, v] = at(Math.floor(key / 1000), key % 1000)
    return Math.hypot(u - x, v - z) < r
  })
  assert.ok(reached(front.length - bay / 2, 1.9, 0.6), 'The door cannot be reached')
  assert.ok(reached(-1, -1, 0.5), 'The figures cannot be reached')
  for (const x of [0, 6, 13, 19, front.length]) for (const z of [4, 9]) assert.ok(reached(x, z, 0.8), 'No way to x ' + x + ', z ' + z)
})
test('Whatever stands in the way of a walker is solid', () => {
  for (const [name, { kit }] of Object.entries(parts))
    for (const sheet of [kit.pen.stone, kit.pen.glass])
      for (const p of corners(sheet)) {
        if (p.y < 0.45 || p.y > 1.9 || p.z < 0.3) continue
        assert.ok(!free(p.x, p.z, 0.3), name + ' can be walked through at x ' + p.x.toFixed(1) + ', y ' + p.y.toFixed(1) + ', z ' + p.z.toFixed(1))
      }
})
test('Balconies, cornices and branches stay above the heads', () => {
  for (const { kit } of Object.values(parts))
    for (const p of corners(kit.pen.stone)) if (p.y > 1.9 && p.z > 2.2 && p.z < 7.8) assert.ok(p.y > 2.6, 'Too low at x ' + p.x.toFixed(1) + ', y ' + p.y.toFixed(1))
})
