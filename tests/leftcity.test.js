// What was left open in the shared parts of the city and is repaired now.
import test from 'node:test'
import assert from 'node:assert/strict'
import { crossing, roads } from './trafficBench.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, size } from '../src/streets.js'
import { middleOf, oldLane, openMiddle } from '../src/roadPlan.js'
import { barrier, lampPost, lampRow, roadGap, streetThings, tilePoles } from '../src/streetFurniture.js'
import { kerbCars, planYard } from '../src/yardPlan.js'
import { bodies } from '../src/carBodies.js'
import { limed, lowPlants, paving, streetRows, streetTree, wildPlants } from '../src/treePlan.js'
import { accept, livingDoors, newKit, reset, survey, sweptStrips } from '../src/living/plan.js'
import { frame } from '../src/sites.js'
import { kinds } from '../src/treeShapes.js'
import { leafRegions } from '../src/living/leaves.js'
import * as medical from '../src/living/streets/arabkirmedical.js'
import * as courts from '../src/living/streets/teryancourts.js'
import * as towers from '../src/living/streets/isakovtowers.js'
import * as kievyan from '../src/living/streets/isakovkievyan.js'
import * as vines from '../src/living/streets/hillsvines.js'
import { Pen } from '../src/living/pen.js'
import { elevation } from '../src/elevation.js'
import { clear, firm, plant, postAt, stems, trunk } from '../src/posts.js'

const m = await roads()

// Do two cars, seen from above, cover the same ground?
const corners = ({ car, long = 4.6 }) => {
  const a = car.group.rotation.y
  return { x: car.pos.x, z: car.pos.z, y: car.pos.y, u: [Math.sin(a), Math.cos(a)], v: [Math.cos(a), -Math.sin(a)], l: long / 2 - 0.12, w: (car.wide ?? 1.8) / 2 - 0.08 }
}
const reach = (o, q) => Math.abs(o.u[0] * q[0] + o.u[1] * q[1]) * o.l + Math.abs(o.v[0] * q[0] + o.v[1] * q[1]) * o.w
const inside = (a, b) => Math.abs(a.y - b.y) < 2 && [a.u, a.v, b.u, b.v].every((q) => Math.abs((a.x - b.x) * q[0] + (a.z - b.z) * q[1]) < reach(a, q) + reach(b, q))
const beside = (x, z) => {
  for (let r = 0; r < 60; r += 2)
    for (let a = 0; a < 6.28; a += 0.4) {
      const u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r,
        q = m.streets.nearest(u, v)
      if (q.d > q.edge.street.w / 2 + 3 && !m.streets.solid(u, v)) return { x: u, z: v }
    }
}

for (const [name, x, z] of [['Khanjyan and Vardanants', -5490, 4078], ['Abovyan and Tumanyan', -5800, 3250], ['Mashtots', -6691, 3534], ['Mashtots and King Pap', -6637, 3422], ['King Pap at Republic Square', -6284, 3739]])
  test(`cars do not drive into each other and nobody waits a minute: ${name}`, () => {
    const w = crossing(m, { x, z }),
      spot = beside(x, z)
    w.p.set(spot.x, w.p.y, spot.z)
    let overlap = 0,
      longest = 0
    for (let k = 0; k < 150 * 20; k++) {
      w.step(1 / 20)
      if (k < 400) continue
      const list = w.drivers.filter((v) => v.edge && Math.hypot(v.car.pos.x - w.p.x, v.car.pos.z - w.p.z) < 90)
      for (const v of list) longest = Math.max(longest, v.wait ?? 0)
      const box = list.map(corners)
      for (let i = 0; i < box.length; i++) for (let j = 0; j < i; j++) if (inside(box[i], box[j])) overlap += 1 / 20
    }
    assert.ok(overlap < 0.5, `cars stood in each other for ${overlap.toFixed(1)} s`)
    assert.ok(longest < 60, `somebody waited ${longest.toFixed(0)} s`)
  })

test('cars stop for people on a zebra and drive on behind them', () => {
  const x = -5800,
    z = 3250,
    w = crossing(m, { x, z }),
    spot = beside(x, z)
  w.p.set(spot.x, w.p.y, spot.z)
  for (let k = 0; k < 400; k++) w.step(1 / 20)
  // In the middle of a long block, where no light helps.
  const { edge } = [...m.streets.near(x, z)].filter((e) => e.street.type === 'road' && e.street.en === 'Abovyan Street').map((edge) => ({ edge })).sort((a, b) => b.edge.length - a.edge.length)[0]
  let hits = 0,
    stopped = 0
  for (let round = 0; round < 12; round++) {
    const t = 0.35 + 0.05 * (round % 6),
      half = edge.street.w / 2 + 1,
      sx = edge.a.x + (edge.b.x - edge.a.x) * t,
      sz = edge.a.z + (edge.b.z - edge.a.z) * t,
      way = round % 2 ? 1 : -1
    const at = (s) => ({ x: sx - edge.nz * s * way, z: sz + edge.nx * s * way })
    const walker = { body: { pos: new m.T.Vector3(at(-half).x, w.p.y, at(-half).z) }, end: at(half), route: { cross: { way: { arms: [] }, waits: true, since: 0, to: at(half) } } }
    const { cross } = walker.route
    m.flow.onZebras.add(walker)
    let s = -half
    for (let k = 0; k < 900 && s < half; k++) {
      cross.since += 3
      w.step(1 / 20)
      const coming = w.drivers.some((v) => {
        if (!v.edge || v.rolling < 0.4) return false
        const u = walker.body.pos.x - v.car.pos.x,
          n = walker.body.pos.z - v.car.pos.z,
          ahead = u * v.hx + n * v.hz
        return ahead > -2.6 && ahead < v.rolling * 2.4 + 4 && Math.abs(u * v.hz - n * v.hx) < half * 2
      })
      if (cross.waits && !coming) cross.waits = false
      const next = at(s + 1)
      if (cross.waits || w.drivers.some((v) => m.flow.carOn(v, next.x, next.z))) continue
      s += 1.4 / 20
      walker.body.pos.set(at(s).x, w.p.y, at(s).z)
      const body = { x: walker.body.pos.x, z: walker.body.pos.z, y: w.p.y, u: [1, 0], v: [0, 1], l: 0.2, w: 0.2 }
      if (w.drivers.some((v) => v.edge && Math.abs(v.car.pos.y - w.p.y) < 3 && inside({ ...corners(v), y: 0 }, { ...body, y: 0 }))) hits++
      if (w.drivers.some((v) => v.edge && v.cause === 'walker' && v.rolling < 0.3)) stopped++
    }
    walker.route = null
    for (let k = 0; k < 100; k++) w.step(1 / 20)
  }
  assert.equal(hits, 0, 'a car drove through somebody on the zebra')
  assert.ok(stopped > 20, 'no car ever stopped')
  assert.equal(m.flow.onZebras.size, 0)
})

test('the masts of the traffic lights stand on the pavement, not over a round kerb', () => {
  let masts = 0
  const wrong = []
  for (const a of m.streets.signals.arms) {
    if (!a.edge) continue
    const mast = m.heads.mastOf(a)
    if (!mast) continue
    masts++
    const back = m.offCorner({ x: mast.x, z: mast.z }, 0.7)
    if (Math.hypot(back.x - mast.x, back.z - mast.z) > 0.05) wrong.push([a.x.toFixed(0), a.z.toFixed(0)])
  }
  assert.ok(masts > 250, `only ${masts} masts`)
  assert.deepEqual(wrong, [])
})

// ---- places that need no traffic: the plain network of the map ----
const net = makeNetwork(data)

test('Baghramyan and Arshakuniats have no strip in the middle: no lamp, bin, tree or stone', () => {
  const halves = [...new Set(net.edges.map((e) => e.street))].filter((s) => openMiddle(s))
  let checked = 0
  for (const s of halves) {
    for (const [x, z] of lampRow(s, net)) {
      const q = lampPost(x, z, false, net)
      if (q) assert.equal(middleOf(q.x, q.z, net), null, `a lamp in the middle at ${x.toFixed(0)}, ${z.toFixed(0)}`)
      if (middleOf(x, z, net)) checked++
    }
  }
  assert.ok(checked > 80, `${checked} places in the middle`)
  // The closest pavement behind the kerb still has its lamps.
  const lamps = halves.flatMap((s) => lampRow(s, net)).filter(([x, z]) => lampPost(x, z, false, net))
  assert.ok(lamps.length > 90, `${lamps.length} lamps left`)
})

test('blue and white blocks stand in the middle of Arshakuniats, between the lanes', () => {
  const list = []
  for (let i = -50; i < -44; i++)
    for (let j = 31; j < 39; j++) {
      const crossings = net.fixtures(i, j).filter((q) => q.kind === 'crossing')
      list.push(...barrier(net.features(i, j), (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j, crossings, net))
    }
  assert.ok(list.length > 90, `${list.length} blocks`)
  for (const q of list) {
    assert.ok(roadGap(q.x, q.z, net) > 0.4, `a block on the lane at ${q.x.toFixed(0)}, ${q.z.toFixed(0)}`)
    assert.ok(!list.some((o) => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 3.4), 'two blocks in one place')
  }
})

test('a yard never puts a car where one stands at the kerb already', () => {
  const box = (c, long, wide) => ({ x: c.x, z: c.z, y: 0, u: [Math.sin(c.yaw), Math.cos(c.yaw)], v: [Math.cos(c.yaw), -Math.sin(c.yaw)], l: long / 2, w: wide / 2 })
  let yard = 0,
    kerb = 0
  for (const [x, z] of [[-7238, 2166], [-6278, 3086], [-5800, 3250], [-6473, 2361], [-5561, 3022]]) {
    const i = Math.floor(x / size),
      j = Math.floor(z / size)
    const stand = kerbCars(net, i, j).map((q) => box(q, bodies[q.body].long, 1.75))
    kerb += stand.length
    for (const c of planYard(net, i, j).cars) {
      yard++
      assert.ok(!stand.some((q) => inside(q, box(c, bodies[c.look.body].long, bodies[c.look.body].wide))), `two cars at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`)
    }
  }
  assert.ok(yard > 20 && kerb > 40, `${yard} in yards, ${kerb} at kerbs`)
})

test('no beds and no sand on a court that was paved by hand', () => {
  // The tile with the most beds, paved from end to end.
  let best
  for (let i = -40; i < -34; i++) for (let j = 26; j < 32; j++) {
    const n = planYard(net, i, j).things.filter((t) => ['bed', 'sand', 'flowers', 'blocks'].includes(t.kind)).length
    if (!best || n > best.n) best = { i, j, n }
  }
  assert.ok(best.n > 2)
  const { i, j } = best,
    paved = [{ from: [i * size - 20, (j + 0.5) * size], to: [(i + 1) * size + 20, (j + 0.5) * size], width: size + 60 }]
  const things = planYard(net, i, j, [], [], undefined, undefined, paved).things
  assert.ok(!things.some((t) => ['bed', 'sand', 'flowers', 'blocks'].includes(t.kind)))
})

test('trunks and posts stop the player, but not on roads, paths and before doors', () => {
  const i = Math.floor(-6278 / size),
    j = Math.floor(3086 / size),
    items = net.features(i, j)
  const rows = streetRows(net, i, j, items)
  const list = rows.map(([x, z, h]) => [x, z, trunk(0, h)])
  assert.ok(list.length > 10 && list.every((q) => q[2] > 0.05 && q[2] < 0.45))
  const [x, z, r] = list[0]
  assert.deepEqual(firm([[x, z, r, 'tree']], { net, items, entries: [] }), [[x, z, r, 'tree', false]])
  assert.deepEqual(firm([[x, z, r]], { net, items, entries: [{ x: x + 1.5, z, nx: 1, nz: 0 }] }), [[x, z, r, undefined, true]], 'before a door only cars')
  const { edge } = net.nearest(x, z)
  assert.equal(firm([[(edge.a.x + edge.b.x) / 2, (edge.a.z + edge.b.z) / 2, 0.2]], { net, items, entries: [] }).length, 0, 'on the road')
  plant('test', [[x, z, r, 50]])
  assert.equal(postAt(x + r + 0.3, z, 0.24, 50), null)
  const push = postAt(x + r + 0.1, z, 0.24, 50)
  assert.ok(push.x > 0.1 && Math.abs(push.z) < 1e-6)
  assert.equal(postAt(x, z, 0.24, 60), null, 'on a bridge above')
  const tree = {}
  plant('test', [[x, z, r, 50, tree, true]])
  assert.equal(postAt(x, z, 0.24, 50), null, 'open for people')
  assert.ok(postAt(x, z, 0.24, 50, true), 'but not for a car')
  tree.down = {}
  assert.equal(postAt(x, z, 0.24, 50, true), null, 'knocked over')
  clear('test')
  assert.equal(postAt(x, z, 0.24, 50), null)
})

test('a lamp is solid where it stands, not where its light falls', () => {
  const post = { x: 10, z: 20 },
    [tree, lamp, mast] = stems([[1, 2, 8, 0]], [{ x: 10.9, z: 22.3, post }, { x: 5, z: 6 }])
  assert.deepEqual(lamp, [10, 20, 0.12, post])
  assert.deepEqual(mast.slice(0, 3), [5, 6, 0.12])
  assert.equal(tree[2], trunk(0, 8))
})

test('no tree and no bush on the slabs of an old lane or on a drive', () => {
  let lanes = 0
  for (let i = -51; i < -40; i++)
    for (let j = 16; j < 30; j++) {
      const items = net.features(i, j),
        old = items.filter((f) => f.type === 'road' && oldLane(f))
      if (!old.length) continue
      lanes += old.length
      const hard = paving(net, i, j, items),
        on = (x, z) => old.some((f) => f.pts.some((b, k) => {
          if (!k) return false
          const a = f.pts[k - 1], dx = b.x - a.x, dz = b.z - a.z
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
          return Math.hypot(x - a.x - t * dx, z - a.z - t * dz) < f.w / 2 + 2.2
        }))
      for (const [x, z] of wildPlants(net, i, j, items)) assert.ok(!on(x, z), `grass on the pavement at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      const { a, b } = { a: old[0].pts[0], b: old[0].pts[1] }
      assert.ok(hard((a.x + b.x) / 2, (a.z + b.z) / 2))
    }
  assert.ok(lanes > 10, `${lanes} old lanes`)
})

test('the lanterns with an iron wheel shine at night, one light for each lamp', () => {
  const kit = newKit(net, new Pen(true))
  kit.ground(-5760, 3234, 0).lantern({ x: 1, z: 2, turn: 20, style: 'wheel', lamps: [0, 6, 9] })
  const [[x, z, , style, bright]] = kit.lanterns
  assert.equal(style, 'wheel')
  assert.equal(bright.length, 3)
  for (const [a, y, b] of bright) {
    assert.ok(Math.abs(Math.hypot(a - x, b - z) - 0.98) < 1e-6)
    assert.ok(y - elevation(x, z) > 5.6 && y - elevation(x, z) < 6.4)
  }
})

test('the ground has no wall at the edges of the northern survey, and wheels feel the slope', () => {
  for (let k = 0; k <= 60; k++) {
    const z = -1500 - k * 45,
      x = -7150 + k * 95
    assert.ok(Math.abs(elevation(-7152.6, z) - elevation(-7151.4, z)) < 0.7, 'step at z ' + z)
    if (x < -1300) assert.ok(Math.abs(elevation(x, -3912.6) - elevation(x, -3911.4)) < 0.7, 'step at x ' + x)
  }
  const wheel = {}
  for (const [x, z] of [[-7400, -2100], [-6500, -4200]]) {
    elevation(x, z, wheel)
    assert.ok(Math.abs(wheel.gradeX - (elevation(x - 1, z) - elevation(x + 1, z)) / 2) < 0.01)
    assert.ok(Math.abs(wheel.grade - (elevation(x, z - 1) - elevation(x, z + 1)) / 2) < 0.01)
  }
})

test('nobody hangs washing or parks in front of the sports hall', () => {
  for (const i of [-62, -61]) for (const j of [17, 18]) {
    const plan = planYard(m.streets, i, j)
    for (const q of [...plan.things, ...plan.cars]) assert.ok(Math.hypot(q.x + 8786, q.z - 2614) > 38, q.kind + ' on the square')
  }
})

test('no garages, tables or washing on the strips that a rebuilt street has cleared', () => {
  const net = makeNetwork(data)
  reset()
  for (const [name, module] of [['arabkirmedical', medical], ['teryancourts', courts]]) accept(survey(name, module, net))
  const strips = sweptStrips()
  reset()
  assert.ok(!strips.length, 'the list is a live one, a yard asks for it when it is planned')
  const list = [...medical.clear, ...courts.clear].filter((q) => !q.keep?.includes('furniture'))
  const on = (x, z) =>
    list.some(({ from: [a, b], to: [c, d], width }) => {
      const u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
      return Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) < width / 2 - 0.6
    })
  let before = 0
  for (const [x, z] of [[-5221, 317], [-5664, 3434], [-5631, 3406]])
    for (const [a, b] of [[0, 0], [size / 2, 0], [-size / 2, 0], [0, size / 2], [0, -size / 2]]) {
      const i = Math.floor((x + a) / size),
        j = Math.floor((z + b) / size)
      const found = (strips) => {
        const plan = planYard(net, i, j, [], [], undefined, undefined, strips)
        return [...plan.things, ...plan.cars].filter((q) => on(q.x, q.z)).map((q) => q.kind ?? 'car')
      }
      before += found([]).length
      assert.deepEqual(found(list), [])
      // A strip may keep what stood there.
      assert.equal(found(list.map((q) => ({ ...q, pave: false, keep: ['furniture'] }))).length, found([]).length)
    }
  assert.ok(before > 5, 'nothing stood there anyway')
})

test('no bench and no sign stands before a door built by hand', () => {
  const net = makeNetwork(data)
  reset()
  const doors = [['isakovtowers', towers], ['isakovkievyan', kievyan]].flatMap(([name, module]) => {
    const s = survey(name, module, net)
    accept(s)
    net.registerSite(frame(0, 0, 0), s.solids)
    return s.doors
  })
  assert.ok(doors.length > 20 && doors.every((d) => Math.abs(Math.hypot(d.nx, d.nz) - 1) < 1e-6))
  for (const key of new Set(doors.map((d) => Math.floor(d.x / size) + ',' + Math.floor(d.z / size)))) {
    const [i, j] = key.split(',').map(Number),
      owns = (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j
    const items = net.features(i, j),
      recorded = net.fixtures(i, j)
    const entries = items.flatMap((b) => b.profile?.entrances ?? []).concat(livingDoors(i * 2000 + j))
    const things = streetThings({ i, j, items, crossings: recorded.filter((q) => q.kind === 'crossing'), entries, trees: [], boxes: [], posts: tilePoles(items, owns, net), owns, free: () => true, recorded: recorded.filter((q) => q.kind !== 'crossing') }, net)
    for (const q of things)
      for (const d of doors) {
        const out = (q.x - d.x) * d.nx + (q.z - d.z) * d.nz
        assert.ok(out < -1 || out > 2.5 || Math.abs((q.x - d.x) * d.nz - (q.z - d.z) * d.nx) > 1.1, `${q.kind} at ${q.x.toFixed(1)} ${q.z.toFixed(1)}`)
      }
  }
  reset()
})

test('limed rows and shrubs line the long roads to the west', () => {
  const { streets: net } = m
  const names = ['Admiral Isakov Avenue', 'Tsitsernakaberd Highway'],
    count = { [names[0]]: 0, [names[1]]: 0 },
    long = { [names[0]]: 0, [names[1]]: 0 },
    tiles = new Set()
  let shrubs = 0
  for (const e of net.edges) {
    if (!names.includes(e.street.en)) continue
    long[e.street.en] += e.length
    assert.ok(limed(e.street))
    for (let t = 0; t <= e.length; t += 30) tiles.add(Math.floor((e.a.x + e.nx * t) / size) + ',' + Math.floor((e.a.z + e.nz * t) / size))
  }
  for (const key of tiles) {
    const [i, j] = key.split(',').map(Number),
      items = net.features(i, j),
      paths = items.filter((f) => f.type === 'path' || f.type === 'driveway')
    const rows = streetRows(net, i, j, items).filter(([x, z]) => names.includes(net.nearest(x, z).edge.street.en))
    for (const [x, z] of rows) {
      count[net.nearest(x, z).edge.street.en]++
      assert.ok(roadGap(x, z, net) > 0.7, `tree on the road at ${x} ${z}`)
      for (const f of paths)
        for (let n = 1; n < f.pts.length; n++) {
          const a = f.pts[n - 1],
            b = f.pts[n],
            u = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1)))
          assert.ok(Math.hypot(x - a.x - u * (b.x - a.x), z - a.z - u * (b.z - a.z)) > f.w / 2 + 0.6, `tree on a footpath at ${x} ${z}`)
        }
    }
    const hard = paving(net, i, j, items)
    for (const [x, z, , kind] of lowPlants(net, i, j, items)) if (names.includes(net.nearest(x, z).edge.street.en) && kind === kinds.bush) shrubs += hard(x, z, 0.3) ? -1000 : 1
  }
  assert.equal(streetTree({ en: names[0] }), kinds.elm)
  // One tree for less than eight metres of a carriageway, twelve on the highway with its car parks.
  assert.ok(long[names[0]] / count[names[0]] < 8, 'Isakov: ' + count[names[0]])
  assert.ok(long[names[1]] / count[names[1]] < 12, 'highway: ' + count[names[1]])
  assert.ok(shrubs > 200, shrubs + ' shrubs')
})

test('grape vines lose their leaves in winter, ivy keeps them', () => {
  // Six more than the square of the picture: bare in winter, see leafMapping in materials.js.
  for (const [falls, stays] of [['vine', 'dense'], ['shoots', 'twigs'], ['crown', 'clump']]) assert.equal(leafRegions[falls], leafRegions[stays] + 6)
  const kit = newKit(m.streets, new Pen()),
    p = vines.places[0]
  vines.build(Object.assign(kit.ground(...p.spot, p.look), {}), p)
  const seen = new Set(kit.pen.leaf.kind.slice(0, kit.pen.leaf.count))
  assert.ok(seen.has(leafRegions.vine) && seen.has(leafRegions.shoots) && !seen.has(leafRegions.dense), [...seen].join())
})
