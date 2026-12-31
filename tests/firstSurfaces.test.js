import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import * as map from '../src/streets.js'

// Some surfaces paint a picture first. Nobody looks at it here.
const pen = new Proxy(() => pen, { get: (_, key) => (key === 'data' ? new Uint8ClampedArray(4) : key === Symbol.toPrimitive ? () => 1 : pen), set: () => true })
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => pen }), createElementNS: () => ({}) }
const std = (color, more) => new T.MeshStandardMaterial({ color, ...more }),
  flat = (color, more) => new T.MeshBasicMaterial({ color, ...more })
const mat = { plain: std(1), shade: flat(1), bulb: flat(1) }
const face = new T.Mesh(new T.BufferGeometry(), std(1, { map: new T.Texture(), normalMap: new T.Texture() }))
const models = { aram: { scene: new T.Group().add(face) } }
// Whole parts of the city come with kentron and the other one. Here they only give a surface.
const textures = new Proxy({}, { get: () => new T.Texture() })
const parts = { kentron: { roofMaterial: (map) => std(1, { map }) }, sightcentreSquare: { flowers: (map) => std(1, { map }), heartLeaves: (map) => std(1, { map }) } }
// The streets have arrived by then, with what the land around them is used for.
const streets = { ...map, streets: { cues: { land: { pixels: new Uint8Array(3), left: 0, top: 0 } } } }
const { firstSurfaces, putAway } = await alone('firstSurfaces.js', { engine: { mat, std, flat, models, textures, paint: () => new T.Texture(), phone: false, scene: new T.Scene(), renderer: { domElement: new EventTarget(), capabilities: { getMaxAnisotropy: () => 1 } } }, streets, ...parts })
const views = ['screen', 'museum', 'streets']
const all = (more) => firstSurfaces({ view: 'screen', small: false, snow: true, ...more }).map((make) => make())

test('Every line of the list makes one thing with a surface', () => {
  for (const view of views)
    for (const small of [false, true]) {
      const things = all({ view, small })
      assert.ok(things.length > 15)
      for (const [i, q] of things.entries()) assert.ok(q.isMesh && q.material?.isMaterial, view + ', line ' + i)
      putAway(things)
    }
})
test('Every surface can write its program, also after its own file has changed', () => {
  for (const view of views)
    for (const small of [false, true])
      for (const [i, { material }] of all({ view, small }).entries()) {
        const { vertexShader, fragmentShader } = T.ShaderLib[material.isMeshStandardMaterial ? 'physical' : 'basic']
        assert.doesNotThrow(() => material.onBeforeCompile({ uniforms: {}, vertexShader, fragmentShader }), view + ', line ' + i)
      }
})
test('Nobody asks for what the first picture does not show', () => {
  const count = (more) => firstSurfaces({ view: 'screen', small: false, snow: true, ...more }).length
  for (const view of views) assert.ok(count({ view, small: true }) < count({ view }), 'a phone draws fewer kinds of surfaces')
  assert.ok(count({ snow: false }) < count(), 'there is no Christmas tree in summer')
  const letters = ({ material }) => material.transparent && material.toneMapped === false
  const farAway = ({ material }) => material.name === 'Far ground'
  for (const view of views)
    for (const small of [false, true]) {
      const things = all({ view, small })
      assert.equal(things.some(letters), view === 'screen', 'only there the big screen is in the picture')
      assert.equal(things.some(farAway), view !== 'screen', 'and it hides the land far away')
      putAway(things)
    }
})
test('Afterwards only the surfaces that the city uses itself stay', () => {
  const things = all(), gone = new Set()
  for (const { material } of things) material.addEventListener('dispose', () => gone.add(material))
  putAway(things)
  assert.ok(gone.size > 10)
  for (const own of Object.values(mat)) {
    assert.ok(things.some((q) => q.material === own))
    assert.ok(!gone.has(own))
  }
})
test('Ground, kerbs and paint are asked for as the plain tiles of the city use them', async () => {
  const { cutsAt } = await import('../src/metroCuts.js')
  const plain = cutsAt(-6000, 3000, 102)
  assert.equal(plain, '')
  const keys = new Set(all({ view: 'streets' }).map(({ material }) => material.customProgramCacheKey()))
  for (const kind of ['ground', 'kerb', 'road paint']) assert.ok(keys.has(kind + plain), kind)
})
