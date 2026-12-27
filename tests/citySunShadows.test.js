import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Scene, ShaderLib, Sphere, Vector3, WebGLRenderTarget } from 'three'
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

test('Every surface shares the same cascade uniforms, and rooms with one lamp are left alone', () => {
  const shadows = new CitySunShadows(new PerspectiveCamera(60, 1.6, 0.065, 1700), new Scene())
  const compile = () => {
    const shader = { ...ShaderLib.physical, uniforms: {} }
    shadows.shade(shader)
    for (const text of [shader.vertexShader, shader.fragmentShader])
      assert.match(text, /^#if NUM_DIR_LIGHT_SHADOWS == 2\n\s*#define USE_CSM/)
    return shader.uniforms
  }
  const first = compile()
  shadows.fits({ aspect: 2, fov: 54 })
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

test('While people move, the street follows every step and the distance only now and then', () => {
  const view = new PerspectiveCamera(54, 1.6, 0.065, 1700)
  const shadows = new CitySunShadows(view, new Scene())
  const drawn = [0, 0]
  for (let frame = 0; frame < 60; frame++) {
    view.position.z -= 0.2
    view.updateMatrixWorld()
    shadows.prepare(view, frame * 16.7, 1)
    for (const [index, { shadow }] of shadows.lights.entries()) {
      if (!shadow.needsUpdate) continue
      drawn[index]++
      shadow.map ??= new WebGLRenderTarget(4, 4)
    }
  }
  assert.equal(drawn[0], 60)
  assert.ok(drawn[1] >= 8 && drawn[1] <= 11, `${drawn[1]} times`)
  // Looking the other way leaves the old map, so there is a new one at once.
  view.rotation.y = Math.PI
  view.updateMatrixWorld()
  shadows.prepare(view, 60 * 16.7, 1)
  assert.equal(shadows.lights[1].shadow.needsUpdate, true)
  assert.equal(shadows.blends[1], 1)
})

test('A slow walk counts as moving, so nobody walks through their own old shadow', () => {
  const view = new PerspectiveCamera(54, 1.6, 0.065, 1700)
  const shadows = new CitySunShadows(view, new Scene())
  const { shadow } = shadows.lights[0]
  const step = (frame, along) => {
    view.position.z -= along
    view.updateMatrixWorld()
    shadows.prepare(view, frame * 16.7, 1)
    shadow.map ??= new WebGLRenderTarget(4, 4)
    return shadow.needsUpdate
  }
  // 1.5 metres a second at 60 pictures a second.
  for (let frame = 0; frame < 30; frame++) assert.ok(step(frame, 0.025), `picture ${frame}`)
  assert.equal(step(30, 0), false)
})

test('The near map leaves out what cannot shade the view, and nothing else', () => {
  const view = new PerspectiveCamera(54, 1.6, 0.065, 1700)
  const shadows = new CitySunShadows(view, new Scene())
  const drawn = (x, y, z) => shadows.lights[0].shadow.getFrustum().intersectsSphere(new Sphere(new Vector3(x, y, z), 0.3))
  // A point you see, and something between it and the sun.
  const shades = (x, y, depth, height) => {
    const half = Math.tan((view.fov * Math.PI) / 360) * depth
    const p = view.localToWorld(new Vector3(x * half * view.aspect, y * half, -depth)).addScaledVector(shadows.lightDirection, -height)
    return drawn(p.x, p.y, p.z)
  }
  let left = 0
  for (const sun of [[-0.3, -0.85, -0.42], [0.95, -0.12, 0.2], [0, -1, 0.001], [-0.6, -0.3, 0.7]])
    for (let turn = 0; turn < 6; turn += 0.7) {
      shadows.lightDirection.set(...sun).normalize()
      view.position.set(-6157, 1.7, 3774)
      view.rotation.set(-0.1, turn, 0, 'YXZ')
      view.updateMatrixWorld()
      shadows.lastView = null
      shadows.prepare(view, turn * 1e5, 1)
      // The map is still in use while the camera turns a little.
      for (const more of [0, 0.12, -0.12]) {
        view.rotation.y = turn + more
        view.updateMatrixWorld()
        for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const depth of [0.5, 15, 43]) for (const height of [0, 5, 60]) assert.ok(shades(x, y, depth, height), [sun, turn, more, x, y, depth, height].join(' '))
      }
      view.rotation.y = turn
      view.updateMatrixWorld()
      const behind = view.localToWorld(new Vector3(0, 0, 48))
      if (!drawn(behind.x, behind.y, behind.z)) left++
    }
  assert.ok(left > 18, `${left} of 36`)
})

test('Wider views get a wider lens and do not flicker back at its edge', () => {
  const shadows = new CitySunShadows(new PerspectiveCamera(54, 1.6, 0.065, 1700), new Scene())
  const lens = (fov) => (shadows.fits({ aspect: 1.6, fov }), shadows.camera.fov)
  assert.deepEqual([54, 63, 70, 62, 59, 88, 74, 71, 99].map(lens), [64, 64, 76, 76, 64, 90, 90, 76, 90])
})
