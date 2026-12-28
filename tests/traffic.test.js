// What one notices of the traffic: which cars there are, where they stand, and that
// they get through the city without a jam or driving into each other.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roads, crossing } from './trafficBench.js'

const m = await roads()
const { streets, types, shapes, bodies, about, lamp } = m
const { hypot, abs, max, min } = Math
const plan = m.traffic.cityKerbs([])
const inner = streets.edges.filter((e) => e.street.type === 'road' && hypot(e.a.x + 6150, e.a.z - 3300) < 1500)
const parked = inner.flatMap((e) => plan.spots(e))
const seconds = (world, n, each) => {
  for (let i = 0; i < n * 30; i++) {
    world.step(1 / 30)
    each?.(i / 30)
  }
}

test('the cars at the kerbs are those of Yerevan: mostly without a colour, and every kind is there', () => {
  // Every kind of car the game asks for by its old number, except the red one of the story.
  for (let i = 0; i < 7; i++)
    for (let k = 0; k < 60; k++) {
      const body = types.bodyFor(i, k, { color: 0xf0f0f0 })
      assert.ok(bodies[body], 'number ' + i)
    }
  for (const red of types.storyReds) assert.equal(types.bodyFor(0, 1, { color: red }), null)
  const private_ = parked.filter((s) => !s.cab),
    quiet = private_.filter(({ color }) => {
      const c = [color >> 16, (color >> 8) & 255, color & 255]
      return max(...c) - min(...c) < 24
    })
  assert.ok(quiet.length / private_.length > 0.72, 'white, black, silver and grey: ' + quiet.length / private_.length)
  assert.ok(new Set(parked.map((s) => s.body)).size >= 26, 'nearly all kinds')
  // Taxis earn, they rarely stand. Nivas that play music are a find.
  assert.ok(parked.filter((s) => s.cab).length / parked.length < 0.12)
  const loud = parked.filter((s) => s.music)
  assert.ok(loud.length > 0 && loud.length / parked.length < 0.01, String(loud.length))
})

test('the bodies that stand in until the drawn cars are loaded are solid and simple from afar', () => {
  for (const [name, body] of Object.entries(bodies)) {
    const b = body.like ?? body.facts ?? body,
      count = []
    for (const level of [0, 1, 2]) {
      const g = shapes.buildBody(b, level),
        p = g.attributes.position
      for (const v of p.array) assert.ok(Number.isFinite(v), name)
      g.computeBoundingBox()
      const { min: lo, max: hi } = g.boundingBox
      assert.ok(abs(hi.z - lo.z - b.long) < (name === 'trolley' ? 1.2 : 0.35), name + ' is as long as it should be')
      assert.ok(lo.y > -0.06 && lo.y < 0.12, name + ' stands on its wheels')
      if (name !== 'trolley') assert.ok(hi.y < b.high + 0.45, name)
      count.push(g.index.count / 3)
    }
    assert.ok(count[0] < 10500 && count[1] < 1700 && count[2] < 480, name + ' ' + count)
  }
})

test('number plates begin with 00, and only the services, the lines and one taxi firm are named', () => {
  for (let k = 0; k < 48; k++) assert.match(m.mix.plateText(k), /^00 [A-Z]{2} \d{3}$/)
  const text = (n) => readFileSync(new URL('../src/' + n + '.js', import.meta.url), 'utf8'),
    skins = text('carSkins')
  // The firm is one line, so that it can be renamed or left out.
  assert.equal(skins.match(/^const firm = /gm).length, 1)
  const known = ['00 ', 'AM', 'էլեկտրո', '086', 'POLICE', 'ՊԱՐԵԿԱՅԻՆ ԾԱՌԱՅՈՒԹՅՈՒՆ', 'ՊԱՐԵԿ']
  for (const file of [skins, ...['carPaint', 'carShapes', 'carBuses', 'carRig', 'vehicles'].map(text)])
    for (const [, words] of file.matchAll(/fillText\('([^']+)'/g)) assert.ok(known.includes(words), words)
})

test('parked cars leave crossings, zebras, bus stops and corners free', () => {
  assert.ok(parked.length > 2200, 'cars stand along most streets of the centre')
  const seen = new Set(),
    zebras = []
  for (const e of inner) {
    const key = [Math.floor(e.a.x / 144), Math.floor(e.a.z / 144)]
    if (seen.has(key.join())) continue
    seen.add(key.join())
    zebras.push(...streets.fixtures(...key).filter((q) => q.kind === 'crossing'))
  }
  for (const s of parked) {
    const { edge } = s
    assert.ok(!zebras.some((q) => abs(q.x - s.x) < 6 && abs(q.z - s.z) < 6 && hypot(q.x - s.x, q.z - s.z) < 5), 'on a zebra: ' + edge.street.en)
    assert.ok(!streets.contact(s.x, s.z, 0.6), 'in a wall: ' + edge.street.en)
    for (const node of [edge.a, edge.b])
      if (node.links.length > 2 && node.links.some(({ edge: o }) => o !== edge && o.street.type === 'road' && o.street.w > 6 && abs(o.nx * edge.nz - o.nz * edge.nx) > 0.6))
        assert.ok(hypot(node.x - s.x, node.z - s.z) > 7, 'in a crossing: ' + edge.street.en)
    for (const stop of plan.busStops(edge)) {
      if (stop.dir !== s.dir) continue
      const along = s.dir > 0 ? s.s : edge.length - s.s
      assert.ok(stop.along - along > 20 || along - stop.along > 6, 'on a bus stop: ' + edge.street.en)
    }
  }
})

test('beside parked cars there is always a lane to drive through', () => {
  for (const e of inner) {
    const spots = plan.spots(e)
    if (!spots.length) continue
    for (const dir of e.street.one ? [1] : [1, -1]) {
      const lanes = plan.open(e, dir)
      assert.ok(lanes.length, e.street.en)
      for (const offset of lanes)
        for (const s of spots) {
          const across = ((s.z - e.a.z) * e.nx - (s.x - e.a.x) * e.nz) * dir
          assert.ok(abs(across - offset) > 1.95, `${e.street.en}: ${abs(across - offset).toFixed(2)} m`)
        }
    }
    // The two directions stay apart.
    if (!e.street.one) assert.ok(min(...plan.open(e, 1)) + min(...plan.open(e, -1)) > 2.1, e.street.en)
  }
})

const places = [
  ['Mashtots', -6684, 3547],
  ['Abovyan', -6122, 3650],
  ['Khanjyan', -5490, 4078],
]
for (const [name, x, z] of places)
  test('traffic at ' + name + ' keeps moving, and nobody waits for ever', () => {
    const w = crossing(m, { x, z }),
      since = new Map()
    let on = 0,
      roll = 0,
      n = 0,
      crash = 0,
      longest = 0
    const last = new Map()
    seconds(w, 150, (t) => {
      for (const v of w.drivers) {
        const near = v.edge && hypot(v.car.pos.x - x, v.car.pos.z - z)
        if (!v.edge || v.rolling > 0.3) since.delete(v)
        else if (!since.has(v)) since.set(v, t)
        else longest = max(longest, t - since.get(v))
        // Nothing jumps where one can see it.
        const p = last.get(v)
        if (v.edge && p && p.near < 90 && near < 90) assert.ok(hypot(v.car.pos.x - p.x, v.car.pos.z - p.z) < 1.4, 'a car jumps')
        last.set(v, { x: v.car.pos.x, z: v.car.pos.z, near: v.edge ? near : Infinity })
      }
      if (Math.round(t * 30) % 30) return
      const list = w.drivers.filter((v) => v.edge)
      n++
      on += list.length
      roll += list.filter((v) => v.rolling > 0.3 || v.cause === 'light').length
      for (let a = 0; a < list.length; a++)
        for (let b = 0; b < a; b++) if (hypot(list[a].car.pos.x - list[b].car.pos.x, list[a].car.pos.z - list[b].car.pos.z) < 1.8) crash++
    })
    assert.ok(on / n > 40, 'the avenue is busy: ' + on / n)
    assert.ok(roll / on > 0.4, 'most cars roll: ' + roll / on)
    assert.ok(longest < 90, 'somebody waited ' + longest)
    assert.ok(crash / n < 0.9, 'cars drive into each other: ' + crash / n)
  })

test('where two streets cross without a light, one waits for the other', () => {
  const ways = m.crossingPlan()
  // The city has an underpass there, our streets lie flat and cross.
  const flat = inner.filter((e) => e.street.en === 'Khanjyan Street' && ways.cuts(e).length)
  assert.ok(flat.length > 1)
  const e = flat.find((q) => hypot(q.a.x + 5533, q.a.z - 4091) < 60),
    [cut] = ways.cuts(e),
    other = inner.find((q) => q.street.en === 'Vardanants Street' && ways.cuts(q).some((c) => c.t === cut.t))
  const at = (edge, along) => ({ edge, dir: 1, along, hx: edge.nx, hz: edge.nz, rolling: 5, wait: 0 })
  const first = at(e, cut.from - 2),
    second = at(other, ways.cuts(other)[0].from - 2)
  const enter = (v, now) => ways.enter(v, ways.ahead(v, 0), now, 0)
  assert.equal(enter(first, 10), true)
  assert.equal(enter(second, 10.1), false)
  // Who has waited gets his turn, even when more cars come behind the first.
  cut.t.last = 20.5
  const third = at(e, cut.from - 2)
  assert.equal(enter(third, 20.6), false)
  assert.equal(enter(second, 21.2), true)
})

test('red lights hold, and buses halt at their posts', () => {
  const w = crossing(m, { x: -7300, z: 972 })
  let halts = 0,
    crossed = 0,
    looked = 0
  const before = new Map(),
    { arms, time } = streets.signals
  seconds(w, 120, () => {
    const now = streets.signals.time
    for (const v of w.drivers) {
      if (v.bus && v.dwell > 0) halts++
      const arm = v.edge && !v.arc && arms.find((a) => a.edge === v.edge && a.dir === v.dir)
      // Metres from the bumper to the white line.
      const left = arm ? v.edge.length - v.along - arm.back - 2.5 - max(0, v.long > 7 ? v.long / 2 - 2.3 : 0) : null
      const was = before.get(v)
      if (arm && was?.arm === arm && was.left > 0 && left <= 0) {
        looked++
        if (lamp(arm, now) === 2 && lamp(arm, now - 0.6) === 2) crossed++
      }
      before.set(v, { arm, left })
    }
  })
  assert.ok(streets.signals.time > time + 100)
  assert.ok(halts > 60, 'a bus stood at a stop')
  assert.ok(looked > 10 && crossed === 0, `${crossed} of ${looked} drove at red`)
})

test('a walker meets real cars at the kerb: he can bump into them and drive them away', () => {
  const spot = parked.find((s) => s.edge.street.en === 'Abovyan Street' && s.body !== 'cyber')
  const side = s2(spot, 1.6)
  const w = crossing(m, { x: side.x, z: side.z, cars: 4 })
  seconds(w, 0.3)
  const real = w.fleet.find((v) => v.kerb && v.spot?.key === spot.key)
  assert.ok(real, 'a real car stands in the picture')
  assert.ok(abs(real.car.pos.y - m.elevation(spot.x, spot.z)) < 0.1, 'and is offered beside it')
  assert.equal(real.car.name, types.nameOf(spot.body))
  assert.equal(real.car.group.visible, false)
  // Get in, as traffic().claim does.
  w.fleet.splice(w.fleet.indexOf(real), 1)
  real.wake()
  w.garage.push(real.car)
  assert.equal(real.car.group.visible, true)
  assert.ok(!w.parked.shown.has(spot.key), 'the picture is gone')
  w.active = real.car
  real.car.pos.x += 60
  w.p.copy(real.car.pos)
  seconds(w, 0.3)
  assert.ok(!w.parked.shown.has(spot.key), 'and does not come back while one sees it')
  // Further away no car is offered that is out of reach.
  const far = w.fleet.filter((v) => v.kerb && v.spot && hypot(v.car.pos.x - w.p.x, v.car.pos.z - w.p.z) > 6)
  w.active = null
  seconds(w, 0.2)
  for (const v of far) if (v.spot) assert.ok(w.p.y - v.car.pos.y > 2.3)
})
function s2(spot, d) {
  const { edge, dir } = spot
  return { x: spot.x - edge.nz * dir * d, z: spot.z + edge.nx * dir * d }
}

test('nobody is asked to drive a bus, and nobody walks through one', () => {
  const w = crossing(m, { x: -6684, z: 3547 })
  seconds(w, 8)
  // The numbered ones come by timetable, see busLines.test.js.
  const buses = w.fleet.filter((v) => v.bus && v.edge)
  assert.ok(buses.length >= 2)
  for (const v of buses) {
    assert.ok(v.car.pos.y < v.stand.position.y - 20, 'its middle lies deep')
    const parts = w.fleet.filter((o) => o.part === v)
    assert.ok(parts.length >= 2)
    for (const { car } of parts) {
      assert.ok(v.stand.position.y - car.pos.y > 2.35, 'too low to be offered')
      assert.ok(car.pos.y + car.roof * 0.58 > v.stand.position.y + 1.4, 'high enough to stop a walker')
    }
    const reach = max(...parts.map(({ car }) => hypot(car.pos.x - v.stand.position.x, car.pos.z - v.stand.position.z))) + 2.28
    assert.ok(abs(reach - v.long / 2) < 0.4, v.bus)
  }
})

test('lamps: brake lights when slowing down, indicators before a turn', () => {
  const w = crossing(m, { x: -6122, z: 3650 })
  let slow = 0,
    lit = 0,
    turns = 0,
    shown = 0
  const speed = new Map(),
    arcs = new Set()
  seconds(w, 60, () => {
    for (const v of w.drivers) {
      if (!v.edge || !v.car.group.visible) continue
      if (speed.get(v) - v.rolling > 0.12) {
        slow++
        if (v.car.braking) lit++
      }
      speed.set(v, v.rolling)
      if (v.arc && !arcs.has(v.arc) && v.arc.q > 0) {
        arcs.add(v.arc)
        turns++
        if (Math.sign(v.car.signal) === Math.sign(v.bend) || v.arc.over) shown++
      }
    }
  })
  assert.ok(slow > 20 && lit / slow > 0.9, `${lit} of ${slow}`)
  assert.ok(turns > 5 && shown / turns > 0.9, `${shown} of ${turns}`)
})

test('side streets are calmer than avenues', () => {
  const all = streets.edges.filter((e) => m.traffic.weighOf(e) > 0),
    of = (c) => {
      const list = all.filter((e) => about(e.street).cls === c)
      return list.reduce((n, e) => n + m.traffic.weighOf(e), 0) / list.reduce((n, e) => n + e.length, 0)
    }
  assert.ok(of('A') > of('B') * 1.3 && of('B') > of('C') * 1.3 && of('C') > of('D') * 1.8)
})

test('after a journey over the map the new street is busy at once', () => {
  const w = crossing(m, { x: -6684, z: 3547 })
  seconds(w, 2)
  w.p.set(-6152, 0, 2472)
  w.p.y = m.elevation(w.p.x, w.p.z)
  seconds(w, 1)
  const near = w.drivers.filter((v) => v.edge && hypot(v.car.pos.x - w.p.x, v.car.pos.z - w.p.z) < 90)
  assert.ok(near.length > 8, 'cars close by: ' + near.length)
})
