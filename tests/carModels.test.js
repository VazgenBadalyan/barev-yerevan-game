import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bodies } from '../src/carBodies.js'
import { careful, carGeometry, room } from '../src/carModels.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const open = async (name) => {
  const file = readFileSync(new URL('../public/models/' + name, import.meta.url))
  return { size: file.length, models: await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '') }
}
const { size, models: fleet } = await open('fleet.glb')
const { size: more, models: near } = await open('fleet-near.glb')
const drawn = Object.values(bodies).filter((b) => b.model)

test('The drawn cars are small to download, the careful ones come later in a file of their own', () => {
  assert.ok(size < 2e6, size + ' bytes')
  assert.ok(more < 3.2e6, more + ' bytes')
  assert.ok(drawn.length >= 31)
  for (const { model } of drawn) {
    assert.ok(near.scene.getObjectByName(model + '-0') && !fleet.scene.getObjectByName(model + '-0'), model + ' near')
    for (const level of [1, 2]) assert.ok(fleet.scene.getObjectByName(`${model}-${level}`), `${model} ${level}`)
  }
})

test('Every car has the size of its kind, near and far, and few faces from afar', () => {
  for (const [name, b] of Object.entries(bodies)) {
    let before = null
    for (const [level, most] of [[0, 26000], [1, 11500], [2, 1100]]) {
      const g = carGeometry(b, level, fleet, near)
      for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), name)
      g.computeBoundingBox()
      const { min, max } = g.boundingBox,
        long = max.z - min.z
      assert.ok(Math.abs(long - b.long) < (name === 'trolley' ? 1.2 : 0.35), `${name} is ${long} long, not ${b.long}`)
      assert.ok(min.y > -0.08 && min.y < 0.12, name + ' stands on its wheels')
      assert.ok(g.index.count / 3 < most, `${name} ${level}: ${g.index.count / 3} faces`)
      // It does not grow or shrink when one walks up to it.
      if (before && name !== 'trolley') assert.ok(Math.abs(long - before.long) < 0.12 && Math.abs(max.y - before.high) < 0.3, `${name} changes at level ${level}: ${long - before.long}, ${max.y - before.high}`)
      before = { long, high: max.y }
    }
  }
})

test('Without the near file every car still has a body, and says that a better one is to come', () => {
  for (const [name, b] of Object.entries(bodies)) {
    assert.ok(carGeometry(b, 0, fleet).index.count > 300, name)
    assert.ok(careful(b, near), name)
    if (b.model || b.tuned) assert.ok(!careful(b, null), name)
  }
})

test('Left and right side of a car are the same, and its faces look outwards', () => {
  for (const { name, high } of drawn) {
    const g = carGeometry(bodies[name], 1, fleet, near),
      p = g.attributes.position,
      ix = g.index.array
    let left = 0,
      right = 0,
      volume = 0
    for (let i = 0; i < p.count; i++) p.getX(i) > 0.02 ? left++ : p.getX(i) < -0.02 && right++
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]].map((k) => [p.getX(k), p.getY(k) - high / 2, p.getZ(k)])
      volume += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])
    }
    assert.ok(Math.abs(left - right) / (left + right) < 0.12, `${name}: ${left} and ${right}`)
    assert.ok(volume > 0, name + ' is inside out')
  }
})

test('All cars together fit into the room that is kept for them', () => {
  for (const [kind, levels] of [['computer', [0, 1, 2]], ['phone', [1, 2]]]) {
    let corners = 0, entries = 0
    for (const b of Object.values(bodies)) for (const level of levels) {
      const g = carGeometry(b, level, fleet, near)
      corners += g.attributes.position.count
      entries += g.index.count
    }
    // The roof signs of the taxis need a little as well.
    assert.ok(corners < room[kind][0] * 0.95, `${kind}: ${corners} corners`)
    assert.ok(entries < room[kind][1] * 0.95, `${kind}: ${entries} entries`)
  }
})
