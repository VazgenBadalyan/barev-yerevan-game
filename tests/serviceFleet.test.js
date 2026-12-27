import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { fountainNiva, nivaBay, parkedBays, plazaPoint } from '../src/republicPlan.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import { bodies } from '../src/carBodies.js'
import { services, trafficModels, niva, serviceAxles, serviceBody } from '../src/serviceFleet.js'
test('only three non-taxi slots are marked', () => {
  assert.equal(Object.keys(services).length, 3)
  for (const slot of Object.keys(services)) assert.ok(slot < 32 && slot % 5 !== 4)
})
test('One white Niva shares the existing fleet without taking taxis or emergency vehicles', () => {
  const fleet = Array.from({ length: 32 }, (_, i) => trafficModels[i])
  assert.equal(fleet.filter((spec) => spec === niva).length, 1)
  assert.equal(fleet.filter((spec, i) => spec && i % 5 === 4).length, 0)
  for (const [i, spec] of Object.entries(services)) assert.equal(fleet[i], spec)
})
test('Four uncommon white Nivas are parked in different places, one facing the singing fountains', () => {
  const parked = neighborhoodCars((model, x, z, yaw, paint, taxi, spec) =>
    ({ model, x, z, paint, taxi, spec }), makeNetwork(data))
  const finds = parked.filter((car) => car.spec === niva)
  assert.equal(finds.length, 4)
  assert.ok(finds.length < parked.length / 100)
  for (const car of finds) {
    assert.equal(car.paint, 0xf2f0ea)
    assert.equal(car.model, niva.model)
    assert.equal(car.taxi, false)
    for (const other of finds)
      if (other !== car) assert.ok(Math.hypot(car.x - other.x, car.z - other.z) > 200)
  }
  // In the row that faces the fountains, in a bay nobody else has.
  assert.ok(finds.some((car) => car.x === fountainNiva.x && car.z === fountainNiva.z))
  assert.ok(!parkedBays[0].includes(nivaBay) && parkedBays[0].includes(nivaBay + 1))
  assert.ok(Math.abs(plazaPoint(fountainNiva)[1] + 37) < 1e-6)
})
test('police and ambulance are cars of the fleet, with their light in the middle of the bar on the roof', () => {
  for (const spec of Object.values(services).filter((s) => s.bar)) {
    const body = bodies[spec.kind]
    assert.ok(body, spec.kind)
    assert.ok(spec.bar.y > body.top - 0.12 && spec.bar.y < body.top + body.cap, `${spec.kind}: ${spec.bar.y} at ${body.top}`)
    assert.ok(spec.bar.half < body.wide / 2)
    assert.equal(spec.bar.tones.length, 2)
  }
})
for (const spec of Object.values(trafficModels).filter((s) => !s.bar))
  test(spec.name + ' builds when first in range', () => {
    const wheels = [],
      brakes = [],
      lights = [],
      axles = serviceAxles(spec)
    const group = serviceBody(spec, () => null, axles, wheels, brakes, lights)
    let tris = 0
    group.traverse((o) => {
      if (!o.isMesh) return
      const a = o.geometry.attributes.position
      assert.ok(a.array.every(Number.isFinite))
      tris += (o.geometry.index?.count ?? a.count) / 3
    })
    assert.ok(tris > 0 && tris < 24000, String(tris))
    assert.equal(wheels.length, 4)
    assert.equal(lights.length, 1)
    assert.equal(brakes.length, 1)
    assert.notEqual(lights[0], brakes[0])
    assert.equal(new Set(axles.map((a) => a.mount)).size, 4)
    for (const a of axles) assert.deepEqual(a.mount.position.toArray(), [a.x, a.rest, a.z])
  })
