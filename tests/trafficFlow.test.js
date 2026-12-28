import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { followGap, lanes } from '../src/junctions.js'
import { beaconGlow, services, trafficModels, serviceAxles, serviceBody } from '../src/serviceFleet.js'
import { Vector3 } from 'three'
import { carsAround, overlapOf, ownSide, lanePlan, leaveRoad, bumperGap, trafficRoom, responding, onShift } from '../src/trafficFlow.js'

const network = makeNetwork(data)
const road = (x, z) => network.nearest(x, z).edge
function car(edge, order, along, side) {
  const pos = {
    x: edge.a.x + edge.nx * along - edge.nz * side,
    y: 0,
    z: edge.a.z + edge.nz * along + edge.nx * side,
  }
  return { edge, dir: 1, order, car: { pos }, along, rolling: 4 }
}
test('Abovyan at the square gives one of two level drivers the gap, then releases the other', () => {
  const edge = road(-6226, 3759)
  assert.equal(edge.street.en, 'Abovyan Street')
  const plan = lanePlan([])
  const options = lanes(edge.street, 1)
  assert.equal(options.length, 2)
  const remaining = 7.4
  const [a, b] = options.map((side, i) => car(edge, i, edge.length - remaining, side))
  const space = (v, o) => trafficRoom(v, o, edge.nx, edge.nz, plan.mergeDistance(v), Infinity)
  assert.ok(Math.abs(plan.mergeDistance(a) - remaining) < 0.01)
  assert.equal(space(a, b), Infinity)
  assert.ok(space(b, a) < 0.42)
  const wait = followGap(0, 6, space(b, a) - 0.4, 0.03)
  assert.equal(wait.rolling, 0)
  a.car.pos.x += edge.nx * 8
  a.car.pos.z += edge.nz * 8
  assert.ok(space(b, a) > 1.5)
  a.car.pos.y = 5
  assert.equal(space(b, a), Infinity)
})
test('A parked row takes the kerb lane out of circulation. A parallel pavement does not.', () => {
  const edge = road(-5811, 3294)
  assert.equal(edge.street.en, 'Abovyan Street')
  assert.equal(lanes(edge.street, 1).length, 3)
  const parked = car(edge, 1, 8, 4.3).car
  assert.equal(lanePlan([parked]).count(edge, 1), 2)
  assert.equal(lanePlan([car(edge, 2, 8, 7.3).car]).count(edge, 1), 3)
  const prev = road(-5799, 3287)
  const plan = lanePlan([parked])
  const at = car(prev, 3, prev.length, 3.46)
  assert.ok(plan.shift(at, 3.46) < 0.05)
})
test('Drivers wait before the tight Sakharov turn and resume when the ring clears', () => {
  const feeder = road(-5838, 3584),
    ring = road(-5833, 3585)
  assert.equal(feeder.street.en, 'Pushkin Street')
  assert.equal(ring.street.en, 'Sakharov Square')
  const plan = lanePlan([])
  const waiting = car(feeder, 1, feeder.length - 7.2, 1.8)
  waiting.entry = plan.driveway(waiting)
  const passing = car(ring, 2, 0.15, 0)
  const space = () =>
    trafficRoom(waiting, passing, feeder.nx, feeder.nz, plan.mergeDistance(waiting), Infinity)
  assert.ok(space() < 0.05)
  passing.car.pos.x += 40
  assert.equal(space(), Infinity)
})
test('Evening keeps the full traffic pool. Night admits fewer cars, retaining all three services and the Niva.', () => {
  const pool = [0, 1, 2, 3].map((phase) =>
    Array.from({ length: 32 }, (_, i) => onShift(i, phase, trafficModels[i]?.kind)),
  )
  const totals = pool.map((shift) => shift.filter(Boolean).length)
  assert.equal(totals[2], 32)
  assert.ok(totals[3] < totals[1] && totals[1] < totals[0] && totals[0] <= 32)
  for (const shift of pool) for (const slot of Object.keys(trafficModels)) assert.ok(shift[slot])
})
test('Emergency lights have separate shifts and ordinary cars have none', () => {
  const active = new Set()
  for (let t = 0; t < 216; t += 0.25) {
    const on = Object.values(services).filter((spec) => responding(spec.kind, t))
    assert.ok(on.length <= 1)
    if (on.length) active.add(on[0].kind)
    assert.equal(responding('niva', t), false)
    assert.equal(responding(undefined, t), false)
  }
  assert.equal(active.size, 3)
  for (const spec of Object.values(services)) {
    // Police and ambulance are cars of the fleet, only their light is a part of its own.
    const g = spec.bar ? beaconGlow(spec) : serviceBody(spec, () => null, serviceAxles(spec), [], [], [])
    const bar = g.getObjectByName('Roof beacons')
    assert.equal(bar.visible, false)
    g.userData.beacon(true, 1.25)
    assert.equal(bar.visible, true)
    assert.ok(bar.geometry.attributes.position.getY(0) > 1.5)
    g.userData.beacon(false, 0)
    assert.equal(bar.visible, false)
  }
})
test('A driver yields to an approaching ambulance but an ambulance still waits behind a vehicle or at a red light', () => {
  const a = { nx: 1, nz: 0, length: 80, a: { x: 0, z: 0 } },
    b = { nx: 0, nz: 1, length: 80, a: { x: 10, z: -13 } }
  const civilian = car(a, 0, 0, 0),
    ambulance = car(b, 1, 0, 0)
  ambulance.car.service = 'ambulance'
  assert.equal(trafficRoom(civilian, ambulance, 1, 0, Infinity, Infinity), Infinity)
  ambulance.responding = true
  assert.ok(trafficRoom(civilian, ambulance, 1, 0, Infinity, Infinity) < 5)
  assert.equal(trafficRoom(ambulance, civilian, 0, 1, Infinity, 0), 0)
  const leader = car(b, 2, 6, 0)
  assert.equal(trafficRoom(ambulance, leader, 0, 1, Infinity, Infinity), 0)
  assert.ok(bumperGap('fire', 'ambulance') > bumperGap('patrol', 'niva'))
})
test('Pushkin traffic merges right before the two-way stretch at Northern Avenue', () => {
  const edge = road(-6016, 3422)
  assert.equal(edge.street.en, 'Pushkin Street')
  assert.ok(edge.street.one)
  const next = edge.b.links.find((q) => q.edge.street.en === edge.street.en && !q.edge.street.one)
  const plan = lanePlan([])
  const [left, right] = lanes(edge.street, 1)
  const [through] = lanes(next.edge.street, next.sign)
  const [opposite] = lanes(next.edge.street, -next.sign)
  const at = (remaining, lane, i) => {
    const along = edge.length - remaining
    return car(edge, i, along, plan.shift({ edge, dir: 1, along }, lane))
  }
  const space = (v, w) => trafficRoom(v, w, edge.nx, edge.nz, plan.mergeDistance(v), Infinity)
  const first = at(14, left, 0)
  const neighbour = at(14, right, 1)
  assert.equal(space(first, neighbour), Infinity)
  assert.ok(space(neighbour, first) < 0.1)
  // Reproduce the two drivers facing one another before the turn.
  const incoming = car(next.edge, 2, 1.16, -opposite)
  incoming.dir = -1
  incoming.along = next.edge.length - 1.16
  const outgoing = at(5.08, left, 0)
  assert.equal(space(outgoing, incoming), Infinity)
  assert.equal(trafficRoom(incoming, outgoing, -next.edge.nx, -next.edge.nz, 1.16, Infinity), Infinity)
  assert.ok(space(neighbour, outgoing) > 2)
  let previous = left
  for (let remaining = 20; remaining >= 0; remaining -= 0.25) {
    const v = { edge, dir: 1, along: edge.length - remaining }
    const shifted = plan.shift(v, left)
    assert.ok(shifted >= previous && shifted - previous < 0.1)
    if (remaining <= 7) assert.ok(Math.abs(shifted - through) < 0.001)
    assert.equal(plan.shift(v, right), right)
    previous = shifted
  }
})

test('A car going off duty vacates both the lane and its physical position', () => {
  const edge = road(-6016, 3422)
  const leader = car(edge, 22, 11, 1.8)
  const next = car(edge, 25, 5.2, 1.8)
  leader.car.pos = new Vector3().copy(leader.car.pos)
  leader.car.group = { visible: true }
  leader.reserve = new Vector3(-9300, 0, 6900)
  const room = () => trafficRoom(next, leader, edge.nx, edge.nz, Infinity, Infinity)
  assert.equal(onShift(leader.order, 3), false)
  assert.equal(room(), 0)
  leaveRoad(leader)
  assert.equal(room(), Infinity)
  assert.ok(leader.car.pos.equals(leader.reserve))
  assert.equal(leader.car.group.visible, false)
  assert.equal(leader.recycled, true)
})

test('Through traffic does not attempt the hairpin into the blind driveway on Hin Yerevantsi', () => {
  const plan = lanePlan([])
  const corner = road(-5946, 3350)
  const driveway = corner.a.links.find(q => !q.edge.street.en)
  assert.equal(corner.street.en, 'Hin Yerevantsi Street')
  assert.equal(driveway.edge.b.links.length, 1)
  assert.equal(plan.through(driveway.edge, driveway.sign), false)
  // Every bend back to the previous junction must agree, including the
  // middle segments that can be selected independently at spawn.
  let edge = corner
  let count = 0
  for (;;) {
    count++
    assert.equal(plan.through(edge, -1), false)
    assert.equal(plan.through(edge, 1), true)
    if (edge.b.links.length !== 2) break
    edge = edge.b.links.find(q => q.edge !== edge).edge
  }
  assert.equal(count, 5)
  const approach = corner.a.links.find(q => q.edge.street.one).edge
  assert.equal(plan.through(approach, 1), true)
  assert.equal(plan.through(edge.b.links.find(q => q.edge.street.one).edge, 1), true)
  // The player can still reach the driveway on the original road network.
  assert.equal(network.nearest(-5949, 3334).edge, driveway.edge)
})

test('An avenue carries far more cars than a street between houses, and nobody drives on a lane', () => {
  const street = (w, one = 0, en = 'Street') => [{ a: { x: -200, z: 0 }, nx: 1, nz: 0, length: 400, street: { w, one, en } }]
  const here = { x: 0, z: 0 }, lanes = (e) => (e.street.w >= 10 ? 2 : 1)
  const avenue = carsAround(street(14), here, lanes), quiet = carsAround(street(7), here, lanes)
  assert.ok(avenue > 25 && avenue <= 32 && quiet >= 3 && quiet <= 6, avenue + ' and ' + quiet)
  assert.equal(carsAround(street(4), here, lanes), 3)
  // Both halves of a divided one: Mashtots and Adonts are equally wide.
  const divided = (name) => carsAround([...street(7.2, 1, name), ...street(7.2, 1, name)], here, () => 2)
  assert.ok(divided('Mesrop Mashtots Avenue') > 25 && divided('Nikoghayos Adonts Street') < 13)
})

test('Two cars are inside each other only where their bodies meet', () => {
  const car = (x, z, yaw = 0, y = 0) => ({ x, y, z, ux: Math.sin(yaw), uz: Math.cos(yaw), long: 4.6, wide: 1.8 })
  assert.equal(overlapOf(car(0, 0), car(2, 0)), 0)
  assert.equal(overlapOf(car(0, 0), car(0, 4.7)), 0)
  assert.ok(overlapOf(car(0, 0), car(0.4, 3)) > 1)
  // Nose into the side of another one, and the same place on a bridge above.
  assert.ok(overlapOf(car(0, 0), car(0, 2.6, Math.PI / 2)) > 0.3)
  assert.equal(overlapOf(car(0, 0), car(0, 0, 0, 5)), 0)
  assert.equal(overlapOf(car(0, 0), car(2.4, 2.9, Math.PI / 4)), overlapOf(car(2.4, 2.9, Math.PI / 4), car(0, 0)))
})

test('The lanes of both halves of a divided street keep apart and stay on the road', () => {
  const network = makeNetwork(data),
    plan = lanePlan([], null, network)
  let places = 0,
    tight = 0
  for (const edge of network.edges) {
    if (edge.street.type !== 'road' || !edge.street.one || !edge.street.en || edge.length < 8) continue
    const n = plan.count(edge, 1)
    for (let s = 2; s < edge.length; s += 6) {
      const row = Array.from({ length: n }, (_, i) => plan.track(edge, 1, i, s))
      for (let i = 1; i < n; i++) assert.ok(row[i] - row[i - 1] > 2.1, `${edge.street.en}: lanes ${row}`)
      assert.ok(row[n - 1] <= Math.max(...lanes(edge.street, 1), edge.street.w / 2 - 1), `${edge.street.en}: ${row} of ${edge.street.w}`)
      const x = edge.a.x + edge.nx * s, z = edge.a.z + edge.nz * s
      for (const other of network.near(x, z)) {
        if (other.street.en !== edge.street.en || !other.street.one || edge.nx * other.nx + edge.nz * other.nz > -0.98) continue
        const t = (x - other.a.x) * other.nx + (z - other.a.z) * other.nz
        const apart = (x - other.a.x) * other.nz - (z - other.a.z) * other.nx
        if (t < 4 || t > other.length - 4 || apart < 0 || apart > 9) continue
        places++
        if (apart + row[0] + plan.track(other, 1, 0, t) < 1.9) tight++
      }
    }
  }
  assert.ok(places > 300, `${places} places`)
  // Where both halves together are narrower than two cars there is no way around it.
  assert.ok(tight < places * 0.02, `${tight} of ${places} places`)
})

test('The two halves of a divided street never use the same strip of road', () => {
  const network = makeNetwork(data)
  for (const name of ['Nikoghayos Adonts Street', 'Mamikonyants Street', 'Yervand Kochar Street', 'Khanjyan Street']) {
    let close = 0
    for (const edge of network.edges) {
      if (edge.street.en !== name || !edge.street.one) continue
      for (let s = 2; s < edge.length; s += 6) {
        const x = edge.a.x + edge.nx * s, z = edge.a.z + edge.nz * s
        for (const other of network.near(x, z)) {
          if (other.street.en !== name || !other.street.one || edge.nx * other.nx + edge.nz * other.nz > -0.98) continue
          const t = (x - other.a.x) * other.nx + (z - other.a.z) * other.nz
          const apart = (x - other.a.x) * other.nz - (z - other.a.z) * other.nx
          if (t < 4 || t > other.length - 4 || apart < 0 || apart > 6) continue
          close++
          const nearest = (e, along) => Math.max(Math.min(...lanes(e.street, 1)), ownSide(network, e, along))
          assert.ok(apart + nearest(edge, s) + nearest(other, t) > 1.9, `${name} at ${x | 0}, ${z | 0}: ${apart + nearest(edge, s) + nearest(other, t)}`)
        }
      }
    }
    assert.ok(close > 10, name)
  }
})
