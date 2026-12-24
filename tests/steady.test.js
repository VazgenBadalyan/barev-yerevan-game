import test from 'node:test'
import assert from 'node:assert/strict'
import { dropped, gone, missing, pauses, steady } from '../src/steady.js'

test('Every browser’s words for a lost connection are understood', () => {
  for (const words of ['Failed to fetch', 'Load failed', 'NetworkError when attempting to fetch resource.', 'network error', 'The network connection was lost.', 'The Internet connection appears to be offline.', 'The request timed out.'])
    assert.equal(dropped(new TypeError(words)), true, words)
  assert.equal(dropped({ type: 'error', target: { tagName: 'IMG' } }), true)
  assert.equal(dropped(missing('./a.glb', 503)), true)
  assert.equal(dropped(new TypeError("Cannot read properties of undefined (reading 'x')")), false)
  assert.equal(dropped(Error('City canvas unavailable')), false)
  assert.equal(dropped(undefined), false)
})
test('A file that is no more is not a lost connection', () => {
  // The second is how Three.js reports it.
  for (const error of [missing('./a.glb', 404), Object.assign(Error('fetch for "a" responded with 404: '), { response: { status: 404 } })]) {
    assert.equal(gone(error), true)
    assert.equal(dropped(error), false)
  }
  assert.equal(gone(new TypeError('Load failed')), false)
})
test('Asks again for a while, then gives up and says it was the connection', async () => {
  let asked = 0
  const waits = [], wait = async (ms) => waits.push(ms)
  assert.equal(await steady(async () => { if (++asked < 3) throw new TypeError('Load failed'); return 'here' }, { wait }), 'here')
  assert.equal(asked, 3)
  waits.length = asked = 0
  // Words nobody has seen before still count, because this was only a download.
  await assert.rejects(steady(async () => { asked++; throw new TypeError('Error in input stream') }, { wait }), (error) => dropped(error))
  assert.equal(asked, pauses.length + 1)
  assert.deepEqual(waits, pauses)
  asked = 0
  await assert.rejects(steady(async () => { asked++; throw missing('a', 404) }, { wait }), /404/)
  assert.equal(asked, 1)
  await assert.rejects(steady(async () => { asked++; throw Error('damaged model') }, { wait, worth: dropped }), /damaged/)
  assert.equal(asked, 2)
})
test('A returning connection ends the wait at once', async () => {
  globalThis.window = new EventTarget()
  let asked = 0, told = 0
  window.cityDropped = () => { told++; queueMicrotask(() => window.dispatchEvent(new Event('online'))) }
  const from = performance.now()
  await steady(async () => { if (++asked < 5) throw new TypeError('Load failed') })
  assert.ok(performance.now() - from < 500)
  assert.equal(told, 4)
  delete globalThis.window
})
test('Nobody waits for a file that is no longer wanted', async () => {
  const controller = new AbortController(), from = performance.now()
  setTimeout(() => controller.abort(), 20)
  await assert.rejects(steady(async () => { throw new TypeError('Load failed') }, { signal: controller.signal }), /Load failed/)
  assert.ok(performance.now() - from < 500)
})
