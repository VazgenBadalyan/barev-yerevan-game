import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { daylight, evening } from '../src/squareShow.js'
import { lampHeads, streetHalos, updateLights, lightsChanged } from '../src/streetLighting.js'
import { lanterns } from '../src/oldStreet.js'
import { sarmenKerb } from '../src/sarmenKerb.js'

test('The lantern points sit on the lenses on sloped ground, including Abovyan and Sarmen', () => {
  const boxes = [
    [3, 6.61, 4, 0.68, 0.08, 0.33, 0, 0xfdeac7],
    [3, 6.68, 4, 0.75, 0.16, 0.41, 0, 0x404043],
  ]
  lanterns(boxes, 14, 17, 0)
  const heads = lampHeads(boxes, (x, z) => x + z)
  assert.equal(heads.length, 4)
  assert.deepEqual(heads[0], [3, 13.61, 4])
  assert.equal(heads[2][0], 14)
  assert.ok(Math.abs(heads[2][1] - 36.342) < 0.001)
  const fixtures = []
  sarmenKerb(fixtures, [], () => true)
  assert.equal(lampHeads(fixtures, () => 1).length, 6)
})
test('Street glow reuses one geometry, fades in at night and clears stale tiles', () => {
  const scene = new Scene(),
    halos = streetHalos(scene),
    dots = scene.children[0]
  assert.equal(scene.children.length, 1)
  const pos = { x: 0, z: 0 },
    tiles = new Map([
      [
        1,
        {
          lamps: [pos],
          heads: [
            [0, 6, 0],
            [300, 7, 300],
          ],
        },
      ],
    ])
  try {
    evening.value = 0
    halos.visible = true
    assert.equal(dots.visible, false)
    evening.value = 1
    halos.visible = true
    updateLights(pos, tiles, halos)
    assert.equal(dots.visible, true)
    assert.equal(dots.geometry.drawRange.count, 1)
    const points = dots.geometry.attributes.position
    const v = points.version
    updateLights({ x: 2, z: 0 }, tiles, halos)
    assert.equal(points.version, v)
    tiles.clear()
    lightsChanged()
    updateLights(pos, tiles, halos)
    assert.equal(dots.geometry.drawRange.count, 0)
    assert.equal(dots.geometry.attributes.position, points)
    assert.equal(dots.material.depthWrite, false)
    assert.equal(dots.material.depthTest, true)
  } finally {
    evening.value = 0
    lightsChanged()
  }
})

test('A page that opens anew goes on at the same time of day, with its light', () => {
  const before = daylight.minutes
  daylight.resume(21 * 60 + 12)
  assert.deepEqual([daylight.minutes, daylight.index, evening.value], [21 * 60 + 12, 3, 1])
  daylight.resume(9 * 60)
  assert.deepEqual([daylight.index, evening.value, daylight.morning], [0, 0, 1])
  daylight.resume(before)
})
