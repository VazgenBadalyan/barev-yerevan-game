import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { letCityGo } from '../src/cityGone.js'
import { forgetBodies, summerBody } from '../src/peopleBody.js'

const list = (n = 3) => new T.BufferAttribute(new Float32Array(n * 3), 3)
const shape = (position = list()) => new T.BufferGeometry().setAttribute('position', position)
function watched() {
  const gone = []
  return { gone, watch: (name, q) => (q.addEventListener('dispose', () => gone.push(name)), q) }
}

test('A phone lets go of the city and keeps what the mountain shows', () => {
  const { gone, watch } = watched()
  const wall = watch('wall', shape()), stone = watch('stone', new T.MeshBasicMaterial({ map: watch('photo', new T.Texture()) }))
  const face = watch('face', shape()), skin = watch('skin', new T.MeshBasicMaterial({ map: watch('portrait', new T.Texture()) }))
  const common = watch('common', new T.MeshBasicMaterial({ map: watch('grain', new T.Texture()) }))
  const lamp = watch('lamp', new T.InstancedMesh(wall, common, 40))
  const house = new T.Mesh(wall, stone).add(new T.Mesh(wall, common))
  house.userData.plan = [1, 2, 3]
  const passer = new T.Mesh(face, skin)
  const player = new T.Group().add(new T.Mesh(face, skin)), city = new T.Scene().add(house, lamp, passer, player)
  const mountain = new T.Scene().add(new T.Mesh(face, skin))
  letCityGo(city, [mountain, player, common])
  assert.deepEqual(gone.sort(), ['lamp', 'photo', 'stone', 'wall'])
  // Nothing leads from an object that the game still knows to what it showed.
  for (const q of [house, lamp, passer]) assert.equal(q.geometry.attributes.position, undefined)
  assert.equal(lamp.instanceMatrix.array.length, 0)
  assert.deepEqual([house.children.length, city.children.length, house.userData], [0, 0, {}])
  // The player still stood in the city.
  assert.equal(player.children[0].geometry, face)
  assert.equal(mountain.children[0].material, skin)
})
test('Shapes and pictures that only share their numbers with the mountain lose nothing', () => {
  const { gone, watch } = watched()
  const numbers = list(), look = new T.Texture({ width: 1 }), copy = watch('copy', look.clone())
  const kept = shape(numbers), hat = watch('hat', shape(numbers).setAttribute('uv', list()))
  const city = new T.Scene().add(new T.Mesh(hat, new T.MeshBasicMaterial({ map: copy })))
  let thrown
  hat.addEventListener('dispose', ({ target }) => (thrown = Object.keys(target.attributes)))
  letCityGo(city, [new T.Mesh(kept, new T.MeshBasicMaterial({ map: look }))])
  assert.deepEqual(gone.sort(), ['copy', 'hat'])
  // three.js throws every list of a shape off the card with it.
  assert.deepEqual(thrown, ['uv'])
  assert.equal(numbers.array.length, 9)
  assert.deepEqual(look.source.data, { width: 1 })
})
test('A person or a sign that is drawn into its own picture gives that back too', () => {
  const { gone, watch } = watched()
  const target = watch('target', new T.WebGLRenderTarget(4, 4)), sun = watch('sun', new T.DirectionalLight())
  const mirror = new T.ShaderMaterial({ uniforms: { view: { value: target.texture } } })
  letCityGo(new T.Scene().add(new T.Mesh(shape(), mirror), sun), [])
  assert.ok(gone.includes('target'))
})
test('Somebody who is made after the city is gone gets a whole body', () => {
  // The shape of a figure as its file brings it: one face for everybody.
  const file = new T.BufferGeometry()
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['_zone', 4]]) file.setAttribute(name, new T.BufferAttribute(new Float32Array(3 * size), size))
  file.setIndex([0, 1, 2])
  const passer = new T.Mesh(summerBody(3, file), new T.MeshBasicMaterial())
  // People of one kind share their shape, and all of them share the numbers of the file.
  assert.equal(summerBody(3, file), passer.geometry)
  letCityGo(new T.Scene().add(passer), [new T.Mesh(file, new T.MeshBasicMaterial())])
  forgetBodies()
  assert.equal(summerBody(3, file).attributes.position, file.attributes.position)
})
