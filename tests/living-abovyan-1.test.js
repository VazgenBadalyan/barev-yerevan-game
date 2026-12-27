// Abovyan 22, the drive beside it, the lower house and number 20 with the bank. The general rules for all
// stretches are in livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isCovered, isTaken, nameOf, newKit, reset, run, survey } from '../src/living/plan.js'
import { columns, goods, home, none, rows, shelfPieces, sideWalls } from '../src/living/rooms.js'
import * as street from '../src/living/streets/abovyan1.js'
import * as number20 from '../src/living/streets/abovyannumber20.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyan1', street, net),
  next = survey('abovyannumber20', number20, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
streets.registerSite(frame(0, 0, 0), next.solids)
const wall = (id, k) => newKit(net, new Pen(true)).wall(id, k)
const corner = wall('217834444,3079,2172', 2),
  beyond = wall('217834444,3010,2248', 2),
  low = wall(1015338623, 3),
  twenty = wall(217834442, 3)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes three walls on Abovyan and the side to Sayat-Nova. Number 20 with the bank is a stretch of its own', () => {
  assert.deepEqual([...stretch.walls.keys()].sort(), ['1015338623,2711,2356/3', '217834444,3010,2248/2', '217834444,3079,2172/1', '217834444,3079,2172/2'])
  reset()
  accept(stretch)
  const block = (id) => net.blocks.find((b) => b.id === id)
  assert.ok(isTaken(block(1015338623), 3))
  for (const id of [217834442, 217834435, 1015338624, 217834430]) for (const k of block(id).pts.keys()) assert.ok(!isTaken(block(id), k))
  // No old door or window of number 20 may stand in the new front, and none may be
  // missing without it.
  const twentyBlock = block(217834442)
  for (const x of [1.75, 5.24, 8.74, 12.2, 17.3, 64]) assert.ok(!isCovered(twentyBlock, 3, x))
  assert.ok(!isCovered(block(1015338623), 3, 5))
  accept(next)
  assert.deepEqual([...twentyBlock.pts.keys()].filter((k) => isTaken(twentyBlock, k)), [0, 3])
  reset()
  assert.ok(!isTaken(twentyBlock, 3), 'Without living streets the old front must come back')
})
test('Every taken wall is closed from the ground to the roof', () => {
  const built = new Map()
  for (const { place } of stretch.pieces) {
    const kit = newKit(net, new Pen()),
      find = kit.find
    kit.find = (...ask) => {
      const w = find(...ask),
        id = nameOf(w.building) + '/' + w.number
      built.set(id, [...(built.get(id) ?? []), w])
      return w
    }
    run(street, place, kit)
    const { near, far } = kit.pen.triangles
    assert.ok(near <= 12000 && far <= 2500, place.name + ' has ' + near + ' and ' + far + ' triangles')
  }
  for (const id of stretch.walls.keys()) {
    const list = built.get(id),
      parts = list.flatMap((w) => [...w.panels, ...w.holes])
    for (let x = 0.06; x < list[0].length; x += 0.2)
      for (let y = 0.06; y < list[0].height; y += 0.2) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), id + ' is open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
  }
})
test('Nothing stands on the road or inside a house', () => {
  for (const q of stretch.solids) {
    if (q.living === 'steps') continue
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
  }
})
test('Three metres of paving stay free along the houses', () => {
  for (const w of [corner, beyond, low, twenty])
    for (let x = 0.5; x < w.length - 0.4; x += 0.4) {
      // At 20 they begin before the step of the bank and before the glazed restaurant.
      const from = w !== twenty ? 0.6 : x > 52 ? 3.1 : x < 13 ? 1.1 : 0.6
      for (let z = from; z <= from + 3; z += 0.5) assert.ok(free(w.at(x, z)), 'Blocked at x ' + x.toFixed(1) + ', z ' + z)
    }
})
test('One can walk from the crossing to every door, and from the kerb to okaidi', () => {
  const step = 0.4,
    far = Math.round(168 / step)
  const at = (i, j) => corner.at(i * step - 4, 0.5 + j * step)
  const seen = new Set(),
    queue = [[Math.round(4.8 / step), Math.round(10.4 / step)]]
  assert.ok(free(at(...queue[0])), 'The end of the crossing is blocked')
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 100 + j
    if (i < 0 || j < 0 || i > far || j > 26 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = (p) => [...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.6 })
  assert.equal(stretch.doors.length, 8)
  const long = next.doors.filter((p) => Math.abs((p.x - twenty.X) * -twenty.sin + (p.z - twenty.Z) * twenty.cos) < 2)
  assert.ok(long.length >= 8, 'The bank, its shops and the stairs have a door each, not ' + long.length)
  for (const p of [...stretch.doors, ...long]) assert.ok(reached(p), p.name + ' cannot be reached')
  for (let z = 1; z < 11; z += 0.5) assert.ok(free(low.at(16.6, z)), 'The way from the kerb to the shop is blocked at ' + z)
})
test('Cars get through the drive, below and in front of the new face', () => {
  const l = 5.66
  for (let x = 1; x < l - 1; x += 0.5) for (let z = -14; z < 11; z += 0.5) {
    const p = corner.at(corner.length + x, z)
    assert.ok(net.contact(p.x, p.z, 0.9, 0) || free(p, 0.9), 'The drive is blocked at ' + z)
  }
  const kit = newKit(net, new Pen())
  run(street, street.places.find((p) => p.over), kit)
  for (const sheet of [kit.pen.stone, kit.pen.glass]) for (let i = 0; i < sheet.count; i++) assert.ok(sheet.pos[i * 3 + 1] - corner.Y >= 4.29, 'The face above the drive hangs too low')
})
test('The new windows above the drive hide the sills of the old wall behind them', () => {
  const kit = newKit(net, new Pen())
  run(street, street.places.find((p) => p.over), kit)
  // The old wall runs from one end of the drive to the other. Its sills, see
  // casement() in amiryanStone.js, reach 0.275 m out of it.
  const a = corner.at(corner.length),
    b = beyond.at(0),
    l = Math.hypot(b.x - a.x, b.z - a.z)
  const { pos, count } = kit.pen.glass
  assert.ok(count >= 16)
  for (let i = 0; i < count; i++) {
    const out = ((pos[i * 3 + 2] - a.z) * (b.x - a.x) - (pos[i * 3] - a.x) * (b.z - a.z)) / l
    assert.ok(out > 0.29 && out < 0.5, 'The glass lies ' + out.toFixed(2) + ' m in front of the old wall')
  }
})
test('Foot, band and stone of 22 go round the corner to Sayat-Nova at one height', () => {
  const side = wall('217834444,3079,2172', 1),
    end = side.at(side.length),
    start = corner.at(0)
  assert.ok(Math.hypot(end.x - start.x, end.z - start.z) < 0.01 && Math.abs(side.Y - corner.Y) < 0.001)
  const looks = ['side', 'half'].map((key) => {
    const kit = newKit(net, new Pen()),
      w = run(street, street.places.find((p) => (key === 'half' ? p.half === 0 : p[key])), kit)
    return w.panels.map(({ hi, out, tone, kind, course }) => ({ hi, out, tone, kind, course }))
  })
  assert.deepEqual(looks[0], looks[1])
})
test('Tableware and cleaning machines have an interior of their own', () => {
  const backs = Object.values(goods).map(([back]) => back)
  for (const name of ['tableware', 'machines']) {
    const [back, front] = goods[name]
    assert.equal(backs.filter((n) => n === back).length, 1)
    // 30 and 31 are the numbers for homes and for "nothing behind the glass".
    assert.ok(back >= 0 && back < home && front >= 0 && front < none)
  }
})
test('Every shop says what it sells, and no two shops sell the same', () => {
  const kinds = new Map()
  for (const place of street.places.filter((p) => p.wall && !p.ground)) {
    const kit = newKit(net, new Pen()),
      find = kit.find
    const windows = [],
      signs = []
    kit.find = (...ask) => {
      const w = find(...ask)
      for (const [part, list] of [['display', windows], ['door', windows], ['sign', signs]]) {
        const draw = w[part]
        w[part] = (o) => (list.push(o), draw.call(w, o))
      }
      return w
    }
    run(street, place, kit)
    const names = signs.filter((q) => !['plate', 'hanging'].includes(q.style))
    // Doors and windows side by side with the same goods are one shop. One name is
    // enough for it, as at okaidi, whose two windows have none in the picture.
    const shops = []
    for (const o of windows.filter((q) => q.style !== 'wood').sort((a, b) => a.x - b.x)) {
      if (shops.at(-1)?.[0].goods === o.goods) shops.at(-1).push(o)
      else shops.push([o])
    }
    for (const parts of shops) {
      const gap = (q) => Math.min(...parts.map((o) => Math.abs(q.x - o.x) - (q.w + o.w) / 2))
      const sign = names.sort((a, b) => gap(a) - gap(b))[0],
        { goods, x } = parts[0]
      assert.ok(sign && gap(sign) < 0, place.name + ' has no sign over the ' + goods + ' at x ' + x)
      assert.ok(!kinds.has(goods), 'Two shops with ' + goods)
      kinds.set(goods, sign.text)
    }
  }
  assert.equal(kinds.size, 8)
  assert.equal(kinds.get('tableware'), 'Villeroy & Boch')
  assert.equal(kinds.get('clothes'), 'okaidi')
})
test('The pillars at the joint cover the end of the old belt between the houses', () => {
  const kit = newKit(net, new Pen())
  for (const key of ['narrow', 'low']) run(street, street.places.find((p) => p[key]), kit)
  const { pos, count } = kit.pen.stone,
    spans = []
  for (let v = 0; v < count; v += 4) {
    const corners = [0, 1, 2, 3].map((i) => {
      const [x, y, z] = pos.slice((v + i) * 3, (v + i) * 3 + 3),
        [dx, dz] = [x - low.X, z - low.Z]
      return { u: dx * low.cos + dz * low.sin, out: -dx * low.sin + dz * low.cos, y: y - low.Y }
    })
    const [u, out, y] = ['u', 'out', 'y'].map((k) => corners.map((c) => c[k]))
    if (Math.min(...out) > 0.1 && Math.max(...out) < 0.2 && Math.min(...y) < 3.2 && Math.max(...y) > 3.6) spans.push([Math.min(...u), Math.max(...u)])
  }
  // Measured in the game: from 0.13 m left of the joint to 0.35 m right of it, and
  // the same in the other corner, where number 20 begins.
  for (const from of [-0.13, low.length - 0.36]) for (let u = from; u <= Math.min(from + 0.49, low.length); u += 0.04) assert.ok(spans.some(([a, b]) => u >= a - 0.02 && u <= b + 0.02), 'The belt shows at ' + u.toFixed(2))
})
test('The new pillars at the drive stand around the old ones and do not narrow it', () => {
  // Measured in the game: 0.12 m deep and up to 0.25 m wide, the cap 0.24 m deep.
  for (const [key, w, inner, sign] of [['half', corner, corner.length, -1], ['narrow', beyond, 0, 1]]) {
    const kit = newKit(net, new Pen())
    run(street, street.places.find((p) => (key === 'half' ? p.half === 1 : p[key])), kit)
    const { pos, count } = kit.pen.stone,
      faces = []
    for (let v = 0; v < count; v += 4) {
      const c = [0, 1, 2, 3].map((i) => {
        const [x, y, z] = pos.slice((v + i) * 3, (v + i) * 3 + 3),
          [dx, dz] = [x - w.X, z - w.Z]
        return [(dx * w.cos + dz * w.sin - inner) * sign, -dx * w.sin + dz * w.cos, y - w.Y]
      })
      const [u, out, y] = [0, 1, 2].map((k) => c.map((p) => p[k]))
      faces.push({ l: Math.min(...u), r: Math.max(...u), out: Math.min(...out), far: Math.max(...out), lo: Math.min(...y), hi: Math.max(...y) })
    }
    const before = (u, y, out) => faces.some((q) => q.far - q.out < 0.001 && q.out > out && q.out < out + 0.1 && u >= q.l - 0.01 && u <= q.r + 0.01 && y >= q.lo - 0.01 && y <= q.hi + 0.01)
    for (const u of [0.02, 0.12, 0.24]) {
      for (const y of [0.1, 1, 2, 3, 3.9]) assert.ok(before(u, y, 0.13), key + ' shows the old pillar at ' + u + ', ' + y)
      assert.ok(before(u, 4.2, 0.24), key + ' shows the old cap at ' + u)
    }
    for (const q of faces.filter((q) => q.lo < 3.9)) assert.ok(q.l > -0.01, key + ' reaches ' + -q.l.toFixed(2) + ' m into the drive')
  }
})
test('The bank has its door, its letters and a closed front', () => {
  const kit = newKit(net, new Pen()),
    find = kit.find
  let w,
    signs = []
  kit.find = (...a) => {
    w = find.apply(kit, a)
    const sign = w.sign
    w.sign = (o) => (signs.push(o), sign.call(w, o))
    return w
  }
  run(number20, number20.places.find((p) => p.part === 'bank'), kit)
  assert.deepEqual(signs.map((o) => o.text), ['ՀԱՅԷԿՈՆՈՄԲԱՆԿ', 'ARMECONOMBANK', 'AEB'])
  const parts = [...w.panels, ...w.holes]
  for (let x = 0.06; x < 13.1; x += 0.2) for (let y = 0.06; y < w.height; y += 0.2) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
  const door = twenty.at(6.55, 1)
  assert.ok(kit.doors.some((p) => Math.hypot(p.x - door.x, p.z - door.z) < 0.8))
  const { near, far } = kit.pen.triangles
  assert.ok(near < 3500 && far < 900, near + ' and ' + far + ' triangles')
})
test('Every kind of shop has something along its side walls', () => {
  assert.equal(sideWalls.length, home)
  for (const [name, [back]] of Object.entries(goods)) {
    if (back === home) continue
    const stock = sideWalls[back]
    if (name === 'lobby') assert.equal(stock, -1)
    else if (stock >= 100) assert.ok(stock - 100 < columns * rows, name)
    else {
      const [x, y, w, h] = shelfPieces[stock]
      assert.ok(x > 0 && y > 0 && x + w < 1 && y + h < 1, name)
    }
  }
  assert.notEqual(goods.tableware[1], goods.restaurant[1])
})
