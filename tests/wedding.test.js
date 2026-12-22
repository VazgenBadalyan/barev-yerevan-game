import test from 'node:test'
import assert from 'node:assert/strict'
import { reception, pace } from '../src/weddingStory.js'

function floor(s) {
  assert.equal(s.phase, 'enter')
  assert.ok(s.choose(0))
  for (let r = 0; r < 3; r++) {
    assert.equal(s.phase, 'watch')
    const seen = []
    for (let i = 0; i < 240 && s.phase === 'watch'; i++) {
      const e = s.event
      assert.equal(s.choose(0), false)
      s.tick(1 / 30)
      if (e !== s.event) seen.push(s.move)
    }
    assert.deepEqual(seen, s.pattern)
    assert.equal(s.phase, 'dance')
    for (const i of seen) assert.ok(s.choose(i))
    assert.equal(s.phase, 'cheer')
    assert.equal(s.choose(0), false)
    s.tick(1.5)
  }
  assert.equal(s.phase, 'toast')
}
function finish(s) {
  s.tick(Math.PI / 6.08)
  assert.ok(s.choose(0))
  assert.equal(s.phase, 'kenats')
  assert.equal(s.choose(0), false)
  s.tick(2)
  assert.equal(s.phase, 'cake')
  s.tick(Math.PI / 4.94)
  assert.ok(s.choose(0))
  assert.equal(s.stars, 0)
  s.tick(2.2)
  assert.ok(s.complete)
  assert.equal(s.choose(0), false)
}
test('The guests teach both variants and answer all 27 custom toasts. Only dessert completes the wedding', () => {
  const cards = new Set()
  for (let n = 0; n < 27; n++) {
    const s = reception(undefined, () => n % 2)
    assert.equal(s.tiers, 3)
    floor(s)
    const words = []
    for (const i of [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)]) {
      words.push(s.view.options[i])
      assert.ok(s.choose(i))
      assert.ok(s.view.hint)
    }
    assert.equal(s.phase, 'clink')
    assert.equal(s.view.line, words.join(', '))
    finish(s)
    assert.equal(s.stars, 3)
    assert.equal(s.view.line, words.join(', '))
    cards.add(s.text)
  }
  assert.equal(cards.size, 27)
})
test('Remember delivered tiers, serve gata at zero and recover after a missed clink', () => {
  for (const n of [0, 1, 2, 3]) {
    const s = reception(n)
    assert.equal(s.tiers, n)
    floor(s)
    for (const i of [2, 1, 2]) s.choose(i)
    assert.equal(s.choose(0), false)
    assert.equal(s.phase, 'clink')
    s.tick(Math.PI / 6.08)
    s.choose(0)
    s.tick(2)
    assert.match(s.view.options[0], n ? /cake/ : /gata/)
    assert.equal(s.choose(0), false)
    s.tick(Math.PI / 4.94)
    s.choose(0)
    s.tick(2.2)
    assert.equal(s.stars, 2)
  }
})
test('Wrong steps retain progress and requests to watch again are free', () => {
  const s = reception()
  s.choose(0)
  s.tick(pace * 4)
  for (let i = 0; i < 3; i++) {
    assert.ok(s.choose(0))
    assert.equal(s.choose(0), false)
    assert.equal(s.index, 1)
    s.repeat()
    assert.equal(s.index, 0)
    assert.equal(s.phase, 'watch')
    s.tick(pace * 4)
  }
  for (let r = 0; r < 3; r++) {
    for (const i of s.pattern) s.choose(i)
    s.tick(2)
    if (r < 2) s.tick(5)
  }
  for (const i of [0, 1, 2]) s.choose(i)
  finish(s)
  assert.equal(s.stars, 1)
})
