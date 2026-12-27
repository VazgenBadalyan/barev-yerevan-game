import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color } from 'three'
import { footOf, topOf, wallGLSL } from '../src/wallStone.js'
import { PanelWriter } from '../src/panelWriter.js'

test('only tall stone walls carry their height, and keep their kind', () => {
  for (const kind of [0, 1]) {
    assert.equal(footOf(kind, 2), kind)
    assert.equal(topOf(kind, 2), kind)
    assert.ok(topOf(kind, 15) > footOf(kind, 15))
    for (const value of [footOf(kind, 15), topOf(kind, 15)]) assert.equal(Math.floor(value + 0.5), kind)
  }
  for (const kind of [6.3, 14, 21, 22, 27.2]) {
    assert.equal(footOf(kind, 15), kind)
    assert.equal(topOf(kind, 15), kind)
  }
})

test('a panel is one number all over unless it is told otherwise', () => {
  const w = new PanelWriter(8), frame = { X: 0, Z: 0, x: 0, z: 0, cos: 1, sin: 0 }
  w.rectangle(frame, -1, 1, 0, 2, 0, 21, new Color(), 1, 1)
  w.rectangle(frame, -1, 1, 0, 9, 0, footOf(0, 9), new Color(), 1, 1, topOf(0, 9))
  assert.deepEqual([...w.ids.slice(0, 4)], [21, 21, 21, 21])
  assert.deepEqual([...w.ids.slice(4, 8)].map((v) => Math.round(v * 100)), [2, 2, 42, 42])
})

test('every stone face lies inside its own patch of the picture', () => {
  const faces = [...wallGLSL().match(/wallFaces\[48\]=[^;]*/)[0].matchAll(/vec4\(([^)]*)\)/g)].map((m) => m[1].split(',').map(Number)).slice(0)
  assert.equal(faces.length, 48)
  faces.forEach(([x, y, w, h], i) => {
    const left = i < 24 ? 0 : 0.5
    assert.ok(w > 0.05 && h > 0.02)
    assert.ok(x >= left && x + w <= left + 0.5, 'column ' + i)
    assert.ok(y >= 0.5 && y + h <= 1, 'row ' + i)
  })
})

test('a phone leaves out the finest relief', () => {
  assert.match(wallGLSL(), /wallPores\(m/)
  assert.doesNotMatch(wallGLSL(true), /wallPores\(m/)
})
