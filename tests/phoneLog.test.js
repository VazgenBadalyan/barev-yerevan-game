import test from 'node:test'
import assert from 'node:assert/strict'
import { phoneLog } from '../src/phoneLog.js'
import { counter, phoneKind } from '../src/counting.js'

test('A phone notes how far somebody moved, and never where', () => {
  const at = { driving: false, x: 0, z: 0 }
  const log = phoneLog({
    renderer: { info: { memory: { geometries: 5, textures: 6 }, programs: [1, 2] }, getPixelRatio: () => 0.8748 },
    going: () => ({ ...at }), arrivals: { count: 3 }, tidied: { asked: 9, refused: 1, held: 12 },
  })
  log()
  Object.assign(at, { x: 3, z: 4 })
  log()
  // Taken to the other end of the city at once.
  Object.assign(at, { x: 5000, driving: true })
  assert.deepEqual(log(), { doing: 'driving', moved: 5, shapes: 5, pictures: 6, programs: 2, fine: 0.87, places: 3, tidied: 9, refused: 1, held: 12 })
})

test('The kind of phone comes from what the browser says', () => {
  const agent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
  assert.deepEqual(phoneKind(agent, { width: 852, height: 393 }, 3), { ios: '18.5', safari: '26.1', screen: '393x852@3' })
  assert.deepEqual(phoneKind('Android Chrome', undefined), {})
})

test('A pause is remembered for ten seconds, and a good visit tells its state too', () => {
  const sent = []
  let now = 0
  const c = counter({ host: '', key: '' }, { post: (_, text) => sent.push(...JSON.parse(text).batch), now: () => now, id: () => 'a', state: () => ({ doing: 'walking' }) })
  c.open({})
  assert.equal(c.recent().pause, 0)
  // The page stood still for 700 ms, and then went on as usual.
  now = 1700
  for (let i = 0; i < 10; i++, now += 1000) assert.equal(c.recent().pause, 700)
  assert.deepEqual(c.recent(), { pause: 0, last: 'city opened', ago: 12 })
  c.show(false)
  assert.equal(sent.at(-1).event, 'time in the city')
  assert.equal(sent.at(-1).properties.doing, 'walking')
})
