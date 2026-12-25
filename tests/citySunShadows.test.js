import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MeshStandardMaterial, PerspectiveCamera, Scene, ShaderLib, Vector3, WebGLRenderTarget } from 'three'
import { CitySunShadows } from '../src/citySunShadows.js'

test('City sun shadow cameras track subtexel movement and have current world matrices', () => {
  const view = new PerspectiveCamera(60, 1.6, 0.065, 1700)
  view.position.set(-5990, 4, 3040)
  view.rotation.set(-0.15, 0.7, 0)
  view.updateMatrixWorld()
  const shadows = new CitySunShadows(view, new Scene())
  shadows.prepare(view, 0, 1)
  const starts = shadows.lights.map((light) => light.position.clone())
  const movement = new Vector3(0.001, 0, -0.001)
  view.position.add(movement)
  view.updateMatrixWorld()
  shadows.prepare(view, 16, 1)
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
    const shader = { ...ShaderLib.physical, uniforms: {} }
    shadows.setupMaterial(material)
    material.onBeforeCompile(shader)
    return shader.uniforms
  }
  const first = compile()
  shadows.aspect(2)
  assert.equal(compile().CSM_cascades, first.CSM_cascades)
  assert.equal(shadows.shaders.size, 0)
})

test('Steady views blend old and new shadow coverage, reusing the same two maps', () => {
  const view = new PerspectiveCamera(60, 1.6, 0.065, 1700)
  const shadows = new CitySunShadows(view, new Scene())
  const { shadow } = shadows.lights[0]
  view.updateMatrixWorld()
  shadows.prepare(view, 0, 1)
  const first = new WebGLRenderTarget(1536, 1536)
  shadow.map = first
  shadow.matrix.makeTranslation(0.25, 0.5, 0)
  shadows.prepare(view, 36, 1)
  assert.equal(shadow.needsUpdate, false)
  assert.equal(shadow.map, first)

  shadows.prepare(view, 72, 1)
  assert.equal(shadow.needsUpdate, true)
  assert.equal(shadows.previousMaps[0], first.texture)
  assert.equal(shadows.history[0].matrix.elements[12], 0.25)
  assert.equal(shadows.blends[0], 0)
  const second = new WebGLRenderTarget(1536, 1536)
  shadow.map = second
  shadows.prepare(view, 108, 1)
  assert.equal(shadow.needsUpdate, false)
  assert.equal(shadows.blends[0], 0.5)

  shadows.prepare(view, 144, 1)
  assert.equal(shadow.map, first)
  assert.equal(shadows.previousMaps[0], second.texture)
  view.position.x += 5
  view.updateMatrixWorld()
  shadows.prepare(view, 160, 1)
  assert.equal(shadow.needsUpdate, true)
  assert.equal(shadows.blends[0], 1)
  assert.equal(shadows.previousMaps[0], null)

  const disposed = []
  first.addEventListener('dispose', () => disposed.push(first))
  second.addEventListener('dispose', () => disposed.push(second))
  shadows.setMapSizes(true)
  assert.deepEqual(disposed, [first, second])
})
