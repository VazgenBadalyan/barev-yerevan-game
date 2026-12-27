import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, Object3D, PlaneGeometry, Scene, Texture } from 'three'
import { pitGeometry, pitSize, plantedSites, treePits } from '../src/treePits.js'
import { surfaceHeight } from '../src/surfaceHeight.js'
import { meadowGLSL } from '../src/groundCover.js'
import { size } from '../src/streets.js'

function tile(i, j, wood = [], slope = 0) {
  const ground = new Mesh(new PlaneGeometry(size, size, 48, 48))
  ground.position.set((i + 0.5) * size, -0.012, (j + 0.5) * size)
  const grid = ground.geometry.attributes.position
  for (let k = 0; k < grid.count; k++) grid.setZ(k, grid.getX(k) * slope)
  ground.material.map = new Texture()
  return { i, j, ground, wood }
}

test('a bed leaves soil around the roots and fits between the curb and the walk', () => {
  for (let h = 3; h < 24; h++) {
    const { root, radius } = pitSize(h)
    assert.ok(radius - root >= 0.4)
    assert.ok(radius <= 1.05)
  }
})

test('beds follow the slope and stay above the raised paving slabs', () => {
  const slot = tile(0, 0, [], 0.12)
  const g = pitGeometry(slot.ground, [[40, 50, 11], [90, 20, 6]])
  const { position, normal, look } = g.attributes
  let low = Infinity
  for (let k = 0; k < position.count; k++) {
    const y = position.getY(k) - surfaceHeight(slot.ground, position.getX(k), position.getZ(k))
    if (look.getX(k) === 0) low = Math.min(low, y)
    assert.ok(y < 0.07)
    assert.ok(normal.getY(k) >= 0)
  }
  assert.ok(low > 0.021)
  // Every face of the soil looks up.
  const { index } = g
  for (let k = 0; k < index.count; k += 3) {
    const [a, b, c] = [0, 1, 2].map((n) => index.getX(k + n))
    if (look.getX(a)) continue
    const ux = position.getX(b) - position.getX(a), uz = position.getZ(b) - position.getZ(a)
    const vx = position.getX(c) - position.getX(a), vz = position.getZ(c) - position.getZ(a)
    assert.ok(uz * vx - ux * vz > -1e-6)
  }
})

test('trees built by hand get a bed at street level or on a low terrace, not in pots', () => {
  const slot = tile(0, 0)
  const site = new Group()
  site.position.set(50, 0, 50)
  const tree = (x, y, z, ht = 10) => {
    const o = new Object3D()
    o.position.set(x, y, z)
    if (ht) o.userData.ht = ht
    site.add(o)
    return o
  }
  const sites = plantedSites([tree(1, 0, 2), tree(5, 0.115, 2), tree(9, 0.51, 2), tree(12, 0, 2, 0), tree(200, 0, 2)], slot)
  assert.deepEqual(sites.map(([x, z]) => [x, z]), [[51, 52], [55, 52]])
  assert.ok(Math.abs(sites[1][3] - 0.115) < 1e-9)
})

test('beds follow repainted tiles, late trees and leaving the city', () => {
  const scene = new Scene(), slot = tile(0, 0, [[40, 50, 11, 1]]), planted = []
  const update = treePits(scene, new Map([[0, slot]]), 2, {}, planted)
  const p = { x: 45, z: 50 }
  update(p, false)
  const [mesh] = scene.children
  assert.ok(mesh.visible)
  const before = mesh.geometry
  update(p, false)
  assert.equal(mesh.geometry, before, 'walking builds nothing')
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  mesh.material.onBeforeCompile(shader)
  slot.ground.material.map = new Texture()
  update(p, false)
  assert.equal(shader.uniforms.pitMask.value, slot.ground.material.map)
  const late = new Object3D()
  late.position.set(60, 0, 60)
  late.userData.ht = 8
  planted.push(late)
  update(p, false)
  assert.equal(mesh.geometry.attributes.position.count, before.attributes.position.count * 2)
  update(null)
  assert.ok(!mesh.visible && !shader.uniforms.pitMask.value)
})

test('the ground rules that beds rely on are still there', () => {
  for (const name of ['bareLand', 'grassGrowth', 'meadowHash', 'meadowNoise'])
    assert.match(meadowGLSL, new RegExp(`(bool|float) ${name}\\(`))
})
