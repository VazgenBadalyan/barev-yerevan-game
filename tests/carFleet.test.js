// All cars are drawn as one object. A trip to a place with a scene of its own, such as
// Mount Aragats, takes that object along and brings it back.
import test from 'node:test'
import assert from 'node:assert/strict'
import { roads } from './trafficBench.js'

test('On a trip only the cars that came along are drawn, and at home the city has its cars again', async () => {
  const later = globalThis.requestIdleCallback
  globalThis.requestIdleCallback = () => {}
  try {
    const { fleet, T } = await roads()
    const mountain = new T.Scene(),
      camera = new T.PerspectiveCamera(60, 1.6, 0.1, 1000),
      mirror = new T.PerspectiveCamera(60, 1.6, 0.1, 1000)
    for (const c of [camera, mirror]) c.position.set(0, 2, 12), c.updateMatrixWorld()
    fleet.fleetGoes(mountain, camera)
    const conductor = mountain.children.find((o) => o.isLOD),
      batch = mountain.getObjectByName('cars')
    fleet.fleetGoes()
    const city = batch.parent
    assert.notEqual(city, mountain)

    const parked = new fleet.CarStand('tiida'),
      group = new T.Group(),
      niva = new fleet.CarStand('niva', {}, group)
    city.add(group)
    parked.show(true)
    niva.show(true)
    const drawn = (by) => {
      for (let i = 0; i < 6; i++) conductor.update(by)
      return [parked.id >= 0, niva.id >= 0]
    }
    assert.deepEqual(drawn(camera), [true, true])

    mountain.add(group)
    fleet.fleetGoes(mountain, camera)
    assert.equal(batch.parent, mountain)
    assert.deepEqual(drawn(mirror), [true, true], 'only the camera of the trip chooses')
    assert.deepEqual(drawn(camera), [false, true])

    // The trip is over, its car belongs nowhere until it is needed again.
    group.removeFromParent()
    fleet.fleetGoes()
    assert.equal(batch.parent, city)
    assert.deepEqual(drawn(camera), [true, false])
  } finally {
    globalThis.requestIdleCallback = later
  }
})

test('Of several Nivas with music one hears the nearest, and never the one in which one sits', async () => {
  const { fleet, T } = await roads()
  const own = new T.Group(),
    far = new T.Group(),
    here = new T.Vector3(0, 0, 0),
    look = (music) => ({ music, foil: 1 })
  far.position.set(0, 0, 30)
  const mine = new fleet.CarStand('nivaUp', look(1), own),
    parked = new fleet.CarStand('nivaUp', look(2)),
    driving = new fleet.CarStand('nivaUp', look(3), far),
    quiet = new fleet.CarStand('niva')
  parked.position.set(12, 0, 0)
  const all = [mine, parked, driving, quiet],
    scene = new T.Scene()
  scene.add(own, far)
  fleet.fleetGoes(scene)
  fleet.fleetGoes()
  for (const s of all) s.show(true)
  assert.equal(fleet.loudest(here, 46, own).number, 2)
  assert.equal(fleet.loudest(here, 46).number, 1)
  parked.show(false)
  assert.equal(fleet.loudest(here, 46, own).number, 3)
  assert.equal(fleet.loudest(here, 20, own), null)
  far.visible = false
  assert.equal(fleet.loudest(here, 46, own), null)
  // Another car takes the place of the one that was only a picture.
  driving.become('niva', { color: 0xffffff })
  far.visible = true
  assert.equal(fleet.loudest(here, 46, own), null)
  for (const s of all) s.show(false)
})
