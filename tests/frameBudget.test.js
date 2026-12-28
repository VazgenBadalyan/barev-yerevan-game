import { PlaneGeometry, Vector3 } from 'three'
import { terrainTiles } from '../src/terrainTiles.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frameBudget, pixelRatio } from '../src/frameBudget.js'
import { trimCells, detailCount } from '../src/streetDetail.js'
test('Auto ignores a single stall, downscales sustained load and recovers slowly', () => {
  const b = frameBudget('unknown')
  assert.equal(b.mode, 'Auto')
  const run = (n, ms) => {
    for (let j = 0; j < n; j++) b.sample(ms)
  }
  run(150, 17)
  run(1, 600)
  run(149, 17)
  assert.equal(b.scale, 1)
  run(64, 40)
  assert.equal(b.scale, 0.87)
  run(450, 17)
  assert.equal(b.scale, 0.87)
  run(150, 17)
  assert.equal(b.scale, 1)
  run(200, 85)
  assert.equal(b.scale, 0.67)
  b.cycle()
  assert.equal(b.mode, 'Smooth')
  assert.equal(b.scale, 1)
  b.cycle()
  assert.equal(b.mode, 'Sharp')
  run(500, 50)
  assert.equal(b.scale, 1)
  b.cycle()
  assert.equal(b.mode, 'Auto')
})
test('Auto does not switch the light in the corners on and off for ever', () => {
  // A computer that manages the coarser picture easily and the finer one not at all.
  const b = frameBudget('Auto')
  let changes = 0
  for (let s = 0; s < 600; ) {
    const ms = b.scale === 1 ? 26 : 16
    if (b.sample(ms)) changes++
    s += ms / 1000
  }
  // It was one change every seven seconds, 85 in these ten minutes.
  assert.ok(changes < 20, changes + ' changes')
  // Once the finer picture has gone well for a while, one slow moment is forgotten soon.
  const calm = frameBudget('Auto')
  const until = (scale, ms) => {
    let s = 0
    for (; calm.scale !== scale && s < 100; s += ms / 1000) calm.sample(ms)
    return s
  }
  until(0.87, 30)
  assert.ok(until(1, 16) < 13)
  for (let s = 0; s < 90; s += 0.016) calm.sample(16)
  until(0.87, 30)
  assert.ok(until(1, 16) < 13)
  // Right after that it was too much again, so this time it waits longer.
  until(0.87, 30)
  assert.ok(until(1, 16) > 18)
})
test('Smooth limits the actual pixel count at desktop and high DPI resolutions', () => {
  for (const [w, h, dpr] of [
    [1280, 720, 1],
    [1920, 1080, 1],
    [1680, 1050, 2],
    [3840, 2160, 2],
  ]) {
    const full = pixelRatio(w, h, dpr, false, 1),
      smooth = pixelRatio(w, h, dpr, true, 1)
    assert.ok(w * h * full ** 2 <= 3100001)
    assert.ok(smooth <= full && w * h * smooth ** 2 <= 1050001)
    assert.ok(pixelRatio(w, h, dpr, true, 0.87) < smooth)
  }
})
test('One long stall changes nothing, repeated ones lower the resolution', () => {
  const budget = frameBudget('Auto')
  assert.equal(budget.sample(500), false)
  for (let i = 0; i < 25; i++) budget.sample(500)
  assert.equal(budget.scale, 0.87)
})
test('Fine trim drops before balcony slabs and all details return close up', () => {
  const rows = [
    [1, 2, 4, 0.083, 1, 0.086],
    [3, 9, 2, 2, 0.19, 0.25],
    [1, 5, 6, 3, 0.14, 1.5],
    [71, 5, 8, 2, 1, 1],
  ]
  const [cell, other] = [...trimCells(rows)]
  assert.deepEqual(
    cell.tiers.map((t) => t.length),
    [1, 1, 1],
  )
  assert.equal(other.tiers[0].length, 1)
  const q = { ...cell, large: 1, middle: 2, all: 3 }
  for (const [x, count] of [
    [0, 3],
    [151, 2],
    [241, 1],
    [367, 0],
    [21, 3],
  ])
    assert.equal(detailCount(q, { x, z: 0 }), count)
})

test('Smooth keeps nearby façade details while reducing distant fittings', () => {
  const cell = { x: 30, z: 30, large: 10, middle: 19, all: 31 }
  assert.equal(detailCount(cell, { x: 76, z: 20 }, true), 31)
  assert.equal(detailCount(cell, { x: 126, z: 20 }, true), 19)
  assert.equal(detailCount(cell, { x: 126, z: 20 }), 31)
  assert.equal(detailCount(cell, { x: 172, z: 20 }, true), 10)
  assert.equal(detailCount(cell, { x: 172, z: 20 }), 19)
})

test('Splitting distant terrain retains every triangle and shared normal, including partial edge tiles', () => {
  const plane = new PlaneGeometry(140, 155, 13, 17)
  const p = plane.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, 12 * Math.sin(i * 0.424))
  plane.computeVertexNormals()
  const tiles = terrainTiles(plane, 6, 7)
  assert.equal(tiles.length, 9)
  const faces = (g) => {
    let out = [],
      indices = g.index.array
    for (let i = 0; i < indices.length; i += 3) out.push(indices.slice(i, i + 3).join('/'))
    return out
  }
  assert.deepEqual(tiles.flatMap(faces).sort(), faces(plane).sort())
  for (const tile of tiles) {
    assert.equal(tile.attributes.position, p)
    assert.equal(tile.attributes.normal, plane.attributes.normal)
    for (let index of tile.index.array) {
      const v = new Vector3().fromBufferAttribute(p, index)
      assert.ok(tile.boundingBox.containsPoint(v))
      assert.ok(tile.boundingSphere.distanceToPoint(v) < 0.000001)
    }
  }
})
