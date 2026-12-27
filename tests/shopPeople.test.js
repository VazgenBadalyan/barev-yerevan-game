import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, MeshStandardMaterial, Mesh, Scene, ShaderLib, UniformsUtils, Vector4 } from 'three'
import { shopRooms } from '../src/shopRooms.js'
import { ShopWindows, takePanes } from '../src/windowRooms.js'
import { breeze } from '../src/wind.js'

function shader(phone) {
  const material = shopRooms(new MeshStandardMaterial(), new Vector4(0, 0, 1, 1), phone)
  const { vertexShader, fragmentShader, uniforms } = ShaderLib.standard
  const result = { vertexShader, fragmentShader, uniforms: UniformsUtils.clone(uniforms) }
  material.onBeforeCompile(result)
  return result
}

test('people move with the time of the game', () => {
  assert.equal(shader(false).uniforms.shopTime, breeze)
})

test('every helper of the rooms is written before it is used', () => {
  const { fragmentShader: code } = shader(false)
  const names = [...code.matchAll(/^\s*(?:bool|float|void|vec[234]) (shop\w+)\(/gm)].map((m) => [m[1], m.index])
  assert.ok(names.length > 25)
  assert.equal(new Set(names.map(([name]) => name)).size, names.length)
  for (const [name, at] of names) assert.ok(code.search(new RegExp(name + '\\(')) >= at, name)
})

test('a phone takes fewer steps', () => {
  const steps = (code) => [...code.matchAll(/j<(\d+);/g)].reduce((sum, m) => sum + +m[1], 0)
  assert.ok(steps(shader(true).fragmentShader) < 0.75 * steps(shader(false).fragmentShader))
})

test('the rooms are drawn after what may stand in front of them', () => {
  const pos = [0, 0, 0, 2, 0, 0, 2, 2.5, 0, 0, 2.5, 0]
  const wall = { pos, ids: [14, 14, 14, 14], tex: new Array(8).fill(0), colors: new Array(12).fill(1) }
  const scene = new Scene(), part = new Mesh(new BufferGeometry())
  scene.add(part)
  const windows = new ShopWindows(scene, false)
  windows.add(part, takePanes(wall, 4, 4).panes)
  windows.gather()
  assert.equal(windows.mesh.visible, true)
  assert.ok(windows.mesh.renderOrder > part.renderOrder)
})
