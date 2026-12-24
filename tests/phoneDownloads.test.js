import test from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as tick } from 'node:timers/promises'
import { phoneDownloads } from '../src/phoneDownloads.js'

test('Phone downloads overlap, but at most four assets decode at once', async () => {
  let inFlight = 0, peak = 0, active = 0, decoding = 0
  const done = new Set()
  const jobs = Array.from({ length: 35 }, (_, i) => ({
    path: String(i),
    model: i % 2 === 0,
    async load(bytes) {
      assert.ok(i % 2 ? bytes instanceof Blob : bytes instanceof ArrayBuffer)
      decoding = Math.max(decoding, ++active)
      await tick()
      assert.equal(await new Response(bytes).text(), 'phone/' + i)
      done.add(i)
      inFlight--
      active--
    },
  }))
  await phoneDownloads(jobs, (path) => 'phone/' + path, async (url) => {
    peak = Math.max(peak, ++inFlight)
    return new Response(url)
  })
  assert.equal(peak, 12)
  assert.equal(decoding, 4)
  assert.equal(done.size, jobs.length)
})

test('A file lost on the way is asked for again, also when it broke off halfway', async () => {
  const asked = {}, loaded = [], waits = []
  const jobs = ['fine', 'cut', 'busy'].map((path) => ({ path, model: true, async load(bytes) { loaded.push(path + ':' + (await new Response(bytes).text())) } }))
  await phoneDownloads(jobs, String, async (url) => {
    asked[url] = (asked[url] || 0) + 1
    if (url === 'cut' && asked[url] < 3) return new Response(new ReadableStream({ start: (c) => c.error(new TypeError('Load failed')) }))
    if (url === 'busy' && asked[url] === 1) return new Response(null, { status: 503 })
    return new Response(url)
  }, async (ms) => waits.push(ms))
  assert.deepEqual(asked, { fine: 1, cut: 3, busy: 2 })
  assert.deepEqual(loaded.sort(), ['busy:busy', 'cut:cut', 'fine:fine'])
  assert.deepEqual(waits.sort((a, b) => a - b), [1000, 1000, 3000])
})

test('A bad asset stops queued work and lets active decoders finish before disposal', async () => {
  let decoding = 0, started = 0, cancelled = 0
  const jobs = Array.from({ length: 30 }, (_, i) => ({
    path: i, model: true,
    async load() {
      started++
      if (!i) {
        await tick()
        throw Error('damaged model')
      }
      decoding++
      await tick()
      decoding--
    },
  }))
  await assert.rejects(phoneDownloads(jobs, String, async (url, { signal }) => {
    if (url === '11') return new Promise((_, reject) => {
      signal.addEventListener('abort', () => {
        cancelled++
        reject(signal.reason)
      })
    })
    return new Response(url)
  }), /damaged model/)
  assert.equal(cancelled, 1)
  assert.equal(decoding, 0)
  assert.equal(started, 4)
  await assert.rejects(phoneDownloads(jobs, String, async () => new Response(null, { status: 404 })), /Failed to fetch.*404/)
  assert.equal(started, 4)
})
