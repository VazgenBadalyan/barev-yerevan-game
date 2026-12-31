import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { elevation } from '../src/elevation.js'
import { lanes } from '../src/junctions.js'
import { frame, hill } from '../src/sites.js'
import { khanjyan } from '../src/kentronWorksPlan.js'
import { lakeCentre } from '../src/northPlan.js'
import { centre } from '../src/republicPlan.js'
import { east, insidePolygon, makeNetwork, size, south } from '../src/streets.js'
import { bodies, simpleOf } from '../src/yardCars.js'
import { bodies as real } from '../src/carBodies.js'
import { factor, members, zoneAt } from '../src/carMix.js'
import { designed, planYard } from '../src/yardPlan.js'
import { build, carShape, Heap, order, pipePosts, thing, things, yardWalls } from '../src/yardShapes.js'
import { carWalls } from '../src/carWalls.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
// Every fifth tile of the city that has houses.
const tiles = []
for (let i = -72; i < 13; i++)
  for (let j = -20; j < 42; j++) if ((i * 7 + j * 3) % 5 === 0 && net.features(i, j).some((f) => f.type === 'block')) tiles.push([i, j])
const times = []
const plans = tiles.map(([i, j]) => {
  // Time the processor worked for us, so a busy computer does not count.
  const t = process.cpuUsage(),
    plan = planYard(net, i, j)
  times.push(process.cpuUsage(t).user / 1000)
  return plan
})
const off = (e, x, z) => {
  const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
  return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz)
}
const corners = ({ x, z, w, d, angle }) => {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([a, b]) => [x + a * w * c - b * d * s, z + a * w * s + b * d * c])
}
const each = (test) => {
  for (const plan of plans) for (const o of plan.solids) test(o, plan)
}

test('the yards are full of life and the same on each visit', () => {
  const count = {}
  for (const p of plans) {
    for (const q of p.things) count[q.kind] = (count[q.kind] ?? 0) + 1
    for (const f of p.fences) count[f.gate ? 'gate' : f.kind] = (count[f.gate ? 'gate' : f.kind] ?? 0) + 1
    count.car = (count.car ?? 0) + p.cars.length
    count.pipe = (count.pipe ?? 0) + p.pipes.length
  }
  for (const kind of ['garage', 'playground', 'pavilion', 'table', 'line', 'bench', 'bins', 'vine', 'bed', 'shed', 'wood', 'tank', 'cage', 'gate', 'stone', 'sheet', 'car', 'pipe', 'sand'])
    assert.ok(count[kind] > 3, `${kind}: ${count[kind]}`)
  const strip = (p) => JSON.stringify(p, (k, v) => (k === 'home' ? v.id : v))
  for (let k = 0; k < tiles.length; k += 9) assert.equal(strip(planYard(net, ...tiles[k])), strip(plans[k]))
})

test('nothing stands in a house, on a road, on a path or in a designed place', () => {
  const wrong = []
  each((o, plan) => {
    const parked = plan.cars.some((c) => c.x === o.x && c.z === o.z)
    // The ground is known in squares of 80 cm, so half a metre at the edges is allowed.
    for (const [x, z] of corners({ ...o, w: Math.max(0.05, o.w - 0.5), d: Math.max(0.05, o.d - 0.5) })) {
      if (net.solid(x, z, elevation(x, z) + 0.4) && insideHouse(x, z)) wrong.push(['house', x, z])
      if (designed(x, z)) wrong.push(['designed', x, z])
      if (parked) continue
      for (const e of net.near(x, z)) if (off(e, x, z) < e.street.w / 2) wrong.push(['road', x, z])
    }
  })
  for (const p of plans)
    for (const f of net.features(p.i, p.j))
      if (f.type === 'path' || f.type === 'driveway')
        for (let k = 1; k < f.pts.length; k++) {
          const a = f.pts[k - 1],
            b = f.pts[k],
            l = Math.hypot(b.x - a.x, b.z - a.z)
          for (let t = 0; t <= l; t += 0.7) {
            const x = a.x + ((b.x - a.x) * t) / (l || 1),
              z = a.z + ((b.z - a.z) * t) / (l || 1)
            if (p.solids.some((o) => within(o, x, z, 0.1))) wrong.push(['path', x, z])
          }
        }
  assert.deepEqual(wrong.slice(0, 5), [], `${wrong.length} wrong`)
})
const insideHouse = (x, z) =>
  net.features(Math.floor(x / size), Math.floor(z / size)).some((f) => f.type === 'block' && insidePolygon(f.pts, x, z) && deep(f.pts, x, z) > 0.45)
const deep = (pts, x, z) =>
  Math.min(...pts.map((a, k) => {
    const b = pts[(k + 1) % pts.length],
      l2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1
    const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / l2))
    return Math.hypot(x - a.x - t * (b.x - a.x), z - a.z - t * (b.z - a.z))
  }))
const within = ({ x, z, w, d, angle }, X, Z, room = 0) => {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return Math.abs((X - x) * c + (Z - z) * s) < w + room && Math.abs((Z - z) * c - (X - x) * s) < d + room
}

test('parked cars leave the lanes and one footway of each street free', () => {
  const city = makeNetwork(data)
  for (const p of plans) city.registerSite(frame(0, 0, 0), p.solids)
  const own = new Set(tiles.map(([i, j]) => i * 2000 + j))
  let checked = 0,
    shut = 0
  const blocked = []
  for (const e of net.edges) {
    if (e.length < 24) continue
    for (let t = 12; t < e.length - 12; t += 3) {
      const x = e.a.x + e.nx * t,
        z = e.a.z + e.nz * t
      if (!own.has(Math.floor(x / size) * 2000 + Math.floor(z / size))) continue
      checked++
      for (const dir of e.street.one ? [1] : [1, -1])
        for (const lane of lanes(e.street, dir)) {
          const X = x - e.nz * lane * dir,
            Z = z + e.nx * lane * dir,
            y = elevation(X, Z)
          if (city.contact(X, Z, 1.12, y) && !net.contact(X, Z, 1.12, y)) blocked.push([e.street.en, X, Z])
        }
      // Walkers use 0.85 to 2.1 m beside the road. One side has to stay open.
      const open = [1, -1].some((side) =>
        [0.95, 1.4, 1.9].some((o) => {
          const f = (e.street.w / 2 + o) * side
          const X = x - e.nz * f,
            Z = z + e.nx * f
          return !city.contact(X, Z, 0.44, elevation(X, Z)) || net.contact(X, Z, 0.44, elevation(X, Z))
        }),
      )
      if (!open) shut++
    }
  }
  assert.ok(checked > 2000)
  assert.deepEqual(blocked.slice(0, 4), [], `${blocked.length} of ${checked}`)
  assert.ok(shut < checked * 0.002, `${shut} of ${checked}`)
})

// Walk through a tile in steps of 40 cm, as wide as the hero.
function flood(city, i, j) {
  const step = 0.4,
    n = Math.round((size + 24) / step),
    x0 = i * size - 12,
    z0 = j * size - 12
  const free = new Uint8Array(n * n),
    seen = new Uint8Array(n * n)
  for (let b = 0; b < n; b++)
    for (let a = 0; a < n; a++) {
      const x = x0 + (a + 0.5) * step,
        z = z0 + (b + 0.5) * step,
        y = elevation(x, z)
      free[b * n + a] = city.contact(x, z, 0.35, y) || city.solid(x, z, y) ? 0 : 1
    }
  const list = []
  const start = (k) => free[k] && !seen[k] && ((seen[k] = 1), list.push(k))
  for (const e of net.edges) {
    if (Math.max(e.a.x, e.b.x) < x0 || Math.min(e.a.x, e.b.x) > x0 + size + 24 || Math.max(e.a.z, e.b.z) < z0 || Math.min(e.a.z, e.b.z) > z0 + size + 24) continue
    for (let t = 0; t < e.length; t += 1) {
      const a = Math.floor((e.a.x + e.nx * t - x0) / step),
        b = Math.floor((e.a.z + e.nz * t - z0) / step)
      if (a > 0 && b > 0 && a < n - 1 && b < n - 1) start(b * n + a)
    }
  }
  for (const k of list) {
    const a = k % n
    if (a > 0) start(k - 1)
    if (a < n - 1) start(k + 1)
    if (k >= n) start(k - n)
    if (k < n * (n - 1)) start(k + n)
  }
  return (x, z) => {
    for (let b = -2; b <= 2; b++)
      for (let a = -2; a <= 2; a++) {
        const u = Math.floor((x - x0) / step) + a,
          v = Math.floor((z - z0) / step) + b
        if (u >= 0 && v >= 0 && u < n && v < n && seen[v * n + u]) return true
      }
    return false
  }
}
test('every door that could be reached before can still be reached', () => {
  const dense = plans
    .map((p, k) => ({ p, k }))
    .sort((a, b) => b.p.solids.length - a.p.solids.length)
    .filter((_, k) => k % 9 === 0)
    .slice(0, 4)
  let doors = 0
  for (const { p } of dense) {
    const city = makeNetwork(data)
    city.registerSite(frame(0, 0, 0), p.solids)
    const before = flood(net, p.i, p.j),
      after = flood(city, p.i, p.j)
    for (const b of net.features(p.i, p.j)) {
      if (b.type !== 'block') continue
      for (const q of [...(b.profile?.entrances ?? []), b.profile?.door, b.profile?.gate]) {
        if (!Number.isFinite(q?.nx)) continue
        const x = q.x + q.nx * 1.2,
          z = q.z + q.nz * 1.2
        if (Math.floor(x / size) !== p.i || Math.floor(z / size) !== p.j || !before(x, z)) continue
        doors++
        assert.ok(after(x, z), `door at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      }
    }
  }
  assert.ok(doors > 20, `${doors} doors`)
})

test('sights and rebuilt quarters stay as they were', () => {
  const places = [
    ['Republic Square', centre, 150],
    ['Swan Lake', lakeCentre, 60],
    ['Opera', { x: east - 28, z: south + 66 }, 110],
    ['Mother Armenia', { x: east + 764, z: south - 1129 }, 80],
    ['Cascade', hill.world(0, -120), 45],
    ['Khanjyan 9/3', khanjyan.pts[0], 25],
  ]
  for (const [name, p, r] of places)
    for (let i = Math.floor((p.x - r) / size); i <= Math.floor((p.x + r) / size); i++)
      for (let j = Math.floor((p.z - r) / size); j <= Math.floor((p.z + r) / size); j++)
        for (const o of planYard(net, i, j).solids) assert.ok(Math.hypot(o.x - p.x, o.z - p.z) > r, name)
})

test('walls and garages have something to bump into', () => {
  for (const p of plans) {
    const walls = p.fences.filter((f) => f.kind !== 'post').length,
      garages = p.things.filter((t) => t.kind === 'garage').length
    assert.ok(p.solids.length >= walls + garages + p.cars.length)
    for (const o of p.solids) assert.ok(o.top > elevation(o.x, o.z) + 0.3 && o.w > 0 && o.d > 0)
  }
})

test('a car stops at every post of a gas pipe, and drives under the pipe', () => {
  let posts = 0
  for (const plan of plans) {
    const walls = carWalls({ boxes: [[], [], [], [], [], [], []], posts: [[], [], [], []] }),
      list = pipePosts(plan)
    walls.bring('pipes', list)
    for (const { x, z } of list) assert.ok(walls(x + 0.3, z, 0.93, elevation(x + 0.3, z)), 'a post stops a car')
    for (const { at } of plan.pipes)
      for (const [x, z, h] of at) {
        assert.ok(h > 2.4)
        if (list.every((q) => Math.hypot(q.x - x, q.z - z) > 1)) assert.equal(walls(x, z, 0.93, elevation(x, z)), null)
      }
    posts += list.length
  }
  assert.ok(posts > 300, String(posts))
})

test('a car stops at gates, swings, see-saws and carpet bars, wherever they are drawn', () => {
  const none = { boxes: [[], [], [], [], [], [], []], posts: [[], [], [], []] }, count = { playground: 0, beater: 0, gate: 0 }
  for (const plan of plans) {
    const list = yardWalls(plan), walls = carWalls(none), more = carWalls(none)
    walls.bring('yard', list)
    more.bring('solids', plan.solids.map((o) => ({ ...o, c: Math.cos(o.angle), s: Math.sin(o.angle), low: elevation(o.x, o.z) - 1 })))
    for (const { kind, x, z, yaw } of plan.things) {
      if (!(kind in count)) continue
      count[kind]++
      const c = Math.cos(yaw), s = Math.sin(yaw)
      // At the height of a bumper, along everything that is drawn there.
      const { pos, index } = thing(kind), corner = (n) => pos.subarray(n * 3, n * 3 + 3)
      for (const list of index) for (let k = 0; k < list.length; k += 3) for (const [m, n] of [[0, 1], [1, 2], [2, 0]]) {
        const a = corner(list[k + m]), b = corner(list[k + n])
        for (const h of [0.55, 0.9]) {
          if (a[1] > h === b[1] > h) continue
          const t = (h - a[1]) / (b[1] - a[1]), u = a[0] + (b[0] - a[0]) * t, v = a[2] + (b[2] - a[2]) * t
          const X = x + u * c + v * s, Z = z - u * s + v * c, y = elevation(X, Z)
          assert.ok(walls(X, Z, 0.6, y) || more(X, Z, 0.6, y), `${kind} at ${u.toFixed(1)} ${v.toFixed(1)} ${h}`)
        }
      }
    }
    for (const f of plan.fences) {
      if (f.kind !== 'post') continue
      count.gate++
      for (const d of [0, 0.6, 1.2]) assert.ok(walls(f.x + f.ox * d, f.z + f.oz * d, 0.3, elevation(f.x, f.z)), 'the post and its leaf')
      // Across the way to the door stands nothing.
      const [nx, nz] = [Math.sin(f.yaw), Math.cos(f.yaw)]
      assert.ok(!list.some((o) => Math.hypot(o.x - f.x - nx * 0.6, o.z - f.z - nz * 0.6) < 0.2))
    }
  }
  assert.ok(count.playground > 5 && count.beater > 5 && count.gate > 100, JSON.stringify(count))
})

test('a tile is planned and built in a few milliseconds', () => {
  times.sort((a, b) => a - b)
  assert.ok(times[times.length >> 1] < 6, `median ${times[times.length >> 1].toFixed(1)} ms`)
  const full = plans.toSorted((a, b) => b.solids.length - a.solids.length)[0]
  const heap = build(full, new Heap((full.i + 0.5) * size, (full.j + 0.5) * size))
  assert.ok(heap.pos.subarray(0, heap.n * 3).every(Number.isFinite))
  for (const { n, list } of heap.index) for (let k = 0; k < n; k++) assert.ok(list[k] < heap.n)
})

test('cars far from the camera are part of the mesh, near ones belong to the fleet', () => {
  const p = plans.toSorted((a, b) => b.cars.length - a.cars.length)[0],
    heap = build(p, new Heap((p.i + 0.5) * size, (p.j + 0.5) * size)),
    parts = order(heap),
    count = (list) => list.reduce((s, l) => s + l.n, 0),
    [far, near, thin, tiny, cars] = heap.index
  assert.equal(parts.far, far.n + cars.n)
  // From far away only the far things, and no shadow.
  parts.dress(1e6, 1e6, 70, 60, 62)
  assert.equal(parts.close[1], far.n + cars.n)
  assert.equal(parts.shadow[1], 0)
  // In between the cars the closest ones are left out, in the shadow too.
  const at = p.cars[0],
    left = p.cars.filter((c) => Math.hypot(c.x - at.x, c.z - at.z) >= 20).reduce((s, c) => s + carShape(c.type).triangles * 3, 0)
  assert.ok(left < cars.n)
  parts.dress(at.x, at.z, 1e5, 1e5, 20)
  assert.equal(parts.shadow[1], count([far, near]) + left)
  parts.dress(at.x, at.z, 1e5, 1e5, 0)
  assert.equal(parts.shadow[1], count([cars, far, near]))
  assert.ok(parts.close[1] >= count([far, near, thin, cars]) && parts.close[1] <= count([far, near, thin, tiny, cars]))
  assert.ok(parts.shadow[0] + parts.shadow[1] <= parts.list.length && parts.close[0] + parts.close[1] <= parts.shadow[0])
  assert.ok(parts.list.every((k) => k < heap.n))
})

test('a tile that is put away has no walls until it comes back', () => {
  const p = plans.find((q) => q.fences.length > 20),
    city = makeNetwork(data),
    o = p.solids.find((q) => !net.contact(q.x, q.z, 1, elevation(q.x, q.z)) && !net.solid(q.x, q.z, elevation(q.x, q.z))),
    hit = () => !!city.contact(o.x, o.z, 0.4, elevation(o.x, o.z)) || city.solid(o.x, o.z, elevation(o.x, o.z))
  city.registerSite(frame(0, 0, 0), p.solids)
  assert.ok(hit())
  // As src/yardLife.js does it.
  for (const q of p.solids) q.ceiling = Infinity
  assert.ok(!hit())
  for (const q of p.solids) q.ceiling = null
  assert.ok(hit())
})

test('no grass grows through a court, and its floor stops nobody', () => {
  const all = plans.flatMap((p) => p.floors),
    city = makeNetwork(data)
  assert.ok(all.filter((o) => o.top > 0.05).length > 5)
  city.registerSite(frame(0, 0, 0), all)
  for (const o of all) {
    // The grass asks without a height, everybody who moves gives one. On the flat
    // part of the city both are 0, so there the way of the people goes first.
    if (o.top > 0.05) assert.ok(city.solid(o.x, o.z))
    for (const [a, b] of [[0, 0], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]]) {
      const c = Math.cos(o.angle), s = Math.sin(o.angle), x = o.x + a * o.w * c - b * o.d * s, z = o.z + a * o.w * s + b * o.d * c
      assert.equal(city.solid(x, z, elevation(x, z)), net.solid(x, z, elevation(x, z)))
      assert.equal(!!city.contact(x, z, 0.4, elevation(x, z)), !!net.contact(x, z, 0.4, elevation(x, z)))
    }
  }
})

test('a parked car has no twin beside it, and lamps, grille and plate face forward', () => {
  for (const p of plans)
    for (const [k, c] of p.cars.entries())
      assert.ok(c.look.cab || !p.cars.some((q, n) => n < k && q.look.body === c.look.body && q.tone === c.tone && Math.hypot(q.x - c.x, q.z - c.z) < 6), `twins at ${c.x}, ${c.z}`)
  // yardPaint.js draws the nose at the foot of the sheet, on the left.
  for (const [n, { name, long, lamp }] of bodies.entries()) {
    const s = carShape(n),
      nose = []
    for (let k = 0; k < s.n; k++) if (s.lay[k] === 12 + n && s.uv[k * 2 + 1] > 0.712 && s.uv[k * 2] <= 0.5 && s.pos[k * 3 + 2] > long * 0.32) nose.push(k)
    const [low, high] = lamp.slice(1)
    const seen = nose.map((k) => s.pos[k * 3 + 1])
    assert.ok(Math.min(...seen) < low && Math.max(...seen) > (low + high) / 2, `${name} has no lamps`)
  }
})

test('the cars of the distance are cheap and stand in for the real ones', () => {
  for (const [n, { name, wide, long }] of bodies.entries()) {
    const s = carShape(n)
    assert.ok(s.triangles <= 110, `${name}: ${s.triangles}`)
    let low = Infinity,
      z = 0,
      x = 0
    for (let k = 0; k < s.n; k++) {
      low = Math.min(low, s.pos[k * 3 + 1])
      x = Math.max(x, Math.abs(s.pos[k * 3]))
      z = Math.max(z, Math.abs(s.pos[k * 3 + 2]))
    }
    assert.ok(Math.abs(low) < 0.03 && z * 2 < long + 0.06 && x * 2 < wide + 0.45, `${name} ${low} ${x} ${z}`)
  }
  // No car becomes much longer or shorter when one walks up to it.
  for (const group of ['A', 'B', 'C', 'E'])
    for (const [name] of members[group]) assert.ok(Math.abs(bodies[simpleOf(name)].long - real[name].long) < 0.62, `${name} is another car from afar`)
  for (const name of things) assert.ok(thing(name).triangles < 300, name)
})

test('the yards have the cars of their district, and no pickup of steel', () => {
  const groupOf = new Map(['A', 'B', 'C', 'E'].flatMap((g) => members[g].map(([name]) => [name, g])))
  let seen = 0
  for (const p of plans)
    for (const c of p.cars) {
      const { body, cab } = c.look,
        name = body === 'nivaUp' ? 'niva' : body
      seen++
      assert.ok(name !== 'cyber' && !real[name].bus, name)
      assert.ok(cab || factor(zoneAt(c.x, c.z), groupOf.get(name), name) > 0, `${name} at ${c.x}, ${c.z}`)
      // The wall that one bumps into has the size of the car that one sees.
      const o = p.solids.find((q) => q.x === c.x && q.z === c.z)
      assert.ok(Math.abs(o.d * 2 - real[body].long) < 0.2 && Math.abs(o.w * 2 - real[body].wide) < 0.2, body)
    }
  assert.ok(seen > 100, String(seen))
})

test('The parking survey ignores temporary yard objects while player and car collisions keep them', () => {
  const site = frame(0, 0, 0)
  const obstacle = { x: 8300, z: 9000, w: 1, d: 1, top: 3 }
  net.registerSite(site, [{ ...obstacle, yardObject: true }, { ...obstacle, x: 8310 }])
  for (const x of [8300, 8310]) {
    const edge = x + 1.1
    assert.ok(net.solid(x, 9000))
    assert.ok(net.contact(edge, 9000, 0.35))
    assert.ok(net.contact(edge, 9000, 0.93))
    assert.equal(!!net.parkingSolid(x, 9000), x === 8310)
    assert.equal(!!net.parkingContact(edge, 9000, 0.5), x === 8310)
  }
})
