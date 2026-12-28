import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Float32BufferAttribute } from 'three'
import { PanelWriter, acquireWriter, releaseWriter } from '../src/panelWriter.js'
import { panelIndex } from '../src/panelIndex.js'

const frame = { X: -6517.35, Z: 3234.81, cos: 0.8, sin: -0.6, x: -197, z: 198 }
const color = { r: 0.37, g: 0.54, b: 0.93 }
test('Tile staging retains wall coordinates, UVs and shading across resizes', () => {
  const a = new PanelWriter(2)
  for (const kind of [0, 8.26, 24, 21]) {
    const n = a.count
    a.rectangle(frame, -1, 1, 2, 5, 0.12, kind, color, 0.79, 3)
    assert.equal(a.count, n + 4)
    for (let i = 0; i < 4; i++) {
      const x = i === 0 || i === 3 ? -1 : 1,
        y = i < 2 ? 2 : 5
      const start = n + i
      assert.equal(a.ids[start], Math.fround(kind))
      assert.deepEqual(
        [...a.pos.slice(start * 3, start * 3 + 3)],
        [frame.X + x * 0.8 + 0.12 * -0.6, y, frame.Z - x * -0.6 + 0.12 * 0.8],
      )
      assert.equal(a.colors[start * 3], Math.fround(color.r * (i > 1 ? 0.79 : 1)))
      const uv =
        kind === 0
          ? [(x + 0.12 + frame.x * 0.74 + frame.z * 0.34) / 6.9, y / 6.1]
          : kind === 24
            ? [x / 4.8, y / 4.8]
            : [x < 0 ? 0.004 : 2.996, i < 2 ? 0.006 : 0.994]
      assert.deepEqual([...a.tex.slice(start * 2, start * 2 + 2)], uv.map(Math.fround))
    }
  }
})
test('A streamed tile retains its own attributes and indices when another uses the staging area', () => {
  const a = acquireWriter()
  a.rectangle(frame, 0, 0.1, 1, 3, 0.08, 21, color, 1, 1)
  const attribute = new Float32BufferAttribute(a.pos.subarray(0, a.count * 3), 3)
  const positions = [...attribute.array]
  assert.deepEqual([...panelIndex(a.count, a)], [0, 1, 2, 0, 2, 3])
  assert.equal(a.coarseCount, 0)
  releaseWriter(a)
  const b = acquireWriter()
  assert.equal(a, b)
  assert.equal(b.count, 0)
  b.rectangle(frame, 0, 4, 0, 4, 0.42, 21, color, 1, 1)
  panelIndex(b.count, b)
  assert.equal(b.coarseCount, 6)
  assert.deepEqual([...attribute.array], positions)
  releaseWriter(b)
})

test('the shared writer is used again right away, and let go when nobody builds for a while', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const first = acquireWriter()
  releaseWriter(first)
  t.mock.timers.tick(3000)
  assert.equal(acquireWriter(), first)
  releaseWriter(first)
  t.mock.timers.tick(3000)
  assert.equal(acquireWriter(), first, 'the clock starts anew each time')
  releaseWriter(first)
  t.mock.timers.tick(4001)
  assert.notEqual(acquireWriter(), first)
})
