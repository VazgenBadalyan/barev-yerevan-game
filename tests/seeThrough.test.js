import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { holed, patience, seeThrough, through, toBeSeen } from '../src/seeThrough.js'

const at = (x, z, y = 0) => ({ x, y, z })
const eye = at(0, 4.7, 2.1), me = at(0, 0)

test('Whoever one walks up to stays, on the street and right in front of the lens', () => {
  for (let z = -6; z < -0.3; z += 0.1) assert.equal(toBeSeen(at(0, z), me, eye), 1, 'in front of the player ' + z)
  // Looking up the steps the camera is where the head of the player is.
  for (let d = 0.75; d < 4; d += 0.05) assert.equal(toBeSeen(at(0, -d), me, at(0, 0, 1.7)), 1, 'metres away ' + d)
  assert.equal(toBeSeen(at(0, 0.2), me, at(0, 0, 1.7)), 0)
  // Never a half one that close, and nobody flickers who stands at the edge.
  const close = (d, now) => toBeSeen(at(0, -d), null, at(0, 0, 1.7), now)
  for (let d = 0; d < 1; d += 0.01) for (const now of [0, 1]) assert.ok([0, 1].includes(close(d, now)))
  assert.deepEqual([close(0.62, 1), close(0.62, 0)], [1, 0])
})
test('Somebody between the camera and the player is half there, somebody beside is all there', () => {
  assert.equal(toBeSeen(at(0, 2), me, eye), through)
  assert.equal(toBeSeen(at(0.55, 2), me, eye), 1)
  assert.ok(through > 0.2)
  // In the car, or in a talk with somebody else, nobody is in the way.
  assert.equal(toBeSeen(at(0, 2), null, eye), 1)
  // A camera high above does not stand in anybody.
  assert.equal(toBeSeen(at(0, 4.7), null, at(0, 4.7, 9)), 1)
})

const figure = () => {
  const group = new T.Group(), body = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: 0x336699 }))
  body.material.onBeforeCompile = (s) => (s.uniforms.dyes = body.dyes ??= { value: 3 })
  group.add(body)
  return { group, body, own: body.material }
}
// Somebody has been in the way nearly long enough.
const stay = (veil, group) => { for (let t = 0; t < patience - 0.02; t += 0.01) assert.equal(veil.show(group, through, 0.01), true) }
test('Whoever passes stays whole, and only somebody who stays in the way turns see-through', async () => {
  const veil = seeThrough(() => Promise.resolve(true)), { group, body, own } = figure()
  veil.expect(group)
  await new Promise((ok) => setTimeout(ok))
  // One after the other passes behind the player, each for a second and a half.
  for (let n = 0; n < 4; n++) {
    for (let t = 0; t < 1.5; t += 0.016) {
      assert.equal(veil.show(group, through, 0.016), true)
      assert.equal(body.material, own)
      assert.equal(veil.left(group), 1)
    }
    veil.show(group, 1, 0.016)
  }
  for (let t = 0; t < patience + 1; t += 0.016) assert.equal(veil.show(group, through, 0.016), true)
  assert.notEqual(body.material, own)
  assert.equal(veil.left(group), through)
  for (let t = 0; t < 1.5; t += 0.016) veil.show(group, 1, 0.016)
  assert.equal(body.material, own)
  // The camera gets into somebody: out of the picture without a wait.
  let t = 0
  while (veil.show(group, 0, 0.016)) t += 0.016
  assert.ok(t < 0.15)
  for (t = 0; veil.left(group) < 1; t += 0.016) veil.show(group, 1, 0.016)
  assert.ok(t < 0.2, 'and back as fast')
})
test('People turn see-through slowly and get their own surface back', async () => {
  let asked = 0
  const veil = seeThrough((things) => ((asked += things.length), Promise.resolve(true)))
  const { group, body, own } = figure()
  assert.equal(veil.show(group, 1, 0.016), true)
  assert.equal(asked, 0, 'nothing is prepared for people far away')
  // The programs are not there yet: solid, and out of the way only where the camera is inside.
  assert.equal(veil.show(group, through, 0.016), true)
  assert.equal(body.material, own)
  assert.equal(veil.show(group, 0, 0.016), false)
  await new Promise((ok) => setTimeout(ok))
  assert.equal(asked, 1)
  stay(veil, group)
  veil.show(group, through, 0.016)
  assert.notEqual(body.material, own)
  const shader = { uniforms: {}, fragmentShader: 'varying vec2 a;\nvoid main() {\n}' }
  body.material.onBeforeCompile(shader)
  assert.ok(shader.uniforms.seeThrough.value > 0.7, 'not at once')
  assert.equal(shader.uniforms.dyes, body.dyes, 'the same colours')
  for (let i = 0; i < 60; i++) assert.equal(veil.show(group, through, 0.016), true)
  assert.equal(shader.uniforms.seeThrough.value, through)
  for (let i = 0; i < 90; i++) veil.show(group, 1, 0.016)
  assert.equal(body.material, own)
  assert.equal(asked, 1, 'prepared once')
})
test('A mirror shows everybody whole', async () => {
  const veil = seeThrough(() => true), { group, body, own } = figure(), city = new T.Group()
  city.add(group)
  veil.expect(group)
  await new Promise((ok) => setTimeout(ok))
  stay(veil, group)
  veil.show(group, through, 0.1)
  const holes = body.material
  let seen
  veil.whole(() => (seen = body.material))
  assert.equal(seen, own)
  assert.equal(body.material, holes)
  assert.throws(() => veil.whole(() => { throw new Error('lost') }))
  assert.equal(body.material, holes)
})
test('New clothes put on meanwhile stay on, and where nothing can be prepared nobody vanishes', async () => {
  const veil = seeThrough(() => Promise.resolve(true)), { group, body } = figure()
  veil.expect(group)
  await new Promise((ok) => setTimeout(ok))
  stay(veil, group)
  veil.show(group, through, 0.1)
  const coat = (body.material = new T.MeshStandardMaterial())
  for (let i = 0; i < 90; i++) veil.show(group, 1, 0.05)
  assert.equal(body.material, coat)
  const plain = seeThrough(() => false), two = figure()
  for (let i = 0; i < 20; i++) {
    assert.equal(plain.show(two.group, through, 0.016), true)
    await null
  }
  assert.equal(two.body.material, two.own)
})
test('The surface with holes has a program of its own and takes its hair along', () => {
  const m = new T.MeshStandardMaterial(), hair = new T.MeshStandardMaterial()
  Object.defineProperty(m.userData, 'strands', { value: hair })
  const left = { value: 0.5 }, thin = holed(m, left)
  assert.notEqual(thin.customProgramCacheKey(), m.customProgramCacheKey())
  assert.notEqual(thin.userData.strands, hair)
  for (const q of [thin, thin.userData.strands]) {
    const s = { uniforms: {}, fragmentShader: T.ShaderLib.standard.fragmentShader }
    q.onBeforeCompile(s)
    assert.match(s.fragmentShader, /void main\(\) \{\s+if \(seeThrough/)
    assert.equal(s.uniforms.seeThrough, left)
  }
})
