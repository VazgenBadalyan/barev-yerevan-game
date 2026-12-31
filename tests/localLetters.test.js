import assert from 'node:assert/strict'
import test from 'node:test'
import {plan, row, sheetWidth} from '../src/shopLetters.js'

test('a short street keeps only its own words, with the city gutter and no rescaling', () => {
  const words = [['ԱՐԱՄ', 0], ['Aram', 1], ['Aram', 1], ['Aram', 3], [' Street', 1]]
  const measure = (font, text) => text.length * 17 + font
  const local = plan(words, measure, true)
  assert.equal(local.list.length, 4)
  assert.equal(local.height, row)
  assert.ok(local.width < 512)
  assert.equal(local.find('ԱՐԱՄ', 1), undefined)
  for (const [text, font] of words) {
    const spot = local.find(text, font)
    const width = measure(font, text) + 4
    assert.equal(spot.long, width / row)
    assert.ok(Math.abs((spot.right - spot.left) * local.width - width) < 1e-9)
    assert.equal(spot.padU * local.width, 2)
  }
})

test('full street rows and an empty terrace fit within the same texture limits', () => {
  const full = plan([['one', 0], ['two', 0], ['three', 0]], () => 2300, true)
  assert.equal(full.height, 3 * row)
  assert.ok(full.width <= sheetWidth)
  for (const [word] of full.list) {
    const spot = full.find(word)
    assert.ok(spot.left >= 0 && spot.right <= 1 && spot.bottom >= 0 && spot.top <= 1)
  }
  const blank = plan([], () => assert.fail('empty'), true)
  assert.equal(blank.height, row)
  assert.ok(blank.width > 0 && blank.width <= 12)
})
