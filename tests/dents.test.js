import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, BufferGeometry, Group, Mesh, PlaneGeometry } from 'three'
import { dent, kept, packed, straighten, wear } from '../src/dents.js'

// A box of sheet metal with a number plate and wheels, 4.5 m long.
function shape() {
  const root = new Group(), g = new BufferGeometry(), box = new BoxGeometry(1.8, 0.7, 4.5, 18, 8, 45)
  for (const k in box.attributes) g.setAttribute(k, box.attributes[k])
  g.setIndex(box.index)
  const metal = new Mesh(g), plate = new Mesh(new PlaneGeometry(0.5, 0.1)), wheel = new Group()
  metal.position.y = 0.7
  plate.position.set(0, 0.5, 2.26)
  wheel.name = 'wheel_FL'
  wheel.position.set(0.76, 0.32, 1.36)
  root.add(metal, plate, wheel)
  return { root, metal, plate, wheel, whole: g }
}
function car() {
  const s = shape(), obj = new Group()
  obj.add(s.root)
  return { ...s, obj, body: { crushed: [0, 0] } }
}
const box = (mesh) => (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox)

test('A wall folds the nose back to where it stands, and nothing else', () => {
  const c = car(), lost = dent(c, { x: 0, z: 1, far: 1.85 })
  assert.ok(Math.abs(lost - 0.4) < 0.01)
  const { min, max } = box(c.metal)
  assert.ok(max.z < 1.9 && max.z > 1.75 && min.z === -2.25)
  assert.ok(c.plate.position.z < 1.92 && c.plate.position.z > 1.7, 'the plate goes along')
  assert.ok(c.wheel.position.z < 1.36 && c.wheel.position.z > 1.2 && c.wheel.position.y === 0.32)
  const n = c.metal.geometry.attributes.normal, p = c.metal.geometry.attributes.position
  for (let i = 0; i < n.count; i++) {
    assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-4)
    assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)))
  }
})
test('The cabin stays, however hard the blow', () => {
  const c = car()
  dent(c, { x: 0, z: 1, far: 0.3 })
  assert.ok(box(c.metal).max.z > 1.6)
  dent(c, { x: 1, z: 0, far: 0.1 })
  assert.ok(box(c.metal).max.x > 0.5)
})
test('A post leaves a mark as wide as itself', () => {
  const c = car()
  dent(c, { x: 0, z: 1, far: 1.9, at: 0.5, wide: 0.45 })
  const p = c.metal.geometry.attributes.position
  let hit = 9, beside = 0
  for (let i = 0; i < p.count; i++) {
    if (c.whole.attributes.position.getZ(i) < 2.24) continue
    if (Math.abs(p.getX(i) - 0.5) < 0.1) hit = Math.min(hit, p.getZ(i))
    if (p.getX(i) < -0.2) beside = Math.max(beside, Math.abs(p.getZ(i) - 2.25))
  }
  assert.ok(hit < 1.95 && beside < 1e-6)
})
test('One blow over a few pictures is one dent, a repaired car is as it was, and shapes are not shared', () => {
  const c = car(), other = shape()
  for (const far of [2.1, 2, 1.95]) dent(c, { x: 0, z: 1, far, at: 0, wide: 0 })
  assert.equal(c.dents.length, 1)
  assert.equal(dent(c, { x: 0, z: 1, far: 2.4, at: 0, wide: 0 }), 0)
  assert.equal(c.dents.length, 1)
  assert.equal(other.metal.geometry.boundingBox, null)
  // Drawn again later, it gets the same damage.
  wear(other.root, c.dents)
  assert.ok(Math.abs(box(other.metal).max.z - box(c.metal).max.z) < 0.06)
  for (let i = 0; i < 60; i++) dent(c, { x: Math.sin(i), z: Math.cos(i), far: 1.7 - i * 0.012, at: 0, wide: 0 })
  assert.ok(c.dents.length <= 24)
  straighten(c)
  assert.equal(c.metal.geometry, c.whole)
  assert.deepEqual([c.plate.position.z, c.wheel.position.z, c.dents], [2.26, 1.36, null])
  straighten(c)
})

test('An ordinary car keeps a few dents as numbers for the shader', () => {
  const points = Float32Array.from(new BoxGeometry(1.8, 0.7, 4.5, 9, 4, 20).attributes.position.array)
  const stand = { points: () => points.slice() }, c = { stand }
  assert.ok(Math.abs(dent(c, { x: 0, z: 1, far: 1.95 }) - 0.3) < 0.01)
  dent(c, { x: 0, z: 1, far: 1.9 })
  assert.equal(stand.dents.length, 1)
  assert.ok(Math.abs(stand.dents[0].far - 1.9) < 1e-6)
  for (let i = 0; i < 9; i++) dent(c, { x: 0, z: i % 2 ? 1 : -1, far: 1.85 - i * 0.01, at: i * 0.2 - 0.8, wide: 0.45 })
  assert.ok(stand.dents.length <= kept)
  const [code, far, deep] = packed({ x: 0, z: -1, far: 1.8, tip: 2.25, at: 0.2, wide: 0.45 })
  assert.equal(Math.floor(code / 10), 45)
  assert.ok(Math.abs((code % 10) - 4 - Math.PI) < 1e-6 && far === 1.8 && Math.abs(deep - 0.45) < 1e-9)
  straighten(c)
  assert.equal(stand.dents, null)
})
