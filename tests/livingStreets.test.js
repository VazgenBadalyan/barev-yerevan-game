// Looks over every file in src/living/streets by itself. Nothing to add here for
// a new stretch. One file only: LIVING=<name> node --test tests/livingStreets.test.js
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readdirSync, readFileSync } from 'node:fs'
import * as map from '../src/streets.js'
import { frame } from '../src/sites.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import { Pen } from '../src/living/pen.js'
import { accept, nameOf, newKit, reset, run, survey } from '../src/living/plan.js'

const folder = new URL('../src/living/streets/', import.meta.url)
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = map.makeNetwork(data)
const names = readdirSync(folder)
  .filter((f) => f.endsWith('.js') && (!process.env.LIVING || f === process.env.LIVING + '.js'))
  .map((f) => f.slice(0, -3))
const at = ({ x, z }) => x.toFixed(1) + ', ' + z.toFixed(1)
const parked = neighborhoodCars((type, x, z, yaw) => ({ x, z, yaw }), net)

// Everywhere the game puts people down: the stops of all walks and their views.
const visits = []
for (const list of Object.values(map))
  if (Array.isArray(list))
    for (const q of list) {
      if (Number.isFinite(q?.x) && Number.isFinite(q?.z)) visits.push(q)
      if (Array.isArray(q?.walk)) visits.push(...q.walk)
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
const alongCar = (c) => [-1.35, -0.7, 0, 0.7, 1.35].map((t) => ({ x: c.x + Math.sin(c.yaw) * t, z: c.z + Math.cos(c.yaw) * t }))
// Can somebody walk along the wall, from one end to the other?
function passable(streets, w) {
  const step = 0.3,
    wide = Math.ceil((w.length + 1) / step),
    deep = 26
  const free = (i, j) => {
    const p = w.at(i * step - 0.5, 0.5 + j * step)
    return !streets.contact(p.x, p.z, 0.36, 0)
  }
  const seen = new Set(),
    queue = []
  for (let j = 0; j < deep; j++) if (free(0, j)) queue.push([0, j])
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 100 + j
    if (i < 0 || j < 0 || i > wide || j >= deep || seen.has(key)) continue
    seen.add(key)
    if (!free(i, j)) continue
    if (i === wide) return true
    queue.push([i, j - 1], [i, j + 1], [i - 1, j], [i + 1, j])
  }
  return false
}

assert.ok(names.length, 'There is no stretch of that name')
const all = []
for (const name of names)
  test('Living street "' + name + '"', async (t) => {
    assert.match(name, /^[a-z][A-Za-z0-9]*$/, 'Name the file in plain Latin letters')
    const module = await import(new URL(name + '.js', folder))
    const s = survey(name, module, net)
    all.push(s)
    // A street network takes 120 MB. The runner keeps every test until the end.
    let streets = map.makeNetwork(data)
    t.after(() => (streets = null))
    streets.registerSite(frame(0, 0, 0), s.solids)
    const walls = new Map(),
      tiles = new Map()

    await t.test('draws every place within its budget', () => {
      for (const { place, key } of s.pieces) {
        const kit = newKit(net, new Pen()),
          find = kit.find
        kit.find = (...ask) => {
          const w = find(...ask),
            id = nameOf(w.building) + '/' + w.number
          walls.set(id, [...(walls.get(id) ?? []), w])
          return w
        }
        run(module, place, kit)
        const { near, far } = kit.pen.triangles,
          where = 'place ' + (place.name ?? s.pieces.length)
        assert.ok(near <= 12000, where + ' has ' + near + ' triangles close by, at most 12000. Split it or make it plainer')
        assert.ok(far <= 2500, where + ' has ' + far + ' triangles far away, at most 2500')
        const sum = tiles.get(key) ?? { near: 0, far: 0 }
        tiles.set(key, { near: sum.near + near, far: sum.far + far })
        for (const sheet of [kit.pen.stone, kit.pen.glass, kit.pen.sign, kit.pen.leaf])
          for (const list of [sheet.pos.subarray(0, sheet.count * 3), sheet.uv.subarray(0, sheet.count * 2), sheet.kind.subarray(0, sheet.count * sheet.extra)]) assert.ok(list.every(Number.isFinite), where + ' has a part without a proper size or place')
      }
      for (const { near, far } of tiles.values()) assert.ok(near <= 60000 && far <= 14000, 'One city tile has ' + near + ' triangles close by (60000) and ' + far + ' far away (14000)')
    })
    await t.test('closes every wall it takes', () => {
      for (const id of s.walls.keys()) {
        const built = walls.get(id),
          { length, height } = built[0]
        const parts = built.flatMap((w) => [...w.panels, ...w.holes])
        for (let x = 0.06; x < length; x += 0.25)
          for (let y = 0.06; y < height; y += 0.25) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Wall ' + id + ' is open at x ' + x.toFixed(2) + ', y ' + y.toFixed(2))
      }
    })
    await t.test('stands on the pavement and leaves room to walk', () => {
      for (const q of s.solids) {
        if (q.living === 'car' || q.living === 'steps') continue
        assert.ok(offRoad(q) > 0, q.living + ' at ' + at(q) + ' stands on the road')
        assert.ok(!net.solid(q.x, q.z, 0), q.living + ' at ' + at(q) + ' stands inside a building')
      }
      for (const p of s.doors) assert.ok(net.contact(p.x, p.z, 0.3, 0) || !streets.contact(p.x, p.z, 0.3, 0), p.name + ' is blocked at ' + at(p))
      for (const [id, [w]] of walls) {
        assert.ok(!passable(net, w) || passable(streets, w), 'Nobody can walk along wall ' + id + ' any more')
        for (const { from, to } of w.passages)
          for (let z = 0; z < 5; z += 0.5) {
            const p = w.at((from + to) / 2, z)
            assert.ok(net.contact(p.x, p.z, 0.9, 0) || !streets.contact(p.x, p.z, 0.9, 0), 'The drive through ' + id + ' is blocked at ' + at(p))
          }
      }
      for (const p of visits) if (!net.contact(p.x, p.z, 0.55, p.y ?? 0)) assert.ok(!streets.contact(p.x, p.z, 0.55, p.y ?? 0), 'Something stands on the visit point at ' + at(p))
    })
    await t.test('parks its cars in free places', () => {
      assert.ok(s.cars.filter((c) => c.drive).length <= 2, 'At most two cars with drive: true')
      for (const [i, c] of s.cars.entries()) {
        assert.ok(offRoad(c) > -2.6, 'The car at ' + at(c) + ' stands in a driving lane')
        for (const p of alongCar(c)) {
          assert.ok(!net.contact(p.x, p.z, 0.8, 0) && !net.solid(p.x, p.z, 0), 'The car at ' + at(c) + ' touches a wall')
          for (const other of [...parked, ...s.cars.slice(0, i)]) for (const q of alongCar(other)) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > 1.9, 'The cars at ' + at(c) + ' and ' + at(other) + ' touch')
        }
      }
    })
  })
test('No two stretches take the same wall', () => {
  reset()
  for (const s of all) if (s.name !== 'example') accept(s)
  reset()
})
