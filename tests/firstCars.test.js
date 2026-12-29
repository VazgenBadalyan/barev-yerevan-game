// Car bodies are made in quiet moments. The city can open before the first of these.
import test from 'node:test'
import assert from 'node:assert/strict'
import { roads } from './trafficBench.js'

test('The first picture has every car, also when no body has been made yet', async () => {
  const later = globalThis.requestIdleCallback
  let quiet = null
  globalThis.requestIdleCallback = (f) => (quiet = f)
  try {
    const { fleet, T } = await roads()
    const { bodies } = await import('../src/carBodies.js')
    const camera = new T.PerspectiveCamera(60, 1.6, 0.1, 1000)
    camera.position.set(0, 2, 12)
    camera.updateMatrixWorld()
    const cars = Object.keys(bodies)
      .slice(0, 10)
      .map((name, i) => {
        const car = new fleet.CarStand(name)
        car.position.set(i * 4, 0, -30 - i * 12)
        car.show(true)
        return car
      })
    const [conductor, batch] = fleet.fleetParts()
    conductor.update(camera)
    assert.deepEqual(cars.map((car) => car.id >= 0 && batch.getVisibleAt(car.id)), cars.map(() => true))
    assert.ok(quiet, 'the other bodies still wait for a quiet moment')
  } finally {
    globalThis.requestIdleCallback = later
  }
})
