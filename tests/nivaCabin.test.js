import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { nivaShape, nivaWheel } from '../src/niva.js'
import { nivaCar } from '../src/carNiva.js'
import { nivaCabin } from '../src/nivaCabin.js'
import { kinds } from '../src/carShapes.js'

const corners = (g) => [...g.index.array].map((i) => new T.Vector3().fromBufferAttribute(g.attributes.position, i))
const player = () => Object.assign(new T.Group(), { name: 'Aram at the wheel' })

test('The cabin is empty and unseen until somebody sits in it', () => {
  const a = nivaCabin(),
    b = nivaCabin(),
    you = player()
  assert.equal(a.root.visible, false)
  a.sit(you)
  assert.ok(a.root.visible && you.parent === a.root)
  // The same player takes the next car.
  b.sit(you)
  a.sit(null)
  assert.ok(!a.root.visible && b.root.visible && you.parent === b.root)
  b.sit(null)
  assert.ok(!b.root.visible && !you.parent)
})
test('It has the seats, the wheel and the windows that the car of the fleet leaves out', () => {
  const cabin = nivaCabin()
  cabin.sit(player())
  for (let i = 0; i < 60; i++) cabin.careful()
  const [seats, panes] = ['Niva seats', 'Niva windows'].map((n) => cabin.root.getObjectByName(n).geometry)
  assert.ok(seats.index.count > 3000 && seats.index.count < nivaShape('near').fittings.index.count / 2)
  const [x, y, z] = nivaWheel
  assert.ok(corners(seats).some((p) => p.distanceTo(new T.Vector3(x, y, z)) < 0.23), 'the wheel')
  assert.ok(corners(panes).every((p) => p.y > 0.95), 'no glass of the lamps')
  // The painted panes lie where the clear ones are.
  const car = nivaCar(0),
    painted = new T.Box3()
  for (const i of car.index.array) if (car.attributes.tint.array[i * 4 + 3] === kinds.glass) painted.expandByPoint(new T.Vector3().fromBufferAttribute(car.attributes.position, i))
  const clear = new T.Box3().setFromPoints(corners(panes))
  assert.ok(painted.min.distanceTo(clear.min) < 0.01 && painted.max.distanceTo(clear.max) < 0.01)
})
