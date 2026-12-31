import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import * as breaking from '../src/breaking.js'
import { treeThings } from '../src/fallenTrees.js'
import { kinds } from '../src/treeShapes.js'

// The trees around the player, with a triangle for every kind and no graphics card.
const { bring, drawn, hit, moving, take, touched, update, world } = breaking
const leaf = () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)).setIndex([0, 1, 2])
const scene = new T.Scene(),
  plain = () => new T.MeshBasicMaterial()
const { forest, looks } = await alone('streetTrees.js', {
  engine: { renderer: null, scene, phone: false, planted: [], smoothGraphics: false }, season: { winter: { value: 0 }, onSeason: () => {} }, breaking,
  foliage: {
    leafGeometry: leaf, cardGeometry: leaf, foliageMaterial: plain, foliageShadow: plain, cardMaterial: plain, leafPicture: () => null,
    photographer: () => ({ add: () => 0 }), reach: { value: new T.Vector4(0, 0, 34, 94) }, wind: { value: 0 }, views: 8,
  },
})

test('a tree that is cleared from the road leaves the picture, and comes back with the rest', () => {
  const list = [[0, 0, 7, kinds.elm, 0], [12, 0, 7, kinds.elm, 0]],
    woods = forest(),
    away = { x: 900, z: 900 }
  treeThings(list, looks, null)
  bring(1, list.map((t) => t.thing))
  // As in kentron.js: they are drawn anew when a tree falls, goes or stands again.
  let known = -1
  const shown = () => {
    if (drawn.trees !== known) woods.fill(list, { x: 0, z: 0 })
    known = drawn.trees
    touched.clear()
    const batch = scene.getObjectByName('Trees nearby')
    return Array.from({ length: 8 }, (_, id) => batch.getVisibleAt(id)).filter(Boolean).length
  }
  assert.equal(shown(), 2)
  world.lane = () => true
  // Here is Avan, high above the old city.
  const ground = world.ground
  world.ground = () => list[0].thing.y
  hit(0, -0.95, 0.93, list[0].thing.y, 1.32, { x: 0, z: 1 }, { x: 0, z: 26 }, 1680)
  const wait = (seconds, eye, unseen) => { for (let t = 0; t < seconds; t += 1 / 60) update(1 / 60, eye, [], unseen) }
  wait(8, { x: 0, z: 0 }, () => false)
  assert.ok(list[0].thing.down && !moving.length)
  assert.equal(shown(), 2, 'it lies there')
  wait(11, { x: 0, z: 0 }, () => true)
  assert.ok(list[0].thing.down.gone)
  assert.equal(shown(), 1, 'only the other one')
  wait(1, away, () => true)
  assert.equal(list[0].thing.down, undefined)
  assert.equal(shown(), 2, 'it stands again')
  world.lane = () => false
  world.ground = ground
  take(1)
})
