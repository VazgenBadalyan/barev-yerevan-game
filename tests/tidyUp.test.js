import { test } from 'node:test'
import assert from 'node:assert/strict'
import { keepTidy, tidying, tidyUp } from '../src/tidyUp.js'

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
test('during the game an iPhone is asked every two seconds, but not behind another page', (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const before = globalThis.document
  globalThis.document = { hidden: false }
  try {
    let asked = 0
    const ask = () => asked++
    assert.equal(keepTidy({ ask }), undefined, 'other browsers are left alone')
    keepTidy({ ask, here: true })
    t.mock.timers.tick(6000)
    assert.equal(asked, 3)
    document.hidden = true
    t.mock.timers.tick(6000)
    assert.equal(asked, 3)
  } finally {
    globalThis.document = before
  }
})
