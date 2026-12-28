import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { daylight, evening } from '../src/squareShow.js'
import { bindLamps, lampAt, lampHeads, lampsAround, squareLamps, streetHalos, updateLights, lightsChanged } from '../src/streetLighting.js'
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
test('A lantern put down by hand gets a halo and light on the ground, but only once', () => {
  const scene = new Scene(),
    halos = streetHalos(scene),
    dots = scene.children[0]
  try {
    evening.value = 1
    const p = { x: 900, z: 900 }
    lampAt(p.x, p.z)
    lampAt(p.x + 1, p.z)
    lampAt(squareLamps[0].x, squareLamps[0].z)
    updateLights(p, new Map(), halos)
    assert.equal(dots.geometry.drawRange.count, 1)
    assert.equal(dots.geometry.attributes.position.getX(0), 900)
    // The ground reads its light from this picture, 2 m for each dot.
    const shader = { uniforms: {} }
    bindLamps(shader)
    const { data } = shader.uniforms.lightField.value.image,
      at = shader.uniforms.fieldOrigin.value
    const slot = (x, z) => data[Math.floor((z - at.y) / 2 + 128) * 256 + Math.floor((x - at.x) / 2 + 128)]
    assert.ok(slot(900, 900) > 200 && slot(930, 900) === 0)
    // People and cars near lamps get some of that light, and it does not jump
    // from one step to the next.
    assert.ok(lampsAround(900, 900) > 0.3 && lampsAround(960, 900) === 0 && lampsAround(5000, 0) === 0)
    for (let x = 860; x < 940; x += 2) assert.ok(Math.abs(lampsAround(x, 900) - lampsAround(x + 2, 900)) < 0.16)
  } finally {
    evening.value = 0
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
