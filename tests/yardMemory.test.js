import test from 'node:test'
import assert from 'node:assert/strict'
import { Ground, yardSpace, coverYard, dice, bits } from '../src/yardPlan.js'
import { Heap, order, FAR, NEAR, THIN, TINY } from '../src/yardShapes.js'
import { byteCache } from '../src/nextRegion.js'

test('Remembered tree, shrub and lamp footprints match the original ground grid', () => {
  const random = dice(487)
  for (const i of [-73, -40, -1, 0, 1, 99]) for (const j of [-1, 0, 22, 83]) {
    const expected = new Ground(i, j), actual = new Ground(i, j)
    const positions = () => Array.from({ length: 618 }, () => [
      expected.x - 4 + random()*176, expected.z - 4 + random()*176,
    ])
    const wood = positions()
    wood.low = positions()
    const poles = positions().map(([x,z]) => ({x,z}))
    for (const u of [-1.1, -.7, 0, .4, 1.1, 165.35, 166.9, 167.95, 168, 168.4, 169.1]) {
      for (const v of [-1, 0, .4, .8, 33.2, 167.6, 168.8]) {
        wood.push([expected.x+u,expected.z+v])
        poles.push({x:expected.x+v,z:expected.z+u})
      }
    }
    for(const [x,z] of [...wood,...wood.low]) expected.disc(x,z,1.1,bits.tree)
    for(const q of poles) expected.disc(q.x,q.z,1,bits.keep)
    const replay = yardSpace(actual,wood,poles)
    assert.ok(replay.length <= wood.length + wood.low.length + poles.length)
    coverYard(actual, replay)
    assert.deepEqual(actual.cells,expected.cells)
  }
})

test('Empty yards, trees and steps all fit the shared allowance', () => {
  const memory = byteCache(1024*1024)
  for (let i = 0; i < 19000; i++) {
    memory.put('steps:'+i, { wall: 0, dir:1, byteLength:128 })
    memory.put('yard:'+i, { cells: new Uint32Array(), byteLength:192 })
  }
  assert.equal(memory.take('steps:0'),undefined)
  assert.ok(memory.stats().size <= 1024*1024)
  assert.ok(memory.stats().files < 8200)
  assert.equal(memory.take('steps:18999').wall,0)
})

test('Updating parked cars and shadows never reads the retired yard builder', () => {
  for (const n of [65000, 71000]) {
    const heap = new Heap(0, 0)
    heap.n = n
    heap.item(0, 0)
    heap.push(FAR, 0, 1, 2)
    heap.push(NEAR, 3, 4, 5)
    heap.push(THIN, 6, 7, 8)
    heap.push(TINY, 9, 10, 11)
    heap.item(12, 0)
    heap.push(4, n - 3, n - 2, n - 1)
    heap.close()
    const { proxy, revoke } = Proxy.revocable(heap, {})
    const parts = order(proxy)
    revoke()
    for (const q of heap.index) q.list.fill(0)
    const drawn = ([from, count]) => [...parts.list.slice(from, from + count)]
    const car = [n - 3, n - 2, n - 1]
    assert.equal(parts.list.BYTES_PER_ELEMENT, n > 65535 ? 4 : 2)
    assert.deepEqual(drawn([0, parts.far]), [...car, 0, 1, 2])
    parts.dress(0, 0, 70, 50, 20)
    assert.deepEqual(drawn(parts.close), Array.from({ length: 12 }, (_, i) => i))
    assert.deepEqual(drawn(parts.shadow), [0, 1, 2, 3, 4, 5])
    parts.dress(0, 0, 70, 50, 5)
    assert.deepEqual(drawn(parts.shadow), [0, 1, 2, 3, 4, 5, ...car])
    parts.dress(200, 200, 70, 50, 5)
    assert.deepEqual(drawn(parts.close), [0, 1, 2, ...car])
    assert.equal(parts.shadow[1], 0)
  }
})
