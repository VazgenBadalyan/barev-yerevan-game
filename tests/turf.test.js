import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, MeshStandardMaterial, PlaneGeometry, Scene, Texture } from 'three'
import { greenCells, turf, turfGeometry } from '../src/turf.js'
import { loadStreets, size } from '../src/streets.js'
import { readFileSync } from 'node:fs'

globalThis.window = {}
globalThis.location = { search: '', hash: '' }
globalThis.fetch = async (url) => new Response(readFileSync(new URL('../public/map/' + (/roofs/.test(url) ? 'roofs.json' : 'kentron.json'), import.meta.url), 'utf8'))
await loadStreets()

const lawn = () => Object.assign(new Texture(), { userData: { grass: new Uint8Array(48 * 48).fill(1) } })
function meadow(range, map = lawn) {
  const tiles = new Map()
  for (const i of range) for (const j of range) {
    const ground = new Mesh(new PlaneGeometry(size, size), new MeshStandardMaterial())
    ground.position.set((i + 0.5) * size, 0, (j + 0.5) * size)
    ground.material.map = map()
    tiles.set(i * 2000 + j, { i, j, ground })
  }
  return tiles
}
const compile = (mesh) => {
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  mesh.material.onBeforeCompile(shader)
  return shader
}

test('grass stays put while the player moves, and only the wind changes', () => {
  const scene = new Scene(), update = turf(scene, meadow([-2, -1, 0, 1]), 2)
  const settle = (p, compact = false) => { for (let k = 0; k < 20; k++) update(p, compact, 1) }
  settle({ x: 1, z: 1 })
  const shown = () => scene.children.filter((m) => m.name === 'turf' && m.visible)
  assert.ok(shown().length >= 1)
  const built = shown().map((m) => m.geometry)
  for (let x = 1; x < 30; x += 0.5) update({ x, z: 1 }, false, x)
  assert.ok(built.every((g) => shown().some((m) => m.geometry === g)), 'walking never rebuilds grass')
  const { uniforms } = compile(shown()[0])
  const wide = uniforms.focus.value.z
  update({ x: 40, z: 1 }, false, 12.5)
  assert.equal(uniforms.breeze.value, 12.5)
  settle({ x: 40, z: 1 }, true)
  assert.ok(uniforms.focus.value.z < wide)
})

test('grass follows repainted tiles, paving and leaving the city', () => {
  const scene = new Scene(), tiles = meadow([0]), update = turf(scene, tiles, 2), p = { x: 72, z: 72 }
  const grass = () => scene.children.filter((m) => m.name === 'turf' && m.visible)
  update(p, false)
  assert.equal(grass().length, 1)
  const { uniforms } = compile(grass()[0]), { ground } = tiles.get(0)
  // Until the new picture is painted, the old outline keeps its place.
  const later = new Texture()
  ground.material.map = later
  update(p, false)
  assert.equal(grass().length, 1)
  assert.equal(uniforms.groundMask.value, later)
  later.userData.grass = new Uint8Array(48 * 48)
  update(p, false)
  assert.equal(grass().length, 0, 'paved tiles draw nothing')
  ground.material.map = lawn()
  update(p, false)
  assert.equal(grass().length, 1)
  // In winter and away from the centre there is none.
  update(null)
  assert.equal(grass().length, 0)
  assert.equal(uniforms.groundMask.value, null)
})

test('turf uses the triangles of sloped ground', () => {
  const ground = new Mesh(new PlaneGeometry(size, size, 48, 48))
  ground.position.set(size / 2, -0.012, size / 2)
  const cells = new Uint8Array(48 * 48)
  cells[5 * 48 + 7] = 1
  const { index, attributes: { position, normal } } = turfGeometry(ground, cells)
  assert.equal(index.count, 6)
  for (let k = 0; k < position.count; k++) {
    assert.ok(position.getX(k) >= 21 && position.getX(k) <= 24 && position.getZ(k) >= 15 && position.getZ(k) <= 18)
    assert.ok(normal.getY(k) > 0)
  }
  assert.equal(turfGeometry(ground, new Uint8Array(48 * 48)), null)
})

test('a narrow verge marks its cells and paving does not', () => {
  const n = 148, data = new Uint8ClampedArray(n * n * 4)
  for (let k = 0; k < n * n; k++) data.set(k % n === 62 ? [112, 153, 110, 255] : [177, 169, 159, 255], k * 4)
  const cells = greenCells(data, n, 2)
  assert.equal(cells.reduce((a, b) => a + b), 48 * 2)
  assert.ok(cells[20] && !cells[17] && !cells[23])
})
