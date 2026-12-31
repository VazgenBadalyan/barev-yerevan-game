import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

test('The welcome says hello and offers one thing that the game can start, in every language', () => {
  const card = read('src/firstWalk.js')
  assert.equal(card.match(/<button/g).length, 1)
  const offered = read('src/game.js').split('// How the welcome begins, and what it offers then.')[1]
  for (const id of ['hello\\(over\\)', 'screen:', 'drive:']) assert.match(offered, new RegExp(`^    ${id} `, 'm'))
  for (const language of ['hy', 'ru']) {
    const words = JSON.parse(read(`public/words/${language}.json`)).lines ?? JSON.parse(read(`public/words/${language}.json`))
    for (const line of ['Put a name on the screen', 'Drive around Yerevan']) {
      assert.ok(card.includes(`'${line}'`), line)
      const said = JSON.stringify(words).match(new RegExp(`"${line}":"([^"]+)"`))?.[1]
      assert.ok(said, language)
      // One line on the button of a small phone.
      assert.ok(said.length <= 21, said)
    }
  }
})
