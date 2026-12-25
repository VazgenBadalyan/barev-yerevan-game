// Abovyan 8, the brown mansion with the carved door and the PAUL bakery. The general rules
// for all stretches are in livingStreets.test.js, here is what matters at this house.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse8.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyanhouse8', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const wall = (k) => newKit(net, new Pen(true)).wall(475880211, k)
const front = wall(5),
  side = wall(0)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const near = (a, b, d = 0.01) => Math.abs(a - b) < d

// Builds one place and keeps what it asked the kit for.
function build(part) {
  const kit = newKit(net, new Pen()),
    find = kit.find,
    asked = { window: [], door: [], sign: [], words: [], awning: [] }
  let w
  kit.find = (...ask) => {
    w = find(...ask)
    for (const name in asked) {
      const draw = w[name]
      w[name] = (...a) => (asked[name].push(name === 'words' ? a[1] : a[0]), draw.apply(w, a))
    }
    return w
  }
  run(street, street.places.find((p) => p.part === part), kit)
  return { kit, w, ...asked }
}
const built = Object.fromEntries(street.places.map(({ part }) => [part, build(part)]))
// Every face of a place in metres along, above and before the wall "on".
function faces({ kit }, on, sheet = 'stone') {
  const { pos, count, normal, color, levels } = kit.pen[sheet]
  return Array.from({ length: count / 4 }, (_, i) => {
    const c = [0, 1, 2, 3].map((j) => {
      const [x, y, z] = pos.slice((i * 4 + j) * 3, (i * 4 + j) * 3 + 3),
        [dx, dz] = [x - on.X, z - on.Z]
      return [dx * on.cos + dz * on.sin, y - on.Y, -dx * on.sin + dz * on.cos]
    })
    const [l, lo, near] = [0, 1, 2].map((k) => Math.min(...c.map((p) => p[k]))),
      [r, hi, far] = [0, 1, 2].map((k) => Math.max(...c.map((p) => p[k])))
    return { c, l, r, lo, hi, near, far, way: normal?.slice(i * 16, i * 16 + 3).join(), tone: color?.slice(i * 16, i * 16 + 3).join(), level: levels?.[i] }
  })
}
const walls = { left: front, middle: front, right: front, corner: side, side }

test('Takes the front and the free side. The red house next door keeps its walls', () => {
  assert.deepEqual([...stretch.walls.keys()].map((id) => id.split('/').at(-1)).sort(), ['0', '5'])
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  for (const k of block(475880211).pts.keys()) assert.equal(!!isTaken(block(475880211), k), k === 0 || k === 5)
  for (const k of block(475880213).pts.keys()) assert.ok(!isTaken(block(475880213), k))
  reset()
})
test('Both walls are closed from the ground to the roof', () => {
  for (const on of [front, side]) {
    const parts = Object.entries(walls).flatMap(([part, w]) => (w === on ? [...built[part].w.panels, ...built[part].w.holes] : []))
    for (let x = 0.05; x < on.length; x += 0.15)
      for (let y = 0.05; y < on.height; y += 0.15) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Open at ' + x.toFixed(2) + ', ' + y.toFixed(2))
  }
})
test('The windows stand in the rhythm of the photographs: three, five, three', () => {
  const xs = (part, up) => built[part].window.filter((q) => (up ? q.y > 5 : q.y < 5)).map((q) => q.x).sort((p, q) => p - q)
  assert.deepEqual([xs('left', false).length, xs('left', true).length], [0, 3])
  // Below, the third arch of the middle is the door. The balcony is above it.
  assert.deepEqual([xs('middle', false).length, xs('middle', true).length], [4, 5])
  assert.deepEqual([xs('right', false).length, xs('right', true).length], [3, 3])
  const five = xs('middle', true)
  for (let i = 1; i < 5; i++) assert.ok(near(five[i] - five[i - 1], 2.02, 0.03))
  for (const part of ['left', 'right']) {
    const row = xs(part, true)
    for (let i = 1; i < 3; i++) assert.ok(near(row[i] - row[i - 1], 1.33, 0.03))
  }
  // One window above the other
  for (const x of xs('middle', false)) assert.ok(five.some((q) => near(q, x)))
  assert.deepEqual(xs('right', false), xs('right', true))
  // All of them are round at the top. The wide ones are 1.3 m, the others 0.84 m.
  for (const part of ['left', 'middle', 'right', 'corner']) for (const q of built[part].window) assert.ok(q.arch && q.h > 1.7 * q.w, part)
})
test('The heights are those measured in the photographs', () => {
  const top = (part, up) => Math.max(...built[part].window.filter((q) => (up ? q.y > 5 : q.y < 5)).map((q) => q.y + q.h))
  assert.ok(near(top('middle', false), 3.82, 0.05) && near(top('middle', true), 8.86, 0.05))
  assert.ok(near(top('right', false), 3.86, 0.1) && near(top('right', true), 8.8, 0.05))
  for (const part of ['left', 'middle', 'right']) {
    const list = faces(built[part], front)
    // The belt between the floors stands out 0.3 m and ends at 5.18, the cornice at the roof
    const out = part === 'middle' ? 0 : 0.28
    assert.ok(list.some((q) => near(q.hi, 5.18, 0.02) && near(q.near, out + 0.3) && near(q.far, out + 0.3)), part + ' has no belt')
    assert.ok(list.some((q) => near(q.hi, front.height, 0.02) && near(q.near, out + 0.74) && near(q.far, out + 0.74)), part + ' has no cornice')
    // Posts of the parapet reach up to about 11.9 m, nothing goes higher.
    const highest = Math.max(...list.map((q) => q.hi))
    assert.ok(highest > 11.8 && highest < 12, part + ' ends at ' + highest)
  }
  assert.ok(Math.max(...['corner', 'side'].flatMap((part) => faces(built[part], side).map((q) => q.hi))) < 11)
})
test('The outer parts stand 0.28 m before the middle, and the mouldings meet round the corner', () => {
  const stones = (part, on) => built[part].w.panels.filter((q) => q.hi > 6 && q.hi < 9.5).map((q) => q.out ?? 0)
  assert.equal(Math.max(...stones('middle')), 0)
  for (const part of ['left', 'right']) assert.ok(near(Math.max(...stones(part)), 0.28))
  const ends = (part, on, y) => faces(built[part], on).filter((q) => near(q.hi, y, 0.02) && q.r - q.l > 1 && q.hi - q.lo > 0.05)
  for (const y of [5.18, 10.9]) {
    const a = Math.max(...ends('right', front, y).map((q) => q.r))
    // The strip of the front covers the square at the corner, the one of the side begins there.
    assert.ok(a > front.length + 0.4, 'The front strip at ' + y + ' ends at ' + a.toFixed(2))
    assert.ok(ends('corner', side, y).some((q) => q.l < 0.01 && q.far > 0.4), 'Nothing on the side at ' + y)
  }
})
test('The columns stand back between the pillars, as one sees it from the pavement', () => {
  // [part, wall, left and right pillar, how far the stones of the pillars stand out]
  for (const [part, on, l, r, out] of [['left', front, 0.6, 4.56, 0.34], ['right', front, 16.28, 20.28, 0.34], ['corner', side, 0.86, 2.3, 0.26]]) {
    const list = faces(built[part], on).filter((q) => q.l > l - 0.3 && q.r < r + 0.3 && q.r - q.l < 0.5)
    // The lower floor between ledge and awning and above it, then the upper floor
    for (const [lo, hi] of [[1.5, 2.4], [3.15, 4.1], [6.15, 9.2]]) {
      if (part === 'left' && lo < 5) continue
      const here = list.filter((q) => q.lo >= lo && q.hi <= hi)
      assert.ok(here.length > 20, part + ' has no columns at ' + lo)
      for (const q of here) assert.ok(q.far < out - 0.01 || q.r <= l + 0.05 || q.l >= r - 0.05, part + ': a column stands out ' + q.far.toFixed(2) + ' m at ' + q.l.toFixed(2) + ', ' + q.lo.toFixed(2))
    }
  }
})
test('Brown paper hangs behind the upper windows of the front, the shop windows are open', () => {
  for (const part of ['left', 'middle', 'right']) {
    const list = faces(built[part], front)
    for (const q of built[part].window) {
      const sheets = list.filter((p) => near(p.near, 0.015 - q.depth, 0.002) && near(p.far, p.near, 0.001) && near(p.l, q.x - q.w / 2) && near(p.r, q.x + q.w / 2) && p.lo > q.y - 0.01 && p.hi < q.y + q.h + 0.01)
      if (q.y < 5) assert.equal(sheets.length, 0, 'The shop window at ' + q.x + ' is covered')
      else {
        assert.ok(near(sheets.reduce((sum, p) => sum + p.hi - p.lo, 0), q.h), 'The window at ' + q.x + ' is not covered')
        for (const p of sheets) {
          const [red, green, blue] = p.tone.split(',').map(Number)
          assert.ok(red > green && green > blue && red - blue > 25, 'Not brown: ' + p.tone)
        }
      }
    }
  }
})
test('The number plate names the street in both scripts', () => {
  const texts = built.right.words.map((o) => o.text)
  for (const text of ['ABOVYAN', 'ԱԲՈՎՅԱՆ', '8']) assert.ok(texts.includes(text), text)
})
test('The balcony hangs over the door of the bakery, high enough to walk under', () => {
  const door = built.middle.door[0]
  assert.equal(built.middle.door.length, 1)
  assert.ok(near(door.x, 10.35, 0.05) && door.arch && door.goods === 'bakery')
  const list = faces(built.middle, front),
    slab = list.filter((q) => near(q.hi, 5.24, 0.005) && near(q.r - q.l, 2.6, 0.02))
  assert.ok(slab.length > 0 && slab.every((q) => near((q.l + q.r) / 2, door.x, 0.02)))
  assert.ok(near(Math.max(...slab.map((q) => q.far)), 1.08, 0.02))
  assert.ok(list.some((q) => near(q.hi, 6.28, 0.02) && near(q.r - q.l, 2.59, 0.05)), 'No rail')
  // Only the two steps and the awnings are lower than 3.7 m and more than 0.4 m out.
  for (const q of list) if (q.far > 0.45 && q.lo < 3.7) assert.ok(q.hi < 0.3 || built.middle.awning.some((o) => q.l > o.x - o.w / 2 - 0.05 && q.r < o.x + o.w / 2 + 0.05), 'Something at ' + q.l.toFixed(2) + ', ' + q.lo.toFixed(2))
})
test('The carved door is in the left part, dark brown, with its globe lamp', () => {
  const b = built.left,
    hole = b.w.holes.find((q) => q.lo < 0.1)
  assert.ok(near((hole.l + hole.r) / 2, 2.58, 0.03) && near(hole.r - hole.l, 1.62, 0.03) && near(hole.hi, 3.67, 0.03))
  const door = front.at(2.58, 1)
  assert.ok(b.kit.doors.some((p) => p.name === 'carved door' && Math.hypot(p.x - door.x, p.z - door.z) < 0.1))
  // The carving is made of many small pieces that only show close by.
  const list = faces(b, front),
    carving = list.filter((q) => q.l > hole.l - 0.01 && q.r < hole.r + 0.01 && q.hi < hole.hi && q.near > -0.1 && q.far < 0.05)
  assert.ok(carving.length > 200, carving.length + ' pieces')
  assert.ok(list.some((q) => q.near > 0.35 && q.far < 0.7 && q.lo > 3.75 && q.hi < 4.05 && near((q.l + q.r) / 2, 2.58, 0.15)), 'No lamp')
})
test('PAUL is open: name, awnings and lit bakery windows, and no arch is hidden', () => {
  const signs = [...built.right.sign, ...built.corner.sign].filter((q) => q.text === 'PAUL')
  assert.equal(signs.length, 2)
  assert.ok(signs.every((q) => q.lit && q.font === 'serif'))
  assert.deepEqual(['left', 'middle', 'right', 'corner'].map((part) => built[part].window.filter((q) => q.goods === 'bakery').length), [0, 2, 3, 1])
  assert.deepEqual(['left', 'middle', 'right', 'corner', 'side'].map((part) => built[part].awning.length), [0, 2, 3, 1, 0])
  for (const part of ['middle', 'right', 'corner']) {
    const b = built[part]
    for (const o of b.awning) {
      const q = b.window.find((q) => q.y < 5 && near(q.x, o.x))
      assert.equal(q.goods, 'bakery')
      // It hangs between the columns and below the round light.
      assert.ok(o.w <= q.w && o.y + 0.1 < q.y + q.h - q.w / 2, part + ' ' + o.x)
      assert.ok(o.y - o.drop - o.valance > 2.4, 'One can hit the head at the awning at ' + o.x)
    }
    for (const q of b.sign) assert.ok(q.x - q.w / 2 > (part === 'corner' ? 0.86 : 15.32) && q.x + q.w / 2 < (part === 'corner' ? 2.3 : 21.33), 'A sign reaches over the stones')
  }
  // The name is in the plain field between the arches and the belt.
  for (const q of signs) assert.ok(q.y > 4.1 && q.y + q.h < 4.72)
})
test('Only the plain filler reaches to the red house, and none of our things stand before it', () => {
  // The red house ends 0.92 m left of this one. The cornice runs round the end, as in the
  // photographs, but stops before it. The filler goes a little way behind its edge.
  for (const q of faces(built.left, front)) assert.ok(q.l > -0.8 || (q.l > -1.05 && q.far < 0.4) || (q.l > -1.4 && q.far < 0.01 && q.hi < 0.61), 'Something at ' + q.l.toFixed(2) + ', ' + q.lo.toFixed(2) + ', ' + q.far.toFixed(2))
  for (const part of ['middle', 'right', 'pavement']) for (const q of faces(built[part], front)) assert.ok(q.l > -0.5 || q.lo > 2.5, part)
  // It closes the slit in the whole height.
  const list = faces(built.left, front).filter((q) => q.l < -0.95 && q.r > -0.05)
  for (let y = 0.1; y < 10.8; y += 0.2) assert.ok(list.some((q) => q.lo <= y && q.hi >= y), 'Open at ' + y.toFixed(1))
})
test('No two surfaces of different colour lie in one plane, they would flicker', () => {
  // How deep one flat shape reaches into the other, in metres
  const reach = (a, b) => {
    let least = Infinity
    for (const shape of [a, b])
      for (const [i, p] of shape.entries()) {
        const q = shape[(i + 1) % 4],
          l = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (l < 0.001) continue
        const n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l],
          [u, v] = [a, b].map((s) => s.map((c) => c[0] * n[0] + c[1] * n[1]))
        least = Math.min(least, Math.max(...u) - Math.min(...v), Math.max(...v) - Math.min(...u))
      }
    return least
  }
  for (const [part, on] of Object.entries(walls)) {
    const list = faces(built[part], on)
    for (const [k, [from, to]] of [['l', 'r'], ['lo', 'hi'], ['near', 'far']].entries()) {
      const flat = list.filter((q) => q[to] - q[from] < 0.001)
      for (const [i, p] of flat.entries())
        for (const q of flat.slice(i + 1)) {
          if (p.tone === q.tone || p.way !== q.way || Math.abs(p[from] - q[from]) > 0.006) continue
          const [a, b] = [p, q].map((o) => o.c.map((c) => c.filter((_, n) => n !== k)))
          assert.ok(reach(a, b) < 0.02, part + ': two surfaces at ' + [p.l, p.lo, p.far, q.l, q.lo, q.far].map((n) => n.toFixed(3)))
        }
    }
  }
})
test('Nothing stands on the road or inside a house', () => {
  const offRoad = ({ x, z }) =>
    Math.min(
      ...net.near(x, z).map((e) => {
        const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
        return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
      }),
      Infinity,
    )
  for (const q of stretch.solids)
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle),
          // Things that lean on the wall touch it, so look a little inwards.
          p = { x: q.x + (u * q.w * c - v * q.d * s) * 0.9, z: q.z + (u * q.w * s + v * q.d * c) * 0.9 }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into the house')
      }
})
test('Lantern, trees and bin stand at the kerb, the rest of the pavement is free', () => {
  assert.equal(stretch.solids.filter((q) => q.living === 'tree').length, 3)
  for (let x = -1; x < front.length + 2; x += 0.3) for (let z = 1; z <= 2.7; z += 0.3) assert.ok(net.contact(front.at(x, z).x, front.at(x, z).z, 0.36, 0) || free(front.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z.toFixed(1))
  // Leaves and branches are above the heads.
  for (const sheet of ['stone', 'leaf']) for (const q of built.pavement.kit.pen[sheet] ? faces(built.pavement, front, sheet) : []) if (q.near < 2.5) assert.ok(q.lo > 2.1, 'Something hangs at ' + q.l.toFixed(1) + ', ' + q.lo.toFixed(2))
})
test('The bakery counter and the walk of Lilit round the corner stay free', () => {
  // Where one orders at PAUL, see oldTownPlan.js
  assert.ok(free(front.at(10.35, 1.29), 0.5))
  // Lilit walks along the side wall, see centralWalks.js
  for (let x = 6.4; x < 19.4; x += 0.2) for (const z of [2, 2.49, 3]) assert.ok(free(side.at(x, z), 0.4), 'Blocked at ' + x.toFixed(1))
})
test('One can walk from the pavement to both doors', () => {
  const step = 0.3,
    at = (i, j) => front.at(i * step - 2, 0.6 + j * step),
    seen = new Set(),
    queue = [[60, 5]]
  assert.ok(free(at(60, 5)))
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 100 + j
    if (i < 0 || j < 0 || i > 82 || j > 10 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  assert.equal(stretch.doors.length, 2)
  for (const p of stretch.doors)
    assert.ok([...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.5 }), p.name + ' cannot be reached')
})
test('Stays cheap', () => {
  let near = 0,
    far = 0
  for (const { kit } of Object.values(built)) {
    near += kit.pen.triangles.near
    far += kit.pen.triangles.far
  }
  assert.ok(near < 25000 && far < 5200, near + ' and ' + far + ' triangles')
  assert.equal(stretch.cars.length, 0)
})
