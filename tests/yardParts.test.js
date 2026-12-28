import test from 'node:test'
import assert from 'node:assert/strict'
import { Heap, order, FAR, NEAR, THIN, TINY } from '../src/yardShapes.js'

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
