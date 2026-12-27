import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { addressIn } from '../tools/speed.js'

test('the speed tool asks for the files the game itself runs', () => {
  const served = `import { scene } from "/src/engine.js?t=1798";\nimport { shaded } from "/src/finer.js";\nimport { x } from "/src/finerThings.js"`
  assert.equal(addressIn(served, '/src/engine.js'), '/src/engine.js?t=1798')
  assert.equal(addressIn(served, '/src/finer.js'), '/src/finer.js')
  assert.equal(addressIn(served, '/src/thing.js'), undefined)
})

test('the game still uses both files that the speed tool reads', () => {
  const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8')
  for (const file of ['engine', 'finer']) assert.match(game, new RegExp(`from '\\./${file}\\.js'`))
})
