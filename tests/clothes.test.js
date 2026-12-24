import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = (name) => readFileSync(new URL(`../src/${name}.js`, import.meta.url), 'utf8')

// What the part that all people share leaves in reach of the clothes added after it.
function reachable(glsl) {
  const open = [[]]
  for (const [, brace, name] of glsl.replace(/\/\/.*|\$\{\w+\}/g, '').matchAll(/([{}])|\b(?:float|vec[234]) (\w+) *=/g)) {
    if (brace === '{') open.push([])
    else if (brace === '}') open.pop()
    else open.at(-1).push(name)
  }
  assert.equal(open.length, 1, 'every bracket is closed')
  return open[0]
}

test('Clothes made for one person can use the colours they were scanned with', () => {
  const shared = source('complexion').match(/const pigment = `([^`]+)`/)[1],
    names = reachable(shared)
  assert.ok(names.includes('strand'))
  for (const file of ['photographer', 'dvinGuests'])
    if (/\bnatural\./.test(source(file))) assert.ok(names.includes('natural'), `${file}: a person whose clothes cannot be drawn is not there at all`)
})
