import assert from 'node:assert/strict'
import test from 'node:test'
import { keepSpot, keptSpot } from '../src/sameSpot.js'

function tab() {
  const data = new Map()
  return { sessionStorage: { setItem: (k, v) => data.set(k, v), getItem: (k) => data.get(k) ?? null, removeItem: (k) => data.delete(k) } }
}

test('A walk goes on at the same spot after the page started anew, once and only soon after', () => {
  const page = tab()
  assert.equal(keptSpot(page), null)
  keepSpot({ x: 12.5, z: -30, yaw: 1 }, page, 1000)
  assert.deepEqual(keptSpot(page, 6000), { x: 12.5, z: -30, yaw: 1, kept: 1000 })
  assert.equal(keptSpot(page, 6000), null)
  keepSpot({ x: 1, z: 2 }, page, 1000)
  assert.equal(keptSpot(page, 1000 + 6 * 60e3), null)
  keepSpot({ x: NaN, z: 2 }, page, 1000)
  assert.equal(keptSpot(page, 2000), null)
  const closed = { get sessionStorage() { throw Error('Blocked') } }
  keepSpot({ x: 1, z: 2 }, closed)
  assert.equal(keptSpot(closed), null)
})
