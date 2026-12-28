import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, OrthographicCamera, PlaneGeometry } from 'three'
import { terrainTiles, terrainBatch } from '../src/terrainTiles.js'

test('Grouped ground keeps the original triangles through camera turns and changes in page ownership', () => {
  const tiles = terrainTiles(new PlaneGeometry(9, 6, 9, 6), 4, 3)
  const batch = terrainBatch(tiles[0], new MeshBasicMaterial(), 4)
  const { mesh } = batch
  const { geometry } = mesh
  assert.equal(geometry.attributes.position, tiles[0].attributes.position)
  assert.equal(geometry.attributes.normal, tiles[0].attributes.normal)
  assert.equal(geometry.attributes.uv, tiles[0].attributes.uv)
  mesh.position.set(-100, 20, 8)
  mesh.rotation.x = -Math.PI / 2
  mesh.updateMatrixWorld()
  const view = new OrthographicCamera(-.4, .4, .4, -.4, .01, 50)
  view.rotation.x = -Math.PI / 2
  function check(x, z, expected) {
    view.position.set(-100 + x, 30, 8 + z)
    view.updateMatrixWorld()
    mesh.onBeforeRender(null, null, view)
    const drawn = geometry.index.array.subarray(0, geometry.drawRange.count)
    assert.deepEqual([...drawn], expected.flatMap(i => [...tiles[i].index.array]))
  }
  for (const i of [0, 1, 2, 4]) assert.ok(batch.add(tiles[i]))
  assert.equal(batch.add(tiles[5]), false)
  check(-1, -1, [0])
  const version = geometry.index.version
  check(-1, -1, [0])
  assert.equal(geometry.index.version, version)
  check(-.5, -1, [0, 1])
  check(3.5, -1, [1, 2])
  check(2, 0, [1, 4])
  check(10, 0, [])
  check(3.5, -1, [1, 2])
  batch.reset()
  assert.equal(mesh.visible, false)
  assert.ok(batch.add(tiles[5]))
  assert.equal(mesh.visible, true)
  check(4, 1, [5])
  check(0, 0, [])
})
