import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Shelf } from '../src/shelf.js'
import { unpacked } from '../src/unpacked.js'
import { weld } from '../src/weld.js'
import { skylines, wallOf } from '../src/perfSight.js'
import { openAir, wideShadows } from '../src/air.js'
import { photographer } from '../src/foliage.js'

// A canvas for the tests: what matters is its size and how often it was painted.
function sign(shelf, ms = 0) {
  let painted = 1
  const make = () => ({ width: 512, height: 256, stroke: ++painted }),
    first = { width: 512, height: 256, stroke: painted },
    texture = new T.CanvasTexture(first)
  shelf.add(texture, first, make, ms)
  return { texture, first, times: () => painted }
}
// What the renderer does with a texture it has not seen yet.
function upload(shelf, texture) {
  shelf.busy++
  const { width } = texture.source.data
  texture.onUpdate?.(texture)
  shelf.busy--
  return width
}

test('a sign that nobody has come to takes no memory, and is there when somebody comes', () => {
  const shelf = new Shelf(),
    { texture, first, times } = sign(shelf)
  assert.equal(first.width, 0, 'behind the title only the way it is painted is kept')
  assert.equal(times(), 1)
  assert.equal(upload(shelf, texture), 512, 'the graphics card gets the whole picture')
  assert.equal(times(), 2)
  assert.equal(shelf.waiting.size, 0, 'and nothing stays behind')
})
test('after the graphics card has lost everything, a sign is painted once more', () => {
  const shelf = new Shelf(),
    { texture, times } = sign(shelf)
  upload(shelf, texture)
  assert.equal(upload(shelf, texture), 512)
  assert.equal(times(), 3)
})
test('a picture that takes long to paint is not painted twice at the start', () => {
  const shelf = new Shelf(),
    { texture, first, times } = sign(shelf, 80)
  assert.equal(first.width, 512)
  upload(shelf, texture)
  assert.equal(times(), 1)
  assert.equal(first.width, 0, 'its canvas goes when the card has it')
})
test('a scoreboard keeps its canvas, for the game goes on drawing on it', () => {
  const shelf = new Shelf()
  shelf.open = true
  const { texture, first, times } = sign(shelf)
  const canvas = texture.image
  assert.equal(canvas, first)
  for (let k = 0; k < 3; k++) {
    texture.needsUpdate = true
    assert.equal(upload(shelf, texture), 512)
  }
  assert.equal(times(), 1)
  assert.equal(texture.image, canvas, 'always the same one')
})
test('what nobody looks at goes after a while, and comes back', () => {
  let now = 0
  const shelf = new Shelf(() => now)
  shelf.open = true
  const { texture, first, times } = sign(shelf)
  now = 5000
  shelf.tidy()
  assert.equal(first.width, 512)
  now = 30000
  shelf.tidy()
  assert.equal(first.width, 0)
  assert.equal(upload(shelf, texture), 512)
  assert.equal(times(), 2)
})

test('photographs are closed when the card has them, and read again after it has lost them', async () => {
  const shown = [],
    store = unpacked({ show: (t) => shown.push(t), shrink: () => ({ width: 32, height: 32 }), isUnpacked: (q) => q.photo })
  const photo = () => ({ photo: true, width: 2048, height: 2048, open: true, close() { this.open = false } })
  const first = photo(),
    coat = new T.Texture(first),
    shirt = coat.clone()
  let reads = 0
  const read = async () => (reads++, new T.Texture(photo()))
  store.known(coat, read)
  store.known(shirt, read)
  coat.onUpdate(coat)
  assert.equal(first.open, true, 'the second one still needs it')
  shirt.onUpdate(shirt)
  assert.equal(first.open, false)
  assert.equal(coat.image.width, 32)
  await store.bringBack()
  assert.equal(reads, 1, 'one file for both')
  assert.equal(coat.image.width, 2048)
  assert.equal(shirt.image.width, 2048)
  assert.equal(shown.length, 2)
})

// Loose triangles as the writers of the sights make them.
function loose(quads) {
  const b = { pos: [], tex: [], ids: [], colors: [] }
  quads.forEach(([p, q, r, s], n) => {
    for (const [v, u] of [[p, [0, 0]], [q, [1, 0]], [r, [1, 1]], [p, [0, 0]], [r, [1, 1]], [s, [0, 1]]]) {
      b.pos.push(...v)
      b.tex.push(...u)
      b.ids.push(n + 0.25)
      b.colors.push(0.1 * n, 0.5, 0.9)
    }
  })
  return b
}
test('a sight made of welded corners has the same surface, colour and light', () => {
  const flat = [[0, 0, 0], [4, 0, 0], [4, 3, 0], [0, 3, 0]],
    slope = [[0, 3, 0], [4, 3, 0], [4, 5, -2], [0, 5, -2]],
    folded = [[0, 0, 0], [4, 0, 0], [4, 3, 1], [0, 3, 0]],
    b = loose([flat, slope, folded, flat]),
    w = weld(b)
  assert.equal(w.position.length / 3, 4 + 4 + 6 + 4, 'only the folded one keeps six corners')
  const plain = new T.BufferGeometry()
  plain.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
  plain.computeVertexNormals()
  const light = plain.attributes.normal.array
  assert.equal(w.index.length, b.ids.length)
  w.index.forEach((n, k) => {
    for (let j = 0; j < 3; j++) {
      assert.equal(w.position[n * 3 + j], Math.fround(b.pos[k * 3 + j]))
      assert.equal(w.color[n * 3 + j], Math.fround(b.colors[k * 3 + j]))
      assert.ok(Math.abs(w.normal[n * 4 + j] / 32767 - light[k * 3 + j]) < 0.0001)
    }
    assert.equal(w.patchID[n], b.ids[k])
    assert.deepEqual([w.uv[n * 2], w.uv[n * 2 + 1]], [b.tex[k * 2], b.tex[k * 2 + 1]])
  })
})
test('triangles that do not come in pairs stay as they are', () => {
  const b = loose([[[0, 0, 0], [4, 0, 0], [4, 3, 0], [0, 3, 0]]])
  b.pos[9] = 7
  assert.equal(weld(b), null)
  assert.equal(weld({ pos: [], tex: [], ids: [], colors: [] }), null)
})

test('what the houses hide from the eye they also hide in the water below it', () => {
  // The mirror leaves out what the picture above it leaves out. The eye in the water is
  // as far below its surface as ours is above, so it sees even less over a roof.
  let seed = 11
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let both = 0
  for (let round = 0; round < 30; round++) {
    const houses = Array.from({ length: 18 }, () => {
      const a = chance() * 2 * Math.PI, d = 18 + chance() * 200, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 5 + chance() * 14
      return wallOf([{ x: x - w, z: z - w }, { x: x + w, z: z - w }, { x: x + w, z: z + w }, { x: x - w, z: z + w }], 5 + chance() * 25)
    })
    const height = 1 + chance() * 12,
      [above, below] = [height, -height].map((y) => {
        const sky = skylines()
        sky.look(0, Math.PI)
        sky.draw(0, y, 0, houses)
        return sky
      })
    for (let k = 0; k < 80; k++) {
      const a = chance() * 2 * Math.PI, d = 25 + chance() * 330, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 1 + chance() * 9
      const box = [x - w, 0, z - w, x + w, height + chance() * 30, z + w]
      if (!above.hides(...box)) continue
      both++
      assert.equal(below.hides(...box), true, `round ${round}: a thing at ${x.toFixed(0)}, ${z.toFixed(0)} shows in the water`)
    }
  }
  assert.ok(both > 300, 'and there is a good deal to leave out: ' + both)
})

// A renderer that only counts, with an element that can lose its picture.
function counter() {
  const r = {
    drawn: 0,
    domElement: new EventTarget(),
    shadowMap: { enabled: true, autoUpdate: true },
    capabilities: { maxTextureSize: 4096 },
    getClearColor: (c) => c,
    render: () => r.drawn++,
    back: () => r.domElement.dispatchEvent(new Event('webglcontextrestored')),
  }
  for (const n of ['getRenderTarget', 'setRenderTarget', 'getClearAlpha', 'setClearColor', 'clear', 'compile']) r[n] = () => null
  return r
}
test('after a phone has taken the picture away, clouds, far trees and wide shadows come back', () => {
  const sky = counter()
  openAir(sky, new T.Scene())
  assert.equal(sky.drawn, 1)
  sky.back()
  assert.equal(sky.drawn, 2, 'the clouds')

  const garden = counter(),
    album = photographer(garden, 3, false)
  for (let i = 0; i < 3; i++) album.add(i, new T.BoxGeometry(3, 8, 3).translate(0, 4, 0), new T.MeshBasicMaterial(), 8)
  const { drawn } = garden
  assert.ok(drawn >= 3)
  garden.back()
  assert.equal(garden.drawn, drawn * 2, 'every tree is photographed again')

  const street = counter(),
    sun = new T.DirectionalLight()
  sun.position.set(40, 90, 20)
  const wide = wideShadows(street, new T.Scene(), sun)
  wide.update({ x: 0, y: 0, z: 0 })
  wide.update({ x: 1, y: 0, z: 0 })
  assert.equal(street.drawn, 1, 'a step does not ask for a new one')
  street.back()
  wide.update({ x: 1, y: 0, z: 0 })
  assert.equal(street.drawn, 2, 'an empty one would leave the street in the dark')
})

test('the programs of the tree pictures are asked for as they are used later', () => {
  let target = null
  const asked = [], used = []
  const note = (list) => (things, camera, world = things) => things.traverse((q) => q.isMesh && list.push([q.material, target, world]))
  const renderer = { ...counter(), getRenderTarget: () => target, setRenderTarget: (q) => (target = q), compile: note(asked), render: note(used) }
  const plain = new T.MeshLambertMaterial(), album = photographer(renderer, 3, true, plain)
  album.ask()
  assert.equal(target, null, 'the next one draws where it always did')
  assert.equal(asked.length, 2)
  album.add(0, new T.BoxGeometry(3, 8, 3), plain, 8)
  for (const [material, sheet, world] of used)
    assert.ok(asked.some((q) => q[0] === material && q[1] === sheet && q[2] === world), 'another sheet or other lights would need another program')
})
