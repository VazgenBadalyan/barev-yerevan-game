// Mashtots 36, the corner with Pushkin Street, and Pushkin 35. The general rules for all
// stretches are in livingStreets.test.js, here is what matters at this place: the sizes
// measured in the picture, and that nothing of the old house shows behind the new one.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { ALWAYS, FAR, Pen } from '../src/living/pen.js'
import { Spot } from '../src/living/kit.js'
import { accept, furnish, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/mashtotshouse36.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('mashtotshouse36', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const house = 218703436,
  next = 82550815
const wall = (id, k) => newKit(net, new Pen(true)).wall(id, k)
const old = { pushkin: wall(house, 3), corner: wall(house, 4), avenue: wall(house, 5), next: wall(next, 2) }
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)

// Everything drawn, with the new fronts and the words on them
const fronts = [],
  pens = [],
  words = []
const write = Spot.prototype.words
Spot.prototype.words = function (points, o) {
  words.push({ ...o, points: points.map(([x, y, z]) => ({ ...this.at(x, z), y: y + this.Y })) })
  return write.call(this, points, o)
}
for (const { place } of stretch.pieces) {
  const kit = newKit(net, new Pen()),
    line = kit.line
  kit.line = (...ask) => {
    const w = line.apply(kit, ask)
    fronts.push(w)
    return w
  }
  run(street, place, kit)
  pens.push(kit.pen)
}
Spot.prototype.words = write

// The two long sides start at the new, narrow corner. s runs away from it.
const chamfer = fronts.find((w) => w.length > 2 && w.length < 3 && w.panels.length)
const sides = {
  pushkin: { from: chamfer.at(0), to: old.next.at(0) },
  avenue: { from: chamfer.at(chamfer.length), to: old.avenue.at(old.avenue.length) },
}
for (const q of Object.values(sides)) {
  q.length = Math.hypot(q.to.x - q.from.x, q.to.z - q.from.z)
  q.d = [(q.to.x - q.from.x) / q.length, (q.to.z - q.from.z) / q.length]
}
const along = (side, p) => (p.x - side.from.x) * side.d[0] + (p.z - side.from.z) * side.d[1]
const off = (side, p) => Math.abs((p.x - side.from.x) * side.d[1] - (p.z - side.from.z) * side.d[0])
// The fronts with walls of their own, and the openings in them as [s, s, low, high]
const walls = fronts.filter((w) => w.panels.length && w !== chamfer)
const sideOf = (w) => Object.entries(sides).find(([, q]) => off(q, w.at(0)) < 0.5 && off(q, w.at(w.length)) < 0.5)?.[0]
const openings = (name) =>
  walls
    .filter((w) => sideOf(w) === name)
    .flatMap((w) => w.holes.map((h) => { const [a, b] = [h.l, h.r].map((x) => along(sides[name], w.at(x))).sort((p, q) => p - q); return { a, b, lo: h.lo, hi: h.hi } }))
    .sort((p, q) => p.a - q.a)

test('Takes the corner, both sides and the front of number 35, and gives them back', () => {
  assert.deepEqual([...stretch.walls.keys()].map((k) => k.replace(/,.*\//, '/')).sort(), ['218703436/3', '218703436/4', '218703436/5', '82550815/2'])
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  for (const k of [3, 4, 5]) assert.ok(isTaken(block(house), k))
  for (const k of [0, 1, 2, 6]) assert.ok(!isTaken(block(house), k))
  assert.ok(isTaken(block(next), 2) && !isTaken(block(next), 0))
  reset()
  assert.ok(!isTaken(block(house), 4), 'Without living streets the old corner must come back')
})
test('The old trees and benches go, the lamps stay', () => {
  reset()
  accept(stretch)
  for (const side of [old.pushkin, old.next, old.avenue])
    for (let x = 2; x < side.length - 1; x += 3)
      for (const z of [3, 5.5, 7.5]) {
        const p = side.at(x, z),
          tile = [Math.floor(p.x / 144), Math.floor(p.z / 144)]
        const old = [p.x, p.z],
          wood = [old],
          poles = [{ x: p.x, z: p.z }]
        furnish(...tile, wood, [], poles)
        // The new ones of the house come instead.
        assert.ok(!wood.includes(old), 'An old tree may stand at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
        assert.equal(poles.length, 1)
      }
  reset()
})
test('The flattened corner is as narrow as in the picture and the walls run on to it', () => {
  // 2.8 m in life, times 0.885, because the house is 13.8 m high here and 15.6 m there
  assert.ok(Math.abs(chamfer.length - 2.49) < 0.06, 'The corner is ' + chamfer.length.toFixed(2) + ' m wide')
  for (const [name, end] of [['pushkin', 55.2], ['avenue', 29.87]]) {
    const parts = walls.filter((w) => sideOf(w) === name).map((w) => [along(sides[name], w.at(0)), along(sides[name], w.at(w.length))].sort((a, b) => a - b))
    parts.sort((p, q) => p[0] - q[0])
    assert.ok(Math.abs(parts[0][0]) < 0.02, 'A gap at the corner towards ' + name)
    for (let i = 1; i < parts.length; i++) assert.ok(Math.abs(parts[i][0] - parts[i - 1][1]) < 0.02, name + ' has a gap at ' + parts[i][0].toFixed(2))
    assert.ok(Math.abs(parts.at(-1)[1] - end) < 0.06)
    assert.ok(Math.abs(sides[name].length - end) < 0.2, 'The wall ends ' + (sides[name].length - end).toFixed(2) + ' m from the end on the map')
  }
})
const light = (w, y) => {
  const { tone } = w.panels.find((q) => q.lo <= y && q.hi > y && q.r - q.l > 0.3 && !q.out)
  return ((tone >> 16) & 255) + ((tone >> 8) & 255) + (tone & 255)
}
test('Every new front is closed from the ground to the roof, rose above brown stone', () => {
  for (const w of [...walls, chamfer]) {
    assert.equal(w.height, 13.8)
    const parts = [...w.panels, ...w.holes]
    for (let x = 0.06; x < w.length; x += 0.2) for (let y = 0.06; y < 13.8; y += 0.2) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
    assert.ok(light(w, 11) > light(w, 8) * 1.3, 'The top floor must be lighter than the stone')
  }
  // In the picture the avenue lies in the sun, Pushkin and the corner in the shade.
  const [sun, shade] = ['avenue', 'pushkin'].map((name) => light(walls.find((w) => sideOf(w) === name), 8))
  assert.ok(sun > shade * 1.2 && light(chamfer, 8) === shade, 'Avenue ' + sun + ', Pushkin ' + shade)
})
test('Windows and doors sit where they do in the picture', () => {
  // [s, s, lower, upper edge] measured there, in metres of the game
  const measured = {
    pushkin: [
      [3.08, 4.06, 11.48, 12.68], [4.77, 5.81, 10.7, 12.6], [6.92, 8.71, 10.7, 12.54], [13.25, 14.15, 11.62, 12.59], [15.58, 16.35, 10.7, 12.56], // top floor
      [3.11, 4.08, 8.03, 9.41], [4.99, 5.65, 8.13, 9.35], [7.13, 8.46, 6.9, 9.16], [13.56, 14.48, 7.36, 9.39], [15.6, 16.47, 7.67, 9.35],
      [3.11, 4.03, 4.9, 6.3], [4.96, 5.94, 4.9, 6.3],
      [0.43, 1.5, 2.31, 3.03], [3.47, 5.54, 0.58, 3.3], [13.7, 14.5, 0.96, 3.27],
      [18.77, 19.93, 11.29, 12.7], [23.03, 24.11, 11.33, 12.6], [18.64, 19.76, 7.47, 9.39], [22.49, 23.84, 5.21, 6.27], [20.08, 21.88, 0.9, 3.1], [22.88, 24.02, 0.9, 3.1], // 35
    ],
    avenue: [
      [0.67, 2.2, 11.36, 12.67], [0.66, 2.15, 7.95, 9.56], [0.3, 2.4, 0.74, 2.97],
      [4.15, 5.5, 11.35, 12.72], [4.15, 5.5, 8.57, 9.51], [4.15, 5.5, 5.86, 8.04], [4.15, 5.5, 3.15, 5.22], [4.1, 5.35, 0, 2.16], // stairs
      [7.35, 8.55, 11.44, 12.68], [9.75, 10.5, 10.7, 12.6], [13.15, 14.0, 10.7, 12.6], [14.9, 15.95, 11.5, 12.64],
      [7.1, 8.23, 7.9, 9.36], [9.27, 10.5, 6.95, 9.2], [15.3, 16.1, 7.95, 9.38], [7.14, 8.34, 4.75, 6.21], [13.26, 13.94, 4, 6.3], [15.1, 16.1, 4.86, 6.2],
    ],
  }
  for (const [name, list] of Object.entries(measured)) {
    const holes = openings(name)
    for (const q of list) {
      const ok = holes.some((h) => Math.abs(h.a - q[0]) < 0.31 && Math.abs(h.b - q[1]) < 0.31 && Math.abs(h.lo - q[2]) < 0.2 && Math.abs(h.hi - q[3]) < 0.2)
      assert.ok(ok, name + ': nothing like ' + q.join(' ') + ', but ' + holes.filter((h) => h.a < q[1] && h.b > q[0]).map((h) => [h.a, h.b, h.lo, h.hi].map((v) => v.toFixed(2)).join(' ')).join(' | '))
    }
  }
})
test('One door above the other in the corner, and the right number of windows on each floor', () => {
  const doors = chamfer.holes.filter((h) => h.lo > 3)
  assert.equal(doors.length, 3)
  for (const h of doors) assert.ok(Math.abs((h.l + h.r) / 2 - 1.2) < 0.06 && h.hi - h.lo > 1.9)
  const count = (name, from, to, y) => openings(name).filter((h) => h.a >= from && h.b <= to && h.lo < y && h.hi > y).length
  assert.deepEqual([12, 8.8, 5.9].map((y) => count('avenue', 0, 2.95, y)), [1, 1, 1])
  assert.deepEqual([12, 8.8, 5.9].map((y) => count('avenue', 7.05, 16.95, y)), [4, 4, 4])
  // No window beside the corner on Pushkin, only air conditioners
  assert.deepEqual([12, 8.8, 5.9].map((y) => count('pushkin', 0, 1.95, y)), [0, 0, 0])
  assert.equal(count('pushkin', 1.95, 16.9, 12), 6)
  assert.equal(count('pushkin', 1.95, 16.9, 8.8), 5)
})
test('Openings do not overlap and stay clear of the next front', () => {
  for (const w of [...walls, chamfer])
    for (const [i, a] of w.holes.entries()) {
      assert.ok(a.l > 0.02 && a.r < w.length - 0.02, 'An opening reaches over the end of its wall at ' + a.l.toFixed(2))
      for (const b of w.holes.slice(0, i)) assert.ok(a.l >= b.r || a.r <= b.l || a.lo >= b.hi || a.hi <= b.lo, 'Two openings overlap at y ' + a.lo)
    }
})

// ---- What a passer-by sees ----
// The first new face on the way from one point to another, as a part of that way
const faces = pens.flatMap(({ stone, glass }) =>
  [stone, glass].flatMap((sheet) =>
    sheet.levels.flatMap((level, i) => {
      if (level !== ALWAYS && level !== FAR) return []
      const p = [0, 1, 2, 3].map((j) => [...sheet.pos.subarray((i * 4 + j) * 3, (i * 4 + j) * 3 + 3)])
      return [[p[0], p[1], p[2]], [p[0], p[2], p[3]]]
    }),
  ),
)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function hidden(eye, point) {
  const ray = sub(point, eye)
  return faces.some(([a, b, c]) => {
    const u = sub(b, a),
      v = sub(c, a),
      p = cross(ray, v),
      det = dot(u, p)
    if (Math.abs(det) < 1e-9) return false
    const t = sub(eye, a),
      m = dot(t, p) / det
    if (m < -1e-4 || m > 1.0001) return false
    const q = cross(t, u),
      n = dot(ray, q) / det
    if (n < -1e-4 || m + n > 1.0001) return false
    const k = dot(v, q) / det
    return k > 0 && k < 1.002
  })
}
const eyes = [[-6323, 1.7, 3118.6], [-6345, 1.7, 3155], [-6300, 1.7, 3150], [-6312, 1.7, 3148], [-6323, 1.7, 3143]]
const sees = (w, eye) => { const p = w.at(0); return (eye[0] - p.x) * -w.sin + (eye[2] - p.z) * w.cos > 1 }
test('No gap in the new fronts lets the wall behind them show, not at the ends and not at the corner', () => {
  // The city leaves the old walls out. A plain sheet 0.7 m behind them closes the house.
  for (const w of Object.values(old))
    for (const eye of eyes.filter((e) => sees(w, e)))
      for (let x = 0.15; x < w.length; x += 1.7) for (const y of [0.3, 2.4, 6.6, 10.2, 13.6]) assert.ok(hidden(eye, [w.at(x, -0.69).x, y, w.at(x, -0.69).z]), 'One looks through at x ' + x.toFixed(1) + ', y ' + y)
})
test('Pale blocks and dark laths cover the end of the old roof, tin the extra storey of 35', () => {
  // The gable of the old roof stands on the wall to Pushkin: 0.74 m high at the corner,
  // 2.11 m at the ridge. Heights over the eaves, x from the right end of the wall.
  const l = old.pushkin.length
  for (const eye of eyes.slice(0, 1).concat(eyes.slice(2, 4)))
    for (let q = 0.3; q < l - 0.4; q += 0.9) {
      const top = q < 5.6 ? 0.74 + (q / 5.6) * 1.37 : 2.11 * (1 - (q - 5.6) / (l - 5.6)),
        p = old.pushkin.at(l - q)
      for (const k of [0.45, 0.95]) assert.ok(hidden(eye, [p.x, 13.8 + top * k, p.z]), 'The old gable shows ' + q.toFixed(1) + ' m from the corner, seen from ' + eye)
    }
  // It stands 1.26 m behind the wall and ends 2.93 m above it.
  for (let x = 1.6; x < 38.5; x += 2.3)
    for (const y of [14.2, 15.4, 16.6]) {
      const p = old.next.at(x, -1.26)
      for (const eye of [eyes[2], [-6284, 1.7, 3166]]) assert.ok(hidden(eye, [p.x, y, p.z]), 'The storey on the roof shows at x ' + x.toFixed(1) + ', y ' + y)
    }
})
test('The parapet of the terrace stands free above the red tiles', () => {
  const at = (s, out) => { const p = chamfer.at(0); return [p.x + sides.pushkin.d[0] * s + sides.pushkin.d[1] * out, p.z + sides.pushkin.d[1] * s - sides.pushkin.d[0] * out] }
  for (let s = 9.6; s < 17; s += 0.7) for (const y of [13.7, 14, 14.3]) {
    const [a, b] = [at(s, 0.5), at(s, 0.1)]
    assert.ok(!hidden(eyes[0], [a[0], y, a[1]]), 'Something hangs before the parapet at s ' + s.toFixed(1) + ', y ' + y)
    assert.ok(hidden(eyes[0], [b[0], y, b[1]]), 'No parapet at s ' + s.toFixed(1) + ', y ' + y)
  }
})
test('The belts of number 34 do not reach into the new wall', () => {
  // They stick out 0.06 m and run on for 0.35 m past the joint.
  for (const y of [0.8, 4.7, 7.6]) {
    const p = old.avenue.at(old.avenue.length - 0.2, 0.09)
    assert.ok(hidden(eyes[1], [p.x, y, p.z]), 'A belt shows at y ' + y)
  }
})
test('Bin and cabinets have the size they have in the picture', () => {
  const size = (name) => stretch.solids.find((q) => q.living === name)
  assert.ok(size('bin').top < size('bench').top, 'The bin is lower than the back of the bench')
  assert.ok(size('bin').w * 2 < 0.6 && size('cabinet').top > 1.7)
})

test('The signs say what the picture and the map say', () => {
  // Raised letters are written in several layers.
  const said = [...new Set(words.map((q) => q.text.replace('\n', ' ')))].sort()
  assert.deepEqual(said, ['35', '36', 'Abu Hagop', 'Bake', 'PHARMACY', 'Pitstop Burger', 'RenAlex', 'Rien-à-Porter', 'ԲԱՆԿՈՄԱՏ', 'ԳԱՐԵՋԱՏՈՒՆ', 'ԳԵԴԵՈՆ ՌԻԽՏԵՐ', 'ԴԵՂԱՏՈՒՆ', 'ԽԱՆՈՒԹ', 'ԾԱՂԻԿՆԵՐ', 'Լիբերթի'].sort())
  const band = words.filter((q) => q.text === 'ԴԵՂԱՏՈՒՆ' && q.w > 1) // without the one on the cross
  assert.equal(band.length, 2)
  for (const q of band) {
    assert.ok(q.points[0].y > 3 && q.points[2].y < 3.55, 'The band of the pharmacy hangs at ' + q.points[0].y)
    assert.ok(q.points[2].y - q.points[0].y > 0.4)
  }
  // It passes in front of the wall that stands forward behind the pipe.
  const left = band.map((q) => q.points[0]).find((p) => off(sides.pushkin, p) < 1 && along(sides.pushkin, p) > 2)
  assert.ok(left && off(sides.pushkin, left) > 0.3)
})
test('The green cross and the lamp of the street glow at night', () => {
  let green = 0,
    warm = 0
  for (const { stone } of pens)
    for (let i = 0; i < stone.count; i += 4) {
      if (Math.floor(stone.kind[i] + 0.001) !== 5) continue
      const [r, g, b] = stone.color.subarray(i * 4, i * 4 + 3)
      if (g > 150 && r < 100) green++
      if (r > 240 && b < 215) warm++
    }
  assert.ok(green >= 12 && warm >= 1, green + ' green and ' + warm + ' warm lights')
})

// ---- On foot ----
test('Trees, posts and stalls stand clear of the road and of the house', () => {
  const offRoad = ({ x, z }) => Math.min(...net.near(x, z).map((e) => {
    const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
  }), Infinity)
  for (const q of stretch.solids) {
    if (q.living === 'steps') continue
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const [c, s] = [Math.cos(q.angle), Math.sin(q.angle)],
          p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
        // The new corner fills the space before the old one, so it touches it.
        if (!['corner', 'case', 'boards', 'cellar lid', 'glazed room'].includes(q.living)) assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into the house')
      }
  }
  assert.equal(stretch.solids.filter((q) => q.living === 'tree').length, 18)
})
test('Nobody walks through the new corner, everybody walks round it', () => {
  for (let x = 0; x < chamfer.length; x += 0.3) assert.ok(!free(chamfer.at(x, -0.05), 0.1), 'One can step into the new corner at ' + x.toFixed(1))
  for (let x = -0.4; x < chamfer.length + 0.4; x += 0.3) assert.ok(free(chamfer.at(x, 0.8)), 'Blocked in front of the corner at ' + x.toFixed(1))
})
test('Two metres stay free along both sides, and one can walk to every door', () => {
  for (const [name, w] of [['pushkin', old.pushkin], ['next', old.next], ['avenue', old.avenue]]) for (let x = 0.5; x < w.length - 0.4; x += 0.4) {
    let best = 0,
      now = 0
    for (let z = 0.4; z < 8; z += 0.1) {
      now = free(w.at(x, z), 0.05) ? now + 0.1 : 0
      best = Math.max(best, now)
    }
    assert.ok(best > 2, name + ' leaves only ' + best.toFixed(1) + ' m at x ' + x.toFixed(1))
  }
  const step = 0.35,
    start = chamfer.at(-1, 3.5),
    seen = new Set(),
    queue = [[0, 0]],
    at = (i, j) => ({ x: start.x + i * step, z: start.z + j * step })
  assert.ok(free(at(0, 0)), 'The corner itself is blocked')
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i + ',' + j
    if (Math.abs(i) > 170 || Math.abs(j) > 170 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = [...seen].map((key) => at(...key.split(',').map(Number)))
  assert.equal(stretch.doors.length, 9)
  // Pitstop has its door up the steps, beside the glazed room.
  assert.ok(openings('pushkin').some((q) => q.a > 27 && q.b < 28.9 && Math.abs(q.lo - 0.62) < 0.15 && q.hi > 2.7))
  for (const p of stretch.doors) assert.ok(reached.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.6), p.name + ' cannot be reached')
})
test('The front doors of the map keep their places', () => {
  // Stairs on the avenue 2.1 m and 20.1 m from the corner of the map, number 35 at 36.8 m
  const doors = [...openings('avenue'), ...openings('pushkin').map((q) => ({ ...q, pushkin: true }))].filter((q) => q.lo < 0.5 && q.hi > 1.9)
  for (const [w, x, side] of [[old.avenue, 2.12, 'avenue'], [old.avenue, 20.11, 'avenue'], [old.next, 36.76, 'pushkin']]) {
    const s = along(sides[side], w.at(x))
    assert.ok(doors.some((q) => !!q.pushkin === (side === 'pushkin') && q.a - 1.2 < s && q.b + 1.2 > s), 'No door near ' + s.toFixed(1) + ' on ' + side)
  }
})
