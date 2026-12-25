// Abovyan 9, the house of the Olympic Committee at the corner of Tumanyan. The general
// rules for all stretches are in livingStreets.test.js, here is what matters at this house.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, nameOf, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse9.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyanhouse9', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const wall = (k) => newKit(net, new Pen(true)).wall(532973771, k)
const [lane, abovyan, recess, tumanyan] = [0, 1, 2, 4].map(wall)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const placeOf = (part) => street.places.find((p) => p.part === part)

// Builds one place and keeps what it asked the kit for.
function build(part) {
  const kit = newKit(net, new Pen()),
    find = kit.find,
    asked = { window: [], sign: [], words: [], aircon: [] }
  let w
  kit.find = (...ask) => {
    w = find(...ask)
    for (const name in asked) {
      const draw = w[name]
      w[name] = (...a) => (asked[name].push(name === 'words' ? a[1] : a[0]), draw.apply(w, a))
    }
    return w
  }
  run(street, placeOf(part), kit)
  return { kit, w, ...asked }
}
// Every stone face of a place in metres along, above and before the wall "on".
function faces({ kit }, on) {
  const { pos, count, normal, color } = kit.pen.stone
  return Array.from({ length: count / 4 }, (_, i) => {
    const c = [0, 1, 2, 3].map((j) => {
      const [x, y, z] = pos.slice((i * 4 + j) * 3, (i * 4 + j) * 3 + 3),
        [dx, dz] = [x - on.X, z - on.Z]
      return [dx * on.cos + dz * on.sin, y - on.Y, -dx * on.sin + dz * on.cos]
    })
    const [l, lo, near] = [0, 1, 2].map((k) => Math.min(...c.map((p) => p[k]))),
      [r, hi, far] = [0, 1, 2].map((k) => Math.max(...c.map((p) => p[k])))
    return { l, r, lo, hi, near, far, way: normal.slice(i * 16, i * 16 + 3).join(), tone: color.slice(i * 16, i * 16 + 3).join(), level: kit.pen.stone.levels[i] }
  })
}

test('Takes the five walls towards the streets and the lane, not the back and not the tower', () => {
  assert.deepEqual([...stretch.walls.keys()].sort(), [0, 1, 2, 3, 4].map((k) => '532973771,1447,3005/' + k))
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  for (const k of [5, 6, 7]) assert.ok(!isTaken(block(532973771), k))
  for (const id of [532973770, 32804173, 31623414]) for (const k of block(id).pts.keys()) assert.ok(!isTaken(block(id), k))
  reset()
})
test('Every wall is closed from the ground to the roof', () => {
  const built = new Map()
  for (const { part } of street.places) {
    const { w } = build(part),
      id = nameOf(w.building) + '/' + w.number
    built.set(id, [...(built.get(id) ?? []), w])
  }
  for (const [id, list] of built) {
    const parts = list.flatMap((w) => [...w.panels, ...w.holes])
    for (let x = 0.05; x < list[0].length; x += 0.15)
      for (let y = 0.05; y < list[0].height; y += 0.15) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), id + ' is open at ' + x.toFixed(2) + ', ' + y.toFixed(2))
  }
})
test('Both balconies run round the corner at one height, high enough to walk under', () => {
  // Parapets as measured: their front is 0.8 to 1 m high and stands 1.15 m out.
  const out = 1.15,
    front = (list, edge) => list.filter((q) => q.far - q.near < 0.01 && Math.abs(q.near - out) < 0.01 && q.hi - q.lo > 0.8 && q.hi - q.lo < 1 && Math.abs(q.r - edge) < 0.01)
  const left = front(faces(build('shopEnd'), abovyan), 16.45),
    long = front(faces(build('porchEnd'), abovyan), abovyan.length + out),
    short = front(faces(build('recess'), recess), recess.length)
  assert.deepEqual([left.length, long.length, short.length], [1, 2, 2])
  for (const [i, top] of [6.1, 9.72].entries()) {
    const [a, b] = [long, short].map((list) => list.sort((p, q) => p.hi - q.hi)[i])
    assert.ok(Math.abs(a.hi - top) < 0.01 && Math.abs(a.hi - b.hi) < 0.001 && Math.abs(a.lo - b.lo) < 0.001)
    // The part before the recess starts at the same outer corner.
    assert.ok(Math.abs(b.l + out) < 0.02)
  }
  // The upper one is longer: it begins beside the tall panel, the lower one half way.
  assert.ok(left[0].hi > 9 && left[0].l < 4.1)
  const [low, high] = long
  assert.ok(low.l > 17 && low.l < 18 && Math.abs(high.l - 16.45) < 0.01)
  for (const [part, on] of [['shopEnd', abovyan], ['porchEnd', abovyan], ['recess', recess]])
    // The canopy of the shop ends at x 5.
    for (const q of faces(build(part), on)) if (q.far > 1.05 && q.hi > 2.5 && q.r > 5) assert.ok(q.lo > 4.3, part + ' hangs down to ' + q.lo.toFixed(2))
})
test('Eight columns of windows on Abovyan, and the wide ones at the corner', () => {
  const list = ['shopEnd', 'porchEnd'].flatMap((part) => build(part).window)
  const floor = (lo, hi) => list.filter((q) => q.y > lo && q.y < hi).map((q) => q.x)
  for (const xs of [floor(2, 3), floor(6, 7), floor(9, 10)]) {
    assert.equal(xs.length, 8)
    xs.sort((a, b) => a - b)
    for (let i = 1; i < 8; i++) assert.ok(xs[i] - xs[i - 1] > 2.6 && xs[i] - xs[i - 1] < 3.6)
  }
  const wide = (part) => build(part).w.holes.filter((q) => q.lo > 5 && q.hi - q.lo > 2)
  assert.equal(wide('porchEnd').length, 4)
  assert.ok(wide('porchEnd').every((q) => q.r - q.l > 3 && q.l > 29.5))
  assert.equal(wide('recess').length, 2)
})
test('The windows of the two lower floors lie in long frames of four, without bars', () => {
  for (const part of ['shopEnd', 'porchEnd']) {
    const b = build(part),
      list = faces(b, abovyan),
      // The moulding above and below a row: long, thin and close to the wall.
      lines = list.filter((q) => q.r - q.l > 10 && q.hi - q.lo > 0.05 && q.hi - q.lo < 0.065 && Math.abs(q.near - 0.04) < 0.002 && q.far - q.near < 0.002)
    assert.equal(lines.length, 4)
    for (const [lo, hi] of [[2, 3], [6, 7]]) {
      const row = b.window.filter((q) => q.y > lo && q.y < hi)
      assert.equal(row.length, 4)
      for (const q of row) {
        const across = lines.filter((p) => p.l < q.x - q.w / 2 && p.r > q.x + q.w / 2)
        assert.ok(across.some((p) => p.hi <= q.y && p.hi > q.y - 0.3) && across.some((p) => p.lo >= q.y + q.h && p.lo < q.y + q.h + 0.3), part + ' has no frame around the window at ' + q.x)
        // Nothing thin and dark stands before the glass.
        assert.ok(!list.some((p) => p.r - p.l < 0.03 && p.hi - p.lo > 1 && Math.abs((p.l + p.r) / 2 - q.x) < q.w / 2 - 0.05 && p.lo >= q.y - 0.01 && p.hi <= q.y + q.h + 0.01), part)
      }
    }
    // Below each window a plate that is wider than the window, and under it a cellar window.
    const plates = list.filter((q) => q.r - q.l > 1.8 && q.r - q.l < 1.9 && q.far - q.near < 0.002 && q.hi < 2.3)
    const middles = (l) => l.map((q) => +((q.l + q.r) / 2).toFixed(2)).sort((p, q) => p - q)
    const cellar = b.w.holes.filter((q) => q.hi < 1.1)
    assert.deepEqual(middles(plates), b.window.filter((q) => q.y < 3).map((q) => +q.x.toFixed(2)))
    assert.deepEqual(middles(cellar), middles(plates))
    assert.ok(Math.max(...cellar.map((q) => q.hi)) < Math.min(...plates.map((q) => q.lo)))
  }
})
test('Each window to the lane has a frame of its own, below the glass too', () => {
  const b = build('lane'),
    list = faces(b, lane)
  assert.equal(b.window.length, 14)
  for (const q of b.window) for (const y of [q.y - 0.15, q.y + q.h]) assert.ok(list.some((p) => Math.abs(p.lo - y) < 0.01 && Math.abs(p.hi - y - 0.15) < 0.01 && p.l < q.x - q.w / 2 - 0.1 && p.r > q.x + q.w / 2 + 0.1 && p.far > 0.04), q.x + ', ' + y)
})
test('Air conditioners hang beside the windows, not before them', () => {
  let count = 0
  for (const part of ['shopEnd', 'porchEnd', 'lane']) {
    const b = build(part)
    for (const { x, y } of b.aircon) {
      count++
      // The two on the pavement stand before the cellar windows, as in the picture.
      if (y > 1) for (const q of b.w.holes) assert.ok(Math.min(x + 0.41, q.r) - Math.max(x - 0.41, q.l) < 0.1 || y >= q.hi || y + 0.56 <= q.lo, part + ' ' + x + ', ' + y)
    }
  }
  assert.equal(count, 19)
})
test('No two surfaces of different colour lie in one plane, they would flicker', () => {
  for (const { part } of street.places) {
    const b = build(part)
    if (part === 'pavement' || part === 'crossing') continue
    const list = faces(b, b.w).filter((q) => Math.min(q.far - q.near, q.r - q.l, q.hi - q.lo) < 0.001)
    for (const [i, p] of list.entries())
      for (const q of list.slice(i + 1)) {
        if (p.tone === q.tone || p.way !== q.way) continue
        const over = [['l', 'r'], ['lo', 'hi'], ['near', 'far']].map(([a, z]) => [Math.min(p[z], q[z]) - Math.max(p[a], q[a]), p[z] - p[a] < 0.001 && q[z] - q[a] < 0.001])
        const flat = over.find(([, thin]) => thin)
        // 0.002 m is what the picture can tell apart 45 m away.
        if (!flat || flat[0] < -0.002) continue
        const [u, v] = over.filter((o) => o !== flat).map(([d]) => d)
        assert.ok(u < 0.05 || v < 0.05, part + ': two surfaces at ' + p.l.toFixed(2) + ', ' + p.lo.toFixed(2) + ' and ' + q.l.toFixed(2) + ', ' + q.lo.toFixed(2))
      }
  }
  // The ceiling of the porch belongs to one of the two walls at the corner.
  const ceiling = ['porchEnd', 'recess'].map((part) => faces(build(part), abovyan).filter((q) => q.hi - q.lo < 0.001 && q.lo > 4.7 && q.lo < 4.75 && q.far - q.near > 1))
  assert.deepEqual(ceiling.map((l) => l.length), [1, 1])
  assert.ok(ceiling[1][0].far <= ceiling[0][0].near + 0.01)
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
test('The pavement stays free: on Abovyan, round the corner and before the machines', () => {
  for (let x = -0.5; x < abovyan.length + 4; x += 0.4) for (let z = 1.7; z <= 3.7; z += 0.4) assert.ok(free(abovyan.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z.toFixed(1))
  for (let x = 0.3; x < tumanyan.length; x += 0.4) for (let z = 1.2; z <= 5; z += 0.4) assert.ok(free(tumanyan.at(x, z)), 'Blocked on Tumanyan at x ' + x.toFixed(1) + ', z ' + z.toFixed(1))
  for (let x = 0.5; x < lane.length; x += 0.5) assert.ok(net.contact(lane.at(x, 1).x, lane.at(x, 1).z, 0.36, 0) || free(lane.at(x, 1)))
})
test('One can walk from the crossing to the entrance and to the shop', () => {
  const step = 0.3,
    at = (i, j) => abovyan.at(i * step - 2, j * step - 5),
    seen = new Set(),
    queue = [[Math.round(43 / step), Math.round(12 / step)]]
  assert.ok(free(at(...queue[0])), 'The end of the crossing is blocked')
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 1000 + j
    if (i < 0 || j < 0 || i > 170 || j > 42 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  assert.equal(stretch.doors.length, 2)
  for (const p of stretch.doors)
    assert.ok([...seen].some((key) => { const q = at(Math.floor(key / 1000), key % 1000); return Math.hypot(q.x - p.x, q.z - p.z) < 0.5 }), p.name + ' cannot be reached')
  // The entrance is where the map has it, behind the steps in the recess.
  const door = recess.at(1.51)
  assert.ok(stretch.doors.some((p) => Math.hypot(p.x - door.x, p.z - door.z) < 3.2))
})
test('Signs only say what is sold. The shop name of 2021 is not used', () => {
  const texts = street.places.flatMap(({ part }) => {
    const b = build(part)
    return [...b.sign, ...b.words].map((o) => o.text)
  })
  assert.ok(texts.includes('ՍՊՈՐՏԱՅԻՆ ԱՊՐԱՆՔՆԵՐ'))
  // The gold plate: National Olympic Committee of Armenia, as on the real one.
  assert.deepEqual(build('recess').words.map((o) => o.text), ['ՀԱՅԱՍՏԱՆԻ', 'ԱԶԳԱՅԻՆ', 'ՕԼԻՄՊԻԱԿԱՆ', 'ԿՈՄԻՏԵ'])
  for (const t of texts) assert.ok(!/[A-Za-z]{2}/.test(t), t)
  // Two machines give cash, two take payments, one more stands in the porch.
  assert.equal(build('toTumanyan').sign.length, 4)
  assert.equal(build('porchEnd').sign.length, 1)
})
test('Stays cheap', () => {
  let near = 0,
    far = 0
  for (const { part } of street.places) {
    const t = build(part).kit.pen.triangles
    near += t.near
    far += t.far
  }
  assert.ok(near < 10000 && far < 2300, near + ' and ' + far + ' triangles')
  assert.equal(stretch.cars.length, 0)
})
