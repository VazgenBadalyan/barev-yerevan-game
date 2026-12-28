import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PanelWriter } from '../src/panelWriter.js'
import { weld, weldPanels } from '../src/weld.js'

const frame = { x: 102, z: -36, X: -6891.2127, Z: 3100.567, cos: 0.6, sin: -0.8 }
const colour = { r: 0.415, g: 0.55, b: 0.174 }

// The previous stonework path wrote a separate vertex at each end of the diagonal.
function compare(panels, storage) {
  const loose = { pos: [], colors: [], ids: [], tex: [] }
  const { X, Z, cos, sin } = frame
  for (const [n, panel] of panels.entries()) {
    const tint = 6 + n * 0.05
    for (let i = 0; i < 4; i++) {
      const [x, y, z] = panel[i]
      storage.vertex(frame, x, y, z, tint, colour, i > 1 ? 0.71 : 1, n % 2 ? i / 7 : undefined, n % 2 ? y / 9 : undefined)
    }
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = panel[i]
      const light = i > 1 ? 0.71 : 1
      loose.pos.push(X + x * cos + z * sin, y, Z - x * sin + z * cos)
      loose.colors.push(colour.r * light, colour.g * light, colour.b * light)
      loose.ids.push(tint)
      if (n % 2) loose.tex.push(i / 7, y / 9)
      else loose.tex.push((x + z + frame.x * 0.74 + frame.z * 0.34) / 6.9, y / 6.1)
    }
  }
  const result = weldPanels(storage)
  assert.deepEqual(result, weld(loose))
  return result
}

const flat = [[1, 2, 0], [3, 2, 0], [3, 6, 0], [1, 6, 0]]
const folded = [[1, 2, 0], [3, 2, 0], [3, 6, 0.55], [1, 6, 0]]
const strip = [[1, 2, 1], [1.00002, 2, 1], [1.00002, 5, 1.00008], [1, 5, 1]]
const half = [flat[0], flat[0], flat[2], flat[3]]

test('Landmark trim preserves folded, very narrow and triangular surfaces after reuse', () => {
  const staging = new PanelWriter(4)
  const a = compare([flat, folded, strip, half, [...half].reverse()], staging)
  const before = structuredClone(a)
  staging.count = 0
  const b = compare([folded, flat], staging)
  assert.equal(b.position.length, 30)
  assert.deepEqual(a, before)
  assert.ok(b.index instanceof Uint16Array)
})

test('A large building keeps all six shadow indices per face with 32-bit offsets', () => {
  const result = compare(Array.from({ length: 16384 }, (_, n) => n % 3 ? flat : folded), new PanelWriter(64))
  assert.ok(result.index instanceof Uint32Array)
  assert.equal(result.index.length, 16384 * 6)
})
