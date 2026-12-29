import test from 'node:test'
import assert from 'node:assert/strict'
import { CellMap } from '../src/cellMap.js'

test('the small map answers like a real one', () => {
  const ours = new CellMap(),
    real = new Map()
  let seed = 7
  const next = () => (seed = (seed * 48271) % 2147483647)
  for (let i = 0; i < 30000; i++) {
    const key = ((next() % 700) - 350) * 2000 + (next() % 700) - 350
    ours.set(key, i)
    real.set(key, i)
  }
  assert.equal(ours.size, real.size)
  for (const [key, value] of real) assert.equal(ours.get(key), value)
  for (let i = 0; i < 5000; i++) {
    const key = (next() % 3000000) - 1500000
    assert.equal(ours.get(key), real.get(key))
    assert.equal(ours.has(key), real.has(key))
  }
  assert.deepEqual([...ours].sort((a, b) => a[0] - b[0]), [...real].sort((a, b) => a[0] - b[0]))
  assert.equal(ours.get(NaN), undefined)
  ours.clear()
  assert.equal(ours.size, 0)
  assert.equal([...ours].length, 0)
  assert.equal(ours.get(0), undefined)
})

test('trimmed lists hold the same things, without room for more', () => {
  const map = new CellMap(),
    lists = []
  for (let key = -40; key < 40; key++) {
    const list = Array.from({ length: (key + 41) % 7 }, (_, i) => key * 10 + i)
    lists.push([key, list])
    map.set(key, list)
  }
  map.trim()
  for (const [key, list] of lists) {
    assert.deepEqual(map.get(key), list)
    assert.notEqual(map.get(key), list)
  }
  assert.equal(map.size, 80)
})
