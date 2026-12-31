import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, BufferAttribute, BufferGeometry, Group, InterleavedBuffer, InterleavedBufferAttribute, Mesh, PlaneGeometry } from 'three'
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
test('Indexed, interleaved and unindexed panels keep the same crease normals', () => {
  const flat = car(), packed = car(), regular = car()
  const g = flat.metal.geometry.toNonIndexed()
  flat.metal.geometry = g
  const count = g.attributes.position.count
  const pairs = new Uint32Array(2 * count)
  for (let i = 0; i < count; i++) pairs[2 * i + 1] = i
  packed.metal.geometry = g.clone().setIndex(new InterleavedBufferAttribute(new InterleavedBuffer(pairs, 2), 1, 1))
  regular.metal.geometry = g.clone().setIndex(Array.from({ length: count }, (_, i) => i))
  for (const blow of [{ x: 0, z: 1, deep: 0.25 }, { x: -1, z: 0, deep: 0.12, at: 1.25, wide: 0.8 }]) {
    const loss = dent(regular, { ...blow })
    assert.ok(loss > 0)
    for (const other of [flat, packed]) {
      assert.equal(dent(other, { ...blow }), loss)
      for (const key of ['normal', 'position'])
        assert.deepEqual(other.metal.geometry.attributes[key].array, regular.metal.geometry.attributes[key].array)
    }
  }
})

test('Packed vehicle positions and normals match decoded values across repeated hits and repair', () => {
  const packed = car(), decoded = car()
  for (const c of [packed, decoded]) {
    c.metal.scale.setScalar(2.25)
    c.metal.rotation.y = 0.14
  }
  for (const name of ['position', 'normal']) {
    const src = packed.whole.attributes[name]
    const position = name === 'position', range = position ? 32767 : 127
    const data = position ? new Int16Array(src.count * 5) : new Int8Array(src.count * 5)
    // Exercise padding, a nonzero offset and the most negative signed value.
    for (let i = 0; i < src.count; i++) {
      for (let j = 0; j < 3; j++) {
        const value = src.array[3 * i + j] / (position ? 2.25 : 1)
        data[5 * i + j + 1] = value === -1 ? -range - 1 : Math.round(value * range)
      }
    }
    const attr = new InterleavedBufferAttribute(new InterleavedBuffer(data, 5), 3, 1, true)
    packed.whole.setAttribute(name, attr)
    // Keep Three's full precision until the transform into car space.
    const plain = new BufferAttribute(new Float64Array(src.count * 3), 3)
    for (let i = 0; i < src.count; i++) plain.setXYZ(i, attr.getX(i), attr.getY(i), attr.getZ(i))
    decoded.whole.setAttribute(name, plain)
  }
  for (const hit of [{ x: 0, z: 1, deep: 0.24, wide: 0.8 }, { x: 0, z: -1, deep: 0.17 }, { x: 1, z: 0, deep: 0.1 }]) {
    const lost = dent(decoded, { ...hit })
    assert.ok(lost > 0)
    assert.equal(dent(packed, { ...hit }), lost)
    for (const key of ['position', 'normal'])
      assert.deepEqual(packed.metal.geometry.attributes[key].array, decoded.metal.geometry.attributes[key].array)
  }
  straighten(packed)
  assert.equal(packed.metal.geometry, packed.whole)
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

test('Overlapping dents match fresh face sums through changes of side, topology and repair', () => {
  const fast = car(), fresh = car()
  for (let round = 0; round < 2; round++) {
    const hits = [
      { x: 0, z: 1, deep: 0.15, at: 0.3, wide: 0.55 },
      { x: 0, z: 1, deep: 0.12, at: 0.3, wide: 0.42 },
      { x: 0, z: 1, deep: 0.10, at: -0.1, wide: 0.8 },
      { x: 1, z: 0, deep: 0.13 },
      { x: 0, z: 1, deep: 0.06 },
    ]
    for (const [i, hit] of hits.entries()) {
      if (i === 2) {
        // Changing triangle winding must invalidate the old sums.
        for (const c of [fast, fresh]) {
          const index = c.metal.geometry.index
          index.array.reverse()
          index.needsUpdate = true
        }
      }
      // Force a full old-face pass on the comparison car.
      fresh.metal.geometry.index.needsUpdate = true
      const lost = dent(fast, { ...hit })
      assert.ok(lost > 0)
      assert.equal(dent(fresh, { ...hit }), lost)
      assert.deepEqual(fast.dents, fresh.dents)
      for (const name of ['normal', 'position'])
        assert.deepEqual(fast.metal.geometry.attributes[name].array, fresh.metal.geometry.attributes[name].array)
    }
    for (const c of [fast, fresh]) {
      straighten(c)
      assert.equal(c.metal.geometry, c.whole)
    }
  }
})
