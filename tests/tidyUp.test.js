import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tidying, tidyUp } from '../src/tidyUp.js'

// A browser that clears up after it was asked so many times.
function browser(patience) {
  const log = { asked: 0, waited: 0, signs: 0 }
  let tell
  class Registry {
    constructor(seen) {
      tell = seen
    }
    register() {
      log.signs++
    }
  }
  const ask = () => ++log.asked === patience && tell?.()
  const wait = async (ms) => {
    log.waited += ms
    await new Promise((ok) => setTimeout(ok))
  }
  return { log, Registry, ask, wait }
}

test('the city goes on soon after Safari has cleared up', async () => {
  const { log, ...safari } = browser(1)
  await tidying({ ...safari, after: 250 })()
  assert.equal(log.signs, 1)
  assert.equal(log.asked, 1, 'nothing more is asked for')
  assert.ok(log.waited <= 150 + 250)
})
test('a Safari that needs reminding is asked again', async () => {
  const { log, ...safari } = browser(3)
  await tidying(safari)()
  assert.equal(log.asked, 3)
})
test('the city never waits for a clean-up that does not come', async () => {
  const { log, ...safari } = browser(Infinity)
  await tidying({ ...safari, most: 900, after: 250 })()
  assert.equal(log.waited, 900 + 250)
})
test('every clean-up looks for a sign of its own', async () => {
  const { log, ...safari } = browser(1),
    tidy = tidying(safari)
  await tidy()
  log.asked = 0
  await tidy()
  assert.equal(log.signs, 2)
})
test('an old Safari that leaves no sign gets a fixed moment', async () => {
  const { log, ...safari } = browser(1)
  await tidying({ ...safari, Registry: null, blind: 500 })()
  assert.equal(log.waited, 500)
})
test('other browsers clear up by themselves and do not wait', async () => {
  let turns = 0
  const count = setInterval(() => turns++, 1)
  await tidyUp()
  clearInterval(count)
  assert.equal(turns, 0)
})
test('nobody asks Safari to clear up during the game: iPhones gave up more often with it', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  // Twice while the city is built: between its parts, and before the first picture.
  assert.equal(main.match(/tidyUp\(\)/g).length, 2)
  assert.doesNotMatch(readFileSync(new URL('../src/tidyUp.js', import.meta.url), 'utf8'), /setInterval/)
})
