import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, MeshStandardMaterial, PlaneGeometry, Scene, Texture } from 'three'
import { groundDetail, nearbyKerbs, surfaceHeight } from '../src/groundDetail.js'
import { greenCells, turfGeometry } from '../src/turf.js'
import { surfaceGLSL } from '../src/groundCover.js'
import { size } from '../src/streets.js'

test('grass follows both halves of a folded terrain cell', () => {
  const ground = new Mesh(new PlaneGeometry(size, size))
  ground.position.set(size / 2, -0.012, size / 2)
  ground.geometry.attributes.position.setZ(3, 8)
  assert.equal(surfaceHeight(ground, 12, 18), -0.012)
  assert.equal(surfaceHeight(ground, size * 0.75, size * 0.75), 3.988)
})

const lawn = () => Object.assign(new Texture(), { userData: { grass: new Uint8Array(48 * 48).fill(1) } })
const noStreets = { near: () => [], fixtures: () => [] }
function meadow(range, map = lawn) {
  const tiles = new Map()
  for (const i of range) for (const j of range) {
    const ground = new Mesh(new PlaneGeometry(size, size))
    ground.position.set((i + 0.5) * size, 0, (j + 0.5) * size)
    ground.material.map = map()
    tiles.set(i * 2000 + j, { i, j, ground })
  }
  return tiles
}

test('grass stays put while the player moves, and only the wind changes', () => {
  const scene = new Scene(), tiles = meadow([-2, -1, 0, 1])
  const update = groundDetail(scene, noStreets, tiles, 2)
  const settle = (p, compact = false) => { for (let k = 0; k < 20; k++) update(p, compact, 0, 1) }
  settle({ x: 1, z: 1 })
  const turf = () => scene.children.filter(m => m.name === 'turf' && m.visible)
  assert.equal(turf().length, 4)
  const built = turf().map(m => m.geometry)
  for (let x = 1; x < 30; x += 0.5) update({ x, z: 1 }, false, 0, x)
  assert.ok(built.every(g => turf().some(m => m.geometry === g)), 'walking never rebuilds grass')
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  turf()[0].material.onBeforeCompile(shader)
  assert.ok(shader.uniforms.focus.value.z >= 100)
  update({ x: 40, z: 1 }, false, 0, 12.5)
  assert.equal(shader.uniforms.breeze.value, 12.5)
  settle({ x: 40, z: 1 }, true)
  assert.ok(shader.uniforms.focus.value.z < 100)
})

test('grass follows repainted tiles, winter, paving and leaving the city', () => {
  const scene = new Scene(), tiles = meadow([0])
  const update = groundDetail(scene, noStreets, tiles, 2)
  const p = { x: 72, z: 72 }
  const grass = () => scene.children.filter(m => m.visible)
  update(p, false, 0)
  assert.equal(grass().length, 1)
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  grass()[0].material.onBeforeCompile(shader)
  const { ground } = tiles.get(0)
  // Until the new picture is painted, the old outline keeps its place.
  const later = new Texture()
  ground.material.map = later
  update(p, false, 0)
  assert.equal(grass().length, 1)
  assert.equal(shader.uniforms.groundMask.value, later)
  later.userData.grass = new Uint8Array(48 * 48)
  update(p, false, 0)
  assert.equal(grass().length, 0, 'paved tiles draw nothing')
  ground.material.map = lawn()
  update(p, false, 0)
  assert.equal(grass().length, 1)
  update(p, false, 1)
  assert.equal(grass().length, 0)
  update(p, false, 0)
  assert.equal(grass().length, 1)
  update(null)
  assert.equal(grass().length, 0)
  assert.equal(shader.uniforms.groundMask.value, null)
})

test('turf uses the triangles of sloped ground', () => {
  const ground = new Mesh(new PlaneGeometry(size, size, 48, 48))
  ground.position.set(size / 2, -0.012, size / 2)
  const grid = ground.geometry.attributes.position
  for (let k = 0; k < grid.count; k++) grid.setZ(k, Math.sin(grid.getX(k)) * 3)
  const cells = new Uint8Array(48 * 48)
  cells[5 * 48 + 7] = 1
  const turf = turfGeometry(ground, cells)
  assert.equal(turf.index.count, 6)
  const { position, normal } = turf.attributes
  for (let k = 0; k < position.count; k++) {
    assert.ok(position.getX(k) >= 21 && position.getX(k) <= 24 && position.getZ(k) >= 15 && position.getZ(k) <= 18)
    assert.ok(Math.abs(position.getY(k) - surfaceHeight(ground, position.getX(k), position.getZ(k))) < 1e-4)
    assert.ok(normal.getY(k) > 0)
  }
  assert.equal(turfGeometry(ground, new Uint8Array(48 * 48)), null)
})

test('a narrow verge marks its cells and paving does not', () => {
  const n = 148, data = new Uint8ClampedArray(n * n * 4)
  for (let k = 0; k < n * n; k++) data.set(k % n === 62 ? [112, 153, 71, 255] : [177, 169, 159, 255], k * 4)
  const cells = greenCells(data, n, 2)
  assert.equal(cells.reduce((a, b) => a + b), 48 * 2)
  assert.ok(cells[20] && !cells[17] && !cells[23])
})

test('painted grass never turns into paving', () => {
  const land = surfaceGLSL.slice(surfaceGLSL.indexOf('if(base.g>base.r*1.40'), surfaceGLSL.indexOf('}else{'))
  assert.match(land, /surfaceWeights=vec3\(0\.,/)
  assert.doesNotMatch(land, /\bdetail\b/, 'no paving texture on green land')
})

test('other plants repeat with the tile, so none is cut at a seam', () => {
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '#include <map_fragment>' }
  const scene = new Scene()
  groundDetail(scene, noStreets, meadow([0]), 2)({ x: 72, z: 72 }, false, 0, 0)
  scene.children.find(m => m.name === 'turf').material.onBeforeCompile(shader)
  const source = shader.fragmentShader
  for (const [, count] of source.matchAll(/q=at\*(\d+)\.\/TILE/g)) assert.ok(source.includes(`mod(id,${count}.)`))
  // Rows turned by a 3-4-5 triangle meet themselves again after a fifth.
  const [, turned, period] = source.match(/\*at,clover,turfPixel,(\d+)\.,(\d+)\./)
  assert.equal(turned / 5, +period)
})

test('curbs deduplicate index cells and leave crossings open across tile seams', () => {
  const edge = {
    a: { x: -30, z: 0, links: [] }, b: { x: 30, z: 0, links: [] },
    nx: 1, nz: 0, length: 60, street: { w: 10, en: 'Test Street' },
  }
  const net = { near: () => [edge], fixtures: (i, j) => i || j ? [] : [{ kind: 'crossing', x: 0, z: 0 }] }
  const rows = nearbyKerbs(net, { x: 0, z: 0 }, 26)
  assert.ok(rows.length > 10)
  assert.equal(new Set(rows.map(r => [r[0], r[2]].join())).size, rows.length)
  assert.ok(rows.every(r => Math.abs(r[0]) > 2.31 && r.every(Number.isFinite)))
  edge.street.en = 'Davtashen bridge'
  assert.equal(nearbyKerbs(net, { x: 0, z: 0 }, 26).length, 0)
})

test('curb ends clear disconnected roads, parallel lanes and bends in the same street', () => {
  const street = { w: 10, en: 'Main' }
  const owner = {
    a: { x: -30, z: 0, links: [] }, b: { x: 30, z: 0, links: [] },
    nx: 1, nz: 0, length: 60, street,
  }
  const crossing = {
    a: { x: 0, z: -20, links: [] }, b: { x: 0, z: 20, links: [] },
    nx: 0, nz: 1, length: 40, street: { w: 5, en: '' },
  }
  const parallel = { ...owner, a: { x: -30, z: 6 }, b: { x: 30, z: 6 }, street: { w: 4 } }
  const net = { near: () => [owner, crossing, parallel], fixtures: () => [] }
  for (const road of [crossing.street, street]) {
    crossing.street = road
    const stones = nearbyKerbs(net, { x: 0, z: 0 }, 26).filter(row => row[6] === 0)
    assert.ok(stones.length > 8)
    for (const [x, , z, length] of stones) {
      assert.ok(z < 0)
      assert.ok(Math.abs(x) - length / 2 >= road.w / 2)
    }
  }
})

test('both curb faces follow the current pavement mask, including the shadow pass', () => {
  const scene = new Scene()
  const ground = new Mesh(new PlaneGeometry(size, size))
  ground.position.set(size / 2, 0, size / 2)
  ground.material.map = new Texture()
  const edge = {
    a: { x: 20, z: 40, links: [] }, b: { x: 60, z: 40, links: [] },
    nx: 1, nz: 0, length: 40, street: { w: 10, en: 'Main' },
  }
  const update = groundDetail(scene, { near: () => [edge], fixtures: () => [] },
    new Map([[0, { i: 0, j: 0, ground }]]), 2)
  const p = { x: 40, z: 40 }
  update(p, false, true)
  const batch = scene.children.find(m => m.isInstancedMesh)
  assert.ok(batch.count > 0)
  for (let i = 0; i < batch.count; i++) {
    const matrix = batch.instanceMatrix.array
    const outward = matrix[i * 16 + 10]
    const z = matrix[i * 16 + 14]
    assert.ok(outward * (z - 40) > 5)
  }
  const masks = [batch.material, batch.customDepthMaterial].map(material => {
    const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>' }
    material.onBeforeCompile(shader)
    return shader.uniforms.curbMask
  })
  assert.ok(masks.every(m => m.value === ground.material.map))
  ground.material.map = new Texture()
  update(p, false, true)
  assert.ok(masks.every(m => m.value === ground.material.map))
  update(null)
  assert.ok(masks.every(m => m.value === null))
})

test('raised slabs have sloped bevels and continuous grades across four pavement tiles', async () => {
  const { pavingSlabs } = await import('../src/pavingSlabs.js')
  const scene = new Scene(), tiles = new Map()
  for (const i of [-1, 0]) for (const j of [-1, 0]) {
    const ground = new Mesh(new PlaneGeometry(size, size), new MeshStandardMaterial())
    ground.position.set((i + 0.5) * size, 0, (j + 0.5) * size)
    ground.material.map = new Texture()
    const grid = ground.geometry.attributes.position
    for (let k = 0; k < grid.count; k++) grid.setZ(k, (ground.position.x + grid.getX(k)) * 0.07)
    tiles.set(i * 2000 + j, { i, j, ground })
  }
  const update = pavingSlabs(scene, tiles)
  update({ x: 0, z: 0 }, false)
  const positions = new Set()
  assert.equal(scene.children.length, 4)
  for (const mesh of scene.children) {
    const { position, slabRect, slabHeights } = mesh.geometry.attributes
    assert.ok(position.getY(0) > position.getY(5) && position.getY(5) > 0)
    assert.ok(mesh.geometry.instanceCount <= slabRect.count)
    for (let k = 0; k < mesh.geometry.instanceCount; k++) {
      const x = slabRect.getX(k), z = slabRect.getY(k)
      assert.ok(!positions.has([x, z].join()))
      positions.add([x, z].join())
      assert.ok(Math.abs(slabHeights.getX(k) - x * 0.07) < 1e-5)
      assert.ok(Math.abs(slabHeights.getY(k) - (x + slabRect.getZ(k)) * 0.07) < 1e-5)
    }
  }
  assert.ok(positions.size > 1200)
  update({ x: 60, z: 60 }, true)
  assert.equal(scene.children.filter(m => m.visible).length, 1)
  update(null)
  assert.ok(scene.children.every(m => !m.visible && !m.material.map))
})
