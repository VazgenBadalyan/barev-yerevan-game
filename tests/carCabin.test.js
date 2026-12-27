import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { bodies } from '../src/carBodies.js'
import { cabinParts, carCabin, covered, sealed } from '../src/carCabin.js'
import { nivaWheel } from '../src/niva.js'

const file = readFileSync(new URL('../public/models/fleet.glb', import.meta.url))
const fleet = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '')
const cars = Object.values(bodies).filter((b) => !b.bus && !sealed.has(b.name))
const player = () => Object.assign(new T.Group(), { name: 'Aram at the wheel' })
const box = (g) => new T.Box3().setFromBufferAttribute(g.attributes.position)

test('In every car there is room for the driver behind the windscreen and under the roof', () => {
  assert.ok(cars.length > 25)
  for (const own of cars) {
    const { at, front, rest, walls, room } = cabinParts(own.name, fleet)
    assert.ok(at.x > 0.3 && at.x + 0.25 < own.wide / 2, own.name + ' beside the door')
    // As much air over the wheel as in the Niva, for the head.
    assert.ok(at.roof - at.y > 0.6, `${own.name}: ${at.roof - at.y} m to the roof`)
    assert.ok(at.y < at.sill + 0.02 && at.y > at.sill - 0.2, `${own.name}: the wheel is just below the window`)
    assert.ok(at.screen - at.z > 0.4 && at.z - at.back > 0.8, own.name + ' sits between the windows')
    assert.ok(front.attributes.position.count >= 12 && rest.attributes.position.count > 36, own.name + ' has windows')
    // Nothing of the inside looks out of the body.
    const outer = box(walls),
      inner = box(room)
    assert.ok(inner.min.x > outer.min.x && inner.max.x < outer.max.x && inner.max.y < outer.max.y && inner.max.z < outer.max.z && inner.min.z > outer.min.z - 0.01, own.name)
    for (const g of [front, rest, walls, room]) for (const v of g.attributes.position.array) if (!Number.isFinite(v)) assert.fail(own.name)
  }
})

// How many faces of the body are in the way of somebody who looks at the driver from ahead.
const hidden = (name) => {
  const { at, walls } = cabinParts(name, fleet),
    p = walls.attributes.position,
    ray = new T.Ray(new T.Vector3(at.x, at.y + 0.4, at.z - 0.3), new T.Vector3(0, 0, 1)),
    [a, b, c, hit] = Array.from({ length: 4 }, () => new T.Vector3())
  let n = 0
  for (let i = 0; i < p.count; i += 3) if (ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), false, hit)) n++
  return n
}
test('Nothing of the body stands between the windscreen and the face of the driver', () => {
  for (const own of cars) assert.equal(hidden(own.name), 0, own.name)
  for (const name of sealed) assert.ok(hidden(name) > 0, name + ' could have a real cabin now')
})

test('The player takes the seat of one car at a time, and foil never hides them from the front', () => {
  const plain = carCabin('camry', fleet),
    black = carCabin('gclass', fleet, 1),
    you = player()
  assert.equal(plain.root.visible, false)
  plain.sit(you)
  assert.ok(plain.root.visible && you.parent.parent === plain.root)
  black.sit(you)
  plain.sit(null)
  assert.ok(!plain.root.visible && black.root.visible && you.parent.parent === black.root)
  const alpha = (name) => black.root.getObjectByName(name).geometry.attributes.color.getW(0)
  assert.ok(alpha('Car windscreen') < 0.2)
  assert.ok(alpha('Car windows') > 0.5 && alpha('Car windows') < 0.7)
  assert.ok(covered(0) < covered(0.7))
  // The figure is posed for the wheel of the Niva and moves to the one of this car.
  const { at } = cabinParts('gclass', fleet)
  const wheel = new T.Vector3(...nivaWheel).add(you.parent.position)
  assert.ok(wheel.distanceTo(new T.Vector3(at.x, at.y, at.z)) < 1e-6)
  const holder = new T.Group().add(black.root)
  black.gone()
  assert.ok(!you.parent && !holder.children.length)
})
