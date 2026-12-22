import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Scene, Texture } from 'three'
import { cityPrep, shapeKind, surfaceKind } from '../src/cityPrep.js'

const box = new BoxGeometry()
function stage({ parallel = true, cores = 8 } = {}) {
  const asked = [],
    programs = [],
    camera = new PerspectiveCamera(),
    scene = new Scene()
  let clock = 0
  const renderer = {
    extensions: { has: () => parallel },
    info: { programs },
    target: null,
    getRenderTarget: () => renderer.target,
    setRenderTarget: (q) => (renderer.target = q),
    compile: (list) =>
      list.traverse((q) => {
        asked.push([q.name, renderer.target ? 'reflection' : 'picture'])
        programs.push({ ready: false, isReady() { return this.ready } })
      }),
  }
  const add = (name, x, material, parent = scene) => {
    const q = new Mesh(box, material)
    q.name = name
    q.position.x = x
    parent.add(q)
    q.updateMatrixWorld()
    return q
  }
  const prep = cityPrep(renderer, scene, { now: () => (clock += 0.01), cores })
  const step = (n = 1, p = { x: 0, z: 0 }) => {
    for (let i = 0; i < n; i++) prep.step(camera, p)
  }
  return { asked, programs, scene, add, prep, step, names: () => asked.map((q) => q[0]) }
}

test('Each kind of surface is asked for once, nearest first, without a flood', () => {
  const q = stage()
  for (let i = 0; i < 9; i++) q.add('kind ' + i, 900 - i * 100, new MeshStandardMaterial({ defines: { KIND: i } }))
  q.add('twin', 5, new MeshStandardMaterial({ defines: { KIND: 8 } }))
  q.step(6)
  assert.equal(q.asked.length, 4, 'four at a time, then wait')
  assert.equal(q.names()[0], 'twin', 'the nearest of two alike')
  assert.equal(q.names()[1], 'kind 7')
  for (let i = 0; i < 9; i++) {
    q.programs.forEach((p) => (p.ready = true))
    q.step(2)
  }
  assert.equal(q.asked.length, 9)
  assert.equal(q.prep.left, 0)
})
test('Hidden places are prepared too, and reflections get their own programs', () => {
  const q = stage()
  const venue = new Group()
  venue.visible = false
  q.scene.add(venue)
  q.add('inside', 40, new MeshBasicMaterial(), venue)
  const water = q.add('water', 10, new MeshStandardMaterial())
  water.camera = new PerspectiveCamera()
  water.getRenderTarget = () => 'pool'
  q.step(4)
  assert.deepEqual(q.asked, [['inside', 'reflection'], ['inside', 'picture']])
  assert.equal(venue.visible, false)
})
test('Blocks built later are found once the player has moved on', () => {
  const q = stage()
  q.add('first', 0, new MeshBasicMaterial())
  q.step(4)
  q.programs.forEach((p) => (p.ready = true))
  q.add('later', 300, new MeshStandardMaterial())
  q.step(4)
  assert.deepEqual(q.names(), ['first'])
  q.step(4, { x: 250, z: 0 })
  assert.deepEqual(q.names(), ['first', 'later'])
})
test('Small computers prepare fewer at once, and old browsers skip it', () => {
  const small = stage({ cores: 2 })
  for (let i = 0; i < 6; i++) small.add('kind ' + i, i, new MeshStandardMaterial({ defines: { KIND: i } }))
  small.step(6)
  assert.equal(small.asked.length, 2)
  const old = stage({ parallel: false })
  old.add('any', 0, new MeshBasicMaterial())
  old.step(9)
  assert.equal(old.asked.length, 0)
})
test('Differences that need another program are told apart, colours are not', () => {
  const plain = surfaceKind(new MeshStandardMaterial({ color: 'red' }))
  assert.equal(surfaceKind(new MeshStandardMaterial({ color: 'blue', roughness: 0.2 })), plain)
  const second = new Texture()
  second.channel = 1
  for (const change of [{ transparent: true }, { alphaTest: 0.5 }, { map: new Texture() }, { map: second }, { vertexColors: true }, { flatShading: true }])
    assert.notEqual(surfaceKind(new MeshStandardMaterial(change)), plain, Object.keys(change)[0])
  assert.notEqual(surfaceKind(new MeshStandardMaterial({ map: second })), surfaceKind(new MeshStandardMaterial({ map: new Texture() })))
  assert.notEqual(shapeKind(new InstancedMesh(box, null, 2)), shapeKind(new Mesh(box)))
})
