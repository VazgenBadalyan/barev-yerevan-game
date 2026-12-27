import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group, Mesh, BoxGeometry, MeshStandardMaterial, Texture } from 'three'
import { exchange, modelPictures, sharperPictures } from '../src/sharperPictures.js'
import { lighterModel, modelPictures as stored } from '../tools/lighter-model.mjs'

test('A picture is exchanged inside the texture the materials already hold', () => {
  const small = new Texture({ width: 4, height: 4 }),
    next = new Texture({ width: 64, height: 64 })
  small.colorSpace = 'srgb'
  small.repeat.set(3, 3)
  next.flipY = false
  let gone
  small.addEventListener('dispose', () => (gone = small.image.width))
  const before = small.version
  exchange(small, next)
  assert.equal(gone, 4, 'the old size leaves the graphics card first')
  assert.equal(small.image.width, 64)
  assert.equal(small.flipY, false)
  assert.deepEqual([small.colorSpace, small.repeat.x], ['srgb', 3])
  assert.ok(small.version > before)
})

test('Every picture of a model is found once, however many parts show it', () => {
  const map = new Texture(), normalMap = new Texture(), own = new Texture(), scene = new Group()
  scene.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial({ map, normalMap })), new Mesh(new BoxGeometry(), [new MeshStandardMaterial({ map, emissiveMap: own })]))
  const parser = {
    associations: new Map([[map, { textures: 0 }], [normalMap, { textures: 1 }]]),
    json: { textures: [{ extensions: { EXT_texture_webp: { source: 2 } } }, { extensions: { KHR_texture_basisu: { source: 5 } } }] },
  }
  assert.deepEqual(modelPictures({ scene, parser }, { 2: 'a', 5: 'b' }), [{ url: 'a', textures: [map] }, { url: 'b', textures: [normalMap] }])
  assert.deepEqual(modelPictures({ scene, parser }, { 5: 'b' }).length, 1, 'a picture that is already full stays')
})

test('A failed download keeps the small picture and does not stop the others', async () => {
  const jobs = ['a', 'broken', 'c', 'd', 'e', 'f'].map((url) => ({ url, textures: [new Texture({ width: 1 })] })), shown = []
  let loading = 0, most = 0
  const done = await sharperPictures(jobs, {
    async read({ url }) {
      most = Math.max(most, ++loading)
      await new Promise((ok) => setTimeout(ok, 2))
      loading--
      if (url === 'broken') throw Error('offline')
      return new Texture({ width: 9 })
    },
    show: (t) => shown.push(t),
    wait: async () => {},
  })
  assert.equal(done, 5)
  assert.equal(shown.length, 5)
  assert.ok(most <= 4)
  assert.deepEqual(jobs.map((q) => q.textures[0].image.width), [9, 1, 9, 9, 9, 9])
})

test('A computer ends up with exactly the pictures the full model has', async () => {
  for (const [name, options] of [['local-20', { side: 1024 }], ['hatchback1', { phoneMips: true }], ['electric-gt', { phoneMips: true }]]) {
    const raw = readFileSync(new URL('../public/models/' + name + '.glb', import.meta.url)),
      full = stored(raw), small = stored(await lighterModel(raw, options))
    assert.equal(small.length, full.length, name)
    small.forEach((q, i) => assert.ok(q.bytes.length <= full[i].bytes.length, name + ' ' + i))
  }
})

test('No picture gets sharper once the city is gone', async () => {
  const picture = () => new Texture({ width: 4, height: 4 }), textures = [picture(), picture(), picture()], read = []
  let here = true
  const done = await sharperPictures(textures.map((t, i) => ({ url: i, textures: [t] })), {
    async read({ url }) {
      read.push(url)
      // The city goes while the second one is on its way.
      if (url === 1) here = false
      return new Texture({ width: 64, height: 64 })
    },
    show() {}, wanted: () => here, several: 1, apart: 0,
  })
  assert.equal(done, 1)
  assert.deepEqual(read, [0, 1])
  assert.deepEqual(textures.map((t) => t.image.width), [64, 4, 4])
})
