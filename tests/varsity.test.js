import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { underJacket, varsity } from '../src/varsity.js'

globalThis.self ??= globalThis
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [] }) }) }) }
const file = readFileSync(new URL('../public/models/aram.glb', import.meta.url))
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
loader.register(() => ({ name: 'no pictures', loadTexture: async () => new T.Texture() }))
const aram = await loader.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '')

test('The trousers stay under the waistband of the jacket all around', () => {
  const body = new T.SkinnedMesh(new T.BufferGeometry(), new T.MeshStandardMaterial())
  body.bind(new T.Skeleton([new T.Bone(), new T.Bone(), new T.Bone()]))
  const band = varsity(new T.Group(), body, new T.Texture()).geometry.attributes.position
  const around = (x, z) => Math.floor(((Math.atan2(x, z + 0.027) / Math.PI + 1) / 2) * 36) % 36
  const far = (x, z) => Math.hypot(x, z + 0.027)
  // The narrowest place of the band in each of 36 directions.
  const cloth = Array(36).fill(Infinity)
  for (let i = 0; i < band.count; i++) {
    const x = band.getX(i), y = band.getY(i), z = band.getZ(i)
    if (y > -0.027 && y < 0.02 && far(x, z) > 0.13) cloth[around(x, z)] = Math.min(cloth[around(x, z)], far(x, z))
  }
  assert.ok(cloth.every(Number.isFinite))
  // Only what is drawn: the upper body of the scan is left out, see hero.js.
  const g = aram.scene.getObjectByProperty('isMesh', true).geometry.toNonIndexed().attributes.position
  const out = (tuck) => {
    const found = []
    for (let i = 0; i < g.count; i += 3) {
      const three = [i, i + 1, i + 2], mean = (get) => three.reduce((sum, k) => sum + get(k), 0) / 3
      if (mean((k) => g.getY(k)) > -0.014 || Math.abs(mean((k) => g.getX(k))) > 0.205) continue
      for (const k of three) {
        const x = g.getX(k), h = g.getY(k), z = g.getZ(k)
        if (h > -0.029 && far(x, z) * tuck(Math.abs(x), h) > cloth[around(x, z)]) found.push([x, h, z].map((q) => q.toFixed(3)).join(' '))
      }
    }
    return found
  }
  assert.ok(out(() => 1).length > 5, 'the scan itself is wider than the jacket at the hips')
  assert.deepEqual(out(underJacket), [])
})
