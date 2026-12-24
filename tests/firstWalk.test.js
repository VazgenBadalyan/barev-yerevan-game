import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

test('The welcome offers three things that the game can start, in every language', () => {
  const card = read('src/firstWalk.js'),
    names = Object.fromEntries([...card.match(/const names = \{(.+)\}/)[1].matchAll(/(\w+): '([^']+)'/g)].map((q) => [q[1], q[2]]))
  assert.deepEqual(Object.keys(names), ['drive', 'vardavar', 'message'])
  const offered = read('src/game.js').split('// What the welcome offers to begin with.')[1]
  for (const id of Object.keys(names)) assert.match(offered, new RegExp(`^    ${id}: `, 'm'))
  // It is the yellow button of the main screen, so it has the same words and does the same.
  assert.equal(names.message, read('src/wishCard.js').match(/leaveWish = '([^']+)'/)[1])
  assert.match(offered, /message: \(\) => wishes\.write,/)
  for (const language of ['hy', 'ru']) {
    const words = read(`public/words/${language}.json`)
    for (const line of [...Object.values(names), 'Where to first?']) {
      const said = words.match(new RegExp(`"${line.replace('?', '\\?')}": "([^"]+)"`))?.[1]
      assert.ok(said, language + ' ' + line)
      // One line on the narrow card of a small phone.
      assert.ok(said.length <= 21, said)
    }
  }
})
