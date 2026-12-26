import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import { lightEveryMaterial } from '../src/cityMaterials.js'

class Stone extends MeshStandardMaterial {}
class Paint extends MeshPhysicalMaterial {}
const light = (shader) => { shader.text += ' light' }
for (const kind of [Stone, Paint]) lightEveryMaterial(light, 'city', kind)
const compiled = (material) => {
  const shader = { text: '' }
  material.onBeforeCompile(shader)
  return shader.text.trim()
}
const wall = () => {
  const material = new Stone()
  material.onBeforeCompile = (shader) => { shader.text += ' courses' }
  return material
}

test('A new material, a copy and one with edits of its own all get the light once', () => {
  for (const material of [new Stone(), new Stone().clone(), new Paint()]) assert.equal(compiled(material), 'light')
  assert.equal(compiled(wall()), 'courses light')
})

test('Taking over the edits of another material never adds the light twice', () => {
  const first = wall()
  // As the walls of Yeraz do.
  const second = new Stone()
  second.onBeforeCompile = first.onBeforeCompile
  second.customProgramCacheKey = first.customProgramCacheKey
  assert.equal(compiled(second), 'courses light')
  assert.match(second.customProgramCacheKey(), /courses/)
  // As the rooms of Lavash and the guests at Dvin do.
  const third = new Stone(), before = first.onBeforeCompile
  third.onBeforeCompile = (shader) => {
    before.call(first, shader)
    shader.text += ' lamps'
  }
  assert.equal(compiled(third), 'courses light lamps')
})

test('Different edits never share a program', () => {
  const other = new Stone()
  other.onBeforeCompile = (shader) => { shader.text += ' tiles' }
  const named = new Stone()
  named.customProgramCacheKey = () => 'knit'
  const keys = [new Stone(), wall(), other, named].map((material) => material.customProgramCacheKey())
  assert.equal(new Set(keys).size, 4)
  assert.equal(new Stone().customProgramCacheKey(), keys[0])
  assert.equal(keys[3], 'knit|city')
})
