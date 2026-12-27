// Three people in the city are real: Pavel, the street photographer on Northern Avenue,
// Armen at the khinkali table and Mushegh on Mount Aragats. Nobody else may take their place.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as T from 'three'
import sharp from 'sharp'
import { build } from 'esbuild'
import { fitPhotographer } from '../src/photographer.js'
import { mushegh } from '../src/mushegh.js'
import { faceMesh } from '../src/talkingHead.js'
import { checkPortraits, supplied } from '../tools/portraits.mjs'

const at = (path) => fileURLToPath(new URL('../' + path, import.meta.url))
const source = (name) => readFileSync(at('src/' + name), 'utf8')

// A figure with a head of its own: skin at the neck and the hands, a jacket, hair and eyes.
const parts = { hand: [0, 0.1], neck: [0, 0.6], jacket: [1, 0.4], collar: [1, 0.62], hair: [4, 0.85], eyes: [6, 0.75] }
function figure() {
  const geometry = new T.BufferGeometry(), places = [], zones = []
  for (const [zone, y] of Object.values(parts))
    for (let k = 0; k < 3; k++) {
      places.push(k * 0.01, y, 0)
      zones.push(zone, 0, 0, 0)
    }
  geometry.setAttribute('position', new T.Float32BufferAttribute(places, 3))
  geometry.setAttribute('_zone', new T.Float32BufferAttribute(zones, 4))
  geometry.setIndex(zones.filter((_, i) => i % 4 === 0).map((_, i) => i))
  const material = new T.MeshStandardMaterial()
  material.userData.dyes = { value: Array.from({ length: 7 }, () => new T.Color()) }
  const body = new T.SkinnedMesh(geometry, material), group = new T.Group(), bones = {}
  for (const name of ['Head', 'Chest', 'LowerArm_L']) group.add((bones[name] = new T.Bone()))
  group.add(body)
  return { group, bones, expression: new T.Vector4(), body }
}
const left = ({ body }) => Object.keys(parts).filter((_, i) => body.geometry.index.array.includes(i * 3))
function shaderOf(material) {
  const s = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>' }
  material.onBeforeCompile(s)
  return s
}

test('Pavel wears his own face, taken from his portrait', (t) => {
  const picture = new T.Texture(), asked = []
  t.mock.method(T.TextureLoader.prototype, 'load', (url, done) => {
    asked.push(url)
    queueMicrotask(done)
    return picture
  })
  const rig = figure()
  fitPhotographer(rig, './textures/street-artist.jpg')
  return Promise.resolve().then(() => {
    assert.deepEqual(asked, ['./textures/street-artist.jpg'])
    assert.equal(rig.group.name, 'Pavel')
    const head = rig.bones.Head.getObjectByName('Pavel · Northern Avenue')
    assert.ok(head, 'he has a head of his own')
    const face = head.getObjectByProperty('isLOD', true).levels[0].object
    const { uniforms, fragmentShader } = shaderOf(face.material)
    assert.equal(uniforms.artistPortrait.value, picture)
    assert.match(fragmentShader, /texture2D\(artistPortrait/)
    assert.deepEqual(left(rig), ['hand', 'jacket', 'collar'], 'and the head of the figure is gone')
  })
})

test('Armen wears his own face, taken from his portrait', async () => {
  // The rest of the game needs a browser, so its engine is replaced by what the head asks for.
  const engine = `import * as T from 'three'
    export const TAU = Math.PI * 2, textures = { armen: new T.Texture() }, models = [], faces = [], arrival = () => {}
    export function mesh(g, m, x, y, z, shadow, parent) { const o = new T.Mesh(g, m); parent.add(o); return o }`
  const { outputFiles } = await build({
    stdin: { contents: `export { armenHead } from './armenHead.js'; export { textures } from './engine.js'`, resolveDir: at('src') },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error',
    plugins: [{ name: 'engine', setup(b) {
      b.onResolve({ filter: /\/engine\.js$/ }, () => ({ path: 'engine', namespace: 'stub' }))
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: engine, resolveDir: at('src') }))
    } }],
  })
  const { armenHead, textures } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))
  const head = new T.Group()
  assert.ok(armenHead(head, new T.Vector2()), 'his face can act')
  const skull = head.children.find((o) => o.name === 'Armen · head')
  assert.ok(skull, 'he has a head of his own')
  assert.equal(skull.material.uniforms.face.value, textures.armen)
  assert.equal(head.children.length, 3, 'with two ears')
})

test('Mushegh has the face that was modelled after him', () => {
  const rig = figure()
  mushegh(rig, (use) => use())
  assert.equal(rig.group.name, 'Mushegh')
  const [skull, hair] = rig.bones.Head.children[0].children
  const own = skull.geometry.attributes.position, usual = faceMesh(5).attributes.position
  assert.equal(own.count, usual.count)
  let forehead = -Infinity, known = -Infinity
  for (let i = 0; i < own.count; i++) {
    forehead = Math.max(forehead, own.getY(i))
    known = Math.max(known, usual.getY(i))
  }
  assert.ok(forehead > known + 3, 'his high forehead')
  assert.ok(hair.geometry.attributes.position.count > 1000, 'his hair')
  assert.deepEqual(left(rig), ['hand', 'jacket', 'collar'], 'and the head of the figure is gone')
})

test('all three are at their places in the city', () => {
  assert.match(source('streetCamera.js'), /fitPhotographer\(shooter\.r, supplied \? file\('street-artist\.jpg'\)/)
  assert.match(source('streetCamera.js'), /supplied = import\.meta\.env\.ARTIST_PORTRAIT/)
  assert.match(source('engine.js'), /HOST_PORTRAIT \? \['armen'\]/)
  assert.match(source('diners.js'), /expression = armenHead\(b\.Head, r\.expression\)/)
  assert.match(source('aragatsPeople.js'), /mushegh\(guide\.body/)
})

test('the live version does not go out without the real portraits', () => {
  assert.throws(() => checkPortraits(true, 'dist/textures/', (path) => !path.endsWith('armen.png')), /real faces are missing: armen\.png/)
  assert.doesNotThrow(() => checkPortraits(true, 'dist/textures/', () => true))
  // Everybody can build the public project.
  assert.doesNotThrow(() => checkPortraits(false, 'dist/textures/', () => false))
  assert.match(readFileSync(at('tools/site.mjs'), 'utf8'), /^checkPortraits\(portraits, 'dist\/textures\/'\)$/m)
})

test('the portraits stay private, and where they are they fit the heads', async (t) => {
  const ignored = readFileSync(at('.gitignore'), 'utf8').split('\n')
  for (const name of supplied) assert.ok(ignored.includes('public/textures/' + name), name + ' never goes into the public project')
  const missing = supplied.filter((name) => !existsSync(at('public/textures/' + name)))
  if (missing.length) return t.skip('Not on this computer: ' + missing.join(', ') + '. Others sit in their places here.')
  const size = async (name) => { const { width, height } = await sharp(at('public/textures/' + name)).metadata(); return [width, height] }
  assert.deepEqual(await size('armen.png'), [914, 1024])
  assert.deepEqual(await size('street-artist.jpg'), [640, 640])
})
