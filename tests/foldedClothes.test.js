import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { unpacked } from '../src/unpacked.js'
import { mountainStrip, strip, wholePhoto } from '../src/mountainStrip.js'
import { sentOnce } from '../src/smallNumbers.js'

const picture = (width = 1024) => ({ width, height: width, close() { this.width = this.height = 0 } })
const shelf = (shown = []) => {
  const clothes = unpacked({
    show: (t) => (shown.push(t), t.onUpdate(t)),
    shrink: () => ({ width: 32, height: 32, tiny: true }),
    isUnpacked: (image) => !!image?.close,
  })
  return { clothes, shown }
}
const calm = async () => { for (let i = 0; i < 6; i++) await Promise.resolve() }

test('The clothes of somebody around the corner are folded up, and unpacked when they come into sight', async () => {
  const { clothes, shown } = shelf(),
    first = picture(), coat = new T.Texture(first), twin = coat.clone()
  let reads = 0
  const read = async () => (reads++, new T.Texture(picture()))
  clothes.known(coat, read)
  clothes.known(twin, read)
  clothes.fold([coat, twin])
  assert.equal(first.width, 0, 'the unpacked picture is gone')
  assert.ok(coat.source.data.tiny)
  assert.equal(reads, 0, 'and nobody reads it again until then')
  // The renderer draws one of them for the first time.
  coat.onUpdate(coat)
  await calm()
  assert.equal(reads, 1, 'one picture is unpacked once')
  assert.deepEqual(shown, [coat, twin])
  assert.equal(coat.source, twin.source)
  assert.ok(coat.source.data.tiny, 'the chip has the whole one, so the page needs it no more')
  // Drawn again: nothing is read a second time.
  coat.onUpdate(coat)
  await calm()
  assert.equal(reads, 1)
})

test('Clothes that somebody already sees are never folded', () => {
  const { clothes } = shelf(), image = picture(), coat = new T.Texture(image), twin = coat.clone()
  clothes.known(coat, async () => {})
  clothes.known(twin, async () => {})
  coat.onUpdate(coat)
  clothes.fold([coat, twin])
  assert.equal(image.width, 1024)
})

test('The strip of the Ararat photo holds everything the skyline shows of it', () => {
  const [x, y, w, h] = strip, ridge = JSON.parse(readFileSync(new URL('../src/ridge.json', import.meta.url)))
  const shader = readFileSync(new URL('../src/city.js', import.meta.url), 'utf8')
  const left = +shader.match(/edge=smoothstep\((\.\d+)/)[1], foot = +shader.match(/max\(p\.y,(\.\d+)\)/)[1]
  assert.ok(x < left && x + w === 1)
  // With room for the soft version at the foot, and above the highest peak.
  assert.ok(y < foot - 0.05 && y + h > Math.max(...ridge.heights) + 0.05)
  assert.deepEqual(wholePhoto(null).cut.toArray(), [0, 0, 1, 1])
})

test('The strip is cut from the right place, and only painted when it is needed', async () => {
  const before = globalThis.document, drawn = []
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage: (...a) => drawn.push(a.slice(1)) }) }) }
  try {
    const { map } = mountainStrip({ width: 2048, height: 1366 })
    assert.equal(drawn.length, 0)
    const sheet = map.source.data
    assert.deepEqual([sheet.width, sheet.height], [1536, 384])
    // From the top, as pictures are counted: 25 to 53 percent.
    assert.deepEqual(drawn[0].map((v) => +(v / 1366).toFixed(3)).slice(1, 2), [0.25])
    await calm()
    assert.equal(sheet.width, 0)
  } finally {
    globalThis.document = before
  }
})

test('A picture made dot by dot is not kept once the chip has it', () => {
  const map = sentOnce(new T.DataTexture(new Uint8Array(4), 1, 1))
  map.onUpdate(map)
  assert.equal(map.image.data, null)
  assert.equal(map.image.width, 1)
})
