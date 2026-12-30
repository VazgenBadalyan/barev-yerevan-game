import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'

registerHooks({
  resolve: (name, context, next) => (name === './engine.js' ? { url: 'data:text/javascript,export const phone = false', shortCircuit: true } : next(name, context)),
})
const { rows } = await import('../src/metroPylonKit.js')

// Somebody walks through a long hall and looks ahead. Every bay in sight has to be drawn once,
// near or far, and all of them for the mirror in the floor, picture after picture.
test('No bay of a hall is missing while you walk through it', () => {
  const heap = (n) => new T.Group().add(...Array.from({ length: n }, () => new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())))
  const hall = new T.Group(), places = Array.from({ length: 40 }, (_, i) => ({ x: i % 2 ? 3 : -3, z: -47.5 + 2.5 * i, turn: i % 2 ? 0 : Math.PI }))
  const bays = rows(hall, heap(3), heap(2), places, { middle: 0 }), [near, , , far, , floor] = bays.meshes, camera = new T.PerspectiveCamera(74, 0.56, 0.1, 300)
  const drawn = (m) => (m.visible ? Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array[16 * i + 14] + ' ' + m.instanceMatrix.array[16 * i + 12]) : [])
  let changes = 0, was = ''
  for (let z = 45; z > -45; z -= 0.05) {
    camera.position.set(0, 1.6, z)
    camera.updateMatrixWorld()
    bays.look(camera)
    const a = drawn(near), b = drawn(far), all = [...a, ...b].sort()
    assert.equal(new Set(all).size, all.length, `z ${z.toFixed(2)}: a bay is drawn twice`)
    assert.deepEqual(all, drawn(floor).sort(), `z ${z.toFixed(2)}: near ${a.length} and far ${b.length}, but the floor shows ${floor.count}`)
    for (const p of places) if (p.z < z - 1 && p.z > z - 60) assert.ok(all.includes(p.z + ' ' + p.x), `z ${z.toFixed(2)}: the bay at ${p.z} is missing`)
    for (const [first, last] of [[0, 3], [3, 5], [5, 7]]) for (const m of bays.meshes.slice(first, last)) assert.equal(m.count, bays.meshes[first].count)
    if (all.join() !== was) changes++
    was = all.join()
  }
  assert.ok(changes > 10, 'the list has to change on the way')
})
