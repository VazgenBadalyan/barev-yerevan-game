// What is over must leave the memory: a phone closes the page when there is too much of it.
import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate as settle } from 'node:timers/promises'
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import * as T from 'three'
import { alone } from './alone.js'
import { bring, hit, take, touched, update, world } from '../src/breaking.js'
import { Shelf } from '../src/shelf.js'

setFlagsFromString('--expose-gc')
const gc = runInNewContext('gc')
async function left(ref) {
  for (let i = 0; i < 5 && ref.deref(); i++) {
    await settle()
    gc()
  }
  return !!ref.deref()
}
const block = () => new T.InstancedMesh(new T.BoxGeometry(), undefined, 4)

test('a wall that stays on the map does not keep the block that was taken away', async () => {
  const wall = {},
    ref = (() => {
      const batch = block(),
        bin = { kind: 'litterBin', x: 2, y: 0, z: 3, parts: [{ batch, from: 0, count: 2 }] }
      bring(7, [bin])
      wall.of = bin
      return new WeakRef(batch)
    })()
  assert.equal(await left(ref), true)
  take(7)
  assert.equal(await left(ref), false)
  assert.deepEqual(wall.of.parts, [])
})

test('a thing that lies there while its block goes can be knocked over again when it is back', () => {
  const bin = { kind: 'litterBin', x: 10, y: 0, z: 20 }
  world.ground = () => 0
  for (let visit = 0; visit < 3; visit++) {
    const batch = block(),
      home = batch.instanceMatrix.array.slice()
    bin.parts = [{ batch, from: 0, count: 2 }]
    bring(8, [bin])
    assert.equal(bin.down, undefined)
    assert.ok(hit(10, 20.9, 0.93, 0, 1.32, { x: 0, z: -1 }, { x: 0, z: -14 }, 1680))
    for (let i = 0; i < 40; i++) update(1 / 60, { x: 0, z: 0 }, [], () => false)
    assert.notDeepEqual([...batch.instanceMatrix.array], [...home], 'it moves')
    take(8)
    assert.deepEqual([...batch.instanceMatrix.array], [...home])
    // Somebody may still have it on the list of what changed.
    touched.add(bin)
    update(1 / 60, { x: 0, z: 0 }, [], () => false)
    touched.clear()
  }
})

test('the lights of a wound tree do not keep the drawing they were made with', async () => {
  const { drawPlace } = await alone('winterCity.js', {
    engine: { phone: true, planted: [], scene: new T.Scene() },
    winterSheet: { winterMaterial: () => ({}), glowMaterial: () => undefined, signs: {}, banners: {} },
  })
  const place = { name: 'Test', things: [0, 1, 2].map((x) => ({ make: 'woundTree', x: x * 5, y: 0, z: 0, yaw: 0 })), trees: [], strings: [], frame: { angle: 0, world: (x, z) => ({ x, z }) } },
    { marks, ref } = (() => {
      const kit = drawPlace(place)
      return { marks: kit.marks, ref: new WeakRef(kit) }
    })()
  assert.equal(marks.length, 3)
  assert.equal(marks[0].lamp.down, undefined)
  assert.equal(await left(ref), false)
})

test('a sign that leaves the graphics card is painted once more for the next visit', () => {
  const shelf = new Shelf()
  let painted = 0
  const paint = () => ({ width: 64, height: 32, stroke: ++painted }),
    lazy = new T.CanvasTexture(null),
    now = new T.CanvasTexture(paint()),
    upload = (texture) => {
      shelf.busy++
      const { width } = texture.source.data
      texture.onUpdate?.(texture)
      shelf.busy--
      return width
    }
  shelf.add(lazy, null, paint)
  assert.equal(upload(lazy), 64)
  let went = 0
  lazy.addEventListener('dispose', () => went++)
  assert.equal(shelf.rest(lazy), true)
  assert.equal(went, 1)
  assert.equal(upload(lazy), 64)
  assert.equal(painted, 3)
  assert.equal(shelf.rest(lazy), true, 'after every visit')
  // Another sign copies it while it is away.
  shelf.painting++
  assert.equal(lazy.image.width, 64)
  shelf.painting--

  shelf.add(now, now.image, paint)
  upload(now)
  assert.equal(shelf.rest(now), false, 'painted on the spot: it could look different the next time')
  const board = new T.CanvasTexture(null)
  shelf.add(board, null, paint)
  board.image.stroke = 'a goal'
  assert.equal(shelf.rest(board), false, 'the game draws on it')
  assert.equal(shelf.rest(new T.Texture()), false)
})
