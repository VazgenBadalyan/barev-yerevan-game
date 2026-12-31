import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parkingSpaces } from '../src/parkingSpaces.js'
import { districtAt, districtReader, districtStops } from '../src/districtMap.js'
import { Heap, order, FAR } from '../src/yardShapes.js'

function yard(x = 1, z = 2) {
  const car = { x, z, yaw: Math.PI / 2, look: { color: 0xdddddd } }
  const stand = { position: { x, y: -78, z }, body: 'astra' }
  const stands = new Map([[0, stand]])
  return {
    cars: [car], stands,
    change(i, vacant) {
      assert.equal(i, 0)
      if (vacant) stands.delete(i)
      else stands.set(i, stand)
    },
  }
}

test('Only a nearby car on this level and inside the playable area competes with fleet cars', () => {
  const spaces = parkingSpaces()
  const lot = yard()
  spaces.add(lot)
  const pick = (x, z, y = -78, best = 3.85, onMap = true) => spaces.nearest({ x, y, z }, best, () => onMap)
  assert.equal(pick(1, 3.5).parked, lot.cars[0])
  assert.equal(pick(3.9, 2).stand, lot.stands.get(0))
  assert.equal(pick(1, 4.2), null)
  assert.equal(pick(4.2, 2), null)
  assert.equal(pick(1, 3.5, -75), null)
  assert.equal(pick(1, 3.5, -78, 1.2), null)
  assert.equal(pick(1, 3.5, -78, 3, false), null)
  spaces.remove(lot)
  assert.equal(pick(1, 3.5), null)
})

test('A loan survives tile replacement, leaves adjacent cars alone and releases without retaining old lots', () => {
  const spaces = parkingSpaces()
  const original = yard(), adjacent = yard(1, 6)
  spaces.add(original)
  spaces.add(adjacent)
  const key = spaces.take(original.cars[0])
  assert.equal(original.stands.size, 0)
  assert.equal(adjacent.stands.size, 1)
  spaces.remove(original)
  const next = yard()
  spaces.add(next)
  assert.equal(next.stands.size, 0)
  spaces.release(key)
  assert.equal(next.stands.size, 1)
  assert.equal(original.stands.size, 0)
  const again = spaces.take(next.cars[0])
  spaces.remove(next)
  spaces.release(again)
  const returned = yard()
  spaces.add(returned)
  assert.equal(returned.stands.size, 1)
})

test('Vacating one bay removes its distant car, close car and shadow without replacing the index buffer', () => {
  const heap = new Heap(0, 0)
  heap.item(25, 0)
  heap.push(4, 1, 2, 3)
  heap.item(27, 0)
  heap.push(4, 4, 5, 6)
  heap.item(28, 0)
  heap.push(FAR, 7, 8, 9)
  heap.close()
  const parts = order(heap), buffer = parts.list
  const section = ([start, count]) => [...buffer.subarray(start, start + count)]
  for (const vacant of [true, false, true, false]) {
    parts.setVacant(1, vacant)
    parts.dress(0, 0, 60, 60, 20)
    const visible = vacant ? [1,2,3,7,8,9] : [1,2,3,4,5,6,7,8,9]
    assert.equal(parts.list, buffer)
    assert.deepEqual(section([0, parts.far]), vacant ? [1,2,3,0,0,0,7,8,9] : visible)
    assert.deepEqual(section(parts.close), visible)
    assert.deepEqual(section(parts.shadow), visible)
  }
})

test('The location label follows the atlas for every district and the access roads in Bangladesh', () => {
  const { districts } = JSON.parse(readFileSync(new URL('../public/map/districts.json', import.meta.url)))
  const regions = districts.map(([, name,,,, rings]) => [name, rings])
  const read = districtReader()
  for (const stop of districtStops) {
    const { name, hy } = read(regions, stop)
    assert.equal(name, stop.name)
    assert.equal(hy, districts.find(d => d[1] === name)[2].toUpperCase())
  }
  for (const p of [{x:-12059.89,z:4481.02}, {x:-12242.5,z:3622}]) {
    assert.equal(read(regions, p).name, 'Malatia-Sebastia')
  }
})

test('A short walk across a district border or hole invalidates the cached label', () => {
  const regions = [['Arabkir', [[0,0, 200,0, 200,200, 0,200], [95,95, 105,95, 105,105, 95,105]]]]
  const read = districtReader()
  assert.equal(read(regions, {x:40,z:40}), read(regions, {x:41,z:40}))
  for (const x of [95.1,94.9,95,105,104.9,105.1,199.9,200.1,200,199.8]) {
    const p = {x, z:100}
    assert.equal(read(regions, p).name, districtAt(regions, p) ?? 'Yerevan')
  }
  assert.equal(read([], {x:199.8,z:100}).name, 'Yerevan')
})

test('Reusing the last slot clears old crash physics and protects the last ride and moving cars', async () => {
  const { roads } = await import('./trafficBench.js')
  const { park, fleet: models } = await roads()
  const fleet = [], garage = []
  const pool = park.parkedAlongKerbs(fleet), count = fleet.length
  const original = new Set(fleet.map(q => q.car))
  const borrow = k => {
    const look = { color: 0xded3cf, seed: 0.27, dust: 0.2 }
    const stand = new models.CarStand('tiida', look)
    stand.position.set(-12060 + k * 3, -78, 4481)
    const car = pool.borrow({ parked: { x: stand.position.x, z: stand.position.z, look }, stand }, garage)
    assert.ok(original.has(car))
    const i = fleet.findIndex(q => q.car === car)
    assert.ok(i >= 0)
    fleet.splice(i, 1)[0].wake()
    garage.push(car)
    assert.equal(car.stand.body, stand.body)
    assert.equal(car.stand.tone, look.color)
    assert.deepEqual(car.pos.toArray(), stand.position.toArray())
    return car
  }
  for (let k = 0; k < count; k++) {
    const car = borrow(k)
    Object.assign(car.body, { stall: 0.5, skid: 0.9, yawRate: 1, over: 1, tip: 1 })
  }
  const moving = garage[0], last = garage.at(-1)
  moving.hit = { time: 0 }
  const next = borrow(count)
  assert.equal(garage.length, count)
  assert.equal(new Set(garage).size, count)
  assert.ok(garage.includes(moving) && garage.includes(last))
  assert.notEqual(next, moving)
  assert.notEqual(next, last)
  assert.deepEqual(['stall', 'skid', 'yawRate', 'over', 'tip'].map(k => next.body[k]), [0,0,0,0,0])
})
