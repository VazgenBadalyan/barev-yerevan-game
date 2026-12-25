import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HemisphereLight, ShaderLib } from 'three'
import { CityBounceLight } from '../src/cityBounceLight.js'

test('Golden hour separates cool sky fill and warm ground bounce, with cooler snow bounce', () => {
  const light = new HemisphereLight()
  const bounce = new CityBounceLight()
  bounce.update(light, 1, 0, 0)
  assert.ok(light.color.b > light.color.r)
  assert.ok(light.groundColor.r > light.groundColor.b)
  const warmBlue = light.groundColor.b
  bounce.update(light, 1, 0, 1)
  assert.ok(light.groundColor.b > warmBlue)
  bounce.update(light, 1, 1, 0)
  const nightSky = light.color.clone()
  bounce.update(light, 0, 1, 0)
  assert.deepEqual(light.color, nightSky)
})

test('City reflection tint survives a nested mirror pass and resets for shared materials', () => {
  const light = new HemisphereLight()
  const bounce = new CityBounceLight()
  const shader = { ...ShaderLib.physical, uniforms: {} }
  bounce.shadeReflections(shader)
  const tint = shader.uniforms.cityReflectionTint
  assert.deepEqual(tint.value.toArray(), [1, 1, 1])
  bounce.update(light, 1, 0, 0)
  bounce.begin()
  assert.ok(tint.value.r > 1 && tint.value.b < 1)
  bounce.begin()
  bounce.end()
  assert.ok(tint.value.r > 1)
  bounce.update(light, 0, 1, 0)
  assert.ok(tint.value.b > tint.value.r)
  bounce.end()
  assert.deepEqual(tint.value.toArray(), [1, 1, 1])
  assert.match(shader.fragmentShader, /radiance \*= cityReflectionTint/)
})
