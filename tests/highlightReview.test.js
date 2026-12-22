import { test } from 'node:test'
import assert from 'node:assert/strict'
import { comment } from '../server/review.mjs'

const ids = ['boo', 'gerda']

test('A comment is kept for its highlight, and an empty one is removed', () => {
  const one = comment({}, ids, 'boo', '  Another photo please ').next
  assert.deepEqual(one, { boo: 'Another photo please' })
  const two = comment(one, ids, 'gerda', 'Լավն ա').next
  assert.deepEqual(two, { boo: 'Another photo please', gerda: 'Լավն ա' })
  assert.deepEqual(comment(two, ids, 'boo', ' ').next, { gerda: 'Լավն ա' })
  assert.deepEqual(one, { boo: 'Another photo please' })
})

test('Unknown highlights and endless comments are refused', () => {
  assert.match(comment({}, ids, '__proto__', 'x').error, /not in the list/)
  assert.match(comment({}, ids, 'boo', 'x'.repeat(2001)).error, /2000/)
  assert.match(comment({}, ids, 'boo', 7).error, /Not saved/)
})
