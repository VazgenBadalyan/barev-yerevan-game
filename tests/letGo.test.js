import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { letPicturesGo, picturesOf } from '../src/letGo.js'
import { handOver, smallNumbers } from '../src/smallNumbers.js'

class Picture {
  constructor(width, height) { Object.assign(this, { width, height, closed: 0 }) }
  close() { this.closed++ }
}

test('An unpacked picture goes once the graphics card has it, and its size stays', () => {
  const picture = new Picture(512, 256), texture = new T.Texture(picture), drawn = new T.Texture({ width: 4, height: 4 })
  letPicturesGo([texture, drawn], Picture)
  assert.equal(picture.closed, 0)
  assert.equal(drawn.onUpdate, null)
  texture.onUpdate(texture)
  assert.equal(picture.closed, 1)
  assert.deepEqual(texture.image, { width: 512, height: 256 })
  assert.equal(texture.onUpdate, null)
})

test('A picture that two textures show waits for both', () => {
  const picture = new Picture(8, 8), one = new T.Texture(picture), two = one.clone()
  letPicturesGo([one, two], Picture)
  one.onUpdate(one)
  assert.equal(picture.closed, 0)
  assert.equal(two.image, picture)
  two.onUpdate(two)
  assert.equal(picture.closed, 1)
})

test('A picture that was exchanged meanwhile is left alone', () => {
  const old = new Picture(8, 8), next = new Picture(16, 16), texture = new T.Texture(old)
  letPicturesGo([texture], Picture)
  texture.source.data = next
  texture.onUpdate(texture)
  assert.deepEqual([old.closed, next.closed, texture.image], [0, 0, next])
  // Older browsers have no such pictures.
  letPicturesGo([texture], undefined)
})

test('Every picture of a model is found once', () => {
  const map = new T.Texture(), group = new T.Group()
  group.add(new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ map, emissiveMap: map })))
  group.add(new T.Mesh(new T.BufferGeometry(), [new T.MeshBasicMaterial({ map }), new T.MeshBasicMaterial()]))
  assert.deepEqual([...picturesOf(group)], [map])
})

test('Small numbers keep the directions and colours of a wall', () => {
  const box = new T.BoxGeometry(2, 3, 4).rotateY(0.7), count = box.attributes.position.count
  const colours = Float32Array.from({ length: count * 3 }, (_, i) => (i % 11) / 10)
  box.setAttribute('color', new T.BufferAttribute(colours, 3))
  const normals = box.attributes.normal.clone()
  smallNumbers(box)
  for (let i = 0; i < count; i++) {
    for (const axis of ['getX', 'getY', 'getZ']) {
      assert.ok(Math.abs(box.attributes.normal[axis](i) - normals[axis](i)) < 0.006)
      assert.ok(Math.abs(box.attributes.color[axis](i) - colours[i * 3 + ['getX', 'getY', 'getZ'].indexOf(axis)]) < 0.003)
    }
  }
  assert.ok(box.attributes.normal.isInterleavedBufferAttribute && box.attributes.normal.normalized)
  // Colours brighter than white do not fit, so they stay as they are.
  const bright = new T.BufferGeometry().setAttribute('color', new T.BufferAttribute(new Float32Array([1.4, 1, 1]), 3))
  smallNumbers(bright)
  assert.ok(Math.abs(bright.attributes.color.getX(0) - 1.4) < 1e-6)
})

test('A wall lets go of its numbers after they were sent, and still knows its size', () => {
  const box = new T.BoxGeometry(2, 2, 2)
  handOver(smallNumbers(box))
  const radius = box.boundingSphere.radius
  for (const q of [box.index, box.attributes.position]) {
    q.onUploadCallback()
    assert.equal(q.array?.length ?? 0, 0)
  }
  assert.ok(Math.abs(radius - Math.sqrt(3)) < 1e-6)
})
