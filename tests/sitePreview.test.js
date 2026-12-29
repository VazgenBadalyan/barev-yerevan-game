import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

test('The address of the game itself has a title, words and a picture in chats', () => {
  const game = readFileSync('index.html', 'utf8'),
    build = readFileSync('tools/site.mjs', 'utf8')
  for (const key of ['name="description"', 'property="og:title"', 'property="og:description"']) assert.ok(game.includes(`<meta ${key} content="`), key)
  // The picture needs a full address, so the release adds it to both pages.
  assert.ok(build.includes(`.replace('</head>',cover+css+'</head>')`))
  assert.match(build, /const social = address \? .+ \+ cover : ''/)
  // The front page's own address must not stand in for the game's.
  assert.ok(!game.includes('og:url') && !game.includes('canonical'))
})
test('Every folder of public/ reaches the published game', () => {
  const build = readFileSync('tools/site.mjs', 'utf8')
  const lost = readdirSync('public', { withFileTypes: true })
    .filter((f) => f.isDirectory() && !new RegExp(`\\b${f.name}:/|['"/]${f.name}['"/]`).test(build))
    .map((f) => f.name)
  assert.deepEqual(lost, [])
})
