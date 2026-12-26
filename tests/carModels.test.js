import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bodies } from '../src/carBodies.js'
import { carGeometry, room } from '../src/carModels.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const file = readFileSync(new URL('../public/models/fleet.glb', import.meta.url))
const fleet = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '')

test('The modelled cars are small to download and know their own size', () => {
  assert.ok(file.length < 700e3, file.length + ' bytes')
  for (const name of ['saloon', 'jeep', 'coupe', 'hatch']) {
    const facts = fleet.scene.getObjectByName(name + '-0').userData
    for (const key of ['wide', 'rear', 'nose', 'high', 'wheel', 'axles', 'hub']) assert.ok(facts[key] !== undefined, name + ' ' + key)
    for (const part of [name + '-1', name + '-2', name + '-wheel-0', name + '-wheel-1']) assert.ok(fleet.scene.getObjectByName(part), part)
  }
})

test('Every car has the size of its kind on the street, modelled or made by code, and few faces from afar', () => {
  let modelled = 0
  for (const [name, b] of Object.entries(bodies)) {
    if (b.model) modelled++
    for (const [level, most] of [[0, 22000], [1, 7500], [2, 1500]]) {
      const g = carGeometry(b, level, fleet)
      for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), name)
      g.computeBoundingBox()
      const { min, max } = g.boundingBox
      assert.ok(Math.abs(max.z - min.z - b.long) < (name === 'trolley' ? 1.2 : 0.35), `${name} is ${max.z - min.z} long, not ${b.long}`)
      assert.ok(min.y > -0.08 && min.y < 0.12, name + ' stands on its wheels')
      assert.ok(g.index.count / 3 < most, `${name} ${level}: ${g.index.count / 3} faces`)
    }
  }
  assert.ok(modelled >= 4)
})

test('All cars together fit into the room that is kept for them', () => {
  for (const [kind, levels] of [['computer', [0, 1, 2]], ['phone', [1, 2]]]) {
    let corners = 0, entries = 0
    for (const b of Object.values(bodies)) for (const level of levels) {
      const g = carGeometry(b, level, fleet)
      corners += g.attributes.position.count
      entries += g.index.count
    }
    // The roof signs of the taxis need a little as well.
    assert.ok(corners < room[kind][0] * 0.95, `${kind}: ${corners} corners`)
    assert.ok(entries < room[kind][1] * 0.95, `${kind}: ${entries} entries`)
  }
})
