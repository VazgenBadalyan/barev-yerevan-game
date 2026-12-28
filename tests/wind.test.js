import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShaderLib } from 'three'
import { breeze, cardWind, gustGLSL, rigTree, treeWind, windShade } from '../src/wind.js'
import { frost } from '../src/snowfall.js'

const shaderOf = (kind) => ({ uniforms: {}, vertexShader: ShaderLib[kind].vertexShader, fragmentShader: ShaderLib[kind].fragmentShader })
function part(scale, y) {
  const geometry = new BoxGeometry(1, 2, 1)
  geometry.setAttribute('_wind', new BufferAttribute(new Float32Array(geometry.attributes.position.count * 4).fill(1), 4))
  const mesh = new Mesh(geometry)
  mesh.scale.setScalar(scale)
  mesh.position.y = y
  return mesh
}

test('every part of a tree knows the height of the whole tree', () => {
  const trunk = part(2, 2), crown = part(4, 6), source = new Group().add(trunk, crown)
  rigTree(source)
  const height = (mesh) => mesh.scale.y * mesh.geometry.attributes._wind.getW(0)
  assert.equal(height(trunk), 10)
  assert.equal(height(crown), 10)
  // Phones use one small tree under two names.
  rigTree(source)
  assert.equal(height(trunk), 10)
})

test('trees, their cards and their shadows move with the wind and keep the snow', () => {
  const material = new MeshStandardMaterial({ alphaTest: 0.4 })
  frost(material)
  treeWind(material)
  const near = shaderOf('standard')
  material.onBeforeCompile(near)
  assert.equal(near.uniforms.breeze, breeze)
  assert.ok(near.uniforms.winter)
  assert.ok(near.vertexShader.includes('attribute vec4 _wind') && near.vertexShader.includes('cameraPosition'))

  const card = new MeshBasicMaterial()
  frost(card)
  cardWind(card)
  const far = shaderOf('basic')
  card.onBeforeCompile(far)
  assert.equal(far.uniforms.breeze, breeze)
  assert.ok(far.uniforms.winter)
  assert.ok(!far.vertexShader.includes('_wind.'), 'a card has no rig')
  assert.ok(far.vertexShader.includes('!isOrthographic'), 'its picture is taken without wind')
  assert.notEqual(material.customProgramCacheKey(), card.customProgramCacheKey())

  const shade = windShade(material), depth = shaderOf('depth')
  assert.equal(windShade(material), shade)
  shade.onBeforeCompile(depth)
  assert.equal(depth.uniforms.breeze, breeze)
  for (const { vertexShader } of [near, far, depth]) assert.ok(vertexShader.includes(gustGLSL) && vertexShader.includes('treeSway('))
})
