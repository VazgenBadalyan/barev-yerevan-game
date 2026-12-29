import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { roundCorners } from '../src/olderBrowsers.js'

const source = new URL('../src/', import.meta.url)

test('A browser without round corners gets them, and any other keeps its own', () => {
  class Old {
    path = []
  }
  for (const step of ['moveTo', 'arcTo', 'closePath']) Old.prototype[step] = function (...at) { this.path.push([step, ...at]) }
  roundCorners(Old)
  const draw = (...box) => {
    const c = new Old()
    c.roundRect(...box)
    return c.path
  }
  assert.deepEqual(draw(10, 20, 100, 50, 8), [
    ['moveTo', 18, 20],
    ['arcTo', 110, 20, 110, 70, 8],
    ['arcTo', 110, 70, 10, 70, 8],
    ['arcTo', 10, 70, 10, 20, 8],
    ['arcTo', 10, 20, 110, 20, 8],
    ['closePath'],
  ])
  // Never rounder than half of the shorter side.
  assert.deepEqual(draw(0, 0, 40, 20, 99)[0], ['moveTo', 10, 0])
  const own = () => {}
  class New {}
  New.prototype.roundRect = own
  roundCorners(New)
  assert.equal(New.prototype.roundRect, own)
  roundCorners(undefined)
})

test('Round corners are there before anything draws, always with one number for all four', () => {
  assert.match(readFileSync(new URL('main.js', source), 'utf8'), /^(\/\/.*\n)*import '\.\/olderBrowsers\.js'\n/)
  let found = 0
  for (const name of readdirSync(source).filter((n) => n.endsWith('.js') && n !== 'olderBrowsers.js')) {
    const code = readFileSync(new URL(name, source), 'utf8')
    for (const [, inside] of code.matchAll(/\.roundRect\((.*)\)$/gm)) {
      found++
      assert.ok(!inside.includes('['), name)
    }
    // These also came with iOS 16, and nothing stands in for them.
    assert.doesNotMatch(code, /\.(toReversed|toSorted|toSpliced)\(/, name)
  }
  assert.ok(found >= 7)
})
