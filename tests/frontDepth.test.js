import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color } from 'three'
import { clearBands, dressWall, frontDepth, freeRuns, readWall, stoneFrame, trimTone } from '../src/frontDepth.js'
import { PanelWriter } from '../src/panelWriter.js'
import { footOf, topOf } from '../src/wallStone.js'
import { trimCells } from '../src/streetDetail.js'
import { trimStone } from '../src/trimStone.js'

const wall = {
  w: 16, top: 15, ground: 0, foot: 0, rise: 0.2, floors: 4, step: 3.75, clear: 0.7,
  seed: 5, edge: 0xd6c5ad, base: 0x86736a, piers: true, courses: true,
}
const build = (more) => {
  const rows = []
  frontDepth((...q) => rows.push(q), { ...wall, blocked: () => false, ...more })
  return rows
}

test('the base stops at doors and shops', () => {
  const blocked = (x, r) => Math.abs(x - 2) < 0.9 + r
  assert.deepEqual(freeRuns(16, () => false), [[-8, 8]])
  assert.deepEqual(freeRuns(16, () => true), [])
  const runs = freeRuns(16, blocked)
  assert.equal(runs.length, 2)
  for (const [a, b] of runs) for (let x = a; x <= b; x += 0.05) assert.ok(Math.abs(x - 2) > 0.89)
  for (const [x, y, , w, h] of build({ blocked }))
    if (y - h / 2 < 0.4) assert.ok(x + w / 2 < 1.2 || x - w / 2 > 2.8)
})

test('new pieces keep within the wall and stay visible as far as the roof edge', () => {
  const rows = build()
  assert.ok(rows.length >= 6 && rows.length < 24)
  for (const [x, y, z, w, h, d] of rows) {
    assert.ok(Math.abs(x) + w / 2 <= wall.w / 2 + 0.05)
    assert.ok(y + h / 2 <= wall.top)
    assert.ok(z + d / 2 > 0.05 && z + d / 2 < 0.2, 'shallow, in front of the wall')
  }
  const [cell] = trimCells(rows.map((q) => [10, q[1], 10, q[3], q[4], q[5]]))
  assert.equal(cell.tiers[1].length + cell.tiers[2].length, 0)
})

test('a steep street gets no level base, and narrow margins no pier', () => {
  assert.ok(build({ rise: 2 }).every(([, y, , w]) => w < 1 || y > 2))
  assert.ok(build({ clear: 0.1 }).every(([, , , , h]) => h < 2))
})

test('a stone frame surrounds the border of its window without covering it', () => {
  const strips = []
  stoneFrame({ panel: (...q) => strips.push(q) }, 3, 1, 3, 1.6, 0xffffff)
  assert.equal(strips.length, 4)
  for (const [x, lo, hi, , w] of strips)
    assert.ok(Math.abs(x - 3) - w / 2 >= 0.8 - 1e-9 || lo >= 3 - 1e-9 || hi <= 1 + 1e-9)
})

test('trim leans towards the stone of its wall', () => {
  assert.equal(trimTone(0xd6c5ad, 0xc98a70, 0, 0), 0xd6c5ad)
  const some = trimTone(0xd6c5ad, 0xc98a70, 0, 0.5)
  assert.ok((some & 255) < 0xad && some >> 16 < 0xd6)
})

test('all trim shares one material, with and without instances', () => {
  const s = { vertexShader: '#include <begin_vertex>', fragmentShader: '#include <color_fragment>\n#include <normal_fragment_maps>' }
  trimStone().onBeforeCompile(s)
  assert.match(s.vertexShader, /USE_INSTANCING_COLOR/)
  assert.match(s.fragmentShader, /dressedFace\(p,size/)
})

function finished(rows, boxes = [], w = 12) {
  const writer = new PanelWriter(64), frame = { X: 5, Z: 7, x: 0, z: 0, cos: Math.cos(0.6), sin: Math.sin(0.6), yaw: 0.6 }
  writer.rectangle(frame, -w / 2, w / 2, -0.7, 14, 0, footOf(0, 14), new Color(0xc98a70), 1, 1, topOf(0, 14))
  for (const [x, lo, hi, l, z = 0.04] of rows) writer.rectangle(frame, x - l / 2, x + l / 2, lo, hi, z, 7, new Color(), 1, 1)
  const trim = boxes.map(([x, y, z, l, h, d]) => [frame.X + x * frame.cos + z * frame.sin, y, frame.Z - x * frame.sin + z * frame.cos, l, h, d, frame.yaw, 0])
  return readWall(frame, w, writer, 0, trim, 0)
}
const windows = [0.9, 4.4, 7.9, 11.2].flatMap((y) => [-3.6, 0, 3.6].map((x) => [x, y, y + 1.9, 1.5]))
const dress = (wall, seed = 7) => {
  const rows = []
  dressWall((...q) => rows.push(q), wall, { w: 12, foot: 0, rise: 0.1, seed, edge: 0xd6c5ad })
  return rows
}

test('a finished wall tells where its openings are', () => {
  const wall = finished(windows)
  assert.equal(wall.main.kind, 0)
  assert.equal(wall.blocks.length, 12)
  assert.ok(Math.abs(wall.blocks[0].x0 + 4.35) < 1e-6)
  assert.deepEqual([wall.base, wall.courses, wall.piers], [false, [], 0])
  assert.equal(finished(windows.slice(0, 3), [], 12).blocks.length, 3)
})

test('new depth never crosses a window, a door or a balcony', () => {
  const openings = [...windows.slice(1), [-3.6, -0.1, 2.4, 1.6], [0, 4.2, 5.4, 2.6, 1.05]]
  for (let seed = 1; seed < 40; seed++) {
    const wall = finished(openings)
    for (const [x, y, , w, h] of dress(wall, seed))
      for (const q of wall.blocks)
        assert.ok(x + w / 2 <= q.x0 + 1e-6 || x - w / 2 >= q.x1 - 1e-6 || y + h / 2 <= q.y0 + 1e-6 || y - h / 2 >= q.y1 - 1e-6, 'seed ' + seed)
  }
})

test('a wall that has its own courses, piers and base is left alone', () => {
  const own = [[0, 3.6, 0.1, 12, 0.2, 0.4], [0, 7.1, 0.1, 12, 0.2, 0.4], [0, 10.5, 0.1, 12, 0.2, 0.4], [0, 0.2, 0.1, 12, 0.9, 0.3], [-5.7, 7, 0.1, 0.5, 12, 0.3], [5.7, 7, 0.1, 0.5, 12, 0.3]]
  const wall = finished(windows, own)
  assert.ok(wall.base && wall.courses.length === 3 && wall.piers)
  assert.equal(dress(wall).length, 0)
  assert.ok(dress(finished(windows)).length > 4)
})

test('courses run between the storeys', () => {
  const bands = clearBands(finished(windows).blocks, 12, 2.6, 12.9)
  assert.deepEqual(bands.map(([a, b]) => [+a.toFixed(1), +b.toFixed(1)]), [[2.8, 4.4], [6.3, 7.9], [9.8, 11.2]])
  // One narrow window halfway up a staircase does not stop them.
  assert.equal(clearBands([...finished(windows).blocks, { x0: 5, x1: 5.9, y0: 2.6, y1: 4.6, z: 0 }], 12, 2.6, 12.9).length, 3)
})

test('a cornice does not count as an obstacle at the corner', () => {
  const wall = finished(windows, [[0, 13.6, 0.1, 12.2, 0.3, 0.5]])
  assert.equal(dress(wall).filter(([, , , w, h]) => h > 5 && w < 1).length, 2)
})
