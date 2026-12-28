// The team's specification of the traffic of Yerevan, December 2026: which cars, how many
// of each kind, where, and what they look like.
import test from 'node:test'
import assert from 'node:assert/strict'
import { cab, cyberLook, dress, factor, groups, isElectric, lookOf, members, paintOf, chance, pickCab, pickCar, plates, plateText, shares, skins, zoneAt } from '../src/carMix.js'
import { bays, bayLook, allowed, due, most, round, whereabouts, lap } from '../src/cyberWatch.js'
import { bodies } from '../src/carBodies.js'
import { roads, crossing } from './trafficBench.js'

const near = (value, wanted, play, text) => assert.ok(Math.abs(value - wanted) <= play, `${text}: ${value.toFixed(3)}, wanted ${wanted}`)
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i))
const part = (list, is) => list.filter(is).length / list.length
const kinds = Object.fromEntries(Object.entries(members).map(([g, list]) => [g, new Set(list.map(([n]) => n))]))
const inRange = (plate, kind) => plate >= plates[kind][0] && plate < plates[kind][0] + plates[kind][1]

test('the five groups have their weights, and every car in them can be drawn', () => {
  assert.deepEqual(groups, { A: 25, B: 22, C: 20, D: 15, E: 10 })
  for (const list of Object.values(members)) for (const [name] of list) assert.ok(bodies[name], name)
  assert.ok(new Set(Object.values(members).flatMap((l) => l.map(([n]) => n))).size >= 25)
  // Among the taxis the proportions that were given: Qin 40, Forte and K5 35, Camry 15, Astra 10.
  const share = Object.fromEntries(members.D),
    rest = 100 - share.hongqi
  near(share.qin / rest, 0.4, 0.01, 'Qin')
  near((share.forte + share.k5) / rest, 0.35, 0.01, 'Forte and K5')
  near(share.camry / rest, 0.15, 0.01, 'Camry')
  near(share.astra / rest, 0.1, 0.01, 'Astra')
})

test('each district has its cars', () => {
  const at = { opera: [-6250, 3000], arabkir: [-6300, 500], kond: [-7100, 3300], sari: [-5000, 5800] }
  assert.equal(zoneAt(...at.opera), 'centre')
  assert.equal(zoneAt(...at.arabkir), 'outer')
  assert.equal(zoneAt(...at.kond), 'narrow')
  assert.equal(zoneAt(...at.sari), 'narrow')
  assert.deepEqual([factor('centre', 'C', 'id4'), factor('centre', 'D', 'qin'), factor('centre', 'E', 'rx'), factor('centre', 'A', 'lada07'), factor('centre', 'A', 'astra')], [2, 1.5, 1.5, 0.1, 0.1])
  assert.deepEqual([factor('outer', 'A', 'w211'), factor('outer', 'B', 'camry'), factor('outer', 'D', 'qin')], [1.8, 1.2, 1])
  const share = (zone, is) => {
    const list = shares(zone)
    return list.filter(([[g, b]]) => is(g, b)).reduce((n, [, k]) => n + k, 0) / list.reduce((n, [, k]) => n + k, 0)
  }
  assert.ok(share('centre', (g) => g === 'C') > 1.8 * share('outer', (g) => g === 'C'))
  assert.ok(share('outer', (g, b) => b === 'lada07') > 8 * share('centre', (g, b) => b === 'lada07'))
  // In Kond and Sari Tagh only what gets round the corners.
  for (const [[group, body]] of shares('narrow')) assert.ok(group !== 'D' && bodies[body].long < 4.8 && !['l9', 'cyber', 'gclass'].includes(body), body)
  for (const zone of ['centre', 'outer', 'narrow']) for (const [[, body]] of shares(zone)) assert.ok(body !== 'cyber' && !bodies[body].bus)
})

test('of a hundred cars 35 are white, 25 black, 20 grey and 20 have a colour', () => {
  const tone = (hex) => {
    const c = [hex >> 16, (hex >> 8) & 255, hex & 255],
      [lo, hi] = [Math.min(...c), Math.max(...c)]
    return hi - lo > 18 ? 'colour' : lo > 0xc6 ? 'white' : hi < 0x2c ? 'black' : 'grey'
  }
  const cars = many(30000, (i) => tone(paintOf('camry', chance(i, 7), chance(i, 8))))
  for (const [name, wanted] of [['white', 0.35], ['black', 0.25], ['grey', 0.2], ['colour', 0.2]]) near(part(cars, (t) => t === name), wanted, 0.015, name)
})

test('plates, foil on the windows, worn paint and mended bumpers', () => {
  const cars = ['centre', 'outer'].flatMap((zone) => many(12000, (i) => pickCar(i, zone)))
  for (const { body, cab, plate, foil } of cars) {
    assert.ok(foil >= 0 && foil <= 1)
    if (cab) assert.ok(inRange(plate, 'yellow'))
    else if (isElectric(body)) assert.ok(inRange(plate, 'electric'), body)
    else assert.ok(inRange(plate, 'civil') || (inRange(plate, 'wish') && ['gclass', 'rx'].includes(body)), body)
    if (body === 'gclass') assert.ok(inRange(plate, 'wish'))
  }
  const own = cars.filter((c) => !c.cab)
  near(part(own, (c) => c.foil > 0.4), 0.3, 0.06, 'dark windows')
  const old = own.filter((c) => kinds.A.has(c.body)),
    bought = many(8000, (i) => dress('B', 'fusion', i))
  near(part(old, (c) => c.wear > 0), 0.3, 0.03, 'faded paint')
  near(part(bought, (c) => c.odd || c.dent), 0.15, 0.02, 'a panel of another car, or dents')
  const tight = (body) => part(many(4000, (i) => lookOf(body, i)), (c) => c.foil > 0.4)
  assert.ok(tight('niva') > tight('elantra') * 1.5 && tight('gclass') > tight('malibu') * 2 && tight('w211') > tight('camry') * 1.4, 'old and expensive ones have it more often')
  for (let k = 0; k < 48; k++) assert.ok(plateText(k).startsWith('00 '))
})

test('all taxis are white with the small foil of the firm, and only the electric ones say so', () => {
  const cabs = many(8000, pickCab)
  for (const c of cabs) {
    assert.ok(inRange(c.plate, 'yellow'))
    assert.equal(c.color, 0xdcddda)
    assert.ok((isElectric(c.body) ? [skins.go, skins.goNight] : [skins.taxi]).includes(c.skin), c.body)
  }
  near(part(cabs.filter((c) => isElectric(c.body)), (c) => c.skin === skins.go), 0.5, 0.03, 'with the wave')
  assert.equal(cab('qin', 5).cab, true)
})

test('three of ten Nivas are tuned, few of those are black or white and play music', () => {
  const nivas = many(12000, (i) => lookOf('niva', i)),
    tuned = nivas.filter((c) => c.body === 'nivaUp'),
    loud = tuned.filter((c) => c.music)
  near(tuned.length / nivas.length, 0.3, 0.02, 'tuned')
  near(loud.length / tuned.length, 0.25, 0.03, 'with music')
  for (const c of tuned) assert.equal(c.foil, 1)
  for (const c of loud) assert.ok([0x141518, 0xdcddda].includes(c.color) && c.music >= 1 && c.music <= 3)
  assert.deepEqual(new Set(loud.map((c) => c.music)), new Set([1, 2, 3]))
  // Everything else is quiet, and in the whole traffic they stay a rare thing.
  for (const zone of ['centre', 'outer']) {
    const all = many(20000, (i) => pickCar(i, zone)),
      share = part(all, (c) => c.music)
    assert.ok(share > 0.0005 && share < 0.008, `${zone}: ${share}`)
    assert.ok(all.every((c) => !c.music || c.body === 'nivaUp'))
  }
})

test('there are four pickups of steel in the city, all in the middle of the centre', async () => {
  assert.equal(most, 4)
  const looks = many(20, cyberLook)
  near(part(looks, (c) => c.skin === skins.matte), 0.2, 0.001, 'matt black')
  for (const c of looks) assert.ok(c.body === 'cyber' && (inRange(c.plate, 'electric') || inRange(c.plate, 'wishElectric')))
  for (const [x, z] of [...bays, ...round]) assert.ok(allowed(x, z), `${x}, ${z}`)
  // The two that drive are always half a round apart.
  for (let t = 0; t < 400; t += 7) {
    const [a, b] = [0, 1].map((k) => whereabouts(k, t))
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 60)
    assert.ok(!due(0, t, { x: -6300, z: 500 }), 'none in Arabkir')
  }
  assert.ok(lap > 1000)

  // Two are parked, exactly in their places and with room before and behind.
  const m = await roads(),
    plan = m.traffic.cityKerbs([]),
    spots = m.streets.edges.filter((e) => e.street.type === 'road').flatMap((e) => plan.spots(e)),
    parked = spots.filter((s) => s.body === 'cyber')
  assert.equal(parked.length, bays.length)
  for (const s of parked) {
    assert.ok(bayLook(s.x, s.z))
    for (const o of spots) {
      if (o === s) continue
      const dx = o.x - s.x,
        dz = o.z - s.z
      if (Math.abs(dx) > 12 || Math.abs(dz) > 12) continue
      const along = Math.abs(dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw)),
        across = Math.abs(dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw))
      assert.ok(across > 1.9 || along > (bodies.cyber.long + bodies[o.body].long) / 2 + 0.05, `stands ${along.toFixed(2)} m from a ${o.body}`)
    }
  }

  // No car at the kerb stands in the next one, and none is too long for its place.
  let tight = 0
  for (const e of m.streets.edges) {
    const list = e.street.type === 'road' ? plan.spots(e) : []
    for (const [k, s] of list.entries())
      for (const o of list.slice(0, k)) if (o.dir === s.dir && Math.hypot(o.x - s.x, o.z - s.z) < (bodies[s.body].long + bodies[o.body].long) / 2) tight++
  }
  assert.equal(tight, 0)

  // In traffic they come only where they belong, whoever waits for them. The buses too:
  // the big ones by timetable (busLines.test.js), the trolleybuses under their wires.
  const watch = (x, z, seconds) => {
    const w = crossing(m, { x, z }),
      seen = { cyber: 0, minibus: 0, trolley: 0 }
    let lost = 0
    for (let i = 0; i < seconds * 30; i++) {
      w.step(1 / 30)
      if (i % 30) continue
      for (const v of w.drivers) {
        if (!v.edge) continue
        if (v.cyber != null) {
          seen.cyber++
          if (!allowed(v.car.pos.x, v.car.pos.z)) lost++
        }
        if (v.bus === 'minibus') seen.minibus++
        if (v.bus === 'trolley') seen.trolley++
      }
    }
    return { ...seen, lost }
  }
  const square = watch(-6010, 3560, 230),
    arabkir = watch(-6560, 700, 60)
  assert.ok(square.cyber > 0, 'one meets a pickup near Northern Avenue')
  assert.ok(square.lost <= square.cyber * 0.1, `${square.lost} of ${square.cyber} outside`)
  assert.equal(square.minibus, 0, 'no old minibuses in the centre')
  assert.equal(arabkir.cyber, 0)
  assert.ok(arabkir.minibus > 0, 'minibuses drive in the outer districts')
  assert.ok(arabkir.trolley > 0, 'trolleybuses keep to their wires')
})
