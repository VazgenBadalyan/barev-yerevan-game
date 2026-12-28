import assert from 'node:assert/strict'
import test from 'node:test'
import { lay, lift, stoneUnder } from '../src/kerbFeel.js'
import { stone } from '../src/kerbs.js'
import { chassis, stepCount, suspension } from '../src/dynamics.js'

const size = 144
// A kerb along x at z = 3000, the road lies towards smaller z. Lowered between 40 and 44 m.
const run = { x: -6048, z: 3040, dx: 1, dz: 0, ox: 0, oz: 1, from: 0, to: 100, low: [[40, 44]], stone: 0 }
const [x, z] = [Math.floor(run.x / size) * size, Math.floor(run.z / size) * size]

test('a tyre climbs the stone, stands on it and rolls down the ramp', () => {
  const take = lay(x, z, size, [run])
  const at = (s, d) => stoneUnder(run.x + s, run.z + d)
  assert.equal(at(10, -1), 0, 'out on the road')
  assert.ok(Math.abs(at(10, 0.08) - stone.height) < 1e-6, 'on the stone')
  assert.equal(at(10, 1), 0, 'on the pavement')
  // Never inside the stone, and no jump on the way.
  let before = 0
  for (let d = -0.5; d < 1; d += 0.01) {
    const h = at(10, d)
    assert.ok(Math.abs(h - before) < 0.02, 'at ' + d.toFixed(2))
    const drawn = d < 0 ? 0 : d < stone.width ? stone.height : Math.max(0, stone.height * (1 - (d - stone.width) / (stone.ramp - stone.width)))
    assert.ok(h >= drawn - 0.0061, 'a wheel in the stone at ' + d.toFixed(2))
    before = h
  }
  take()
  assert.equal(at(10, 0.08), 0, 'the block is gone')
})
test('at a zebra the stone is as low as it is drawn', () => {
  const take = lay(x, z, size, [run])
  assert.ok(stoneUnder(run.x + 42, run.z + 0.08) <= stone.low + 1e-6)
  assert.ok(stoneUnder(run.x + 42, run.z - 0.05) <= stone.low + 1e-6)
  assert.equal(stoneUnder(run.x - 5, run.z + 0.08), 0, 'before it begins')
  take()
})
test('a round tyre meets the edge before its middle is there', () => {
  assert.equal(lift(-0.4, 0.12), 0)
  assert.ok(lift(-0.1, 0.12) > 0.09 && lift(-0.1, 0.12) < 0.12)
})
test('a block that was drawn again is not taken away by the old one', () => {
  const old = lay(x, z, size, [run]), now = lay(x, z, size, [run])
  old()
  assert.ok(stoneUnder(run.x + 10, run.z + 0.08) > 0.1)
  now()
  assert.equal(stoneUnder(run.x + 10, run.z + 0.08), 0)
})
test('a car takes a kerb without a crash, a hop or a turn, slowly and fast', () => {
  for (const kmh of [10, 40, 90, 200]) for (const angle of [0, 0.6, 1.2]) {
    const speed = kmh / 3.6,
      velocity = { x: 0, z: -speed },
      car = { pos: { x: 0, y: 0, z: 4 }, group: { rotation: { x: 0, y: 0, z: 0 } }, body: chassis(), axles: [] }
    for (const z of [1.4, -1.4]) for (const x of [0.78, -0.78]) car.axles.push({ x, z })
    const ground = (x, z, wheel) => Object.assign(wheel, { grade: 0, gradeX: 0, floor: lift(x * Math.sin(angle) - z * Math.cos(angle), stone.height) })
    const h = 1 / 60 / stepCount(1 / 60)
    let far = 0
    while (far < 8 || (far - 8) / speed < 1.5) {
      car.pos.z -= speed * h
      far += speed * h
      // From 2.45 on it counts as a crash, see drive() in impacts.js.
      assert.ok(suspension(car, 0, velocity, h, ground) < 1, `${kmh} km/h bangs`)
      assert.ok(car.pos.y < 0.13 && car.body.hang < 0.05, `${kmh} km/h hops`)
    }
    assert.ok(Math.abs(car.pos.y) < 0.02 && Math.abs(car.group.rotation.z) < 0.02, `${kmh} km/h is still swinging`)
  }
})
