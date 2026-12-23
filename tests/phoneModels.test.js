import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { read } from 'three/addons/libs/ktx-parse.module.js'
import { lighterModel } from '../tools/lighter-model.mjs'

const source = (name) => readFileSync(new URL('../public/models/' + name + '.glb', import.meta.url))

function model(file) {
  const length = file.readUInt32LE(12)
  const json = JSON.parse(file.subarray(20, 20 + length))
  const bin = file.subarray(length + 28)
  function bytes({ byteOffset = 0, byteLength }) {
    assert.ok(byteOffset + byteLength <= bin.length)
    return bin.subarray(byteOffset, byteOffset + byteLength)
  }
  return { json, bytes }
}

test('Phone characters retain every position, texture coordinate and triangle in rig order', async () => {
  await MeshoptDecoder.ready
  for (const name of ['aram', 'local-34']) {
    const raw = source(name)
    const before = model(raw)
    const after = model(await lighterModel(raw, { side: 1024 }))
    const { attributes, indices } = before.json.meshes[0].primitives[0]
    for (const i of Object.keys(before.json.accessors)) {
      const original = before.bytes(before.json.bufferViews[before.json.accessors[i].bufferView])
      const view = after.json.bufferViews[after.json.accessors[i].bufferView]
      const cmp = view.extensions.EXT_meshopt_compression
      const decoded = Buffer.alloc(view.byteLength)
      MeshoptDecoder.decodeGltfBuffer(decoded, cmp.count, cmp.byteStride, after.bytes(cmp), cmp.mode, cmp.filter)
      if (+i === indices) {
        for (let k = 0; k < cmp.count; k++) assert.equal(decoded.readUInt16LE(2*k), original.readUInt32LE(4*k))
      } else if (+i === attributes.NORMAL) {
        for (let k = 0; k < decoded.length; k += 4)
          assert.ok(Math.abs(decoded.readFloatLE(k) - original.readFloatLE(k)) < 0.00013)
      } else assert.ok(decoded.equals(original))
    }
  }
})

test('Phone textures decode with the correct mip count and use the original smaller levels', async () => {
  for (const name of ['electric-gt', 'plane-tree1', 'sugar-maple2', 'wildflower-patch']) {
    const raw = source(name)
    const original = model(raw)
    const file = await lighterModel(raw, { phoneMips: true })
    assert.ok(file.length < raw.length)
    const phone = model(file)
    const texture = (m, i) => read(m.bytes(m.json.bufferViews[m.json.images[i].bufferView]))
    assert.deepEqual(phone.json.meshes, original.json.meshes)
    for (const i of Object.keys(original.json.images)) {
      const full = texture(original, i), small = texture(phone, i)
      const skip = full.levels.length - small.levels.length
      assert.equal(small.pixelWidth, full.pixelWidth >> skip)
      assert.equal(small.pixelHeight, full.pixelHeight >> skip)
      assert.deepEqual(small.levels, full.levels.slice(skip))
    }
  }
})
