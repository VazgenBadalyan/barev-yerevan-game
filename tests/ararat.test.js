import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Texture } from 'three'
import { Sky } from 'three/addons/objects/Sky.js'
import { araratView } from '../src/ararat.js'

test('Ararat takes the colour of the hour from the sky itself and is drawn after it', () => {
  const sky = new Sky(), photo = new Texture()
  const material = araratView(sky, photo)
  for (const name of ['sunPosition', 'turbidity', 'up']) assert.equal(material.uniforms[name], sky.material.uniforms[name])
  assert.equal(material.uniforms.panorama.value, photo)
  // Behind the last building from a street, in front of the far ones from high up.
  assert.match(material.vertexShader, /if\(heightBlend<\.5\)gl_Position\.z=gl_Position\.w;/)
  const { fragmentShader } = material
  assert.ok(fragmentShader.indexOf('vec4 air=gl_FragColor') > fragmentShader.indexOf('#include <tonemapping_fragment>'))
  assert.match(fragmentShader, /mix\(col,air\.rgb,air\.a/)
  assert.ok(sky.renderOrder < -10)
  // The sky keeps its own picture.
  assert.doesNotMatch(sky.material.fragmentShader, /panorama/)
})
