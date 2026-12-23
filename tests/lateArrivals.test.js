import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, Texture } from 'three'
import { dress, fetchAhead, isHere, lateArrivals, placeholder, soles } from '../src/lateArrivals.js'
import { axlesOf } from '../src/trafficGeometry.js'
import { firstFiles } from '../src/firstFiles.js'

const file = (path) => new URL('../public/' + path, import.meta.url)
function model(name) {
  const bytes = readFileSync(file('models/' + name + '.glb'))
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
}

test('People stand at the right height before their figure is here', () => {
  assert.equal(Object.keys(soles).length, 10)
  for (const [name, sole] of Object.entries(soles)) {
    const { meshes, accessors } = model(name)
    assert.ok(Math.abs(accessors[meshes[0].primitives[0].attributes.POSITION].min[1] - sole) < 0.0002, name)
  }
})

test('Cars have their wheels in the right place before the detailed model is here', () => {
  for (const name of ['electric-gt', 'electric-gt1', 'family-sedan1', 'suv']) {
    const { nodes } = model(name)
    const wheels = nodes.flatMap((q, i) => {
      if (!/^wheel_[FR][LR]$/.test(q.name)) return []
      const parent = nodes.find((p) => p.children?.includes(i))
      return [[q.name, (parent.name.startsWith('steer_') ? parent : q).translation]]
    })
    assert.deepEqual(wheels.map(([wheel]) => wheel), ['wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'])
    for (const [i, { x, rest, z, front, left }] of axlesOf(name).entries()) {
      for (const [k, value] of [x, rest, z].entries()) assert.ok(Math.abs(wheels[i][1][k] - value) < 1e-6, name)
      assert.deepEqual([front, left], [z, x])
    }
  }
})

test('Everything the page asks for early exists', () => {
  for (const path of firstFiles) assert.ok(existsSync(file(path)), path)
})

function person(points) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points * 3), 3))
  const cloth = new Texture({ width: 4, height: 4 }), shine = new Texture({ width: 2, height: 2 })
  return new Mesh(geometry, new MeshStandardMaterial({ map: cloth, roughnessMap: shine, metalnessMap: shine }))
}

test('A picture reaches clothes that were made before it arrived', () => {
  const empty = placeholder('local-30', person(9))
  assert.equal(isHere(empty.geometry), false)
  assert.equal(empty.geometry.boundingBox.min.y, soles['local-30'])
  assert.equal(empty.material.map.image, null)
  assert.equal(empty.material.map.version, 0)
  assert.equal(empty.material.roughnessMap, empty.material.metalnessMap)
  const worn = empty.material.clone(), real = person(12), picture = real.material.map.image
  dress(empty, real)
  assert.equal(worn.map.image, picture)
  assert.ok(worn.map.version > 0)
  // Later copies share the texture instead of sending it to the graphics card again.
  assert.equal(real.material.map, worn.map)
  assert.equal(real.material.roughnessMap, worn.metalnessMap)
})

test('Late models come in order, three requests ahead, and a lost one does not stop the rest', async () => {
  const shown = [], pauses = []
  let running = 0, most = 0, tries = 0
  const jobs = Array.from({ length: 7 }, (_, i) => ({
    async fetch() {
      most = Math.max(most, ++running)
      await null
      running--
      if (i === 2 && ++tries < 3) throw Error('offline')
      if (i === 4) throw Error('gone')
      return { i }
    },
    async show(bytes) {
      if (i === 5) throw Error('damaged')
      shown.push(bytes.i)
    },
  }))
  await fetchAhead(jobs)
  assert.equal(most, 3)
  assert.equal(await lateArrivals(jobs, { wait: async (ms) => void pauses.push(ms) }), 2)
  assert.deepEqual(shown, [0, 1, 2, 3, 6])
  assert.deepEqual(pauses.filter((ms) => ms > 100), [2000, 8000, 2000, 8000])
})
