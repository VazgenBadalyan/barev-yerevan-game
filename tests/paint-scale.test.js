import test from 'node:test'
import assert from 'node:assert/strict'
import { paintMosaic } from '../src/saryanMosaic.js'

// A phone paints every picture smaller: engine.js hands over a sheet that is scaled
// already. A picture that sets its own scale instead of adding to it only shows a corner.
test('the painting on Saryan’s stairs keeps the scale of a phone', () => {
  const calls = []
  const c = new Proxy({}, {
    get: (_, name) => (...args) => {
      calls.push(name)
      return /Gradient|Pattern/.test(name) ? { addColorStop() {} } : name === 'measureText' ? { width: 1 } : undefined
    },
    set: () => true,
  })
  paintMosaic(c, 256, 160)
  assert.ok(calls.includes('transform'))
  assert.ok(!calls.includes('setTransform') && !calls.includes('resetTransform'))
})
