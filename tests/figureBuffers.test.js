import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { hairLast, thin } from '../src/peopleBody.js'
import { smallNumbers } from '../src/smallNumbers.js'

const attribute = (values, n) => new Float32BufferAttribute(values, n)

test('Hair follows solid cloth in the same order, including mixed triangles at a seam', () => {
  const zone = attribute([2, 5, 4, 4.5, 3.5, 6, 1], 1)
  const order = [0, 4, 6, 1, 2, 5, 1, 3, 5, 1, 0, 4, 2, 2, 2]
  const [cloth, hair] = hairLast(zone, Uint32Array.from(order))
  assert.deepEqual(cloth, Uint32Array.of(0, 4, 6, 1, 3, 5))
  assert.deepEqual(hair, [1, 2, 5, 1, 0, 4, 2, 2, 2])
})

test('Distant figures retain separate islands and the first winding of a triangle', () => {
  const p = attribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 0.003, 0, 0, -0.003, 0, 0, 0, 0, 0], 3)
  const uv = attribute([0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1], 2)
  const zone = attribute([1, 1, 1, 1, 2, 1], 1)
  const indices = [0, 2, 1, 3, 1, 2, 4, 1, 2, 5, 2, 1, 0, 3, 1]
  assert.deepEqual(thin({ position: p, uv, _zone: zone }, indices), Uint32Array.of(0, 2, 1, 4, 1, 2, 5, 2, 1))
})

test('Phone wall colours and normals preserve signed directions and out-of-range colours', () => {
  const g = new BufferGeometry()
  g.setAttribute('normal', attribute([0.5, -1, 0], 3))
  g.setAttribute('color', attribute([1.00001, 0.5, 0], 3))
  smallNumbers(g)
  assert.deepEqual([...g.attributes.normal.data.array], [64, -127, 0, 0])
  assert.deepEqual([...g.attributes.color.data.array], [255, 128, 0, 0])
  for (const value of [-0.00001, 1.03, NaN, Infinity]) {
    const original = attribute([0, 0.25, value], 3)
    g.setAttribute('color', original)
    smallNumbers(g)
    assert.equal(g.attributes.color, original)
  }
})
