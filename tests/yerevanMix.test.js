import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import cars from '../src/localCars.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import { niva } from '../src/serviceFleet.js'
import { firstLocal, localCar, yerevanMix } from '../src/yerevanMix.js'

test('Parked cars are the ones people drive in Yerevan', () => {
  const plan = (model, x, z, yaw, paint, taxi, spec) => ({ model, taxi, spec })
  const parked = neighborhoodCars(yerevanMix(plan), makeNetwork(data))
  const share = (...names) => parked.filter((c) => !c.spec && names.includes(localCar(c.model)?.name)).length / parked.length
  assert.equal(parked.filter((c) => c.spec === niva).length, 4)
  assert.ok(share('Nineties saloon', 'Boxy off-roader') > 0.15)
  assert.ok(share('Family sedan') > share('Family hatchback'))
  assert.ok(share('Electric SUV', 'Electric saloon', 'Electric crossover') > 0.25)
  assert.ok(share('Boxy old saloon') > 0.02 && share('Boxy old saloon') < 0.08, 'an old one now and then')
  assert.ok(parked.filter((c) => [0, 3, 6].includes(c.model)).length / parked.length < 0.03, 'the electric GT is rare')
  assert.ok(parked.every((c) => !c.taxi || c.model >= firstLocal))
})
test('Every local car has both shapes, four turning wheels and a believable size', () => {
  for (const [key, car] of Object.entries(cars)) {
    for (const [far, limit] of [['', 1e6], ['-far', 1.1e5]]) {
      const file = fs.readFileSync('public/models/local-car-' + key + far + '.glb')
      assert.ok(file.length < limit, key + far)
      const { nodes } = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)))
      for (const id of ['FL', 'FR', 'RL', 'RR']) assert.ok(nodes.some((n) => n.name === 'wheel_' + id), key + ' ' + id)
    }
    if (car.bus) continue
    const [side, rest, front, rear] = car.stance
    assert.ok(front - rear > 2.4 && front - rear < 3, key)
    assert.ok(side > 0.64 && side < 0.86 && rest > 0.27 && rest < 0.42, key)
    assert.ok(car.plate[0] < car.half + 0.01 && car.plate[2] < car.half + 0.01, key)
  }
})
test('Off-roaders are mostly black, and exactly one is pink', () => {
  const seen = []
  const deal = yerevanMix((model, x, z, yaw, paint) => localCar(model)?.name === 'Boxy off-roader' && seen.push(paint), 0)
  for (let i = 0; i < 640; i++) deal(1, 0, 0, 0, 0xffffff)
  assert.equal(seen.filter((c) => c === 0xf2559b).length, 1)
  assert.equal(seen[0], 0xf2559b)
  assert.ok(seen.filter((c) => c < 0x101010).length / seen.length > 0.7)
})
