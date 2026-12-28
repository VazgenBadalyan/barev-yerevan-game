import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dots } from '../src/dots.js'

// Phones paint on smaller sheets. The light of the head lamps was cut off there, with hard
// edges on the road, because dots do not follow the scale of the sheet.
test('A picture made dot by dot is drawn to fit the sheet of a phone', () => {
  const before = globalThis.document, put = [], drawn = []
  let sheet
  globalThis.document = {
    createElement: () => (sheet = {
      getContext: () => ({
        createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (data, x, y) => put.push([data.width, data.height, x, y, data.data[0]]),
      }),
    }),
  }
  try {
    const phone = { drawImage: (image, ...at) => drawn.push([image === sheet, image.width, image.height, ...at]) }
    dots(phone, 64, 128, (data) => data.data.fill(9))
  } finally {
    globalThis.document = before
  }
  assert.deepEqual(put, [[64, 128, 0, 0, 9]])
  assert.deepEqual(drawn, [[true, 64, 128, 0, 0, 64, 128]], 'the whole picture, over the whole sheet')
  assert.equal(sheet.width, 0)
})
test('The lights and the shades of the cars are made that way', () => {
  const text = readFileSync(new URL('../src/carPaint.js', import.meta.url), 'utf8')
  assert.equal(text.match(/paint\(64, 128, \(c, w, h\) => dots\(c, w, h,/g)?.length, 2)
  assert.doesNotMatch(text, /putImageData/)
})
