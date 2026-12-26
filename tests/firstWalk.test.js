import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

test('The welcome says hello and offers one thing that the game can start, in every language', () => {
  const card = read('src/firstWalk.js')
  assert.deepEqual([...card.matchAll(/data-first="(\w+)"[^>]*>/g)].map((q) => q[1]).filter((q, i, all) => all.indexOf(q) === i), ['drive'])
  const offered = read('src/game.js').split('// How the welcome begins, and what it offers then.')[1]
  for (const id of ['hello\\(over\\)', 'drive:']) assert.match(offered, new RegExp(`^    ${id} `, 'm'))
  for (const language of ['hy', 'ru']) {
    const words = JSON.parse(read(`public/words/${language}.json`)).lines ?? JSON.parse(read(`public/words/${language}.json`))
    const said = JSON.stringify(words).match(/"Drive around Yerevan":"([^"]+)"/)?.[1]
    assert.ok(said, language)
    // One line on the button of a small phone.
    assert.ok(said.length <= 21, said)
  }
})
