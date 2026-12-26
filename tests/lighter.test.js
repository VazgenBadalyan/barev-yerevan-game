import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { halved, lighten } from '../src/lighter.js'

globalThis.ImageBitmap = class {
  constructor(width, height) {
    Object.assign(this, { width, height, closed: false })
  }
  close() {
    this.closed = true
  }
}
const shrink = async (_, { resizeWidth, resizeHeight }) => new ImageBitmap(resizeWidth, resizeHeight)

test('The lighter city has pictures of half the size and lets the large ones go', async () => {
  const large = new ImageBitmap(1024, 512)
  const small = await halved(large, { shrink })
  assert.deepEqual([small.width, small.height, large.closed], [512, 256, true])
  const enough = new ImageBitmap(256, 128)
  assert.equal(await halved(enough, { shrink }), enough)
  const canvas = { width: 2048, height: 2048 }
  assert.equal(await halved(canvas, { shrink }), canvas)
})

test('A browser that cannot shrink pictures keeps them as they are', async () => {
  const large = new ImageBitmap(1024, 1024)
  assert.equal(await halved(large, { shrink: async () => { throw Error('no') } }), large)
  assert.equal(large.closed, false)
})

test('A picture that two materials share is shrunk once', async () => {
  const map = new T.Texture(new ImageBitmap(1024, 1024)), copy = map.clone()
  const scene = new T.Group().add(
    new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ map })),
    new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ map: copy })),
  )
  let times = 0
  await lighten(scene, { shrink: (...q) => (times++, shrink(...q)) })
  assert.equal(times, 1)
  assert.equal(copy.image.width, 512)
})
