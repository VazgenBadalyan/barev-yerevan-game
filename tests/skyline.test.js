import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { faceMesh } from '../src/talkingHead.js'
import { coarsePortrait, cameraTorso } from '../src/photographer.js'
import { distantPavement, pavementUpgrade } from '../src/streaming.js'

test('far road masks recover before the curb and the nearest approach goes first', () => {
  const side = 144
  const p = { x: 72, z: 72 }
  assert.ok(distantPavement(0, 2, side, p))
  assert.ok(!distantPavement(1, 1, side, p))
  const tiles = new Set([
    { i: 0, j: 1, remote: true },
    { i: 1, j: 1, remote: true },
    { i: 0, j: 0, remote: false },
  ])
  const next = pavementUpgrade(tiles, side, p, false)
  assert.equal(next.i, 0)
  next.remote = false
  assert.equal(pavementUpgrade(tiles, side, p, true), null)
  assert.equal(pavementUpgrade(tiles, side, { x: 205, z: 205 }, true).i, 1)
  assert.equal(pavementUpgrade(tiles, side, { x: -500, z: -500 }, false), null)
})

test('the photographer retains his facial pose attributes in both meshes and never cuts the shared body', () => {
  const mesh = faceMesh(5),
    indices = mesh.index.array
  const light = coarsePortrait(indices)
  assert.equal(light.length, indices.length / 4)
  assert.ok(light.every((i) => i >= 0 && i < mesh.attributes.muscles.count))
  const body = new T.BufferGeometry()
  body.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0.48, 0, 0.1, 0.5, 0, -0.1, 0.51, 0, 0, 0.7, 0, 0, 0.8, 0.1, 0, 0.9, 0],
      3,
    ),
  )
  body.setIndex([0, 1, 2, 3, 4, 5])
  const torso = cameraTorso(body)
  assert.equal(body.index.count, 6)
  assert.equal(torso.index.count, 3)
  assert.ok(body.attributes.position.getY(5) > 0.85)
})
