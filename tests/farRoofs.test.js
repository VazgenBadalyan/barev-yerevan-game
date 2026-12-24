import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const map = readFileSync(new URL('../public/map/kentron.json', import.meta.url), 'utf8')

test('A roof file that hangs does not hold back the city, and still counts when it arrives', async () => {
  const before = { window: globalThis.window, location: globalThis.location, fetch: globalThis.fetch }
  let arrive
  globalThis.window = {}
  globalThis.location = { search: '?start=pavel', hash: '' }
  globalThis.fetch = async (url) => (/roofs/.test(url) ? new Promise((ok) => (arrive = () => ok(new Response('{}')))) : new Response(map))
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const city = await import('../src/streets.js')
    const ready = city.loadStreets()
    while (!arrive) await new Promise((ok) => setImmediate(ok))
    assert.deepEqual([city.streets.awaited, city.streets.roofed], [true, false])
    mock.timers.tick(8000)
    await ready
    assert.deepEqual([city.streets.awaited, city.streets.roofed], [false, false], 'the city opens with plainer roofs')
    arrive()
    await city.loadRoofs()
    assert.deepEqual([city.streets.awaited, city.streets.roofed], [false, true])
  } finally {
    mock.timers.reset()
    Object.assign(globalThis, before)
  }
})
