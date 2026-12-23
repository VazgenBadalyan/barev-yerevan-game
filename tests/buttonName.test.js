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

test('Armenian has one word for a message, in the game and on its shared page', () => {
  const lines = read('public/words/hy.json').match(/": "[^"]*"/g)
  // "Last word" is a saying, not a message.
  assert.deepEqual(lines.filter((line) => /խոսք/i.test(line) && !line.includes('Վերջին խոսքը')), [])
  assert.doesNotMatch(read('server/messagePage.js'), /խոսք/i)
})

test('The language choice comes first in the pause screen', () => {
  const game = read('src/game.js')
  assert.equal(game.split('languageRow()').length, 2)
  assert.ok(game.indexOf('languageRow()') < game.indexOf(`<div class="keys">' +\n          [\n            ['Missions'`))
})
