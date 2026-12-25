import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MeshStandardMaterial, PerspectiveCamera, Scene, Vector3 } from 'three'
import { CitySunShadows } from '../src/citySunShadows.js'

test('City sun shadow cameras track subtexel movement and have current world matrices', () => {
  const view = new PerspectiveCamera(60, 1.6, 0.065, 1700)
  view.position.set(-5990, 4, 3040)
  view.rotation.set(-0.15, 0.7, 0)
  view.updateMatrixWorld()
  const shadows = new CitySunShadows(view, new Scene())
  shadows.update(view)
  const starts = shadows.lights.map((light) => light.position.clone())
  const movement = new Vector3(0.001, 0, -0.001)
  view.position.add(movement)
  view.updateMatrixWorld()
  shadows.update(view)
  for (const [index, light] of shadows.lights.entries()) {
    assert.ok(light.position.distanceTo(starts[index].add(movement)) < 1e-8)
    assert.deepEqual(new Vector3().setFromMatrixPosition(light.matrixWorld), light.position)
    assert.deepEqual(new Vector3().setFromMatrixPosition(light.target.matrixWorld), light.target.position)
  }
})

test('Shadow maps prioritize the street and keep their coverage when quality changes', () => {
  const view = new PerspectiveCamera(60, 1.6, 0.065, 1700)
  const shadows = new CitySunShadows(view, new Scene())
  const mapSizes = () => shadows.lights.map(({ shadow }) => shadow.mapSize.x)
  const breaks = shadows.breaks.slice()
  assert.deepEqual(mapSizes(), [1536, 1280])
  assert.ok(shadows.maxFar * breaks[0] < 50)
  shadows.setMapSizes(true)
  assert.deepEqual(mapSizes(), [1024, 768])
  assert.deepEqual(shadows.breaks, breaks)
})

test('Streamed materials share cascade uniforms without entering a retained material registry', () => {
  const shadows = new CitySunShadows(new PerspectiveCamera(60, 1.6, 0.065, 1700), new Scene())
  const compile = () => {
    const material = new MeshStandardMaterial()
    const shader = { uniforms: {} }
    shadows.setupMaterial(material)
    material.onBeforeCompile(shader)
    return shader.uniforms
  }
  const first = compile()
  shadows.aspect(2)
  assert.equal(compile().CSM_cascades, first.CSM_cascades)
  assert.equal(shadows.shaders.size, 0)
})
