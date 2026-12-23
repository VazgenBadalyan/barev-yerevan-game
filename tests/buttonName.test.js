import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const leaveWish = read('src/wishCard.js').match(/export const leaveWish = '([^']+)'/)[1]

test('The button for writing a message has one name, in every language and where players are sent back to it', () => {
  assert.ok(read('src/cityTalk.js').includes(`Tap “${leaveWish}” to go on.`))
  for (const language of ['hy', 'ru']) {
    const file = read(`public/words/${language}.json`),
      name = file.match(new RegExp(`"${leaveWish}": "([^"]+)"`))?.[1]
    assert.ok(name, language)
    // On a small phone the map covers the start of a longer one.
    assert.ok(name.length <= 19, name)
    assert.ok(file.match(new RegExp(`Tap “${leaveWish}” to go on\\.": "([^"]+)"`))[1].includes(`«${name}»`), language)
  }
})
