import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as T from 'three'
import { free } from '../src/aragatsFree.js'

test('Leaving Aragats frees what was made there and keeps what Yerevan uses', () => {
  const gone = []
  const watch = (name, q) => (q.addEventListener('dispose', () => gone.push(name)), q)
  const shared = watch('shared', new T.BufferGeometry()), own = watch('own', new T.BufferGeometry())
  const picture = watch('picture', new T.Texture()), hidden = watch('hidden', new T.Texture())
  const look = watch('look', new T.MeshBasicMaterial({ map: picture }))
  look.userData.grain = hidden
  const target = watch('target', new T.WebGLRenderTarget(4, 4))
  const mirror = new T.ShaderMaterial({ uniforms: { mirror: { value: target.texture } } })
  const city = new T.Scene().add(new T.Mesh(shared, new T.MeshBasicMaterial()))
  const mountain = new T.Scene().add(new T.Mesh(shared, look), new T.Mesh(own, mirror), watch('crowd', new T.InstancedMesh(own, look, 2)))
  free([mountain], [city])
  assert.deepEqual(gone.sort(), ['crowd', 'hidden', 'look', 'own', 'picture', 'target'])
  assert.equal(mountain.children.length, 0)
})
test('The city never carries the mountain: its code loads on the way there', () => {
  const heavy = /from '\.\/(aragats(Visit|World|Land|Ground|Station|People|Khash|Storm|Water|Map)|station(Rooms|Table|Array)|stormSky|mushegh)\.js'/
  const mountain = /^(aragats|station|storm|mushegh|khashRun|billiards)/
  for (const name of readdirSync('src').filter((q) => q.endsWith('.js')))
    if (!mountain.test(name) || ['aragats.js', 'aragatsTaxi.js', 'aragatsRoad.js', 'aragatsFree.js'].includes(name))
      assert.doesNotMatch(readFileSync('src/' + name, 'utf8'), heavy, name)
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /map:.*aragats/, 'a released site has its map')
})
