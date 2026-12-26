import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bringUp, mirrored } from '../src/finer.js'
import { prepareReflection, reflectionPrep } from '../src/reflectionPrep.js'

test('Reflection prep queues one object at a time near the square and restores the active target', () => {
  const target = {},
    water = {},
    scene = {},
    camera = {},
    calls = []
  let current = target
  const mirror = { camera, getRenderTarget: () => water }
  const renderer = {
    extensions: { has: () => false },
    getRenderTarget: () => current,
    setRenderTarget: (t) => (current = t),
    compile(obj, cam, world) {
      assert.equal(cam, camera)
      assert.equal(world, scene)
      assert.equal(current, water)
      calls.push(obj)
      if (obj === 'error') throw new Error('test failure')
    },
  }
  prepareReflection('spray', 'car')
  reflectionPrep(renderer, mirror, scene)(38, 12)
  assert.deepEqual(calls, [])
  renderer.extensions.has = (name) => name === 'KHR_parallel_shader_compile'
  const step = reflectionPrep(renderer, mirror, scene)
  // The city opened without reflections. There is nothing to prepare for yet.
  step(20, 1)
  assert.deepEqual(calls, [])
  bringUp(mirrored, true)
  step(460, 3)
  step(152, 0.12)
  assert.deepEqual(calls, [])
  step(410, 4)
  step(409, 4.037)
  assert.deepEqual(calls, ['spray'])
  assert.equal(current, target)
  step(390, 5)
  step(183, 6)
  assert.deepEqual(calls, ['spray', 'car'])
  prepareReflection('error')
  assert.throws(() => step(130, 7), /test failure/)
  assert.equal(current, target)
})
