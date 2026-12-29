import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from 'three'
import { handOver, smallNumbers } from '../src/smallNumbers.js'

const files = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js'))
const source = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')
const walls = (kind) => {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 4, 0, 0, 4, 3, -2], 3))
  g.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
  g.setAttribute('color', new Float32BufferAttribute([1, 0.5, 0, 1, 0.5, 0, 0, 0.5, 1], 3))
  g.setAttribute('patchID', new Float32BufferAttribute(kind, 1))
  g.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2]), 1))
  return g
}

test('the kind of a wall travels in the byte beside its colour', () => {
  const g = smallNumbers(walls([7, 21, 255])), { color, patchID } = g.attributes
  assert.equal(patchID.data, color.data)
  assert.equal(patchID.normalized, false)
  assert.deepEqual([0, 1, 2].map((i) => patchID.getX(i)), [7, 21, 255])
  assert.ok(Math.abs(color.getY(1) - 0.5) < 0.005)
})
test('a kind that does not fit in a byte stays as it is', () => {
  for (const kind of [[7, 21.5, 3], [7, 256, 3], [7, -1, 3]]) {
    const { patchID } = smallNumbers(walls(kind)).attributes
    assert.deepEqual([...patchID.array], kind)
  }
})
test('what is handed over can still be measured, and a changing list stays', () => {
  const g = walls([1, 1, 1])
  handOver(g, g.index)
  for (const q of Object.values(g.attributes)) q.onUploadCallback()
  g.index.onUploadCallback()
  assert.equal(g.attributes.position.array.length, 0)
  assert.equal(g.attributes.position.count, 3)
  assert.equal(g.index.array.length, 3)
  assert.deepEqual(g.boundingBox.max.toArray(), [4, 3, 0])
  assert.ok(g.boundingSphere.radius > 2)
})
// An iPhone with iOS 15 does not know these, and the whole game would not start.
test('the game keeps to what older iPhones understand', () => {
  for (const f of files) assert.doesNotMatch(source(f), /\.(toReversed|toSorted|toSpliced)\(/, f)
})
// The camera sees far on phones too since the far city is there. Whoever builds only
// what is near has to ask for the reach of the detailed places instead.
test('phones do not measure what to build by the view of the camera', () => {
  for (const f of ['civic.js', 'missingHousesDraw.js', 'places.js'])
    assert.doesNotMatch(source(f), /camera\.far|fog\.density/, f)
})

test('What a car can knock over keeps its corners on a phone', () => {
  const g = smallNumbers(walls([7, 21, 255])), { position, color } = g.attributes
  handOver(g, g.index, position)
  for (const q of [g.index, ...Object.values(g.attributes)]) (q.data ?? q).onUploadCallback?.()
  assert.ok(position.array.length > 0)
  assert.equal((color.data ?? color).array.length, 0)
})
