import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferAttribute, BufferGeometry } from 'three'
import { PanelWriter, seal } from '../src/panelWriter.js'
import { panelAttributes, panelBuffers } from '../src/panelBuffers.js'
import { handOver, smallNumbers } from '../src/smallNumbers.js'

function wall(panels, id = 3, red = 0.9) {
  const writer = new PanelWriter()
  const frame = { X: -6884.5, Z: 1711.6, cos: 0.8, sin: 0.6, x: 421, z: -574 }
  const color = { r: red, g: 0.4, b: 0.7 }
  for (let i = 0; i < panels; i++) writer.rectangle(frame, i, i + 1, 1, 3, 0.1, id, color, 0.8, 3)
  return writer
}

// The original path copies each attribute from the writer before packing.
function reference(b, phone) {
  const g = new BufferGeometry()
  const { position, normal } = seal(b.pos, b.count)
  g.setAttribute('position', new BufferAttribute(position, 3))
  g.setAttribute('normal', new BufferAttribute(normal, 4, true))
  g.setAttribute('uv', new BufferAttribute(b.tex.slice(0, 2 * b.count), 2))
  g.setAttribute('patchID', new BufferAttribute(b.ids.slice(0, b.count), 1))
  g.setAttribute('color', new BufferAttribute(b.colors.slice(0, 3 * b.count), 3))
  return phone ? smallNumbers(g) : g
}

for (const phone of [true, false]) {
  const device = phone ? 'phone' : 'desktop'
  test(device + ' panel attributes keep every vertex after the writer is reused', () => {
    for (const [id, red] of [[7, 1], [3.25, 0.9], [35, 1.1]]) {
      const writer = wall(10, id, red)
      const g = new BufferGeometry(), expected = reference(writer, phone)
      panelAttributes(g, writer, phone)
      for (const array of [writer.tex, writer.colors, writer.ids, writer.pos]) array.fill(-100)
      for (const [key, a] of Object.entries(expected.attributes)) {
        const actual = g.attributes[key]
        assert.equal(actual.normalized, a.normalized)
        assert.equal(actual.count, a.count)
        assert.equal(actual.offset, a.offset)
        assert.deepEqual(actual.array, a.array)
      }
    }
  })

  test(device + ' only reuses a wall after its upload and clears the normal padding', () => {
    const pool = panelBuffers()
    const first = new BufferGeometry()
    panelAttributes(first, wall(300), phone, pool)
    if (phone) handOver(first)
    const keys = ['position', 'normal', 'uv']
    for (const key of keys) {
      const attribute = first.attributes[key]
      if (!phone) attribute.onUpload(function () { this.array = null })
      pool.reuse(attribute)
    }
    const live = new BufferGeometry()
    const buffers = keys.map(k => first.attributes[k].array.buffer)
    panelAttributes(live, wall(290), phone, pool)
    for (const key of keys) {
      assert.ok(!buffers.includes(live.attributes[key].array.buffer))
      const attribute = first.attributes[key]
      attribute.array.fill(55)
      attribute.onUploadCallback()
      if (phone) assert.equal(attribute.array.length, 0)
      else assert.equal(attribute.array, null)
    }
    const next = new BufferGeometry(), writer = wall(285)
    const { ball, box } = panelAttributes(next, writer, phone, pool)
    const expected = reference(writer, phone)
    const fresh = seal(writer.pos, writer.count)
    assert.deepEqual(ball, fresh.ball)
    assert.deepEqual(box, fresh.box)
    for (const key of keys) {
      assert.ok(buffers.includes(next.attributes[key].array.buffer))
      assert.deepEqual(next.attributes[key].array, expected.attributes[key].array)
    }
    pool.clear()
  })
}

test('panel reuse respects its byte limit, large outliers and idle cleanup', () => {
  const pool = panelBuffers(8192)
  function send(count) {
    const array = new Float32Array(count)
    const attr = new BufferAttribute(array, 2).onUpload(function () { this.array = null })
    pool.reuse(attr)
    attr.onUploadCallback()
    return array.buffer
  }
  const first = send(1024), second = send(1024), third = send(1024)
  assert.equal(pool.take(Float32Array, 1024).buffer, second)
  assert.equal(pool.take(Float32Array, 1024).buffer, third)
  assert.notEqual(pool.take(Float32Array, 1024).buffer, first)
  const huge = send(2048)
  assert.notEqual(pool.take(Float32Array, 2048).buffer, huge)
  const last = send(1024)
  pool.clear()
  assert.notEqual(pool.take(Float32Array, 1024).buffer, last)
})
