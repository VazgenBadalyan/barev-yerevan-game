import test from 'node:test'
import assert from 'node:assert/strict'
import { tileDetails } from '../src/citySquares.js'

test('Yard and staircase records follow their drawing tile through a street change', () => {
  const details = tileDetails(144)
  const events = []
  const keep = (i,j,label) => details.keep(i,j,()=>events.push(label))
  keep(-2, 0, 'fence')
  keep(-2, 0, 'staircase')
  keep(-2, 0, 'unavailable stair position')
  keep(-1, 0, 'shared tile')
  details.retire((x,z) => z === 72 && x >= -72)
  assert.deepEqual(events, ['fence', 'staircase', 'unavailable stair position'])
  details.retire((x,z) => z === 72 && x === -72)
  assert.equal(events.length, 3)
  keep(-2, 0, 'return')
  details.retire((x,z) => x === -216 && z === 72)
  assert.equal(events.at(-1), 'shared tile')
  details.retire(() => false)
  details.retire(() => false)
  assert.deepEqual(events.slice(3), ['shared tile', 'return'])
})

test('A long drive does not retain details from all visited squares', () => {
  const details = tileDetails(144)
  let count = 0
  for (let i = -300; i <= 300; i++) {
    details.keep(i, -1, () => count--)
    count++
    details.retire((x,z) => x >= (i - 1.5) * 144 && z === -72)
    assert.equal(count, Math.min(i + 301, 3))
  }
  details.retire(() => false)
  assert.equal(count, 0)
})
