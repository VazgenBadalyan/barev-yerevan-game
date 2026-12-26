import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BoxGeometry, Group, MeshStandardMaterial, SkinnedMesh } from 'three'
import { placeholder } from '../src/lateArrivals.js'
import { fitPhotographer } from '../src/photographer.js'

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
  const shared = source('peopleMaterial').match(/const pigment = `([^`]+)`/)[1],
    names = reachable(shared)
  assert.ok(names.includes('folds'))
  for (const file of ['photographer', 'dvinGuests'])
    if (/\bnatural\./.test(source(file))) assert.ok(names.includes('natural'), `${file}: a person whose clothes cannot be drawn is not there at all`)
})

test('The photographer is fitted once his figure is here, not before', async () => {
  let shown
  const before = globalThis.document
  globalThis.document = { createElementNS: () => ({ addEventListener: (what, use) => what === 'load' && (shown = use), removeEventListener() {} }) }
  try {
    const rig = { group: new Group(), bones: new Proxy({}, { get: (all, name) => (all[name] ??= new Group()) }), expression: {} },
      empty = placeholder('local-15', { material: new MeshStandardMaterial() }).geometry,
      body = new SkinnedMesh(empty, new MeshStandardMaterial()),
      waiting = []
    rig.group.add(body)
    fitPhotographer(rig, 'portrait.jpg', (use) => waiting.push(use))
    shown.call({})
    assert.equal(body.geometry, empty, 'an empty figure is left alone')
    body.geometry.copy(new BoxGeometry(0.4, 1.9, 0.3, 4, 30, 4))
    const whole = body.geometry.index.count
    for (const use of waiting) use()
    assert.ok(body.geometry.index.count > 0 && body.geometry.index.count < whole, 'only the scanned head is gone')
  } finally {
    globalThis.document = before
  }
})
