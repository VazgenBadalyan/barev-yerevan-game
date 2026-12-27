// Mashtots 40 and 42A with their round corners, and the KFC between them. The general
// rules for all stretches are in livingStreets.test.js, here is what the picture shows.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { FAR, Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/mashtotscorner40.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('mashtotscorner40', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const wall = (id, k) => newKit(net, new Pen(true)).wall(id, k)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const h40 = 82550775,
  h42 = 631060830,
  pavilion = 223846608
const middle40 = { x: -6227.59, z: 3059.54 },
  middle42 = { x: -6205.07, z: 3031.79 }
const block = (id) => net.blocks.find((b) => b.id === id)
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}
const drawn = new Map()
function draw(name) {
  if (!drawn.has(name)) {
    const kit = newKit(net, new Pen())
    run(street, street.places.find((p) => p.name === name), kit)
    drawn.set(name, kit.pen)
  }
  return drawn.get(name)
}
const texts = (name) => draw(name).texts.map((q) => q.text)
// Every pane of glass: its middle, lower edge, width and height.
const panes = (name) => {
  const { pos, kind, count } = draw(name).glass
  return Array.from({ length: count / 4 }, (_, i) => ({
    x: (pos[i * 12] + pos[i * 12 + 3]) / 2,
    z: (pos[i * 12 + 2] + pos[i * 12 + 5]) / 2,
    y: pos[i * 12 + 1],
    w: kind[i * 16],
    h: kind[i * 16 + 1],
  }))
}
// The bearings of the left and right end of a word on a round wall.
function lettering(name, o, text) {
  const { sign, texts: words } = draw(name),
    q = Array.from({ length: sign.count / 4 }, (_, i) => i).find((i) => words[Math.floor(sign.kind[i * 4])].text === text),
    [l, r] = [0, 3].map((i) => bearing(o, { x: sign.pos[q * 12 + i], z: sign.pos[q * 12 + i + 2] }))
  return { l, r }
}
const bearing = (o, p) => (Math.atan2(p.x - o.x, o.z - p.z) * 180) / Math.PI
const near = (a, b, e) => Math.abs(a - b) <= e
// All triangles that are drawn close by.
const triangles = (names) =>
  names.flatMap((name) => {
    const pen = draw(name)
    return [pen.stone, pen.glass].flatMap(({ pos, levels }) =>
      levels.flatMap((level, q) => {
        if (level === FAR) return []
        const p = [0, 1, 2, 3].map((i) => [...pos.subarray(q * 12 + i * 3, q * 12 + i * 3 + 3)])
        return [[p[0], p[1], p[2]], [p[0], p[2], p[3]]]
      }),
    )
  })
// How far a level look from a to b gets before something stands in the way.
function look(list, a, b, y) {
  const d = [b.x - a.x, 0, b.z - a.z],
    l = Math.hypot(d[0], d[2])
  let best = Infinity
  for (const [p, q, r] of list) {
    if (Math.max(p[1], q[1], r[1]) < y || Math.min(p[1], q[1], r[1]) > y) continue
    const u = q.map((v, i) => v - p[i]),
      v = r.map((w, i) => w - p[i])
    const h = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]],
      det = u[0] * h[0] + u[1] * h[1] + u[2] * h[2]
    if (Math.abs(det) < 1e-9) continue
    const s = [a.x - p[0], y - p[1], a.z - p[2]],
      m = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det
    if (m < -1e-6 || m > 1 + 1e-6) continue
    const k = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]],
      n = (d[0] * k[0] + d[1] * k[1] + d[2] * k[2]) / det
    if (n < -1e-6 || m + n > 1 + 1e-6) continue
    const t = (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]) / det
    if (t > 0) best = Math.min(best, t * l)
  }
  return best
}
// The distance from the middle of a round corner to what one sees first from outside.
const reach = (list, o, a, y) => {
  const [x, z] = [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)]
  return 12 - look(list, { x: o.x + x * 12, z: o.z + z * 12 }, o, y)
}
// And to the wall of the map in the same direction.
function mapped(b, o, a) {
  const [x, z] = [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)]
  let far = 0
  for (const [i, p] of b.pts.entries()) {
    const q = b.pts[(i + 1) % b.pts.length],
      [ux, uz] = [q.x - p.x, q.z - p.z],
      det = ux * z - uz * x
    if (Math.abs(det) < 1e-9) continue
    const t = (ux * (p.z - o.z) - uz * (p.x - o.x)) / det,
      m = (x * (p.z - o.z) - z * (p.x - o.x)) / det
    if (t > 0 && t < 11 && m >= 0 && m <= 1) far = Math.max(far, t)
  }
  return far
}
const step = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by)

test('Takes the walls to the avenue, both round corners and the sides of the gap', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => b.id + '/' + k).sort(), [h40 + '/10', ...[4, 5, 6, 7, 8, 9].map((k) => h40 + '/' + k), ...[0, 5, 6, 7, 8, 9].map((k) => h42 + '/' + k), ...[0, 1, 3, 4, 5, 6, 7].map((k) => pavilion + '/' + k)].sort())
  reset()
  accept(stretch)
  assert.ok(isTaken(block(h40), 7) && isTaken(block(h42), 7) && isTaken(block(pavilion), 6))
  assert.ok(!isTaken(block(pavilion), 2), 'The back of the pavilion keeps its old look')
  reset()
})
test('The round corner of number 40 hides the short walls of the map at every height', () => {
  const list = triangles(['Mashtots 40, round corner'])
  for (const a of step(-47, 38, 2.5))
    for (const y of step(0.15, 16.9, 0.45)) {
      const r = reach(list, middle40, a, y)
      assert.ok(r > mapped(block(h40), middle40, a) - 0.35 && r > 7, 'At ' + a + ' degrees and ' + y.toFixed(1) + ' m one looks as deep as ' + r.toFixed(2))
    }
})
test('Number 40 is round: shops and balcony 1.75 m before the upper wall', () => {
  const list = triangles(['Mashtots 40, round corner'])
  for (const a of step(-45, 35, 5)) {
    const at = (y) => reach(list, middle40, a, y)
    assert.ok(near(at(3.95), 8.98, 0.12), 'The wall over the shops')
    assert.ok(near(at(7), 9.32, 0.03), 'The balcony')
    assert.ok(near(at(10.4), 9.42, 0.03), 'The ledge of the terrace')
    assert.ok(near(at(13.6), 7.25, 0.03), 'The wall between the upper windows')
    assert.ok(near(at(17.1), 7.52, 0.03), 'The roof edge')
  }
  // Six columns stand before the loggia, and one looks in between them.
  const deep = step(-50, 40, 0.5).map((a) => reach(list, middle40, a, 8.6) > 8.7)
  assert.equal(deep.filter((v, i) => v && !deep[i - 1]).length, 6)
  assert.ok(deep.filter((v) => !v).length > 110)
})
test('The windows of the round corner stand where the picture has them', () => {
  const all = panes('Mashtots 40, round corner').map((q) => ({ ...q, a: bearing(middle40, q) }))
  const floor = (lo, hi) => all.filter((q) => q.y > lo && q.y < hi).sort((p, q) => p.a - q.a)
  const seen = [
    [4.5, 5.5, 5, [-42.6, -23.9, -5.9], 1.43],
    [7.2, 8.6, 5, [-43.3, -23, -9.1], null],
    [10.6, 11.5, 5, [-42.5, -24.8, -7], null],
    [14, 15, 5, [-42.7, -24.4, -6.3], null],
  ]
  for (const [lo, hi, count, bearings, w] of seen) {
    const list = floor(lo, hi)
    assert.equal(list.length, count)
    for (const [i, a] of bearings.entries()) assert.ok(near(list[i].a, a, 1.6), 'A window at ' + list[i].a.toFixed(1) + ' instead of ' + a)
    if (w) for (const q of list) assert.ok(near(q.w, w, 0.02))
  }
  for (const q of floor(14, 15)) assert.ok(near(q.y + q.h, 15.83, 0.1), 'The top windows end at one height')
})
test('The straight part starts with a step of rough blocks and one window on each floor', () => {
  const w = wall(h40, 10),
    list = triangles(['Mashtots 40, rough stone'])
  const depth = (x, y) => 3 - look(list, w.at(x, 3), w.at(x, -1), y)
  for (const y of step(4.3, 16.3, 0.8)) for (const x of [0.5, 3.6]) assert.ok(near(depth(x, y), 0.46, 0.09), 'The step at x ' + x + ', y ' + y.toFixed(1))
  for (const x of [8.2, 9.2]) assert.ok(near(depth(x, 7.4), 0.05, 0.1))
  const inWall = (q) => ({ ...q, u: (q.x - w.X) * w.cos + (q.z - w.Z) * w.sin })
  const all = panes('Mashtots 40, rough stone').map(inWall)
  const column = all.filter((q) => q.u < 4.3 && q.y > 4).sort((p, q) => p.y - q.y)
  assert.deepEqual(column.map((q) => [q.u.toFixed(1), q.y.toFixed(2)]), [['2.1', '4.65'], ['2.1', '8.15'], ['2.1', '11.55']])
  // The first two columns behind the step
  for (const x of [5.05, 6.83]) assert.ok(all.some((q) => near(q.u, x, 0.12) && near(q.y, 8.05, 0.1)), 'No window at x ' + x)
})
test('The round corner of 42A hides the walls of the map', () => {
  const list = triangles(['Mashtots 42A, round corner'])
  for (const a of step(-134, -52, 2.5))
    for (const y of step(0.15, 16.9, 0.45)) {
      const r = reach(list, middle42, a, y)
      assert.ok(r > 5.2, 'At ' + a + ' degrees and ' + y.toFixed(1) + ' m one looks as deep as ' + r.toFixed(2))
    }
  // The wall runs on along the avenue and meets the round part, without a slit.
  const w = wall(h42, 5),
    both = triangles(['Mashtots 42A, round corner', 'Mashtots 42A, avenue', 'Mashtots 42A, lane'])
  for (const x of step(18, 23.2, 0.1)) for (const y of [1, 4, 9, 12.4, 16]) assert.ok(look(both, w.at(x, 3), w.at(x, -2), y) < 3.4, 'Open at x ' + x.toFixed(1) + ', y ' + y)
  const lane = wall(h42, 0)
  for (const x of step(0.3, 6.4, 0.1)) for (const y of [1, 3.3, 9, 12.4, 16]) assert.ok(look(both, lane.at(x, 3), lane.at(x, -2), y) < 5, 'Open at x ' + x.toFixed(1) + ' of the lane, y ' + y)
})
test('42A has four tall columns, four short ones and a heavy cornice', () => {
  const list = triangles(['Mashtots 42A, round corner'])
  const columns = (y, r) => {
    const hit = step(-131, -54, 0.5).map((a) => reach(list, middle42, a, y) > r)
    return hit.filter((v, i) => v && !hit[i - 1]).length
  }
  for (const y of [8.4, 10.6]) assert.equal(columns(y, 6.9), 4)
  assert.equal(columns(14.6, 6.8), 4)
  for (const a of step(-130, -56, 6)) {
    assert.ok(near(reach(list, middle42, a, 17), 7.74, 0.03), 'The cornice')
    assert.ok(near(reach(list, middle42, a, 13.3), 7.24, 0.03), 'The belt under the top floor')
    assert.ok(near(reach(list, middle42, a, 12.5), 7, 0.03), 'The beam')
  }
})
test('Shows the names that can be read in the picture or stand on the map', () => {
  assert.deepEqual(texts('Mashtots 40, round corner'), ['ԱՎԻԱՏՈՄՍԵՐ', 'MARATUK\nTours & Travel', 'airarabia.com', 'ՓՈՒՉԻԿՆԵՐ'])
  const rough = texts('Mashtots 40, rough stone')
  for (const name of ['RG', 'PHARMACY', 'ОПТИКА\nOPTICS', '40', 'Yerevan Dental Clinic']) assert.ok(rough.includes(name), name)
  assert.deepEqual(texts('Mashtots 40, right half'), ['Pepela', 'Lavoo'])
  assert.equal(rough.filter((t) => t.length === 1).join(''), 'ԴԵՂԱՏՈՒՆ', 'The letters below each other')
  assert.deepEqual([...new Set(texts('Mashtots 42A, round corner'))], ['ԲՈԴԻ', 'ՇՈՓ', 'THE', 'BODY', 'SHOP'])
  assert.deepEqual([...new Set(texts('Mashtots 42A, avenue'))], ['Nalbandyan', '42Ա', 'snapp mobile'])
  assert.deepEqual([...new Set(texts('KFC'))], ['KFC'])
  // Read from left to right, so against the compass. The last word ends before the mast.
  const order = ['ԲՈԴԻ', 'ՇՈՓ', 'THE', 'BODY', 'SHOP'].map((text) => lettering('Mashtots 42A, round corner', middle42, text))
  for (let i = 1; i < order.length; i++) assert.ok(order[i].l < order[i - 1].r, 'The words stand in the wrong order')
  assert.ok(order[4].r > -123)
})
test('The boards over the round shops hang where the picture has them', () => {
  // Bearings of the left and right end, worked out from the picture
  for (const [text, l, r] of [['MARATUK\nTours & Travel', 8.4, -11.3], ['airarabia.com', -15.2, -29], ['ՓՈՒՉԻԿՆԵՐ', -32.3, -39]]) {
    const board = lettering('Mashtots 40, round corner', middle40, text)
    assert.ok(near(board.l, l, 3.5) && near(board.r, r, 3.5), text + ' hangs from ' + board.l.toFixed(1) + ' to ' + board.r.toFixed(1))
  }
})
test('The low fence, the lamps and the thin tree stand before the round corner, not before the pharmacy', () => {
  const w = wall(h40, 10)
  const x = (name) => stretch.solids.filter((q) => q.living === name && Math.hypot(q.x - w.X, q.z - w.Z) < 12).map((q) => (q.x - w.X) * w.cos + (q.z - w.Z) * w.sin).sort((a, b) => a - b)
  assert.ok(near(x('boards')[0], -3.5, 0.5))
  const lamps = x('small lamp')
  assert.ok(lamps.length === 2 && near(lamps[0], -6.6, 0.5) && near(lamps[1], -0.4, 0.3), 'Lamps at ' + lamps)
  assert.ok(near(x('tree')[0], -2, 0.3))
})
test('Most panes are dark like in the picture, without curtains', () => {
  for (const name of ['Mashtots 40, round corner', 'Mashtots 40, rough stone', 'Mashtots 42A, round corner', 'Mashtots 42A, avenue', 'Mashtots 42A, lane']) {
    const { kind, count } = draw(name).glass
    // The numbers from 30 on are homes, the part behind the point chooses the curtain, see materials.js.
    const homes = Array.from({ length: count / 4 }, (_, i) => kind[i * 16 + 3]).filter((c) => Math.floor(c) % 32 >= 30)
    const dark = homes.filter((c) => ((c % 1) * 3.7) % 1 > 0.86)
    assert.ok(homes.length > 8 && dark.length > homes.length * 0.9, name + ': ' + dark.length + ' of ' + homes.length)
  }
})
test('Rough blocks bulge out of the whole straight wall, up to the roof', () => {
  const w = wall(h40, 10),
    names = ['Mashtots 40, rough stone', 'Mashtots 40, right half'],
    list = triangles(names),
    holes = names.flatMap((name) => panes(name)).map((q) => ({ ...q, u: (q.x - w.X) * w.cos + (q.z - w.Z) * w.sin }))
  let [stone, rough] = [0, 0]
  for (const x of step(4.7, 26, 0.37))
    for (const y of step(4.1, 16.7, 0.31)) {
      if (holes.some((q) => near(x, q.u, q.w / 2 + 0.1) && y > q.y - 0.2 && y < q.y + q.h + 0.1)) continue
      stone++
      if (3 - look(list, w.at(x, 3), w.at(x, -1), y) > 0.04) rough++
    }
  // The rest are joints and the plain strips over and under the balconies.
  assert.ok(stone > 1200 && rough > stone * 0.68, rough + ' of ' + stone)
})
test('The KFC hides the old pavilion with its pointed roof', () => {
  const list = triangles(['KFC']),
    b = block(pavilion)
  for (const k of [0, 1, 3, 4, 5, 6, 7]) {
    const w = wall(pavilion, k)
    for (const x of step(0.15, w.length - 0.1, 0.5))
      for (const y of [0.2, 0.9, 1.5, 3, 4.05, 4.6, 5.2, 5.5]) assert.ok(look(list, w.at(x, 4), w.at(x, -0.3), y) < 4.3, 'Wall ' + k + ' is open at x ' + x.toFixed(1) + ', y ' + y)
  }
  // The dark board hides the edge of the old roof at 4.1 m, which is pale.
  for (const k of [1, 3]) {
    const w = wall(pavilion, k)
    for (const x of step(0.3, w.length - 0.3, 0.7)) for (const y of [4.05, 4.12, 4.19]) assert.ok(3 - look(list, w.at(x, 3), w.at(x, -1), y) > 0.12, 'The old roof shows on wall ' + k + ' at x ' + x.toFixed(1))
  }
  // The deck lies over the old ridge, which ends 5.52 m above the ground.
  const { pos, count } = draw('KFC').stone,
    ground = wall(pavilion, 1).Y
  const deck = []
  for (let q = 0; q < count / 4; q++) {
    const p = [0, 1, 2, 3].map((i) => [...pos.subarray(q * 12 + i * 3, q * 12 + i * 3 + 3)])
    if (p.every(([, y]) => near(y - ground, 5.56, 0.005))) deck.push(p)
  }
  const area = (list) => Math.abs(list.reduce((n, [x, , z], i) => n + x * list[(i + 1) % list.length][2] - list[(i + 1) % list.length][0] * z, 0)) / 2
  const whole = area(b.pts.map((p) => [p.x, 0, p.z]))
  assert.ok(near(deck.reduce((n, p) => n + area(p), 0), whole, 0.5), 'The deck does not cover the pavilion')
  let top = 0
  for (let i = 0; i < count; i++) top = Math.max(top, pos[i * 3 + 1] - ground)
  assert.ok(near(top, 5.88, 0.02))
})
test('Nothing stands on the road or inside a house', () => {
  for (const q of stretch.solids) {
    assert.ok(!net.solid(q.x, q.z), q.living + ' stands in a house')
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
      }
  }
})
test('One can walk to every door, between the KFC and number 40, and through the lane', () => {
  const size = 0.4,
    left = -6262,
    top = 3000,
    seen = new Set(),
    at = (i, j) => ({ x: left + i * size, z: top + j * size })
  const cell = (x, z) => [Math.round((x - left) / size), Math.round((z - top) / size)]
  const queue = [cell(-6229, 3043)]
  assert.ok(free(at(...queue[0])))
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 1000 + j
    if (i < 0 || j < 0 || i > 190 || j > 190 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = (x, z) => { const [i, j] = cell(x, z); return [-1, 0, 1].some((u) => [-1, 0, 1].some((v) => seen.has((i + u) * 1000 + j + v))) }
  assert.equal(stretch.doors.length, 11)
  for (const p of stretch.doors) assert.ok(reached(p.x, p.z), p.name + ' cannot be reached')
  // Three metres stay free between the pavilion and the houses beside it.
  const yard = wall(pavilion, 1),
    lane = wall(pavilion, 3)
  for (const x of step(1, 14.5, 0.5)) for (const z of [0.7, 1.7, 2.7]) assert.ok(free(yard.at(x, z)), 'Blocked beside the KFC at x ' + x + ', z ' + z)
  for (const x of step(1, 16.5, 0.5)) for (const z of [0.7, 1.7, 2.7]) assert.ok(free(lane.at(x, z)), 'The lane is blocked at x ' + x + ', z ' + z)
  // And nobody walks through the new round corners or up onto the terrace.
  for (const a of step(-46, 36, 4)) assert.ok(!free({ x: middle40.x + Math.sin((a * Math.PI) / 180) * 9, z: middle40.z - Math.cos((a * Math.PI) / 180) * 9 }))
  for (const a of step(-134, -52, 4)) assert.ok(!free({ x: middle42.x + Math.sin((a * Math.PI) / 180) * 7, z: middle42.z - Math.cos((a * Math.PI) / 180) * 7 }))
})
test('Stays cheap', () => {
  const sum = { near: 0, far: 0 }
  for (const { place } of stretch.pieces) {
    const { near: a, far: b } = draw(place.name).triangles
    assert.ok(a <= 12000 && b <= 2500, place.name + ' has ' + a + ' and ' + b + ' triangles')
    sum.near += a
    sum.far += b
  }
  // Of these about 11,000 are the rough blocks of number 40.
  assert.ok(sum.near <= 41000 && sum.far <= 7000, sum.near + ' and ' + sum.far + ' triangles')
})
